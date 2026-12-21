import { useRef, useState } from 'react'
import { AxisBottom, AxisLeft, Callout, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { COMPANIES, COMPANY_BY_ID } from '../../data/companies'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import { usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 4.1 — Match function graph: x = your contribution, y = employer match. */
function MatchGraph() {
  const l = LIMITS[DEFAULT_YEAR]
  const [companyId, setCompanyId] = useState('google')
  const [contrib, setContrib] = useState(15000)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const dragging = useRef(false)
  const basePay = 160000
  const company = COMPANY_BY_ID[companyId] ?? COMPANY_BY_ID.google

  const evalMatch = (c: number) => company.match({ year: DEFAULT_YEAR, deferral: c, basePay, tenureYears: 1, age: 24 })
  const pts: [number, number][] = []
  for (let c = 0; c <= l.employee401k; c += 500) pts.push([c, evalMatch(c)])
  const curMatch = evalMatch(contrib)
  const maxMatch = evalMatch(l.employee401k)

  const W = 580
  const H = 255
  const m = { l: 64, r: 24, t: 22, b: 44 }
  const x = scaleLinear([0, l.employee401k], [m.l, W - m.r])
  const maxY = niceMax(Math.max(14000, maxMatch))
  const y = scaleLinear([0, maxY], [H - m.b, m.t])

  const updateFromClientX = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const px = ((clientX - rect.left) / rect.width) * W
    const val = Math.round((((px - m.l) / (W - m.l - m.r)) * l.employee401k) / 500) * 500
    setContrib(Math.max(0, Math.min(l.employee401k, val)))
  }

  return (
    <Figure
      n="4.1"
      title={`Employer 401(k) match curve (${DEFAULT_YEAR}, assuming ${usd(basePay)} base, year 1) — drag the dot.`}
      sources={['levels-google', 'coldstream-google', 'skloff-google']}
      note="Benefits are as publicly reported and may change — verify in your benefits portal."
      wide
    >
      <div className="controls">
        <div className="control">
          <label>
            <span>Company preset</span>
          </label>
          <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} aria-label="Company preset">
            {COMPANIES.filter((c) => c.id !== 'nvidia').map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <Slider label="Your 401(k) contribution" value={contrib} min={0} max={l.employee401k} step={500} onChange={setContrib} format={(v) => usd(v)} />
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ cursor: 'ew-resize', touchAction: 'none' }}
        onPointerDown={(e) => {
          dragging.current = true
          ;(e.target as Element).setPointerCapture(e.pointerId)
          updateFromClientX(e.clientX)
        }}
        onPointerMove={(e) => dragging.current && updateFromClientX(e.clientX)}
        onPointerUp={() => {
          dragging.current = false
        }}
        role="img"
        aria-label={`${company.short}: contributing ${usd(contrib)} earns ${usd(curMatch)} in match (max ${usd(maxMatch)}).`}
      >
        <AxisLeft ticks={niceTicks(0, maxY, 4)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label="employer match" />
        {/* Area under match curve up to current contrib */}
        <path
          d={`M${x(0)},${y(0)} ${pts
            .filter(([c]) => c <= contrib)
            .map(([c, mv]) => `L${x(c)},${y(mv)}`)
            .join(' ')} L${x(contrib)},${y(curMatch)} L${x(contrib)},${y(0)} Z`}
          fill="url(#hatch-employer)"
          fillOpacity="0.65"
        />
        <polyline points={pts.map(([c, mv]) => `${x(c)},${y(mv)}`).join(' ')} fill="none" stroke={INK} strokeWidth={STROKE + 0.5} />
        <line x1={x(contrib)} x2={x(contrib)} y1={y(0)} y2={y(curMatch)} stroke={INK} strokeDasharray="3 3" strokeWidth="1" />
        <circle cx={x(contrib)} cy={y(curMatch)} r="5" fill="var(--pollen)" stroke={INK} strokeWidth="1.4" />
        {companyId === 'google' && (
          <Callout x={x(3000)} y={y(3000)} dx={22} dy={-24}>
            100% of first $3k
          </Callout>
        )}
        <Callout x={x(contrib)} y={y(curMatch)} dx={contrib > 16000 ? -24 : 20} dy={-14} anchor={contrib > 16000 ? 'end' : 'start'}>
          {usd(curMatch)} match
        </Callout>
        <AxisBottom ticks={niceTicks(0, l.employee401k, 5)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => usd(v, { compact: true })} label="your annual 401(k) contribution" />
      </svg>

      <div className="readout">
        <span>
          Your match: <b>{usd(curMatch)}</b>
        </span>
        <span>
          Max available: <b>{usd(maxMatch)}</b>
        </span>
        <span>
          Left on the table: <b>{usd(Math.max(0, maxMatch - curMatch))}</b>
        </span>
      </div>
      <p className="small muted" style={{ marginTop: '0.4rem' }}>
        {company.short} formula: {company.matchFormula} · Vesting: {company.vesting}.
      </p>
    </Figure>
  )
}

