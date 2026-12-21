import { useId } from 'react'
import type { CSSProperties } from 'react'
import { usd } from '../../lib/format'
import { INK, niceTicks, scaleLinear, STROKE } from './svg'

export interface Segment {
  value: number
  fill: string
  label: string
}

interface Props {
  title: string
  subtitle?: string
  segments: Segment[]
  /** Dashed limit line (e.g., IRS limit). */
  limit?: number
  limitLabel?: string
  /** Value at the top of the graduated scale. Defaults to 115% of the limit / contents. */
  scaleMax?: number
  width?: number
  height?: number
  showTicks?: boolean
  /** Highlight when contents exceed the limit. */
  showOverflow?: boolean
}

/**
 * A measuring-cylinder cross-section: graduated scale on the left, flat-colored contents,
 * dashed limit line. Used for every "bucket" in lessons and in the simulator.
 */
export function Container({
  title,
  subtitle,
  segments,
  limit,
  limitLabel = 'limit',
  scaleMax,
  width = 150,
  height = 230,
  showTicks = true,
  showOverflow = true,
}: Props) {
  const clip = useId().replace(/:/g, '')
  const total = segments.reduce((s, x) => s + x.value, 0)
  const max = scaleMax ?? Math.max(limit ?? 0, total, 1) * 1.15
  const pad = { l: 46, r: 14, t: 20, b: 48 }
  const x0 = pad.l
  const x1 = width - pad.r
  const yTop = pad.t
  const yBot = height - pad.b
  const r = 8
  const y = scaleLinear([0, max], [yBot, yTop + 6])
  const ticks = showTicks ? niceTicks(0, max, 4) : []
  const glass = `M${x0 - 5},${yTop} L${x0},${yTop + 6} L${x0},${yBot - r} Q${x0},${yBot} ${x0 + r},${yBot} L${x1 - r},${yBot} Q${x1},${yBot} ${x1},${yBot - r} L${x1},${yTop + 6} L${x1 + 5},${yTop}`
  const inner = `M${x0},${yTop + 6} L${x0},${yBot - r} Q${x0},${yBot} ${x0 + r},${yBot} L${x1 - r},${yBot} Q${x1},${yBot} ${x1},${yBot - r} L${x1},${yTop + 6} Z`
  let acc = 0
  const over = limit !== undefined && total > limit + 0.5

  return (
    <svg
      className="container-fig"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ maxWidth: width }}
      role="img"
      aria-label={`${title}: ${usd(total)}${limit !== undefined ? ` of ${usd(limit)} limit` : ''}. ${segments.map((s) => `${s.label} ${usd(s.value)}`).join(', ')}`}
    >
      <defs>
        <clipPath id={clip}>
          <path d={inner} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {segments.map((s) => {
          const top = y(acc + s.value)
          const bottom = y(acc)
          acc += s.value
          return (
            <rect
              key={s.label}
              className="seg"
              x={x0}
              width={x1 - x0}
              style={{ y: top, height: Math.max(0, bottom - top) } as CSSProperties}
              fill={s.fill}
              stroke={INK}
              strokeWidth="0.8"
            />
          )
        })}
      </g>
      <path d={glass} fill="none" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      {ticks.map((t) => (
        <g key={t} fontFamily="var(--mono)" fontSize="9.5" fill={INK}>
          <line x1={x0} x2={x0 + 7} y1={y(t)} y2={y(t)} stroke={INK} strokeWidth="0.9" />
          <text x={x0 - 7} y={y(t)} dy="0.32em" textAnchor="end">
            {usd(t, { compact: true })}
          </text>
        </g>
      ))}
      {limit !== undefined && (
        <g>
          <line x1={x0 - 4} x2={x1 + 4} y1={y(limit)} y2={y(limit)} stroke={over && showOverflow ? '#8E3F2A' : INK} strokeWidth="1.2" strokeDasharray="5 3" />
          <text x={x1 - 2} y={y(limit) - 4} textAnchor="end" fontFamily="var(--mono)" fontSize="9.5" fill={INK}>
            {limitLabel} {usd(limit, { compact: true })}
          </text>
        </g>
      )}
      <text x={(x0 + x1) / 2} y={yBot + 18} textAnchor="middle" fontSize="13" fill={INK} fontFamily="var(--serif)">
        {title}
      </text>
      <text x={(x0 + x1) / 2} y={yBot + 34} textAnchor="middle" fontSize="10.5" fill={INK} fontFamily="var(--mono)">
        {subtitle ?? usd(total)}
      </text>
    </svg>
  )
}
