import { sitePath } from '../paths'
import { useEffect, useRef, useState } from 'react'
import { Search, Terminal, Sun, File, Code, Link2, Hash, CornerDownLeft } from 'lucide-react'
import { Modal, CloseButton } from './shared'
import { person as p } from '../content/profile'
import { projects, workUrl } from '../content/work'
import { featured } from '../content/credentials'
import { rank } from './search'
import type { PanelProps } from '../App'
import './palette.css'
export default function Palette({ close, openTerminal, theme, changeTheme }: PanelProps) {
  const [query, setQuery] = useState(''),
    [idx, setIndex] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const other = theme === 'light' ? 'dark' : 'light'
  const items = [
    ...[
      ['Home', '/'],
      ['Selected work / projects', '/#work'],
      ['About', '/about'],
      ['Technical skills', '/about#skills'],
      ['Education', '/about#education'],
      ['Internships and training', '/about#experience'],
      ['Credentials archive', '/credentials'],
      ['Developer Lab', '/lab'],
      ['Contact', '#contact'],
    ].map(([label, url]) => ({ label, url, icon: Hash, group: 'Navigate' })),
    ...featured.map((c) => ({
      label: c.title,
      url: '/about#training-' + c.id,
      icon: File,
      group: 'Internship',
      words: c.issuer + ' ' + c.detail,
    })),
    ...projects.map((work) => ({
      label: work.title,
      url: workUrl(work),
      icon: Code,
      group: 'Case study',
      words: work.subtitle + ' ' + work.tech.join(' '),
    })),
    { label: 'Open terminal', icon: Terminal, group: 'Action', run: openTerminal },
    {
      label: 'Switch to ' + other + ' theme',
      icon: Sun,
      group: 'Action',
      run: () => {
        changeTheme(other)
        close()
      },
    },
    { label: 'View résumé', url: '/resume', icon: File, group: 'Navigate' },
    ...(
      [
        ['Download résumé PDF', p.pdf],
        ['GitHub', p.github],
        ['LinkedIn', p.linkedin],
        ['Email Susheel', p.email ? 'mailto:' + p.email : undefined],
      ] as const
    ).flatMap(([label, url]) => (url ? [{ label, url, icon: Link2, group: 'Link' }] : [])),
  ]
    .map((item) => ({
      ...item,
      score: rank(item.label + ('words' in item ? ' ' + item.words : ''), query),
    }))
    .filter((item) => Number.isFinite(item.score))
    .sort((a, b) => b.score - a.score)
  function go(i: number) {
    const item = items[i]
    if (!item) return
    if ('run' in item) {
      item.run()
      return
    }
    close()
    const a = document.createElement('a')
    a.href = sitePath(item.url)
    if (item.url === p.pdf) a.download = ''
    if (item.url.startsWith('https://')) {
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
    }
    a.click()
  }
  useEffect(() => {
    list.current?.children[idx]?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [idx, query])
  return (
    <Modal title="Command palette" className="palette" close={close}>
      <div className="dialog-bar">
        <Search />
        <input
          data-start
          role="combobox"
          aria-label="Find pages and commands"
          aria-controls="choices"
          aria-expanded={true}
          aria-autocomplete="list"
          aria-activedescendant={items.length ? 'option' + idx : undefined}
          placeholder="Find a page or run a command"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={(e) => {
            if (!items.length) return
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setIndex((idx + (e.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length)
            }
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              go(idx)
            }
          }}
        />
        <CloseButton close={close} />
      </div>
      <div id="choices" role="listbox" aria-label="Results" ref={list}>
        {items.map(({ label, icon: Icon, group }, i) => (
          <div
            role="option"
            id={'option' + i}
            key={label}
            aria-selected={idx === i}
            onClick={() => go(i)}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && e.movementY) setIndex(i)
            }}
          >
            <Icon />
            {label}
            <small>{group}</small>
            {idx === i && <CornerDownLeft />}
          </div>
        ))}
      </div>
      {!items.length && <p role="status">No matches. Try “projects”, “lab” or “theme”.</p>}
      <div className="keys">
        <span>↑ ↓ Navigate</span>
        <span>Enter to select</span>
        <span>Esc to close</span>
      </div>
    </Modal>
  )
}