/** Fig 4.2 — Vesting schedules compared. */
function VestingTimeline() {
  const W = 580
  const H = 200
  const m = { l: 58, r: 24, t: 18, b: 42 }
  const x = scaleLinear([0, 4], [m.l, W - m.r])
  const y = scaleLinear([0, 100], [H - m.b, m.t])
  // Immediate: 100% from day 0
  const imm = `${x(0)},${y(100)} ${x(4)},${y(100)}`
  // 4-yr graded: 25% per year
  const graded = [0, 1, 2, 3, 4].flatMap((yr, i) => (i === 0 ? [`${x(0)},${y(0)}`] : [`${x(yr)},${y((yr - 1) * 25)}`, `${x(yr)},${y(yr * 25)}`])).join(' ')
  // Amazon 3-yr cliff: 0% until year 3, then 100%
  const cliff = `${x(0)},${y(0)} ${x(3)},${y(0)} ${x(3)},${y(100)} ${x(4)},${y(100)}`
  return (
    <Figure n="4.2" title="Employer-match vesting schedules: how much of the match you keep if you leave." sources={['levels-google', 'levels-amazon']} wide>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Immediate vesting is 100% from year 0; 4-year graded steps 25% per year; 3-year cliff jumps from 0% to 100% at year 3.">
        <AxisLeft ticks={[0, 25, 50, 75, 100]} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => `${v}%`} grid={W - m.l - m.r} label="vested %" />
        <polyline points={imm} fill="none" stroke="var(--moss)" strokeWidth="2.4" />
        <polyline points={graded} fill="none" stroke="var(--sky)" strokeWidth="2.2" strokeDasharray="6 3" />
        <polyline points={cliff} fill="none" stroke="var(--terracotta)" strokeWidth="2.2" />
        <Callout x={x(3)} y={y(0)} dx={-18} dy={-22} anchor="end">
          3-yr cliff (leave at 2.9 yrs → 0%)
        </Callout>
        <AxisBottom ticks={[0, 1, 2, 3, 4]} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => `yr ${v}`} label="years at company" />
      </svg>
      <Legend
        items={[
          { label: 'Immediate (Google, Meta, Microsoft, Apple, Netflix)', fill: 'var(--moss)' },
          { label: '4-year graded (common at startups)', fill: 'var(--sky)' },
          { label: '3-year cliff (Amazon)', fill: 'var(--terracotta)' },
        ]}
      />
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <p>
        Your first 30 days at a new job are a one-time window: you pick your health plan, set your 401(k) percentage, name beneficiaries, and decide on perks like an
        ESPP. Miss the window and some choices lock until the next open enrollment in November.
      </p>

      <h2>1. Decode your 401(k) match</h2>
      <p>
        <Fact /> Companies match your 401(k) contributions in wildly different ways. Google's formula is unusually generous: the greater of 100% of your first $3,000 or
        50% of everything you contribute up to the IRS limit (max $12,750 in 2027), vested immediately.
        <Cite id="levels-google" />
        <Cite id="skloff-google" /> Other companies cap the match at 4%–6% of base salary.
      </p>

      <MatchGraph />

      <Block kind="warn">
        <strong>Check auto-enrollment!</strong> Google auto-enrolls new hires at 10% pre-tax into a Vanguard Target Retirement fund.
        <Cite id="coldstream-google" /> At a $155k salary, 10% is $15,500 — which leaves $5,000 of Google's match unclaimed unless you raise the percentage.
      </Block>

      <h2>2. Vesting: when the match is actually yours</h2>
      <p>
        <Fact /> Your own contributions are <em>always</em> 100% yours. <Term def="The schedule on which employer contributions become permanently yours.">Vesting</Term>{' '}
        applies to the employer's match. At Google, Meta, Microsoft, Apple, and Netflix the match vests immediately; at Amazon it uses a 3-year cliff — leave after 2
        years and 11 months and the match disappears.
        <Cite id="levels-amazon" />
      </p>

      <VestingTimeline />

      <h2>3. The rest of your Day-1 checklist</h2>
      <ul>
        <li>
          <strong>Health plan (HDHP + HSA vs. PPO):</strong> If you're healthy and rarely visit doctors, a high-deductible plan (like Google's Anthem gHIP) unlocks the
          HSA and often comes with $1,000–$2,000 of free employer seed money (Unit 7).
          <Cite id="coldstream-google" />
        </li>
        <li>
          <strong>FSA vs. HSA:</strong> A regular Health FSA is use-it-or-lose-it each year and cannot be paired with an HSA (only a Limited-Purpose FSA for dental/vision
          can).
        </li>
        <li>
          <strong>Disability & life insurance:</strong> Check whether your employer provides free basic life insurance (e.g., 3× base at Google) and long-term disability
          (paying the small LTD premium with after-tax dollars makes any future payout tax-free).
          <Cite id="coldstream-google" />
        </li>
        <li>
          <strong>Beneficiaries:</strong> Takes 2 minutes in your 401(k) and life-insurance portals; overrides a will.
        </li>
        <li>
          <strong>W-4 & ESPP:</strong> Verify your W-4 withholding, and if your employer offers an Employee Stock Purchase Plan at a 10–15% discount, read the rules before
          skipping it (Unit 8).
        </li>
      </ul>

      <Block kind="note">
        All company benefits mentioned on this site are as publicly reported and may change without notice. Always confirm inside your own benefits portal.
      </Block>

      <KeyPoints
        items={[
          'Never assume auto-enrollment collects your full 401(k) match — check the formula on day 1.',
          'Your own contributions are always 100% yours; vesting governs the employer match.',
          'Pick your health plan within the 30-day new-hire window (HDHP unlocks the HSA).',
          'Set beneficiaries in every retirement and insurance portal right away.',
        ]}
      />
    </>
  )
}

