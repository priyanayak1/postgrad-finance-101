import { useState } from 'react'
import { Container } from '../../components/figure/Container'
import { Block, Cite, Fact, Figure, Legend, Strategy } from '../../components/lesson/blocks'
import { KeyPoints, Segmented } from '../../components/widgets/controls'
import { COMPANY_BY_ID } from '../../data/companies'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import { simulate } from '../../engine/simulate'
import { href } from '../../lib/router'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 12.1 — Day-1 auto-enroll vs. optimized Google in California walkthrough. */
function GoogleCapstone() {
  const [mode, setMode] = useState<'default' | 'optimized'>('optimized')
  const l = LIMITS[DEFAULT_YEAR]
  const base = 155000
  const bonus = 23250
  const rsu = 45000
  const cash = base + bonus

  const common = {
    company: COMPANY_BY_ID.google,
    year: DEFAULT_YEAR,
    state: 'CA',
    filing: 'single' as const,
    age: 23,
    tenureYears: 0,
    base,
    bonus,
    rsu,
    autoConvert: true,
    preTaxIraBalance: 0,
    years: 30,
    returnRate: 0.07,
    inflation: 0.03,
  }

  const rDef = simulate({
    ...common,
    healthPlan: 'ppo',
    pretaxPct: 0.1, // Google Day-1 auto-enroll
    rothPct: 0,
    afterTaxPct: 0,
    hsa: 0,
    ira: 0,
    backdoor: false,
  })

  const rOpt = simulate({
    ...common,
    healthPlan: 'hdhpSelf',
    pretaxPct: l.employee401k / cash,
    rothPct: 0,
    afterTaxPct: 20000 / cash, // realistic new-grad mega backdoor slice
    hsa: l.hsaSelf - 1000,
    ira: l.ira,
    backdoor: true,
  })

  const r = mode === 'default' ? rDef : rOpt
  const savedDef = rDef.pretax + rDef.match
  const savedOpt = rOpt.pretax + rOpt.match + rOpt.afterTax + rOpt.hsaEmployee + rOpt.hsaEmployer + rOpt.ira

  return (
    <Figure
      n="12.1"
      title={`Google new grad in California (${DEFAULT_YEAR}): Day-1 auto-enroll vs. an optimized setup (${usd(base)} base + ${usd(bonus)} bonus + ${usd(rsu)} GSUs).`}
      sources={['levels-google', 'coldstream-google', 'skloff-google']}
      note="Illustrative numbers based on publicly reported benefits. Verify everything in your own portal."
      wide
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
        <Segmented
          label="Setup"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'default', label: 'Day-1 defaults (10% auto-enroll, PPO)' },
            { value: 'optimized', label: 'Optimized (max 401k + HSA + Backdoor + $20k Mega)' },
          ]}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.8rem', justifyItems: 'center' }}>
        <Container
          title="Total 401(k)"
          segments={[
            { value: r.pretax, fill: 'var(--c-pretax)', label: 'Pre-tax' },
            { value: r.match, fill: 'url(#hatch-employer)', label: 'Google match' },
            { value: r.afterTax, fill: 'var(--c-aftertax)', label: 'Mega backdoor' },
          ]}
          limit={l.total415c}
          scaleMax={l.total415c * 1.1}
          width={175}
          height={230}
          subtitle={usd(r.pretax + r.match + r.afterTax)}
        />
        <Container
          title="HSA (gHIP)"
          segments={[
            { value: r.hsaEmployee, fill: 'var(--c-hsa)', label: 'You' },
            { value: r.hsaEmployer, fill: 'url(#hatch-employer)', label: 'Google $1k' },
          ]}
          limit={l.hsaSelf}
          scaleMax={l.hsaSelf * 1.2}
          width={145}
          height={230}
          subtitle={r.hsaEligible ? usd(r.hsaEmployee + r.hsaEmployer) : '$0 (PPO)'}
        />
        <Container
          title="Backdoor Roth IRA"
          segments={[{ value: r.ira, fill: 'var(--c-ira)', label: 'IRA' }]}
          limit={l.ira}
          scaleMax={l.ira * 1.2}
          width={145}
          height={230}
          subtitle={usd(r.ira)}
        />
      </div>

      <div className="readout">
        <span>
          Employer free money: <b>{usd(r.match + r.hsaEmployer)}</b>
        </span>
        <span>
          Total saved/yr: <b>{usd(mode === 'default' ? savedDef : savedOpt)}</b>
        </span>
        <span>
          Take-home/mo: <b>{usd(r.takeHome / 12)}</b>
        </span>
        <span>
          RSU April gap: <b>{usd(r.rsuGapFed + r.rsuGapState)}</b>
        </span>
      </div>
      <Legend
        items={[
          { label: 'Pre-tax 401(k)', fill: 'var(--c-pretax)' },
          { label: 'Google match / HSA seed', fill: 'url(#hatch-employer)' },
          { label: 'After-tax → Roth', fill: 'var(--c-aftertax)' },
          { label: 'HSA', fill: 'var(--c-hsa)' },
          { label: 'Backdoor Roth IRA', fill: 'var(--c-ira)' },
        ]}
      />
    </Figure>
  )
}

