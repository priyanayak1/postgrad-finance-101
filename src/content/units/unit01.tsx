import { useRef, useState } from 'react'
import { AxisBottom, AxisLeft, Callout, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Term } from '../../components/lesson/blocks'
import { Waterfall } from '../../components/sim/Waterfall'
import { KeyPoints, Segmented, Slider, YearToggle } from '../../components/widgets/controls'
import { COMPANY_BY_ID } from '../../data/companies'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import type { TaxYear } from '../../data/limits'
import { FEDERAL } from '../../data/tax/federal'
import type { Filing } from '../../data/tax/federal'
import { CALIFORNIA } from '../../data/tax/california'
import { simulate } from '../../engine/simulate'
import { bracketTax, marginalRate } from '../../engine/tax'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 1.1 — Federal tax bracket step chart with draggable income marker. */
function BracketStep() {
  const [year, setYear] = useState<TaxYear>(DEFAULT_YEAR)
  const [filing, setFiling] = useState<Filing>('single')
  const [income, setIncome] = useState(160000)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const dragging = useRef(false)

  const l = LIMITS[year]
  const std = filing === 'single' ? l.stdSingle : l.stdMarried
  const taxable = Math.max(0, income - std)
  const brackets = FEDERAL[year][filing]
  const tax = bracketTax(taxable, brackets)
  const marg = marginalRate(taxable, brackets)
  const eff = income > 0 ? tax / income : 0

  const maxX = 400000
  const W = 600
  const H = 260
  const m = { l: 58, r: 24, t: 24, b: 44 }
  const x = scaleLinear([0, maxX], [m.l, W - m.r])
  const y = scaleLinear([0, 0.4], [H - m.b, m.t])

  const updateFromClientX = (clientX: number) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const px = ((clientX - rect.left) / rect.width) * W
    const val = Math.round((((px - m.l) / (W - m.l - m.r)) * maxX) / 2000) * 2000
    setIncome(Math.max(0, Math.min(maxX, val)))
  }

  // Build step segments shifted by the standard deduction (0% below std).
  const steps: { x0: number; x1: number; rate: number }[] = [{ x0: 0, x1: std, rate: 0 }]
  for (let i = 0; i < brackets.length; i++) {
    const [lo, rate] = brackets[i]
    const hi = i + 1 < brackets.length ? brackets[i + 1][0] : maxX
    const gx0 = Math.min(maxX, lo + std)
    const gx1 = Math.min(maxX, hi + std)
    if (gx0 < maxX) steps.push({ x0: gx0, x1: gx1, rate })
  }

  const linePts = steps.flatMap((s) => [`${x(s.x0)},${y(s.rate)}`, `${x(s.x1)},${y(s.rate)}`]).join(' ')

  return (
    <Figure
      n="1.1"
      title={`Federal income tax brackets (${year}, ${filing}) — drag the vertical marker or use the slider.`}
      sources={['irs-brackets', 'irs-std-deduction']}
      note={`Includes the ${usd(std)} standard deduction (0% zone on the left).`}
      wide
    >
      <div className="controls">
        <Slider label="Gross wages" value={income} min={0} max={maxX} step={2000} onChange={setIncome} format={(v) => usd(v)} />
        <div className="control">
          <label>
            <span>Year</span>
          </label>
          <YearToggle year={year} onChange={setYear} />
        </div>
        <div className="control">
          <label>
            <span>Filing status</span>
          </label>
          <Segmented
            label="Filing status"
            value={filing}
            onChange={setFiling}
            options={[
              { value: 'single', label: 'Single' },
              { value: 'married', label: 'Married' },
            ]}
          />
        </div>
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
        aria-label={`At ${usd(income)} gross, marginal federal rate is ${pct(marg, 0)}, effective rate is ${pct(eff)}.`}
      >
        <AxisLeft ticks={[0, 0.1, 0.2, 0.3, 0.37]} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => pct(v, 0)} grid={W - m.l - m.r} label="tax rate" />
        {/* Shaded area actually taxed up to current income */}
        {steps.map((s) => {
          if (income <= s.x0) return null
          const hi = Math.min(income, s.x1)
          return (
            <rect
              key={s.x0}
              x={x(s.x0)}
              y={y(s.rate)}
              width={Math.max(0, x(hi) - x(s.x0))}
              height={H - m.b - y(s.rate)}
              fill={s.rate === 0 ? 'var(--sage-soft)' : 'var(--c-tax)'}
              fillOpacity={s.rate === 0 ? 0.9 : 0.45}
              stroke={INK}
              strokeWidth="0.6"
            />
          )
        })}
        <polyline points={linePts} fill="none" stroke={INK} strokeWidth={STROKE + 0.3} />
        {/* Effective rate dashed reference */}
        <line x1={m.l} x2={x(income)} y1={y(eff)} y2={y(eff)} stroke="#3F5A3C" strokeWidth="1.2" strokeDasharray="4 3" />
        {/* Draggable income line */}
        <line x1={x(income)} x2={x(income)} y1={m.t - 4} y2={H - m.b} stroke={INK} strokeWidth="1.5" />
        <circle cx={x(income)} cy={y(marg)} r="4.5" fill="var(--pollen)" stroke={INK} strokeWidth="1.3" />
        <Callout x={x(income)} y={y(marg)} dx={income > 260000 ? -40 : 28} dy={-14} anchor={income > 260000 ? 'end' : 'start'}>
          marginal {pct(marg, 0)} · effective {pct(eff)}
        </Callout>
        <AxisBottom ticks={niceTicks(0, maxX, 5)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => usd(v, { compact: true })} label="gross income" />
      </svg>

      <div className="readout">
        <span>
          Federal tax: <b>{usd(tax)}</b>
        </span>
        <span>
          Marginal rate: <b>{pct(marg, 0)}</b>
        </span>
        <span>
          Effective rate: <b>{pct(eff)}</b>
        </span>
      </div>
    </Figure>
  )
}

