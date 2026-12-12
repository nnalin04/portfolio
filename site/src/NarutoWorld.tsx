import { useEffect, type CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useNaruto } from './naruto'

// Test branch: a hidden-village night drawn from scratch. Original shapes only:
// no characters, no faces, no village symbol. Lives behind the page, only in Naruto mode.

const LEAVES = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 61) % 100,
  d: 9 + ((i * 7) % 8),
  delay: -((i * 3.7) % 14),
  s: 0.6 + ((i * 13) % 7) / 10,
  sway: 30 + ((i * 17) % 60),
}))

function Leaf() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M3 21C3 11 9 4 21 3c-1 12-8 18-18 18Z" fill="currentColor" />
      <path d="M3 21 15 9" stroke="var(--world-night)" strokeWidth="1.2" fill="none" />
    </svg>
  )
}

export function NarutoWorld() {
  const { on } = useNaruto()
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const far = useTransform(scrollY, [0, 1200], [0, 40])
  const near = useTransform(scrollY, [0, 1200], [0, 160])
  const moon = useTransform(scrollY, [0, 1200], [0, 120])
  const dim = useTransform(scrollY, [0, 700], [1, 0.32])

  useSmokeOnHeadings(on && !still)

  if (!on) return null
  return (
    <motion.div className="world" aria-hidden="true" style={{ opacity: dim }}>
      <motion.div className="world__moon" style={{ y: moon }} />
      <motion.svg className="world__layer" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ y: far }}>
        <path className="world__far" d="M0 420 140 330 260 380 420 270 560 360 700 300 860 380 1000 290 1160 360 1300 300 1440 350V600H0Z" />
      </motion.svg>
      <motion.svg className="world__layer" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ y: near }}>
        {/* rooftops of the village, with lanterns */}
        <path className="world__roofs" d="M0 520h60l30-26 30 26h40v-30l50-30 50 30v30h40l20-18 20 18h70l40-34 40 34h30v-46l60-36 60 36v46h50l26-20 26 20h80l46-38 46 38h40v-28l40-24 40 24v28h60l30-24 30 24h70l44-30 44 30h60V600H0Z" />
        {[95, 214, 455, 610, 790, 1015, 1210, 1350].map((x, i) => (
          <circle key={x} className="world__lantern" cx={x} cy={540} r="5" style={{ '--i': i } as CSSProperties} />
        ))}
      </motion.svg>
      {!still && (
        <div className="world__leaves">
          {LEAVES.map((l, i) => (
            <span key={i} className="leaf" style={{ '--x': `${l.x}%`, '--d': `${l.d}s`, '--delay': `${l.delay}s`, '--s': l.s, '--sway': `${l.sway}px` } as CSSProperties}>
              <Leaf />
            </span>
          ))}
        </div>
      )}
    </motion.div>
  )
}

/** The area the element's content actually covers (a heading's text, not its full-width box). */
function contentRect(el: Element) {
  if (el.tagName === 'H2') {
    const r = document.createRange()
    r.selectNodeContents(el)
    return r.getBoundingClientRect()
  }
  return el.getBoundingClientRect()
}

/** Shadow-clone style smoke: round cloud puffs billow out around `el`, hold, then drift and fade, while `el` appears out of them. */
export function poof(el: Element) {
  const box = contentRect(el)
  if (!box.width) return
  const cloud = document.createElement('div')
  cloud.className = 'poof'
  cloud.setAttribute('aria-hidden', 'true')
  Object.assign(cloud.style, { left: `${box.left + scrollX}px`, top: `${box.top + scrollY}px`, width: `${box.width}px`, height: `${box.height}px` })
  const n = Math.round(Math.min(22, 8 + box.width / 70))
  const base = Math.max(54, Math.min(120, box.height * 1.1))
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span')
    p.className = 'puff'
    // spread puffs along the element, mostly on its edge, so the cloud wraps it
    const t = n === 1 ? 0.5 : i / (n - 1)
    const x = t * box.width + (Math.random() - 0.5) * base * 0.6
    const y = box.height / 2 + (i % 2 ? -1 : 1) * box.height * (0.25 + Math.random() * 0.35)
    const size = base * (0.7 + Math.random() * 0.7)
    Object.assign(p.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` })
    const dx = (x - box.width / 2) / box.width * 60 + (Math.random() - 0.5) * 30
    const dy = (i % 2 ? -1 : 1) * (20 + Math.random() * 30)
    // puffs stay opaque so they merge into one cloud; the cloud as a whole fades below
    p.animate([
      { transform: 'scale(0.05)' },
      { transform: 'scale(1.08)', offset: 0.16 },
      { transform: 'scale(1)', offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.4)` },
    ], { duration: 2200, delay: Math.random() * 140, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' })
    cloud.appendChild(p)
  }
  document.body.appendChild(cloud)
  cloud.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: 2300, easing: 'ease-in', fill: 'both' })
  el.animate([
    { opacity: 0, filter: 'blur(10px)' },
    { opacity: 0, filter: 'blur(10px)', offset: 0.3 },
    { opacity: 1, filter: 'blur(0)' },
  ], { duration: 900, easing: 'ease-out' })
  setTimeout(() => cloud.remove(), 2800)
}

