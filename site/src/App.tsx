import { useEffect, useRef } from 'react'
import { motion, useScroll, useReducedMotion } from 'motion/react'
import { SystemMap } from './SystemMap'
import { Hero } from './Hero'
import { ChakraBar, Finale, KiCursor } from './Fx'
import { NarutoWorld } from './NarutoWorld'
import { N, NarutoProvider, NarutoToggle } from './naruto'
import { arcs, person } from './content'
import { About, Capabilities, Marquee, Missions, PowerLevels } from './Sections'
import { CaseFiles } from './CaseFiles'
import './App.css'

function useReveals() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }),
      { rootMargin: '0px 0px -10% 0px' },
    )
    document.querySelectorAll('[data-reveal], [data-reveal-mission]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function Arcs() {
  const ref = useRef<HTMLOListElement>(null)
  const still = useReducedMotion()
  // The arc line fills as the timeline scrolls through the middle of the screen.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 50%'] })
  return (
    <ol className="arcs" ref={ref}>
      <motion.span className="arcs__fill" aria-hidden="true" style={{ scaleY: still ? 1 : scrollYProgress }} />
      {arcs.map((a) => (
        <li className="arc" key={a.name}>
          <span className="readout">{a.years}</span>
          <h3>{a.name}{a.arc && <N naruto=" arc" plain="" />}</h3>
          <p className="arc__role">{a.role}</p>
          {a.line && <p>{a.line}</p>}
        </li>
      ))}
    </ol>
  )
}

export default function App() {
  useReveals()
  return (
    <NarutoProvider>
      <a className="skip" href="#main">Skip to content</a>
      <ChakraBar />
      <KiCursor />
      <NarutoWorld />
      <header className="nav">
        <div className="container nav__row">
          <a className="nav__mark" href="#top">{person.name}</a>
          <nav aria-label="Sections">
            <ul className="nav__links">
              <li><a href="#arcs">experience</a></li>
              <li><a href="#cases">case files</a></li>
              <li><a href="#missions">projects</a></li>
              <li><a href="#about">about</a></li>
            </ul>
          </nav>
          <NarutoToggle />
          <a className="btn btn--secondary nav__cta" href={`mailto:${person.email}`}>email me</a>
        </div>
      </header>

      <main id="main">
        <Hero />
        <Marquee />
        <PowerLevels />

        <section className="section container" id="arcs" aria-labelledby="arcs-h">
          <p className="kicker"><N naruto="the story so far, told in arcs" plain="where i have worked" /></p>
          <h2 id="arcs-h">experience</h2>
          <Arcs />
        </section>

        <CaseFiles />
        <Missions />

        <section className="section container" id="systems" aria-labelledby="wire-h">
          <p className="kicker">interactive: pick a system, then any component</p>
          <h2 id="wire-h">how i build systems</h2>
          <p className="section__lead">Three systems I worked on or built: a bank payment rail, a live health product, and the agent-driven loop I ship with.</p>
          <SystemMap />
        </section>

        <Capabilities />
        <About />
        <Finale />
      </main>

      <footer className="footer container">
        <div>
          <p className="footer__head">sections</p>
          <ul>
            <li><a href="#capabilities">skills</a></li>
            <li><a href="#missions">projects</a></li>
            <li><a href="#arcs">experience</a></li>
          </ul>
        </div>
        <div>
          <p className="footer__head">elsewhere</p>
          <ul>
            <li><a href={person.github}>github</a></li>
            <li><a href={person.linkedin}>linkedin</a></li>
          </ul>
        </div>
        <p className="footer__note">Built in React. The orange and the chakra are a fan's nod to <em>Naruto</em>; no characters borrowed. Switch it off with naruto mode at the top.</p>
      </footer>
    </NarutoProvider>
  )
}
