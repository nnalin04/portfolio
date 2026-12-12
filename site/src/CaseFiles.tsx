import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Deutsche Bank case files. Facts: Portfolio Source Dossier §4, [CONFIRMED] items only.
// No internal system names, no people's names (dossier §13).

/** Steps 0..n-1 forever, one every `ms`; frozen on the last step under reduced motion. */
function useTicker(n: number, ms: number) {
  const still = useReducedMotion()
  const [i, setI] = useState(still ? n - 1 : 0)
  useEffect(() => {
    if (still) { setI(n - 1); return }
    const id = setInterval(() => setI((x) => (x + 1) % n), ms)
    return () => clearInterval(id)
  }, [n, ms, still])
  return [i, setI] as const
}

const iterations = [
  ['plain java sockets', 'Rejected: connection and session handling would not hold under real load.'],
  ['netty', 'Non-blocking I/O fixed throughput, but sessions still needed a model.'],
  ['completablefuture sessions', 'Futures are one-shot: when the test server restarted, nothing noticed the drop.'],
  ['executorservice + scheduled checks', 'Continuous health checks every 30 s; on failure, tear down, log in, re-sign, resend.'],
  ['approved base, then enhancements', 'Acknowledgment monitoring, reprocessing, configurable timeouts. Live in about five months.'],
]