const POOF_TARGETS = '.section h2, .arc h3, .mission h3, .cap h3'

/** Smoke the first time each heading, card or experience entry scrolls in, and on every case-file switch. */
function useSmokeOnHeadings(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        io.unobserve(e.target)
        poof(e.target)
      }
    }, { threshold: 0.45 })
    document.querySelectorAll(POOF_TARGETS).forEach((el) => io.observe(el))
    const cf = document.querySelector('.cf')
    const mo = new MutationObserver((recs) => {
      for (const r of recs) r.addedNodes.forEach((n) => { if (n instanceof Element && n.classList.contains('cf__card')) { const h = n.querySelector('h3'); if (h) poof(h) } })
    })
    if (cf) mo.observe(cf, { childList: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [enabled])
}

const SEALS = ['rat', 'ox', 'tiger', 'hare', 'dragon', 'snake', 'horse', 'ram', 'monkey', 'bird', 'dog', 'boar']

/** The hand-seal sequence that plays while the finale charges. `p` is 0..1. */
export function Seals({ p }: { p: number }) {
  const { on } = useNaruto()
  if (!on || p <= 0) return null
  const i = Math.min(SEALS.length - 1, Math.floor(p * SEALS.length))
  return (
    <p className="seals" aria-hidden="true">
      <span className="seals__k">seal {i + 1} of 12</span>
      <motion.b key={i} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{p >= 0.99 ? 'release' : SEALS[i]}</motion.b>
    </p>
  )
}

/** A spiralling chakra sphere that grows on the charge button. */
export function Sphere() {
  const { on } = useNaruto()
  if (!on) return null
  return <span className="sphere" aria-hidden="true"><span /><span /></span>
}

/** A spinning star inside the trailing cursor. */
export function Shuriken() {
  const { on } = useNaruto()
  if (!on) return null
  return (
    <svg className="shuriken" viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true">
      <path d="M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z" fill="currentColor" />
      <circle r="2.2" fill="var(--color-paper)" />
    </svg>
  )
}

/** Nine tails of chakra fanning out as the charge rises: one more tail every ~11%. Abstract flames, no creature. */
const BEASTS = ['shukaku', 'matatabi', 'isobu', 'son goku', 'kokuo', 'saiken', 'chomei', 'gyuki', 'kurama']

export function Tails({ p }: { p: number }) {
  const { on } = useNaruto()
  if (!on) return null
  const n = Math.min(9, Math.floor(p * 9 + 0.0001))
  return (
    <>
    {n > 0 && (
      <p className="beast" aria-hidden="true">
        <span className="beast__k">{n} {n === 1 ? 'tail' : 'tails'}</span>
        <motion.b key={n} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{BEASTS[n - 1]}</motion.b>
      </p>
    )}
    <svg className="tails" viewBox="-200 -200 400 220" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const a = -160 + i * 17.5
        return (
          <g key={i} transform={`rotate(${a + 90})`} style={{ '--i': i } as CSSProperties}>
            <path className="tail" d="M0 0C-18-50 22-90 4-150C30-110 34-60 0 0Z" />
          </g>
        )
      })}
    </svg>
    </>
  )
}
