import { LineCat } from '../components/cat/LineCat'
import { SaveProgressToggle } from '../components/SaveProgressToggle'

export function About() {
  return (
    <div className="prose">
      <p className="lesson-kicker">About</p>
      <h1>About & disclaimers</h1>
      <p>
        Post-Grad Finance Hacks 101 is a free, open-source course for new grads starting their first full-time job — especially in big tech, where benefits like the mega
        backdoor Roth, HSA seed money, and RSUs make a huge difference but are rarely explained.
      </p>

      <h2>Your privacy</h2>
      <ul>
        <li>
          <em>Nothing you type into the simulator is saved or sent anywhere.</em> Refresh and it's gone. It is a static web page; there is no server to send it to.
        </li>
        <li>No cookies, analytics, trackers, ads, or third-party requests. Fonts are bundled with the site.</li>
        <li>
          Quiz progress is kept in memory unless you switch on "Save my quiz progress on this device". Then only your quiz scores are stored in this browser's local
          storage. You can erase them anytime:
        </li>
      </ul>
      <div className="block block-note">
        <span className="block-label">Your device</span>
        <SaveProgressToggle />
      </div>

      <h2>Disclaimers</h2>
      <div className="block block-warn">
        <span className="block-label">Not advice</span>
        <div>
          <p>
            Educational only — not financial, tax, investment, or legal advice. Estimates are simplified and may be wrong for your situation. Talk to a fee-only fiduciary
            advisor or a CPA before making decisions.
          </p>
        </div>
      </div>
      <ul>
        <li>
          <span className="tag tag-fact">Fact</span> marks statements you can verify in the cited source. <span className="tag tag-strategy">Strategy</span> marks common
          approaches and opinions — they are not recommendations.
        </li>
        <li>Company benefits are as publicly reported and may change at any time. This site is not affiliated with or endorsed by any company listed.</li>
        <li>The Nvidia unit is a historical case study about risk and behavior, not a recommendation to buy or sell any security. Prices shown are approximate.</li>
        <li>Past performance does not predict future results.</li>
      </ul>

      <h2>How it's made</h2>
      <p>
        Vite + React + TypeScript, deployed to GitHub Pages. Every figure is hand-written SVG in a textbook style; no AI-generated images. The cat is about a dozen hand-coded
        SVG shapes. Typeset in PT Serif Caption and PT Mono. The tax engine is covered by unit tests.
      </p>
      <LineCat mood="idle" size={70} />
    </div>
  )
}
