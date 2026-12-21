/**
 * Textbook-figure SVG primitives: hatch patterns, linear scales, axes.
 * Style rules: thin ink strokes, labeled ticks, flat fills, no shadows/gradients.
 */
import type { ReactNode } from 'react'

export const INK = '#2E3A2F'
export const STROKE = 1.4

/** Mounted once in App. Patterns are referenced from any SVG via fill="url(#hatch-employer)". */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hatch-employer" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#E2B54B" />
          <line x1="0" y1="0" x2="0" y2="6" stroke={INK} strokeWidth="1.1" />
        </pattern>
        <pattern id="hatch-tax" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="5" height="5" fill="#C8664A" />
          <line x1="0" y1="0" x2="0" y2="5" stroke="#F7F3EA" strokeWidth="0.9" />
        </pattern>
        <pattern id="dots-growth" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#9CB59A" />
          <circle cx="3" cy="3" r="0.9" fill={INK} />
        </pattern>
        <pattern id="cross-taxable" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="#E8C9B5" />
          <path d="M0 3.5h7M3.5 0v7" stroke={INK} strokeWidth="0.5" />
        </pattern>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 L9 5 L0 9" fill="none" stroke={INK} strokeWidth="1.4" />
        </marker>
        <marker id="tick-end" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M5 0 V10" stroke={INK} strokeWidth="1.4" />
        </marker>
      </defs>
    </svg>
  )
}

export function scaleLinear(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain
  const [r0, r1] = range
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0)
  return (x: number) => r0 + (x - d0) * k
}

/** "Nice" tick values, d3-style. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (max <= min) return [min]
  const span = max - min
  const step0 = span / count
  const mag = 10 ** Math.floor(Math.log10(step0))
  const err = step0 / mag
  const step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag
  const start = Math.ceil(min / step) * step
  const out: number[] = []
  for (let v = start; v <= max + step * 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6)
  return out
}

export function niceMax(max: number, count = 5) {
  const t = niceTicks(0, max, count)
  const step = t.length > 1 ? t[1] - t[0] : max
  return Math.ceil(max / step) * step || 1
}

interface AxisProps {
  ticks: number[]
  scale: (x: number) => number
  format?: (x: number) => string
  /** pixel position of the axis line on the cross axis */
  at: number
  /** extent along the axis [start, end] in px */
  extent: [number, number]
  label?: string
  grid?: number // length of faint gridlines (left axis only)
}

export function AxisBottom({ ticks, scale, format = String, at, extent, label }: AxisProps) {
  return (
    <g className="axis" fontFamily="var(--mono)" fontSize="11" fill={INK}>
      <line x1={extent[0]} x2={extent[1]} y1={at} y2={at} stroke={INK} strokeWidth={STROKE} />
      {ticks.map((t) => (
        <g key={t} transform={`translate(${scale(t)},${at})`}>
          <line y2="5" stroke={INK} strokeWidth="1" />
          <text y="17" textAnchor="middle">
            {format(t)}
          </text>
        </g>
      ))}
      {label && (
        <text x={(extent[0] + extent[1]) / 2} y={at + 34} textAnchor="middle" fontFamily="var(--serif)" fontStyle="italic" fontSize="12">
          {label}
        </text>
      )}
    </g>
  )
}

export function AxisLeft({ ticks, scale, format = String, at, extent, label, grid }: AxisProps) {
  return (
    <g className="axis" fontFamily="var(--mono)" fontSize="11" fill={INK}>
      <line y1={extent[0]} y2={extent[1]} x1={at} x2={at} stroke={INK} strokeWidth={STROKE} />
      {ticks.map((t) => (
        <g key={t} transform={`translate(${at},${scale(t)})`}>
          <line x2="-5" stroke={INK} strokeWidth="1" />
          {grid ? <line x2={grid} stroke={INK} strokeOpacity="0.12" strokeDasharray="2 3" /> : null}
          <text x="-8" dy="0.32em" textAnchor="end">
            {format(t)}
          </text>
        </g>
      ))}
      {label && (
        <text
          transform={`translate(${at - 46},${(extent[0] + extent[1]) / 2}) rotate(-90)`}
          textAnchor="middle"
          fontFamily="var(--serif)"
          fontStyle="italic"
          fontSize="12"
        >
          {label}
        </text>
      )}
    </g>
  )
}

/** A leader-line callout: small dot at the target, thin line, label at the end. */
export function Callout({ x, y, dx, dy, children, anchor = 'start' }: { x: number; y: number; dx: number; dy: number; children: ReactNode; anchor?: 'start' | 'end' | 'middle' }) {
  return (
    <g className="callout" fontFamily="var(--serif)" fontSize="12" fill={INK}>
      <circle cx={x} cy={y} r="2" fill={INK} />
      <polyline points={`${x},${y} ${x + dx},${y + dy} ${x + dx + (anchor === 'end' ? -8 : 8)},${y + dy}`} fill="none" stroke={INK} strokeWidth="0.9" />
      <text x={x + dx + (anchor === 'end' ? -11 : 11)} y={y + dy} dy="0.32em" textAnchor={anchor}>
        {children}
      </text>
    </g>
  )
}

/** Dimension marker |←—label—→| like an engineering drawing. Vertical when `vertical`. */
export function Dimension({ x1, y1, x2, y2, label, vertical = false, offset = 0 }: { x1: number; y1: number; x2: number; y2: number; label: string; vertical?: boolean; offset?: number }) {
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  return (
    <g className="dimension" fontFamily="var(--mono)" fontSize="10.5" fill={INK}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="0.9" markerStart="url(#arrow)" markerEnd="url(#arrow)" />
      {vertical ? (
        <text x={mx + 6 + offset} y={my} dy="0.32em">
          {label}
        </text>
      ) : (
        <text x={mx} y={my - 5 + offset} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  )
}
