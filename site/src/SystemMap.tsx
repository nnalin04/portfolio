import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Interactive system maps. Coordinates live in a 1000 x 560 box. Every fact comes from the CV or,
// for Bonaca, from docs/ARCHITECTURE.md and the repo itself (2026-12-12).
type Node = { id: string; x: number; y: number; label: string; detail: string; hub?: boolean }
type Edge = [from: string, to: string, kind?: 'flow' | 'deploy']
type Map = { id: string; tab: string; title: string; nodes: Node[]; edges: Edge[]; stats: [string, string][] }

const maps: Map[] = [
  {
    id: 'payments',
    tab: 'payments at deutsche bank',
    title: 'A cross-border routing engine, 20–30M payments a day',
    nodes: [
      { id: 'sic', x: 80, y: 170, label: 'swiss clearing (sic)', detail: 'The Swiss interbank clearing system, reached over raw TCP/IP rather than an HTTP API.' },
      { id: 'gw', x: 275, y: 170, label: 'tcp/ip gateway', detail: 'My in-house replacement for a third-party intermediary: Netty over mTLS, signed messages, session login, 30-second heartbeats, framing, acknowledgments and reprocessing. It saved about €200K a year.' },
      { id: 'clr', x: 80, y: 430, label: 'other clearing + bank systems', detail: 'Other clearing systems and bank-side systems the engine routes between, for example Switzerland to Germany and back.' },
      { id: 'mq', x: 275, y: 430, label: 'ibm mq', detail: 'Messaging with bank and clearing-side systems, wired through my IBM MQ consumer starter: integration by YAML.' },
      { id: 'kafka', x: 500, y: 300, label: 'kafka', hub: true, detail: 'The backbone between the payment services after the orchestrator split, with idempotent producers from my starter library. About 35% more throughput.' },
      { id: 'ign', x: 500, y: 490, label: 'ignite dedup cache', detail: 'Four nodes across two sites. Tracks the last offset sent per consumer group, topic and partition, so a replayed message can never pay twice. Shields about €1B in flows.' },
      { id: 'orch', x: 725, y: 140, label: 'routing orchestrator', detail: 'Applies the routing rules that decide where each payment goes next.' },
      { id: 'conv', x: 725, y: 300, label: 'mx → mt conversion', detail: 'Converts ISO 20022 MX messages to SWIFT MT for downstream systems.' },
      { id: 'eod', x: 725, y: 460, label: 'end-of-day settlement', detail: 'Reassembles out-of-order MX pages and publishes MT in sequence, with a database completeness check and an error route.' },
      { id: 'ora', x: 925, y: 460, label: 'oracle db', detail: 'The main relational store. The settlement completeness check runs here, as a query, to spare a busy service.' },
      { id: 'down', x: 925, y: 240, label: 'downstream systems', detail: 'Where routed and converted payments go next.' },
      { id: 'ci', x: 290, y: 50, label: 'teamcity templates', detail: 'Configurable build, release, image and deploy pipelines. Deployments got 50% faster.' },
      { id: 'ocp', x: 500, y: 60, label: 'openshift 4 · java 21', detail: 'Where the services run, after I migrated them from OpenShift 3 and Java 8 in about three weeks.' },
    ],
    edges: [['sic', 'gw', 'flow'], ['gw', 'kafka', 'flow'], ['clr', 'mq', 'flow'], ['mq', 'kafka', 'flow'], ['kafka', 'ign'], ['kafka', 'orch', 'flow'], ['kafka', 'conv', 'flow'], ['kafka', 'eod', 'flow'], ['eod', 'ora'], ['conv', 'down', 'flow'], ['orch', 'down', 'flow'], ['ci', 'ocp', 'deploy'], ['ocp', 'orch', 'deploy']],
    stats: [['20–30M', 'payments a day'], ['€200k', 'saved a year'], ['€1B', 'shielded from duplicates'], ['+35%', 'throughput'], ['−50%', 'deploy time']],
  },
  {
    id: 'bonaca',
    tab: 'bonaca, end to end',
    title: 'One engineer, every layer of a live product',
    nodes: [
      { id: 'app', x: 90, y: 160, label: 'expo app', detail: 'React Native, live on Android with iOS in progress. TanStack Query with an encrypted on-device cache, and guard tests that enforce the design system.' },
      { id: 'fb', x: 285, y: 60, label: 'firebase auth', detail: 'Phone OTP and Google sign-in. The backend swaps the Firebase token for its own JWTs with rotating refresh tokens, one phone per account.' },
      { id: 'wear', x: 90, y: 470, label: "parent's wearable", detail: 'Fitbit, Garmin, Health Connect and more. The parent never has to open an app.' },
      { id: 'spike', x: 285, y: 470, label: 'spike api', detail: 'The wearable aggregator. It sends record-change webhooks, and the backend pulls timeseries, sleep and workouts with a per-user JWT.' },
      { id: 'proxy', x: 285, y: 280, label: 'bonaca.in proxy', detail: 'Every request, webhooks included, enters through a Vercel proxy that adds a shared secret. The server is never addressed directly.' },
      { id: 'caddy', x: 480, y: 280, label: 'caddy tls', detail: 'Terminates TLS on the Google Cloud VM and reverse-proxies to the backend.' },
      { id: 'be', x: 690, y: 280, label: 'spring boot monolith', hub: true, detail: 'One deployable, nine modules: auth, members, subscriptions, payment, wearable, metrics, monitoring, notifications, location. ArchUnit tests guard the module boundaries.' },
      { id: 'db', x: 900, y: 400, label: 'cloud sql postgres', detail: 'Flyway migrations, private IP, daily backups and 7-day point-in-time recovery. Every change is rehearsed on UAT first.' },
      { id: 'gcs', x: 900, y: 520, label: 'cloud storage', detail: 'Avatars behind signed URLs, a nightly metric archive and versioned backups.' },
      { id: 'play', x: 900, y: 150, label: 'google play billing', detail: 'Purchases verified on the server through a PaymentProvider interface that also fits Apple in-app purchase.' },
      { id: 'push', x: 690, y: 480, label: 'expo push + fcm', detail: "A push outbox with receipts carries a parent's insights to the family member's phone." },
      { id: 'mon', x: 690, y: 70, label: 'logging + alerts', detail: 'Cloud Logging and Monitoring, with alert policies that email when something breaks.' },
    ],
    edges: [['app', 'fb'], ['app', 'proxy', 'flow'], ['proxy', 'caddy', 'flow'], ['caddy', 'be', 'flow'], ['wear', 'spike', 'flow'], ['spike', 'proxy', 'flow'], ['be', 'spike'], ['be', 'fb'], ['be', 'db'], ['be', 'gcs'], ['be', 'play'], ['be', 'mon'], ['be', 'push', 'flow'], ['push', 'app', 'flow']],
    stats: [['650', 'commits in 6 months'], ['288', 'pull requests merged'], ['9', 'backend modules'], ['377', 'test files'], ['1', 'engineer']],
  },
  {
    id: 'work',
    tab: 'how i work',
    title: 'Agents in parallel, humans on the decisions',
    nodes: [
      { id: 'issue', x: 80, y: 300, label: 'issue', detail: 'Every change starts as a GitHub issue: 261 closed on Bonaca so far.' },
      { id: 'plan', x: 250, y: 120, label: 'plan', detail: 'A planner agent drafts the approach; I make the calls on scope, architecture and trade-offs.' },
      { id: 'wt', x: 450, y: 300, label: 'parallel worktrees', hub: true, detail: 'Several agents work at once, each in its own git worktree, so independent changes never collide.' },
      { id: 'tdd', x: 650, y: 120, label: 'tests first', detail: 'A TDD agent writes the failing test first. Testcontainers for the backend, Jest for the app.' },
      { id: 'review', x: 650, y: 480, label: 'review', detail: 'Code-review and security-audit passes on every change, verified against the code before merging.' },
      { id: 'ci', x: 820, y: 300, label: 'ci', detail: 'Six GitHub Actions workflows: backend, mobile, web, dependencies, image scanning and secret scanning.' },
      { id: 'ship', x: 930, y: 120, label: 'merge + deploy', detail: 'deploy.sh builds from main, /health reports the new git SHA, and rollback.sh is one command away.' },
      { id: 'ctx', x: 250, y: 480, label: 'project memory', detail: 'CLAUDE.md, 8 agents and 30 skills hold the project rules, so every agent starts with the same context.' },
    ],
    edges: [['issue', 'plan', 'flow'], ['plan', 'wt', 'flow'], ['ctx', 'wt'], ['ctx', 'plan'], ['wt', 'tdd', 'flow'], ['wt', 'review', 'flow'], ['tdd', 'ci', 'flow'], ['review', 'ci', 'flow'], ['ci', 'ship', 'flow'], ['ship', 'issue', 'deploy']],
    stats: [['8', 'custom agents'], ['30', 'skills'], ['12', 'worktrees in use'], ['6', 'ci workflows'], ['261', 'issues closed']],
  },
]

