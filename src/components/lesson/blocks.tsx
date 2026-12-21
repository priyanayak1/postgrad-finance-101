import { createContext, useContext, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { SOURCES } from '../../data/sources'

/** Ordered source ids for the current unit; footnote numbers are positions in this list. */
export const CiteContext = createContext<string[]>([])

export function Cite({ id }: { id: string }) {
  const list = useContext(CiteContext)
  const src = SOURCES[id]
  const idx = list.indexOf(id)
  if (!src) return null
  const n = idx >= 0 ? idx + 1 : '†'
  return (
    <sup className="cite">
      <a href={src.url} target="_blank" rel="noopener noreferrer" title={`${src.publisher} — ${src.title}`}>
        [{n}]
      </a>
    </sup>
  )
}

export function FurtherReading({ ids, title = 'Sources & further reading' }: { ids: string[]; title?: string }) {
  return (
    <section className="further" aria-label={title}>
      <h4>{title}</h4>
      <ol>
        {ids.map((id) => {
          const s = SOURCES[id]
          if (!s) return null
          return (
            <li key={id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>{' '}
              <span className="muted">— {s.publisher}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** Verified, sourceable statement. */
export function Fact({ children }: { children?: ReactNode }) {
  return (
    <span className="tag tag-fact" title="Fact: verifiable from the cited source">
      Fact{children ? <span className="tag-detail"> · {children}</span> : null}
    </span>
  )
}

/** Opinion / common strategy. Not financial advice. */
export function Strategy({ children }: { children?: ReactNode }) {
  return (
    <span className="tag tag-strategy" title="Strategy: a common approach, not financial advice. Your situation may differ.">
      Strategy{children ? <span className="tag-detail"> · {children}</span> : null}
    </span>
  )
}

/** Block wrapper: a paragraph with a margin label. */
export function Block({ kind, children }: { kind: 'fact' | 'strategy' | 'note' | 'warn'; children: ReactNode }) {
  const label = { fact: 'Fact', strategy: 'Strategy · not advice', note: 'Note', warn: 'Watch out' }[kind]
  return (
    <aside className={`block block-${kind}`}>
      <span className="block-label">{label}</span>
      <div>{children}</div>
    </aside>
  )
}

/** Dotted-underline term with a definition popover (hover, focus, or tap). */
export function Term({ children, def }: { children: ReactNode; def: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="term-wrap">
      <button
        type="button"
        className="term"
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </button>
      {open && (
        <span role="tooltip" id={id} className="term-pop">
          {def}
        </span>
      )}
    </span>
  )
}

/** Textbook figure frame: numbered caption + source line. */
export function Figure({
  n,
  title,
  children,
  sources = [],
  note,
  wide = false,
}: {
  n: string
  title: string
  children: ReactNode
  sources?: string[]
  note?: ReactNode
  wide?: boolean
}) {
  return (
    <figure className={`fig${wide ? ' fig-wide' : ''}`}>
      <div className="fig-body">{children}</div>
      <figcaption>
        <span className="fig-n">Figure {n}</span> — {title}
        {note ? <span className="fig-note"> {note}</span> : null}
        {sources.length > 0 && (
          <span className="fig-src">
            {' '}
            Source:{' '}
            {sources.map((s, i) => (
              <span key={s}>
                {i > 0 ? ', ' : ''}
                {SOURCES[s]?.publisher}
                <Cite id={s} />
              </span>
            ))}
          </span>
        )}
      </figcaption>
    </figure>
  )
}

/** Legend row of swatches (fill may be a CSS var or a url(#pattern)). */
export function Legend({ items }: { items: { label: string; fill: string }[] }) {
  return (
    <ul className="legend">
      {items.map((it) => (
        <li key={it.label}>
          <svg width="16" height="12" aria-hidden="true">
            <rect x="0.7" y="0.7" width="14.6" height="10.6" fill={it.fill} stroke="#2E3A2F" strokeWidth="1" />
          </svg>
          {it.label}
        </li>
      ))}
    </ul>
  )
}
