import { useMemo, useState, useEffect, useSyncExternalStore } from 'react'
import { Play, Pause, RotateCcw, StepForward } from 'lucide-react'
import { layout, search, preset } from './algorithms'
import type { Mode } from './algorithms'
const compactQuery = '(max-width: 520px)'
function subscribe(notify: () => void) {
  const mq = matchMedia(compactQuery)
  mq.addEventListener('change', notify)
  return () => mq.removeEventListener('change', notify)
}
export default function Pathfinder() {
  const compact = useSyncExternalStore(
    subscribe,
    () => matchMedia(compactQuery).matches,
    () => false,
  )
  return <Board key={String(compact)} compact={compact} />
}
function Board({ compact }: { compact: boolean }) {
  const board = useMemo(() => layout(compact), [compact])
  const { cols, rows, total, start, goal } = board
  const [walls, set] = useState(() => preset(board)),
    [mode, choose] = useState<Mode>('A*'),
    [cursor, move] = useState(start)
  const [step, seek] = useState(0),
    [running, run] = useState(false),
    [speed, rate] = useState(32)
  const { visited, path } = useMemo(() => search(walls, mode, board), [walls, mode, board])
  const explored = new Set(visited.slice(0, step)),
    route = new Set(path),
    done = step >= visited.length
  const reset = () => {
    seek(0)
    run(false)
  }
  useEffect(() => {
    if (!running || done) return
    const timer = setInterval(() => {
      if (!document.hidden) seek((n) => Math.min(n + 1, visited.length))
    }, speed)
    return () => clearInterval(timer)
  }, [running, done, speed, visited.length])
  function flip(i: number) {
    if (i === start || i === goal) return
    const next = new Set(walls)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    set(next)
    reset()
  }
  const cell = (i: number) =>
    i === start
      ? 'start'
      : i === goal
        ? 'goal'
        : walls.has(i)
          ? 'wall'
          : done && route.has(i)
            ? 'route'
            : explored.has(i)
              ? 'visited'
              : 'open'
  return (
    <section className="experiment">
      <div className="lab-header">
        <h2>Pathfinding</h2>
        <div className="switches">
          {(['A*', 'BFS'] as const).map((m) => (
            <button
              key={m}
              aria-pressed={m === mode}
              onClick={() => {
                choose(m)
                reset()
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <p>
        Find the shortest walk from S to G. Add or remove walls by pressing a tile. Use arrow keys
        to move between tiles and Space to edit.
      </p>
      <div className="lab-board">
        <div
          className="matrix"
          style={{ gridTemplateColumns: 'repeat(' + cols + ',1fr)' }}
          role="group"
          aria-label="Pathfinding grid"
        >
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              className={cell(i)}
              aria-label={
                'Row ' +
                (Math.floor(i / cols) + 1) +
                ', column ' +
                (1 + (i % cols)) +
                ', ' +
                cell(i)
              }
              tabIndex={i === cursor ? 0 : -1}
              onFocus={() => move(i)}
              onClick={() => flip(i)}
              onKeyDown={(e) => {
                const k = e.key
                let next = i
                if (k === 'ArrowLeft' && i % cols > 0) next--
                else if (k === 'ArrowRight' && i % cols < cols - 1) next++
                else if (k === 'ArrowUp' && i >= cols) next -= cols
                else if (k === 'ArrowDown' && i < cols * (rows - 1)) next += cols
                if (k.startsWith('Arrow')) e.preventDefault()
                if (next !== i)
                  (e.currentTarget.parentElement!.children[next] as HTMLButtonElement).focus()
              }}
            >
              {i === start ? 'S' : i === goal ? 'G' : ''}
            </button>
          ))}
        </div>
        <aside>
          <div className="metrics">
            <div>
              <small>Visited</small>
              <strong>{step}</strong>
            </div>
            <div>
              <small>Steps in path</small>
              <strong>{done && path.length ? path.length - 1 : '—'}</strong>
            </div>
          </div>
          <p role="status">
            {done
              ? path.length
                ? 'Shortest path found. ' + (path.length - 1) + ' steps.'
                : 'No path. Open a gap in the walls.'
              : running
                ? 'Searching…'
                : step
                  ? 'Search paused.'
                  : 'Ready to explore.'}
          </p>
          <label>
            Speed
            <select value={speed} onChange={(e) => rate(Number(e.target.value))}>
              <option value={100}>Slow</option>
              <option value={32}>Normal</option>
              <option value={8}>Fast</option>
            </select>
          </label>
          <div className="legend">
            <span>Wall</span>
            <span>Visited</span>
            <span>Path</span>
          </div>
        </aside>
      </div>
      <div className="actions">
        <button
          className="btn primary"
          onClick={() => {
            if (done) seek(0)
            run(done || !running)
          }}
        >
          {running && !done ? <Pause /> : <Play />}
          {done ? 'Replay' : running ? 'Pause' : step ? 'Resume' : 'Run'}
        </button>
        <button
          className="btn"
          onClick={() => {
            run(false)
            seek((n) => n + 1)
          }}
          disabled={done}
        >
          <StepForward />
          Step
        </button>
        <button
          className="btn"
          onClick={() => {
            run(false)
            seek(visited.length)
          }}
        >
          Finish
        </button>
        <button
          className="btn"
          onClick={() => {
            set(new Set())
            reset()
          }}
        >
          Clear walls
        </button>
        <button
          className="btn"
          onClick={() => {
            set(preset(board))
            reset()
          }}
        >
          <RotateCcw />
          Reset
        </button>
      </div>
      <div className="lesson">
        <h3>{mode === 'A*' ? 'A* search' : 'Breadth-first search'}</h3>
        <p>
          {mode === 'A*'
            ? 'A* adds the distance already walked to the remaining horizontal and vertical distance. That estimate ignores walls, so it never overstates the remaining cost.'
            : 'BFS visits every reachable tile at the current distance before going one step farther. On this grid every step costs one, so the first path it finds is a shortest path.'}{' '}
          Switch algorithms without changing the walls and compare how many tiles each visits.
        </p>
      </div>
    </section>
  )
}
