import { useState } from 'react'
import { AxisBottom, AxisLeft, Callout, INK, niceMax, niceTicks, scaleLinear, STROKE } from '../figure/svg'
import type { Projection } from '../../engine/simulate'
import { usd } from '../../lib/format'
import { Legend } from '../lesson/blocks'
import { Segmented } from '../widgets/controls'

const LAYERS: { key: keyof Omit<Projection, 'year'>; label: string; fill: string }[] = [
  { key: 'preTax', label: 'Pre-tax (taxed when withdrawn)', fill: 'var(--c-pretax)' },
  { key: 'roth', label: 'Roth (tax-free)', fill: 'var(--c-roth)' },
  { key: 'hsa', label: 'HSA', fill: 'var(--c-hsa)' },
  { key: 'afterTax', label: 'After-tax, unconverted', fill: 'var(--clay)' },
]

/** Fig S.4 — stacked area of balances by tax treatment. */
export function GrowthChart({ data, inflation }: { data: Projection[]; inflation: number }) {
  const [mode, setMode] = useState<'real' | 'nominal'>('real')
  const k = (y: number) => (mode === 'real' ? 1 : (1 + inflation) ** y)
  const rows = data.map((p) => ({ year: p.year, v: LAYERS.map((l) => p[l.key] * k(p.year)) }))
  const totals = rows.map((r) => r.v.reduce((a, b) => a + b, 0))
  const W = 640
  const H = 300
  const m = { l: 72, r: 24, t: 16, b: 46 }
  const maxYear = data[data.length - 1]?.year ?? 1
  const max = niceMax(Math.max(...totals, 1))
  const x = scaleLinear([0, maxYear], [m.l, W - m.r])
  const y = scaleLinear([0, max], [H - m.b, m.t])

  const paths = LAYERS.map((layer, li) => {
    const top = rows.map((r) => [x(r.year), y(r.v.slice(0, li + 1).reduce((a, b) => a + b, 0))])
    const bottom = rows.map((r) => [x(r.year), y(r.v.slice(0, li).reduce((a, b) => a + b, 0))]).reverse()
    return { layer, d: `M${[...top, ...bottom].map((p) => p.join(',')).join('L')}Z`, empty: rows.every((r) => r.v[li] < 1) }
  })
  const last = totals[totals.length - 1] ?? 0
  const lastRoth = rows[rows.length - 1]?.v[1] ?? 0
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
        <Segmented
          label="Dollars"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'real', label: "Today's dollars" },
            { value: 'nominal', label: 'Future dollars' },
          ]}
        />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Projected balance after ${maxYear} years: ${usd(last)}.`}>
        <AxisLeft ticks={niceTicks(0, max, 5)} scale={y} at={m.l} extent={[H - m.b, m.t]} format={(v) => usd(v, { compact: true })} grid={W - m.l - m.r} label={mode === 'real' ? "balance (today's $)" : 'balance (future $)'} />
        {paths
          .filter((p) => !p.empty)
          .map((p) => (
            <path key={p.layer.key} d={p.d} fill={p.layer.fill} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
          ))}
        <polyline points={rows.map((r, i) => `${x(r.year)},${y(totals[i])}`).join(' ')} fill="none" stroke={INK} strokeWidth={STROKE + 0.4} />
        <AxisBottom ticks={niceTicks(0, maxYear, 6)} scale={x} at={H - m.b} extent={[m.l, W - m.r]} format={(v) => `${v}`} label="years from now" />
        {last > 0 && (
          <Callout x={x(maxYear)} y={y(last)} dx={-60} dy={18} anchor="end">
            {usd(last, { compact: true })} total · {usd(lastRoth, { compact: true })} Roth
          </Callout>
        )}
      </svg>
      <Legend items={LAYERS.map((l) => ({ label: l.label, fill: l.fill }))} />
    </div>
  )
}
