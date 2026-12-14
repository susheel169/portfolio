import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { person } from '../src/content/profile'
// Intentionally independent of the application's URL helper.
function pages(path: string) {
  const [name, hash] = path.split('#')
  return (
    '/portfolio/' +
    (name === '/' ? '' : name === '/404' ? '404.html' : name.slice(1) + '/') +
    (hash ? '#' + hash : '')
  )
}
const shot = async (page: Page, name: string, fullPage = false) => {
  if (process.env.REVIEW_DIR)
    await page.screenshot({
      path: process.env.REVIEW_DIR + '/' + name + '.png',
      fullPage,
      animations: 'disabled',
    })
}
async function axe(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(
    result.violations.map((v) => [
      v.id,
      v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([])
}
async function open(page: Page, path = '/') {
  await page.goto(pages(path))
  await expect(page.locator('#root')).toHaveAttribute('data-path', path.split('#')[0])
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState('networkidle')
}
const paths = [
  '/',
  '/about',
  '/work/skillion',
  '/work/scamshield',
  '/resume',
  '/credentials',
  '/lab',
  '/lab#cache',
  '/404',
]
for (const path of paths)
  test('direct HTML, clean console and axe ' + path, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await open(page, path)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('link[rel=canonical]')).toHaveCount(path === '/404' ? 0 : 1)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/share.png/,
    )
    await page.locator('main img').evaluateAll((images) =>
      Promise.all(
        images.map((img) => {
          ;(img as HTMLImageElement).loading = 'eager'
          return (img as HTMLImageElement).decode()
        }),
      ),
    )
    await shot(page, 'page-' + path.slice(1).replaceAll('/', '-').replace('#', '-'), true)
    await axe(page)
    expect(errors).toEqual([])
  })
test('case studies, screenshot, focus and back navigation', async ({ page }) => {
  await open(page)
  await page.getByText('View work', { exact: true }).click()
  await expect(page.locator('#work h2')).toBeInViewport()
  await page.getByRole('link', { name: 'Read case study for Skillion' }).click()
  await expect(page.getByText('When to show a score')).toBeVisible()
  const preview = page.getByLabel(/Enlarge Student dashboard/)
  await preview.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(preview).toBeFocused()
  await page.locator('.next a').click()
  await expect(page.getByText('Why a warning appeared')).toBeVisible()
  await expect(page.locator('main figure img')).toHaveCount(3)
  await page.goBack()
  await expect(page).toHaveURL(/skillion\/$/)
})
test('theme, external targets, clipboard and contact', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page)
  await page.getByLabel('Toggle theme').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.waitForLoadState('networkidle')
  await shot(page, 'light')
  await axe(page)
  await page.getByRole('link', { name: 'Contact', exact: true }).click()
  await page.getByLabel('Copy email address').click()
  await expect(page.getByRole('status')).toContainText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(person.email)
  for (const a of await page.locator('a[href^=https]').all()) {
    await expect(a).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(a).toHaveAttribute('target', '_blank')
  }
  await page.locator('header a[href="/portfolio/about/"]').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