function GatewayVisual() {
  const [i, setI] = useTicker(iterations.length, 2600)
  return (
    <div className="cf-vis cf-iter">
      <ol className="cf-iter__steps">
        {iterations.map(([t], k) => (
          <li key={t}>
            <button type="button" className={k === i ? 'is-on' : k < i ? 'is-done' : ''} onClick={() => setI(k)}>
              <span className="cf-iter__n">v{k + 1}</span>{t}
            </button>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait">
        <motion.p key={i} className="cf-iter__why" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {iterations[i][1]}
        </motion.p>
      </AnimatePresence>
      <div className="cf-beat" aria-hidden="true"><span /><em>heartbeat every 30 s</em></div>
    </div>
  )
}

// Offsets 41..48. Story: 41-46 sent; commit fails; replay from 44; 44-46 skipped via Ignite; 47-48 sent.
const dedupFrames = [
  { cur: 41, note: 'consume and send', state: {} as Record<number, string> },
  { cur: 46, note: 'sent up to offset 46; ignite records 46', state: { 41: 'sent', 42: 'sent', 43: 'sent', 44: 'sent', 45: 'sent', 46: 'sent' } },
  { cur: 44, note: 'offset commit failed: the consumer replays from 44', state: { 41: 'sent', 42: 'sent', 43: 'sent', 44: 'replay', 45: 'replay', 46: 'replay' } },
  { cur: 46, note: '44 to 46 are at or behind 46 in ignite: skipped, never paid twice', state: { 41: 'sent', 42: 'sent', 43: 'sent', 44: 'skip', 45: 'skip', 46: 'skip' } },
  { cur: 48, note: '47 and 48 are new: sent, cache moves to 48', state: { 41: 'sent', 42: 'sent', 43: 'sent', 44: 'skip', 45: 'skip', 46: 'skip', 47: 'sent', 48: 'sent' } },
]

function DedupVisual() {
  const [i] = useTicker(dedupFrames.length, 2200)
  const f = dedupFrames[i]
  const cache = i === 0 ? '—' : i === 4 ? '48' : '46'
  return (
    <div className="cf-vis cf-dedup">
      <p className="cf-label">kafka partition</p>
      <ol className="cf-offsets">
        {[41, 42, 43, 44, 45, 46, 47, 48].map((o) => (
          <li key={o} className={`${f.state[o] ?? ''}${o === f.cur ? ' is-cur' : ''}`}>{o}</li>
        ))}
      </ol>
      <div className="cf-ignite">
        <span className="cf-label">ignite: group + topic + partition → last sent</span>
        <motion.strong key={cache} initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{cache}</motion.strong>
        <span className="cf-label">4 nodes across 2 sites</span>
      </div>
      <p className="cf-note" aria-live="off">{f.note}</p>
    </div>
  )
}

// End of day: MX pages arrive out of order; MT goes out only in sequence.
const arrival = [3, 1, 5, 2, 4]
function EodVisual() {
  const [missing, setMissing] = useState(false)
  const [i] = useTicker(arrival.length + 2, 1300)
  const got = new Set(arrival.slice(0, Math.min(i, arrival.length)).filter((p) => !(missing && p === 4)))
  const done = i > arrival.length
  const complete = got.size === 5
  return (
    <div className="cf-vis cf-eod">
      <div className="cf-eod__head">
        <span className="cf-label">mx pages, any order, over 1–2 hours</span>
        <button type="button" className="cf-switch" aria-pressed={missing} onClick={() => setMissing((m) => !m)}>
          {missing ? 'scenario: page 4 never arrives' : 'scenario: all pages arrive'}
        </button>
      </div>
      <ol className="cf-pages">
        {[1, 2, 3, 4, 5].map((p) => (
          <li key={p} className={got.has(p) ? 'is-in' : ''}>p{p}{p === 5 && <small>last</small>}</li>
        ))}
      </ol>
      <p className="cf-eod__check">complete? <b className={done ? (complete ? 'yes' : 'no') : ''}>{done ? (complete ? 'Y' : 'N') : '…'}</b> <span className="cf-label">checked in one database query</span></p>
      <p className="cf-note">
        {!done ? 'waiting for cutoff' : complete ? 'publish mt messages downstream, in sequence' : 'error route: email alert, notify upstream, empty messages downstream'}
      </p>
    </div>
  )
}

function SplitVisual() {
  const [i] = useTicker(2, 2600)
  const parts = ['routing rules', 'conversion engines', 'clearing connectivity', 'and more']
  return (
    <div className={`cf-vis cf-split${i ? ' is-split' : ''}`}>
      <motion.div layout className="cf-split__box">
        {i === 0 && <span className="cf-label">one orchestrator, growing with every feature</span>}
        <div className="cf-split__parts">
          {parts.map((p) => <motion.span layout key={p} className="cf-split__part">{p}</motion.span>)}
        </div>
      </motion.div>
      <div className="cf-split__bus" aria-hidden="true"><span>kafka</span></div>
      <p className="cf-note">{i ? 'independent services, talking only through kafka events: +35% throughput' : 'the monolith before the split'}</p>
    </div>
  )
}

function MigrationVisual() {
  const [i] = useTicker(5, 1400)
  const n = 24
  return (
    <div className="cf-vis cf-mig">
      <ul className="cf-mig__grid">
        {Array.from({ length: n }, (_, k) => {
          const wave = Math.floor(k / 6)
          return <li key={k} className={wave < i ? 'is-done' : ''} style={{ '--k': k % 6 } as CSSProperties} />
        })}
      </ul>
      <p className="cf-note">{i === 0 ? 'java 8 on openshift 3, near end of life, audit deadline' : i < 4 ? `wave ${i} of 4: fix libraries, patch vulnerabilities, upgrade spring boot, validate, roll out` : 'java 21 on openshift 4, in about three weeks'}</p>
    </div>
  )
}

const cases = [
  {
    id: 'gateway', tab: 'swiss clearing gateway', flag: 'flagship',
    title: 'An in-house TCP/IP link to Swiss clearing',
    problem: 'A Swiss regulatory requirement meant payment flows had to leave a third-party intermediary that charged per transaction. Nobody on the team had built raw TCP/IP connectivity.',
    approach: ['Volunteered, gathered requirements and designed it alone for the first two months; built about 70% of it as the team grew around it.', 'Netty over mTLS, signed messages, protocol login with correlation IDs, length-header framing over the TCP stream.', 'Acknowledgment monitoring, automatic reconnect and reprocessing of anything unconfirmed.'],
    outcome: 'Vendor replaced, audit met, about €200K a year saved. Production in about five months.',
    tech: ['java', 'netty', 'mtls', 'concurrency', 'tcp/ip'],
    Visual: GatewayVisual,
  },
  {
    id: 'dedup', tab: 'kafka + ignite dedup', flag: '€1B protected',
    title: 'Making sure a payment never goes out twice',
    problem: 'Kafka consumers are at-least-once. When a send succeeded but the offset commit failed, the next poll replayed the message: a duplicate payment. A misconfiguration elsewhere had shown about €1B could be at risk within an hour.',
    approach: ['Weighed Kafka Streams against an external cache, and chose Apache Ignite: fixing a Kafka problem with more Kafka was not ideal.', 'Key: consumer group + topic + partition. Value: the last offset sent. Anything at or behind it is committed and skipped.', 'Layered with idempotent producers, then rolled out as a pattern across the services.'],
    outcome: 'Duplicate replays stopped at source across about €1B of corporate payment flows.',
    tech: ['kafka', 'apache ignite', 'idempotency'],
    Visual: DedupVisual,
  },
  {
    id: 'eod', tab: 'end-of-day settlement', flag: 'designed under ambiguity',
    title: 'Putting out-of-order MX pages back in sequence',
    problem: 'At end of day, settlement arrives as many ISO 20022 MX pages over one to two hours, out of order, and the last page can come at any time. Downstream needs SWIFT MT messages, in sequence.',
    approach: ['Pushed the completeness check into a database query with a Y/N toggle, instead of loading an already busy processor.', 'Complete at cutoff: publish everything in order. Incomplete: take the error route, but still keep downstream in step.'],
    outcome: 'Running in production after two to three rounds of testing.',
    tech: ['iso 20022 mx', 'swift mt', 'oracle sql'],
    Visual: EodVisual,
  },
  {
    id: 'split', tab: 'monolith to services', flag: '+35% throughput',
    title: 'Splitting the payment orchestrator',
    problem: 'The orchestrator kept growing with every feature: conversion engines, clearing connectivity and more. Every change meant redeploying all of it.',
    approach: ['Led the split into independently deployable services connected by Kafka events: the largest architectural change on the platform, over three to four months.'],
    outcome: 'About 35% more throughput, and services that deploy and scale alone.',
    tech: ['spring boot', 'kafka', 'event-driven'],
    Visual: SplitVisual,
  },
  {
    id: 'migration', tab: 'platform migration', flag: 'about 3 weeks',
    title: 'Java 8 to 21 and OpenShift 3 to 4, against an audit deadline',
    problem: 'The platform was on OpenShift 3 and Java 8, both near end of life, with growing open-source vulnerabilities and an internal audit coming.',
    approach: ['Migrated the services in waves: library fixes, vulnerability remediation, Spring Boot upgrade, per-service validation, coordinated rollouts.', 'Left behind a repeatable migration pattern with local vulnerability scanning that sped up later upgrades.'],
    outcome: 'Audit and regulatory compliance in about three weeks.',
    tech: ['java 21', 'openshift 4', 'spring boot 3'],
    Visual: MigrationVisual,
  },
]

export function CaseFiles() {
  const [i, setI] = useState(0)
  const c = cases[i]
  const still = useReducedMotion()
  return (
    <section className="section container" id="cases" aria-labelledby="cases-h">
      <p className="kicker">deutsche bank, opened up</p>
      <h2 id="cases-h">case files</h2>
      <div className="cf">
        <div className="cf__tabs" role="tablist" aria-label="Case files">
          {cases.map((x, k) => (
            <button key={x.id} role="tab" aria-selected={k === i} className="cf__tab" onClick={() => setI(k)}>
              <span className="cf__tab-n">0{k + 1}</span>
              <span>{x.tab}</span>
              <span className="cf__flag">{x.flag}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.article key={c.id} className="cf__card" role="tabpanel"
            initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            <h3>{c.title}</h3>
            <div className="cf__grid">
              <div className="cf__text">
                <p className="cf__h">problem</p>
                <p>{c.problem}</p>
                <p className="cf__h">approach</p>
                <ul>{c.approach.map((a) => <li key={a}>{a}</li>)}</ul>
                <p className="cf__h">outcome</p>
                <p className="cf__outcome">{c.outcome}</p>
                <ul className="tags">{c.tech.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <c.Visual />
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  )
}
