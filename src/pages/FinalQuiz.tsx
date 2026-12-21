import { useState } from 'react'
import { LineCat } from '../components/cat/LineCat'
import { Quiz } from '../components/quiz/Quiz'
import { UNITS } from '../content/units'
import { href } from '../lib/router'
import { useProgress } from '../storage/progress'
import { PASS } from './Journey'

/** One question from each unit (rotating which one), for a 13-question mixed review. */
const QUESTIONS = UNITS.filter((u) => u.quiz.length > 0).map((u, i) => u.quiz[(i + 1) % u.quiz.length])

export function FinalQuiz() {
  const { record } = useProgress()
  const [score, setScore] = useState<number | null>(null)
  return (
    <div>
      <header className="lesson-head">
        <div>
          <p className="lesson-kicker">
            <a href={href.journey}>Journey</a> / Final
          </p>
          <h1>Final Quiz</h1>
          <p className="muted" style={{ margin: '0.5rem 0 0' }}>
            One question from every unit. 70% to finish the journey.
          </p>
        </div>
        <LineCat mood={score !== null && score >= PASS ? 'party' : 'idle'} size={80} />
      </header>
      <Quiz
        questions={QUESTIONS}
        title="Final review"
        onFinish={(s) => {
          setScore(s)
          record('final', s)
        }}
      />
      {score !== null && (
        <div className="prose" style={{ marginTop: '2rem' }}>
          <h2>{score >= PASS ? 'Journey complete.' : 'Almost there.'}</h2>
          <p>Now put real numbers in. The simulator starts with Google in California; switch company, state, or year anytime.</p>
          <a className="btn btn-primary" href={href.simulator('google-ca')}>
            Open the simulator →
          </a>
        </div>
      )}
    </div>
  )
}
