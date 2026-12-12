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
  const mid = useTransform(scrollY, [0, 1200], [0, 90])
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
      <motion.svg className="world__layer" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ y: mid }}>
        {/* a carved cliff: four plain stone heads, no likeness of anyone */}
        <path className="world__cliff" d="M880 600V330q20-60 70-70 40-50 100-40 50-40 110-10 60-30 110 10 50 0 70 60 40 20 50 80V600Z" />
        {[960, 1060, 1160, 1260].map((x, i) => (
          <g key={x} className="world__head" transform={`translate(${x} ${300 + (i % 2) * 14})`}>
            <path d="M-34 70V10q0-40 34-44 34 4 34 44v60" />
            <path className="world__carve" d="M-20 8h14M6 8h14M-10 40h20" />
          </g>
        ))}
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

/** A substitution-style puff of smoke the first time each section heading scrolls in. */
function useSmokeOnHeadings(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        io.unobserve(e.target)
        const puff = document.createElement('span')
        puff.className = 'poof'
        puff.setAttribute('aria-hidden', 'true')
        e.target.appendChild(puff)
        puff.addEventListener('animationend', () => puff.remove(), { once: true })
      }
    }, { threshold: 0.6 })
    document.querySelectorAll('.section h2').forEach((h) => io.observe(h))
    return () => io.disconnect()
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
