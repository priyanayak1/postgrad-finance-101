import { useState } from 'react'
import { INK } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Strategy, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import { usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 0.1 — Priority waterfall: drag yearly savings and watch tiers fill top to bottom. */
function PriorityFlow() {
  const l = LIMITS[DEFAULT_YEAR]
  const [savings, setSavings] = useState(32000)
  const tiers = [
    { name: '1. Starter emergency fund', cap: 3000, fill: 'var(--eucalyptus)', note: '1 month of bare essentials' },
    { name: '2. 401(k) up to full employer match', cap: 6000, fill: 'var(--pollen)', note: 'instant 50–100% return' },
    { name: '3. High-interest debt (> ~8% APR)', cap: 5000, fill: 'var(--terracotta)', note: 'credit cards, high-APR loans' },
    { name: '4. Full emergency fund (3–6 mo)', cap: 12000, fill: 'var(--sky)', note: 'cash in HYSA or T-bills' },
    { name: `5. HSA (${DEFAULT_YEAR} self limit)`, cap: l.hsaSelf, fill: 'var(--c-hsa)', note: 'triple tax-advantaged federally' },
    { name: `6. Roth / Backdoor IRA (${DEFAULT_YEAR})`, cap: l.ira, fill: 'var(--c-ira)', note: 'tax-free growth' },
    { name: `7. Max 401(k) (${DEFAULT_YEAR})`, cap: l.employee401k - 6000, fill: 'var(--c-pretax)', note: `up to ${usd(l.employee401k)} total` },
    { name: '8. Mega backdoor Roth', cap: 30000, fill: 'var(--c-aftertax)', note: 'if your plan allows after-tax' },
    { name: '9. Taxable brokerage', cap: 40000, fill: 'var(--clay)', note: 'no limit — overflow bucket' },
  ]
  const filled = tiers.reduce<{ tier: (typeof tiers)[number]; got: number }[]>((acc, tier) => {
    const used = acc.reduce((s, x) => s + x.got, 0)
    const left = Math.max(0, savings - used)
    acc.push({ tier, got: Math.min(left, tier.cap) })
    return acc
  }, [])

  const W = 620
  const rowH = 34
  const m = { l: 225, r: 135, t: 10, b: 10 }
  const barW = W - m.l - m.r
  const H = m.t + tiers.length * rowH + m.b

  return (
    <Figure
      n="0.1"
      title="Order of operations: where the next saved dollar goes (illustrative capacities)."
      sources={['bogleheads-flowchart', 'khan-finance']}
      note="Strategy, not a rule. Actual capacities depend on your rent, debt, and employer plan."
      wide
    >
      <div className="controls">
        <Slider
          label="Amount you can save / pay toward debt this year"
          value={savings}
          min={0}
          max={100000}
          step={1000}
          onChange={setSavings}
          format={(v) => usd(v)}
        />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Priority tiers filled with ${usd(savings)} of annual savings.`}>
        {filled.map(({ tier, got }, i) => {
          const y = m.t + i * rowH
          const pctFill = tier.cap > 0 ? got / tier.cap : 0
          return (
            <g key={tier.name}>
              <text x={m.l - 10} y={y + 15} textAnchor="end" fontSize="11.5" fill={INK}>
                {tier.name}
              </text>
              <text x={m.l - 10} y={y + 27} textAnchor="end" fontSize="9.5" fontStyle="italic" fill="#4D5A4E">
                {tier.note}
              </text>
              <rect x={m.l} y={y + 5} width={barW} height={18} fill="#FFFDF7" stroke={INK} strokeWidth="1.1" />
              <rect x={m.l} y={y + 5} width={barW * pctFill} height={18} fill={tier.fill} stroke={got > 0 ? INK : 'none'} strokeWidth="0.9" style={{ transition: 'width .3s' }} />
              {i < tiers.length - 1 && (
                <line x1={m.l + 10} x2={m.l + 10} y1={y + 23} y2={y + rowH + 5} stroke={INK} strokeWidth="0.9" strokeDasharray="2 2" />
              )}
              <text x={m.l + barW + 8} y={y + 17} fontFamily="var(--mono)" fontSize="10.5" fill={INK}>
                {usd(got)} / {usd(tier.cap, { compact: true })}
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
        Starting your first full-time job comes with a sudden flood of forms: a W-4, a 401(k) portal, three health plans, maybe an RSU grant. Nobody hands you a map.
        This course is the map — thirteen short units in the order decisions actually hit you, followed by a simulator where you can plug in your own offer.
      </p>

      <h2>How to read this site</h2>
      <p>
        Personal finance mixes hard rules (IRS limits, tax brackets) with judgment calls (how much risk to take, whether to pay off a 5% loan early). We separate the two
        explicitly on every page:
      </p>
      <ul>
        <li>
          <Fact /> A verifiable rule, law, or math identity, linked to a primary source such as the IRS or a state tax agency.
        </li>
        <li>
          <Strategy>not advice</Strategy> A common approach or rule of thumb. Reasonable people disagree; your situation may be different.
        </li>
      </ul>

      <h2>The order of operations</h2>
      <p>
        <Strategy>prime directive</Strategy> Before worrying about which ETF to pick or whether a stock is overpriced, decide <em>which bucket</em> gets the next dollar.
        A widely used sequence — popularized by the r/personalfinance community and Bogleheads — prioritizes guaranteed returns and tax breaks first, then broad
        investing.
        <Cite id="bogleheads-flowchart" />
      </p>

      <PriorityFlow />

      <Block kind="strategy">
        Why does the employer match beat almost everything? A 50% or 100% match is an immediate, risk-free return before the market moves a cent. Skipping it is turning
        down part of your salary.
      </Block>

      <h2>Why starting at 22 matters more than picking winners</h2>
      <p>
        <Fact /> <Term def="Earning returns on your previous returns, so balances grow exponentially rather than linearly.">Compound growth</Term> is mostly a function of
        <em>time</em>. At a 7% real return, money doubles roughly every 10 years (the Rule of 72: 72 ÷ 7 ≈ 10.3). A dollar invested at 23 has four doublings before 63
        (×16); a dollar invested at 33 has three (×8).
        <Cite id="investor-gov-compound" />
      </p>
      <p>
        That means getting your paycheck automation right in year one — collecting the match, picking low-fee index funds, avoiding high-interest debt — usually matters
        far more than finding the next hot stock.
      </p>

      <Block kind="note">
        We cover the full post-grad stack: paychecks, budgets, debt, benefits, 401(k)/IRA, mega backdoor Roth, HSA, equity comp, investing, market psychology (including
        the Nvidia 2026 case study), taxable accounts, and a Google-in-California capstone. Housing, car-buying, and insurance shopping are left out of v1 so you can
        finish the core money engine first.
      </Block>

      <KeyPoints
        items={[
          'Facts are sourced; strategies are common approaches, not financial advice.',
          'Order of operations: starter cash → employer match → high-interest debt → full emergency fund → HSA / IRA / 401(k) → mega backdoor → taxable.',
          'Time in the market and tax-advantaged space do most of the heavy lifting in your 20s.',
        ]}
      />
    </>
  )
}

export const unit0: Unit = {
  id: 0,
  title: 'Money Mindset & Order of Operations',
  blurb: 'Where should the next dollar go? A priority list you can drag money through.',
  minutes: 8,
  accent: 'var(--pollen)',
  sources: ['bogleheads-flowchart', 'khan-finance', 'investor-gov-compound'],
  Lesson,
  quiz: [
    {
      type: 'order',
      prompt: 'Put these four steps in the standard order of operations (earliest first).',
      steps: [
        'Build a 1-month starter emergency fund',
        'Contribute enough to 401(k) for the full employer match',
        'Pay off 22% APR credit card debt',
        'Invest extra cash in a taxable brokerage',
      ],
      explain: 'Starter cushion prevents new debt, the match is an immediate 50–100% return, high-APR debt compounds against you, and taxable brokerage comes after tax-advantaged buckets.',
      source: 'bogleheads-flowchart',
    },
    {
      type: 'tf',
      prompt: 'Every "Strategy" block on this site is verified IRS law.',
      answer: false,
      explain: 'Fact tags mark verifiable rules and numbers. Strategy tags mark common approaches and opinions — not financial advice.',
    },
    {
      type: 'slider',
      prompt: 'Using the Rule of 72, roughly how many years does money take to double at a 7% annual return?',
      min: 2,
      max: 25,
      step: 1,
      answer: 10,
      tolerance: 1,
      unit: 'years',
      explain: '72 ÷ 7 ≈ 10.3 years. That is why starting a decade earlier adds an entire extra doubling.',
      source: 'investor-gov-compound',
    },
    {
      type: 'mcq',
      prompt: 'Why is collecting your 401(k) match placed ahead of investing in a taxable brokerage?',
      options: [
        'Taxable brokerages charge a 10% penalty on withdrawals',
        'An employer match is an immediate 50–100% return plus tax advantages',
        'You cannot open a brokerage account until age 25',
        '401(k) accounts never lose value',
      ],
      answer: 1,
      explain: 'Employer match money is part of your compensation — skipping it leaves free money on the table.',
      source: 'bogleheads-flowchart',
    },
  ],
}
