import { useEffect, useState } from 'react'
import Pathfinder from '../lab/Pathfinder'
import Cache from '../lab/Cache'
import '../lab/lab.css'
const demos = [
  { id: 'pathfinding', title: 'Pathfinding', Demo: Pathfinder },
  { id: 'cache', title: 'Cache lab', Demo: Cache },
]
export default function Lab() {
  const [hash, set] = useState('')
  useEffect(() => {
    const update = () => set(location.hash.slice(1))
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  const current = demos.find((d) => d.id === hash) ?? demos[0]
  return (
    <article className="wrap page lab">
      <div className="eyebrow">Experiments</div>
      <h1>
        Developer Lab<span className="accent">.</span>
      </h1>
      <noscript>JavaScript is needed for interactive experiments.</noscript>
      <nav aria-label="Experiments" className="tabs">
        {demos.map((d) => (
          <a key={d.id} href={'#' + d.id} aria-current={d === current ? 'page' : undefined}>
            {d.title}
          </a>
        ))}
      </nav>
      <current.Demo />
    </article>
  )
}
