import { useState } from 'react'
import { RotateCcw, StepForward } from 'lucide-react'
import { parseKeys, simulate } from './algorithms'
import type { Policy } from './algorithms'
const sample = 'A B C A D A B E D'
export default function Cache() {
  const [input, edit] = useState(sample),
    [capacity, resize] = useState(3),
    [index, seek] = useState(4)
  const keys = parseKeys(input),
    valid = keys.length > 0
  const results = (['LRU', 'FIFO'] as Policy[]).map((policy) => ({
    policy,
    steps: simulate(keys, capacity, policy).slice(0, index),
  }))
  return (
    <section className="experiment">
      <h2>Cache replacement</h2>
      <p>
        Give two caches the same requests and the same space. Step through the sequence to see which
        items they keep when the next request arrives.
      </p>
      <div className="cache-settings">
        <label>
          Request sequence
          <input
            value={input}
            maxLength={96}
            spellCheck={false}
            aria-invalid={!valid}
            aria-describedby="syntax"
            onChange={(e) => {
              edit(e.target.value)
              seek(0)
            }}
          />
        </label>
        <label>
          Slots
          <select
            value={capacity}
            onChange={(e) => {
              resize(Number(e.target.value))
              seek(0)
            }}
          >
            {[2, 3, 4, 5, 6].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>
      <p id="syntax" role="status" className={valid ? '' : 'problem'}>
        {valid
          ? 'Select any request to jump to that step.'
          : 'Enter 1 to 24 keys separated by spaces or commas. Use 1–3 letters or digits per key.'}
      </p>
      <div className="sequence">
        {keys.map((k, i) => (
          <button
            key={i}
            aria-label={'Request ' + (i + 1) + ' · ' + k}
            data-past={i < index}
            aria-current={index === i + 1 ? 'step' : undefined}
            onClick={() => seek(i + 1)}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="cache-grid" aria-live="polite">
        {results.map(({ policy, steps }) => {
          const now = steps.at(-1),
            hits = steps.filter((s) => s.hit).length
          return (
            <div key={policy}>
              <h3>
                {policy}
                <small>
                  {hits} {hits === 1 ? 'hit' : 'hits'} · {steps.length - hits}{' '}
                  {steps.length - hits === 1 ? 'miss' : 'misses'}
                </small>
              </h3>
              <div className="slots">
                {Array.from({ length: capacity }, (_, i) => (
                  <span data-selected={!!now && now.queue[i] === now.key} key={i}>
                    {now?.queue[i] ?? '·'}
                  </span>
                ))}
              </div>
              <p>
                {now
                  ? now.key +
                    ' · ' +
                    (now.hit
                      ? 'Hit'
                      : now.removed
                        ? 'Miss. Evicted ' + now.removed
                        : 'Miss. Filled a free slot.')
                  : 'Empty cache'}
              </p>
            </div>
          )
        })}
      </div>
      <div className="actions">
        <button
          className="btn primary"
          disabled={index === keys.length}
          onClick={() => seek(index + 1)}
        >
          <StepForward />
          Next request
        </button>
        <button className="btn" onClick={() => seek(index - 1)} disabled={!index}>
          Back
        </button>
        <button className="btn" onClick={() => seek(keys.length)} disabled={!valid}>
          Finish
        </button>
        <button className="btn" onClick={() => seek(0)}>
          Restart
        </button>
        <button
          className="btn"
          onClick={() => {
            edit(sample)
            resize(3)
            seek(4)
          }}
        >
          <RotateCcw />
          Example
        </button>
      </div>
      <div className="lesson">
        <h3>Which item leaves first?</h3>
        <p>
          The leftmost item leaves first. Least recently used (LRU) moves each accessed key to the
          right. First in, first out (FIFO) keeps insertion order even on a hit. In the example, the
          fourth request refreshes A only in LRU. Step once to see the difference.
        </p>
      </div>
    </section>
  )
}
