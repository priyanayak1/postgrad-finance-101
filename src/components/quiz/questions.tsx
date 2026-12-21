import { useMemo, useRef, useState } from 'react'
import type { BucketSort, MCQ, OrderSteps, SliderGuess, TrueFalse } from '../../content/types'
import { usd } from '../../lib/format'

export interface QProps<T> {
  q: T
  done: boolean
  onResult: (correct: boolean) => void
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = arr.slice()
  let s = seed || 1
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const seedOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100000, 7)

export function MCQView({ q, done, onResult }: QProps<MCQ>) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <div className="q-mcq">
      <div className="q-options" role="radiogroup" aria-label="Answer choices">
        {q.options.map((o, i) => {
          const state = done ? (i === q.answer ? 'right' : i === pick ? 'wrong' : '') : pick === i ? 'picked' : ''
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={pick === i}
              className={`q-option ${state}`}
              disabled={done}
              onClick={() => setPick(i)}
            >
              <span className="q-letter">{String.fromCharCode(65 + i)}</span>
              <span>{o}</span>
            </button>
          )
        })}
      </div>
      {!done && (
        <button type="button" className="btn-primary" disabled={pick === null} onClick={() => onResult(pick === q.answer)}>
          Check
        </button>
      )}
    </div>
  )
}

