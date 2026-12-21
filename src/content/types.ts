import type { ComponentType } from 'react'

interface QBase {
  prompt: string
  /** Shown after answering, right or wrong. */
  explain: string
  /** Source id from data/sources.ts */
  source?: string
}

export interface MCQ extends QBase {
  type: 'mcq'
  options: string[]
  answer: number
}
export interface TrueFalse extends QBase {
  type: 'tf'
  answer: boolean
}
export interface BucketSort extends QBase {
  type: 'bucket'
  buckets: { id: string; label: string; fill: string }[]
  items: { label: string; bucket: string }[]
}
export interface SliderGuess extends QBase {
  type: 'slider'
  min: number
  max: number
  step: number
  answer: number
  /** Accept answers within ± tolerance. */
  tolerance: number
  unit: 'usd' | 'pct' | 'years' | 'number'
}
export interface OrderSteps extends QBase {
  type: 'order'
  /** In the correct order; shuffled for display. */
  steps: string[]
}

export type Question = MCQ | TrueFalse | BucketSort | SliderGuess | OrderSteps

export interface Unit {
  id: number
  title: string
  /** One-line promise shown on the journey map. */
  blurb: string
  minutes: number
  /** Accent color variable for this unit, e.g. 'var(--sage)'. */
  accent: string
  /** Ordered source ids. Footnote [n] = position in this list. */
  sources: string[]
  Lesson: ComponentType
  quiz: Question[]
}
