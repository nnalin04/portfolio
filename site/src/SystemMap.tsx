import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Interactive system maps, drawn like a whiteboard design: flow runs left to right, and each part's
// shape says what it is (box = service, cylinder = store, diamond = queue or cache, tall box = gateway).
// Coordinates live in a 1000 x 560 box. Every fact comes from the CV or, for Bonaca,
// from docs/ARCHITECTURE.md and the repo itself (2026-12-12).
type Kind = 'client' | 'ext' | 'edge' | 'service' | 'store' | 'queue' | 'cache' | 'infra'
type Node = { id: string; x: number; y: number; label: string; detail: string; kind: Kind; hub?: boolean }
type Edge = [from: string, to: string, kind?: 'flow' | 'deploy', label?: string, both?: boolean]
type Map = { id: string; tab: string; title: string; nodes: Node[]; edges: Edge[]; stats: [string, string][] }

// half width and half height of each shape, in viewBox units
const SIZE: Record<Kind, [number, number]> = {
  client: [78, 26], ext: [78, 26], edge: [66, 48], service: [88, 28], store: [68, 40], queue: [66, 44], cache: [74, 46], infra: [80, 22],
}
const LEGEND: [Kind, string][] = [['client', 'outside system'], ['edge', 'gateway'], ['service', 'service'], ['queue', 'queue'], ['cache', 'cache'], ['store', 'database']]

