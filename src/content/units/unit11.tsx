import { useState } from 'react'
import { AxisBottom, Dimension, INK, scaleLinear, STROKE } from '../../components/figure/svg'
import { Cite, Fact, Figure, Strategy, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 11.1 — 61-day wash-sale window timeline. */
function WashSaleTimeline() {
  const [rebuyDay, setRebuyDay] = useState(14)
  const wash = Math.abs(rebuyDay) <= 30
  const W = 580
  const H = 165
  const m = { l: 36, r: 36, t: 36, b: 44 }
  const x = scaleLinear([-45, 45], [m.l, W - m.r])
  const yMid = 82

  return (
    <Figure
      n="11.1"
      title="The 61-day wash-sale window: slide your repurchase day relative to the day you sold at a loss (Day 0)."
      sources={['irs-wash-sale', 'bogleheads-tlh']}
      note="Applies across ALL your accounts (including your IRA and your spouse's accounts) for 'substantially identical' securities."
      wide
    >
      <div className="controls">
        <Slider
          label="Day you buy the same (or substantially identical) fund"
          value={rebuyDay}
          min={-45}
          max={45}
          step={1}
          onChange={setRebuyDay}
          format={(v) => (v === 0 ? 'Day 0 (same day)' : v > 0 ? `+${v} days after sale` : `${v} days before sale`)}
        />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Repurchasing on day ${rebuyDay} is ${wash ? 'a wash sale (loss disallowed)' : 'outside the 61-day window (loss allowed)'}.`}>
        <rect x={x(-30)} y={yMid - 22} width={x(30) - x(-30)} height={44} fill="var(--rose-soft)" stroke="var(--terracotta)" strokeWidth="1.2" strokeDasharray="4 3" />
        <Dimension x1={x(-30)} y1={yMid - 32} x2={x(30)} y2={yMid - 32} label="61-day wash-sale window (−30 to +30)" />
        <line x1={x(0)} x2={x(0)} y1={yMid - 24} y2={yMid + 26} stroke={INK} strokeWidth={STROKE + 0.4} />
        <text x={x(0)} y={yMid + 38} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill={INK}>
          SELL AT LOSS (0)
        </text>
        <circle cx={x(rebuyDay)} cy={yMid} r="6.5" fill={wash ? 'var(--terracotta)' : 'var(--sage)'} stroke={INK} strokeWidth="1.4" />
        <text x={x(rebuyDay)} y={yMid - 11} textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill={INK}>
          {rebuyDay > 0 ? `+${rebuyDay}d` : `${rebuyDay}d`}
        </text>
        <AxisBottom ticks={[-45, -30, -15, 0, 15, 30, 45]} scale={x} at={H - m.b + 12} extent={[m.l, W - m.r]} format={(v) => (v > 0 ? `+${v}` : `${v}`)} label="days relative to loss sale" />
      </svg>

      <div className="readout">
        <span>
          Status: <b style={{ color: wash ? 'var(--terracotta-ink)' : 'var(--moss)' }}>{wash ? 'Wash sale — loss disallowed now' : 'Clean — loss is deductible'}</b>
        </span>
        <span className="small muted">
          {wash ? 'Swap into a similar-but-not-identical index (e.g., S&P 500 → Total U.S. Stock) to stay invested without triggering a wash sale.' : 'Outside the ±30-day window.'}
        </span>
      </div>
    </Figure>
  )
}

/** Fig 11.2 — Short-term vs long-term capital gains tax on a $20,000 gain. */
function CapGainsCompare() {
  const [days, setDays] = useState(320)
  const [gain, setGain] = useState(20000)
  const longTerm = days > 365
  const fedRate = longTerm ? 0.15 : 0.24
  const caRate = 0.093
  const fedTax = gain * fedRate
  const caTax = gain * caRate
  return (
    <Figure n="11.2" title="Tax on a realized stock gain in California (~$180k single earner): holding ≤ 1 year vs. > 1 year." sources={['irs-cap-gains', 'ftb-rates']}>
      <div className="controls">
        <Slider label="Days held before selling" value={days} min={30} max={730} step={5} onChange={setDays} format={(v) => `${v} days (${v > 365 ? 'long-term' : 'short-term'})`} />
        <Slider label="Capital gain" value={gain} min={2000} max={100000} step={2000} onChange={setGain} format={(v) => usd(v)} />
      </div>
      <div className="readout">
        <span>
          Federal ({pct(fedRate, 0)}): <b>{usd(fedTax)}</b>
        </span>
        <span>
          California ({pct(caRate)}): <b>{usd(caTax)}</b>
        </span>
        <span>
          Total tax: <b>{usd(fedTax + caTax)}</b>
        </span>
        <span className="small muted">{longTerm ? 'Long-term federal rate saves 9 percentage points!' : `Wait ${366 - days} more days to save ${usd(gain * 0.09)} in federal tax.`}</span>
      </div>
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <p>
        Once you've filled your 401(k), HSA, and IRA — or when you're saving for a goal before age 59½ (like a house down payment or a sabbatical) — your overflow goes
        into a plain <strong>taxable brokerage account</strong>. No contribution limit, no age penalty, and a few simple tax rules to know.
      </p>

      <h2>Short-term vs. long-term capital gains</h2>
      <p>
        <Fact /> You only owe capital gains tax when you <em>sell</em> for a profit (unrealized gains are not taxed). Hold a share for{' '}
        <strong>1 year or less</strong> and the gain is <strong>short-term</strong>, taxed at your ordinary income rate. Hold for <strong>more than 1 year</strong> (366+
        days) and federal tax drops to the <strong>long-term capital gains</strong> brackets: <strong>0%, 15%, or 20%</strong> (plus the 3.8% Net Investment Income Tax
        above $200k single / $250k married).
        <Cite id="irs-cap-gains" />
      </p>
      <p>
        <Fact /> <strong>California exception:</strong> California does <em>not</em> have a lower long-term capital gains rate — it taxes all capital gains as ordinary
        income (up to 13.3%).
        <Cite id="ftb-rates" />
      </p>

      <CapGainsCompare />

      <h2>Dividends and cost-basis lots</h2>
      <ul>
        <li>
          <Fact /> <strong>Qualified dividends</strong> from U.S. and most broad international stock ETFs are taxed at the lower federal long-term rates; bond interest and
          money-market dividends are taxed as ordinary income.
        </li>
        <li>
          <Fact /> When selling partial shares, set your brokerage to <strong>Specific Identification (SpecID)</strong> so you can pick which tax lot to sell (e.g., sell
          losses or highest-cost-basis long-term shares first).
        </li>
      </ul>

      <h2>Tax-loss harvesting &amp; the wash-sale rule</h2>
      <p>
        <Strategy>TLH</Strategy> When a fund in your taxable account drops below what you paid, you can sell it to lock in a capital loss, immediately buy a{' '}
        <em>similar-but-not-identical</em> fund (for example, S&amp;P 500 ETF → Total U.S. Stock ETF) so you stay invested, and use the loss to offset capital gains —
        plus up to <strong>$3,000/year</strong> of ordinary income (unused losses carry forward forever).
        <Cite id="bogleheads-tlh" />
      </p>
      <p>
        <Fact /> Under the <Term def="IRS rule disallowing a capital loss deduction if you buy the same or a substantially identical security within 30 days before or after the sale.">wash-sale rule</Term>,
        buying the same or a "substantially identical" security within <strong>30 days before or after</strong> the sale (a 61-day window) disallows the loss right now
        and adds it to the new shares' cost basis.
        <Cite id="irs-wash-sale" /> Watch out for automatic dividend reinvestment (DRIP) and IRA purchases — they can trigger wash sales too.
      </p>

      <WashSaleTimeline />

      <KeyPoints
        items={[
          'Hold investments > 1 year (366+ days) to unlock lower federal long-term capital gains rates (0% / 15% / 20%).',
          'California taxes both short-term and long-term capital gains as ordinary income.',
          'Tax-loss harvesting offsets capital gains plus up to $3,000/yr of ordinary income, with unlimited carryforward.',
          'Avoid buying a substantially identical fund within ±30 days (61-day window) across all accounts to prevent a wash sale.',
        ]}
      />
    </>
  )
}

export const unit11: Unit = {
  id: 11,
  title: 'Taxable Brokerage',
  blurb: 'Capital gains, tax-loss harvesting, and the wash-sale rule.',
  minutes: 9,
  accent: 'var(--clay)',
  sources: ['irs-cap-gains', 'ftb-rates', 'irs-wash-sale', 'bogleheads-tlh'],
  Lesson,
  quiz: [
    {
      type: 'mcq',
      prompt: 'How long must you hold a stock before selling to qualify for federal long-term capital gains rates?',
      options: ['At least 6 months', 'Exactly 365 days', 'More than 1 year (at least 1 year + 1 day)', '5 years'],
      answer: 2,
      explain: 'Long-term treatment requires holding the asset for MORE than one year.',
      source: 'irs-cap-gains',
    },
    {
      type: 'tf',
      prompt: 'California gives long-term capital gains a lower tax rate than ordinary wages.',
      answer: false,
      explain: 'California taxes all capital gains — short-term and long-term — as ordinary income.',
      source: 'ftb-rates',
    },
    {
      type: 'slider',
      prompt: 'If your capital losses exceed your capital gains, how much net loss can you deduct against ordinary W-2 income each year?',
      min: 0,
      max: 10000,
      step: 500,
      answer: 3000,
      tolerance: 0,
      unit: 'usd',
      explain: 'You can deduct up to $3,000 per year ($1,500 if married filing separately) against ordinary income, and carry the rest forward indefinitely.',
      source: 'irs-cap-gains',
    },
    {
      type: 'tf',
      prompt: 'Buying the same ETF in your Roth IRA 10 days after selling it at a loss in your taxable brokerage can trigger a wash sale.',
      answer: true,
      explain: 'The IRS wash-sale rule looks across all your accounts (including IRAs) within ±30 days of the loss sale.',
      source: 'irs-wash-sale',
    },
  ],
}