export function TFView({ q, done, onResult }: QProps<TrueFalse>) {
  const [pick, setPick] = useState<boolean | null>(null)
  return (
    <div className="q-tf">
      <div className="q-options q-options-row">
        {[true, false].map((v) => {
          const state = done ? (v === q.answer ? 'right' : v === pick ? 'wrong' : '') : ''
          return (
            <button
              key={String(v)}
              type="button"
              className={`q-option ${state}`}
              disabled={done}
              onClick={() => {
                setPick(v)
                onResult(v === q.answer)
              }}
            >
              {v ? 'True' : 'False'}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const fmtUnit = (v: number, unit: SliderGuess['unit']) =>
  unit === 'usd' ? usd(v) : unit === 'pct' ? `${v}%` : unit === 'years' ? `${v} yrs` : v.toLocaleString()

export function SliderView({ q, done, onResult }: QProps<SliderGuess>) {
  const [v, setV] = useState(Math.round((q.min + q.max) / 2 / q.step) * q.step)
  const pos = (x: number) => ((x - q.min) / (q.max - q.min)) * 100
  return (
    <div className="q-slider">
      <output className="q-slider-value num" aria-live="polite">
        {fmtUnit(v, q.unit)}
      </output>
      <div className="q-slider-track">
        <input
          type="range"
          min={q.min}
          max={q.max}
          step={q.step}
          value={v}
          disabled={done}
          onChange={(e) => setV(Number(e.target.value))}
          aria-label="Your guess"
        />
        {done && (
          <span className="q-slider-answer" style={{ left: `${pos(q.answer)}%` }}>
            <span className="num">▲ {fmtUnit(q.answer, q.unit)}</span>
          </span>
        )}
      </div>
      <div className="q-slider-ends num small muted">
        <span>{fmtUnit(q.min, q.unit)}</span>
        <span>{fmtUnit(q.max, q.unit)}</span>
      </div>
      {!done && (
        <button type="button" className="btn-primary" onClick={() => onResult(Math.abs(v - q.answer) <= q.tolerance)}>
          Lock in guess
        </button>
      )}
    </div>
  )
}

export function OrderView({ q, done, onResult }: QProps<OrderSteps>) {
  const [order, setOrder] = useState(() => {
    let s = shuffle(q.steps, seedOf(q.prompt))
    if (s.every((x, i) => x === q.steps[i])) s = s.slice().reverse()
    return s
  })
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= order.length) return
    const next = order.slice()
    ;[next[i], next[j]] = [next[j], next[i]]
    setOrder(next)
  }
  return (
    <div className="q-order">
      <ol className="q-order-list">
        {order.map((s, i) => {
          const state = done ? (s === q.steps[i] ? 'right' : 'wrong') : ''
          return (
            <li key={s} className={`q-order-item ${state}`}>
              <span className="q-order-n num">{i + 1}</span>
              <span className="q-order-text">{s}</span>
              {!done && (
                <span className="q-order-btns">
                  <button type="button" aria-label={`Move "${s}" up`} onClick={() => move(i, -1)} disabled={i === 0}>
                    ↑
                  </button>
                  <button type="button" aria-label={`Move "${s}" down`} onClick={() => move(i, 1)} disabled={i === order.length - 1}>
                    ↓
                  </button>
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {done && (
        <p className="small muted">
          Correct order: {q.steps.map((s, i) => `${i + 1}. ${s}`).join('  ·  ')}
        </p>
      )}
      {!done && (
        <button type="button" className="btn-primary" onClick={() => onResult(order.every((s, i) => s === q.steps[i]))}>
          Check order
        </button>
      )}
    </div>
  )
}

/**
 * Drag each dollar chip into the right bucket. Pointer drag works with mouse, pen and touch;
 * tap-a-chip-then-tap-a-bucket works for keyboard and switch users.
 */
export function BucketView({ q, done, onResult }: QProps<BucketSort>) {
  const items = useMemo(() => shuffle(q.items, seedOf(q.prompt)), [q])
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string | null>(null)
  const [drag, setDrag] = useState<{ label: string; x: number; y: number } | null>(null)
  const startRef = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  const place = (label: string, bucket: string) => {
    setPlaced((p) => ({ ...p, [label]: bucket }))
    setSelected(null)
  }

  const onDown = (e: React.PointerEvent) => {
    if (done) return
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    startRef.current = { x: e.clientX, y: e.clientY, moved: false }
  }
  const onMove = (e: React.PointerEvent, label: string) => {
    const s = startRef.current
    if (!s) return
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return
    s.moved = true
    setDrag({ label, x: e.clientX, y: e.clientY })
  }
  const onUp = (e: React.PointerEvent, label: string) => {
    const s = startRef.current
    startRef.current = null
    setDrag(null)
    if (!s) return
    if (!s.moved) {
      setSelected((cur) => (cur === label ? null : label))
      return
    }
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-bucket]') as HTMLElement | null
    if (el?.dataset.bucket) place(label, el.dataset.bucket)
  }

  const unplaced = items.filter((it) => !placed[it.label])
  const allPlaced = unplaced.length === 0

  const chip = (label: string, inBucket = false) => {
    const correct = q.items.find((i) => i.label === label)?.bucket
    const state = done ? (placed[label] === correct ? 'right' : 'wrong') : ''
    return (
      <button
        key={label}
        type="button"
        className={`chip ${selected === label ? 'selected' : ''} ${state} ${drag?.label === label ? 'dragging' : ''}`}
        aria-pressed={selected === label}
        disabled={done}
        onPointerDown={(e) => onDown(e)}
        onPointerMove={(e) => onMove(e, label)}
        onPointerUp={(e) => onUp(e, label)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setSelected((cur) => (cur === label ? null : label))
          }
        }}
        title={inBucket ? 'Drag to another bucket' : 'Drag into a bucket, or tap then tap a bucket'}
      >
        <span className="chip-coin" aria-hidden="true">$</span>
        {label}
      </button>
    )
  }

  return (
    <div className="q-bucket">
      <div className="chip-tray" aria-label="Items to sort">
        {unplaced.map((it) => chip(it.label))}
        {allPlaced && !done && <span className="muted small">All placed — check your answer, or drag to rearrange.</span>}
      </div>
      <div className="bucket-row">
        {q.buckets.map((b) => (
          <div
            key={b.id}
            className={`bucket ${selected ? 'armed' : ''}`}
            data-bucket={b.id}
            role="button"
            tabIndex={0}
            aria-label={`Bucket: ${b.label}${selected ? `. Press to place ${selected}` : ''}`}
            onClick={() => selected && place(selected, b.id)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && selected) {
                e.preventDefault()
                place(selected, b.id)
              }
            }}
          >
            <div className="bucket-glass" style={{ ['--fill' as string]: b.fill }}>
              {items.filter((it) => placed[it.label] === b.id).map((it) => chip(it.label, true))}
            </div>
            <div className="bucket-label">{b.label}</div>
          </div>
        ))}
      </div>
      {drag && (
        <div className="chip chip-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          <span className="chip-coin">$</span>
          {drag.label}
        </div>
      )}
      {!done && (
        <button
          type="button"
          className="btn-primary"
          disabled={!allPlaced}
          onClick={() => onResult(q.items.every((it) => placed[it.label] === it.bucket))}
        >
          Check buckets
        </button>
      )}
    </div>
  )
}
