import { sitePath } from '../paths'
import type { PageProps } from '../routes'
export default function Missing({ openTerminal }: PageProps) {
  return (
    <section className="wrap page missing">
      <div className="eyebrow">Error 404</div>
      <h1>
        Path not found<span className="accent">.</span>
      </h1>
      <p>
        This address doesn’t lead to a page. Browse the projects or use <code>ls</code> in the
        terminal to explore.
      </p>
      <div className="actions">
        <a className="btn primary" href={sitePath('/')}>
          Home
        </a>
        <button className="btn js-only" onClick={openTerminal}>
          Open terminal
        </button>
      </div>
    </section>
  )
}