/** Fig 1.2 — Paycheck waterfall for a CA new grad. */
function PaycheckDemo() {
  const [salary, setSalary] = useState(155000)
  const [pretaxPct, setPretaxPct] = useState(0.1)
  const r = simulate({
    company: COMPANY_BY_ID.google,
    year: DEFAULT_YEAR,
    state: 'CA',
    filing: 'single',
    age: 23,
    tenureYears: 0,
    base: salary,
    bonus: 0,
    rsu: 0,
    healthPlan: 'ppo',
    pretaxPct,
    rothPct: 0,
    afterTaxPct: 0,
    autoConvert: true,
    hsa: 0,
    ira: 0,
    backdoor: false,
    preTaxIraBalance: 0,
    years: 1,
    returnRate: 0.07,
    inflation: 0.03,
  })
  const _unused = niceMax(1)
  void _unused
  return (
    <Figure n="1.2" title={`Where a California paycheck goes (${DEFAULT_YEAR}, single).`} sources={['irs-brackets', 'ssa-wage-base', 'ftb-rates', 'edd-sdi']} wide>
      <div className="controls">
        <Slider label="Annual salary" value={salary} min={50000} max={300000} step={5000} onChange={setSalary} format={(v) => usd(v)} />
        <Slider label="Pre-tax 401(k)" value={pretaxPct} min={0} max={0.25} step={0.01} onChange={setPretaxPct} format={(v) => `${pct(v, 0)} (${usd(r.pretax)})`} />
      </div>
      <Waterfall r={r} period="paycheck" stateName="California" />
    </Figure>
  )
}

