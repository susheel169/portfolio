// Verify the artifact itself without relying on a development server's fallback.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const base = '/portfolio/'
const home = 'https://susheel169.github.io' + base
const pages = [
  '',
  'about/',
  'credentials/',
  'resume/',
  'lab/',
  'work/skillion/',
  'work/scamshield/',
]
const text = (name) => readFileSync(join('dist', name), 'utf8')
const targets = new Set()
function check(url) {
  if (/^(?:https?:|mailto:|data:|#)/.test(url)) return
  assert(url.startsWith(base), 'URL outside the project directory: ' + url)
  const path = new URL(url, home).pathname
  assert(path.startsWith(base))
  const item = path.slice(base.length) + (path.endsWith('/') ? 'index.html' : '')
  assert(statSync(join('dist', item)).isFile(), 'Missing ' + item)
  targets.add(item)
}
for (const slug of [...pages, '404.html']) {
  const html = text(slug === '404.html' ? slug : slug + 'index.html')
  if (slug === '404.html') {
    assert.match(html, /name="robots" content="noindex"/)
    assert(!html.includes('rel="canonical"'))
  } else {
    assert(html.includes('rel="canonical" href="' + home + slug + '"'))
  }
  assert(html.includes('property="og:url" content="' + home + slug + '"'))
  assert(html.includes('property="og:image" content="' + home + 'share.png"'))
  const graph = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(graph.url, home + slug)
  assert.equal(graph.mainEntity.url, home)
  assert(!/localhost|127\.0\.0\.1|\/src\/client\.tsx/.test(html))
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]*)"/gi)) check(url)
  for (const [, list] of html.matchAll(/srcset="([^"]*)"/gi))
    for (const candidate of list.split(',')) check(candidate.trim().split(/\s+/)[0])
}
for (const file of readdirSync('dist/assets').filter((file) => file.endsWith('.css'))) {
  for (const [, url] of text('assets/' + file).matchAll(/url\(["']?([^"')]+)["']?\)/gi)) check(url)
}
assert.equal([...targets].filter((p) => p.endsWith('.woff2')).length, 2)
assert.equal([...targets].filter((p) => p.startsWith('proofs/')).length, 15)
assert(targets.has('Susheel-Kumar-Gottipalli.pdf'))
for (const name of ['core-mesh.webp', 'core-1300.webp', 'core-640.webp', 'share.png'])
  check(base + name)
const links = [...text('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
assert.deepEqual(links.sort(), pages.map((s) => home + s).sort())
assert(text('robots.txt').includes('Sitemap: ' + home + 'sitemap.xml'))
const assets = readdirSync('public', { recursive: true }).filter((file) =>
  statSync(join('public', file)).isFile(),
)
for (const file of assets)
  assert(readFileSync(join('public', file)).equals(readFileSync(join('dist', file))), file)
console.log(
  'Pages verified:',
  pages.length,
  'routes, custom 404,',
  targets.size,
  'local targets,',
  assets.length,
  'public files and all metadata.',
)
