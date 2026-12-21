import type { TaxYear } from './limits'
import { LIMITS } from './limits'

/**
 * Company presets. Benefits are as publicly reported (see `sources`) and change often —
 * always verify in your own benefits portal. No affiliation with any company.
 */
export type HealthPlan = 'hdhpSelf' | 'hdhpFamily' | 'ppo'

export interface MatchInput {
  year: TaxYear
  /** employee pre-tax + Roth deferrals for the year, including catch-up */
  deferral: number
  /** eligible base pay (capped at the 401(a)(17) comp limit by the caller) */
  basePay: number
  tenureYears: number
  age: number
}

export interface Company {
  id: string
  name: string
  short: string
  /** One-line description of the match formula, shown in the UI. */
  matchFormula: string
  match: (m: MatchInput) => number
  matchesCatchUp: boolean
  vesting: string
  afterTax: boolean
  autoConvert: string
  hsaEmployer: Record<'self' | 'family', number>
  healthPlans: { id: HealthPlan; label: string }[]
  recordkeeper: string
  equity: string
  extras: string[]
  verified: 'reported' | 'unverified'
  sources: string[]
}

const cap = (x: number, max: number) => Math.max(0, Math.min(x, max))

const GENERIC_PLANS: Company['healthPlans'] = [
  { id: 'hdhpSelf', label: 'HSA-eligible plan — self' },
  { id: 'hdhpFamily', label: 'HSA-eligible plan — family' },
  { id: 'ppo', label: 'PPO (no HSA)' },
]

