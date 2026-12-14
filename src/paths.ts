/// <reference types="vite/client" />

// Keep the app's logical route IDs and the terminal's virtual paths independent
// of the hosting directory. Apply this only at browser/metadata URL boundaries.
export const base = import.meta.env.BASE_URL

export function sitePath(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path
  const pathname = path.split(/[?#]/, 1)[0]
  const suffix = path.slice(pathname.length)
  const relative = pathname.slice(1)
  if (relative === '404') return base + '404.html' + suffix
  const directory = relative && !relative.endsWith('/') && !/\.[^/]+$/.test(relative)
  return base + relative + (directory ? '/' : '') + suffix
}

export function routePath(pathname: string) {
  if (pathname === base.slice(0, -1)) return '/'
  if (!pathname.startsWith(base)) return '/404'
  return ('/' + pathname.slice(base.length))
    .replace(/\/index\.html$/, '/')
    .replace(/^\/404\.html$/, '/404')
}
