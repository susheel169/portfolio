import lighthouse from 'lighthouse'
import desktop from 'lighthouse/core/config/desktop-config.js'
import { launch } from 'chrome-launcher'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { preview } from 'vite'
const server = await preview({
  preview: { host: '127.0.0.1', port: 4291, strictPort: true, open: false },
})
try {
  await mkdir('audit-results', { recursive: true })
  for (const mode of ['mobile', 'desktop']) {
    const chrome = await launch({
      chromePath: process.env.CHROME_PATH || chromium.executablePath(),
      chromeFlags: [
        '--headless',
        '--no-first-run',
        ...(process.env.AUDIT_CONTAINER ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
      ],
    })
    try {
      const result = await lighthouse(
        'http://127.0.0.1:4291/portfolio/',
        {
          port: chrome.port,
          output: 'html',
          logLevel: 'error',
          onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        },
        mode === 'mobile' ? undefined : desktop,
      )
      if (!result) throw Error('No Lighthouse report')
      const { lhr, report } = result
      await writeFile('audit-results/' + mode + '.html', report)
      const stats = {
        mode,
        version: lhr.lighthouseVersion,
        userAgent: lhr.userAgent,
        scores: Object.fromEntries(
          Object.entries(lhr.categories).map(([name, c]) => [name, Math.round(c.score * 100)]),
        ),
        metrics: Object.fromEntries(
          [
            'first-contentful-paint',
            'largest-contentful-paint',
            'total-blocking-time',
            'cumulative-layout-shift',
            'speed-index',
          ].map((id) => [id, lhr.audits[id].numericValue]),
        ),
        warnings: lhr.runWarnings,
        failed: Object.values(lhr.audits)
          .filter((a) => a.score === 0)
          .map((a) => a.id),
      }
      console.log(stats)
      await writeFile('audit-results/' + mode + '.json', JSON.stringify(stats, null, 2))
    } finally {
      await chrome.kill()
    }
  }
} finally {
  server.httpServer.close()
}
