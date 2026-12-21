/**
 * Quiz progress — the ONLY thing this site can ever store, and only if the user opts in.
 * Storage: this browser's localStorage, on this device. Never sent anywhere.
 * Simulator inputs are never passed to this module.
 */
import { createContext, createElement, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

const KEY = 'pgf101.progress.v1'

export interface ProgressState {
  /** unit id -> best quiz score (0..1) */
  scores: Record<string, number>
}

interface ProgressApi extends ProgressState {
  saving: boolean
  setSaving: (on: boolean) => void
  record: (unitKey: string, score: number) => void
  erase: () => void
}

function readSaved(): ProgressState | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ProgressState
    return parsed && typeof parsed.scores === 'object' ? { scores: parsed.scores } : null
  } catch {
    return null
  }
}

function write(state: ProgressState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ scores: state.scores }))
  } catch {
    /* storage disabled — progress simply stays in memory */
  }
}

function remove() {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

const Ctx = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const saved = useMemo(readSaved, [])
  const [saving, setSavingState] = useState(saved !== null)
  const [scores, setScores] = useState<Record<string, number>>(saved?.scores ?? {})

  const setSaving = useCallback(
    (on: boolean) => {
      setSavingState(on)
      if (on) write({ scores })
      else remove()
    },
    [scores],
  )

  const record = useCallback(
    (unitKey: string, score: number) => {
      setScores((prev) => {
        const next = { ...prev, [unitKey]: Math.max(prev[unitKey] ?? 0, score) }
        if (saving) write({ scores: next })
        return next
      })
    },
    [saving],
  )

  const erase = useCallback(() => {
    setScores({})
    remove()
    setSavingState(false)
  }, [])

  const api = useMemo(() => ({ scores, saving, setSaving, record, erase }), [scores, saving, setSaving, record, erase])
  return createElement(Ctx.Provider, { value: api }, children)
}

export function useProgress(): ProgressApi {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProgress outside ProgressProvider')
  return v
}
