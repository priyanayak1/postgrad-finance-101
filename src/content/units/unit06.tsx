import { useState } from 'react'
import { Container } from '../../components/figure/Container'
import { INK, STROKE } from '../../components/figure/svg'
import { Block, Cite, Fact, Figure, Legend, Term } from '../../components/lesson/blocks'
import { KeyPoints, Slider, YearToggle } from '../../components/widgets/controls'
import { COMPANY_BY_ID } from '../../data/companies'
import { DEFAULT_YEAR, LIMITS } from '../../data/limits'
import type { TaxYear } from '../../data/limits'
import { megaBackdoorRoom } from '../../engine/simulate'
import { pct, usd } from '../../lib/format'
import type { Unit } from '../types'

/** Fig 6.1 — The $75,000 §415(c) container and mega backdoor flow. */
function MegaBackdoorFlow() {
  const [year, setYear] = useState<TaxYear>(DEFAULT_YEAR)
  const l = LIMITS[year]
  const [deferral, setDeferral] = useState(l.employee401k)
  const clampedDef = Math.min(deferral, l.employee401k)
  const match = COMPANY_BY_ID.google.match({ year, deferral: clampedDef, basePay: 200000, tenureYears: 1, age: 25 })
  const room = megaBackdoorRoom(year, clampedDef, match)

  return (
    <Figure
      n="6.1"
      title={`The §415(c) total 401(k) limit (${usd(l.total415c)} in ${year}) and how the mega backdoor fills the leftover space.`}
      sources={['irs-415c', 'bogleheads-mega', 'skloff-google']}
      note="Shown with Google's match formula. Age 50+ catch-up contributions sit outside the 415(c) limit."
      wide
    >
      <div className="controls">
        <Slider label="Your pre-tax + Roth deferral" value={clampedDef} min={0} max={l.employee401k} step={500} onChange={setDeferral} format={(v) => usd(v)} />
        <div className="control">
          <label>
            <span>Tax year</span>
          </label>
          <YearToggle
            year={year}
            onChange={(y) => {
              setYear(y)
              setDeferral(LIMITS[y].employee401k)
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
        <Container
          title={`401(k) total (${year})`}
          segments={[
            { value: clampedDef, fill: 'var(--c-pretax)', label: 'Your deferral' },
            { value: match, fill: 'url(#hatch-employer)', label: 'Employer match' },
            { value: room, fill: 'var(--c-aftertax)', label: 'Mega backdoor room' },
          ]}
          limit={l.total415c}
          limitLabel="§415(c)"
          scaleMax={l.total415c * 1.12}
          width={210}
          height={270}
          subtitle={`room: ${usd(room)}`}
        />

        <svg viewBox="0 0 360 190" width="100%" style={{ maxWidth: 360 }} role="img" aria-label="After-tax 401(k) converts to Roth 401(k) or rolls over to a Roth IRA.">
          {/* Step 1 */}
          <rect x="8" y="45" width="102" height="72" fill="var(--c-aftertax)" stroke={INK} strokeWidth={STROKE} />
          <text x="59" y="72" textAnchor="middle" fontSize="11.5" fill={INK}>
            After-tax
          </text>
          <text x="59" y="88" textAnchor="middle" fontSize="11.5" fill={INK}>
            401(k)
          </text>
          <text x="59" y="106" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={INK}>
            {usd(room)}
          </text>

          {/* Arrow 1 */}
          <line x1="110" y1="81" x2="146" y2="81" stroke={INK} strokeWidth={STROKE} markerEnd="url(#arrow)" />
          <text x="128" y="70" textAnchor="middle" fontSize="9.5" fontStyle="italic" fill={INK}>
            convert
          </text>
          <text x="128" y="96" textAnchor="middle" fontSize="9" fontStyle="italic" fill="#4D5A4E">
            promptly!
          </text>

          {/* Step 2: two destination boxes */}
          <rect x="150" y="14" width="198" height="58" fill="var(--c-roth)" stroke={INK} strokeWidth={STROKE} />
          <text x="249" y="38" textAnchor="middle" fontSize="12" fill={INK}>
            Option A: In-plan Roth 401(k)
          </text>
          <text x="249" y="55" textAnchor="middle" fontSize="10" fontStyle="italic" fill="#2E3A2F">
            automatic at Google & Microsoft
          </text>

          <rect x="150" y="92" width="198" height="58" fill="var(--sage-soft)" stroke={INK} strokeWidth={STROKE} />
          <text x="249" y="116" textAnchor="middle" fontSize="12" fill={INK}>
            Option B: Rollover to Roth IRA
          </text>
          <text x="249" y="133" textAnchor="middle" fontSize="10" fontStyle="italic" fill="#2E3A2F">
            in-service distribution (Notice 2014-54)
          </text>

          <text x="180" y="176" textAnchor="middle" fontSize="10.5" fill="#4D5A4E">
            Once in Roth, all future growth is 100% tax-free.
          </text>
        </svg>
      </div>

      <div className="readout">
        <span>
          Formula: <b>{usd(l.total415c)}</b> − <b>{usd(clampedDef)}</b> − <b>{usd(match)}</b> = <b>{usd(room)}</b> mega backdoor room
        </span>
      </div>
      <Legend items={[{ label: 'Your deferral', fill: 'var(--c-pretax)' }, { label: 'Employer match', fill: 'url(#hatch-employer)' }, { label: 'After-tax → Roth', fill: 'var(--c-aftertax)' }]} />
    </Figure>
  )
}

/** Fig 6.2 — Pro-rata rule interactive stacked bar. */
function ProRataExample() {
  const ira = LIMITS[DEFAULT_YEAR].ira
  const [preTaxBal, setPreTaxBal] = useState(22500)
  const total = preTaxBal + ira
  const taxableFrac = total > 0 ? preTaxBal / total : 0
  const taxableAmt = ira * taxableFrac
  const taxFreeAmt = ira - taxableAmt

  const W = 540
  const H = 88
  const x0 = 16
  const barW = W - 32
  const wTax = barW * taxableFrac

  return (
    <Figure
      n="6.2"
      title={`The pro-rata trap on a ${usd(ira)} Backdoor Roth IRA conversion.`}
      sources={['irs-form-8606', 'bogleheads-backdoor']}
      note="Measured on December 31 of the conversion year across ALL traditional, SEP, and SIMPLE IRAs combined (not 401(k)s)."
      wide
    >
      <div className="controls">
        <Slider label="Existing pre-tax IRA balance (Dec 31)" value={preTaxBal} min={0} max={100000} step={2500} onChange={setPreTaxBal} format={(v) => usd(v)} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Of your ${usd(ira)} conversion, ${usd(taxableAmt)} is taxable and ${usd(taxFreeAmt)} is tax-free.`}>
        <rect x={x0} y={24} width={wTax} height={34} fill="url(#hatch-tax)" stroke={INK} strokeWidth={STROKE} />
        <rect x={x0 + wTax} y={24} width={barW - wTax} height={34} fill="var(--c-roth)" stroke={INK} strokeWidth={STROKE} />
        {wTax > 95 && (
          <text x={x0 + wTax / 2} y={45} textAnchor="middle" fontSize="11" fill="#FFFDF7">
            Taxable {pct(taxableFrac, 0)} ({usd(taxableAmt)})
          </text>
        )}
        {barW - wTax > 95 && (
          <text x={x0 + wTax + (barW - wTax) / 2} y={45} textAnchor="middle" fontSize="11" fill={INK}>
            Tax-free {pct(1 - taxableFrac, 0)} ({usd(taxFreeAmt)})
          </text>
        )}
        <text x={x0} y={16} fontFamily="var(--mono)" fontSize="10" fill={INK}>
          0%
        </text>
        <text x={x0 + barW} y={16} textAnchor="end" fontFamily="var(--mono)" fontSize="10" fill={INK}>
          100% of {usd(ira)} converted
        </text>
        <text x={x0} y={76} fontSize="11" fill="#4D5A4E">
          {preTaxBal === 0 ? 'Clean! $0 pre-tax IRA balance → $0 extra tax.' : `Fix: roll your ${usd(preTaxBal)} pre-tax IRA into your 401(k) before Dec 31.`}
        </text>
      </svg>
    </Figure>
  )
}

function Lesson() {
  const l = LIMITS[DEFAULT_YEAR]
  const l26 = LIMITS[2026]
  return (
    <>
      <p>
        Two of the best tax breaks in big tech have terrible names: the <strong>Mega Backdoor Roth</strong> and the <strong>Backdoor Roth IRA</strong>. Neither is a
        shady loophole — both are completely legal, IRS-recognized two-step workarounds for getting money into Roth accounts when normal limits lock high earners out.
      </p>

      <h2>What "Backdoor" means in plain English</h2>
      <p>
        <Fact /> Normally, the IRS blocks high earners from contributing directly to a Roth IRA (and caps regular 401(k) deferrals at {usd(l.employee401k)}). A
        "backdoor" uses two rules that have <em>no income limit</em>:
      </p>
      <ol>
        <li>Put after-tax money into a Traditional bucket (no income limit).</li>
        <li>Immediately move ("convert") it into a Roth bucket (converting also has no income limit).</li>
      </ol>
      <p>
        Because you already paid income tax on that money, converting it triggers <strong>$0 in extra tax</strong> (as long as it hasn't earned investment gains yet) —
        and from that point forward, it grows 100% tax-free forever.
      </p>

      <h2>1. The Mega Backdoor Roth (inside your 401(k))</h2>
      <p>
        <Fact /> A 401(k) actually has <strong>three separate buckets</strong> inside it: <strong>Pre-tax</strong>, <strong>Roth</strong>, and{' '}
        <strong>Traditional after-tax</strong>. Your {usd(l.employee401k)} ({DEFAULT_YEAR}) limit only caps Pre-tax + Roth combined (IRC §402(g)). Around it sits a much
        larger ceiling: the{' '}
        <Term def="Total annual additions to a 401(k) per employer plan per year from employee deferrals, employer match, and after-tax contributions combined.">
          IRC §415(c) total limit
        </Term>{' '}
        of <strong>{usd(l26.total415c)}</strong> for 2026 and <strong>{usd(l.total415c)}</strong> for {DEFAULT_YEAR}.
        <Cite id="irs-415c" /> Once your deferrals + match + after-tax contributions hit that cap, that employer's 401(k) is full for the calendar year.
      </p>
      <p>
        If your employer's plan allows <strong>Traditional after-tax</strong> contributions <em>and</em> either in-plan Roth conversion or in-service rollovers (Google
        at Vanguard, Meta, Microsoft, Apple, Amazon, and Netflix are all reported to offer this — verify in your portal), you can fill the leftover space and convert it
        to Roth.
        <Cite id="bogleheads-mega" />
        <Cite id="irs-notice-2014-54" />
      </p>

      <MegaBackdoorFlow />

      <Block kind="warn">
        <strong>Check your 401(k) balance breakdown right now!</strong> If you log into Vanguard (or your 401(k) provider) and see money sitting in the{' '}
        <em>"Traditional after-tax"</em> bucket, you have only done <em>half</em> of the Mega Backdoor. Unconverted after-tax money grows tax-deferred — meaning you
        will owe ordinary income tax on all the investment growth. Call your provider (or use the online conversion setting) to convert it into your{' '}
        <strong>Roth 401(k)</strong> (in-plan conversion) or roll it out to your <strong>Roth IRA</strong> (in-service rollover), and turn on{' '}
        <strong>auto-convert</strong> so every future after-tax paycheck turns into Roth immediately.
      </Block>

      <h2>2. The Regular Backdoor Roth IRA (separate limit!)</h2>
      <p>
        <Fact /> Your IRA has a <strong>completely separate {usd(l.ira)} annual limit</strong> ({usd(l.ira + l.iraCatchUp)} if age 50+) that has <em>nothing to do</em>{' '}
        with your {usd(l26.total415c)} / {usd(l.total415c)} 401(k) cap. Even if your 401(k) is 100% full for the year, you can still do a regular Backdoor Roth IRA at
        your brokerage (e.g., Fidelity, Vanguard, or Schwab) — and you have until <strong>Tax Day (April 15 of the following year)</strong> to make the prior-year
        contribution (for example, until April 15, 2027 for your 2026 contribution).
        <Cite id="irs-ira-overview" />
      </p>
      <p>
        <Fact /> Direct Roth IRA contributions phase out at {usd(l26.rothPhaseSingle[0], { compact: true })}–{usd(l26.rothPhaseSingle[1], { compact: true })} MAGI for
        Single filers in 2026 ({usd(l.rothPhaseSingle[0], { compact: true })}–{usd(l.rothPhaseSingle[1], { compact: true })} in {DEFAULT_YEAR}).
        <Cite id="irs-roth-ira" /> When you earn above that, follow four steps:
      </p>
      <ol>
        <li>
          <strong>Check your Traditional IRA balance first:</strong> Make sure it is <strong>$0</strong> (see the pro-rata rule below).
        </li>
        <li>
          <strong>Deposit {usd(l.ira)} into your Traditional IRA and leave it in cash:</strong> Transfer from your bank as a non-deductible contribution. Do <em>not</em>{' '}
          invest it yet — wait 1–3 business days for the cash to settle so it doesn't accumulate gains.
        </li>
        <li>
          <strong>Convert the full balance to your Roth IRA, then invest it:</strong> Click <em>Transfer / Convert</em> to move the entire {usd(l.ira)} from Traditional
          IRA to Roth IRA, then buy your index funds inside the Roth IRA.
        </li>
        <li>
          <strong>File IRS Form 8606 at tax time:</strong> Attach Form 8606 to your tax return (your tax software or CPA handles this) so the IRS knows you already paid
          tax on that {usd(l.ira)} and won't tax it twice.
          <Cite id="irs-form-8606" />
        </li>
      </ol>

      <h2>Side-by-side: Backdoor Roth IRA vs. Mega Backdoor Roth</h2>
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>Feature</th>
              <th>Backdoor Roth IRA (e.g., Fidelity)</th>
              <th>Mega Backdoor Roth (e.g., Vanguard 401k)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>2026 annual limit</td>
              <td className="num">{usd(l26.ira)} ({usd(l26.ira + l26.iraCatchUp)} if 50+)</td>
              <td className="num">{usd(l26.total415c)} total incl. match</td>
            </tr>
            <tr>
              <td>2027 annual limit</td>
              <td className="num">{usd(l.ira)} ({usd(l.ira + l.iraCatchUp)} if 50+)</td>
              <td className="num">{usd(l.total415c)} total incl. match</td>
            </tr>
            <tr>
              <td>Separate limits?</td>
              <td colSpan={2}>Yes — maxing your 401(k) does not reduce or block your IRA limit.</td>
            </tr>
            <tr>
              <td>Contribution deadline</td>
              <td>Tax Day (April 15 of next year)</td>
              <td>December 31 (via payroll deductions)</td>
            </tr>
            <tr>
              <td>Step 1 (Money in)</td>
              <td>Deposit cash into Traditional IRA (leave in cash until settled)</td>
              <td>Payroll deductions into Traditional after-tax 401(k)</td>
            </tr>
            <tr>
              <td>Step 2 (The "Backdoor")</td>
              <td>Transfer/convert to Roth IRA, then invest</td>
              <td>Convert to Roth 401(k) in-plan or roll out to Roth IRA (turn on auto-convert)</td>
            </tr>
            <tr>
              <td>Key tax form</td>
              <td>Form 8606 (reports non-deductible basis)</td>
              <td>Form 1099-R (issued by 401(k) provider)</td>
            </tr>
          </tbody>
          <caption>
            Table 6.1 — Comparing the two backdoor Roth paths. Sources: IRS
            <Cite id="irs-415c" />, IRS Form 8606
            <Cite id="irs-form-8606" />, Bogleheads
            <Cite id="bogleheads-mega" />.
          </caption>
        </table>
      </div>

      <h2>Watch out for the pro-rata rule</h2>
      <p>
        <Fact /> For the regular Backdoor Roth IRA, you cannot cherry-pick just the new non-deductible dollars when converting. The IRS treats all of your Traditional,
        SEP, and SIMPLE IRAs as one big bucket on December 31 and taxes your conversion proportionally.
        <Cite id="irs-form-8606" />
        <Cite id="bogleheads-backdoor" />
      </p>

      <ProRataExample />

      <Block kind="strategy">
        Have a leftover Traditional IRA from an old job's 401(k) rollover? Pause before doing a Backdoor Roth IRA. Ask your current 401(k) provider (such as Vanguard) if
        your plan accepts a <strong>roll-in ("reverse rollover")</strong> from your Traditional IRA — emptying your Traditional IRA back to $0 before December 31 clears
        the pro-rata trap.
      </Block>

      <KeyPoints
        items={[
          `401(k) §415(c) (${usd(l26.total415c)} in 2026 / ${usd(l.total415c)} in 2027) and IRA (${usd(l.ira)}) are completely separate limits — hitting your 401(k) cap never blocks a Backdoor Roth IRA.`,
          'Check your 401(k) balance breakdown: money sitting in "Traditional after-tax" is only half-done — convert it to Roth and turn on auto-convert.',
          'Backdoor Roth IRA: verify $0 Traditional IRA → deposit cash (until April 15) → convert once settled → invest → file Form 8606.',
          'Keep Traditional/SEP/SIMPLE IRA balances at $0 on Dec 31 (via a 401(k) roll-in if needed) to avoid the pro-rata tax.',
        ]}
      />
    </>
  )
}

export const unit6: Unit = {
  id: 6,
  title: 'Mega Backdoor & Backdoor Roth',
  blurb: 'The $75,000 container, after-tax conversions, and the pro-rata trap.',
  minutes: 12,
  accent: 'var(--lavender)',
  sources: ['irs-415c', 'bogleheads-mega', 'skloff-google', 'irs-notice-2014-54', 'irs-ira-overview', 'irs-roth-ira', 'irs-form-8606', 'bogleheads-backdoor'],
  Lesson,
  quiz: [
    {
      type: 'slider',
      prompt: 'In 2027, you are under 50 at Google, maxing your $25,500 401(k) and getting $12,750 match. How much mega backdoor room is left under the $75,000 limit?',
      min: 10000,
      max: 50000,
      step: 250,
      answer: 36750,
      tolerance: 500,
      unit: 'usd',
      explain: '$75,000 − $25,500 − $12,750 = $36,750 of after-tax room.',
      source: 'irs-415c',
    },
    {
      type: 'order',
      prompt: 'Put the Backdoor Roth IRA steps in the right order.',
      steps: [
        'Ensure your Traditional / SEP / SIMPLE IRA balance is $0',
        'Make a non-deductible contribution to a Traditional IRA',
        'Convert the Traditional IRA balance to a Roth IRA',
        'File Form 8606 with your tax return',
      ],
      explain: 'Clearing pre-tax IRAs prevents the pro-rata tax; then contribute, convert promptly, and report basis on Form 8606.',
      source: 'bogleheads-backdoor',
    },
    {
      type: 'tf',
      prompt: 'A large pre-tax 401(k) balance triggers the pro-rata rule on a Backdoor Roth IRA.',
      answer: false,
      explain: 'Only Traditional, SEP, and SIMPLE IRAs count toward the IRA pro-rata rule. 401(k) balances do not — which is why rolling a pre-tax IRA into a 401(k) solves it.',
      source: 'irs-form-8606',
    },
    {
      type: 'mcq',
      prompt: 'Why should you convert after-tax 401(k) money to Roth as soon as possible?',
      options: [
        'After-tax contributions expire after 30 days',
        'Earnings on unconverted after-tax money are taxed as ordinary income when converted',
        'You lose your employer match otherwise',
        'The IRS charges a 10% penalty on unconverted balances',
      ],
      answer: 1,
      explain: 'Your after-tax principal converts tax-free, but any market gains before conversion are taxable. Automatic in-plan conversion keeps gains near $0.',
      source: 'bogleheads-mega',
    },
  ],
}
