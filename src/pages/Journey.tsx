import { LineCat } from '../components/cat/LineCat'
import { UNITS } from '../content/units'
import { href } from '../lib/router'
import { useProgress } from '../storage/progress'

export const PASS = 0.7

export function Journey() {
  const { scores } = useProgress()
  const done = UNITS.filter((u) => (scores[`u${u.id}`] ?? 0) >= PASS).length
  const finalDone = (scores.final ?? 0) >= PASS
  return (
    <div>
      <div className="lesson-head">
        <div>
          <p className="lesson-kicker">
            {done} of {UNITS.length} units complete
          </p>
          <h1>The Journey</h1>
          <p className="muted" style={{ margin: '0.5rem 0 0', maxWidth: '36rem' }}>
            Thirteen units, in the order money actually shows up in your life. Each one ends with a short quiz. Go in order or jump around.
          </p>
        </div>
        <LineCat mood={done === 0 ? 'sleep' : done === UNITS.length ? 'party' : 'idle'} size={90} label="Cat mascot" />
      </div>
      <ol className="unit-track">
        {UNITS.map((u) => {
          const s = scores[`u${u.id}`]
          const complete = (s ?? 0) >= PASS
          return (
            <li key={u.id} className={`unit-row ${complete ? 'done' : ''}`} style={{ ['--accent' as string]: u.accent }}>
              <span className="unit-node" aria-hidden="true">
                {u.id}
              </span>
              <a href={href.unit(u.id)}>
                <span className="unit-meta">
                  Unit {u.id} · {u.minutes} min · {u.quiz.length} questions
                  {s !== undefined ? ` · best ${Math.round(s * 100)}%` : ''}
                  {complete ? ' · complete' : ''}
                </span>
                <h3>{u.title}</h3>
                <p>{u.blurb}</p>
              </a>
            </li>
          )
        })}
        <li className={`unit-row ${finalDone ? 'done' : ''}`} style={{ ['--accent' as string]: 'var(--pollen)' }}>
          <span className="unit-node" aria-hidden="true">
            ★
          </span>
          <a href={href.final}>
            <span className="unit-meta">Final · mixed questions from every unit</span>
            <h3>Final Quiz → Simulator</h3>
            <p>Prove it, then run your own numbers.</p>
          </a>
        </li>
      </ol>
    </div>
  )
}
