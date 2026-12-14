import { sitePath } from './paths'
import { lazy, Suspense, useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import { modifier } from './components/platform'
import { Search, Menu, Moon, Sun, Terminal as Shell } from 'lucide-react'
import type { PageProps } from './routes'
import { person } from './content/profile'
import { Boundary, CloseButton, Contact, Mark, Modal, Social } from './components/shared'
import './base.css'
const Terminal = lazy(() => import('./terminal/Terminal'))
const Palette = lazy(() => import('./components/Palette'))
type Panel = 'menu' | 'terminal' | 'palette' | null
export type PanelProps = {
  theme: 'dark' | 'light'
  changeTheme: (theme: 'dark' | 'light') => void
  close: () => void
  openTerminal: () => void
}
export const nav = [
  ['Home', '/'],
  ['Work', '/#work'],
  ['About', '/about'],
  ['Lab', '/lab'],
  ['Contact', '#contact'],
]
export default function App({ path, Page }: { path: string; Page: ComponentType<PageProps> }) {
  const [key, setKey] = useState('Ctrl')
  const [panel, open] = useState<Panel>(null)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [active, setActive] = useState(
    path.startsWith('/work') ? '/#work' : path === '/credentials' ? '/about' : path,
  )
  const close = () => open(null)
  const openTerminal = () => open('terminal')
  function changeTheme(value: 'light' | 'dark') {
    document.documentElement.dataset.theme = value
    setTheme(value)
    try {
      localStorage.setItem('sk-theme', value)
    } catch {}
  }
  useEffect(() => {
    setKey(modifier())
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
    function scroll() {
      const last = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
      const near = document.querySelector('#work')?.getBoundingClientRect().top
      setActive(
        last && scrollY > 100
          ? '#contact'
          : (near !== undefined && near < innerHeight * 0.38) || path.startsWith('/work')
            ? '/#work'
            : path === '/credentials'
              ? '/about'
              : path,
      )
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [path])
  useEffect(() => {
    function shortcuts(e: KeyboardEvent) {
      if (e.isComposing || e.repeat || e.defaultPrevented) return
      if (!panel && document.querySelector('dialog[open]')) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open(panel === 'palette' ? null : 'palette')
      } else if (
        e.code === 'Backquote' &&
        !e.altKey &&
        (!e.target ||
          !(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]') ||
          e.ctrlKey ||
          e.metaKey)
      ) {
        e.preventDefault()
        open(panel === 'terminal' ? null : 'terminal')
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [panel])
  const props: PanelProps = { theme, changeTheme, close, openTerminal }
  const links = nav.map(([label, href]) => (
    <a
      key={label}
      href={sitePath(href)}
      aria-current={active === href ? 'location' : undefined}
      onClick={close}
    >
      {label}
    </a>
  ))
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mast">
        <div className="wrap bar">
          <a className="brand" href={sitePath('/')} aria-label={person.name + ' home'}>
            <Mark />
          </a>
          <nav aria-label="Primary" className="desktop-nav">
            {links}
          </nav>
          <div className="utilities js-only">
            <button
              className="icon theme"
              title={'Use ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'}
              aria-label="Toggle theme"
              onClick={() => changeTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <Sun className="sun" />
              <Moon className="moon" />
            </button>
            <button
              className="shortcut"
              onClick={() => open('palette')}
              aria-label={key + ' + K, Open command palette'}
              aria-keyshortcuts="Control+k Meta+k"
              title={'Command palette (' + key + ' + K)'}
            >
              <Search />
              <span>{key + ' + K'}</span>
            </button>
            <button
              className="term-trigger"
              aria-keyshortcuts="Control+` Meta+`"
              onClick={openTerminal}
              title={'Open terminal (' + key + ' + backtick)'}
            >
              <Shell />
              <span>Terminal</span>
            </button>
            <button
              className="icon mobile-toggle"
              aria-label="Open menu"
              aria-expanded={panel === 'menu'}
              onClick={() => open('menu')}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <Boundary>
        <main id="main" tabIndex={-1}>
          <Page path={path} openTerminal={openTerminal} />
        </main>
      </Boundary>
      <Contact />
      {panel === 'menu' && (
        <Modal className="drawer" title="Navigation" close={close}>
          <div className="dialog-bar">
            <Mark />
            <CloseButton close={close} />
          </div>
          <nav aria-label="Mobile">
            {links}
            <a href={sitePath('/resume')}>Résumé</a>
            <a href={sitePath('/credentials')}>Credentials</a>
          </nav>
          <Social />
        </Modal>
      )}
      <Boundary>
        <Suspense
          fallback={
            <div className="loading" role="status">
              Opening…
            </div>
          }
        >
          {panel === 'terminal' && <Terminal {...props} />}
          {panel === 'palette' && <Palette {...props} />}
        </Suspense>
      </Boundary>
    </div>
  )
}
