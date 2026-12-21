import { LineCat } from '../components/cat/LineCat'
import { Container } from '../components/figure/Container'
import { href } from '../lib/router'

export function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="lesson-kicker">A free, open course · 13 short units · no sign-up</p>
          <h1>Post-Grad Finance Hacks 101</h1>
          <p className="hero-lede">
            The money stuff nobody explained before your first real paycheck — taxes, 401(k)s, Roth vs pre-tax, the mega backdoor, HSAs, RSUs, and index funds — taught
            with textbook diagrams you can poke at. Then plug in your own offer and see where every dollar goes.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href={href.unit(0)}>
              Start the journey →
            </a>
            <a className="btn" href={href.simulator('google-ca')}>
              Open the simulator (Google · CA)
            </a>
          </div>
        </div>
        <div className="hero-fig" aria-label="Illustration: three retirement containers and the cat mascot">
          <Container title="401(k)" segments={[{ value: 15000, fill: 'var(--c-pretax)', label: 'Pre-tax' }, { value: 10500, fill: 'var(--c-roth)', label: 'Roth' }]} limit={25500} scaleMax={30000} width={120} height={200} showTicks={false} subtitle="$25.5k" />
          <Container title="Match" segments={[{ value: 12750, fill: 'url(#hatch-employer)', label: 'Employer' }]} scaleMax={30000} width={110} height={200} showTicks={false} subtitle="free money" />
          <Container title="HSA" segments={[{ value: 4500, fill: 'var(--c-hsa)', label: 'HSA' }]} limit={4500} scaleMax={30000} width={110} height={200} showTicks={false} subtitle="$4.5k" />
          <LineCat mood="idle" size={90} />
        </div>
      </section>

      <div className="paths">
        <section className="path" style={{ ['--accent' as string]: 'var(--sage)' }}>
          <h2>1 · The Journey</h2>
          <p>Learn a concept, play with its figure, take a 4-question quiz. Pass at 70% and the cat dances. Every claim is tagged:</p>
          <ul>
            <li>
              <span className="tag tag-fact">Fact</span> — verifiable, with a numbered source.
            </li>
            <li>
              <span className="tag tag-strategy">Strategy</span> — a common approach, not financial advice.
            </li>
          </ul>
          <a href={href.journey}>See all 13 units →</a>
        </section>
        <section className="path" style={{ ['--accent' as string]: 'var(--terracotta)' }}>
          <h2>2 · The Simulator</h2>
          <p>Pick a company (Google in the most detail), your state, salary, and year (2025–2027). See:</p>
          <ol>
            <li>your paycheck, from gross to take-home</li>
            <li>every retirement container and its limit</li>
            <li>employer money you're leaving on the table</li>
            <li>the RSU tax gap, and 30 years of growth</li>
          </ol>
          <a href={href.simulator()}>Open the simulator →</a>
        </section>
        <section className="path" style={{ ['--accent' as string]: 'var(--eucalyptus)' }}>
          <h2>Private by design</h2>
          <p>
            This is a static page. There is no server, no account, no analytics, no cookies. Your numbers stay in this tab and vanish on refresh. Quiz progress is
            saved only if you switch it on, and only in this browser.
          </p>
          <a href={href.about}>Disclaimers & how it works →</a>
        </section>
      </div>
    </>
  )
}
