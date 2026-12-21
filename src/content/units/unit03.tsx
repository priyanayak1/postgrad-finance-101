import { useState } from 'react'
import { AxisBottom, AxisLeft, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { usd } from '../../lib/format'
import type { Unit } from '../types'

interface Debt {
  name: string
  balance: number
  apr: number
  min: number
}

const SAMPLE_DEBTS: Debt[] = [
  { name: 'Credit card', balance: 4200, apr: 0.229, min: 110 },
  { name: 'Unsubsidized loan', balance: 11500, apr: 0.065, min: 130 },
  { name: 'Subsidized loan', balance: 6800, apr: 0.045, min: 75 },
]

function payoffSeries(extra: number, mode: 'avalanche' | 'snowball') {
  const debts = SAMPLE_DEBTS.map((d) => ({ ...d }))
  const pts: { m: number; bal: number }[] = [{ m: 0, bal: debts.reduce((s, d) => s + d.balance, 0) }]
  let interest = 0
  for (let m = 1; m <= 120; m++) {
    let pool = extra
    // accrue interest and pay minimums
    for (const d of debts) {
      if (d.balance <= 0.01) {
        pool += d.min
        continue
      }
      const intr = (d.balance * d.apr) / 12
      interest += intr
      d.balance += intr
      const pay = Math.min(d.balance, d.min)
      d.balance -= pay
      pool += d.min - pay
    }
    // direct pool to target debt
    const alive = debts.filter((d) => d.balance > 0.01)
    alive.sort((a, b) => (mode === 'avalanche' ? b.apr - a.apr : a.balance - b.balance))
    for (const d of alive) {
      if (pool <= 0) break
      const pay = Math.min(d.balance, pool)
      d.balance -= pay
      pool -= pay
    }
    const total = debts.reduce((s, d) => s + d.balance, 0)
    pts.push({ m, bal: total })
    if (total <= 0.5) break
  }
  return { pts, interest, months: pts.length - 1 }
}

/** Fig 3.1 — Avalanche vs Snowball payoff curves. */
function PayoffCurves() {
  const [extra, setExtra] = useState(400)
  const av = payoffSeries(extra, 'avalanche')
  const sb = payoffSeries(extra, 'snowball')
  const maxM = Math.max(av.months, sb.months, 12)
  const maxBal = niceMax(SAMPLE_DEBTS.reduce((s, d) => s + d.balance, 0))
  const W = 580
  const H = 250
  const m = { l: 64, r: 20, t: 18, b: 44 }
  const x = scaleLinear([0, maxM], [m.l, W - m.r])
  const y = scaleLinear([0, maxBal], [H - m.b, m.t])

  return (
    <Figure
      n="3.1"
      title="Avalanche (highest APR first) vs. Snowball (smallest balance first) on $22,500 of sample debt."
      sources={['studentaid-repay']}
      note="Sample debts: $4,200 @ 22.9%, $11,500 @ 6.5%, $6,800 @ 4.5%."
      wide
    >
      <div className="controls">
        <Slider label="Extra payment per month (above $315 minimums)" value={extra} min={50} max={1500} step={50} onChange={setExtra} format={(v) => usd(v)} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Avalanche pays ${usd(av.interest)} interest in ${av.months} months; snowball pays ${usd(sb.interest)} in ${sb.months} months.`}>
        <AxisLeft ticks={niceTicks(0, maxBal, 4)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label="remaining balance" />
        <polyline points={sb.pts.map((p) => `${x(p.m)},${y(p.bal)}`).join(' ')} fill="none" stroke="var(--terracotta)" strokeWidth="2.2" strokeDasharray="6 3" />
        <polyline points={av.pts.map((p) => `${x(p.m)},${y(p.bal)}`).join(' ')} fill="none" stroke="var(--moss)" strokeWidth="2.2" />
        <AxisBottom ticks={niceTicks(0, maxM, 6)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => `${v}m`} label="months" />
      </svg>
      <div className="readout">
        <span>
          Avalanche: <b>{av.months} mo</b> · interest <b>{usd(av.interest)}</b>
        </span>
        <span>
          Snowball: <b>{sb.months} mo</b> · interest <b>{usd(sb.interest)}</b>
        </span>
        <span>
          Saved by avalanche: <b>{usd(Math.max(0, sb.interest - av.interest))}</b>
        </span>
      </div>
      <Legend items={[{ label: 'Avalanche (highest APR first)', fill: 'var(--moss)' }, { label: 'Snowball (smallest balance first, dashed)', fill: 'var(--terracotta)' }]} />
    </Figure>
  )
}

/** Fig 3.2 — Credit score factor weights. */
function CreditFactors() {
  const factors = [
    { name: 'Payment history', pct: 35, fill: 'var(--sage)', tip: 'never miss a due date' },
    { name: 'Amounts owed (utilization)', pct: 30, fill: 'var(--eucalyptus)', tip: 'keep balances < 30% of limit' },
    { name: 'Length of credit history', pct: 15, fill: 'var(--sky)', tip: 'keep your oldest no-fee card open' },
    { name: 'New credit inquiries', pct: 10, fill: 'var(--pollen)', tip: 'space out applications' },
    { name: 'Credit mix', pct: 10, fill: 'var(--lavender)', tip: 'cards + installment loans' },
  ]
  const W = 580
  const rowH = 34
  const m = { l: 195, r: 155, t: 12, b: 14 }
  const barW = W - m.l - m.r
  const H = m.t + factors.length * rowH + m.b
  const x = scaleLinear([0, 40], [0, barW])
  return (
    <Figure n="3.2" title="Typical FICO credit score factor weights." sources={['cfpb-credit']} wide>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Payment history 35%, Amounts owed 30%, Length 15%, New credit 10%, Credit mix 10%.">
        {factors.map((f, i) => {
          const y = m.t + i * rowH
          return (
            <g key={f.name}>
              <text x={m.l - 10} y={y + 18} textAnchor="end" fontSize="12" fill={INK}>
                {f.name}
              </text>
              <rect x={m.l} y={y + 5} width={x(f.pct)} height={18} fill={f.fill} stroke={INK} strokeWidth={STROKE - 0.2} />
              <text x={m.l + x(f.pct) + 8} y={y + 18} fontFamily="var(--mono)" fontSize="11" fill={INK}>
                {f.pct}% <tspan fontFamily="var(--serif)" fontStyle="italic" fill="#4D5A4E">· {f.tip}</tspan>
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <p>
        Not all debt is an emergency. A 24% APR credit card balance is a hair-on-fire problem; a 4.5% federal student loan is a slow, manageable bill. The interest rate
        tells you which is which.
      </p>

      <h2>Avalanche vs. snowball</h2>
      <p>
        <Fact /> With the <Term def="Pay minimums on everything, then put every extra dollar toward the debt with the highest interest rate (APR).">avalanche method</Term>,
        you pay the least total interest because the most expensive dollars disappear first. With the{' '}
        <Term def="Pay minimums on everything, then put every extra dollar toward the smallest balance for quick wins.">snowball method</Term>, you knock out small
        balances first for momentum.
      </p>

      <PayoffCurves />

      <Block kind="strategy">
        Debt above ~8% APR usually beats what you can safely expect after tax from the stock market — pay it off aggressively. Below ~5% APR, many people pay the
        minimum and invest extra cash in tax-advantaged retirement accounts instead.
      </Block>

      <h2>Federal student loans</h2>
      <p>
        <Fact /> Federal loans come with protections private loans lack: income-driven repayment (IDR) plans, forbearance, and Public Service Loan Forgiveness (PSLF) if
        you work for a qualifying nonprofit or government employer.
        <Cite id="studentaid-repay" /> Refinancing federal loans into a private loan permanently gives up those protections, so only consider it if the rate drop is large
        and you won't need federal relief.
      </p>

      <h2>How credit scores actually work</h2>
      <p>
        <Fact /> Your credit score affects apartment leases, car insurance rates, and mortgages. Two-thirds of a standard FICO score comes from just two habits: paying on
        time and keeping your balances low relative to your limits.
        <Cite id="cfpb-credit" />
      </p>

      <CreditFactors />

      <ul>
        <li>
          <Fact /> Carrying a credit card balance does <em>not</em> help your score — it only costs you 20%+ interest. Set autopay to the full statement balance every
          month.
        </li>
        <li>
          <Fact /> You can pull your credit reports for free every week at AnnualCreditReport.com to check for errors or identity theft.
          <Cite id="cfpb-credit-report" />
        </li>
      </ul>

      <KeyPoints
        items={[
          'Avalanche (highest APR first) saves the most money; snowball (smallest balance first) buys momentum.',
          'High-APR debt (>~8%) is a priority; low-APR federal student loans often sit behind retirement investing.',
          'Two habits drive 65% of your credit score: 100% on-time payments and low utilization (<30%, ideally <10%).',
        ]}
      />
    </>
  )
}

export const unit3: Unit = {
  id: 3,
  title: 'Debt & Credit',
  blurb: 'Avalanche vs snowball, student loans, and what moves a credit score.',
  minutes: 10,
  accent: 'var(--dusty-rose)',
  sources: ['studentaid-repay', 'cfpb-credit', 'cfpb-credit-report'],
  Lesson,
  quiz: [
    {
      type: 'tf',
      prompt: 'Leaving a small unpaid balance on your credit card each month boosts your credit score.',
      answer: false,
      explain: 'Total myth. Paying the full statement balance every month builds the same on-time history with $0 in interest.',
      source: 'cfpb-credit',
    },
    {
      type: 'mcq',
      prompt: 'Which two factors make up 65% of a typical FICO credit score?',
      options: [
        'Credit mix and new inquiries',
        'Payment history and amounts owed (utilization)',
        'Income and checking account balance',
        'Length of history and number of cards',
      ],
      answer: 1,
      explain: 'Payment history (~35%) and amounts owed / utilization (~30%) dominate the score. Income is not part of a credit score.',
      source: 'cfpb-credit',
    },
    {
      type: 'mcq',
      prompt: 'You have a $3,000 loan at 5% and a $6,000 card at 22%. Which does the avalanche method target first?',
      options: ['The $3,000 loan', 'The $6,000 card at 22%', 'Split extra cash 50/50', 'Whichever has the lower minimum'],
      answer: 1,
      explain: 'Avalanche always targets the highest interest rate (APR) first to minimize total interest paid.',
    },
    {
      type: 'tf',
      prompt: 'Refinancing federal student loans with a private lender keeps your eligibility for federal income-driven repayment and PSLF.',
      answer: false,
      explain: 'Refinancing into a private loan permanently converts the debt to private and forfeits federal protections.',
      source: 'studentaid-repay',
    },
  ],
}
