import type { TaxYear } from '../limits'

/** [lowerBound, rate] pairs, ascending. */
export type Brackets = [number, number][]
export type Filing = 'single' | 'married'

const RATES = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37]

function fromUppers(uppers: number[]): Brackets {
  const lowers = [0, ...uppers]
  return RATES.map((r, i) => [lowers[i], r])
}

/** IRS Rev. Proc. 2024-40 (2025, as amended by OBBBA), Rev. Proc. 2025-32 (2026), 2026 release (2027). */
export const FEDERAL: Record<TaxYear, Record<Filing, Brackets>> = {
  2025: {
    single: fromUppers([11925, 48475, 103350, 197300, 250525, 626350]),
    married: fromUppers([23850, 96950, 206700, 394600, 501050, 751600]),
  },
  2026: {
    single: fromUppers([12400, 50400, 105700, 201775, 256225, 640600]),
    married: fromUppers([24800, 100800, 211400, 403550, 512450, 768700]),
  },
  2027: {
    single: fromUppers([12800, 52025, 109125, 208325, 264550, 661375]),
    married: fromUppers([25600, 104050, 218250, 416650, 529100, 793650]),
  },
}

export const MEDICARE_RATE = 0.0145
export const ADDL_MEDICARE_RATE = 0.009
export const ADDL_MEDICARE_THRESHOLD: Record<Filing, number> = { single: 200000, married: 250000 }
export const SS_RATE = 0.062
