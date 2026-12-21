import type { Brackets } from '../data/tax/federal'

/** Progressive tax on `income` given ascending [lowerBound, rate] brackets. */
export function bracketTax(income: number, brackets: Brackets): number {
  if (income <= 0 || brackets.length === 0) return 0
  let tax = 0
  for (let i = 0; i < brackets.length; i++) {
    const [lo, rate] = brackets[i]
    const hi = i + 1 < brackets.length ? brackets[i + 1][0] : Infinity
    if (income <= lo) break
    tax += (Math.min(income, hi) - lo) * rate
  }
  return tax
}

/** The rate applied to the next dollar of income. */
export function marginalRate(income: number, brackets: Brackets): number {
  let rate = 0
  for (const [lo, r] of brackets) if (income > lo) rate = r
  return rate
}

/** Per-bracket breakdown, used by the step-chart figures. */
export function bracketSlices(income: number, brackets: Brackets) {
  return brackets.map(([lo, rate], i) => {
    const hi = i + 1 < brackets.length ? brackets[i + 1][0] : Infinity
    const amount = Math.max(0, Math.min(income, hi) - lo)
    return { lo, hi, rate, amount, tax: amount * rate }
  })
}