const curve = (a: Node, b: Node) => {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y
  return `M${a.x} ${a.y} Q${mx + dy * 0.12} ${my - dx * 0.12} ${b.x} ${b.y}`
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
              className="smap__canvas blueprint"
              initial={still ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35 }}
            >
              <svg viewBox="0 0 1000 560" className="smap__svg" aria-hidden="true">
                {map.edges.map(([f, t, kind], i) => {
                  const d = curve(byId[f], byId[t])
                  const lit = f === sel || t === sel
                  return (
                    <g key={f + t} className={`edge edge--${kind ?? 'link'}${lit ? ' is-lit' : ''}`}>
                      <motion.path d={d} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: i * 0.05 }} />
                      {kind === 'flow' && !still && [0, 1].map((k) => (
                        <circle key={k} r={lit ? 5 : 3.5} className="edge__packet">
                          <animateMotion dur={`${2.4 + (i % 3) * 0.4}s`} begin={`${k * 1.2 + i * 0.13}s`} repeatCount="indefinite" path={d} />
                        </circle>
                      ))}
                    </g>
                  )
                })}
              </svg>
              {map.nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`snode${n.hub ? ' snode--hub' : ''}${n.id === sel ? ' is-sel' : ''}`}
                  style={{ left: `${n.x / 10}%`, top: `${(n.y / 560) * 100}%` }}
                  onClick={() => setSel(n.id)}
                  onPointerEnter={() => setSel(n.id)}
                  aria-pressed={n.id === sel}
                >{n.label}</button>
              ))}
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

      <dl className="smap__stats">
        {map.stats.map(([v, k]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  )
}
