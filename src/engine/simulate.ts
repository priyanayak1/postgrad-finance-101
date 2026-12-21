import { CALIFORNIA, CA_MHST_RATE, CA_MHST_THRESHOLD } from '../data/tax/california'
import type { Company, HealthPlan } from '../data/companies'
import { ADDL_MEDICARE_RATE, ADDL_MEDICARE_THRESHOLD, FEDERAL, MEDICARE_RATE, SS_RATE } from '../data/tax/federal'
import type { Filing } from '../data/tax/federal'
import { STATES } from '../data/tax/states'
import { catchUpFor, LIMITS } from '../data/limits'
import type { TaxYear } from '../data/limits'
import { bracketTax, marginalRate } from './tax'

export interface SimInput {
  company: Company
  year: TaxYear
  state: string
  filing: Filing
  age: number
  tenureYears: number
  base: number
  bonus: number
  rsu: number
  healthPlan: HealthPlan
  /** Fractions (0–1) of cash pay (base + bonus). */
  pretaxPct: number
  rothPct: number
  afterTaxPct: number
  autoConvert: boolean
  /** Employee HSA dollars per year (capped automatically). */
  hsa: number
  /** IRA dollars per year. */
  ira: number
  backdoor: boolean
  /** Existing pre-tax IRA balance (triggers the pro-rata rule on a backdoor). */
  preTaxIraBalance: number
  years: number
  returnRate: number
  inflation: number
}

export interface Projection {
  year: number
  preTax: number
  roth: number
  hsa: number
  afterTax: number
}

