import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { person } from './content'
import { N } from './naruto'
import { Seals, Shuriken, Sphere, Tails } from './NarutoWorld'

export function ChakraBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  return <motion.div className="chakrabar" style={{ scaleX }} aria-hidden="true" />
}

// A ki orb that trails the pointer and swells over anything clickable. Fine pointers only.
export function KiCursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current!
    const p = { x: -100, y: -100 }, c = { ...p }
    let raf = 0
    const move = (e: PointerEvent) => {
      p.x = e.clientX; p.y = e.clientY
      el.classList.toggle('is-hot', !!(e.target as Element).closest('a, button, .cap, .mission'))
    }
    const tick = () => {
      c.x += (p.x - c.x) * 0.18; c.y += (p.y - c.y) * 0.18
      el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`
      raf = requestAnimationFrame(tick)
    }
    addEventListener('pointermove', move); raf = requestAnimationFrame(tick)
    el.hidden = false
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  return <div className="kicursor" ref={ref} hidden aria-hidden="true"><span /><Shuriken /></div>
}

// The finale: hold the button to charge, release at full power to fire a beam across the screen.
export function Finale() {
  const [power, setPower] = useState(0)
  const [fired, setFired] = useState(0)
  const holding = useRef(false)
  useEffect(() => {
    let raf = 0, last = performance.now(), v = 0
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now
      const nv = holding.current ? Math.min(1, v + dt * 0.7) : Math.max(0, v - dt * 1.5)
      if (nv >= 1 && holding.current) { holding.current = false; setFired((f) => f + 1) }
      if (nv !== v) { v = nv; setPower(v) }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // Naruto easter egg: typing "rasengan" anywhere fires the beam.
    let typed = ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return
      typed = (typed + e.key.toLowerCase()).slice(-8)
      if (typed === 'rasengan') setFired((f) => f + 1)
    }
    addEventListener('keydown', onKey)
    return () => { cancelAnimationFrame(raf); removeEventListener('keydown', onKey) }
  }, [])
  const on = () => { holding.current = true }
  const off = () => { holding.current = false }
  return (
    <section className="finale" aria-labelledby="contact-h" style={{ '--p': power } as React.CSSProperties} data-fired={fired ? 'on' : undefined}>
      <span className="finale__beam" key={fired} aria-hidden="true" />
      <Tails p={power} />
      <div className="container finale__inner">
        <p className="kicker"><N naruto="last chapter: gather your chakra" plain="get in touch" /></p>
        <h2 id="contact-h">got a problem nobody owns? <span className="accent">send it my way.</span></h2>
        <a className="finale__mail" href={`mailto:${person.email}`}>{person.email}</a>
        <div className="finale__row">
          <button
            type="button" className="btn btn--secondary finale__charge hold"
            onPointerDown={on} onPointerUp={off} onPointerLeave={off} onPointerCancel={off}
            onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on() } }} onKeyUp={off} onBlur={off}
          >
            <span className="hold__fill" aria-hidden="true" />
            <Sphere />
            <span className="hold__text">{fired ? 'again? press and hold' : 'press and hold me'}</span>
          </button>
          <Seals p={power} />
          <span className="readout"><N naruto="chakra" plain="charge" /> {Math.round(power * 100)}%{power === 0 && !fired && ' (keep holding until 100)'}</span>
        </div>
        <p className="finale__where">{person.place}. Remote or on site, wherever the problem is.</p>
      </div>
    </section>
  )
}
