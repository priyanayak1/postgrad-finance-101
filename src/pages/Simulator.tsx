import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { LineCat } from '../components/cat/LineCat'
import { CiteContext, Figure } from '../components/lesson/blocks'
import { Buckets } from '../components/sim/Buckets'
import { GrowthChart } from '../components/sim/GrowthChart'
import { Waterfall } from '../components/sim/Waterfall'
import type { Period } from '../components/sim/Waterfall'
import { Segmented, Slider, YearToggle } from '../components/widgets/controls'
import { COMPANIES, COMPANY_BY_ID, customCompany } from '../data/companies'
import type { HealthPlan } from '../data/companies'
import { DEFAULT_YEAR } from '../data/limits'
import type { TaxYear } from '../data/limits'
import { SOURCES } from '../data/sources'
import type { Filing } from '../data/tax/federal'
import { STATE_LIST } from '../data/tax/states'
import { simulate } from '../engine/simulate'
import { href } from '../lib/router'
import { pct, usd } from '../lib/format'

/** All inputs live only in React state — never persisted, never sent. */
interface Form {
  companyId: string
  customRate: number
  customUpTo: number
  customHsaSelf: number
  customHsaFamily: number
  year: TaxYear
  state: string
  filing: Filing
  age: number
  tenureYears: number
  base: number
  bonus: number
  rsu: number
  healthPlan: HealthPlan
  pretaxPct: number
  rothPct: number
  afterTaxPct: number
  autoConvert: boolean
  hsa: number
  ira: number
  backdoor: boolean
  preTaxIraBalance: number
  years: number
  returnRate: number
  inflation: number
}

/** A typical Google L3 new-grad offer in the Bay Area (approximate, from public Levels.fyi data). */
const GOOGLE_CA: Form = {
  companyId: 'google',
  customRate: 0.5,
  customUpTo: 0.06,
  customHsaSelf: 0,
  customHsaFamily: 0,
  year: DEFAULT_YEAR,
  state: 'CA',
  filing: 'single',
  age: 23,
  tenureYears: 0,
  base: 155000,
  bonus: 23250,
  rsu: 45000,
  healthPlan: 'hdhpSelf',
  pretaxPct: 0.1, // Google auto-enrolls new hires at 10% pre-tax
  rothPct: 0,
  afterTaxPct: 0,
  autoConvert: true,
  hsa: 0,
  ira: 0,
  backdoor: false,
  preTaxIraBalance: 0,
  years: 30,
  returnRate: 0.07,
  inflation: 0.03,
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="sim-field">
      <label>
        <span className="sim-label">{label}</span>
        {children}
      </label>
      {hint ? <div className="small muted">{hint}</div> : null}
    </div>
  )
}

function Money({ value, onChange, step = 1000, max }: { value: number; onChange: (v: number) => void; step?: number; max?: number }) {
  return (
    <span className="sim-money">
      <span aria-hidden="true">$</span>
      <input type="number" inputMode="numeric" min={0} max={max} step={step} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))} />
    </span>
  )
}

