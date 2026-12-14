import { sitePath } from '../paths'
import { useEffect, useState } from 'react'
import { FileText, Layers, MapPin, Terminal, FlaskConical, Mouse } from 'lucide-react'
import { person } from '../content/profile'
import { projects, workUrl } from '../content/work'
import { Capture, Social } from '../components/shared'
import { Sculpture } from '../graphics/Sculpture'
import type { PageProps } from '../routes'
function Time() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: person.timezone,
    })
    const update = () => setTime(format.format(new Date()))
    update()
    const tick = setInterval(update, 10000)
    return () => clearInterval(tick)
  }, [])
  return (
    <div className="location">
      <MapPin />
      {person.location}
      {time && (
        <>
          <span className="divider" />
          <span className="mono">{time} IST</span>
        </>
      )}
    </div>
  )
}
export default function Home({ openTerminal }: PageProps) {
  return (
    <>
      <section aria-labelledby="name" className="hero wrap">
        <div className="hero-core">
          <div className="intro">
            <div className="eyebrow">{person.headline}</div>
            <h1 id="name">
              {person.given} <br />
              {person.family}
              <span className="cursor" aria-hidden="true" />
            </h1>
            <p>{person.introduction}</p>
            <div className="actions">
              <a className="btn primary" href="#work">
                <Layers />
                View work
              </a>
              <a className="btn" href={sitePath('/resume')}>
                <FileText />
                Résumé
              </a>
            </div>
          </div>
          <Sculpture />
        </div>
        <div className="hero-meta">
          <Social />
          <a href="#work" aria-label="Scroll to selected work" className="scroll">
            <Mouse />
            Scroll
          </a>
          <Time />
        </div>
      </section>
      <section className="section wrap works" id="work" tabIndex={-1}>
        <h2>
          Selected work<span className="accent">.</span>
        </h2>
        {projects.map((p) => (
          <article key={p.id} className={'work-row ' + p.id}>
            <div className="work-text">
              <div className="eyebrow">
                {p.id === 'skillion' ? 'Placement readiness' : 'Digital safety'}
              </div>
              <h3>
                <a href={sitePath(workUrl(p))}>{p.title}</a>
              </h3>
              <p>{p.summary}</p>
              <div className="technologies">{p.tech.slice(0, 4).join('  /  ')}</div>
              <a
                href={sitePath(workUrl(p))}
                className="btn"
                aria-label={'Read case study for ' + p.title}
              >
                Read case study
              </a>
            </div>
            <a href={sitePath(workUrl(p))} className="work-cover" aria-label={'Explore ' + p.title}>
              <Capture shot={p.hero} compact />
            </a>
          </article>
        ))}
      </section>
      <section className="wrap secondary">
        <div>
          <div className="eyebrow">About me</div>
          <h2>
            Behind the work<span className="accent">.</span>
          </h2>
        </div>
        <div>
          <p>
            I study at {person.college}. I like working on the parts of a product that explain a
            decision, from a database query to the sentence someone reads on screen.
          </p>
          <a className="inline" href={sitePath('/about')}>
            Education, skills and internships
          </a>
        </div>
      </section>
      <div className="wrap extras">
        <a href={sitePath('/lab')}>
          <FlaskConical />
          Developer Lab<span>Explore the algorithms</span>
        </a>
        <button className="js-only" onClick={openTerminal}>
          <Terminal />
          Terminal<span>Try a command</span>
        </button>
      </div>
    </>
  )
}
