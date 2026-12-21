import { useState } from 'react'
import { AxisBottom, AxisLeft, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import { CALIFORNIA } from '../../data/tax/california'
import { FEDERAL } from '../../data/tax/federal'
import { marginalRate } from '../../engine/tax'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 8.1 — RSU withholding gap (22% fed + 10.23% CA vs actual marginal rates). */
function WithholdingGap() {
  const [salary, setSalary] = useState(175000)
  const [rsu, setRsu] = useState(60000)
  const l = LIMITS[DEFAULT_YEAR]
  const ca = CALIFORNIA[DEFAULT_YEAR]
  const total = salary + rsu
  const fedMarg = marginalRate(Math.max(0, total - l.stdSingle), FEDERAL[DEFAULT_YEAR].single)
  const caMarg = marginalRate(Math.max(0, total - ca.std.single), ca.brackets.single)

  const fedWithheld = 0.22 * rsu
  const fedActual = fedMarg * rsu
  const caWithheld = 0.1023 * rsu
  const caActual = caMarg * rsu
  const gap = Math.max(0, fedActual - fedWithheld) + Math.max(0, caActual - caWithheld)

  const rows = [
    { label: 'Withheld at vest (22% fed + 10.23% CA)', fed: fedWithheld, ca: caWithheld },
    { label: `Actual tax (${pct(fedMarg, 0)} fed + ${pct(caMarg)} CA)`, fed: fedActual, ca: caActual },
  ]
  const max = niceMax(Math.max(fedWithheld + caWithheld, fedActual + caActual, 1000))
  const W = 580
  const H = 160
  const m = { l: 215, r: 72, t: 16, b: 42 }
  const x = scaleLinear([0, max], [m.l, W - m.r])

  return (
    <Figure
      n="8.1"
      title={`RSU tax withheld at vest vs. actual marginal tax (${DEFAULT_YEAR}, California, single).`}
      sources={['irs-pub-15', 'irs-pub-525', 'coldstream-google']}
      note="Supplemental federal withholding is 22% up to $1M of supplemental wages (37% above $1M). CA supplemental withholding is 10.23%."
      wide
    >
      <div className="controls">
        <Slider label="Base + bonus" value={salary} min={80000} max={350000} step={5000} onChange={setSalary} format={(v) => usd(v)} />
        <Slider label="RSUs vesting this year" value={rsu} min={10000} max={200000} step={5000} onChange={setRsu} format={(v) => usd(v)} />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Withheld ${usd(fedWithheld + caWithheld)}, actual tax ${usd(fedActual + caActual)}, gap ${usd(gap)}.`}>
        {rows.map((row, i) => {
          const y = m.t + i * 44
          const wFed = x(row.fed) - m.l
          const wCa = x(row.fed + row.ca) - x(row.fed)
          return (
            <g key={row.label}>
              <text x={m.l - 10} y={y + 18} textAnchor="end" fontSize="11" fill={INK}>
                {row.label}
              </text>
              <rect x={m.l} y={y + 4} width={wFed} height={22} fill="var(--terracotta)" stroke={INK} strokeWidth={STROKE - 0.2} />
              <rect x={m.l + wFed} y={y + 4} width={wCa} height={22} fill="var(--pollen)" stroke={INK} strokeWidth={STROKE - 0.2} />
              <text x={m.l + wFed + wCa + 6} y={y + 19} fontFamily="var(--mono)" fontSize="11" fill={INK}>
                {usd(row.fed + row.ca)}
              </text>
            </g>
          )
        })}
        <AxisBottom ticks={niceTicks(0, max, 5)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => usd(v, { compact: true })} label="tax dollars on RSU vests" />
      </svg>

      <div className="readout">
        <span>
          Shortfall owed in April: <b>{usd(gap)}</b>
        </span>
        <span className="small muted">{gap > 500 ? 'Set this aside (or raise W-4 / brokerage withholding) so April does not sting.' : 'Close enough — minimal surprise in April.'}</span>
      </div>
      <Legend items={[{ label: 'Federal tax', fill: 'var(--terracotta)' }, { label: 'California tax', fill: 'var(--pollen)' }]} />
    </Figure>
  )
}

/** Fig 8.2 — Four-year RSU vesting schedules compared. */
function VestTimeline() {
  const schedules = [
    { name: 'Even 25 / 25 / 25 / 25', pcts: [25, 25, 25, 25], fill: 'var(--sky)' },
    { name: 'Front-loaded (e.g. Google 38 / 32 / 20 / 10)', pcts: [38, 32, 20, 10], fill: 'var(--sage)' },
    { name: 'Back-loaded (Amazon 5 / 15 / 40 / 40)', pcts: [5, 15, 40, 40], fill: 'var(--pollen)' },
  ]
  const W = 580
  const H = 200
  const m = { l: 54, r: 20, t: 18, b: 44 }
  const groupW = (W - m.l - m.r) / 4
  const bw = 28
  const y = scaleLinear([0, 45], [H - m.b, m.t])
  return (
    <Figure n="8.2" title="Percent of a 4-year RSU grant vesting each year across common big-tech schedules." sources={['levels-google', 'levels-amazon']} wide>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Comparison of even, front-loaded, and back-loaded 4-year RSU vesting schedules.">
        <AxisLeft ticks={[0, 10, 20, 30, 40]} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => `${v}%`} grid={W - m.l - m.r} label="% of grant" />
        <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} stroke={INK} strokeWidth={STROKE} />
        {[0, 1, 2, 3].map((yr) => {
          const gx = m.l + yr * groupW + groupW / 2 - (schedules.length * bw) / 2
          return (
            <g key={yr}>
              {schedules.map((s, si) => {
                const v = s.pcts[yr]
                const bx = gx + si * bw
                return (
                  <g key={s.name}>
                    <rect x={bx} y={y(v)} width={bw - 4} height={H - m.b - y(v)} fill={s.fill} stroke={INK} strokeWidth="1" />
                    <text x={bx + (bw - 4) / 2} y={y(v) - 4} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill={INK}>
                      {v}%
                    </text>
                  </g>
                )
              })}
              <text x={m.l + yr * groupW + groupW / 2} y={H - m.b + 18} textAnchor="middle" fontSize="11.5" fill={INK}>
                Year {yr + 1}
              </text>
            </g>
          )
        })}
      </svg>
      <Legend items={schedules.map((s) => ({ label: s.name, fill: s.fill }))} />
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <p>
        In big tech, stock can be 20% to 50% of your pay. Most new grads make two expensive mistakes with <Term def="Restricted Stock Units — shares of your employer promised to you on a vesting schedule. Once they vest, they are yours.">RSUs</Term>:
        they get blindsided by a tax bill in April, and they forget to sell — ending up with half their net worth tied to the same company that pays their salary.
      </p>

      <h2>How RSUs are actually taxed</h2>
      <p>
        <Fact /> The day RSUs <strong>vest</strong>, their fair market value is taxed as <em>ordinary W-2 income</em> — identical to a cash bonus.
        <Cite id="irs-pub-525" /> Your company sells a slice of shares automatically to cover withholding, and your{' '}
        <Term def="The price the IRS treats as what you 'paid' for a share. Capital gain = sale price minus cost basis.">cost basis</Term> is set to the share price on
        vest day. If you sell immediately at vest, there is ~0% capital gain (and no extra tax beyond ordinary income).
      </p>

      <h2>The 22% withholding gap</h2>
      <p>
        <Fact /> By default, employers withhold federal tax on supplemental wages (bonuses and RSUs) at a flat <strong>22%</strong> up to $1M (37% above $1M).
        <Cite id="irs-pub-15" /> If your marginal federal bracket is 24%, 32%, or 35%, you are under-withheld on every single vest.
      </p>

      <WithholdingGap />

      <h2>Vesting schedules (and Google GSUs)</h2>
      <p>
        <Fact /> Google's RSUs (called <strong>GSUs</strong>) typically vest monthly via Morgan Stanley or Schwab and are front-loaded in years 1–2.
        <Cite id="coldstream-google" /> Amazon historically back-loads vesting (5% / 15% / 40% / 40%) and bridges years 1–2 with cash sign-on bonuses.
      </p>

      <VestTimeline />

      <h2>The "sell at vest" question</h2>
      <Block kind="strategy">
        Ask yourself the RSU test: <em>"If my company handed me $10,000 in cash today, would I immediately use all of it to buy my employer's stock?"</em> If the answer is
        no, holding vested RSUs is doing the exact same thing — except with double concentration risk, because a bad year for your employer can hit both your stock and
        your job at once. Selling at vest and moving the cash into a diversified index fund (Unit 9) is a standard way to de-risk.
        <Cite id="bogleheads-rsu" />
      </Block>

      <h2>Options, ESPPs, and 83(b) in 60 seconds</h2>
      <ul>
        <li>
          <Fact /> <strong>ESPP (Employee Stock Purchase Plan):</strong> Lets you buy company stock at up to a 15% discount (sometimes with a lookback to the lower start
          or end price). Selling right after purchase locks in an immediate, high annualized return.
        </li>
        <li>
          <Fact /> <strong>Stock options (NSOs / ISOs):</strong> Common at startups; give you the right to buy shares at a fixed strike price. ISOs can trigger Alternative
          Minimum Tax (AMT). If you receive early-exercise startup stock, an <strong>83(b) election</strong> must be filed within 30 days of grant.
          <Cite id="irs-pub-525" />
        </li>
      </ul>

      <KeyPoints
        items={[
          'RSUs are taxed as ordinary W-2 income on vest day, exactly like a cash bonus.',
          'Default 22% federal withholding under-withholds if you are in the 24%+ bracket — plan for the April gap.',
          'Selling RSUs at vest has ~0% capital gain and reduces single-company concentration risk.',
        ]}
      />
    </>
  )
}

export const unit8: Unit = {
  id: 8,
  title: 'Equity Comp',
  blurb: 'RSUs, vesting schedules, and the 22% withholding gap.',
  minutes: 11,
  accent: 'var(--pollen)',
  sources: ['irs-pub-525', 'irs-pub-15', 'coldstream-google', 'levels-google', 'levels-amazon', 'bogleheads-rsu'],
  Lesson,
  quiz: [
    {
      type: 'tf',
      prompt: 'Holding vested RSUs for one year reduces the ordinary income tax you owe from when they vested.',
      answer: false,
      explain: 'Ordinary income tax is locked in on vest day regardless of whether you hold or sell. Holding only affects future capital gains (or losses) above or below the vest-day price.',
      source: 'irs-pub-525',
    },
    {
      type: 'mcq',
      prompt: 'You are in the 32% federal bracket and $50,000 of RSUs vest with standard 22% federal withholding. Roughly how much federal tax will you still owe in April?',
      options: ['$0', '$2,500', '$5,000', '$11,000'],
      answer: 2,
      explain: '32% − 22% = 10% shortfall × $50,000 = $5,000 owed when you file.',
      source: 'irs-pub-15',
    },
    {
      type: 'mcq',
      prompt: 'What is the main risk of holding all of your vested RSUs long-term?',
      options: [
        'RSUs expire after 5 years',
        'Double concentration: your paycheck and your savings depend on the same single company',
        'You cannot sell RSUs until you leave the company',
        'RSUs are excluded from FDIC insurance',
      ],
      answer: 1,
      explain: 'If your employer hits a rough patch, your stock and your job security can drop at the same time.',
      source: 'bogleheads-rsu',
    },
    {
      type: 'slider',
      prompt: 'What is the standard federal supplemental wage withholding rate on RSUs below $1M (in %)?',
      min: 10,
      max: 40,
      step: 1,
      answer: 22,
      tolerance: 0,
      unit: 'pct',
      explain: 'IRS Publication 15 sets flat supplemental withholding at 22% up to $1M (and 37% above $1M).',
      source: 'irs-pub-15',
    },
  ],
}
