import { describe, expect, it } from 'vitest'
import { COMPANY_BY_ID } from '../data/companies'
import { CALIFORNIA } from '../data/tax/california'
import { FEDERAL } from '../data/tax/federal'
import { bracketTax, marginalRate } from './tax'
import { megaBackdoorRoom, rothIraAllowed, simulate } from './simulate'
import type { SimInput } from './simulate'

const google = COMPANY_BY_ID.google
const gm = (deferral: number, age = 30, year: 2025 | 2026 | 2027 = 2027) =>
  google.match({ year, deferral, basePay: 200000, tenureYears: 1, age })

const base: SimInput = {
  company: google, year: 2027, state: 'CA', filing: 'single', age: 24, tenureYears: 0,
  base: 150000, bonus: 0, rsu: 0, healthPlan: 'ppo', pretaxPct: 0, rothPct: 0, afterTaxPct: 0,
  autoConvert: true, hsa: 0, ira: 0, backdoor: false, preTaxIraBalance: 0, years: 10, returnRate: 0.07, inflation: 0.03,
}

describe('bracket math', () => {
  it('federal 2027 single at $100k taxable', () => {
    expect(bracketTax(100000, FEDERAL[2027].single)).toBeCloseTo(16541.5, 1)
    expect(marginalRate(100000, FEDERAL[2027].single)).toBe(0.22)
  })
  it('CA 2026 single at $100k taxable', () => {
    expect(bracketTax(100000, CALIFORNIA[2026].brackets.single)).toBeCloseTo(5617.56, 1)
  })
  it('zero and negative income', () => {
    expect(bracketTax(0, FEDERAL[2027].single)).toBe(0)
    expect(bracketTax(-5, FEDERAL[2027].single)).toBe(0)
  })
})

describe('Google match', () => {
  it('maxing $25.5k in 2027 earns $12,750', () => expect(gm(25500)).toBe(12750))
  it('$4k earns $3k (100% of first $3k beats 50%)', () => expect(gm(4000)).toBe(3000))
  it('$2k earns $2k', () => expect(gm(2000)).toBe(2000))
  it('age 55 contributing $34k earns $17k (catch-up matched)', () => expect(gm(34000, 55)).toBe(17000))
  it('match stops at the limit for under-50s', () => expect(gm(40000)).toBe(12750))
  it('2025 limit', () => expect(gm(23500, 30, 2025)).toBe(11750))
})

describe('mega backdoor', () => {
  it('Google 2027 room is $36,750', () => expect(megaBackdoorRoom(2027, 25500, 12750)).toBe(36750))
  it('simulate caps after-tax at the room', () => {
    const r = simulate({ ...base, base: 400000, pretaxPct: 0.1, afterTaxPct: 0.5 })
    expect(r.deferral).toBe(25500)
    expect(r.match).toBe(12750)
    expect(r.afterTax).toBe(36750)
    expect(r.deferral + r.match + r.afterTax).toBe(75000)
  })
})

describe('California specifics', () => {
  it('adds HSA money back to state wages', () => {
    const r = simulate({ ...base, healthPlan: 'hdhpSelf', hsa: 3500 })
    expect(r.hsaEmployer).toBe(1000)
    expect(r.hsaEmployee).toBe(3500)
    expect(r.federalWages).toBe(150000 - 3500)
    expect(r.stateWages).toBe(150000 + 1000)
  })
  it('HSA employee amount is capped at limit minus employer', () => {
    const r = simulate({ ...base, healthPlan: 'hdhpSelf', hsa: 9999 })
    expect(r.hsaEmployee).toBe(3500)
  })
  it('SDI is 1.4% with no wage cap in 2027', () => {
    expect(simulate({ ...base, base: 500000 }).sdi).toBeCloseTo(7000, 5)
  })
  it('pre-tax 401(k) reduces CA wages', () => {
    const r = simulate({ ...base, pretaxPct: 0.1 })
    expect(r.stateWages).toBe(135000)
  })
})

describe('year toggle', () => {
  it('limits change by year', () => {
    const y25 = simulate({ ...base, year: 2025, pretaxPct: 1 })
    const y26 = simulate({ ...base, year: 2026, pretaxPct: 1 })
    const y27 = simulate({ ...base, year: 2027, pretaxPct: 1 })
    expect([y25.deferral, y26.deferral, y27.deferral]).toEqual([23500, 24500, 25500])
    expect(y27.stateEstimated).toBe(true)
    expect(y26.stateEstimated).toBe(false)
  })
})

describe('sanity: total tax at several incomes (single, CA, 2026, no contributions)', () => {
  for (const [income, lo, hi] of [
    [120000, 0.24, 0.32],
    [200000, 0.28, 0.36],
    [400000, 0.33, 0.42],
  ] as const) {
    it(`$${income} effective rate between ${lo} and ${hi}`, () => {
      const r = simulate({ ...base, year: 2026, base: income })
      const eff = r.totalTax / income
      expect(eff).toBeGreaterThan(lo)
      expect(eff).toBeLessThan(hi)
    })
  }
  it('Texas has no state tax', () => {
    const r = simulate({ ...base, state: 'TX' })
    expect(r.stateTax).toBe(0)
    expect(r.stateNone).toBe(true)
  })
  it('Social Security stops at the wage base', () => {
    const r = simulate({ ...base, base: 500000 })
    expect(r.ss).toBeCloseTo(0.062 * 192300, 5)
  })
})

describe('Roth IRA phase-out and pro-rata', () => {
  it('full below, zero above, partial in range', () => {
    expect(rothIraAllowed(2027, 'single', 100000, 30)).toBe(7500)
    expect(rothIraAllowed(2027, 'single', 200000, 30)).toBe(0)
    expect(rothIraAllowed(2027, 'single', 165500, 30)).toBe(3750)
  })
  it('pro-rata makes most of a backdoor taxable with a big pre-tax IRA', () => {
    const r = simulate({ ...base, base: 250000, ira: 7500, backdoor: true, preTaxIraBalance: 67500 })
    expect(r.iraTaxablePortion).toBeCloseTo(6750, 5)
  })
})

describe('other presets', () => {
  it('Apple tiers by tenure', () => {
    const m = (t: number) => COMPANY_BY_ID.apple.match({ year: 2027, deferral: 20000, basePay: 200000, tenureYears: t, age: 30 })
    expect([m(1), m(3), m(6)]).toEqual([6000, 9000, 12000])
  })
  it('Amazon 50% of first 4%', () => {
    expect(COMPANY_BY_ID.amazon.match({ year: 2027, deferral: 20000, basePay: 200000, tenureYears: 1, age: 30 })).toBe(4000)
  })
})
