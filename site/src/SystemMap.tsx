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
    title: 'A payment rail, split into independent parts',
    nodes: [
      { id: 'partner', x: 80, y: 300, label: 'partner bank', detail: 'The counterparty, reached over a raw TCP/IP link rather than an HTTP API.' },
      { id: 'gw', x: 285, y: 300, label: 'tcp/ip payment gateway', detail: 'Built from scratch to replace an external payment processor for international payments: mTLS, session management, packet-level framing, acknowledgment monitoring, auto-reconnect and message reprocessing. It saved €200K a year.' },
      { id: 'hsm', x: 285, y: 110, label: 'hsm signing', detail: 'Every outgoing message is signed inside a hardware security module, so keys never touch application memory.' },
      { id: 'kafka', x: 515, y: 300, label: 'kafka', hub: true, detail: 'The event backbone after I led the split of a monolithic payment orchestrator into services. Throughput went up about 35%.' },
      { id: 'dedup', x: 515, y: 480, label: 'dedup cache', detail: 'Tracks offsets against consumer group, topic and partition, so a redelivered event can never pay twice.' },
      { id: 'svc', x: 745, y: 210, label: 'payment microservices', detail: 'Independent services carved out of the old orchestrator. They talk only through events, so each one deploys and scales alone.' },
      { id: 'mq', x: 745, y: 430, label: 'ibm mq', detail: 'Queues that connect to the rest of the bank, wired up through the same starter libraries as Kafka.' },
      { id: 'lib', x: 920, y: 320, label: 'kafka + mq starters', detail: 'Libraries that reduce messaging integration to YAML config. Other teams adopted them as the org standard, cutting onboarding effort by 40%.' },
      { id: 'ci', x: 515, y: 90, label: 'teamcity ci/cd', detail: 'Configurable templates for build, release, image build and deploy. Deployments got 50% faster.' },
      { id: 'ocp', x: 745, y: 70, label: 'openshift', detail: 'Moved 25+ services from OCP3 to OCP4 and from Java 8 to 17 to 21, and fixed OSS vulnerabilities for audit.' },
    ],
    edges: [['partner', 'gw', 'flow'], ['gw', 'hsm'], ['gw', 'kafka', 'flow'], ['kafka', 'dedup'], ['kafka', 'svc', 'flow'], ['svc', 'mq', 'flow'], ['svc', 'lib'], ['mq', 'lib'], ['ci', 'ocp', 'deploy'], ['ocp', 'svc', 'deploy']],
    stats: [['€200k', 'saved a year'], ['+35%', 'throughput'], ['−40%', 'onboarding effort'], ['−50%', 'deploy time'], ['25+', 'services migrated']],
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
