import { useState } from 'react'
import { Container } from '../../components/figure/Container'
import { AxisLeft, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Strategy, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider, YearToggle } from '../../components/widgets/controls'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import type { TaxYear } from '../../data/limits'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 5.1 — same pre-tax dollars, two tax treatments. */
function RothVsPretax() {
  const [now, setNow] = useState(0.32)
  const [later, setLater] = useState(0.22)
  const [years, setYears] = useState(35)
  const [ret, setRet] = useState(0.07)
  const contrib = 10000
  const growth = (1 + ret) ** years
  // Pre-tax: whole $10k goes in, taxed on the way out.
  const pre = contrib * growth * (1 - later)
  // Roth: pay tax now, the rest goes in, never taxed again.
  const roth = contrib * (1 - now) * growth
  const max = niceMax(Math.max(pre, roth))
  const W = 520
  const H = 250
  const m = { l: 70, r: 20, t: 18, b: 40 }
  const y = scaleLinear([0, max], [H - m.b, m.t])
  const bars = [
    { label: 'Pre-tax (traditional)', v: pre, fill: 'var(--c-pretax)', taxNote: `taxed ${pct(later, 0)} at withdrawal` },
    { label: 'Roth', v: roth, fill: 'var(--c-roth)', taxNote: `taxed ${pct(now, 0)} today` },
  ]
  const bw = 120
  const winner = Math.abs(pre - roth) < 1 ? 'tie' : pre > roth ? 'Pre-tax' : 'Roth'
  return (
    <Figure
      n="5.1"
      title="Spending money in retirement from $10,000 of salary, pre-tax vs Roth."
      sources={['irs-roth-401k']}
      note="Assumes a constant return and that the pre-tax account's tax savings are not separately invested."
    >
      <div className="controls">
        <Slider label="Your tax rate now" value={now} min={0.1} max={0.5} step={0.01} onChange={setNow} format={(v) => pct(v, 0)} hint="Federal + state marginal" />
        <Slider label="Tax rate in retirement" value={later} min={0.1} max={0.5} step={0.01} onChange={setLater} format={(v) => pct(v, 0)} />
        <Slider label="Years invested" value={years} min={5} max={45} onChange={setYears} format={(v) => `${v} yrs`} />
        <Slider label="Annual return" value={ret} min={0.02} max={0.1} step={0.005} onChange={setRet} format={(v) => pct(v)} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Pre-tax ends with ${usd(pre)}, Roth ends with ${usd(roth)}.`}>
        <AxisLeft ticks={niceTicks(0, max, 4)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label="after-tax dollars" />
        <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} stroke={INK} strokeWidth={STROKE} />
        {bars.map((b, i) => {
          const x = m.l + 60 + i * (bw + 90)
          return (
            <g key={b.label}>
              <rect x={x} y={y(b.v)} width={bw} height={H - m.b - y(b.v)} fill={b.fill} stroke={INK} strokeWidth="1.2" style={{ transition: 'all .3s' }} />
              <text x={x + bw / 2} y={y(b.v) - 6} textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill={INK}>
                {usd(b.v)}
              </text>
              <text x={x + bw / 2} y={H - m.b + 16} textAnchor="middle" fontSize="12.5" fill={INK}>
                {b.label}
              </text>
              <text x={x + bw / 2} y={H - m.b + 30} textAnchor="middle" fontSize="10.5" fontStyle="italic" fill={INK}>
                {b.taxNote}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="readout">
        <span>
          Winner: <b>{winner}</b>
        </span>
        <span className="muted small">Rule of thumb: whichever side has the lower tax rate wins. Equal rates → identical results.</span>
      </p>
    </Figure>
  )
}

/** Fig 5.2 — the yearly containers. */
function AccountContainers() {
  const [year, setYear] = useState<TaxYear>(DEFAULT_YEAR)
  const l = LIMITS[year]
  const scaleMax = 30000
  return (
    <Figure n="5.2" title={`How much fits in each account per year (${year}, under age 50).`} sources={['irs-cola-table', 'irs-pub-969']} wide>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.8rem' }}>
        <span className="small muted">Pick a year — the dashed limit lines move.</span>
        <YearToggle year={year} onChange={setYear} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem', justifyItems: 'center' }}>
        <Container title="401(k) — you" segments={[{ value: l.employee401k * 0.6, fill: 'var(--c-pretax)', label: 'Pre-tax' }, { value: l.employee401k * 0.4, fill: 'var(--c-roth)', label: 'Roth' }]} limit={l.employee401k} scaleMax={scaleMax} subtitle="pre-tax + Roth share one limit" />
        <Container title="IRA / Roth IRA" segments={[{ value: l.ira, fill: 'var(--c-ira)', label: 'IRA' }]} limit={l.ira} scaleMax={scaleMax} />
        <Container title="HSA (self)" segments={[{ value: l.hsaSelf, fill: 'var(--c-hsa)', label: 'HSA' }]} limit={l.hsaSelf} scaleMax={scaleMax} subtitle={`family ${usd(l.hsaFamily)}`} />
      </div>
      <Legend items={[{ label: 'Pre-tax', fill: 'var(--c-pretax)' }, { label: 'Roth', fill: 'var(--c-roth)' }, { label: 'IRA', fill: 'var(--c-ira)' }, { label: 'HSA', fill: 'var(--c-hsa)' }]} />
    </Figure>
  )
}

function Lesson() {
  const l = LIMITS[DEFAULT_YEAR]
  return (
    <>
      <p>
        Retirement accounts are just regular investment accounts wearing a tax costume. The money inside buys the same index funds you could buy anywhere; the
        difference is <em>when</em> the IRS takes its cut. Learn the two costumes — <strong>pre-tax</strong> and <strong>Roth</strong> — and every account
        below makes sense.
      </p>

      <h2>Two ways to pay tax</h2>
      <p>
        <Fact /> With <Term def="Also called traditional. Contributions skip income tax today; withdrawals in retirement are taxed as ordinary income.">pre-tax</Term>{' '}
        money you skip income tax now and pay it when you withdraw. With <Term def="Contributions are made with money that was already taxed. Qualified withdrawals — including all the growth — are tax-free.">Roth</Term>{' '}
        money you pay income tax now and never again — including on decades of growth.
        <Cite id="irs-roth-401k" />
      </p>
      <p>
        Here is the surprising part: if your tax rate is the same today and in retirement, the two end up with <em>exactly</em> the same spending money. Multiplication
        doesn't care about order — 10,000 × 0.7 × growth equals 10,000 × growth × 0.7. Drag the sliders to see it.
      </p>

      <RothVsPretax />

      <Block kind="strategy">
        Early-career, lower-bracket years often favor Roth; peak-earning years (the 32%+ brackets, especially in high-tax states like California) often favor pre-tax.
        Many people split contributions because nobody knows future tax rates. <Strategy>not advice</Strategy>
      </Block>

      <h2>The accounts</h2>
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>Account</th>
              <th>Who opens it</th>
              <th className="num">{DEFAULT_YEAR} limit</th>
              <th>Tax type</th>
              <th>Income limit?</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>401(k)</td>
              <td>Your employer</td>
              <td className="num">{usd(l.employee401k)}</td>
              <td>Pre-tax and/or Roth</td>
              <td>No</td>
            </tr>
            <tr>
              <td>Traditional IRA</td>
              <td>You, at any brokerage</td>
              <td className="num">{usd(l.ira)}</td>
              <td>Pre-tax (deduction phases out if you have a 401k at work)</td>
              <td>For the deduction</td>
            </tr>
            <tr>
              <td>Roth IRA</td>
              <td>You, at any brokerage</td>
              <td className="num">{usd(l.ira)}</td>
              <td>Roth</td>
              <td>
                Yes — phases out {usd(l.rothPhaseSingle[0], { compact: true })}–{usd(l.rothPhaseSingle[1], { compact: true })} single
              </td>
            </tr>
            <tr>
              <td>HSA</td>
              <td>Comes with an HSA-eligible health plan</td>
              <td className="num">{usd(l.hsaSelf)}</td>
              <td>Triple tax-free (Unit 7)</td>
              <td>No</td>
            </tr>
          </tbody>
          <caption>
            Table 5.1 — Contribution limits. 401(k) and IRA limits are separate: you can max both. Sources: IRS
            <Cite id="irs-cola-table" />, IRS Roth IRA rules
            <Cite id="irs-roth-ira" />.
          </caption>
        </table>
      </div>

      <AccountContainers />

      <h3>Limits that trip people up</h3>
      <ul>
        <li>
          <Fact /> The {usd(l.employee401k)} 401(k) limit is shared by pre-tax and Roth — it's one bucket with two colors, not two buckets.
          <Cite id="irs-401k-limits" />
        </li>
        <li>
          <Fact /> Employer match does <em>not</em> count toward your {usd(l.employee401k)}. It counts toward a bigger "total" limit of {usd(l.total415c)} (Unit 6).
          <Cite id="irs-415c" />
        </li>
        <li>
          <Fact /> Age 50+ gets catch-up room ({usd(l.catchUp50)}; {usd(l.catchUp60to63)} at ages 60–63). High earners must make catch-up contributions as Roth
          starting in 2026.
          <Cite id="irs-catchup-roth" />
        </li>
        <li>
          <Fact /> Earn too much for a Roth IRA? There is a legal workaround — the backdoor Roth — covered next unit.
          <Cite id="irs-roth-ira" />
        </li>
      </ul>

      <Block kind="note">
        Withdrawing before 59½ generally triggers a 10% penalty plus tax on pre-tax money. Roth IRA <em>contributions</em> (not growth) can come out anytime, which is why
        some people treat a Roth IRA as a deep backup emergency fund.
        <Cite id="irs-ira-overview" />
      </Block>

      <KeyPoints
        items={[
          'Pre-tax = tax later. Roth = tax now. Same rate → same result.',
          `401(k) employee limit (${DEFAULT_YEAR}): ${usd(l.employee401k)}, shared by pre-tax + Roth. IRA: ${usd(l.ira)}, separate.`,
          'Match money sits outside your employee limit.',
          'Roth IRA has an income limit; the 401(k) Roth does not.',
        ]}
      />
    </>
  )
}

export const unit5: Unit = {
  id: 5,
  title: 'Retirement Accounts',
  blurb: 'Pre-tax vs Roth, 401(k) vs IRA, and which bucket holds what.',
  minutes: 12,
  accent: 'var(--sky)',
  sources: ['irs-roth-401k', 'irs-cola-table', 'irs-pub-969', 'irs-roth-ira', 'irs-401k-limits', 'irs-415c', 'irs-catchup-roth', 'irs-ira-overview', 'bogleheads-placement'],
  Lesson,
  quiz: [
    {
      type: 'mcq',
      prompt: 'You are in the 24% bracket now and expect 24% in retirement. Which ends with more spending money?',
      options: ['Pre-tax', 'Roth', 'They are identical', 'Depends on the return'],
      answer: 2,
      explain: 'With equal tax rates, the order of multiplication does not matter: $X × (1 − t) × growth = $X × growth × (1 − t).',
      source: 'irs-roth-401k',
    },
    {
      type: 'bucket',
      prompt: 'Drag each dollar into the account where it belongs.',
      buckets: [
        { id: 'pre', label: 'Pre-tax 401(k)', fill: 'var(--c-pretax)' },
        { id: 'roth', label: 'Roth (401k or IRA)', fill: 'var(--c-roth)' },
        { id: 'hsa', label: 'HSA', fill: 'var(--c-hsa)' },
      ],
      items: [
        { label: 'Lowers taxable income today', bucket: 'pre' },
        { label: 'Withdrawals in retirement are tax-free', bucket: 'roth' },
        { label: 'Needs a high-deductible health plan', bucket: 'hsa' },
        { label: 'Taxed as income when withdrawn', bucket: 'pre' },
        { label: 'Has an income limit (IRA version)', bucket: 'roth' },
      ],
      explain: 'Pre-tax defers tax to withdrawal; Roth pays tax now; the HSA requires an HSA-eligible plan.',
      source: 'irs-roth-401k',
    },
    {
      type: 'tf',
      prompt: 'Your employer match counts toward your $25,500 (2027) employee 401(k) limit.',
      answer: false,
      explain: 'The employee limit (402(g)) covers only your own deferrals. Match counts toward the larger 415(c) total limit.',
      source: 'irs-415c',
    },
    {
      type: 'slider',
      prompt: 'In 2027, what is the most you (under 50) can put into a 401(k) and an IRA combined?',
      min: 10000,
      max: 50000,
      step: 500,
      answer: 33000,
      tolerance: 500,
      unit: 'usd',
      explain: '$25,500 (401k) + $7,500 (IRA) = $33,000. They are separate limits.',
      source: 'irs-cola-table',
    },
  ],
}
