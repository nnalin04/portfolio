// All portfolio copy lives here. Sources: CV of 2026-12-12, the Portfolio Source Dossier of 2026-12-12 ([CONFIRMED] items only)
// and the Bonaca repo. Never add a number none of them supports. Dossier section 13 lists what must never be published.
export const person = {
  name: 'Nishit Nalin Srivastava',
  email: 'nnalin04@gmail.com',
  github: 'https://github.com/nnalin04',
  linkedin: 'https://www.linkedin.com/in/nishit-nalin-srivastava-65a877176/',
  place: 'Dhanbad, India',
}

export const roles = ['payment rails', 'ai agents', 'mobile apps', 'cloud infra', 'whole products', 'whatever ships']

export const scouter = [
  ['transactions a day through the engine i worked on', '20–30M'],
  ['saved a year by my swiss clearing gateway', '€200k'],
  ['duplicate payments, stopped at source', 'sealed'],
  ['years in production', '6'],
]

export const capabilities = [
  { key: 'backend', title: 'backend & payments', line: 'Kafka, IBM MQ, mTLS and HSM. Money moves exactly once.', proof: 'deutsche bank, moniepoint' },
  { key: 'ai', title: 'ai agents', line: 'Claude Code agents and skills that ship real code, and LLM parsing with structured output.', proof: 'bonaca, ai resume builder' },
  { key: 'mobile', title: 'mobile & frontend', line: 'Expo apps and React products, from wireframe to store listing.', proof: 'bonaca, resume builder' },
  { key: 'cloud', title: 'cloud & devops', line: 'GCP, Oracle Cloud, Docker, OpenShift, CI templates teams adopt.', proof: 'two dozen services migrated in weeks' },
  { key: 'product', title: 'product, end to end', line: 'Spec, build, payments, launch. I sit with the problem, not the ticket.', proof: 'technical co-founder' },
  { key: 'field', title: 'forward deployed', line: 'Dropped into a new codebase and domain, shipping within weeks.', proof: 'moniepoint, first weeks' },
]

export const powerLevels = [
  { value: '20–30M', unit: 'a day', what: 'cross-border payments through the Deutsche Bank routing engine I worked on' },
  { value: '€200k', unit: 'a year', what: 'saved by my in-house TCP/IP gateway to Swiss clearing, replacing a vendor' },
  { value: 'sealed', unit: 'duplicates', what: 'replayed Kafka messages can no longer pay twice, thanks to the Ignite dedup layer I designed' },
  { value: '35', unit: '%', what: 'more throughput after splitting the payment orchestrator over Kafka' },
  { value: '40', unit: '%', what: 'less messaging-integration effort with my starter libraries, now the org standard' },
  { value: '50', unit: '%', what: 'faster deployments from configurable TeamCity templates' },
]

export const caseStudy = {
  rank: 's',
  name: 'bonaca',
  live: 'https://bonaca.in',
  role: 'technical co-founder',
  lines: [
    'A family health-awareness app. I own every technical layer: architecture, backend, mobile, cloud and deploys.',
    'A Spring Boot modular monolith on PostgreSQL and GCP, with phone OTP sign-in and consent-based family sharing.',
    'An Expo app with wearable trends, live on Android at bonaca.in, iPhone in progress.',
  ],
  readouts: [
    ['commits', '650'],
    ['merged prs', '288'],
    ['engineers', '1, with agents'],
  ],
}

export const missions = [
  {
    rank: 'a',
    name: 'ai resume builder',
    line: 'LLM resume parsing, ATS scoring and UPI payments, live on free-tier cloud.',
    stack: 'fastapi, gemini, react',
    live: 'https://resume-builder-black-nu.vercel.app',
    code: 'https://github.com/nnalin04/Resume-Builder',
  },
  {
    rank: 'a',
    name: 'kitchenledger',
    wip: true,
    line: 'Multi-tenant restaurant SaaS for inventory, finance and staff, piloting in a live restaurant. Microservices over RabbitMQ, Postgres row-level security per tenant.',
    stack: 'spring boot, fastify, fastapi, rabbitmq',
    code: 'https://github.com/nnalin04/kitchen-ledger',
  },
  {
    rank: 'a',
    name: 'atlas',
    wip: true,
    line: 'Multi-agent equity investing for the NSE: signals first, then a reasoned trade.',
    stack: 'python, crewai, claude',
    code: 'https://github.com/nnalin04/atlas-trading-system',
  },
]

export const arcs = [
  { years: 'dec 2026 to now', name: 'building', arc: true, role: 'side products, available for roles', line: 'Shipping Bonaca while I look for my next backend or forward-deployed role.' },
  { years: 'oct to dec 2026', name: 'moniepoint', arc: true, role: 'senior backend engineer, lifestyle team, remote', line: 'Backend for the gift-card product in Java and Spring Boot. Productive on a new codebase, domain and cloud stack within weeks.' },
  { years: '2022 to 2026', name: 'deutsche bank', arc: true, role: 'associate engineer, corporate bank, Pune', line: 'A cross-border payment routing engine moving 20–30 million transactions a day: Swiss clearing, Kafka, IBM MQ, Ignite, OpenShift. The case files below open five of the projects.' },
  { years: '2021 to 2022', name: 'promobi tech', arc: true, role: 'product engineer, Scalefusion, Pune', line: 'Scalefusion, an enterprise mobile device management platform. I built remote device-settings control inside Android Work Profile, which onboarded a customer with 1,500+ devices; JWT APIs under TDD (+35% coverage, −40% defects); uptime from about 98% to 99.9%.' },
  { years: '2022', name: 'scaler', arc: false, role: 'specialisation in software development', line: '' },
  { years: '2014 to 2018', name: 'kiit bhubaneswar', arc: false, role: 'B.Tech, computer science', line: '' },
]

export const principles = [
  ['i volunteer for the unfamiliar', 'Nobody on the team had built raw TCP/IP. I took it, learned it end to end, and owned it in production.'],
  ['evidence beats opinions', 'My gateway design went through five iterations under a rigorous reviewer. Now I lead with tests and documents, not ideas.'],
  ['fix it at the source, in layers', 'Idempotent producers for one class of duplicate, an Ignite offset cache for the other. Never trust a single guard with money.'],
  ['build tools other teams adopt', 'Starter libraries and CI templates that turned weeks of setup into YAML.'],
  ['ship on a near-zero budget', 'Oracle Cloud free tier, Coolify and Vercel. A live SaaS for ₹0 a month in infrastructure.'],
  ['ai daily, judgement mine', 'Claude and Gemini do the typing in parallel; I own the design, the review and the call.'],
  ['checklists after mistakes', 'A missed deployment-script update once caused a P3. Now routing rules, script and runbook get checked before every release.'],
]

export const techniques = [
  { school: 'payments and messaging', items: ['java 21', 'spring boot', 'kafka', 'ibm mq', 'apache ignite', 'postgresql'] },
  { school: 'ai', items: ['claude and gemini apis', 'claude code agents', 'structured output', 'langgraph'] },
  { school: 'shipping', items: ['docker', 'gcp', 'oracle cloud', 'openshift', 'teamcity'] },
  { school: 'security', items: ['mtls', 'hsm signing', 'oauth2', 'jwt'] },
]
