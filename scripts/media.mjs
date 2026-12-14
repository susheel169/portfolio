// Regenerate only the social card after a production build.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { copyFile } from 'node:fs/promises'

const server = await preview({
  preview: { host: '127.0.0.1', port: 4292, strictPort: true, open: false },
})
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
  })
  await page.goto('http://127.0.0.1:4292/portfolio/', { waitUntil: 'networkidle' })
  await page.addStyleTag({
    content: `
  .mast,.hero-meta,.intro .actions,.intro p,html.js .sculpture figcaption,.sculpture canvas,footer,.works,.secondary,.extras{display:none!important}
  .hero,.hero-core{min-height:630px;height:630px}.hero{width:1080px}.intro h1{font-size:85px}
  .object img{visibility:visible!important}.eyebrow{font-size:16px;margin-bottom:30px}
 `,
  })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'public/share.png' })
  await copyFile('public/share.png', 'dist/share.png')
} finally {
  await browser?.close()
  server.httpServer.close()
}
