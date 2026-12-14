import type { ComponentType } from 'react'
import { person } from './content/profile'
import { projects, workUrl } from './content/work'
export type PageProps = { path: string; openTerminal: () => void }
type Route = {
  path: string
  title: string
  summary: string
  load: () => Promise<{ default: ComponentType<PageProps> }>
}
export const routes: Route[] = [
  {
    path: '/',
    title: person.name + ' — ' + person.role,
    summary:
      person.introduction + ' Explore Skillion, ScamShield and my interactive developer lab.',
    load: () => import('./pages/Home'),
  },
  ...projects.map((p) => ({
    path: workUrl(p),
    title: p.title + ' — ' + p.subtitle + ' | ' + person.name,
    summary: p.summary,
    load: () => import('./pages/Case'),
  })),
  {
    path: '/about',
    title: 'About — ' + person.name,
    summary:
      'My computer science degree, practical skills, full-stack projects and virtual internships in India.',
    load: () => import('./pages/About'),
  },
  {
    path: '/credentials',
    title: 'Credentials — ' + person.name,
    summary:
      'A selected archive of virtual internships and course certificates in software, cloud and security.',
    load: () => import('./pages/Credentials'),
  },
  {
    path: '/resume',
    title: 'Résumé — ' + person.name,
    summary:
      'Read, print or download my résumé with project details, education, training and contact links.',
    load: () => import('./pages/Resume'),
  },
  {
    path: '/lab',
    title: 'Developer Lab — ' + person.name,
    summary:
      'Try interactive pathfinding and cache replacement experiments. Step through algorithms and compare their behavior.',
    load: () => import('./pages/Lab'),
  },
  {
    path: '/404',
    title: 'Page not found — ' + person.name,
    summary: 'Return to selected projects, contact or the developer lab.',
    load: () => import('./pages/Missing'),
  },
]
export function match(path: string) {
  return (
    routes.find((r) => r.path === (path.replace(/\/+$/, '') || '/')) ?? routes[routes.length - 1]
  )
}
