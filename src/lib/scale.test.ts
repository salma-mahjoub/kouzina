import { describe, expect, it } from 'vitest'
import { scaleLine } from './scale'

describe('scaleLine', () => {
  it('scales a whole number', () => {
    expect(scaleLine('200 g farine', 4, 6)).toBe('300 g farine')
  })
  it('scales a fraction', () => {
    expect(scaleLine('1/2 tasse de lait', 2, 4)).toBe('1 tasse de lait')
    expect(scaleLine('1 tasse', 4, 2)).toBe('1/2 tasse')
  })
  it('keeps the comma decimal style', () => {
    expect(scaleLine('1,5 L eau', 2, 4)).toBe('3 L eau')
    expect(scaleLine('1,5 L eau', 4, 2)).toBe('0,75 L eau')
  })
  it('scales both ends of a range', () => {
    expect(scaleLine('2 à 3 oeufs', 2, 4)).toBe('4 à 6 oeufs')
    expect(scaleLine('2-3 eggs', 2, 4)).toBe('4-6 eggs')
  })
  it('handles mixed numbers', () => {
    expect(scaleLine('1 1/2 cups flour', 2, 4)).toBe('3 cups flour')
  })
  it('leaves lines without a quantity untouched', () => {
    expect(scaleLine('sel', 2, 6)).toBe('sel')
    expect(scaleLine('', 2, 6)).toBe('')
  })
  it('never produces NaN or changes anything on bad servings', () => {
    expect(scaleLine('200 g farine', 0, 4)).toBe('200 g farine')
    expect(scaleLine('200 g farine', 4, 0)).toBe('200 g farine')
    expect(scaleLine('200 g farine', 4, Number.NaN)).toBe('200 g farine')
  })
})
