import { describe, expect, it } from 'vitest'
import { alertKey, diffAlerts, vapidKey } from './alerts'
import { pauseTimer, startTimer } from './timer'
import type { ActiveTimer } from './cooking'

const timer = (recipeId: string, step: number, seconds: number, at = 0): ActiveTimer => ({
  recipeId,
  recipeTitle: recipeId.toUpperCase(),
  step,
  state: startTimer(seconds, at),
})

describe('diffAlerts', () => {
  it('schedules a running timer that is not known yet', () => {
    const { schedule, cancel, next } = diffAlerts({}, [timer('a', 1, 600)], 0)
    expect(schedule).toEqual([{ key: alertKey('a', 1), recipeId: 'a', recipeTitle: 'A', step: 1, fireAt: 600_000 }])
    expect(cancel).toEqual([])
    expect(next).toEqual({ 'a:1': 600_000 })
  })
  it('does nothing when nothing changed', () => {
    const t = timer('a', 1, 600)
    const { schedule, cancel } = diffAlerts({ 'a:1': 600_000 }, [t], 1000)
    expect(schedule).toEqual([])
    expect(cancel).toEqual([])
  })
  it('reschedules when time was added', () => {
    const t = { ...timer('a', 1, 600), state: { ...startTimer(600, 0), endsAt: 720_000 } }
    expect(diffAlerts({ 'a:1': 600_000 }, [t], 1000).schedule.map((s) => s.fireAt)).toEqual([720_000])
  })
  it('cancels a paused timer and one that is gone', () => {
    const paused = { ...timer('a', 1, 600), state: pauseTimer(startTimer(600, 0), 1000) }
    const { cancel, next } = diffAlerts({ 'a:1': 600_000, 'b:2': 900_000 }, [paused], 1000)
    expect(cancel.sort()).toEqual(['a:1', 'b:2'])
    expect(next).toEqual({})
  })
  it('never schedules a timer that is about to end or already ended', () => {
    const { schedule, next } = diffAlerts({}, [timer('a', 1, 10, 0)], 9500)
    expect(schedule).toEqual([])
    expect(next).toEqual({})
  })
  it('handles several recipes at once', () => {
    const { schedule } = diffAlerts({}, [timer('a', 1, 600), timer('b', 3, 300)], 0)
    expect(schedule.map((s) => s.key)).toEqual(['a:1', 'b:3'])
  })
})

describe('vapidKey', () => {
  it('decodes url-safe base64 into bytes', () => {
    expect([...vapidKey('AQID')]).toEqual([1, 2, 3])
    expect([...vapidKey('_-8')]).toEqual([255, 239])
  })
})
