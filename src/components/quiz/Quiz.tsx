import { useState } from 'react'
import type { Question } from '../../content/types'
import { SOURCES } from '../../data/sources'
import { LineCat } from '../cat/LineCat'
import type { CatMood } from '../cat/LineCat'
import { BucketView, MCQView, OrderView, SliderView, TFView } from './questions'

const TYPE_LABEL: Record<Question['type'], string> = {
  mcq: 'Multiple choice',
  tf: 'True or false',
  bucket: 'Drag to the bucket',
  slider: 'Guess the number',
  order: 'Put in order',
}

export function Quiz({ questions, onFinish, title = 'Check your understanding' }: { questions: Question[]; onFinish: (score: number) => void; title?: string }) {
  const [idx, setIdx] = useState(0)
  const [result, setResult] = useState<boolean | null>(null)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)
  const [mood, setMood] = useState<CatMood>('idle')
  const [beat, setBeat] = useState(0)
  const [attempt, setAttempt] = useState(0)

  const q = questions[idx]
  const score = correct / questions.length

  const answer = (ok: boolean) => {
    setResult(ok)
    if (ok) setCorrect((c) => c + 1)
    setMood(ok ? 'happy' : 'sad')
    setBeat((b) => b + 1)
  }

  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true)
      const final = correct / questions.length
      setMood(final >= 0.7 ? 'party' : 'idle')
      setBeat((b) => b + 1)
      onFinish(final)
      return
    }
    setIdx(idx + 1)
    setResult(null)
    setMood('idle')
  }

  const restart = () => {
    setIdx(0)
    setResult(null)
    setCorrect(0)
    setFinished(false)
    setMood('idle')
    setAttempt((a) => a + 1)
  }

  const src = q?.source ? SOURCES[q.source] : undefined

  return (
    <section className="quiz" aria-label={title}>
      <header className="quiz-head">
        <div>
          <h2 className="quiz-title">{title}</h2>
          <div className="quiz-progress" aria-label={`Question ${Math.min(idx + 1, questions.length)} of ${questions.length}`}>
            {questions.map((_, i) => (
              <span key={i} className={`qp-dot ${i < idx || finished ? 'done' : i === idx ? 'now' : ''}`} />
            ))}
          </div>
        </div>
        <div className="quiz-cat">
          <LineCat mood={mood} beat={beat} size={80} />
        </div>
      </header>

      {!finished && q && (
        <div className="quiz-card" key={`${attempt}-${idx}`}>
          <p className="smallcaps muted">
            Question {idx + 1} of {questions.length} · {TYPE_LABEL[q.type]}
          </p>
          <p className="quiz-prompt">{q.prompt}</p>
          {q.type === 'mcq' && <MCQView q={q} done={result !== null} onResult={answer} />}
          {q.type === 'tf' && <TFView q={q} done={result !== null} onResult={answer} />}
          {q.type === 'slider' && <SliderView q={q} done={result !== null} onResult={answer} />}
          {q.type === 'order' && <OrderView q={q} done={result !== null} onResult={answer} />}
          {q.type === 'bucket' && <BucketView q={q} done={result !== null} onResult={answer} />}

          {result !== null && (
            <div className={`quiz-explain ${result ? 'ok' : 'no'}`} role="status">
              <p className="quiz-verdict">{result ? 'Correct.' : 'Not quite.'}</p>
              <p>{q.explain}</p>
              {src && (
                <p className="small">
                  Source:{' '}
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.publisher} — {src.title}
                  </a>
                </p>
              )}
              <button type="button" className="btn-primary" onClick={next} autoFocus>
                {idx + 1 >= questions.length ? 'See score' : 'Next question →'}
              </button>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="quiz-card quiz-done">
          <p className="quiz-score num">
            {correct} / {questions.length}
          </p>
          <p>{score >= 0.7 ? 'Unit complete — the cat is dancing.' : 'Close! 70% completes the unit. Review the figures above and try again.'}</p>
          <button type="button" onClick={restart}>
            Retake quiz
          </button>
        </div>
      )}
    </section>
  )
}
