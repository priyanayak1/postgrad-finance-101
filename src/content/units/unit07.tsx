import { useState } from 'react'
import { AxisBottom, AxisLeft, Callout, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Strategy, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider, YearToggle } from '../../components/widgets/controls'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import type { TaxYear } from '../../data/limits'
import { usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 7.1 — The triple tax advantage, plus the California exception. */
function TripleTaxDiagram() {
  const cols = [
    { step: '1. Going in', fed: 'Tax-free (no federal income tax or FICA via payroll)', ca: 'CA taxes your contribution AND employer seed money', fill: 'var(--eucalyptus-soft)' },
    { step: '2. Growing', fed: 'Tax-free dividends & capital gains while invested', ca: 'CA taxes interest, dividends & realized gains each year', fill: 'var(--sage-soft)' },
    { step: '3. Coming out', fed: 'Tax-free forever for qualified medical expenses', ca: 'Tax-free for medical (since CA already taxed basis/gains)', fill: 'var(--sky-soft)' },
  ]
  return (
    <Figure n="7.1" title="The HSA triple tax advantage — federal rules vs. California (and New Jersey)." sources={['irs-pub-969', 'ftb-hsa']} wide>
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Federal (48 states + DC)</th>
              <th>California &amp; New Jersey</th>
            </tr>
          </thead>
          <tbody>
            {cols.map((c) => (
              <tr key={c.step} style={{ background: c.fill }}>
                <td>
                  <em>{c.step}</em>
                </td>
                <td>{c.fed}</td>
                <td>{c.ca}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  )
}

/** Fig 7.2 — Invest your HSA and save receipts vs. spending it each year. */
function HsaGrowth() {
  const [year, setYear] = useState<TaxYear>(DEFAULT_YEAR)
  const [years, setYears] = useState(30)
  const [ret, setRet] = useState(0.07)
  const l = LIMITS[year]
  const contrib = l.hsaSelf

  const investPts: { y: number; v: number }[] = [{ y: 0, v: 0 }]
  const cashPts: { y: number; v: number }[] = [{ y: 0, v: 0 }]
  for (let yr = 1; yr <= years; yr++) {
    investPts.push({ y: yr, v: investPts[yr - 1].v * (1 + ret) + contrib })
    cashPts.push({ y: yr, v: cashPts[yr - 1].v + contrib })
  }
  const endInv = investPts[years].v
  const endCash = cashPts[years].v
  const max = niceMax(endInv)
  const W = 580
  const H = 250
  const m = { l: 68, r: 24, t: 18, b: 44 }
  const x = scaleLinear([0, years], [m.l, W - m.r])
  const y = scaleLinear([0, max], [H - m.b, m.t])

  return (
    <Figure
      n="7.2"
      title={`Maxing a self HSA (${usd(contrib)}/yr in ${year}) invested in index funds vs. uninvested cash.`}
      sources={['irs-pub-969']}
      note="Under current IRS rules there is no time limit on reimbursing saved medical receipts."
      wide
    >
      <div className="controls">
        <Slider label="Years invested" value={years} min={5} max={40} onChange={setYears} format={(v) => `${v} yrs`} />
        <Slider label="Annual return" value={ret} min={0.02} max={0.1} step={0.005} onChange={setRet} format={(v) => `${(v * 100).toFixed(1)}%`} />
        <div className="control">
          <label>
            <span>Limit year</span>
          </label>
          <YearToggle year={year} onChange={setYear} />
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Invested HSA grows to ${usd(endInv)} vs ${usd(endCash)} contributed.`}>
        <AxisLeft ticks={niceTicks(0, max, 4)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label="HSA balance" />
        <path
          d={`M${x(0)},${y(0)} ${investPts.map((p) => `L${x(p.y)},${y(p.v)}`).join(' ')} L${x(years)},${y(0)} Z`}
          fill="url(#dots-growth)"
          fillOpacity="0.45"
        />
        <polyline points={investPts.map((p) => `${x(p.y)},${y(p.v)}`).join(' ')} fill="none" stroke="var(--moss)" strokeWidth={STROKE + 0.8} />
        <polyline points={cashPts.map((p) => `${x(p.y)},${y(p.v)}`).join(' ')} fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="5 3" />
        <Callout x={x(years)} y={y(endInv)} dx={-50} dy={22} anchor="end">
          {usd(endInv, { compact: true })} invested
        </Callout>
        <AxisBottom ticks={niceTicks(0, years, 6)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => `yr ${v}`} label="years" />
      </svg>
      <div className="readout">
        <span>
          Total contributed: <b>{usd(endCash)}</b>
        </span>
        <span>
          Invested balance: <b>{usd(endInv)}</b>
        </span>
        <span>
          Tax-free growth (federally): <b>{usd(endInv - endCash)}</b>
        </span>
      </div>
      <Legend items={[{ label: 'Invested in index funds', fill: 'url(#dots-growth)' }, { label: 'Contributed (uninvested, dashed)', fill: 'var(--paper-2)' }]} />
    </Figure>
  )
}

function Lesson() {
  const l = LIMITS[DEFAULT_YEAR]
  return (
    <>
      <p>
        Most people treat a <Term def="Health Savings Account — a personal, portable medical investment account paired with an HSA-eligible high-deductible health plan.">Health Savings Account (HSA)</Term>{' '}
        like a checking account for copays. Used properly, it is the single most tax-advantaged retirement account in the U.S. tax code.
      </p>

      <h2>The triple tax advantage</h2>
      <p>
        <Fact /> Unlike a 401(k) or IRA, an HSA gives you <em>both</em> the pre-tax break and the Roth break at once: payroll contributions skip federal income tax{' '}
        <em>and</em> FICA (7.65%), growth is tax-free, and withdrawals for qualified medical expenses are tax-free forever.
        <Cite id="irs-pub-969" />
      </p>

      <TripleTaxDiagram />

      <h2>Who qualifies &amp; how much fits</h2>
      <ul>
        <li>
          <Fact /> You must be enrolled in an HSA-eligible High-Deductible Health Plan (at Google, that's the Anthem <strong>gHIP</strong> plan).
          <Cite id="coldstream-google" />
        </li>
        <li>
          <Fact /> {DEFAULT_YEAR} limits: <strong>{usd(l.hsaSelf)}</strong> self-only / <strong>{usd(l.hsaFamily)}</strong> family (plus {usd(l.hsaCatchUp)} at age 55+).
          Employer contributions (e.g., Google's $1,000 self / $2,000 family) count <em>toward</em> that limit, so subtract them before setting your payroll amount.
          <Cite id="irs-pub-969" />
          <Cite id="levels-google" />
        </li>
        <li>
          <Fact /> Unlike a Health FSA, HSA money never expires and moves with you when you change jobs. After age 65, non-medical withdrawals lose the 20% penalty and are
          simply taxed like a traditional IRA.
        </li>
      </ul>

      <h2>The "invest and save receipts" play</h2>
      <p>
        <Strategy>stealth IRA</Strategy> Pay current medical bills out of pocket if you can, scan the receipts into a cloud folder, and invest your HSA balance in a
        low-cost index fund. Under current IRS rules, there is no deadline to reimburse yourself — you can let the money compound for decades and pull it out tax-free later
        using those saved receipts.
      </p>

      <HsaGrowth />

      <Block kind="warn">
        <strong>California (and New Jersey) catch:</strong> California does not recognize HSAs.
        <Cite id="ftb-hsa" /> Your payroll HSA contribution and Google's $1,000 seed money are both taxed on your CA return, and CA taxes dividends and realized capital
        gains inside the HSA every year. <em>Workaround many CA folks use:</em> <Strategy>not advice</Strategy> hold a low-dividend total stock index fund (avoiding
        frequent rebalancing or Treasury-bill-free bond funds) or buy and hold to minimize annual CA reporting — the federal + FICA savings (often 30%+ combined) still
        usually beat the CA hassle.
      </Block>

      <KeyPoints
        items={[
          'HSA = triple tax-free federally (and skips FICA via payroll).',
          `Limit (${DEFAULT_YEAR}): ${usd(l.hsaSelf)} self / ${usd(l.hsaFamily)} family — employer seed money counts toward the cap.`,
          'Invest the balance instead of leaving it in cash; save medical receipts for future tax-free reimbursement.',
          'In California, HSA contributions and earnings are taxed by the state — keep investment turnover low.',
        ]}
      />
    </>
  )
}

export const unit7: Unit = {
  id: 7,
  title: 'HSA',
  blurb: "The triple-tax-free account — and California's big exception.",
  minutes: 9,
  accent: 'var(--eucalyptus)',
  sources: ['irs-pub-969', 'ftb-hsa', 'coldstream-google', 'levels-google'],
  Lesson,
  quiz: [
    {
      type: 'slider',
      prompt: 'In 2027 (self limit $4,500), Google puts $1,000 into your HSA. What is the maximum YOU can contribute?',
      min: 0,
      max: 6000,
      step: 100,
      answer: 3500,
      tolerance: 0,
      unit: 'usd',
      explain: 'Employer HSA contributions count toward the IRS limit: $4,500 − $1,000 = $3,500.',
      source: 'irs-pub-969',
    },
    {
      type: 'tf',
      prompt: 'Unused HSA dollars expire at the end of each calendar year, just like an FSA.',
      answer: false,
      explain: 'Health FSAs are generally use-it-or-lose-it; HSA balances roll over forever and belong to you even if you change employers.',
      source: 'irs-pub-969',
    },
    {
      type: 'mcq',
      prompt: 'How does California treat your HSA?',
      options: [
        'Same triple tax break as federal',
        'Tax-free going in, taxed coming out',
        'CA does not conform: contributions (including employer) and investment earnings are taxed by CA',
        'California residents are barred from opening an HSA',
      ],
      answer: 2,
      explain: 'You can still open and get the full federal + FICA break, but CA adds HSA contributions back to state income and taxes HSA dividends/gains.',
      source: 'ftb-hsa',
    },
    {
      type: 'tf',
      prompt: 'After age 65, withdrawing HSA money for a non-medical expense triggers a 20% penalty.',
      answer: false,
      explain: 'At 65 the 20% penalty disappears; non-medical withdrawals are simply taxed as ordinary income (like a traditional IRA), while medical withdrawals stay tax-free.',
      source: 'irs-pub-969',
    },
  ],
}
