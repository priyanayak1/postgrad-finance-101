import type { TaxYear } from '../limits'
import type { Brackets, Filing } from './federal'
import s2025 from './states2025.json'
import s2026 from './states2026.json'

interface RawState {
  name: string
  single: [number, number][]
  married: [number, number][]
  stdSingle: number
  stdMarried: number
  exSingle: number
  exMarried: number
  creditSingle: number
  creditMarried: number
  none: boolean
  note: string
}

export interface StateTax {
  code: string
  name: string
  none: boolean
  note: string
  brackets: Record<Filing, Brackets>
  std: Record<Filing, number>
  exemption: Record<Filing, number>
  credit: Record<Filing, number>
  /** True when the year's data is carried forward from an earlier table. */
  estimated: boolean
}

function convert(code: string, r: RawState, estimated: boolean): StateTax {
  return {
    code,
    name: r.name === 'Washington DC' ? 'District of Columbia' : r.name,
    none: r.none,
    note: r.note,
    brackets: { single: r.single, married: r.married.length ? r.married : r.single },
    std: { single: r.stdSingle, married: r.stdMarried },
    exemption: { single: r.exSingle, married: r.exMarried },
    credit: { single: r.creditSingle, married: r.creditMarried },
    estimated,
  }
}

function table(raw: Record<string, RawState>, estimated: boolean): Record<string, StateTax> {
  const out: Record<string, StateTax> = {}
  for (const [code, r] of Object.entries(raw)) out[code] = convert(code, r, estimated)
  return out
}

/** Source: Tax Foundation, "State Individual Income Tax Rates and Brackets" (2025 and 2026 editions). */
export const STATE_SOURCES = {
  2025: s2025.source,
  2026: s2026.source,
}

const T2025 = table(s2025.states as unknown as Record<string, RawState>, false)
const T2026 = table(s2026.states as unknown as Record<string, RawState>, false)
const T2027 = table(s2026.states as unknown as Record<string, RawState>, true)

export const STATES: Record<TaxYear, Record<string, StateTax>> = { 2025: T2025, 2026: T2026, 2027: T2027 }

export const STATE_LIST = Object.values(T2026)
  .map((s) => ({ code: s.code, name: s.name }))
  .sort((a, b) => a.name.localeCompare(b.name))
