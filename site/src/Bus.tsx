import { useEffect, useRef, useState } from 'react'
import { lanes } from './content'

const PACKETS = 3
const SECRET = 'rasengan'

// The hero signature: two message lanes with packets flowing between real steps.
// Holding "charge" speeds the packets up; full charge (or typing the secret word) fires a beam down both lanes.
export function Bus() {
  const packets = useRef<(HTMLSpanElement | null)[]>([])
  const charge = useRef(0)
  const holding = useRef(false)
  const [level, setLevel] = useState(0)
  const [beam, setBeam] = useState(0) // bumps to replay the beam

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pos = packets.current.map((_, i) => ((i % PACKETS) / PACKETS + Math.floor(i / PACKETS) * 0.17) % 1)
    let last = performance.now()
    let raf = 0
    let shown = -1
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      charge.current = holding.current ? Math.min(1, charge.current + dt * 0.45) : Math.max(0, charge.current - dt * 0.6)
      if (charge.current >= 1 && holding.current) {
        holding.current = false
        charge.current = 0
        setBeam((b) => b + 1)
      }
      const speed = 0.09 * (1 + charge.current * 5)
      packets.current.forEach((el, i) => {
        if (!el) return
        if (!still) pos[i] = (pos[i] + dt * speed) % 1
        el.style.transform = `translateX(${(pos[i] * 100).toFixed(2)}%)`
      })
      const pct = Math.round(charge.current * 100)
      if (pct !== shown) { shown = pct; setLevel(pct) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    let typed = ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return
      typed = (typed + e.key.toLowerCase()).slice(-SECRET.length)
      if (typed === SECRET) setBeam((b) => b + 1)
    }
    addEventListener('keydown', onKey)
    return () => { cancelAnimationFrame(raf); removeEventListener('keydown', onKey) }
  }, [])

  const start = () => { holding.current = true }
  const stop = () => { holding.current = false }

  return (
    <figure className="bus well blueprint" data-beam={beam ? "on" : undefined} style={{ '--p': level / 100 } as React.CSSProperties}>
      {lanes.map((lane, li) => (
        <div className="lane" key={lane.label}>
          <span className="lane__label">{lane.label}</span>
          <div className="lane__track">
            <span className="lane__wire" aria-hidden="true" />
            <span className="lane__beam" aria-hidden="true" key={`beam${beam}`} />
            {Array.from({ length: PACKETS }, (_, pi) => (
              <span className="packet" aria-hidden="true" key={pi} ref={(el) => { packets.current[li * PACKETS + pi] = el }}>
                <i />
              </span>
            ))}
            <ol className="lane__nodes">
              {lane.nodes.map((n) => <li key={n}>{n}</li>)}
            </ol>
          </div>
        </div>
      ))}
      <figcaption className="bus__foot">
        <button
          type="button"
          className="btn btn--secondary charge hold"
          onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start() } }}
          onKeyUp={stop} onBlur={stop}
          aria-describedby="charge-readout"
        >
          <span className="hold__fill" aria-hidden="true" />
          <span className="hold__text">press and hold: more traffic</span>
        </button>
        <span className="readout" id="charge-readout" aria-live="off">
          load <span className="num">{String(level).padStart(3, ' ')}</span>%
        </span>
        <span className="readout bus__over">{beam ? "full load, and still no message lost or doubled" : 'every message delivered exactly once'}</span>
      </figcaption>
    </figure>
  )
}