const maps: Map[] = [
  {
    id: 'payments',
    tab: 'payments at deutsche bank',
    title: 'A cross-border routing engine, 20–30M payments a day',
    nodes: [
      { id: 'sic', kind: 'client', x: 85, y: 165, label: 'swiss clearing', detail: 'SIC, the Swiss interbank clearing system, reached over raw TCP/IP with mTLS rather than an HTTP API.' },
      { id: 'clr', kind: 'client', x: 85, y: 370, label: 'other clearing', detail: 'Clearing systems outside the bank. Their messages reach us over IBM MQ, and ours go back to them the same way.' },
      { id: 'gw', kind: 'edge', x: 280, y: 165, label: 'tcp/ip gateway', detail: 'My in-house replacement for a third-party intermediary: Netty over mTLS, signed messages, session login, 30-second heartbeats, framing, acknowledgments and reprocessing. It saved about €200K a year.' },
      { id: 'mq', kind: 'queue', x: 275, y: 370, label: 'ibm mq', detail: 'The door to clearing systems, in and out, wired through my IBM MQ consumer starter: integration by YAML.' },
      { id: 'in', kind: 'service', x: 420, y: 265, label: 'inbound services', detail: 'Internal services that take each message off IBM MQ or the gateway and hand it to the orchestrator.' },
      { id: 'orch', kind: 'service', x: 650, y: 265, label: 'routing orchestrator', hub: true, detail: 'The heart of the engine. Every payment passes through it: it applies the routing rules, sends a message for conversion when it needs one, and orchestrates every other service, mostly over Kafka.' },
      { id: 'ign', kind: 'cache', x: 470, y: 100, label: 'ignite dedup cache', detail: 'Four nodes across two sites. Tracks the last offset sent per consumer group, topic and partition, so a replayed message can never pay twice: duplicates are sealed at source.' },
      { id: 'kafka', kind: 'queue', x: 650, y: 440, label: 'kafka', detail: 'The main way the orchestrator talks to the payment services, with idempotent producers from my starter library. Splitting the orchestrator over Kafka gave about 35% more throughput.' },
      { id: 'conv', kind: 'service', x: 720, y: 85, label: 'mx → mt conversion', detail: 'Converts ISO 20022 MX messages to SWIFT MT, when a message needs it.' },
      { id: 'audit', kind: 'service', x: 880, y: 200, label: 'audit service', detail: 'Keeps the audit trail of each payment as it moves through the flow.' },
      { id: 'eod', kind: 'service', x: 880, y: 340, label: 'end-of-day settlement', detail: 'Reassembles out-of-order MX pages and publishes MT in sequence, with a database completeness check and an error route.' },
      { id: 'ora', kind: 'store', x: 880, y: 490, label: 'oracle db', detail: 'The main relational store. The settlement completeness check runs here, as a query, to spare a busy service.' },
      { id: 'down', kind: 'service', x: 420, y: 470, label: 'downstream services', detail: 'Several internal services that take part in the payment flow and send their messages out to the clearing systems over IBM MQ.' },
      { id: 'ci', kind: 'infra', x: 90, y: 45, label: 'teamcity', detail: 'My configurable TeamCity templates: build, release, image and deploy pipelines that ship to OpenShift. Deployments got 50% faster.' },
      { id: 'ocp', kind: 'infra', x: 300, y: 45, label: 'openshift 4', detail: 'Where the services run, on Java 21, after I migrated them from OpenShift 3 and Java 8 in about three weeks.' },
    ],
    edges: [
      ['sic', 'gw', 'flow', undefined, true], ['clr', 'mq', 'flow', undefined, true],
      ['gw', 'in', 'flow', 'signed + acked', true], ['mq', 'in', 'flow', 'messages in'], ['in', 'orch', 'flow'],
      ['orch', 'ign', undefined, 'seen this offset?', true], ['orch', 'kafka', 'flow', 'mostly over kafka', true],
      ['orch', 'conv', 'flow', 'when needed', true], ['kafka', 'audit', 'flow'], ['kafka', 'eod', 'flow', undefined, true],
      ['eod', 'ora', undefined, 'completeness check', true], ['kafka', 'down', 'flow', undefined, true], ['down', 'mq', 'flow', 'out to clearing'],
      ['ci', 'ocp', 'deploy'],
    ],
    stats: [['20–30M', 'payments a day'], ['€200k', 'saved a year'], ['sealed', 'duplicate payments'], ['+35%', 'throughput'], ['−50%', 'deploy time']],
  },
  {
    id: 'bonaca',
    tab: 'Bonaca',
    title: 'One engineer, every layer of a live product',
    nodes: [
      { id: 'app', kind: 'client', x: 90, y: 290, label: 'expo app', detail: 'React Native, live on Android with iOS in progress. TanStack Query with an encrypted on-device cache, and guard tests that enforce the design system.' },
      { id: 'fb', kind: 'ext', x: 290, y: 60, label: 'firebase auth', detail: 'Phone OTP and Google sign-in. The backend swaps the Firebase token for its own JWTs with rotating refresh tokens, one phone per account.' },
      { id: 'wear', kind: 'client', x: 90, y: 460, label: "parent's wearable", detail: 'Fitbit, Garmin, Health Connect and more. The parent never has to open an app.' },
      { id: 'spike', kind: 'ext', x: 290, y: 460, label: 'spike api', detail: 'The wearable aggregator. It sends record-change webhooks, and the backend pulls timeseries, sleep and workouts with a per-user JWT.' },
      { id: 'proxy', kind: 'edge', x: 290, y: 290, label: 'bonaca.in proxy', detail: 'Every request, webhooks included, enters through a Vercel proxy that adds a shared secret. The server is never addressed directly.' },
      { id: 'caddy', kind: 'edge', x: 490, y: 290, label: 'caddy tls', detail: 'Terminates TLS on the Google Cloud VM and reverse-proxies to the backend.' },
      { id: 'be', kind: 'service', x: 680, y: 290, label: 'spring boot monolith', hub: true, detail: 'One deployable, nine modules: auth, members, subscriptions, payment, wearable, metrics, monitoring, notifications, location. ArchUnit tests guard the module boundaries.' },
      { id: 'db', kind: 'store', x: 900, y: 370, label: 'postgres', detail: 'Cloud SQL Postgres. Flyway migrations, private IP, daily backups and 7-day point-in-time recovery. Every change is rehearsed on UAT first.' },
      { id: 'gcs', kind: 'store', x: 900, y: 495, label: 'cloud storage', detail: 'Avatars behind signed URLs, a nightly metric archive and versioned backups.' },
      { id: 'play', kind: 'ext', x: 900, y: 180, label: 'google play billing', detail: 'Purchases verified on the server through a PaymentProvider interface that also fits Apple in-app purchase.' },
      { id: 'push', kind: 'service', x: 480, y: 470, label: 'expo push + fcm', detail: "A push outbox with receipts carries a parent's insights to the family member's phone." },
      { id: 'mon', kind: 'service', x: 680, y: 70, label: 'logging + alerts', detail: 'Cloud Logging and Monitoring, with alert policies that email when something breaks.' },
    ],
    edges: [['app', 'fb', undefined, 'sign in', true], ['app', 'proxy', 'flow', undefined, true], ['proxy', 'caddy', 'flow', undefined, true], ['caddy', 'be', 'flow', undefined, true], ['wear', 'spike', 'flow'], ['spike', 'proxy', 'flow', 'webhooks'], ['be', 'spike', undefined, undefined, true], ['be', 'fb', undefined, undefined, true], ['be', 'db', undefined, 'flyway', true], ['be', 'gcs', undefined, undefined, true], ['be', 'play', undefined, undefined, true], ['be', 'mon'], ['be', 'push', 'flow'], ['push', 'app', 'flow']],
    stats: [['650', 'commits in 6 months'], ['288', 'pull requests merged'], ['9', 'backend modules'], ['377', 'test files'], ['1', 'engineer']],
  },
  {
    id: 'work',
    tab: 'how i work',
    title: 'Agents in parallel, humans on the decisions',
    nodes: [
      { id: 'issue', kind: 'client', x: 85, y: 300, label: 'issue', detail: 'Every change starts as a GitHub issue: 261 closed on Bonaca so far.' },
      { id: 'plan', kind: 'service', x: 260, y: 120, label: 'plan', detail: 'A planner agent drafts the approach; I make the calls on scope, architecture and trade-offs.' },
      { id: 'wt', kind: 'service', x: 460, y: 300, label: 'parallel worktrees', hub: true, detail: 'Several agents work at once, each in its own git worktree, so independent changes never collide.' },
      { id: 'tdd', kind: 'service', x: 650, y: 120, label: 'tests first', detail: 'A TDD agent writes the failing test first. Testcontainers for the backend, Jest for the app.' },
      { id: 'review', kind: 'service', x: 650, y: 470, label: 'review', detail: 'Code-review and security-audit passes on every change, verified against the code before merging.' },
      { id: 'ci', kind: 'edge', x: 820, y: 300, label: 'continuous integration', detail: 'Six GitHub Actions workflows: backend, mobile, web, dependencies, image scanning and secret scanning.' },
      { id: 'ship', kind: 'service', x: 900, y: 120, label: 'merge + deploy', detail: 'deploy.sh builds from main, /health reports the new git SHA, and rollback.sh is one command away.' },
      { id: 'ctx', kind: 'store', x: 260, y: 470, label: 'project memory', detail: 'CLAUDE.md, 8 agents and 30 skills hold the project rules, so every agent starts with the same context.' },
    ],
    edges: [['issue', 'plan', 'flow'], ['plan', 'wt', 'flow'], ['ctx', 'wt'], ['ctx', 'plan'], ['wt', 'tdd', 'flow'], ['wt', 'review', 'flow'], ['tdd', 'ci', 'flow', 'pr'], ['review', 'ci', 'flow'], ['ci', 'ship', 'flow'], ['ship', 'issue', 'deploy', 'next issue']],
    stats: [['8', 'custom agents'], ['30', 'skills'], ['12', 'worktrees in use'], ['6', 'continuous integration workflows'], ['261', 'issues closed']],
  },
]

