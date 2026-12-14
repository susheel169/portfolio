import { sitePath } from '../paths'
import { useState } from 'react'
import { Github, Maximize2 } from 'lucide-react'
import { projects, workUrl } from '../content/work'
import type { Shot } from '../content/work'
import { cases } from '../content/cases'
import { Capture, CloseButton, External, Modal } from '../components/shared'
import type { PageProps } from '../routes'
function Screen({ shot, hero = false }: { shot: Shot; hero?: boolean }) {
  const [show, set] = useState(false)
  return (
    <figure className={'screen ' + (hero ? 'wide' : '')}>
      <div>
        <Capture shot={shot} priority={hero} />
        <button
          aria-label={'Enlarge ' + shot.caption}
          className="icon expand js-only"
          onClick={() => set(true)}
        >
          <Maximize2 />
        </button>
      </div>
      <figcaption>{shot.caption}</figcaption>
      {show && (
        <Modal className="viewer" title="Screenshot preview" close={() => set(false)}>
          <div className="dialog-bar">
            {shot.caption}
            <CloseButton close={() => set(false)} />
          </div>
          <Capture shot={shot} priority />
          <a
            className="inline"
            href={sitePath('/work/' + shot.asset + '-1440.webp')}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open full size
          </a>
        </Modal>
      )}
    </figure>
  )
}
export default function Case({ path }: PageProps) {
  const project = projects.find((p) => workUrl(p) === path)!
  const next = projects.find((p) => p !== project)!
  const story = cases[project.id]
  return (
    <article className={'wrap page case ' + project.id}>
      <a className="eyebrow" href={sitePath('/#work')}>
        Selected work
      </a>
      <h1>
        {project.title}
        <span className="accent">.</span>
      </h1>
      <p className="subtitle">{project.subtitle}</p>
      <div className="case-head">
        <p>{story.intro}</p>
        <div className="actions">
          <External className="btn" href={project.repo}>
            <Github />
            GitHub repository
          </External>
          {project.live && (
            <External className="btn" href={project.live}>
              Live Demo
            </External>
          )}
        </div>
      </div>
      <Screen shot={project.hero} hero />
      <section className="architecture">
        <h2>System architecture</h2>
        <ol>
          {story.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>{project.tech.join('   /   ')}</p>
      </section>
      {story.sections.map(({ heading, text, image }) => (
        <section key={heading} className="chapter">
          <h2>{heading}</h2>
          <div>
            {text.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {image && <Screen shot={image} />}
          </div>
        </section>
      ))}
      <div className="chapter next">
        <h2>Next case study</h2>
        <a href={sitePath(workUrl(next))} className="inline">
          {next.title}
        </a>
      </div>
    </article>
  )
}
