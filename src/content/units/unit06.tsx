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
  return (
    <>
      <p>
        Two of the best tax breaks in big tech have terrible names: the <strong>Mega Backdoor Roth</strong> and the <strong>Backdoor Roth IRA</strong>. Neither is a
        shady loophole — both are standard IRS-recognized paths for moving money into Roth accounts when normal limits get in your way.
      </p>

      <h2>The Mega Backdoor Roth (inside your 401(k))</h2>
      <p>
        <Fact /> Your {usd(l.employee401k)} ({DEFAULT_YEAR}) 401(k) limit is only the <em>employee deferral</em> cap (IRC §402(g)). There is a much larger container
        around it: the <Term def="Total annual additions to a 401(k) from employee deferrals, employer match, and after-tax contributions combined.">IRC §415(c) total limit</Term>{' '}
        of <strong>{usd(l.total415c)}</strong> in {DEFAULT_YEAR}.
        <Cite id="irs-415c" />
      </p>
      <p>
        If your employer's plan allows <strong>after-tax 401(k)</strong> contributions <em>and</em> either in-plan Roth conversion or in-service rollovers (Google,
        Meta, Microsoft, Apple, Amazon, and Netflix are all reported to offer this — verify in your portal), you can fill the leftover space and immediately convert it to
        Roth.
        <Cite id="bogleheads-mega" />
        <Cite id="irs-notice-2014-54" />
      </p>

      <MegaBackdoorFlow />

      <Block kind="warn">
        <strong>Convert immediately!</strong> After-tax contributions sitting unconverted grow <em>taxable</em> (earnings are taxed as ordinary income). Turn on automatic
        in-plan Roth conversion (available at Google and Microsoft) so earnings never build up before conversion.
      </Block>

      <h2>The Backdoor Roth IRA (when you earn too much)</h2>
      <p>
        <Fact /> Direct Roth IRA contributions phase out between {usd(l.rothPhaseSingle[0], { compact: true })} and {usd(l.rothPhaseSingle[1], { compact: true })} MAGI
        (single, {DEFAULT_YEAR}).
        <Cite id="irs-roth-ira" /> The workaround is two legal steps that have no income limit:
      </p>
      <ol>
        <li>
          Contribute {usd(l.ira)} as a <em>non-deductible</em> contribution to a Traditional IRA.
        </li>
        <li>Convert that Traditional IRA to a Roth IRA (usually the next business day).</li>
        <li>
          Report the non-deductible basis on <strong>IRS Form 8606</strong> at tax time so you aren't taxed twice.
          <Cite id="irs-form-8606" />
        </li>
      </ol>

      <h2>Watch out for the pro-rata rule</h2>
      <p>
        <Fact /> You cannot cherry-pick just the new non-deductible dollars when converting. The IRS treats all of your Traditional, SEP, and SIMPLE IRAs as one big
        bucket on December 31 and taxes your conversion proportionally.
        <Cite id="irs-form-8606" />
        <Cite id="bogleheads-backdoor" />
      </p>

      <ProRataExample />

      <Block kind="strategy">
        Have a leftover Traditional IRA from an old job? Check if your current 401(k) accepts "reverse rollovers" — moving that pre-tax IRA into your 401(k) clears your
        IRA balance to $0 before December 31 and makes the Backdoor Roth clean.
      </Block>

      <KeyPoints
        items={[
          `Mega backdoor room = ${usd(l.total415c)} − your deferral − employer match ($36,750 at Google in 2027).`,
          'Turn on automatic in-plan Roth conversion so after-tax money does not accumulate taxable earnings.',
          'Backdoor Roth IRA: non-deductible Traditional IRA → convert to Roth → file Form 8606.',
          'Keep Traditional/SEP/SIMPLE IRA balances at $0 on Dec 31 to avoid the pro-rata tax.',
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
  sources: ['irs-415c', 'bogleheads-mega', 'skloff-google', 'irs-notice-2014-54', 'irs-roth-ira', 'irs-form-8606', 'bogleheads-backdoor'],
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
