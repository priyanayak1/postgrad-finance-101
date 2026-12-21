import { AxisBottom, INK, niceTicks, scaleLinear } from '../figure/svg'
import type { SimResult } from '../../engine/simulate'
import { usd } from '../../lib/format'

export type Period = 'year' | 'month' | 'paycheck'
const DIV: Record<Period, number> = { year: 1, month: 12, paycheck: 26 }

interface Row {
  label: string
  value: number
  fill: string
  kind: 'start' | 'minus' | 'end'
  note?: string
}

/** Fig S.1 — gross pay cascading down to take-home, like a textbook waterfall. */
export function Waterfall({ r, period, stateName }: { r: SimResult; period: Period; stateName: string }) {
  const d = DIV[period]
  const rows: Row[] = [
    { label: 'Gross pay (salary + bonus + RSUs)', value: r.grossComp, fill: 'var(--paper-2)', kind: 'start' },
    { label: 'Pre-tax 401(k)', value: r.pretax, fill: 'var(--c-pretax)', kind: 'minus', note: 'saved' },
    { label: 'HSA (payroll)', value: r.hsaEmployee, fill: 'var(--c-hsa)', kind: 'minus', note: 'saved' },
    { label: 'Social Security 6.2%', value: r.ss, fill: 'url(#hatch-tax)', kind: 'minus' },
    { label: 'Medicare 1.45%+', value: r.medicare, fill: 'url(#hatch-tax)', kind: 'minus' },
    ...(r.sdi > 0 ? [{ label: 'CA SDI', value: r.sdi, fill: 'url(#hatch-tax)', kind: 'minus' as const }] : []),
    { label: 'Federal income tax', value: r.federalTax, fill: 'var(--c-tax)', kind: 'minus' },
    { label: `${stateName} income tax`, value: r.stateTax, fill: 'var(--c-tax)', kind: 'minus' },
    { label: 'Roth 401(k)', value: r.roth, fill: 'var(--c-roth)', kind: 'minus', note: 'saved' },
    { label: 'After-tax 401(k) → Roth', value: r.afterTax, fill: 'var(--c-aftertax)', kind: 'minus', note: 'saved' },
    { label: 'IRA', value: r.ira, fill: 'var(--c-ira)', kind: 'minus', note: 'saved' },
    { label: 'Take-home', value: r.takeHome, fill: 'var(--sage)', kind: 'end' },
  ].filter((row) => row.kind !== 'minus' || row.value > 0.5) as Row[]

  const W = 660
  const rowH = 26
  const m = { l: 222, r: 90, t: 8, b: 40 }
  const H = m.t + rows.length * rowH + m.b
  const max = r.grossComp / d
  const x = scaleLinear([0, max || 1], [m.l, W - m.r])
  let running = r.grossComp

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Paycheck waterfall per ${period}: gross ${usd(r.grossComp / d)}, take-home ${usd(r.takeHome / d)}.`}>
      {rows.map((row, i) => {
        const y = m.t + i * rowH
        let x0: number
        let x1: number
        if (row.kind === 'start') {
          x0 = 0
          x1 = row.value
        } else if (row.kind === 'end') {
          x0 = 0
          x1 = row.value
        } else {
          x1 = running
          running -= row.value
          x0 = running
        }
        const px0 = x(x0 / d)
        const px1 = x(x1 / d)
        return (
          <g key={row.label}>
            <text x={m.l - 8} y={y + rowH / 2} dy="0.32em" textAnchor="end" fontSize="12" fill={INK} fontStyle={row.kind === 'end' ? 'italic' : 'normal'}>
              {row.kind === 'minus' ? '− ' : row.kind === 'end' ? '= ' : ''}
              {row.label}
            </text>
            <rect x={px0} y={y + 4} width={Math.max(0.5, px1 - px0)} height={rowH - 8} fill={row.fill} stroke={INK} strokeWidth="1" style={{ transition: 'all .35s' }} />
            {i < rows.length - 1 && row.kind !== 'end' && (
              <line x1={row.kind === 'start' ? px1 : px0} x2={row.kind === 'start' ? px1 : px0} y1={y + rowH - 4} y2={y + rowH + 4} stroke={INK} strokeWidth="0.8" strokeDasharray="2 2" />
            )}
            <text x={Math.max(px1, px0) + 6} y={y + rowH / 2} dy="0.32em" fontFamily="var(--mono)" fontSize="11" fill={INK}>
              {usd(row.value / d)}
              {row.note ? <tspan fontFamily="var(--serif)" fontStyle="italic" fontSize="10.5"> {row.note}</tspan> : null}
            </text>
          </g>
        )
      })}
      <AxisBottom ticks={niceTicks(0, max, 5)} scale={x} at={H - m.b + 4} extent={[m.l, W - m.r]} format={(v) => usd(v, { compact: true })} label={`dollars per ${period}`} />
    </svg>
  )
}
