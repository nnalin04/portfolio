import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { person, roles, scouter } from './content'
import { N, NarutoNote } from './naruto'

// Ki field: particles orbit a centre that drifts toward the pointer, like energy gathering before an attack.
function KiField() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(devicePixelRatio || 1, 2)
    let w = 0, h = 0
    const resize = () => {
      w = cv.clientWidth; h = cv.clientHeight
      cv.width = w * dpr; cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const n = w < 700 ? 90 : 220
    const ps = Array.from({ length: n }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 60 + Math.random() * Math.max(w, h) * 0.55,
      s: (0.15 + Math.random() * 0.6) * (Math.random() < 0.5 ? -1 : 1),
      z: Math.random(),
      blue: Math.random() < 0.35,
    }))
    const c = { x: w * 0.72, y: h * 0.45 }, t = { ...c }
    let charge = 0, raf = 0, visible = true
    const onMove = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); t.x = e.clientX - b.left; t.y = e.clientY - b.top }
    let held = false
    const onDown = () => { held = true }
    const onUp = () => { held = false }
    const draw = () => {
      c.x += (t.x - c.x) * 0.04; c.y += (t.y - c.y) * 0.04
      charge = held ? Math.min(1, charge + 0.03) : charge * 0.97
      ctx.globalCompositeOperation = 'source-over'
      // fade old trails to transparent (not to dark) so the background world shows through
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalCompositeOperation = 'lighter'
      for (const p of ps) {
        if (!still) { p.a += p.s * 0.004 * (1 + charge * 6); p.r += (charge > 0.3 ? -1.6 : 0.25) * (0.5 + p.z) }
        if (p.r < 20) p.r = 40 + Math.random() * Math.max(w, h) * 0.55
        if (p.r > Math.max(w, h) * 0.7) p.r = 60
        const x = c.x + Math.cos(p.a) * p.r, y = c.y + Math.sin(p.a) * p.r * 0.62
        const size = 0.6 + p.z * 2.2
        ctx.fillStyle = p.blue ? `rgba(110, 190, 255, ${0.25 + p.z * 0.5})` : `rgba(255, 160, 70, ${0.25 + p.z * 0.55})`
        ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill()
      }
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 160 + charge * 120)
      g.addColorStop(0, `rgba(255, 170, 80, ${0.18 + charge * 0.3})`)
      g.addColorStop(1, 'rgba(255, 170, 80, 0)')
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
      if (!still && visible) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(draw) })
    io.observe(cv)
    addEventListener('resize', resize)
    addEventListener('pointermove', onMove)
    cv.parentElement!.addEventListener('pointerdown', onDown)
    addEventListener('pointerup', onUp)
    if (still) { for (let i = 0; i < 12; i++) draw() }
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp) }
  }, [])
  return <canvas className="kifield" ref={ref} aria-hidden="true" />
}

function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  const still = useReducedMotion()
  return (
    <>
      {text.split(' ').map((w, i) => (
        <span key={i}><span className="mask">
          <motion.span
            className="mask__in"
            initial={still ? false : { y: '110%', rotate: 4 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{ duration: 0.9, delay: delay + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
          >{w}</motion.span></span>{' '}</span>
      ))}
    </>
  )
}

function RoleCycler() {
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % roles.length), 2200); return () => clearInterval(id) }, [])
  return (
    <span className="cycler" aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[i]}
          className="cycler__word"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >{roles[i]}</motion.span>
      </AnimatePresence>
    </span>
  )
}

export function Hero() {
  return (
    <section className="hero" id="top">
      <KiField />
      <div className="hero__inner container">
        <motion.p className="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <span className="status__dot" aria-hidden="true" /> open to forward-deployed, backend and AI product roles
        </motion.p>
        <h1 className="hero__head">
          <span className="hero__line"><Words text="give me a problem." /></span>
          <span className="hero__line hero__line--accent"><Words text="i'll ship the whole system." delay={0.35} /></span>
        </h1>
        <motion.div className="hero__sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
          <p>Backend engineer by trade: six years in production, four of them on payment rails. Forward deployed by nature. Lately I ship <RoleCycler /></p>
          <div className="actions">
            <a className="btn btn--primary" href={`mailto:${person.email}`}><N naruto="start a mission" plain="work with me" /></a>
            <a className="btn btn--secondary" href="#missions">see what i've shipped</a>
          </div>
        </motion.div>
        <NarutoNote />
        <motion.dl className="scouter" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
          <span className="scouter__label">at a glance</span>
          {scouter.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </motion.dl>
      </div>
      <span className="hero__hint" aria-hidden="true"><N naruto="click and hold anywhere: the chakra gathers" plain="click and hold anywhere" /></span>
    </section>
  )
}
