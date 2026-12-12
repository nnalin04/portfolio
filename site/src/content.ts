// All portfolio copy lives here. Source of truth: CV of 2026-12-12. Never add a number that is not on the CV.
export const person = {
  name: 'Nishit Nalin Srivastava',
  email: 'nnalin04@gmail.com',
  github: 'https://github.com/nnalin04',
  linkedin: 'https://www.linkedin.com/in/nishit-nalin-srivastava-65a877176/',
  place: 'Pune, India',
}

export const roles = ['payment rails', 'ai agents', 'mobile apps', 'cloud infra', 'whole products', 'whatever ships']

export const scouter = [
  ['years in production', '6'],
  ['commits on bonaca', '649'],
  ['saved a year', '€200k'],
  ['uptime held', '99.9%'],
]

export const capabilities = [
  { key: 'backend', title: 'backend & payments', line: 'Kafka, IBM MQ, mTLS and HSM. Money moves exactly once.', proof: 'deutsche bank, moniepoint' },
  { key: 'ai', title: 'ai agents', line: 'LangGraph and CrewAI pipelines, structured output, agents that ship code.', proof: 'atlas, ai film studio' },
  { key: 'mobile', title: 'mobile & frontend', line: 'Expo apps and React products, from wireframe to store listing.', proof: 'bonaca, resume builder' },
  { key: 'cloud', title: 'cloud & devops', line: 'GCP, Oracle Cloud, Docker, OpenShift, CI templates teams adopt.', proof: '25+ services migrated' },
  { key: 'product', title: 'product, end to end', line: 'Spec, build, payments, launch. I sit with the problem, not the ticket.', proof: 'technical co-founder' },
  { key: 'field', title: 'forward deployed', line: 'Dropped into a new codebase and domain, shipping within weeks.', proof: 'moniepoint, first weeks' },
]

export const lanes = [
  { label: 'payments, at the bank', nodes: ['payment in', 'mtls + hsm', 'kafka', 'dedup cache', 'settled'] },
  { label: 'products, now', nodes: ['spec', 'claude code agents', 'spring boot', 'expo app', 'play store'] },
]

export const powerLevels = [
  { value: '€200k', unit: 'a year', what: 'saved by a TCP/IP payment service I built from scratch' },
  { value: '35', unit: '%', what: 'more throughput after splitting a payment monolith over Kafka' },
  { value: '40', unit: '%', what: 'less onboarding effort with my Kafka and IBM MQ starter libraries' },
  { value: '50', unit: '%', what: 'faster deploys from configurable TeamCity templates' },
  { value: '25+', unit: 'services', what: 'migrated from Java 8 to 21 and OCP3 to OCP4' },
  { value: '99.9', unit: '%', what: 'uptime, up from about 98% at Promobi' },
]

export const caseStudy = {
  rank: 's',
  name: 'bonaca',
  role: 'technical co-founder',
  lines: [
    'A family health-awareness app. I own every technical layer: architecture, backend, mobile, cloud and deploys.',
    'A Spring Boot modular monolith on PostgreSQL and GCP, with phone OTP sign-in and consent-based family sharing.',
    'An Expo app with wearable trends, now in Google Play closed testing.',
  ],
  readouts: [
    ['commits', '649'],
    ['months', '~5'],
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
    name: 'atlas',
    line: 'Multi-agent equity investing for the NSE: signals first, then a reasoned trade.',
    stack: 'python, crewai, claude',
    code: 'https://github.com/nnalin04/atlas-trading-system',
  },
  {
    rank: 'b',
    name: 'ai film studio',
    line: 'Eight LangGraph agents turn a novel into an animated episode.',
    stack: 'langgraph, vertex ai, veo',
    code: 'https://github.com/nnalin04/AI-Powered-Novel-to-Video-Generator',
  },
]

export const arcs = [
  { years: '2026 to now', name: 'moniepoint', arc: true, role: 'senior backend engineer, remote', line: 'Gift-card features for a pan-African payments platform.' },
  { years: '2022 to 2026', name: 'deutsche bank', arc: true, role: 'associate engineer, Pune', line: 'Payment services, a Kafka migration and the starter libraries other teams adopted.' },
  { years: '2021 to 2022', name: 'promobi', arc: true, role: 'product engineer, Pune', line: 'Backend for more than 1,500 Android devices.' },
  { years: '2018', name: 'kiit bhubaneswar', arc: false, role: 'B.Tech', line: '' },
]

export const techniques = [
  { school: 'payments and messaging', items: ['java 21', 'spring boot', 'kafka', 'ibm mq', 'apache ignite', 'postgresql'] },
  { school: 'ai', items: ['claude and gemini apis', 'claude code agents', 'structured output', 'langgraph'] },
  { school: 'shipping', items: ['docker', 'gcp', 'oracle cloud', 'openshift', 'teamcity'] },
  { school: 'security', items: ['mtls', 'hsm signing', 'oauth2', 'jwt'] },
]
