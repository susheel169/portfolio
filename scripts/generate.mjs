import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { routes, render, person, sitePath } from '../.ssr/render.js'
const origin = 'https://susheel169.github.io'
const absolute = (path) => new URL(sitePath(path), origin).href
const esc = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const template = await readFile('dist/index.html', 'utf8')
const assets = await readdir('dist/assets')
const font = assets.find(
  (name) => name.startsWith('geist-latin-wght-normal-') && name.endsWith('.woff2'),
)
const lab = assets.find((name) => /^Lab-.+\.css$/.test(name))
for (const route of routes) {
  const url = absolute(route.path)
  const content = await render(route)
  const graph = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: route.title,
    url,
    description: route.summary,
    mainEntity: {
      '@type': 'Person',
      name: person.name,
      givenName: person.given,
      familyName: person.family,
      description: person.role,
      homeLocation: { '@type': 'Place', name: person.location },
      url: absolute('/'),
      sameAs: [person.github, person.linkedin].filter(Boolean),
      affiliation: { '@type': 'CollegeOrUniversity', name: person.college },
    },
  }
  if (route.path !== '/') graph['@type'] = 'WebPage'
  const meta = [
    font
      ? '<link rel="preload" href="' +
        sitePath('/assets/' + font) +
        '" as="font" type="font/woff2" crossorigin>'
      : '',
    route.path === '/lab' && lab
      ? '<link rel="stylesheet" href="' + sitePath('/assets/' + lab) + '">'
      : '',
    '<meta name="description" content="' + esc(route.summary) + '">',
    '<meta name="author" content="' + esc(person.name) + '">',
    '<meta name="theme-color" content="#07090c">',
    route.path === '/404'
      ? '<meta name="robots" content="noindex">'
      : '<link rel="canonical" href="' + url + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...Object.entries({
      title: route.title,
      description: route.summary,
      type: 'website',
      url,
      image: absolute('/share.png'),
      'image:alt': person.name + ' with the ice-blue Computational Core',
      'image:width': '1200',
      'image:height': '630',
      site_name: person.name,
    }).map(([k, v]) => '<meta property="og:' + k + '" content="' + esc(v) + '">'),
    '<script type="application/ld+json">' +
      JSON.stringify(graph).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n')
  const html = template
    .replace('<!--meta-->', () => meta)
    .replace(/<title>.*?<\/title>/, () => '<title>' + esc(route.title) + '</title>')
    .replace('<div id="root">', '<div id="root" data-path="' + route.path + '">')
    .replace('<!--page-->', () => content)
  // GitHub Pages serves directory indexes and a single top-level 404 document.
  const name =
    route.path === '/404'
      ? 'dist/404.html'
      : 'dist' + (route.path === '/' ? '' : route.path) + '/index.html'
  await mkdir(dirname(name), { recursive: true })
  await writeFile(name, html)
}
const sitemap = routes
  .filter((r) => r.path !== '/404')
  .map((r) => '<url><loc>' + absolute(r.path) + '</loc></url>')
  .join('\n')
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap +
    '\n</urlset>\n',
)
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\nSitemap: ' + absolute('/sitemap.xml') + '\n',
)
console.log('Generated ' + routes.length + ' route documents for ' + absolute('/'))