export const unit4: Unit = {
  id: 4,
  title: 'Benefits Day 1',
  blurb: 'Your first-week checklist: match formulas, vesting, and the forms that matter.',
  minutes: 10,
  accent: 'var(--eucalyptus)',
  sources: ['levels-google', 'coldstream-google', 'skloff-google', 'levels-amazon', 'google-careers-benefits'],
  Lesson,
  quiz: [
    {
      type: 'slider',
      prompt: 'Under Google’s reported match formula (max of 100% of first $3k or 50% of deferrals), what is the match if you contribute $25,500 in 2027?',
      min: 0,
      max: 20000,
      step: 250,
      answer: 12750,
      tolerance: 250,
      unit: 'usd',
      explain: '50% of $25,500 is $12,750, which exceeds the $3,000 floor.',
      source: 'levels-google',
    },
    {
      type: 'mcq',
      prompt: 'If you contribute $4,000 under Google’s formula (max of 100% of first $3k or 50% of deferrals), how much does Google match?',
      options: ['$2,000', '$3,000', '$4,000', '$1,500'],
      answer: 1,
      explain: '50% of $4,000 is $2,000, but the floor of 100% on the first $3,000 gives you $3,000.',
      source: 'skloff-google',
    },
    {
      type: 'tf',
      prompt: 'If you leave a company before your 401(k) match vests, you also lose the money you contributed from your own paycheck.',
      answer: false,
      explain: 'Your own 401(k) deferrals are always 100% vested immediately. Vesting applies only to employer contributions.',
    },
    {
      type: 'mcq',
      prompt: 'You leave Amazon after 2 years and 10 months. Under its reported 3-year cliff vesting, how much of Amazon’s 401(k) match do you keep?',
      options: ['100%', '66%', '50%', '0%'],
      answer: 3,
      explain: 'A 3-year cliff means 0% vests until the 3-year mark, when 100% vests all at once.',
      source: 'levels-amazon',
    },
  ],
}
