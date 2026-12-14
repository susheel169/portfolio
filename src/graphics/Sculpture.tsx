import { sitePath } from '../paths'
import { useEffect, useRef, useState } from 'react'
import { Box, Orbit, Pause, Play, Scan } from 'lucide-react'
export function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [active, activate] = useState(false),
    [fallback, setFallback] = useState(false),
    [ready, setReady] = useState(false),
    [paused, pause] = useState(true),
    [wire, setWire] = useState(false)
  const state = useRef({
    x: 0,
    y: 0,
    x0: 0,
    y0: 0,
    dragging: false,
    t: 0,
    paused: true,
    mesh: false,
  })
  const render = useRef(() => {})
  useEffect(() => {
    if (!active) return
    const c = canvas.current!,
      s = state.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const small = matchMedia('(max-width: 850px)').matches || navigator.hardwareConcurrency <= 4
    let current = true,
      shown = false,
      raf = 0,
      last = 0,
      slow = 0,
      quality = small ? 1.25 : 1.65
    let scene: ReturnType<typeof import('./core').createCore> | undefined
    const resize = () => {
      const dim = Math.min(
        small ? 740 : 1160,
        Math.round(c.clientWidth * Math.min(devicePixelRatio * 1.22, quality)),
      )
      if (dim !== c.width) c.width = c.height = dim
      wake()
    }
    const paint = (now: number) => {
      raf = 0
      if (!current || !shown || document.hidden || !scene) return
      const dt = last ? now - last : 0
      if (dt < 33 && last && !s.paused) {
        raf = requestAnimationFrame(paint)
        return
      }
      if (dt && !s.paused && !s.dragging) slow = dt > 74 ? slow + 1 : Math.max(0, slow - 1)
      if (slow === 6 && quality > 1) {
        quality = 0.93
        resize()
      }
      if (slow > 18 && dt > 95) {
        s.paused = true
        pause(true)
        slow = 0
      }
      last = now
      if (!s.paused && !s.dragging) s.t += Math.min(70, dt) * 0.00045
      scene.draw(
        s.x + 0.15 * Math.sin(s.t),
        s.y + 0.09 * Math.sin(0.71 * s.t),
        0.045 * Math.sin(s.t * 0.6),
        s.mesh,
        s.t,
      )
      if (!s.paused && !raf) raf = requestAnimationFrame(paint)
    }
    function wake() {
      if (!raf && current && scene && shown && !document.hidden) {
        last = 0
        raf = requestAnimationFrame(paint)
      }
    }
    render.current = wake
    function preference() {
      if (reduce.matches) {
        s.paused = true
        pause(true)
        wake()
      }
    }
    function cleanup() {
      current = false
      cancelAnimationFrame(raf)
      scene?.dispose()
      setReady(false)
      setFallback(true)
      pause(true)
      s.paused = true
    }
    const ro = new ResizeObserver(resize)
    const io = new IntersectionObserver((entries) => {
      shown = entries[0].isIntersecting
      wake()
    })
    const start = async () => {
      try {
        const { createCore } = await import('./core')
        if (!current) return
        scene = createCore(c, small)
        resize()
        scene.draw(s.x, s.y, 0, s.mesh)
        setReady(true)
        ro.observe(c)
        io.observe(c)
        reduce.addEventListener('change', preference)
        c.addEventListener('webglcontextlost', cleanup)
        document.addEventListener('visibilitychange', wake)
      } catch {
        cleanup()
      }
    }
    void start()
    return () => {
      current = false
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(raf)
      scene?.dispose()
      document.removeEventListener('visibilitychange', wake)
      reduce.removeEventListener('change', preference)
      c.removeEventListener('webglcontextlost', cleanup)
    }
  }, [active])
  const s = state.current
  return (
    <figure className="sculpture" aria-label="Interactive Computational Core">
      <div className="plane" aria-hidden="true" />
      <i />
      <i />
      <i />
      <i />
      <div className="object">
        {fallback && wire ? (
          <img
            src={sitePath('/core-mesh.webp')}
            alt="Wireframe of the Computational Core"
            width="1000"
            height="1000"
          />
        ) : (
          <img
            width="1300"
            height="1300"
            alt="A luminous SK processor die with radial circuits and layered graphite and titanium rings"
            src={sitePath('/core-1300.webp')}
            srcSet={sitePath('/core-640.webp') + ' 640w, ' + sitePath('/core-1300.webp') + ' 1300w'}
            sizes="(max-width: 720px) 85vw, 48vw"
            fetchPriority="high"
            style={{ visibility: ready ? 'hidden' : 'visible' }}
          />
        )}
        <canvas
          ref={canvas}
          className={fallback ? '' : 'active'}
          aria-hidden="true"
          onPointerDown={(e) => {
            activate(true)
            e.currentTarget.setPointerCapture(e.pointerId)
            s.x0 = e.clientX
            s.y0 = e.clientY
            s.dragging = true
          }}
          onPointerMove={(e) => {
            if (!s.dragging) return
            const sensitivity = Math.PI / Math.max(250, e.currentTarget.clientWidth * 0.77)
            s.x += (e.clientX - s.x0) * sensitivity
            s.y += (e.clientY - s.y0) * sensitivity
            s.x0 = e.clientX
            s.y0 = e.clientY
            render.current()
          }}
          onLostPointerCapture={() => {
            s.dragging = false
          }}
        />
      </div>
      <figcaption className="js-only">
        {fallback ? (
          <span className="orbit">Computational Core · {wire ? 'Mesh' : 'Surface'}</span>
        ) : (
          <button
            className="orbit"
            aria-label="Drag to rotate or click to rotate sculpture"
            title="Drag the core or click to rotate"
            onClick={() => {
              activate(true)
              s.x += Math.PI / 6
              render.current()
            }}
          >
            <Orbit />
            <span>Drag to rotate</span>
          </button>
        )}
        <div>
          <button
            className="icon"
            aria-label="Wireframe"
            title="Wireframe"
            aria-pressed={wire}
            onClick={() => {
              if (!fallback) activate(true)
              s.mesh = !wire
              setWire(!wire)
              render.current()
            }}
          >
            {wire ? <Scan /> : <Box />}
          </button>
          {!fallback && (
            <button
              className="icon"
              aria-label={paused ? 'Play rotation' : 'Pause rotation'}
              title={paused ? 'Play' : 'Pause'}
              onClick={() => {
                activate(true)
                s.paused = !paused
                pause(!paused)
                render.current()
              }}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  )
}
