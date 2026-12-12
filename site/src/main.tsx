import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import Lenis from 'lenis'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = <StrictMode><App /></StrictMode>
// Prerendered in production (see prerender.mjs); empty in dev.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({ anchors: true })
  const raf = (t: number) => { lenis.raf(t); requestAnimationFrame(raf) }
  requestAnimationFrame(raf)
}
