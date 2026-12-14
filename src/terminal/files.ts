import { person as p, skills, learning, education } from '../content/profile'
import { credentials, featured } from '../content/credentials'
import { projects, workUrl, release } from '../content/work'
export type Output = {
  text: string
  links?: { label: string; href: string }[]
  art?: boolean
  error?: boolean
}
export type FileTree = { [path: string]: Output | null }
const rows = (lines: string[]) => lines.join('\n')
export const root = '/home/susheel'
export const files: FileTree = {
  '/': null,
  '/home': null,
  [root]: null,
  [root + '/about.txt']: {
    text: rows([p.name + ' · ' + p.role, p.introduction, learning]),
    links: [{ label: 'About me', href: '/about' }],
  },
  [root + '/skills.txt']: {
    text: rows(skills.map(([name, list]) => name + '  /  ' + list)),
    links: [{ label: 'Skills in practice', href: '/about#skills' }],
  },
  [root + '/education.txt']: {
    text: rows(education.map((e) => [e.school, e.program, e.result, e.date].join(' · '))),
  },
  [root + '/experience.txt']: {
    text:
      'Selected virtual internships\n' +
      rows(featured.map((c) => c.title + ' · ' + c.issuer + ' · ' + c.date + '\n' + c.detail)),
    links: [{ label: 'All credentials', href: '/credentials' }],
  },
  [root + '/resume.txt']: {
    text: p.name + ' · Résumé',
    links: [
      { label: 'Read or print résumé', href: '/resume' },
      ...(p.pdf ? [{ label: 'Download PDF', href: p.pdf }] : []),
    ],
  },
  [root + '/contact.txt']: {
    text: p.location,
    links: [
      ...(p.email ? [{ label: p.email, href: 'mailto:' + p.email }] : []),
      { label: 'GitHub', href: p.github },
      ...(p.linkedin ? [{ label: 'LinkedIn', href: p.linkedin }] : []),
    ],
  },
  [root + '/certificates.txt']: {
    text: rows(credentials.map((c) => c.title + ' · ' + c.issuer + ' · ' + c.date)),
    links: [{ label: 'Preview certificates', href: '/credentials' }],
  },
  [root + '/projects']: null,
  [root + '/lab']: null,
  [root + '/lab/pathfinding.txt']: {
    text: 'Compare breadth-first search with A*.',
    links: [{ label: 'Pathfinding', href: '/lab#pathfinding' }],
  },
  [root + '/lab/cache.txt']: {
    text: 'Compare LRU and FIFO eviction.',
    links: [{ label: 'Cache lab', href: '/lab#cache' }],
  },
  [root + '/.notes']: {
    text: 'Explore the Computational Core. Try “core” or “konami”.',
  },
}
for (const project of projects) {
  const path = root + '/projects/' + project.id
  files[path] = null
  files[path + '/README.md'] = {
    text: rows([
      project.title,
      project.subtitle,
      project.summary,
      project.tech.join(' / '),
      project.overview,
      release(project),
    ]),
    links: [
      { label: 'Read case study', href: workUrl(project) },
      { label: 'Live Demo', href: project.live },
      { label: 'Source repository', href: project.repo },
    ],
  }
}
export function resolve(cwd: string, path: string) {
  const parts = path.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  if (path === '~' || path.startsWith('~/')) {
    parts.splice(0, parts.length, ...root.slice(1).split('/'))
    path = path.slice(1)
  }
  for (const bit of path.split('/')) {
    if (bit === '..') parts.pop()
    else if (bit !== '' && bit !== '.') parts.push(bit)
  }
  return '/' + parts.join('/')
}
export function listing(path: string, hidden = false) {
  const prefix = path === '/' ? '/' : path + '/'
  return Object.keys(files)
    .filter(
      (name) =>
        name.startsWith(prefix) &&
        name !== prefix &&
        !name.slice(prefix.length).includes('/') &&
        (hidden || !name.slice(prefix.length).startsWith('.')),
    )
    .map((name) => name.slice(prefix.length) + (files[name] === null ? '/' : ''))
    .sort()
}
export function compact(path: string) {
  return path === root || path.startsWith(root + '/') ? '~' + path.slice(root.length) : path
}
