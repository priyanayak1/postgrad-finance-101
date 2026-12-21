import { useEffect } from 'react'
import { SvgDefs } from './components/figure/svg'
import { href, useRoute } from './lib/router'
import type { Route } from './lib/router'
import { About } from './pages/About'
import { FinalQuiz } from './pages/FinalQuiz'
import { Home } from './pages/Home'
import { Journey } from './pages/Journey'
import { LessonPage } from './pages/Lesson'
import { Simulator } from './pages/Simulator'
import { Sources } from './pages/Sources'
import { SaveProgressToggle } from './components/SaveProgressToggle'
import { UNITS } from './content/units'

const TITLE = 'Post-Grad Finance Hacks 101'

function titleFor(r: Route) {
  switch (r.name) {
    case 'journey':
      return `The Journey — ${TITLE}`
    case 'unit':
      return `Unit ${r.id}: ${UNITS[r.id]?.title ?? 'Not found'} — ${TITLE}`
    case 'final':
      return `Final Quiz — ${TITLE}`
    case 'simulator':
      return `Simulator — ${TITLE}`
    case 'sources':
      return `Sources — ${TITLE}`
    case 'about':
      return `About & Disclaimers — ${TITLE}`
    default:
      return `${TITLE} — learn money after graduation`
  }
}

export default function App() {
  const route = useRoute()
  useEffect(() => {
    document.title = titleFor(route)
  }, [route])

  const section = route.name === 'unit' || route.name === 'final' ? 'journey' : route.name
  const nav = [
    { key: 'journey', label: 'Journey', to: href.journey },
    { key: 'simulator', label: 'Simulator', to: href.simulator() },
    { key: 'sources', label: 'Sources', to: href.sources },
    { key: 'about', label: 'About', to: href.about },
  ]

  return (
    <>
      <SvgDefs />
      <a className="visually-hidden" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href={href.home}>
            <span className="brand-mark">101</span>
            <span>Post-Grad Finance Hacks</span>
          </a>
          <nav className="site-nav" aria-label="Main">
            {nav.map((n) => (
              <a key={n.key} href={n.to} aria-current={section === n.key ? 'page' : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <div className="privacy-strip">Nothing you type here is saved or sent anywhere. Refresh and it's gone.</div>
      <main id="main">
        {route.name === 'home' && <Home />}
        {route.name === 'journey' && <Journey />}
        {route.name === 'unit' && <LessonPage id={route.id} />}
        {route.name === 'final' && <FinalQuiz />}
        {route.name === 'simulator' && <Simulator preset={route.preset} />}
        {route.name === 'sources' && <Sources />}
        {route.name === 'about' && <About />}
        {route.name === 'notfound' && (
          <div className="prose">
            <h1>Page not found</h1>
            <p>
              <a href={href.home}>Back to the start</a>
            </p>
          </div>
        )}
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <SaveProgressToggle />
          <p>
            <em>Privacy.</em> Nothing you type into the simulator is saved or sent anywhere. Quiz progress is saved only if you turn it on, and only on this device.
            No cookies, no analytics, no tracking.
          </p>
          <p>
            <em>Not advice.</em> Educational only — not financial, tax, or legal advice. Estimates are simplified. Talk to a fee-only fiduciary advisor or CPA about your
            situation.
          </p>
          <p>
            <em>Companies.</em> Benefits are as publicly reported and may change. Not affiliated with or endorsed by any company listed. The Nvidia unit is a historical
            case study, not a recommendation to buy or sell any security.
          </p>
        </div>
      </footer>
    </>
  )
}
