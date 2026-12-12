import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { builds, capabilities, caseStudy, missions, powerLevels, principles, techniques } from './content'
import { N, useNaruto } from './naruto'

export function Marquee() {
  const items = techniques.flatMap((t) => t.items)
  return (
    <div className="marquee" aria-label="Stack">
      <ul className="marquee__track">
        {[...items, ...items].map((x, i) => <li key={i} aria-hidden={i >= items.length || undefined}>{x}</li>)}
      </ul>
    </div>
  )
}

// Tracks the pointer so a soft light follows it across the card.
const spot = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Glyph({ k }: { k: string }) {
  switch (k) {
    case 'backend': return <svg viewBox="0 0 120 40" className="glyph g-queue"><line x1="4" y1="20" x2="116" y2="20" /><circle r="5" cy="20" /><circle r="5" cy="20" /><circle r="5" cy="20" /></svg>
    case 'ai': return <svg viewBox="0 0 120 40" className="glyph g-graph"><path d="M10 30 L40 10 L70 28 L100 8" /><circle cx="10" cy="30" r="4" /><circle cx="40" cy="10" r="4" /><circle cx="70" cy="28" r="4" /><circle cx="100" cy="8" r="4" /></svg>
    case 'mobile': return <svg viewBox="0 0 120 40" className="glyph g-phone"><rect x="45" y="2" width="30" height="36" rx="5" /><line x1="51" x2="69" y1="12" y2="12" /><line x1="51" x2="64" y1="19" y2="19" /><line x1="51" x2="67" y1="26" y2="26" /></svg>
    case 'cloud': return <svg viewBox="0 0 120 40" className="glyph g-bars"><rect x="20" y="10" width="14" height="28" /><rect x="44" y="10" width="14" height="28" /><rect x="68" y="10" width="14" height="28" /><rect x="92" y="10" width="14" height="28" /></svg>
    case 'product': return <svg viewBox="0 0 120 40" className="glyph g-ring"><circle cx="60" cy="20" r="15" /><circle cx="60" cy="20" r="15" className="g-ring__fill" /></svg>
    default: return <svg viewBox="0 0 120 40" className="glyph g-target"><circle cx="60" cy="20" r="4" /><circle cx="60" cy="20" r="10" /><circle cx="60" cy="20" r="17" /></svg>
  }
}

