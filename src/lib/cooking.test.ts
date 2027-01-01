import { describe, expect, it } from 'vitest'
import { collectFinished, pruneSaved, resumeStep, type ActiveTimer } from './cooking'
import { pauseTimer, startTimer } from './timer'

const HOUR = 3_600_000
const timer = (recipeId: string, step: number, seconds: number, at = 0): ActiveTimer => ({
  recipeId,
  recipeTitle: recipeId.toUpperCase(),
  step,
  state: startTimer(seconds, at),
})

describe('resumeStep', () => {
  const sessions = { a: { step: 3, at: 0 } }
  it('returns the saved step for that recipe', () => {
    expect(resumeStep(sessions, 'a', 10)).toBe(3)
  })
  it('starts at the beginning when nothing is saved', () => {
    expect(resumeStep(sessions, 'b', 10)).toBe(0)
  })
  it('stays inside the recipe if steps were removed since', () => {
    expect(resumeStep(sessions, 'a', 2)).toBe(1)
    expect(resumeStep(sessions, 'a', 0)).toBe(0)
  })
})

describe('collectFinished', () => {
  it('moves timers that ran out to the finished list, in order', () => {
    const { remaining, finished } = collectFinished([timer('a', 1, 10), timer('b', 2, 100), timer('c', 3, 5)], 20_000)
    expect(finished.map((t) => t.recipeId)).toEqual(['a', 'c'])
    expect(remaining.map((t) => t.recipeId)).toEqual(['b'])
  })
  it('never finishes a paused timer', () => {
    const paused = { ...timer('a', 1, 10), state: pauseTimer(startTimer(10, 0), 1000) }
    expect(collectFinished([paused], 999_999).finished).toEqual([])
  })
})

describe('pruneSaved', () => {
  const now = 100 * HOUR
  it('keeps recent sessions and timers', () => {
    const out = pruneSaved({ sessions: { a: { step: 2, at: now - HOUR } }, timers: [timer('a', 1, 600, now)] }, now)
    expect(out.sessions.a.step).toBe(2)
    expect(out.timers).toHaveLength(1)
  })
  it('drops sessions older than half a day', () => {
    const out = pruneSaved({ sessions: { a: { step: 2, at: now - 13 * HOUR } }, timers: [] }, now)
    expect(out.sessions).toEqual({})
  })
  it('drops timers that ended long ago, but keeps ones that just ended so they can ring', () => {
    const stale = timer('a', 1, 60, now - 8 * HOUR)
    const justEnded = timer('b', 1, 60, now - 2 * 60_000)
    expect(pruneSaved({ sessions: {}, timers: [stale, justEnded] }, now).timers.map((t) => t.recipeId)).toEqual(['b'])
  })
  it('survives corrupt or unexpected data', () => {
    for (const bad of [null, undefined, 'x', 42, {}, { sessions: 'no', timers: 7 }, { sessions: { a: { step: 'x' } }, timers: [{ nope: 1 }] }]) {
      const out = pruneSaved(bad, now)
      expect(out).toEqual({ sessions: {}, timers: [] })
    }
  })
})
