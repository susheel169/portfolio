import { sitePath } from '../paths'
import { FileText } from 'lucide-react'
import { education, skills, learning, portfolioTools } from '../content/profile'
import { featured } from '../content/credentials'
export default function About() {
  return (
    <article className="wrap page about">
      <div className="eyebrow">About</div>
      <h1>
        I’m Susheel<span className="accent">.</span>
      </h1>
      <p className="lead">
        I’m a final-year Computer Science and Engineering student in Kakinada, India, seeking an
        entry-level software engineering role.
      </p>
      <div className="chapter">
        <h2>My starting point</h2>
        <div>
          <p>
            Placement practice gave me a question I could build around. When I miss a cutoff, how do
            I choose what to practise tomorrow? That became{' '}
            <a className="inline" href={sitePath('/work/skillion')}>
              Skillion
            </a>
            .
          </p>
          <p>
            With{' '}
            <a href={sitePath('/work/scamshield')} className="inline">
              ScamShield
            </a>{' '}
            I faced another version of that question. If I flag a message, can I show why it looks
            suspicious without keeping someone’s private text?
          </p>
          <p>
            That’s what draws me to backend engineering. I enjoy deciding what to store, what to
            compute and what the interface can honestly say.
          </p>
          <a href={sitePath('/resume')} className="btn">
            <FileText />
            Résumé
          </a>
        </div>
      </div>
      <section id="skills" className="chapter">
        <h2>Technical skills</h2>
        <div>
          {skills.map(([area, tools, how]) => (
            <div className="skill" key={area}>
              <h3>{area}</h3>
              <p>{tools}</p>
              <p>{how}</p>
            </div>
          ))}
          <div className="skill">
            <h3>Tools used in this portfolio</h3>
            <p>{portfolioTools}</p>
          </div>
          <div className="skill">
            <h3>Learning goals</h3>
            <p>{learning}</p>
          </div>
        </div>
      </section>
      <section className="chapter" id="education">
        <h2>Education</h2>
        <div className="timeline">
          {education.map((e) => (
            <div key={e.school}>
              <small>{e.date}</small>
              <h3>{e.school}</h3>
              <p>
                {e.program} · {e.result}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="chapter" id="experience">
        <h2>Internships &amp; training</h2>
        <div>
          <div className="timeline">
            {featured.map((c) => (
              <div key={c.id} id={'training-' + c.id}>
                <small>{c.date}</small>
                <h3>{c.title}</h3>
                <p>{c.issuer}</p>
                <p>{c.detail}</p>
              </div>
            ))}
          </div>
          <a className="inline" href={sitePath('/credentials')}>
            Explore the credentials archive
          </a>
        </div>
      </section>
    </article>
  )
}