export interface SimResult {
  limits: (typeof LIMITS)[TaxYear]
  cashPay: number
  grossComp: number
  eligiblePay: number
  catchUp: number
  deferralLimit: number
  pretax: number
  roth: number
  deferral: number
  match: number
  maxMatch: number
  afterTax: number
  megaRoom: number
  hsaEligible: boolean
  hsaLimit: number
  hsaEmployee: number
  hsaEmployer: number
  ira: number
  iraTaxablePortion: number
  rothIraDirectAllowed: number
  federalWages: number
  federalTaxable: number
  federalTax: number
  federalMarginal: number
  ss: number
  medicare: number
  stateWages: number
  stateTaxable: number
  stateTax: number
  stateMarginal: number
  stateEstimated: boolean
  stateNone: boolean
  sdi: number
  totalTax: number
  takeHome: number
  rsuWithheldFed: number
  rsuGapFed: number
  rsuWithheldState: number
  rsuGapState: number
  savingsRate: number
  projection: Projection[]
  notes: { kind: 'fact' | 'strategy' | 'warn'; text: string }[]
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

/** Roth IRA direct-contribution limit after the MAGI phase-out. */
export function rothIraAllowed(year: TaxYear, filing: Filing, magi: number, age: number): number {
  const l = LIMITS[year]
  const full = l.ira + (age >= 50 ? l.iraCatchUp : 0)
  const [lo, hi] = filing === 'single' ? l.rothPhaseSingle : l.rothPhaseMarried
  if (magi <= lo) return full
  if (magi >= hi) return 0
  return Math.round((full * (hi - magi)) / (hi - lo) / 10) * 10
}

/** Space left for after-tax (mega backdoor) money under §415(c). Catch-up sits outside the limit. */
export function megaBackdoorRoom(year: TaxYear, deferralExCatchUp: number, match: number): number {
  return Math.max(0, LIMITS[year].total415c - deferralExCatchUp - match)
}

export function simulate(i: SimInput): SimResult {
  const l = LIMITS[i.year]
  const notes: SimResult['notes'] = []
  const cashPay = i.base + i.bonus
  const grossComp = cashPay + i.rsu
  const eligiblePay = Math.min(cashPay, l.compLimit)

  // ---- 401(k) employee deferrals
  const catchUp = catchUpFor(i.year, i.age)
  const deferralLimit = l.employee401k + catchUp
  const pretax = clamp(i.pretaxPct * eligiblePay, 0, deferralLimit)
  const roth = clamp(i.rothPct * eligiblePay, 0, deferralLimit - pretax)
  const deferral = pretax + roth
  const catchUpUsed = Math.max(0, deferral - l.employee401k)

  // ---- employer match (cannot exceed what fits under 415(c))
  const matchIn = { year: i.year, basePay: Math.min(i.base, l.compLimit), tenureYears: i.tenureYears, age: i.age }
  const match = Math.min(i.company.match({ ...matchIn, deferral }), l.total415c - (deferral - catchUpUsed))
  const maxMatch = i.company.match({ ...matchIn, deferral: deferralLimit })

  // ---- after-tax (mega backdoor)
  const megaRoom = i.company.afterTax ? megaBackdoorRoom(i.year, deferral - catchUpUsed, match) : 0
  const afterTax = clamp(i.afterTaxPct * eligiblePay, 0, megaRoom)

  // ---- HSA
  const hsaEligible = i.healthPlan !== 'ppo'
  const family = i.healthPlan === 'hdhpFamily'
  const hsaLimit = hsaEligible ? (family ? l.hsaFamily : l.hsaSelf) + (i.age >= 55 ? l.hsaCatchUp : 0) : 0
  const hsaEmployer = hsaEligible ? Math.min(i.company.hsaEmployer[family ? 'family' : 'self'], hsaLimit) : 0
  const hsaEmployee = hsaEligible ? clamp(i.hsa, 0, hsaLimit - hsaEmployer) : 0

  // ---- federal income tax
  const federalWages = grossComp - pretax - hsaEmployee
  const std = i.filing === 'single' ? l.stdSingle : l.stdMarried
  const federalTaxable = Math.max(0, federalWages - std)
  const fed = FEDERAL[i.year][i.filing]
  const federalTax = bracketTax(federalTaxable, fed)
  const federalMarginal = marginalRate(federalTaxable, fed)

  // ---- FICA (401k deferrals are still FICA wages; payroll HSA is not)
  const ficaWages = grossComp - hsaEmployee
  const ss = SS_RATE * Math.min(ficaWages, l.ssWageBase)
  const medicare = MEDICARE_RATE * ficaWages + ADDL_MEDICARE_RATE * Math.max(0, ficaWages - ADDL_MEDICARE_THRESHOLD[i.filing])

  // ---- state
  let stateWages = federalWages
  let stateTaxable = 0
  let stateTax = 0
  let stateMarginal = 0
  let sdi = 0
  let stateEstimated = false
  let stateNone = false
  if (i.state === 'CA') {
    const ca = CALIFORNIA[i.year]
    // California taxes HSA money: employee payroll HSA and the employer contribution are added back.
    stateWages = grossComp - pretax + hsaEmployer
    stateTaxable = Math.max(0, stateWages - ca.std[i.filing])
    const b = ca.brackets[i.filing]
    stateTax = Math.max(0, bracketTax(stateTaxable, b) - ca.exemptionCredit[i.filing])
    stateTax += CA_MHST_RATE * Math.max(0, stateTaxable - CA_MHST_THRESHOLD)
    stateMarginal = marginalRate(stateTaxable, b) + (stateTaxable > CA_MHST_THRESHOLD ? CA_MHST_RATE : 0)
    sdi = ca.sdiRate * grossComp
    stateEstimated = ca.estimated
  } else {
    const st = STATES[i.year][i.state]
    if (!st || st.none) {
      stateNone = true
    } else {
      stateTaxable = Math.max(0, stateWages - st.std[i.filing] - st.exemption[i.filing])
      stateTax = Math.max(0, bracketTax(stateTaxable, st.brackets[i.filing]) - st.credit[i.filing])
      stateMarginal = marginalRate(stateTaxable, st.brackets[i.filing])
      stateEstimated = st.estimated
    }
  }

  // ---- IRA / backdoor
  const iraMax = l.ira + (i.age >= 50 ? l.iraCatchUp : 0)
  const ira = clamp(i.ira, 0, iraMax)
  const rothIraDirectAllowed = rothIraAllowed(i.year, i.filing, federalWages, i.age)
  const iraTaxablePortion = i.backdoor && i.preTaxIraBalance > 0 ? ira * (i.preTaxIraBalance / (i.preTaxIraBalance + ira)) : 0

  const totalTax = federalTax + ss + medicare + stateTax + sdi
  const takeHome = grossComp - totalTax - pretax - roth - afterTax - hsaEmployee - ira

  // ---- RSU withholding gap (supplemental wages: flat 22% federal up to $1M, 37% above; CA 10.23%)
  const supp = i.bonus + i.rsu
  const fedSuppRate = (x: number) => 0.22 * Math.min(x, 1e6) + 0.37 * Math.max(0, x - 1e6)
  const rsuWithheldFed = supp > 0 ? (fedSuppRate(supp) * i.rsu) / supp : 0
  const rsuGapFed = Math.max(0, federalMarginal * i.rsu - rsuWithheldFed)
  const rsuWithheldState = i.state === 'CA' ? 0.1023 * i.rsu : 0
  const rsuGapState = i.state === 'CA' ? Math.max(0, stateMarginal * i.rsu - rsuWithheldState) : 0

  const yearlySaved = pretax + roth + match + afterTax + hsaEmployee + hsaEmployer + ira
  const savingsRate = grossComp > 0 ? yearlySaved / grossComp : 0

  // ---- projection in today's dollars (contributions held constant in real terms)
  const real = (1 + i.returnRate) / (1 + i.inflation) - 1
  const rothYearly = roth + (i.autoConvert ? afterTax : 0) + (i.backdoor || rothIraDirectAllowed >= ira ? ira : 0)
  const preYearly = pretax + match
  const afterYearly = i.autoConvert ? 0 : afterTax
  const projection: Projection[] = [{ year: 0, preTax: 0, roth: 0, hsa: 0, afterTax: 0 }]
  let p = projection[0]
  for (let y = 1; y <= i.years; y++) {
    p = {
      year: y,
      preTax: p.preTax * (1 + real) + preYearly,
      roth: p.roth * (1 + real) + rothYearly,
      hsa: p.hsa * (1 + real) + hsaEmployee + hsaEmployer,
      afterTax: p.afterTax * (1 + real) + afterYearly,
    }
    projection.push(p)
  }

  // ---- notes
  if (match < maxMatch - 1)
    notes.push({ kind: 'warn', text: `You are leaving $${Math.round(maxMatch - match).toLocaleString()} of employer match on the table. Raise your 401(k) contribution to collect it.` })
  if (catchUpUsed > 0 && cashPay > l.rothCatchUpWageThreshold)
    notes.push({ kind: 'fact', text: 'Because your prior-year wages are likely above the SECURE 2.0 threshold, catch-up contributions must go in as Roth.' })
  if (i.company.afterTax && afterTax < megaRoom - 1 && deferral >= l.employee401k)
    notes.push({ kind: 'strategy', text: `You have $${Math.round(megaRoom - afterTax).toLocaleString()} of unused mega backdoor room. If cash flow allows, after-tax + Roth conversion lets this grow tax-free.` })
  if (afterTax > 0 && !i.autoConvert)
    notes.push({ kind: 'warn', text: 'After-tax money that is not converted grows taxable. Turn on in-plan Roth conversion so earnings are not taxed later.' })
  if (hsaEligible && hsaEmployee < hsaLimit - hsaEmployer - 1)
    notes.push({ kind: 'strategy', text: 'An HSA is triple tax-advantaged federally. Many people max it before extra 401(k) dollars.' })
  if (i.state === 'CA' && hsaEligible && hsaEmployee + hsaEmployer > 0)
    notes.push({ kind: 'fact', text: 'California does not recognize HSAs: your HSA contributions are added back to state wages, and HSA earnings are taxed by CA each year.' })
  if (ira > 0 && rothIraDirectAllowed < ira && !i.backdoor)
    notes.push({ kind: 'warn', text: `At this income your direct Roth IRA limit is $${rothIraDirectAllowed.toLocaleString()}. Use the backdoor Roth (contribute non-deductible, then convert).` })
  if (iraTaxablePortion > 0)
    notes.push({ kind: 'warn', text: `Pro-rata rule: about $${Math.round(iraTaxablePortion).toLocaleString()} of your conversion would be taxable because of your existing pre-tax IRA balance. Rolling that balance into your 401(k) first avoids this.` })
  if (rsuGapFed + rsuGapState > 500)
    notes.push({ kind: 'warn', text: `RSU withholding gap: your vests are withheld at 22% federal${i.state === 'CA' ? ' and 10.23% CA' : ''}, but your marginal rate is higher. Set aside about $${Math.round(rsuGapFed + rsuGapState).toLocaleString()} for April or adjust your W-4.` })
  if (stateEstimated)
    notes.push({ kind: 'fact', text: `${i.year} state brackets are estimated from the prior year (official tables not yet published).` })

  return {
    limits: l, cashPay, grossComp, eligiblePay, catchUp, deferralLimit, pretax, roth, deferral, match, maxMatch,
    afterTax, megaRoom, hsaEligible, hsaLimit, hsaEmployee, hsaEmployer, ira, iraTaxablePortion, rothIraDirectAllowed,
    federalWages, federalTaxable, federalTax, federalMarginal, ss, medicare, stateWages, stateTaxable, stateTax,
    stateMarginal, stateEstimated, stateNone, sdi, totalTax, takeHome, rsuWithheldFed, rsuGapFed, rsuWithheldState,
    rsuGapState, savingsRate, projection, notes,
  }
}
