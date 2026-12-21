import type { ReactNode } from 'react'
import { YEARS } from '../../data/limits'
import type { TaxYear } from '../../data/limits'

/** Segmented 2025 / 2026 / 2027 control. */
export function YearToggle({ year, onChange }: { year: TaxYear; onChange: (y: TaxYear) => void }) {
  return (
    <div className="seg-toggle" role="group" aria-label="Tax year">
      {YEARS.map((y) => (
        <button key={y} type="button" aria-pressed={y === year} onClick={() => onChange(y)}>
          {y}
        </button>
      ))}
    </div>
  )
}

/** Generic segmented control. */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg-toggle" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Labeled range slider with a live value readout. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = String,
  hint,
}: {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  hint?: ReactNode
}) {
  return (
    <div className="control">
      <label>
        <span>{label}</span>
        <output className="num">{format(value)}</output>
      </label>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={typeof label === 'string' ? label : undefined} />
      {hint ? <div className="small muted">{hint}</div> : null}
    </div>
  )
}

/** Key takeaways box shown near the end of each lesson. */
export function KeyPoints({ items }: { items: ReactNode[] }) {
  return (
    <div className="keypoints">
      <h4>Key points</h4>
      <ul>
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  )
}
