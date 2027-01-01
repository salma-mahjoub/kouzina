import { describe, expect, it } from 'vitest'
import { findDuration, formatClock, formatDuration, isCookingStep } from './duration'

describe('findDuration', () => {
  it('reads minutes in French and English', () => {
    expect(findDuration('Cuire 25 minutes à 180°C.')).toBe(25 * 60)
    expect(findDuration('Bake for 20 min')).toBe(20 * 60)
    expect(findDuration('Laisser reposer 5 mn')).toBe(5 * 60)
  })

  it('reads hours, with or without minutes', () => {
    expect(findDuration('Mijoter 2 heures')).toBe(2 * 3600)
    expect(findDuration('Cuire 1h30')).toBe(5400)
    expect(findDuration('Cook 1 h 15 min')).toBe(4500)
    expect(findDuration('une demi-heure au four')).toBe(1800)
  })

  it('reads seconds', () => {
    expect(findDuration('Saisir 30 secondes')).toBe(30)
  })

  it('takes the lower bound of a range', () => {
    expect(findDuration('Cuire 20 à 25 minutes')).toBe(20 * 60)
    expect(findDuration('Bake 20-25 minutes')).toBe(20 * 60)
  })

  it('keeps the longest when a step has several durations', () => {
    expect(findDuration('Mélanger 2 minutes puis cuire 30 minutes')).toBe(30 * 60)
  })

  it('ignores temperatures and quantities', () => {
    expect(findDuration('Préchauffer le four à 180°C.')).toBeNull()
    expect(findDuration('Ajouter 200 g de farine')).toBeNull()
    expect(findDuration('Mélanger doucement')).toBeNull()
  })
})

describe('isCookingStep', () => {
  it('spots steps where something cooks or rests in the heat', () => {
    expect(isCookingStep('Enfourner le gâteau')).toBe(true)
    expect(isCookingStep('Laisser mijoter à feu doux')).toBe(true)
    expect(isCookingStep('Bake until golden')).toBe(true)
    expect(isCookingStep('Mélanger la farine et le sucre')).toBe(false)
  })
})

describe('formatClock', () => {
  it('formats minutes and seconds, then hours', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(65)).toBe('01:05')
    expect(formatClock(3725)).toBe('1:02:05')
    expect(formatClock(-3)).toBe('00:00')
  })
})

describe('formatDuration', () => {
  it('writes a short label', () => {
    expect(formatDuration(30)).toBe('30 s')
    expect(formatDuration(25 * 60)).toBe('25 min')
    expect(formatDuration(90)).toBe('1 min 30 s')
    expect(formatDuration(3600)).toBe('1 h')
    expect(formatDuration(5400)).toBe('1 h 30')
  })
})
