import { useState } from 'react'
import { AxisBottom, AxisLeft, Callout, Dimension, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Strategy, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 9.1 — Compound growth: contributions vs. investment growth. */
function CompoundGrowth() {
  const [monthly, setMonthly] = useState(1500)
  const [years, setYears] = useState(35)
  const [ret, setRet] = useState(0.07)

  const pts: { y: number; contrib: number; total: number }[] = [{ y: 0, contrib: 0, total: 0 }]
  for (let yr = 1; yr <= years; yr++) {
    const prev = pts[yr - 1]
    pts.push({ y: yr, contrib: prev.contrib + monthly * 12, total: prev.total * (1 + ret) + monthly * 12 })
  }
  const last = pts[years]
  const crossover = pts.find((p) => p.y > 0 && p.total - p.contrib >= p.contrib)
  const max = niceMax(last.total)
  const W = 580
  const H = 255
  const m = { l: 72, r: 24, t: 18, b: 44 }
  const x = scaleLinear([0, years], [m.l, W - m.r])
  const y = scaleLinear([0, max], [H - m.b, m.t])

  const growthPoly = `M${pts.map((p) => `${x(p.y)},${y(p.total)}`).join('L')} L${pts
    .slice()
    .reverse()
    .map((p) => `${x(p.y)},${y(p.contrib)}`)
    .join('L')} Z`
  const contribPoly = `M${x(0)},${y(0)} ${pts.map((p) => `L${x(p.y)},${y(p.contrib)}`).join(' ')} L${x(years)},${y(0)} Z`

  return (
    <Figure n="9.1" title="Contributions vs. compound growth over time." sources={['investor-gov-compound']} note="Constant monthly contribution, annual compounding. Not a guarantee." wide>
      <div className="controls">
        <Slider label="Monthly contribution" value={monthly} min={200} max={5000} step={100} onChange={setMonthly} format={(v) => usd(v)} />
        <Slider label="Years" value={years} min={5} max={45} onChange={setYears} format={(v) => `${v} yrs`} />
        <Slider label="Annual return" value={ret} min={0.02} max={0.1} step={0.005} onChange={setRet} format={(v) => pct(v)} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`After ${years} years: ${usd(last.contrib)} contributed, ${usd(last.total - last.contrib)} growth, ${usd(last.total)} total.`}>
        <AxisLeft ticks={niceTicks(0, max, 4)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label="balance" />
        <path d={contribPoly} fill="var(--sky)" stroke={INK} strokeWidth="1" />
        <path d={growthPoly} fill="url(#dots-growth)" stroke={INK} strokeWidth="1" />
        <polyline points={pts.map((p) => `${x(p.y)},${y(p.total)}`).join(' ')} fill="none" stroke={INK} strokeWidth={STROKE + 0.4} />
        {crossover && (
          <Callout x={x(crossover.y)} y={y(crossover.total)} dx={-14} dy={-22} anchor="end">
            yr {crossover.y}: growth &gt; contributions
          </Callout>
        )}
        <AxisBottom ticks={niceTicks(0, years, 6)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => `${v}`} label="years" />
      </svg>
      <div className="readout">
        <span>
          You put in: <b>{usd(last.contrib)}</b>
        </span>
        <span>
          Growth: <b>{usd(last.total - last.contrib)}</b>
        </span>
        <span>
          Total: <b>{usd(last.total)}</b>
        </span>
      </div>
      <Legend items={[{ label: 'Your contributions', fill: 'var(--sky)' }, { label: 'Compound growth', fill: 'url(#dots-growth)' }]} />
    </Figure>
  )
}

/** Fig 9.2 — How expense ratios silently eat returns over 40 years. */
function FeeDrag() {
  const years = 40
  const yearly = 20000
  const gross = 0.07
  const series = [
    { label: '0.03% index ETF', fee: 0.0003, color: 'var(--moss)', dash: '' },
    { label: '0.50% typical fund', fee: 0.005, color: 'var(--pollen)', dash: '6 3' },
    { label: '1.00% advisor / active fund', fee: 0.01, color: 'var(--terracotta)', dash: '2 3' },
  ].map((s) => {
    const pts: { y: number; v: number }[] = [{ y: 0, v: 0 }]
    for (let yr = 1; yr <= years; yr++) pts.push({ y: yr, v: pts[yr - 1].v * (1 + gross - s.fee) + yearly })
    return { ...s, pts, end: pts[years].v }
  })
  const max = niceMax(series[0].end)
  const W = 580
  const H = 230
  const m = { l: 72, r: 96, t: 18, b: 44 }
  const x = scaleLinear([0, years], [m.l, W - m.r])
  const y = scaleLinear([0, max], [H - m.b, m.t])
  const gap = series[0].end - series[2].end

  return (
    <Figure n="9.2" title="Same $20,000/yr at 7% gross return over 40 years — only the annual fee changes." sources={['spiva', 'investor-gov-etf']} wide>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`0.03% fee ends at ${usd(series[0].end)}; 1% fee ends at ${usd(series[2].end)}, a ${usd(gap)} gap.`}>
        <AxisLeft ticks={niceTicks(0, max, 4)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label="balance" />
        {series.map((s) => (
          <polyline key={s.label} points={s.pts.map((p) => `${x(p.y)},${y(p.v)}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2.2" strokeDasharray={s.dash || undefined} />
        ))}
        <Dimension x1={x(years) + 12} y1={y(series[0].end)} x2={x(years) + 12} y2={y(series[2].end)} label={`−${usd(gap, { compact: true })}`} vertical />
        <AxisBottom ticks={[0, 10, 20, 30, 40]} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => `yr ${v}`} label="years" />
      </svg>
      <Legend items={series.map((s) => ({ label: `${s.label} (${usd(s.end, { compact: true })})`, fill: s.color }))} />
    </Figure>
  )
}

/** Fig 9.3 — Adjustable 3-fund portfolio (flat SVG donut). */
function ThreeFund() {
  const [us, setUs] = useState(65)
  const [intl, setIntl] = useState(25)
  const clampedIntl = Math.min(intl, 100 - us)
  const bonds = Math.max(0, 100 - us - clampedIntl)
  const slices = [
    { label: 'U.S. total stock (e.g. VTI / FSKAX)', pct: us, fill: 'var(--sage)' },
    { label: 'International stock (e.g. VXUS / FTIHX)', pct: clampedIntl, fill: 'var(--sky)' },
    { label: 'Total bond market (e.g. BND / FXNAX)', pct: bonds, fill: 'var(--pollen)' },
  ]
  const R = 74
  const rIn = 40
  const cx = 100
  const cy = 95
  const arcs = slices.reduce<{ s: (typeof slices)[number]; a0: number; a1: number }[]>((acc, s) => {
    const start = acc.length ? acc[acc.length - 1].a1 : -Math.PI / 2
    acc.push({ s, a0: start, a1: start + (s.pct / 100) * Math.PI * 2 })
    return acc
  }, [])
  const arcPath = (a0: number, a1: number) => {
    if (a1 - a0 <= 0.001) return ''
    const eps = a1 - a0 >= Math.PI * 2 - 0.001 ? 0.001 : 0
    const end = a1 - eps
    const large = end - a0 > Math.PI ? 1 : 0
    const p = (rad: number, a: number) => `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`
    return `M${p(R, a0)} A${R},${R} 0 ${large} 1 ${p(R, end)} L${p(rIn, end)} A${rIn},${rIn} 0 ${large} 0 ${p(rIn, a0)} Z`
  }
  return (
    <Figure n="9.3" title="The three-fund portfolio — adjust your mix." sources={['bogleheads-3fund', 'investor-gov-diversify']} note="Ticker symbols are illustrative examples of broad index funds, not recommendations.">
      <div className="controls">
        <Slider label="U.S. total stock" value={us} min={0} max={100} step={5} onChange={setUs} format={(v) => `${v}%`} />
        <Slider label="International stock" value={clampedIntl} min={0} max={100 - us} step={5} onChange={setIntl} format={(v) => `${v}%`} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.5rem' }}>
        <svg viewBox="0 0 200 190" width="190" role="img" aria-label={`${us}% US stocks, ${clampedIntl}% international stocks, ${bonds}% bonds.`}>
          {arcs.map(({ s, a0, a1 }) =>
            s.pct > 0 ? <path key={s.label} d={arcPath(a0, a1)} fill={s.fill} stroke={INK} strokeWidth={STROKE} /> : null,
          )}
          <text x={cx} y={cy - 2} textAnchor="middle" fontFamily="var(--mono)" fontSize="14" fill={INK}>
            {us + clampedIntl}/{bonds}
          </text>
          <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fontStyle="italic" fill="#4D5A4E">
            stocks / bonds
          </text>
        </svg>
        <div style={{ flex: '1 1 14rem' }}>
          <Legend items={slices.map((s) => ({ label: `${s.label} — ${s.pct}%`, fill: s.fill }))} />
          <p className="small muted" style={{ marginTop: '0.6rem' }}>
            Want zero maintenance? A single low-fee <strong>Target-Date Index Fund</strong> (like Google's default Vanguard Target Retirement fund) holds all three and
            rebalances automatically.
          </p>
        </div>
      </div>
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <p>
        Opening a Roth IRA or converting $36,750 via the mega backdoor is only half the job — if you don't pick investments, the cash sits in a settlement money-market
        fund earning pennies. This unit answers: <em>what do you actually buy once the money lands?</em>
      </p>

      <h2>Index funds vs. stock picking</h2>
      <p>
        <Fact /> An <Term def="A basket of hundreds or thousands of stocks or bonds that tracks a market index (like the S&P 500 or Total U.S. Stock Market) at a tiny fee.">index fund</Term>{' '}
        buys the whole market instead of guessing winners. Across 15-year periods, S&amp;P's SPIVA Scorecard consistently finds that <strong>over 85% of actively managed U.S. stock funds underperform</strong> their benchmark index after fees.
        <Cite id="spiva" />
      </p>
      <p>
        <Fact /> An <Term def="Exchange-Traded Fund — an index fund that trades on a stock exchange during the day, usually with no minimum investment beyond one share (or fractional share).">ETF</Term>{' '}
        and an index mutual fund can hold the <em>exact same stocks</em> (e.g., VTI vs. VTSAX). ETFs are slightly more tax-efficient in a taxable brokerage; mutual funds
        are common inside 401(k)s.
        <Cite id="investor-gov-etf" />
      </p>

      <CompoundGrowth />

      <h2>Fees compound too — against you</h2>
      <p>
        <Fact /> A fund's <Term def="The annual percentage fee deducted automatically from a fund's assets.">expense ratio</Term> looks tiny: 0.03% ($3 per $10,000) vs.
        1.00% ($100 per $10,000). Over a 40-year career, that 1% fee can quietly eat hundreds of thousands of dollars.
      </p>

      <FeeDrag />

      <h2>The Three-Fund Portfolio (and what to buy after converting)</h2>
      <p>
        <Strategy>Bogleheads</Strategy> You can own almost every publicly traded stock and bond on Earth with three low-cost index funds: U.S. total stock, international
        total stock, and total bond market.
        <Cite id="bogleheads-3fund" />
      </p>

      <ThreeFund />

      <h3>Where does money go after a Mega Backdoor or Backdoor Roth?</h3>
      <p>
        <Strategy>asset location</Strategy> After your conversion lands in your Roth 401(k) or Roth IRA, invest it right away in the same broad index funds (don't leave
        it in cash!). Because Roth accounts grow <em>tax-free forever</em>, many investors put their highest-expected-growth assets (100% broad stock index funds) in
        Roth and hold bonds in pre-tax 401(k)s.
        <Cite id="bogleheads-placement" /> At Google, your 401(k) offers low-cost Vanguard institutional index funds (plus a Schwab PCRA brokerage window if you want extra
        options).
        <Cite id="coldstream-google" />
      </p>

      <Block kind="strategy">
        <strong>Lump sum vs. dollar-cost averaging:</strong> Historically, investing cash as soon as you have it beats spreading it out roughly two-thirds of the time
        because markets tend to rise. Investing every paycheck automatically is natural dollar-cost averaging — set it once and rebalance once a year.
      </Block>

      <KeyPoints
        items={[
          'After converting mega backdoor or backdoor Roth money, actually invest it — do not leave it in cash.',
          'Low-cost broad index funds (expense ratio ~0.03%–0.10%) beat >85% of active funds over 15+ years.',
          'A single Target-Date Index Fund or a Three-Fund Portfolio (US + Intl + Bonds) covers the whole market.',
          'Put highest-growth stock index funds in Roth accounts where growth is never taxed.',
        ]}
      />
    </>
  )
}

export const unit9: Unit = {
  id: 9,
  title: 'Investing 101',
  blurb: 'Index funds, ETFs, fees, the three-fund portfolio, and where converted money goes.',
  minutes: 12,
  accent: 'var(--sage)',
  sources: ['investor-gov-compound', 'spiva', 'investor-gov-etf', 'bogleheads-3fund', 'investor-gov-diversify', 'bogleheads-placement', 'coldstream-google'],
  Lesson,
  quiz: [
    {
      type: 'mcq',
      prompt: 'You just finished a $7,500 Backdoor Roth IRA conversion and the money is sitting in the settlement fund. What is the next step?',
      options: [
        'Leave it in cash for 5 years to avoid penalties',
        'Invest it in a broad low-cost index fund or target-date fund',
        'Withdraw it before December 31',
        'Transfer it back to your checking account',
      ],
      answer: 1,
      explain: 'A Roth IRA is just a container — money left in the settlement fund stays in cash instead of compounding tax-free.',
      source: 'bogleheads-3fund',
    },
    {
      type: 'mcq',
      prompt: 'Which three building blocks make up the classic Three-Fund Portfolio?',
      options: [
        'Tech stocks, crypto, and gold',
        'U.S. total stock index, international total stock index, and total bond market index',
        'Three different S&P 500 ETFs',
        'Employer RSUs, checking, and a CD',
      ],
      answer: 1,
      explain: 'Those three low-fee index funds give global equity diversification plus bond stability.',
      source: 'bogleheads-3fund',
    },
    {
      type: 'tf',
      prompt: 'According to S&P’s SPIVA scorecards, most actively managed U.S. stock funds beat their index benchmark over 15-year periods.',
      answer: false,
      explain: 'Over 85% of actively managed U.S. equity funds underperform their benchmark over 15 years, largely due to fees.',
      source: 'spiva',
    },
    {
      type: 'bucket',
      prompt: 'Sort each investment into the account where tax-efficient asset location usually prefers it.',
      buckets: [
        { id: 'roth', label: 'Roth (tax-free growth)', fill: 'var(--c-roth)' },
        { id: 'pre', label: 'Pre-tax 401(k)', fill: 'var(--c-pretax)' },
        { id: 'tax', label: 'Taxable brokerage', fill: 'var(--clay)' },
      ],
      items: [
        { label: 'Highest-growth broad stock ETF', bucket: 'roth' },
        { label: 'Bond fund paying ordinary-income interest', bucket: 'pre' },
        { label: 'Low-turnover total stock ETF (long-term)', bucket: 'tax' },
      ],
      explain: 'Roth shelters highest expected growth; pre-tax shelters ordinary-income bond interest; broad stock ETFs are tax-efficient in taxable.',
      source: 'bogleheads-placement',
    },
  ],
}