function Lesson() {
  const l = LIMITS[DEFAULT_YEAR]
  const ca = CALIFORNIA[DEFAULT_YEAR]
  return (
    <>
      <p>
        Your offer letter says $155,000. Your first biweekly paycheck lands at around $3,600. Where did the rest go? Four separate taxes — plus any benefits you signed up
        for — each follow their own rules.
      </p>

      <h2>The myth of the higher tax bracket</h2>
      <p>
        <Fact /> Federal and state income taxes are <strong>progressive</strong>: only the dollars <em>above</em> a bracket threshold are taxed at the higher rate, never
        your whole paycheck.
        <Cite id="irs-brackets" /> Getting a raise that crosses into a higher bracket <em>never</em> makes you take home less money.
      </p>
      <p>
        Two numbers matter: your <Term def="The tax rate on the next dollar you earn (and the rate you save by contributing to a pre-tax 401(k)).">marginal rate</Term>{' '}
        (the top step you're standing on) and your <Term def="Total tax divided by total gross income — the average rate across all your dollars.">effective rate</Term>{' '}
        (the average height of the shaded area in Figure 1.1). Before any bracket even starts, the <Term def="A flat dollar amount subtracted from your income before tax brackets apply.">standard deduction</Term>{' '}
        ({usd(l.stdSingle)} single in {DEFAULT_YEAR}) is taxed at 0%.
        <Cite id="irs-std-deduction" />
      </p>

      <BracketStep />

      <h2>FICA: Social Security & Medicare</h2>
      <p>
        <Fact /> On top of income tax, payroll taxes (<Term def="Federal Insurance Contributions Act — Social Security + Medicare.">FICA</Term>) come off the top:
      </p>
      <ul>
        <li>
          <strong>Social Security:</strong> 6.2% of wages up to the wage base ({usd(l.ssWageBase)} in {DEFAULT_YEAR}). Above that cap, Social Security withholding stops for
          the rest of the year.
          <Cite id="ssa-wage-base" />
        </li>
        <li>
          <strong>Medicare:</strong> 1.45% on all wages with no cap, plus an extra 0.9% Additional Medicare Tax above $200,000 single ($250,000 married filing jointly).
        </li>
      </ul>
      <p>
        <Fact /> Pre-tax 401(k) contributions lower your federal and state income tax, but they do <em>not</em> avoid FICA. Payroll HSA contributions (Unit 7) avoid both
        income tax and FICA.
      </p>

      <h2>State tax and California SDI</h2>
      <p>
        <Fact /> Nine states (including Texas, Washington, Florida, and Nevada) have no wage income tax. California has progressive brackets from 1% to 12.3% (plus 1%
        above $1M)
        <Cite id="ftb-rates" /> — and a separate payroll tax called <strong>CA SDI</strong> (State Disability Insurance) at {pct(ca.sdiRate)} in {DEFAULT_YEAR} with{' '}
        <em>no wage cap</em>, applied to salary, bonus, and RSU vests alike.
        <Cite id="edd-sdi" />
      </p>

      <PaycheckDemo />

      <h2>Withholding vs. actual tax (your W-4)</h2>
      <p>
        <Fact /> What leaves your paycheck each payday is <strong>withholding</strong> — an estimate sent to the IRS on your behalf. In April you file a tax return to
        compute the real bill: if too much was withheld you get a refund; too little and you owe the difference.
        <Cite id="irs-w4" />
      </p>
      <Block kind="strategy">
        A giant tax refund is not free money — it is an interest-free loan you gave the government. If you switched jobs mid-year or receive RSUs (Unit 8), run the IRS
        Tax Withholding Estimator once in the summer so April has no surprises.
      </Block>

      <KeyPoints
        items={[
          'Marginal rate = rate on your next dollar; effective rate = total tax ÷ gross pay.',
          `Social Security (6.2%) caps at ${usd(l.ssWageBase)} (${DEFAULT_YEAR}); Medicare (1.45% + 0.9% > $200k) and CA SDI (${pct(ca.sdiRate)}) have no cap.`,
          'Pre-tax 401(k) reduces federal and CA income tax, not FICA.',
          'Withholding is an estimate; your April tax return settles the real bill.',
        ]}
      />
    </>
  )
}

export const unit1: Unit = {
  id: 1,
  title: 'Paycheck Decoded',
  blurb: 'Tax brackets, FICA, and why your paycheck is smaller than your offer letter.',
  minutes: 12,
  accent: 'var(--terracotta)',
  sources: ['irs-brackets', 'irs-std-deduction', 'ssa-wage-base', 'ftb-rates', 'edd-sdi', 'irs-w4'],
  Lesson,
  quiz: [
    {
      type: 'tf',
      prompt: 'If a $2,000 raise pushes you into the 24% federal bracket, your entire salary is now taxed at 24% and you can take home less.',
      answer: false,
      explain: 'Only the dollars above the bracket threshold are taxed at 24%. Lower dollars stay in the 0%, 10%, 12%, and 22% brackets.',
      source: 'irs-brackets',
    },
    {
      type: 'mcq',
      prompt: 'Which payroll tax stops once your yearly wages cross the Social Security wage base?',
      options: ['Medicare (1.45%)', 'Social Security (6.2%)', 'California SDI (1.4%)', 'Federal income tax'],
      answer: 1,
      explain: 'Social Security caps at the annual wage base ($192,300 in 2027). Medicare and California SDI have no wage cap.',
      source: 'ssa-wage-base',
    },
    {
      type: 'bucket',
      prompt: 'Sort each item into whether a pre-tax 401(k) contribution lowers it today.',
      buckets: [
        { id: 'yes', label: 'Lowered by pre-tax 401(k)', fill: 'var(--sage)' },
        { id: 'no', label: 'NOT lowered by pre-tax 401(k)', fill: 'var(--terracotta)' },
      ],
      items: [
        { label: 'Federal income tax', bucket: 'yes' },
        { label: 'California income tax', bucket: 'yes' },
        { label: 'Social Security (6.2%)', bucket: 'no' },
        { label: 'Medicare (1.45%)', bucket: 'no' },
      ],
      explain: 'Pre-tax 401(k) deferrals reduce federal and CA taxable income, but FICA (Social Security + Medicare) is still calculated on full wages.',
      source: 'irs-brackets',
    },
    {
      type: 'slider',
      prompt: 'Roughly what is California’s SDI payroll tax rate in 2027 (in %)?',
      min: 0,
      max: 5,
      step: 0.1,
      answer: 1.4,
      tolerance: 0.2,
      unit: 'pct',
      explain: 'CA SDI rose to 1.2% in 2025, 1.3% in 2026, and 1.4% in 2027, with no wage cap.',
      source: 'edd-sdi',
    },
  ],
}