export function Simulator({ preset }: { preset?: string }) {
  void preset // every preset currently starts from Google + California
  const [f, setF] = useState<Form>(GOOGLE_CA)
  const [period, setPeriod] = useState<Period>('year')
  const set = <K extends keyof Form>(k: K) => (v: Form[K]) => setF((prev) => ({ ...prev, [k]: v }))

  const company = useMemo(
    () =>
      f.companyId === 'custom'
        ? customCompany({ rate: f.customRate, upToPct: f.customUpTo, hsaSelf: f.customHsaSelf, hsaFamily: f.customHsaFamily })
        : COMPANY_BY_ID[f.companyId],
    [f.companyId, f.customRate, f.customUpTo, f.customHsaSelf, f.customHsaFamily],
  )

  const r = useMemo(() => simulate({ ...f, company }), [f, company])
  const stateName = STATE_LIST.find((s) => s.code === f.state)?.name ?? f.state
  const cash = Math.min(f.base + f.bonus, r.limits.compLimit)
  const maxPctFor = (dollars: number) => (cash > 0 ? Math.min(1, Math.ceil((dollars / cash) * 1000) / 1000) : 0)

  const quick = {
    maxMatch: () => {
      // smallest deferral that earns the full match
      let lo = 0
      let hi = r.deferralLimit
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2
        const m = company.match({ year: f.year, deferral: mid, basePay: Math.min(f.base, r.limits.compLimit), tenureYears: f.tenureYears, age: f.age })
        if (m >= r.maxMatch - 0.5) hi = mid
        else lo = mid
      }
      setF((p) => ({ ...p, pretaxPct: maxPctFor(hi), rothPct: 0 }))
    },
    maxDeferral: () => setF((p) => ({ ...p, pretaxPct: maxPctFor(r.deferralLimit), rothPct: 0 })),
    maxMega: () => setF((p) => ({ ...p, afterTaxPct: maxPctFor(r.megaRoom + r.afterTax), autoConvert: true })),
    maxHsa: () => setF((p) => ({ ...p, hsa: Math.max(0, r.hsaLimit - r.hsaEmployer) })),
    reset: () => setF(GOOGLE_CA),
  }

  const empMax401 = r.maxMatch
  const empMaxHsa = f.healthPlan === 'hdhpFamily' ? company.hsaEmployer.family : company.hsaEmployer.self
  const missed = Math.max(0, empMax401 - r.match) + Math.max(0, empMaxHsa - r.hsaEmployer)

  return (
    <CiteContext.Provider value={company.sources}>
      <header className="lesson-head">
        <div>
          <p className="lesson-kicker">Simulator · estimates only</p>
          <h1>Where does my paycheck go?</h1>
          <p className="muted" style={{ margin: '0.5rem 0 0', maxWidth: '40rem' }}>
            Start from a typical Google new-grad offer in California, then make it yours. Every number updates live.
          </p>
        </div>
        <LineCat mood={missed > 1 ? 'idle' : 'happy'} size={78} />
      </header>

      <div className="sim-privacy" role="note">
        <strong>Private by design.</strong> Nothing you type here is saved or sent anywhere — not even to this browser's storage. Refresh and it resets. Educational
        estimate only, not financial or tax advice.
      </div>

      <div className="sim">
        <form className="sim-form" onSubmit={(e) => e.preventDefault()} aria-label="Simulator inputs">
          <fieldset>
            <legend>Your job</legend>
            <Field label="Company">
              <select value={f.companyId} onChange={(e) => set('companyId')(e.target.value)}>
                {COMPANIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                <option value="custom">Custom employer…</option>
              </select>
            </Field>
            {f.companyId === 'custom' && (
              <div className="sim-custom">
                <Slider label="Match rate" value={f.customRate} min={0} max={1} step={0.05} onChange={set('customRate')} format={(v) => pct(v, 0)} />
                <Slider label="…of the first" value={f.customUpTo} min={0} max={0.1} step={0.005} onChange={set('customUpTo')} format={(v) => `${pct(v)} of base`} />
                <Field label="Employer HSA (self)">
                  <Money value={f.customHsaSelf} onChange={set('customHsaSelf')} step={250} />
                </Field>
                <Field label="Employer HSA (family)">
                  <Money value={f.customHsaFamily} onChange={set('customHsaFamily')} step={250} />
                </Field>
              </div>
            )}
            <div className="sim-row">
              <Field label="Tax year">
                <YearToggle year={f.year} onChange={set('year')} />
              </Field>
              <Field label="Filing status">
                <Segmented
                  label="Filing status"
                  value={f.filing}
                  onChange={set('filing')}
                  options={[
                    { value: 'single', label: 'Single' },
                    { value: 'married', label: 'Married (joint)' },
                  ]}
                />
              </Field>
            </div>
            <Field label="State">
              <select value={f.state} onChange={(e) => set('state')(e.target.value)}>
                {STATE_LIST.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="sim-row">
              <Field label="Age">
                <input type="number" min={18} max={80} value={f.age} onChange={(e) => set('age')(Number(e.target.value) || 0)} />
              </Field>
              <Field label="Years at company">
                <input type="number" min={0} max={40} value={f.tenureYears} onChange={(e) => set('tenureYears')(Number(e.target.value) || 0)} />
              </Field>
            </div>
            <Field label="Base salary">
              <Money value={f.base} onChange={set('base')} />
            </Field>
            <div className="sim-row">
              <Field label="Bonus">
                <Money value={f.bonus} onChange={set('bonus')} />
              </Field>
              <Field label="RSUs vesting this year">
                <Money value={f.rsu} onChange={set('rsu')} />
              </Field>
            </div>
            <Field label="Health plan">
              <select value={f.healthPlan} onChange={(e) => set('healthPlan')(e.target.value as HealthPlan)}>
                {company.healthPlans.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.label}
                  </option>
                ))}
              </select>
            </Field>
          </fieldset>

          <fieldset>
            <legend>Your choices</legend>
            <Slider label="Pre-tax 401(k)" value={f.pretaxPct} min={0} max={0.5} step={0.005} onChange={set('pretaxPct')} format={(v) => `${pct(v)} · ${usd(r.pretax)}`} />
            <Slider label="Roth 401(k)" value={f.rothPct} min={0} max={0.5} step={0.005} onChange={set('rothPct')} format={(v) => `${pct(v)} · ${usd(r.roth)}`} />
            {company.afterTax && (
              <Slider
                label="After-tax 401(k)"
                value={f.afterTaxPct}
                min={0}
                max={0.5}
                step={0.005}
                onChange={set('afterTaxPct')}
                format={(v) => `${pct(v)} · ${usd(r.afterTax)}`}
                hint={`Mega backdoor room left: ${usd(Math.max(0, r.megaRoom - r.afterTax))}`}
              />
            )}
            <label className="sim-check">
              <input type="checkbox" checked={f.autoConvert} onChange={(e) => set('autoConvert')(e.target.checked)} /> Convert after-tax money to Roth
            </label>
            <div className="sim-quick" aria-label="Quick fills">
              <button type="button" onClick={quick.maxMatch}>
                Get full match
              </button>
              <button type="button" onClick={quick.maxDeferral}>
                Max 401(k)
              </button>
              {company.afterTax && (
                <button type="button" onClick={quick.maxMega}>
                  Max mega backdoor
                </button>
              )}
              {r.hsaEligible && (
                <button type="button" onClick={quick.maxHsa}>
                  Max HSA
                </button>
              )}
            </div>
            {r.hsaEligible && (
              <Field label="HSA — your contribution / year" hint={`Limit ${usd(r.hsaLimit)} includes the employer's ${usd(r.hsaEmployer)}.`}>
                <Money value={f.hsa} onChange={set('hsa')} step={100} />
              </Field>
            )}
            <Field label="IRA contribution / year">
              <Money value={f.ira} onChange={set('ira')} step={500} />
            </Field>
            <label className="sim-check">
              <input type="checkbox" checked={f.backdoor} onChange={(e) => set('backdoor')(e.target.checked)} /> Use the backdoor Roth
            </label>
            {f.backdoor && (
              <Field label="Existing pre-tax IRA balance" hint="Triggers the pro-rata rule (Unit 6).">
                <Money value={f.preTaxIraBalance} onChange={set('preTaxIraBalance')} />
              </Field>
            )}
          </fieldset>

          <fieldset>
            <legend>Projection</legend>
            <Slider label="Years" value={f.years} min={5} max={45} onChange={set('years')} format={(v) => `${v} yrs`} />
            <Slider label="Return (assumed)" value={f.returnRate} min={0.02} max={0.1} step={0.005} onChange={set('returnRate')} format={(v) => pct(v)} hint={<span className="tag tag-strategy">Strategy</span>} />
            <Slider label="Inflation" value={f.inflation} min={0} max={0.06} step={0.005} onChange={set('inflation')} format={(v) => pct(v)} />
          </fieldset>
          <button type="button" className="btn-quiet" onClick={quick.reset}>
            Reset to Google · CA defaults
          </button>
        </form>

        <div className="sim-results">
          <div className="sim-kpis">
            <div>
              <span className="sim-kpi-label">Take-home / month</span>
              <span className="sim-kpi num">{usd(r.takeHome / 12)}</span>
              <span className="small muted">incl. RSU shares after tax</span>
            </div>
            <div>
              <span className="sim-kpi-label">Saved this year</span>
              <span className="sim-kpi num">{usd(r.pretax + r.roth + r.match + r.afterTax + r.hsaEmployee + r.hsaEmployer + r.ira)}</span>
              <span className="small muted">{pct(r.savingsRate)} of gross</span>
            </div>
            <div>
              <span className="sim-kpi-label">Total tax</span>
              <span className="sim-kpi num">{usd(r.totalTax)}</span>
              <span className="small muted">
                {pct(r.totalTax / Math.max(1, r.grossComp))} effective · {pct(r.federalMarginal + r.stateMarginal, 1)} marginal
              </span>
            </div>
            <div className={missed > 1 ? 'warn' : ''}>
              <span className="sim-kpi-label">Free money missed</span>
              <span className="sim-kpi num">{usd(missed)}</span>
              <span className="small muted">{missed > 1 ? 'see Fig S.3' : 'none — nice'}</span>
            </div>
          </div>

          <Figure n="S.1" title={`Paycheck waterfall — ${company.short}, ${stateName}, ${f.year}.`} sources={[]} wide>
            <div style={{ marginBottom: '0.5rem' }}>
              <Segmented
                label="Period"
                value={period}
                onChange={setPeriod}
                options={[
                  { value: 'year', label: 'Per year' },
                  { value: 'month', label: 'Per month' },
                  { value: 'paycheck', label: 'Per paycheck (26)' },
                ]}
              />
            </div>
            <Waterfall r={r} period={period} stateName={stateName} />
          </Figure>

          <Figure n="S.2" title={`Retirement containers and their ${f.year} limits.`} wide note="Dashed lines are legal limits. Hatched = employer money.">
            <Buckets r={r} autoConvert={f.autoConvert} backdoor={f.backdoor} />
          </Figure>

          <Figure n="S.3" title={`Employer money — what you get vs. the most ${company.short} offers.`} wide>
            <div className="table-scroll">
              <table className="data">
                <thead>
                  <tr>
                    <th>Benefit</th>
                    <th>Formula</th>
                    <th className="num">You get</th>
                    <th className="num">Max</th>
                    <th className="num">Missed</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>401(k) match</td>
                    <td className="small">{company.matchFormula}</td>
                    <td className="num">{usd(r.match)}</td>
                    <td className="num">{usd(empMax401)}</td>
                    <td className={`num ${empMax401 - r.match > 1 ? 'missed' : ''}`}>{usd(Math.max(0, empMax401 - r.match))}</td>
                  </tr>
                  <tr>
                    <td>HSA seed money</td>
                    <td className="small">{empMaxHsa > 0 ? `Requires the HSA-eligible plan` : 'None reported'}</td>
                    <td className="num">{usd(r.hsaEmployer)}</td>
                    <td className="num">{usd(empMaxHsa)}</td>
                    <td className={`num ${empMaxHsa - r.hsaEmployer > 1 ? 'missed' : ''}`}>{usd(Math.max(0, empMaxHsa - r.hsaEmployer))}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>Total employer money</td>
                    <td className="num">{usd(r.match + r.hsaEmployer)}</td>
                    <td className="num">{usd(empMax401 + empMaxHsa)}</td>
                    <td className="num">{usd(missed)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <dl className="sim-company">
              <dt>Vesting</dt>
              <dd>{company.vesting}</dd>
              <dt>Mega backdoor</dt>
              <dd>{company.autoConvert}</dd>
              <dt>Plan</dt>
              <dd>{company.recordkeeper}</dd>
              <dt>Equity</dt>
              <dd>{company.equity}</dd>
              {company.extras.length > 0 && (
                <>
                  <dt>Also</dt>
                  <dd>
                    <ul>
                      {company.extras.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  </dd>
                </>
              )}
            </dl>
            <p className="small muted">
              {company.verified === 'unverified' ? 'Not verified — ' : 'As publicly reported — '}verify in your benefits portal. Not affiliated with {company.short}.
              {company.sources.length > 0 && ' Sources: '}
              {company.sources.map((s, i) => (
                <span key={s}>
                  {i > 0 ? ', ' : ''}
                  <a href={SOURCES[s]?.url} target="_blank" rel="noopener noreferrer">
                    {SOURCES[s]?.publisher}
                  </a>
                </span>
              ))}
            </p>
          </Figure>

          {f.rsu > 0 && (
            <aside className={`block ${r.rsuGapFed + r.rsuGapState > 500 ? 'block-warn' : 'block-note'}`}>
              <span className="block-label">RSU tax gap</span>
              <div>
                <p>
                  Your {usd(f.rsu)} of RSUs are withheld at the flat supplemental rate: <span className="num">{usd(r.rsuWithheldFed)}</span> federal (22%)
                  {f.state === 'CA' ? (
                    <>
                      {' '}
                      + <span className="num">{usd(r.rsuWithheldState)}</span> CA (10.23%)
                    </>
                  ) : null}
                  . At your marginal rate ({pct(r.federalMarginal, 0)} federal{f.state === 'CA' ? ` + ${pct(r.stateMarginal)} CA` : ''}) you actually owe about{' '}
                  <span className="num">{usd(r.rsuWithheldFed + r.rsuGapFed + r.rsuWithheldState + r.rsuGapState)}</span>.
                </p>
                <p style={{ margin: 0 }}>
                  Likely shortfall in April: <strong className="num">{usd(r.rsuGapFed + r.rsuGapState)}</strong>. See <a href={href.unit(8)}>Unit 8</a>.
                </p>
              </div>
            </aside>
          )}

          <Figure n="S.4" title={`What these choices could grow to in ${f.years} years at ${pct(f.returnRate)} (${pct(f.inflation)} inflation).`} wide note="Contributions held constant in today's dollars. Not a prediction.">
            <GrowthChart data={r.projection} inflation={f.inflation} />
          </Figure>

          <section className="sim-notes" aria-label="Notes">
            <h2>Notes on your numbers</h2>
            {r.notes.length === 0 && <p className="muted">Nothing flagged. You're collecting all employer money and using your accounts well.</p>}
            <ul>
              {r.notes.map((n) => (
                <li key={n.text} className={`sim-note sim-note-${n.kind}`}>
                  <span className={`tag ${n.kind === 'strategy' ? 'tag-strategy' : 'tag-fact'}`}>{n.kind === 'warn' ? 'Check' : n.kind === 'strategy' ? 'Strategy' : 'Fact'}</span> {n.text}
                </li>
              ))}
            </ul>
            <p className="small muted">
              Simplified estimate: ignores local taxes, itemized deductions, credits, AMT and NIIT; RSUs are treated as wages at vest. {r.stateEstimated ? `${f.year} state brackets are estimated. ` : ''}
              Not financial or tax advice.
            </p>
          </section>
        </div>
      </div>
    </CiteContext.Provider>
  )
}
