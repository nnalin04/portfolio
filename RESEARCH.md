# Portfolio research & plan — 2026-12-12

## 1. What the people who hire actually do (Reddit r/cscareerquestions "2026 edition", r/webdev, Dice, Intuit)

- **Most look for 5–30 seconds, if at all.** For senior engineers the resume and day-job work matter most. The site is a tie-breaker and a "confirm the hunch" check.
- **The site can count against you.** A top-voted hiring manager said they turned a candidate down because the portfolio was "templates they downloaded and put content in". A generic template is worse than having no site.
- **What helps in those 30 seconds:** proof of non-trivial scope, a clear role on each project, numbers, live demos, a fast load, and 2–4 focused projects rather than 50 repos.
- **Visual polish helps less than people think, but it's checked:** technical reviewers check the basics (speed, accessibility, a site that doesn't break on mobile).
- **Where it really pays off:** design-engineer roles, founders and freelance clients, and conversations during interviews ("walk me through Bonaca").

**So:** the site's job is to make the 6 years of payments work and the AI-builder work scannable in 30 seconds. After that, anyone who wants depth can read the case studies. Animation is there to set you apart, not to decorate.

## 2. Design direction (Awwwards 2026 portfolio / animation / developer categories, and the techniques they use)

What winning sites have in common: one memorable idea in the hero, kinetic type, scroll-linked reveals, smooth scrolling, page and section transitions, and a cursor or pointer reacting to the page. Most of the 3D is WebGL or three.js.

**Concept for you: "Event-driven".** The hero is a live, animated message bus: packets flow between nodes (Payments → Kafka → Services → AI). Hovering a node shows what you built there. It's specific to *your* work (Kafka, payments, fault tolerance), so it can't read as a template.

Sections (single page, about 30 seconds to scan):
1. **Hero:** name, one-line positioning ("Backend engineer — 6 yrs of production payments, now building AI products"), and the animated event-flow canvas. Buttons: CV, GitHub, email.
2. **Impact numbers:** animated counters: €200K/yr saved, ~35% throughput, 40% faster onboarding, 50% faster deploys, 25+ services migrated, 99.9% uptime.
3. **Experience timeline:** Moniepoint → Deutsche Bank → Promobi, drawn as a line that fills in as you scroll.
4. **Selected work:** 4 case-study cards (Bonaca, AI Resume Builder, Atlas, AI Film Studio). Each has the problem, your role, the architecture, the stack and links.
5. **"How I build with AI":** Claude Code agents and skills, 590 commits in 5 months. It's a real differentiator.
6. **Skills:** grouped as on your CV, not a logo wall.
7. **Contact:** email, LinkedIn, GitHub. No phone number on the public site.

Motion rules: animate only `transform` and `opacity`, turn effects off under `prefers-reduced-motion`, and keep the hero canvas off the LCP critical path.

## 3. Stack

| Choice | Why |
|---|---|
| **Vite + React + TypeScript** | You asked for React. It's a static site, so no server is needed. |
| **Tailwind CSS + shadcn/ui primitives** | Works with 21st.dev components out of the box. |
| **Motion (framer-motion)** | Reveals, layout transitions, counters. |
| **Lenis** | Smooth scrolling. |
| **Canvas 2D for the hero** (three.js only if we want 3D later) | Light and fast. |
| **21st.dev** | Use it for *primitives* (buttons, cards, marquee). The hero and case studies are custom, because of the template risk. |
| **Vercel** | Free, and you already use it for Resume Builder. |

Content lives in one `content.ts` file, so updating the CV means editing that one file.

## 4. Content inventory (from CV 2026-12-12, GitHub `nnalin04`, local repos)

**Identity:** Nishit Nalin Srivastava · Pune · Backend Engineer, 6 yrs · B.Tech KIIT 2018 · Scaler Software Development specialisation (Nov 2022).

**Experience**
- Moniepoint, Senior Backend Engineer, Lifestyle team, remote (Oct 2026 – now): gift-card features, Java/Spring Boot, pan-African payments.
- Deutsche Bank, Associate Engineer, Pune (Nov 2022 – Sep 2026): TCP/IP payment service with mTLS/HSM (€200K/yr saved); monolith → Kafka microservices (+35% throughput); Kafka/IBM MQ starter libs adopted as the org standard (−40% onboarding); Kafka dedup cache; TeamCity templates (−50% deploy time); 25+ services OCP3→4 and Java 8→21.
- Promobi Tech, Product Engineer, Pune (Jan 2021 – Aug 2022): backend for 1,500+ Android devices; JWT APIs with TDD (+35% coverage, −40% defects); 98% → 99.9% uptime.

**Projects** (candidates, ✅ = recommended to feature)
- ✅ **Bonaca**: technical co-founder of a family health app. Spring Boot modular monolith, Expo/RN app on Play closed testing, wearables via Open Wearables, GCP. 649 commits. *Private repo, so no code link; screenshots/demo instead.*
- ✅ **AI Resume Builder**: live at resume-builder-black-nu.vercel.app. FastAPI + Gemini, Cashfree UPI, 10 templates, 117 commits. Public repo.
- ✅ **Atlas**: AI-assisted systematic equity investing for NSE. Multi-agent (technical/fundamental/sentiment) + CrewAI reasoning layer. Public repo.
- ✅ **AI Film Studio (Novel-to-Video)**: LangGraph pipeline of 8 agents on Vertex AI (Gemini, Imagen, Veo, TTS). Public repo.
- **KitchenLedger**: restaurant management platform (inventory, finance, staff, AI OCR/voice). 97 commits. Public.
- **Personal Health Coach**: Gemini health insights, lab-report parsing. 53 commits. Public.
- **Restaurant Intelligence**: RAG, receipt OCR, mobile + web. 42 commits. Public.
- **Minari**: restaurant menu site + QR. Client work?
- Excluded: sculta, xr-school (other owners' repos), n8n-workflows (a fork/clone), 2020-era training repos.
