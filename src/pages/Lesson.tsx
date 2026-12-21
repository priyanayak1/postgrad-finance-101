import { LineCat } from '../components/cat/LineCat'
import { CiteContext, FurtherReading } from '../components/lesson/blocks'
import { Quiz } from '../components/quiz/Quiz'
import { UNITS } from '../content/units'
import { href } from '../lib/router'
import { useProgress } from '../storage/progress'
import { PASS } from './Journey'

export function LessonPage({ id }: { id: number }) {
  const unit = UNITS[id]
  const { record, scores } = useProgress()
  if (!unit) {
    return (
      <div className="prose">
        <h1>Unit not found</h1>
        <a href={href.journey}>Back to the journey</a>
      </div>
    )
  }
  const { Lesson } = unit
  const prev = UNITS[id - 1]
  const next = UNITS[id + 1]
  const complete = (scores[`u${id}`] ?? 0) >= PASS
  return (
    <CiteContext.Provider value={unit.sources}>
      <article style={{ ['--accent' as string]: unit.accent }}>
        <header className="lesson-head">
          <div>
            <p className="lesson-kicker">
              <a href={href.journey}>Journey</a> / Unit {unit.id} of {UNITS.length - 1} · {unit.minutes} min{complete ? ' · complete ✓' : ''}
            </p>
            <h1>{unit.title}</h1>
          </div>
          <LineCat mood={complete ? 'happy' : 'idle'} size={72} />
        </header>
        <div className="lesson-body">
          <Lesson />
        </div>
        {unit.quiz.length > 0 && <Quiz key={id} questions={unit.quiz} onFinish={(s) => record(`u${id}`, s)} title={`Check your understanding · Unit ${id}`} />}
        <div className="lesson-body">
          <FurtherReading ids={unit.sources} />
        </div>
        <nav className="lesson-nav" aria-label="Unit navigation">
          {prev ? <a href={href.unit(prev.id)}>← Unit {prev.id}: {prev.title}</a> : <span />}
          {next ? (
            <a className="btn btn-primary" href={href.unit(next.id)}>
              Unit {next.id}: {next.title} →
            </a>
          ) : (
            <a className="btn btn-primary" href={href.final}>
              Final quiz →
            </a>
          )}
        </nav>
      </article>
    </CiteContext.Provider>
  )
}
