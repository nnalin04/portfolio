import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// Naruto mode: the anime layer of the site. Every anime word goes through <N>, so turning it off
// (or deleting it) leaves plain, recruiter-friendly copy.
const Ctx = createContext<{ on: boolean; toggle: () => void }>({ on: true, toggle: () => {} })

export function NarutoProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(true)
  useEffect(() => { if (localStorage.getItem('naruto') === 'off') setOn(false) }, [])
  const toggle = () => setOn((v) => { localStorage.setItem('naruto', v ? 'off' : 'on'); return !v })
  return <Ctx.Provider value={{ on, toggle }}>{children}</Ctx.Provider>
}

export const useNaruto = () => useContext(Ctx)

/** Shows `naruto` in Naruto mode, `plain` otherwise. */
export function N({ naruto, plain }: { naruto: ReactNode; plain: ReactNode }) {
  return <>{useNaruto().on ? naruto : plain}</>
}

export function NarutoToggle() {
  const { on, toggle } = useNaruto()
  return (
    <button type="button" className="ntoggle" aria-pressed={on} onClick={toggle} title="Turn the Naruto anime references on or off">
      <span className="ntoggle__track" aria-hidden="true"><span className="ntoggle__knob" /></span>
      naruto mode
    </button>
  )
}

/** One-line explainer so nobody has to know the anime. Only shown in Naruto mode. */
export function NarutoNote() {
  const { on, toggle } = useNaruto()
  if (!on) return null
  return (
    <p className="nnote">
      <span className="nnote__tag">anime theme</span>
      This site nods to <em>Naruto</em>, the anime: energy is <b>chakra</b>, projects are ranked like ninja <b>missions</b> (S is hardest), and my career reads as story <b>arcs</b>.{' '}
      <button type="button" className="nnote__off" onClick={toggle}>Prefer it plain? Turn it off.</button>
    </p>
  )
}
