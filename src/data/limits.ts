/**
 * Federal limits by tax year. FACT data from IRS notices.
 * 2025: IRS Notice 2024-80 · 2026: IRS Notice 2025-67 · 2027: IRS Notice 2026 COLA release.
 * HSA: Rev. Proc. 2024-25 / 2025-19 / 2026 release. SS wage base: SSA COLA fact sheets.
 */
export type TaxYear = 2025 | 2026 | 2027
export const YEARS: TaxYear[] = [2025, 2026, 2027]
export const DEFAULT_YEAR: TaxYear = 2027

export interface YearLimits {
  employee401k: number // 402(g) elective deferral limit
  catchUp50: number
  catchUp60to63: number
  total415c: number // employee + employer + after-tax
  compLimit: number // 401(a)(17)
  ira: number
  iraCatchUp: number
  rothPhaseSingle: [number, number]
  rothPhaseMarried: [number, number]
  hsaSelf: number
  hsaFamily: number
  hsaCatchUp: number
  stdSingle: number
  stdMarried: number
  ssWageBase: number
  healthFsa: number
  rothCatchUpWageThreshold: number
}

export const LIMITS: Record<TaxYear, YearLimits> = {
  2025: {
    employee401k: 23500, catchUp50: 7500, catchUp60to63: 11250, total415c: 70000, compLimit: 350000,
    ira: 7000, iraCatchUp: 1000, rothPhaseSingle: [150000, 165000], rothPhaseMarried: [236000, 246000],
    hsaSelf: 4300, hsaFamily: 8550, hsaCatchUp: 1000, stdSingle: 15750, stdMarried: 31500,
    ssWageBase: 176100, healthFsa: 3300, rothCatchUpWageThreshold: 145000,
  },
  2026: {
    employee401k: 24500, catchUp50: 8000, catchUp60to63: 11250, total415c: 72000, compLimit: 360000,
    ira: 7500, iraCatchUp: 1100, rothPhaseSingle: [153000, 168000], rothPhaseMarried: [242000, 252000],
    hsaSelf: 4400, hsaFamily: 8750, hsaCatchUp: 1000, stdSingle: 16100, stdMarried: 32200,
    ssWageBase: 184500, healthFsa: 3400, rothCatchUpWageThreshold: 150000,
  },
  2027: {
    employee401k: 25500, catchUp50: 8500, catchUp60to63: 11750, total415c: 75000, compLimit: 375000,
    ira: 7500, iraCatchUp: 1100, rothPhaseSingle: [158000, 173000], rothPhaseMarried: [250000, 260000],
    hsaSelf: 4500, hsaFamily: 9000, hsaCatchUp: 1000, stdSingle: 16600, stdMarried: 33200,
    ssWageBase: 192300, healthFsa: 3500, rothCatchUpWageThreshold: 150000,
  },
}

/** Catch-up allowed for a given age (401k). */
export function catchUpFor(year: TaxYear, age: number): number {
  const l = LIMITS[year]
  if (age >= 60 && age <= 63) return l.catchUp60to63
  if (age >= 50) return l.catchUp50
  return 0
}