/** Where the line from `a` toward `b` leaves a's shape, plus a small gap. */
function rim(a: Node, b: Node, gap: number) {
  const [hw, hh] = SIZE[a.kind]
  const dx = b.x - a.x, dy = b.y - a.y
  const diamond = a.kind === 'queue' || a.kind === 'cache'
  const t = 1 / (diamond ? Math.abs(dx) / hw + Math.abs(dy) / hh : Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh))
  const len = Math.hypot(dx, dy)
  return [a.x + dx * t + (dx / len) * gap, a.y + dy * t + (dy / len) * gap]
}

/** A gently bowed arrow from shape edge to shape edge, and the point for its label. */
const arrow = (a: Node, b: Node, both = false) => {
  const [x1, y1] = rim(a, b, both ? 8 : 4), [x2, y2] = rim(b, a, 8)
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1
  const cx = mx + dy * 0.08, cy = my - dx * 0.08
  return { d: `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, lx: (mx + cx) / 2, ly: (my + cy) / 2 }
}

export function SystemMap() {
  const [mi, setMi] = useState(0)
  const map = maps[mi]
  const hub = map.nodes.find((n) => n.hub)!.id
  const [sel, setSel] = useState(hub)
  const still = useReducedMotion()
  const node = map.nodes.find((n) => n.id === sel) ?? map.nodes[0]
  const byId = Object.fromEntries(map.nodes.map((n) => [n.id, n]))
  const pick = (i: number) => { setMi(i); setSel(maps[i].nodes.find((n) => n.hub)!.id) }

  return (
    <div className="smap">
      <div className="smap__tabs" role="tablist" aria-label="Systems">
        {maps.map((m, i) => (
          <button key={m.id} role="tab" aria-selected={i === mi} className="smap__tab" onClick={() => pick(i)}>{m.tab}</button>
        ))}
      </div>

      <div className="smap__body">
        <div className="smap__scroll">
          <AnimatePresence mode="wait">
            <motion.div
              key={map.id}
              className="smap__canvas"
              initial={still ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35 }}
            >
              <svg viewBox="0 0 1000 560" className="smap__svg" aria-hidden="true">
                <defs>
                  <marker id="smap-head" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
                    <path d="M0 0 10 5 0 10z" fill="var(--color-accent)" />
                  </marker>
                </defs>
                {map.edges.map(([f, t, kind, , both], i) => {
                  const { d } = arrow(byId[f], byId[t], both)
                  const lit = f === sel || t === sel
                  return (
                    <g key={f + t} className={`edge edge--${kind ?? 'link'}${lit ? ' is-lit' : ''}`}>
                      <motion.path d={d} markerEnd="url(#smap-head)" markerStart={both ? 'url(#smap-head)' : undefined} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: i * 0.05 }} />
                      {kind === 'flow' && !still && (
                        <circle r={lit ? 4.5 : 3} className="edge__packet">
                          <animateMotion dur={`${2.4 + (i % 3) * 0.4}s`} begin={`${i * 0.13}s`} repeatCount="indefinite" path={d} />
                        </circle>
                      )}
                      {kind === 'flow' && both && !still && (
                        <circle r={lit ? 4.5 : 3} className="edge__packet edge__packet--back">
                          <animateMotion dur={`${2.4 + (i % 3) * 0.4}s`} begin={`${i * 0.13 + 1.2}s`} repeatCount="indefinite" path={d} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
                        </circle>
                      )}
                    </g>
                  )
                })}
              </svg>
              {map.nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`snode snode--${n.kind}${n.id === sel ? ' is-sel' : ''}`}
                  style={{ left: `${n.x / 10}%`, top: `${(n.y / 560) * 100}%`, width: `${SIZE[n.kind][0] / 5}%`, height: `${SIZE[n.kind][1] / 2.8}%` }}
                  onClick={() => setSel(n.id)}
                  onPointerEnter={() => setSel(n.id)}
                  aria-pressed={n.id === sel}
                ><span>{n.label}</span></button>
              ))}
              <svg viewBox="0 0 1000 560" className="smap__svg smap__labels" aria-hidden="true">
                {map.edges.map(([f, t, , label, both]) => {
                  if (!label) return null
                  const { lx, ly } = arrow(byId[f], byId[t], both)
                  return <text key={f + t} x={lx} y={ly - 5} className={`edge__label${f === sel || t === sel ? ' is-lit' : ''}`}>{label}</text>
                })}
              </svg>
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="smap__panel" aria-live="polite">
          <p className="readout">{map.title}</p>
          <AnimatePresence mode="wait">
            <motion.div key={map.id + node.id} initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <h3>{node.label}</h3>
              <p>{node.detail}</p>
              <p className="smap__links-head">connects to</p>
              <ul className="smap__links">
                {map.edges.filter(([f, t]) => f === node.id || t === node.id).map(([f, t]) => {
                  const other = byId[f === node.id ? t : f]
                  return <li key={other.id}><button type="button" onClick={() => setSel(other.id)}>{other.label}</button></li>
                })}
              </ul>
            </motion.div>
          </AnimatePresence>
          <p className="smap__hint">Hover or tap any component to see what it does.</p>
        </aside>
      </div>

      <ul className="smap__legend" aria-label="What the shapes mean">
        {LEGEND.map(([k, l]) => <li key={k}><i className={`snode snode--${k}`} aria-hidden="true" />{l}</li>)}
      </ul>

      <dl className="smap__stats">
        {map.stats.map(([v, k]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  )
}