function Lesson() {
  const l = LIMITS[DEFAULT_YEAR]
  return (
    <>
      <p>
        Let's put every unit together on one real-world case: a new grad starting at <strong>Google in California</strong>. Even if you work somewhere else, walking
        through this checklist shows how all the pieces lock together.
      </p>

      <h2>The 7-step Google-in-California playbook</h2>
      <ol>
        <li>
          <Fact /> <strong>Override the 10% auto-enroll on Day 1.</strong> Google auto-enrolls new hires at 10% pre-tax into a Vanguard Target Retirement fund.
          <Cite id="coldstream-google" /> Raise your percentage so you hit the full {usd(l.employee401k)} ({DEFAULT_YEAR}) limit and unlock the entire{' '}
          <strong>{usd(l.employee401k * 0.5)}</strong> immediately-vested match.
          <Cite id="levels-google" />
        </li>
        <li>
          <Strategy>pre-tax in CA</Strategy> <strong>Choose pre-tax vs. Roth intentionally.</strong> In California, a $220k total-comp new grad sits around 24%–32%
          federal + 9.3% CA marginal (~33%–41% combined). Pre-tax 401(k) contributions save both federal and CA tax today, while your Roth IRA and mega backdoor build
          your tax-free Roth bucket.
        </li>
        <li>
          <Fact /> <strong>Evaluate gHIP + HealthEquity HSA.</strong> Picking Anthem gHIP unlocks Google's $1,000 self / $2,000 family HSA contribution, leaving you{' '}
          {usd(l.hsaSelf - 1000)} to contribute for {DEFAULT_YEAR}.
          <Cite id="coldstream-google" /> Remember California taxes HSA contributions and earnings (Unit 7), so invest in a low-turnover stock index fund.
        </li>
        <li>
          <Fact /> <strong>Turn on Mega Backdoor Roth with auto-conversion.</strong> After maxing {usd(l.employee401k)} + {usd(l.employee401k * 0.5)} match, you still
          have <strong>{usd(l.total415c - l.employee401k * 1.5)}</strong> of after-tax space under {usd(l.total415c)}. Turn on automatic in-plan Roth conversion at
          Vanguard so earnings never sit taxable.
          <Cite id="skloff-google" />
        </li>
        <li>
          <Fact /> <strong>Use the Backdoor Roth IRA if MAGI exceeds {usd(l.rothPhaseSingle[0], { compact: true })}.</strong> Keep pre-tax IRAs at $0 and file Form
          8606 (Unit 6).
        </li>
        <li>
          <Fact /> <strong>Plan for GSUs + CA SDI.</strong> Google GSUs vest monthly and withhold 22% federal + 10.23% CA; set aside the marginal-rate gap for April, and
          remember CA SDI ({pct(0.014)} in 2027) applies to all wages with no cap.
          <Cite id="edd-sdi" />
        </li>
        <li>
          <Strategy>sell &amp; diversify</Strategy> <strong>Decide your GSU sale rule in advance</strong> (Unit 8 &amp; 10), and don't forget Google's free 3× life
          insurance, LTD coverage, and charitable gift match.
        </li>
      </ol>

      <GoogleCapstone />

      <Block kind="note">
        Ready to run <em>your</em> numbers — any company, any state, any salary, 2025 / 2026 / 2027?{' '}
        <a href={href.simulator('google-ca')}>
          <strong>Open the Simulator (pre-filled with Google · CA) →</strong>
        </a>
      </Block>

      <KeyPoints
        items={[
          'Day-1 defaults leave thousands of employer match and HSA seed money on the table.',
          'Combining pre-tax 401(k) + mega backdoor Roth + Backdoor Roth IRA + HSA gives you tax diversification.',
          'In California, account for three local quirks: high marginal brackets, CA taxing HSAs, and uncapped CA SDI.',
        ]}
      />
    </>
  )
}

export const unit12: Unit = {
  id: 12,
  title: 'Capstone: Google in California',
  blurb: 'Put it all together with a real benefits package, then run the simulator.',
  minutes: 10,
  accent: 'var(--moss)',
  sources: ['levels-google', 'coldstream-google', 'skloff-google', 'edd-sdi', 'ftb-hsa'],
  Lesson,
  quiz: [
    {
      type: 'mcq',
      prompt: 'A new grad at Google ($155k base) keeps the 10% auto-enroll 401(k) default ($15,500) instead of maxing $25,500 in 2027. How much Google match do they leave on the table?',
      options: ['$0', '$2,500', '$5,000', '$10,000'],
      answer: 2,
      explain: '50% of $15,500 is $7,750 vs. the max $12,750 — leaving $5,000 of immediately-vested free money unclaimed.',
      source: 'levels-google',
    },
    {
      type: 'order',
      prompt: 'Put these Day-1 / Year-1 Google-in-CA setup steps in a sensible priority order.',
      steps: [
        'Raise 401(k) above 10% auto-enroll to capture the full match',
        'Pick gHIP health plan (if suitable) and claim the $1,000 HSA seed money',
        'Turn on after-tax 401(k) with automatic in-plan Roth conversion',
        'Set aside cash for the April RSU withholding gap',
      ],
      explain: 'Free employer money (401k match + HSA seed) comes first, then mega backdoor Roth, plus planning ahead for RSU taxes.',
      source: 'coldstream-google',
    },
    {
      type: 'tf',
      prompt: 'In California, contributing to Google’s pre-tax 401(k) lowers your California state income tax, whereas contributing to an HSA does not.',
      answer: true,
      explain: 'California conforms to federal 401(k) pre-tax rules, but does not conform to federal HSA rules.',
      source: 'ftb-hsa',
    },
  ],
}
