import { useState } from 'react'
import { Container } from '../../components/figure/Container'
import { INK, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Strategy, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider } from '../../components/widgets/controls'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 2.1 — Interactive 50/30/20 stacked bar + emergency fund container. */
function BudgetAndCushion() {
  const [takeHome, setTakeHome] = useState(6500)
  const [needsPct, setNeedsPct] = useState(50)
  const [wantsPct, setWantsPct] = useState(30)
  const [months, setMonths] = useState(6)

  const clampedWants = Math.min(wantsPct, 100 - needsPct)
  const savingsPct = Math.max(0, 100 - needsPct - clampedWants)
  const needs = (takeHome * needsPct) / 100
  const wants = (takeHome * clampedWants) / 100
  const savings = (takeHome * savingsPct) / 100
  const efTarget = needs * months
  const monthsToFill = savings > 0 ? Math.ceil(efTarget / savings) : Infinity

  const W = 560
  const H = 96
  const x0 = 16
  const barW = W - 32
  const wNeeds = (barW * needsPct) / 100
  const wWants = (barW * clampedWants) / 100
  const wSave = barW - wNeeds - wWants

  return (
    <Figure
      n="2.1"
      title="Monthly take-home split (50/30/20 baseline) and your emergency-fund target."
      sources={['khan-finance', 'fdic-insurance']}
      note="Strategy starting point. High-cost cities often run 55–60% needs early on; offset by keeping wants lean."
      wide
    >
      <div className="controls">
        <Slider label="Monthly take-home" value={takeHome} min={2500} max={15000} step={250} onChange={setTakeHome} format={(v) => usd(v)} />
        <Slider label="Needs %" value={needsPct} min={20} max={80} step={1} onChange={setNeedsPct} format={(v) => `${v}% (${usd(needs)})`} />
        <Slider label="Wants %" value={clampedWants} min={0} max={100 - needsPct} step={1} onChange={setWantsPct} format={(v) => `${v}% (${usd(wants)})`} />
        <Slider label="Emergency fund" value={months} min={1} max={12} step={1} onChange={setMonths} format={(v) => `${v} months of needs`} />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Needs ${needsPct}%, Wants ${clampedWants}%, Savings ${savingsPct}%.`}>
        <rect x={x0} y={24} width={wNeeds} height={36} fill="var(--sky)" stroke={INK} strokeWidth={STROKE} />
        <rect x={x0 + wNeeds} y={24} width={wWants} height={36} fill="var(--pollen)" stroke={INK} strokeWidth={STROKE} />
        <rect x={x0 + wNeeds + wWants} y={24} width={wSave} height={36} fill="var(--sage)" stroke={INK} strokeWidth={STROKE} />
        {wNeeds > 70 && (
          <text x={x0 + wNeeds / 2} y={46} textAnchor="middle" fontSize="11.5" fill={INK}>
            Needs {usd(needs)}
          </text>
        )}
        {wWants > 70 && (
          <text x={x0 + wNeeds + wWants / 2} y={46} textAnchor="middle" fontSize="11.5" fill={INK}>
            Wants {usd(wants)}
          </text>
        )}
        {wSave > 70 && (
          <text x={x0 + wNeeds + wWants + wSave / 2} y={46} textAnchor="middle" fontSize="11.5" fill={INK}>
            Save {usd(savings)}
          </text>
        )}
        <text x={x0} y={16} fontFamily="var(--mono)" fontSize="10" fill={INK}>
          0%
        </text>
        <text x={x0 + barW} y={16} textAnchor="end" fontFamily="var(--mono)" fontSize="10" fill={INK}>
          100% ({usd(takeHome)}/mo)
        </text>
        <text x={x0} y={78} fontSize="11" fill="#4D5A4E">
          Savings rate from take-home: {pct(savingsPct / 100, 0)} ({usd(savings)}/mo)
        </text>
      </svg>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.5rem', marginTop: '0.8rem' }}>
        <Container
          title="Emergency fund"
          segments={[{ value: Math.min(efTarget, savings * 12), fill: 'var(--eucalyptus)', label: 'Saved in 1 yr' }]}
          limit={efTarget}
          limitLabel={`${months}-mo goal`}
          scaleMax={Math.max(efTarget, 10000) * 1.15}
          width={165}
          height={210}
          subtitle={usd(efTarget)}
        />
        <div style={{ flex: '1 1 16rem' }}>
          <p className="readout" style={{ marginTop: 0 }}>
            <span>
              Target ({months} mo of needs): <b>{usd(efTarget)}</b>
            </span>
          </p>
          <p className="small muted">
            At {usd(savings)}/month in savings, it takes{' '}
            <span className="num">{Number.isFinite(monthsToFill) ? `${monthsToFill} months` : '∞ (raise savings)'}</span> to fill the container from zero. Remember that
            payroll 401(k) contributions already count toward your total savings rate.
          </p>
        </div>
      </div>

      <Legend items={[{ label: 'Needs', fill: 'var(--sky)' }, { label: 'Wants', fill: 'var(--pollen)' }, { label: 'Savings & debt payoff', fill: 'var(--sage)' }]} />
    </Figure>
  )
}

function Lesson() {
  return (
    <>
      <p>
        A budget isn't a spreadsheet where you punish yourself for buying coffee. It's a one-time routing diagram: money lands, bills and savings move automatically, and
        whatever is left is guilt-free spending.
      </p>

      <h2>The 50 / 30 / 20 starting point</h2>
      <p>
        <Strategy>rule of thumb</Strategy> Split after-tax pay roughly into <strong>50% needs</strong> (rent, groceries, utilities, minimum debt payments, transit),{' '}
        <strong>30% wants</strong> (dining out, travel, hobbies), and <strong>20% savings</strong> (emergency fund, retirement, extra debt payments).
        <Cite id="khan-finance" /> In San Francisco or New York, rent can push needs past 50% — that's normal; keep fixed costs as low as you comfortably can so your
        savings rate stays healthy.
      </p>

      <BudgetAndCushion />

      <h2>How big should your emergency fund be?</h2>
      <p>
        <Strategy>3–6 months</Strategy> Base the target on <em>monthly essential expenses</em> (needs), not your whole salary. If you're single in a volatile industry or
        on a work visa with a tight grace period, lean toward 6–9 months; with a two-income household and stable roles, 3–4 months may be plenty.
      </p>

      <h2>Where to park cash (not your checking account)</h2>
      <p>
        <Fact /> Big-bank checking accounts often pay 0.01% APY. Your emergency fund belongs somewhere boring, liquid, and safe:
      </p>
      <ul>
        <li>
          <strong>High-yield savings account (HYSA):</strong> Online banks insured by the{' '}
          <Term def="Federal Deposit Insurance Corporation — protects deposits up to $250,000 per depositor, per insured bank, per ownership category.">FDIC</Term> up to
          $250,000.
          <Cite id="fdic-insurance" /> Instant transfers in 1–2 business days.
        </li>
        <li>
          <strong>Treasury bills (T-bills) or a Treasury money-market fund:</strong> Backed by the U.S. government, and interest is <em>exempt from state income tax</em>{' '}
          — a quiet bonus in California.
          <Cite id="treasury-ibonds" />
        </li>
        <li>
          <strong>Series I Savings Bonds:</strong> Inflation-adjusted bonds bought at TreasuryDirect (up to $10,000/yr); locked for the first 12 months, so use only for a
          second-tier cushion.
          <Cite id="treasury-ibonds" />
        </li>
      </ul>

      <Block kind="note">
        <strong>Sinking funds:</strong> predictable irregular costs — holiday flights, car registration, annual laptop replacement — are not emergencies. Set up a small
        monthly transfer into a separate savings bucket so they never raid your emergency fund.
      </Block>

      <KeyPoints
        items={[
          'Automate savings on payday first, then spend what remains.',
          'Size your emergency fund to 3–6 months of bare-bones needs, not gross income.',
          'Hold emergency cash in an FDIC-insured HYSA or state-tax-exempt Treasury money-market fund — never in stocks.',
        ]}
      />
    </>
  )
}

export const unit2: Unit = {
  id: 2,
  title: 'Budget & Emergency Fund',
  blurb: '50/30/20, how many months of cushion, and where to park it.',
  minutes: 8,
  accent: 'var(--sage)',
  sources: ['khan-finance', 'fdic-insurance', 'treasury-ibonds'],
  Lesson,
  quiz: [
    {
      type: 'mcq',
      prompt: 'Your monthly take-home is $6,000 and your bare-bones essential expenses are $3,200. A 6-month emergency fund is:',
      options: ['$18,000', '$19,200', '$36,000', '$9,600'],
      answer: 1,
      explain: 'Size the emergency fund to essential expenses ($3,200 × 6 = $19,200), not full take-home pay.',
      source: 'khan-finance',
    },
    {
      type: 'tf',
      prompt: 'Interest earned on U.S. Treasury bills is exempt from California state income tax.',
      answer: true,
      explain: 'U.S. Treasury interest is taxed federally but exempt from state and local income taxes — helpful in high-tax states like CA.',
      source: 'treasury-ibonds',
    },
    {
      type: 'slider',
      prompt: 'What is the standard FDIC deposit insurance limit per depositor, per insured bank?',
      min: 50000,
      max: 500000,
      step: 25000,
      answer: 250000,
      tolerance: 0,
      unit: 'usd',
      explain: 'FDIC insures up to $250,000 per depositor, per insured bank, for each account ownership category.',
      source: 'fdic-insurance',
    },
    {
      type: 'bucket',
      prompt: 'Sort each expense into Emergency Fund vs. Sinking Fund (planned irregular expense).',
      buckets: [
        { id: 'ef', label: 'Emergency fund', fill: 'var(--eucalyptus)' },
        { id: 'sink', label: 'Sinking fund', fill: 'var(--pollen)' },
      ],
      items: [
        { label: 'Unexpected layoff', bucket: 'ef' },
        { label: 'Annual flights home for holidays', bucket: 'sink' },
        { label: 'ER visit deductible', bucket: 'ef' },
        { label: 'Car insurance due every 6 months', bucket: 'sink' },
      ],
      explain: 'Emergencies are sudden and unpredictable; sinking funds smooth out irregular bills you already know are coming.',
      source: 'khan-finance',
    },
  ],
}
