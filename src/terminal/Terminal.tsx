import { sitePath } from '../paths'
import { useEffect, useRef, useState } from 'react'
import { Maximize, Minimize, Terminal as Shell, CornerDownLeft } from 'lucide-react'
import type { PanelProps } from '../App'
import { Modal, CloseButton, Mark } from '../components/shared'
import { person } from '../content/profile'
import { files, root, compact } from './files'
import { execute, complete } from './commands'
import type { Result } from './commands'
import './terminal.css'
type Entry = { line: string; cwd: string; result: Result }
type Session = { cwd: string; history: string[]; started: number }
const key = 'sk-shell-v1'
let log: Entry[] = []
function session(): Session {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (
      data &&
      typeof data.cwd === 'string' &&
      files[data.cwd] === null &&
      typeof data.started === 'number' &&
      Array.isArray(data.history) &&
      data.history.every((s: unknown) => typeof s === 'string' && s.length <= 512)
    )
      return { ...data, history: data.history.slice(-60) }
  } catch {}
  return { cwd: root, history: [], started: Date.now() }
}
function Output({ result, close }: { result: Result; close: () => void }) {
  return (
    <div className={result.error ? 'error' : result.art ? 'fetch' : ''}>
      {result.art && <Mark />}
      <div>
        {result.text && <pre>{result.text}</pre>}
        {result.links?.map(({ href, label }) => (
          <a
            key={href}
            href={sitePath(href)}
            className="inline"
            download={href === person.pdf}
            target={href.startsWith('https:') ? '_blank' : undefined}
            rel="noopener noreferrer"
            onClick={() => {
              if (href.startsWith('/') && href !== person.pdf) close()
            }}
          >
            {label}
          </a>
        ))}
      </div>
    </div>
  )
}
export default function Terminal({ theme, changeTheme, close }: PanelProps) {
  const [data, save] = useState(session),
    [line, set] = useState(''),
    [entries, show] = useState(log),
    [hint, suggest] = useState(''),
    [max, resize] = useState(false)
  const input = useRef<HTMLInputElement>(null),
    scroller = useRef<HTMLDivElement>(null),
    pointer = useRef(data.history.length),
    draft = useRef('')
  const { cwd, history } = data
  useEffect(() => {
    const el = scroller.current!
    el.scrollTop = el.scrollHeight
  }, [entries, hint])
  function run(value: string) {
    const cmd = value.trim()
    if (!cmd || cmd.length > 512) return
    const next = [...history, cmd].slice(-60)
    const result = execute(cmd, { ...data, theme, history: next })
    const updated = {
      ...data,
      cwd: result.cwd ?? cwd,
      history: result.action === 'forget' ? [] : next,
    }
    save(updated)
    try {
      sessionStorage.setItem(key, JSON.stringify(updated))
    } catch {}
    pointer.current = updated.history.length
    draft.current = ''
    set('')
    suggest('')
    if (result.theme) changeTheme(result.theme)
    if (result.action === 'exit') {
      close()
      return
    }
    log =
      result.action === 'clear' || result.action === 'forget'
        ? []
        : [...log, { line: cmd, cwd, result }].slice(-60)
    show(log)
    input.current?.focus()
  }
  function recall(direction: number) {
    if (pointer.current === history.length) draft.current = line
    pointer.current = Math.max(0, Math.min(history.length, pointer.current + direction))
    set(history[pointer.current] ?? draft.current)
    suggest('')
    requestAnimationFrame(() => {
      const el = input.current
      if (el) el.setSelectionRange(el.value.length, el.value.length)
    })
  }
  function autocomplete() {
    const r = complete(line, cwd)
    set(r.line.slice(0, 512))
    suggest(r.found.length === 1 ? '' : r.found.join('  ') || 'No completions')
  }
  return (
    <Modal
      title="Interactive developer terminal"
      className={'terminal ' + (max ? 'max' : '')}
      close={close}
    >
      <div className="dialog-bar">
        <Shell />
        <span>
          susheel@portfolio <b>{compact(cwd)}</b>
        </span>
        <button
          className="icon fit"
          aria-label={max ? 'Restore size' : 'Maximize'}
          onClick={() => resize(!max)}
        >
          {max ? <Minimize /> : <Maximize />}
        </button>
        <CloseButton close={close} />
      </div>
      <div
        className="console"
        tabIndex={0}
        ref={scroller}
        aria-label="Terminal output"
        role="region"
      >
        <div className="welcome">
          <Mark />
          <div>
            <strong>Susheel’s workspace</strong>
            <p>
              Type <b>help</b> for commands. Use <b>Tab</b> to complete.
            </p>
          </div>
        </div>
        <p className="notice">
          Browser only · History stays in this tab. Use “history -c” to erase it.
        </p>
        <div role="log" aria-relevant="additions" aria-label="Command results">
          {entries.map(({ cwd, line, result }, i) => (
            <div key={i + line} className="entry">
              <div className="command">
                <b>{compact(cwd)} $</b> {line}
              </div>
              <Output result={result} close={close} />
            </div>
          ))}
        </div>
      </div>
      {hint && (
        <p className="suggest" role="status">
          {hint}
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(line)
        }}
      >
        <label htmlFor="command">{compact(cwd)} $</label>
        <input
          id="command"
          data-start
          aria-label="Terminal command"
          autoFocus={false}
          placeholder="Enter a command"
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          enterKeyHint="go"
          maxLength={512}
          ref={input}
          value={line}
          onChange={(e) => {
            set(e.target.value)
            suggest('')
            pointer.current = history.length
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              recall(e.key === 'ArrowUp' ? -1 : 1)
            } else if (e.key === 'Tab' && !e.shiftKey && line.trim()) {
              e.preventDefault()
              autocomplete()
            } else if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
              e.preventDefault()
              run('clear')
            } else if (
              e.ctrlKey &&
              e.key === 'c' &&
              e.currentTarget.selectionStart === e.currentTarget.selectionEnd
            ) {
              e.preventDefault()
              set('')
              suggest('')
            }
          }}
        />
        <button type="submit" className="icon" aria-label="Run command">
          <CornerDownLeft />
        </button>
      </form>
      <div className="quick">
        {['help', 'projects', 'neofetch'].map((c) => (
          <button onClick={() => run(c)} key={c}>
            {c}
          </button>
        ))}
        <button
          onClick={() => {
            recall(-1)
            input.current?.focus()
          }}
        >
          Prev
        </button>
        <button
          onClick={() => {
            recall(1)
            input.current?.focus()
          }}
        >
          Next
        </button>
        <button
          onClick={() => {
            autocomplete()
            input.current?.focus()
          }}
        >
          Tab
        </button>
      </div>
    </Modal>
  )
}