export function Capabilities() {
  return (
    <section className="section container" id="capabilities" aria-labelledby="cap-h">
      <p className="kicker">one engineer, every layer</p>
      <h2 id="cap-h">backend at the core. <span className="accent">anything around it.</span></h2>
      <ul className="caps">
        {capabilities.map((c, i) => (
          <li className="cap" key={c.key} onPointerMove={spot} data-reveal style={{ '--i': i } as CSSProperties}>
            <span className="cap__n">{String(i + 1).padStart(2, '0')}</span>
            <Glyph k={c.key} />
            <h3>{c.title}</h3>
            <p>{c.line}</p>
            <span className="cap__proof">where: {c.proof}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

// Counts up from zero once in view; renders the final value on the server.
function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const still = useReducedMotion()
  const m = value.match(/^(\D*)([\d.]+)(.*)$/)
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (!m || still) return
    const target = parseFloat(m[2]), dec = m[2].includes('.') ? 1 : 0
    if (!inView) { setShown(m[1] + (0).toFixed(dec) + m[3]); return }
    const c = animate(0, target, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(m[1] + v.toFixed(dec) + m[3]) })
    return () => c.stop()
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{shown}</span>
}

export function PowerLevels() {
  return (
    <section className="section container" aria-labelledby="power-h">
      <p className="kicker">impact, measured in production</p>
      <h2 id="power-h">results</h2>
      <ul className="figures">
        {powerLevels.map((p, i) => (
          <li className="figure-cell" key={p.what} data-reveal style={{ '--i': i } as CSSProperties}>
            <p className="figure"><span className="figure__value"><Counter value={p.value} /></span> <span className="readout">{p.unit}</span></p>
            <p className="figure__what">{p.what}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

const atlasLog = [
  ['technical', 'sma 50/200 trend regime, rsi filter', 'signal'],
  ['fundamental', 'valuation and quality', 'context'],
  ['sentiment', 'news sentiment', 'context'],
  ['shareholding', 'promoter, fii, dii, pledge', 'context'],
  ['crew', 'rationale from past lessons', 'decide'],
]

function Visual({ name }: { name: string }) {
  if (name === 'ai resume builder') return <img src="/work/resume-builder.jpg" alt="The live Resume Builder landing page" width={1440} height={900} loading="lazy" />
  if (name === 'bonaca') return <img src="/work/bonaca.jpg" alt="The bonaca.in home page: Parents getting older? Stay on top of their wellbeing." width={1440} height={900} loading="lazy" />
  if (name === 'atlas') return (
    <ol className="term">
      {atlasLog.map(([a, b, c], i) => (
        <li key={a} style={{ '--i': i } as CSSProperties}><span className="term__agent">{a}</span><span>{b}</span><span className={c === 'decide' ? 'term__buy' : 'term__ok'}>{c}</span></li>
      ))}
    </ol>
  )
  const steps = name === 'kitchenledger'
    ? ['fastify gateway', 'auth service', 'inventory service', 'finance service', 'ai service + celery', 'notifications', 'rabbitmq events', 'postgres row-level security']
    : ['story analyst', 'scriptwriter', 'character designer', 'director', 'animator', 'audio', 'editor', 'critic']
  return (
    <ol className="pipe">
      {steps.map((s, i) => <li key={s} style={{ '--i': i } as CSSProperties}>{s}</li>)}
    </ol>
  )
}

const RANK_NOTE: Record<string, string> = { s: 's-rank mission, the hardest kind', a: 'a-rank mission', b: 'b-rank mission' }

function Rank({ r }: { r: string }) {
  if (!useNaruto().on) return null
  return (
    <span className="rankrow">
      <span className={`rank${r === 's' ? '' : ' rank--small'}`} aria-hidden="true">{r}</span>
      <span className="rankrow__note">{RANK_NOTE[r]}</span>
    </span>
  )
}

export function Missions() {
  const all = [
    { rank: caseStudy.rank, name: caseStudy.name, line: caseStudy.lines.join(' '), stack: caseStudy.role + '. spring boot, postgresql, expo, gcp', live: caseStudy.live, code: undefined },
    ...missions,
  ]
  return (
    <section className="section container" id="missions" aria-labelledby="missions-h">
      <p className="kicker"><N naruto="missions, ranked like a ninja's: s is the hardest" plain="shipped, not just started" /></p>
      <h2 id="missions-h">projects</h2>
      <ol className="stack">
        {all.map((m, i) => (
          <li className="mission" data-reveal-mission key={m.name} style={{ '--i': i } as CSSProperties} onPointerMove={spot}>
            <div className="mission__copy">
              <Rank r={m.rank} />
              <h3>{m.name}</h3>
              <p>{m.line}</p>
              <span className="readout">{m.stack}</span>
              <span className="index__links">
                {m.live && <a href={m.live} target="_blank" rel="noopener noreferrer">{m.name === 'bonaca' ? 'visit bonaca.in' : 'open the app'}</a>}
                {m.code ? <a href={m.code}>code</a> : <span className="readout">private repo, 650 commits</span>}
              </span>
            </div>
            {m.live
              ? <a className="mission__visual mission__visual--link" href={m.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${m.name} in a new tab`}><Visual name={m.name} /><span className="mission__open">open {m.live.replace('https://', '')}</span></a>
              : <div className="mission__visual"><Visual name={m.name} /></div>}
          </li>
        ))}
      </ol>
      <Builds />
    </section>
  )
}

export function Builds() {
  return (
    <div className="builds">
      <p className="builds__head">more builds</p>
      <ul className="builds__grid">
        {builds.map((b, i) => (
          <li className="build" key={b.name} onPointerMove={spot} data-reveal style={{ '--i': i } as CSSProperties}>
            <span className={`badge badge--${b.status.replace(' ', '-')}`}>{b.status}</span>
            <h3>{b.name}</h3>
            <p>{b.line}</p>
            <span className="readout">{b.stack}</span>
            {b.link && <a href={b.link} target="_blank" rel="noopener noreferrer">code</a>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function About() {
  return (
    <section className="section container" id="about" aria-labelledby="about-h">
      <p className="kicker"><N naruto="my ninja way" plain="how i work" /></p>
      <h2 id="about-h">about</h2>
      <div className="about">
        <p className="about__lead">
          I like the parts of a system where mistakes cost real money. For four years at Deutsche Bank I worked on a routing engine moving
          20–30 million payments a day. Outside work I take products from idea to production on a near-zero budget, with AI agents doing
          the typing and me owning the design.
        </p>
        <ol className="principles">
          {principles.map(([h, t], i) => (
            <li key={h} data-reveal style={{ '--i': i } as CSSProperties}>
              <span className="principles__n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{h}</h3>
              <p>{t}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
