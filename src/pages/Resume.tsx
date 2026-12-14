import { sitePath } from '../paths'
import { Download, Printer } from 'lucide-react'
import { person as p, skills, education } from '../content/profile'
import { featured } from '../content/credentials'
import { projects, projectTests, release } from '../content/work'
import { External } from '../components/shared'
export default function Resume() {
  return (
    <article className="wrap page cv">
      <div className="cv-tools">
        <div className="eyebrow">Résumé</div>
        <div className="actions">
          {p.pdf && (
            <>
              <External className="btn" href={sitePath(p.pdf)}>
                Open PDF
              </External>
              <a className="btn primary" href={sitePath(p.pdf)} download>
                <Download />
                Download PDF
              </a>
            </>
          )}
          <button className="btn js-only" onClick={() => window.print()}>
            <Printer />
            Print
          </button>
        </div>
      </div>
      <div className="paper">
        <h1>{p.name}</h1>
        <p>
          {p.role} · {p.location}
        </p>
        <div className="cv-links">
          {p.email && <a href={'mailto:' + p.email}>{p.email}</a>}
          <External href={p.github}>{p.github.replace('https://', '')}</External>
          {p.linkedin && (
            <External href={p.linkedin}>
              {p.linkedin.replace('https://', '').replace(/\/$/, '')}
            </External>
          )}
        </div>
        <section>
          <h2>Professional summary</h2>
          <p>
            Final-year B.Tech CSE student seeking an entry-level software engineering role. I built
            and deployed two full-stack applications using React, TypeScript, FastAPI and
            PostgreSQL, with {projectTests} automated backend and browser tests across both
            projects. My focus is REST API design, relational databases and application testing.
          </p>
        </section>
        <section>
          <h2>Projects</h2>
          {projects.map((project) => (
            <div key={project.id}>
              <h3>
                <span>
                  {project.title} — {project.subtitle}
                </span>
                <span>
                  <External href={project.live}>Live Demo</External> ·{' '}
                  <External href={project.repo}>GitHub</External>
                </span>
              </h3>
              <p>
                <b>{project.tech.join(', ')}</b>
              </p>
              <p>
                {project.overview} {release(project)}
              </p>
            </div>
          ))}
        </section>
        <section>
          <h2>Technical skills</h2>
          {skills.map(([name, items]) => (
            <p key={name}>
              <b>{name}</b> · {items}
            </p>
          ))}
        </section>
        <section>
          <h2>Education</h2>
          {education.map((e) => (
            <p key={e.school}>
              <b>{e.school}</b> · {e.program} · {e.result} · {e.date}
            </p>
          ))}
        </section>
        <section>
          <h2>Internships and training</h2>
          {featured.map((c) => (
            <p key={c.id}>
              <b>{c.title}</b> · {c.issuer} · {c.date}
              <br />
              {c.detail}
            </p>
          ))}
        </section>
      </div>
    </article>
  )
}
