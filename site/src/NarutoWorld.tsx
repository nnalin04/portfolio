import type { CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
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

// Faint ninja-tool wallpaper: kunai, shuriken, seal tags, a spiral and a brushed kanji.
// Drawn from scratch, kept at a few percent opacity so it never competes with the content.
const KUNAI = [{ x: 6, y: 58, r: 28 }, { x: 88, y: 64, r: -152 }, { x: 47, y: 86, r: 200 }]
const STARS = [{ x: 18, y: 30, s: 1 }, { x: 76, y: 44, s: 0.7 }, { x: 60, y: 14, s: 0.55 }]
const TAGS = [{ x: 93, y: 20, r: 6, k: '封' }, { x: 3, y: 14, r: -8, k: '忍' }]

function Wallpaper({ y }: { y: MotionValue<number> }) {
  return (
    <motion.div className="wall" aria-hidden="true" style={{ y }}>
      <svg className="wall__spiral" viewBox="-50 -50 100 100" style={{ left: '62%', top: '52%' }}>
        <path d={SPIRAL} fill="none" />
      </svg>
      <span className="wall__kanji" style={{ left: '4%', top: '34%' }}>忍</span>
      {KUNAI.map((k, i) => (
        <svg key={i} className="wall__kunai" viewBox="0 0 24 84" style={{ left: `${k.x}%`, top: `${k.y}%`, rotate: `${k.r}deg` }}>
          <path d="M12 0 18 30 12 37 6 30Z" />
          <rect x="10.5" y="37" width="3" height="32" />
          <circle cx="12" cy="76" r="6" fill="none" strokeWidth="2.4" />
        </svg>
      ))}
      {STARS.map((s, i) => (
        <svg key={i} className="wall__star" viewBox="0 0 24 24" style={{ left: `${s.x}%`, top: `${s.y}%`, scale: s.s, '--i': i } as CSSProperties}>
          <path d="M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z" />
          <circle cx="12" cy="12" r="2.2" className="wall__hole" />
        </svg>
      ))}
      {TAGS.map((t, i) => (
        <span key={i} className="wall__tag" style={{ left: `${t.x}%`, top: `${t.y}%`, rotate: `${t.r}deg`, '--i': i } as CSSProperties}>{t.k}</span>
      ))}
    </motion.div>
  )
}

// an Archimedean spiral, 3.5 turns
const SPIRAL = 'M' + Array.from({ length: 120 }, (_, i) => {
  const a = (i / 119) * Math.PI * 7
  const r = 2 + (i / 119) * 44
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
}).join('L')

export function NarutoWorld() {
  const { on } = useNaruto()
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const far = useTransform(scrollY, [0, 1200], [0, 40])
  const near = useTransform(scrollY, [0, 1200], [0, 160])
  const moon = useTransform(scrollY, [0, 1200], [0, 120])
  const dim = useTransform(scrollY, [0, 700], [1, 0.32])
  const wall = useTransform(scrollY, [0, 4000], [0, -140])

  if (!on) return null
  return (
    <>
    <motion.div className="world" aria-hidden="true" style={{ opacity: dim }}>
      <motion.div className="world__moon" style={{ y: moon }} />
      <motion.svg className="world__layer" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ y: far }}>
        <path className="world__far" d="M0 420 140 330 260 380 420 270 560 360 700 300 860 380 1000 290 1160 360 1300 300 1440 350V600H0Z" />
      </motion.svg>
      <motion.svg className="world__layer" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMax slice" style={{ y: near }}>
        {/* telegraph poles and sagging wires over the rooftops */}
        <g className="world__wires">
          {[150, 520, 900, 1280].map((x) => <path key={x} d={`M${x} 520V360M${x - 22} 372h44M${x - 16} 386h32`} />)}
          <path d="M-20 380Q70 410 150 372T520 372T900 372T1280 372T1460 380M-20 394Q70 424 150 386T520 386T900 386T1280 386T1460 394" fill="none" />
        </g>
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
    <Wallpaper y={wall} />
    </>
  )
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
