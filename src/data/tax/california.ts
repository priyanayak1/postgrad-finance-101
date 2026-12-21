import type { TaxYear } from '../limits'
import type { Brackets, Filing } from './federal'

const CA_RATES = [0.01, 0.02, 0.04, 0.06, 0.08, 0.093, 0.103, 0.113, 0.123]

function zip(lowers: number[]): Brackets {
  return CA_RATES.map((r, i) => [lowers[i], r])
}

const single2025 = [0, 11079, 26264, 41452, 57542, 72724, 371479, 445771, 742953]
const single2026 = [0, 11456, 27157, 42861, 59498, 75197, 384109, 460927, 768213]
const married2026 = [0, 22912, 54314, 85722, 118996, 150394, 768218, 921854, 1536426]
const EST_2027 = 1.034 // CA CPI (June-to-June) used by FTB for indexing

export interface CaliforniaYear {
  brackets: Record<Filing, Brackets>
  std: Record<Filing, number>
  exemptionCredit: Record<Filing, number>
  sdiRate: number
  estimated: boolean
}

export const CALIFORNIA: Record<TaxYear, CaliforniaYear> = {
  2025: {
    brackets: { single: zip(single2025), married: zip(single2025.map((x) => x * 2)) },
    std: { single: 5706, married: 11412 },
    exemptionCredit: { single: 153, married: 306 },
    sdiRate: 0.012,
    estimated: false,
  },
  2026: {
    brackets: { single: zip(single2026), married: zip(married2026) },
    std: { single: 5900, married: 11800 },
    exemptionCredit: { single: 158, married: 316 },
    sdiRate: 0.013,
    estimated: false,
  },
  2027: {
    brackets: {
      single: zip(single2026.map((x) => Math.round(x * EST_2027))),
      married: zip(married2026.map((x) => Math.round(x * EST_2027))),
    },
    std: { single: Math.round(5900 * EST_2027), married: Math.round(11800 * EST_2027) },
    exemptionCredit: { single: Math.round(158 * EST_2027), married: Math.round(316 * EST_2027) },
    sdiRate: 0.014,
    estimated: true,
  },
}

/** Mental Health Services Tax: extra 1% on taxable income above $1M (all filing statuses). */
export const CA_MHST_THRESHOLD = 1_000_000
export const CA_MHST_RATE = 0.01