test('palette, fuzzy navigation, dismissal, appearance', async ({ page }) => {
  await open(page)
  const trigger = page.getByLabel('Open command palette')
  await trigger.click()
  const field = page.getByRole('combobox')
  await expect(field).toBeFocused()
  await shot(page, 'palette')
  await axe(page)
  await page.keyboard.press('ArrowDown')
  await expect(field).toHaveAttribute('aria-activedescendant', 'option1')
  await field.fill('zzzzzzz')
  await expect(page.getByText(/No matches/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Control+k')
  await field.fill('theme')
  await field.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.keyboard.press('Meta+k')
  await field.fill('scmsh')
  await field.press('Enter')
  await expect(page).toHaveURL(/scamshield\/$/)
})
test('shell, session, commands, tab and history', async ({ page }) => {
  await open(page)
  await page.keyboard.press('Control+Backquote')
  const field = page.getByLabel('Terminal command')
  await expect(field).toBeFocused()
  const run = async (s: string) => {
    await field.fill(s)
    await field.press('Enter')
  }
  await run('neofetch')
  await run('projects')
  await shot(page, 'terminal')
  await axe(page)
  await run('cd projects')
  await field.fill('cat sk')
  await field.press('Tab')
  await expect(field).toHaveValue('cat skillion/')
  await run('cat skillion/README.md')
  await expect(page.getByRole('log')).toContainText('Read case study')
  await field.press('ArrowUp')
  await expect(field).toHaveValue('cat skillion/README.md')
  await field.press('ArrowDown')
  await expect(field).toHaveValue('')
  await run('echo <img src=x>')
  await expect(page.getByRole('log').locator('img')).toHaveCount(0)
  await run('theme light')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await run('helpp')
  await expect(page.getByRole('log')).toContainText('Did you mean')
  await field.press('Control+l')
  await expect(page.getByRole('log')).toBeEmpty()
  await page.getByLabel('Maximize').click()
  await page.getByLabel('Restore size').click()
  await run('exit')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await open(page, '/about')
  await page.locator('.term-trigger').click()
  await run('pwd')
  await expect(page.getByRole('log')).toContainText('/home/susheel/projects')
  await run('history')
  await expect(page.getByRole('log')).toContainText('helpp')
  await run('history -c')
  await expect(page.getByRole('log')).toBeEmpty()
})
test('Lab path controls, walls, keyboard and cache policy', async ({ page }) => {
  await open(page, '/lab')
  const btn = (name: string) => page.getByRole('button', { name, exact: true })
  await btn('BFS').click()
  await btn('Clear walls').click()
  await btn('Step').click()
  await expect(page.locator('main').getByRole('status')).toHaveText('Search paused.')
  await btn('Finish').click()
  await expect(page.locator('main').getByRole('status')).toContainText('14 steps')
  await btn('Reset').click()
  await btn('Run').click()
  await btn('Pause').click()
  await page.locator('.matrix button').first().focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  await expect(page.locator('.matrix button').nth(1)).toHaveClass('wall')
  await page.getByText('Cache lab', { exact: true }).click()
  await btn('Next request').click()
  await expect(page.getByText('D · Miss. Evicted A')).toBeVisible()
  await expect(page.getByText('D · Miss. Evicted B')).toBeVisible()
  await page.getByLabel('Slots').selectOption('2')
  await page.getByLabel('Request sequence').fill('???')
  await expect(btn('Next request')).toBeDisabled()
  await btn('Example').click()
  await btn('Finish').click()
  await btn('Back').click()
  await btn('Restart').click()
  await expect(page.getByText('Empty cache')).toHaveCount(2)
  await page.goBack()
  await expect(page.getByText('A* search')).toBeVisible()
})
test('résumé download and credentials privacy excerpts', async ({ page }) => {
  await open(page, '/resume')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download PDF' }).click()
  expect((await download).suggestedFilename()).toContain('.pdf')
  await page.locator('footer a[href="/portfolio/credentials/"]').click()
  await page.getByText('Courses', { exact: true }).click()
  await expect(page.locator('main li')).toHaveCount(5)
  await page.locator('main li a').first().click()
  await expect(page.getByRole('dialog').locator('img')).toBeVisible()
  await axe(page)
  await page.keyboard.press('Escape')
  await page.getByText('Internships', { exact: true }).click()
  await expect(page.locator('main li')).toHaveCount(10)
})
test('small navigation, touch terminal and escape', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await open(page)
  await page.getByLabel('Open menu').click()
  await shot(page, 'drawer')
  await axe(page)
  await page.getByRole('dialog').getByText('About', { exact: true }).click()
  await expect(page).toHaveURL(/about\/$/)
  await page.locator('.term-trigger').click()
  await page.locator('.quick').getByText('neofetch').click()
  await shot(page, 'mobile-terminal')
  await page.keyboard.press('Escape')
  await expect(page.locator('.term-trigger')).toBeFocused()
})
test('reduced motion, graphics, keyboard and lazy chunks', async ({ page }) => {
  const urls: string[] = []
  page.on('request', (r) => urls.push(r.url()))
  await open(page)
  await expect(page.getByRole('button', { name: 'Play rotation' })).toBeVisible()
  await page.getByLabel('Wireframe').click()
  await expect(page.getByLabel('Wireframe')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('canvas.active')).toBeVisible()
  await page.getByLabel(/click to rotate sculpture/).click()
  await expect(page.locator('.object img')).toBeHidden()
  await shot(page, 'mesh')
  expect(urls.some((u) => /assets\/(Terminal|Palette|Lab)-/.test(u))).toBe(false)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  )
})
test('missing route and WebGL fallback', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }),
  )
  await open(page)
  await page.getByLabel('Wireframe').click()
  await expect(page.getByAltText('Wireframe of the Computational Core')).toBeVisible()
  await page.getByLabel('Wireframe').click()
  await expect(page.locator('.object img')).toBeVisible()
  await page.goto(pages('/not-a-route'))
  await expect(page.getByText(/Path not found/)).toBeVisible()
})
test('static HTML works without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto(pages('/work/skillion'))
  await expect(page.getByText('When to show a score')).toBeVisible()
  await page.goto(pages('/'))
  await expect(page.locator('.object img')).toBeVisible()
  await expect(page.getByText('View work')).toBeVisible()
  await page.goto(pages('/resume'))
  await expect(page.getByText('Download PDF')).toBeVisible()
  await page.close()
})
for (const [width, height] of [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
]) {
  test('responsive routes at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const path of paths) {
      await page.goto(pages(path))
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('h1')).toBeVisible()
      if (path.includes('cache')) await expect(page.getByLabel('Request sequence')).toBeVisible()
      if (path === '/') {
        await page.waitForLoadState('networkidle')
        await shot(page, 'hero' + width)
      }
      if (width === 390) {
        await page.locator('main img').evaluateAll((images) =>
          Promise.all(
            images.map((img) => {
              ;(img as HTMLImageElement).loading = 'eager'
              return (img as HTMLImageElement).decode()
            }),
          ),
        )
        await shot(page, 'phone-' + path.slice(1).replaceAll('/', '-').replace('#', '-'), true)
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + ' at ' + width,
      ).toBeLessThanOrEqual(width)
    }
  })
}
test('all public images, PDF, metadata and internal routes exist', async ({ request }) => {
  const checked = new Set<string>()
  for (const path of paths) {
    const response = await request.get(pages(path))
    const html = await response.text()
    expect(html).toContain('data-path="' + path.split('#')[0] + '"')
    for (const match of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
      const uri = match[1].split('#')[0]
      if (!uri || checked.has(uri)) continue
      expect(uri).toMatch(/^\/portfolio\//)
      checked.add(uri)
      const ref = await request.get(uri)
      expect(ref.ok(), uri).toBe(true)
      if (uri.endsWith('.pdf')) expect(ref.headers()['content-type']).toContain('application/pdf')
      if (uri.match(/\.(webp|png|svg)$/)) expect(ref.headers()['content-type']).toContain('image/')
    }
  }
  expect(await (await request.get('/portfolio/sitemap.xml')).text()).toContain(
    'https://susheel169.github.io/portfolio/work/skillion/</loc>',
  )
  expect((await request.get('/portfolio/share.png')).headers()['content-type']).toContain('image/')
})
test('small grid, touch targets and mobile contrast', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await open(page, '/lab')
  await expect(page.locator('.matrix button')).toHaveCount(88)
  const box = await page.locator('.matrix button').first().boundingBox()
  expect(box?.width).toBeGreaterThanOrEqual(24)
  await axe(page)
  await page.getByLabel('Toggle theme').click()
  await page.getByText('Cache lab', { exact: true }).click()
  await axe(page)
})
test('rendering starts only on interaction and pauses on demand', async ({ page }) => {
  const assets: string[] = []
  page.on('request', (r) => assets.push(r.url()))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await open(page)
  expect(assets.some((url) => /assets\/core-.*js/.test(url))).toBe(false)
  await page.getByLabel('Play rotation').click()
  await expect(page.locator('.object img')).toBeHidden()
  await page.getByLabel('Pause rotation').click()
  await expect(page.getByLabel('Play rotation')).toBeVisible()
  const box = await page.locator('canvas').boundingBox()
  if (!box) throw Error('Canvas missing')
  await page.mouse.move(box.x + 100, box.y + 150)
  await page.mouse.down()
  await page.mouse.move(box.x + 210, box.y + 125, { steps: 4 })
  await page.mouse.up()
  await expect(page.locator('.object img')).toBeHidden()
})
test('palette opens shell, supports keyboard focus cycle and restores focus', async ({ page }) => {
  await open(page)
  await page.locator('.shortcut').click()
  const input = page.getByRole('combobox')
  await input.press('Shift+Tab')
  await expect(page.getByLabel('Close', { exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(input).toBeFocused()
  await input.fill('terminal')
  await input.press('Enter')
  await expect(page.getByLabel('Terminal command')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.shortcut')).toBeFocused()
})

test('official PDF bytes from résumé, palette and terminal', async ({ page }) => {
  const { createHash } = await import('node:crypto')
  const { readFile } = await import('node:fs/promises')
  const official = '71b600316e58fc479fccafce5a3ba870396b50fb63755ae2cf806a3d63ceb6ee'
  const check = async (click: () => Promise<void>) => {
    const [dl] = await Promise.all([page.waitForEvent('download'), click()])
    expect(
      createHash('sha256')
        .update(await readFile(await dl.path()))
        .digest('hex'),
    ).toBe(official)
  }
  await open(page, '/resume')
  const url = await page.getByText('Open PDF').getAttribute('href')
  const pdf = await page.request.get(url!)
  expect(pdf.headers()['content-type']).toContain('application/pdf')
  expect(
    createHash('sha256')
      .update(await pdf.body())
      .digest('hex'),
  ).toBe(official)
  await check(() => page.getByText('Download PDF').click())
  await page.keyboard.press('Control+k')
  const field = page.getByRole('combobox')
  await field.fill('download')
  await check(() => field.press('Enter'))
  await page.locator('.term-trigger').click()
  const input = page.getByLabel('Terminal command')
  await input.fill('resume')
  await input.press('Enter')
  await check(() => page.getByRole('log').getByText('Download PDF').click())
})
test('internship search, online résumé, education and external destinations', async ({ page }) => {
  await open(page)
  await expect(page.locator('footer a[href^="mailto:"]')).toHaveAttribute(
    'href',
    'mailto:susheel14905@gmail.com',
  )
  await expect(page.locator('footer a[href*="linkedin"]')).toHaveAttribute(
    'href',
    'https://linkedin.com/in/susheel-kumar-gottipalli',
  )
  await expect(page.locator('footer a[href*="github"]')).toHaveAttribute(
    'href',
    'https://github.com/susheel169',
  )
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('servicenow')
  await page.getByRole('option', { name: /ServiceNow/ }).click()
  await expect(page).toHaveURL(/about\/#training-servicenow/)
  await expect(page.locator('#training-servicenow')).toBeInViewport()
  for (const path of ['/about', '/resume']) {
    await page.goto(pages(path))
    for (const value of [
      '120 hours',
      '7.4/10',
      'Narayana Junior College',
      'MGMCH School',
      'Salesforce Developer',
      'Java Full Stack Developer',
      'ServiceNow System Administrator',
      'Spring Boot',
    ])
      await expect(page.locator('main')).toContainText(value)
  }
  await expect(page.locator('.paper')).toContainText('293 automated')
  for (const [name, site] of [
    ['Skillion', 'skillion-rdtv'],
    ['ScamShield', 'scamshield-ygyr'],
  ]) {
    await page.goto(pages('/work/' + name.toLowerCase()))
    await expect(page.getByText('Live Demo')).toHaveAttribute(
      'href',
      'https://' + site + '.onrender.com',
    )
    await expect(page.getByText('GitHub repository')).toHaveAttribute(
      'href',
      'https://github.com/susheel169/' + name,
    )
  }
})
test('Windows, Linux and Mac shortcut hints and terminal bindings', async ({ context }) => {
  for (const os of ['Win32', 'Linux x86_64', 'MacIntel']) {
    const page = await context.newPage()
    await page.addInitScript(
      (platform) =>
        Object.defineProperty(navigator, 'platform', { value: platform, configurable: true }),
      os,
    )
    await open(page)
    const key = os === 'MacIntel' ? 'Cmd' : 'Ctrl'
    await expect(page.locator('.shortcut')).toHaveText(key + ' + K')
    await expect(page.locator('.term-trigger')).toHaveAttribute(
      'title',
      'Open terminal (' + key + ' + backtick)',
    )
    const mod = key === 'Cmd' ? 'Meta' : 'Control'
    await page.keyboard.press(mod + '+Backquote')
    const input = page.getByLabel('Terminal command')
    await input.fill('help')
    await input.press('Enter')
    await expect(page.getByRole('log')).toContainText(key + ' + L')
    await input.press(mod + '+l')
    await expect(page.getByRole('log')).toBeEmpty()
    await page.close()
  }
})
test('touch rotation changes the core and a motion preference change stops playback', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'no-preference',
  })
  try {
    await open(page)
    const canvas = page.locator('canvas')
    const box = (await canvas.boundingBox())!
    const client = await page.context().newCDPSession(page)
    const point = { x: box.x + 80, y: box.y + 150 }
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
    await expect(page.locator('.object img')).toBeHidden()
    const before = await canvas.screenshot()
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ ...point, x: point.x + 104 }],
    })
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => before.equals(await canvas.screenshot())).toBe(false)
    await page.getByLabel('Play rotation').tap()
    await expect(page.getByLabel('Pause rotation')).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.getByLabel('Play rotation')).toBeVisible()
  } finally {
    await page.close()
  }
})

test('Pages routes survive a direct visit, refresh and terminal navigation', async ({ page }) => {
  const escaped: string[] = []
  page.on('request', (r) => {
    const url = new URL(r.url())
    if (url.hostname === '127.0.0.1' && !url.pathname.startsWith('/portfolio/'))
      escaped.push(url.pathname)
  })
  await open(page, '/work/skillion')
  await page.reload()
  await expect(page.locator('h1')).toContainText('Skillion')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://susheel169.github.io/portfolio/work/skillion/',
  )
  await page.locator('.term-trigger').click()
  const input = page.getByLabel('Terminal command')
  await input.fill('projects scamshield')
  await input.press('Enter')
  await page.getByRole('log').getByText('Read case study').click()
  await expect(page).toHaveURL(/\/portfolio\/work\/scamshield\/$/)
  await page.locator('footer a[href="/portfolio/credentials/"]').click()
  await page.locator('main a.eyebrow').click()
  await expect(page).toHaveURL(/\/portfolio\/about\/$/)
  await page.locator('header a[href="/portfolio/#work"]').click()
  await expect(page.locator('#work h2')).toBeInViewport()
  expect(escaped).toEqual([])
})
