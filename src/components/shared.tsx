import { sitePath } from '../paths'
import { Component, useEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { Check, Copy, Github, Linkedin, X, Mail } from 'lucide-react'
import { person } from '../content/profile'
import type { Shot } from '../content/work'
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 60 32" width="54" height="32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M11 1h18l-4 7H14l-2 4h10l4 5-8 14H0l4-7h10l3-5H7l-4-5zM33 1h8l-7 12L46 1h10L40 16l4 15h-8l-4-14-8 14h-7z"
      />
      <path fill="var(--ice)" d="M49 24h8l-4 7h-8z" />
    </svg>
  )
}
export function External({ children, ...props }: ComponentProps<'a'>) {
  return (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
export function Social() {
  return (
    <div className="social">
      <External href={person.github}>
        <Github />
        GitHub
      </External>
      {person.linkedin && (
        <External href={person.linkedin}>
          <Linkedin />
          LinkedIn
        </External>
      )}
    </div>
  )
}
export function Contact() {
  const [status, set] = useState('')
  const email = person.email
  const timer = useRef<number>(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      set('Copied')
    } catch {
      set('Select the address to copy it manually.')
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => set(''), 3500)
  }
  return (
    <footer id="contact" tabIndex={-1}>
      <div className="wrap">
        <div className="footer-body">
          <div>
            <div className="eyebrow">Contact</div>
            <h2>
              Get in touch<span className="accent">.</span>
            </h2>
            {email && (
              <div className="mail">
                <a href={'mailto:' + email}>
                  <Mail />
                  {email}
                </a>
                <button
                  className="icon js-only"
                  onClick={copy}
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {status === 'Copied' ? <Check /> : <Copy />}
                </button>
                <span className="copy-status" role="status">
                  {status}
                </span>
              </div>
            )}
          </div>
          <div className="foot-links">
            <Social />
            <a href={sitePath('/resume')}>Résumé</a>
            <a href={sitePath('/credentials')}>Credentials</a>
          </div>
        </div>
        <div className="footline">
          <span>© {person.name}</span>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  )
}
export function Capture({
  shot,
  priority = false,
  compact = false,
}: {
  shot: Shot
  priority?: boolean
  compact?: boolean
}) {
  const { asset, alt } = shot
  const isSk = ['skillion', 'gaps', 'mock'].includes(asset)
  const width = isSk ? 1366 : 1440
  return (
    <img
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      src={sitePath('/work/' + asset + '-1440.webp')}
      srcSet={
        sitePath('/work/' + asset + '-720.webp') +
        ' 720w, ' +
        sitePath('/work/' + asset + '-1440.webp') +
        ' ' +
        width +
        'w'
      }
      sizes={compact ? '(min-width: 850px) 51vw, 92vw' : '(min-width: 1280px) 1120px, 92vw'}
      width={width}
      height={isSk ? 960 : 940}
    />
  )
}
export type Close = { close: () => void }
export function Modal({
  close,
  title,
  className,
  children,
}: { title: string; className: string; children: ReactNode } & Close) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!,
      prior = document.activeElement
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-start]')?.focus({ preventScroll: true })
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || e.defaultPrevented) return
      const items = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input,a[href],select,[tabindex="0"]',
        ),
      ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length)
      if (!items.length) return
      const first = items[0],
        last = items.at(-1)
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', trap)
    return () => {
      document.removeEventListener('keydown', trap)
      dialog.close()
      if (prior instanceof HTMLElement && prior.isConnected) prior.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target !== ref.current) return
        const r = ref.current!.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          close()
      }}
    >
      {children}
    </dialog>
  )
}
export function CloseButton({ close }: { close: () => void }) {
  return (
    <button className="icon" aria-label="Close" onClick={close}>
      <X />
    </button>
  )
}
export class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="wrap failure" role="alert">
        This view couldn’t load. <a href="">Reload the page</a> or{' '}
        <a href={sitePath('/')}>return home</a>.
      </div>
    ) : (
      this.props.children
    )
  }
}