export const COMPANIES: Company[] = [
  {
    id: 'google',
    name: 'Google (Alphabet)',
    short: 'Google',
    matchFormula: 'Greater of 100% of the first $3,000 or 50% of everything you defer, up to the IRS limit (catch-up included).',
    match: ({ year, deferral, age }) => {
      const l = LIMITS[year]
      const catchUp = age >= 60 && age <= 63 ? l.catchUp60to63 : age >= 50 ? l.catchUp50 : 0
      const eligible = cap(deferral, l.employee401k + catchUp)
      return Math.max(Math.min(eligible, 3000), eligible * 0.5)
    },
    matchesCatchUp: true,
    vesting: 'Immediate',
    afterTax: true,
    autoConvert: 'After-tax money can be converted to Roth in-plan (automatic or manual) or rolled to a Roth IRA.',
    hsaEmployer: { self: 1000, family: 2000 },
    healthPlans: [
      { id: 'hdhpSelf', label: 'gHIP (HSA plan) — self' },
      { id: 'hdhpFamily', label: 'gHIP (HSA plan) — family' },
      { id: 'ppo', label: 'PPO / EPO (no HSA)' },
    ],
    recordkeeper: 'Vanguard (Schwab PCRA brokerage window available)',
    equity: 'GSUs vest monthly after the first year; federal withholding 22% (37% above $1M of supplemental wages).',
    extras: [
      'Auto-enrolled at 10% pre-tax into a Vanguard Target Retirement fund — check your election on day 1.',
      'Health plan: gHIP via Anthem, HSA through HealthEquity.',
      'Long-term disability ~65% of base (cap ~$20k/mo); optional supplemental coverage.',
      'Basic life insurance ~3× base (cap ~$2.5M).',
      'Charitable gift match up to ~$10k/yr.',
      'Health FSA and dependent-care FSA available.',
    ],
    verified: 'reported',
    sources: ['levels-google', 'coldstream-google', 'skloff-google', 'google-careers-benefits'],
  },
  {
    id: 'meta',
    name: 'Meta',
    short: 'Meta',
    matchFormula: '50% of what you defer, up to the IRS limit.',
    match: ({ year, deferral }) => 0.5 * cap(deferral, LIMITS[year].employee401k),
    matchesCatchUp: false,
    vesting: 'Immediate',
    afterTax: true,
    autoConvert: 'After-tax contributions with in-plan Roth conversion (verify).',
    hsaEmployer: { self: 0, family: 0 },
    healthPlans: GENERIC_PLANS,
    recordkeeper: 'Verify in benefits portal',
    equity: 'RSUs vest quarterly.',
    extras: ['Check for HSA seed money in your enrollment materials.'],
    verified: 'reported',
    sources: ['levels-meta'],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    short: 'Microsoft',
    matchFormula: '50% of what you defer, up to the IRS limit.',
    match: ({ year, deferral }) => 0.5 * cap(deferral, LIMITS[year].employee401k),
    matchesCatchUp: false,
    vesting: 'Immediate',
    afterTax: true,
    autoConvert: 'Daily automatic in-plan Roth conversion of after-tax money is reported.',
    hsaEmployer: { self: 1000, family: 2000 },
    healthPlans: GENERIC_PLANS,
    recordkeeper: 'Fidelity (verify)',
    equity: 'RSUs; ESPP at a discount.',
    extras: ['ESPP lets you buy stock at a discount — sell-on-purchase is a common low-risk approach.'],
    verified: 'reported',
    sources: ['levels-microsoft'],
  },
  {
    id: 'apple',
    name: 'Apple',
    short: 'Apple',
    matchFormula: '50% / 75% / 100% of the first 6% of pay, by tenure (<2 yrs / 2–5 yrs / 5+ yrs).',
    match: ({ deferral, basePay, tenureYears }) => {
      const rate = tenureYears >= 5 ? 1 : tenureYears >= 2 ? 0.75 : 0.5
      return rate * Math.min(deferral, 0.06 * basePay)
    },
    matchesCatchUp: false,
    vesting: 'Immediate',
    afterTax: true,
    autoConvert: 'After-tax contributions reported; verify conversion options.',
    hsaEmployer: { self: 0, family: 0 },
    healthPlans: GENERIC_PLANS,
    recordkeeper: 'Verify in benefits portal',
    equity: 'RSUs; ESPP at a discount.',
    extras: ['ESPP available.'],
    verified: 'reported',
    sources: ['levels-apple'],
  },
  {
    id: 'netflix',
    name: 'Netflix',
    short: 'Netflix',
    matchFormula: '100% of the first 4% of base pay.',
    match: ({ deferral, basePay }) => Math.min(deferral, 0.04 * basePay),
    matchesCatchUp: false,
    vesting: 'Immediate',
    afterTax: true,
    autoConvert: 'Verify in benefits portal.',
    hsaEmployer: { self: 0, family: 0 },
    healthPlans: GENERIC_PLANS,
    recordkeeper: 'Verify in benefits portal',
    equity: 'Pay is mostly cash; employees choose a cash vs. stock-option mix.',
    extras: ['Netflix lets you choose how much of your pay comes as stock options.'],
    verified: 'reported',
    sources: ['levels-netflix'],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    short: 'Amazon',
    matchFormula: '50% of the first 4% of base pay.',
    match: ({ deferral, basePay }) => 0.5 * Math.min(deferral, 0.04 * basePay),
    matchesCatchUp: false,
    vesting: '3-year cliff (match is forfeited if you leave earlier)',
    afterTax: true,
    autoConvert: 'Verify in benefits portal.',
    hsaEmployer: { self: 0, family: 0 },
    healthPlans: GENERIC_PLANS,
    recordkeeper: 'Fidelity (verify)',
    equity: 'RSUs back-loaded: 5% / 15% / 40% / 40% over 4 years.',
    extras: ['Back-loaded RSU vesting means year 1–2 pay leans on sign-on bonuses.'],
    verified: 'reported',
    sources: ['levels-amazon'],
  },
  {
    id: 'nvidia',
    name: 'Nvidia',
    short: 'Nvidia',
    matchFormula: 'Not verified — enter your own match below or use Custom.',
    match: () => 0,
    matchesCatchUp: false,
    vesting: 'Verify in benefits portal',
    afterTax: true,
    autoConvert: 'Verify in benefits portal.',
    hsaEmployer: { self: 3000, family: 3000 },
    healthPlans: GENERIC_PLANS,
    recordkeeper: 'Verify in benefits portal',
    equity: 'RSUs; ESPP at a discount.',
    extras: ['HSA employer contribution reported around $3,000.', 'Concentration risk: see Unit 10.'],
    verified: 'unverified',
    sources: ['levels-nvidia'],
  },
]

export interface CustomMatch {
  rate: number // e.g. 0.5
  upToPct: number // e.g. 0.06 of base
  hsaSelf: number
  hsaFamily: number
}

export function customCompany(c: CustomMatch): Company {
  return {
    id: 'custom',
    name: 'Custom employer',
    short: 'Custom',
    matchFormula: `${Math.round(c.rate * 100)}% of the first ${Math.round(c.upToPct * 100)}% of base pay.`,
    match: ({ deferral, basePay }) => c.rate * Math.min(deferral, c.upToPct * basePay),
    matchesCatchUp: false,
    vesting: 'You tell us',
    afterTax: true,
    autoConvert: 'Check whether your plan allows after-tax contributions and in-plan Roth conversion.',
    hsaEmployer: { self: c.hsaSelf, family: c.hsaFamily },
    healthPlans: GENERIC_PLANS,
    recordkeeper: '—',
    equity: '—',
    extras: [],
    verified: 'unverified',
    sources: [],
  }
}

export const COMPANY_BY_ID: Record<string, Company> = Object.fromEntries(COMPANIES.map((c) => [c.id, c]))
