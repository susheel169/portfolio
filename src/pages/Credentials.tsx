import { sitePath } from '../paths'
import { useState } from 'react'
import { FileBadge, Download } from 'lucide-react'
import { credentials } from '../content/credentials'
import type { Credential } from '../content/credentials'
import { Modal, CloseButton } from '../components/shared'
export default function Credentials() {
  const [filter, set] = useState('All'),
    [selected, select] = useState<Credential>()
  const close = () => select(undefined)
  return (
    <article className="wrap page credentials">
      <a className="eyebrow" href={sitePath('/about')}>
        About
      </a>
      <h1>
        Credentials<span className="accent">.</span>
      </h1>
      <p className="lead">
        Selected virtual internships and courses. Each preview shows the original certificate with
        private identifiers left out.
      </p>
      <div className="tabs js-only">
        {['All', 'Internship', 'Course'].map((k) => (
          <button key={k} onClick={() => set(k)} aria-pressed={filter === k}>
            {k === 'All' ? k : k + 's'}
          </button>
        ))}
      </div>
      <ul>
        {credentials
          .filter((c) => filter === 'All' || c.kind === filter)
          .map((c) => (
            <li key={c.id}>
              <small>{c.date}</small>
              <div>
                <h2>{c.title}</h2>
                <p>
                  {c.issuer} · {c.detail}
                </p>
              </div>
              {c.preview && (
                <a
                  className="btn"
                  href={c.preview}
                  aria-label={'Preview ' + c.title}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey) {
                      e.preventDefault()
                      select(c)
                    }
                  }}
                >
                  <FileBadge />
                  Preview
                </a>
              )}
            </li>
          ))}
      </ul>
      {selected && (
        <Modal close={close} title={selected.title} className="proof">
          <div className="dialog-bar">
            {selected.title}
            <CloseButton close={close} />
          </div>
          <img
            src={selected.preview}
            alt={
              'Certificate excerpt for ' +
              selected.title +
              ', ' +
              selected.issuer +
              ' · ' +
              selected.date
            }
          />
          <a download={selected.title + '.webp'} href={selected.preview} className="btn">
            <Download />
            Save excerpt
          </a>
        </Modal>
      )}
    </article>
  )
}
