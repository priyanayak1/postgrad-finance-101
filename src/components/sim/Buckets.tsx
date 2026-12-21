import { Container } from '../figure/Container'
import { Legend } from '../lesson/blocks'
import type { SimResult } from '../../engine/simulate'
import { usd } from '../../lib/format'

/** Fig S.2 — every retirement container with its legal limit. */
export function Buckets({ r, autoConvert, backdoor }: { r: SimResult; autoConvert: boolean; backdoor: boolean }) {
  const l = r.limits
  const catchUpUsed = Math.max(0, r.deferral - l.employee401k)
  const inside = r.deferral - catchUpUsed + r.match + r.afterTax
  return (
    <div>
      <div className="sim-buckets">
        <div className="sim-bucket-main">
          <Container
            title="Total 401(k) — §415(c)"
            segments={[
              { value: r.pretax - Math.min(r.pretax, catchUpUsed), fill: 'var(--c-pretax)', label: 'Pre-tax' },
              { value: r.roth - Math.max(0, catchUpUsed - r.pretax), fill: 'var(--c-roth)', label: 'Roth' },
              { value: r.match, fill: 'url(#hatch-employer)', label: 'Employer match' },
              { value: r.afterTax, fill: autoConvert ? 'var(--c-aftertax)' : 'url(#cross-taxable)', label: autoConvert ? 'After-tax → Roth' : 'After-tax (unconverted)' },
            ]}
            limit={l.total415c}
            limitLabel="total limit"
            scaleMax={l.total415c * 1.12}
            width={230}
            height={300}
            subtitle={`${usd(inside)} of ${usd(l.total415c)}${catchUpUsed > 0 ? ` + ${usd(catchUpUsed)} catch-up` : ''}`}
          />
        </div>
        <Container
          title="Your deferrals"
          segments={[
            { value: r.pretax, fill: 'var(--c-pretax)', label: 'Pre-tax' },
            { value: r.roth, fill: 'var(--c-roth)', label: 'Roth' },
          ]}
          limit={r.deferralLimit}
          scaleMax={Math.max(r.deferralLimit, 1) * 1.15}
          width={150}
          height={300}
          subtitle={`${usd(r.deferral)} / ${usd(r.deferralLimit)}`}
        />
        <Container
          title="HSA"
          segments={[
            { value: r.hsaEmployee, fill: 'var(--c-hsa)', label: 'You' },
            { value: r.hsaEmployer, fill: 'url(#hatch-employer)', label: 'Employer' },
          ]}
          limit={r.hsaEligible ? r.hsaLimit : undefined}
          scaleMax={Math.max(r.hsaLimit, l.hsaSelf) * 1.15}
          width={140}
          height={300}
          subtitle={r.hsaEligible ? `${usd(r.hsaEmployee + r.hsaEmployer)} / ${usd(r.hsaLimit)}` : 'needs HSA plan'}
        />
        <Container
          title={backdoor ? 'Backdoor Roth IRA' : 'IRA'}
          segments={[{ value: r.ira, fill: 'var(--c-ira)', label: 'IRA' }]}
          limit={l.ira}
          scaleMax={l.ira * 1.15}
          width={140}
          height={300}
          subtitle={`${usd(r.ira)} / ${usd(l.ira)}`}
        />
      </div>
      <Legend
        items={[
          { label: 'Pre-tax', fill: 'var(--c-pretax)' },
          { label: 'Roth', fill: 'var(--c-roth)' },
          { label: 'Employer money', fill: 'url(#hatch-employer)' },
          { label: 'After-tax → Roth (mega backdoor)', fill: 'var(--c-aftertax)' },
          { label: 'HSA', fill: 'var(--c-hsa)' },
          { label: 'IRA', fill: 'var(--c-ira)' },
        ]}
      />
    </div>
  )
}
