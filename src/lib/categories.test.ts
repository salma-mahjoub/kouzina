import { describe, expect, it } from 'vitest'
import { categoryLabel, normalize } from './categories'

describe('categories helpers', () => {
  it('translates default categories by key and uses the name for custom ones', () => {
    const tr = (k: string) => `T:${k}`
    expect(categoryLabel({ id: '1', key: 'sweet', name: null }, tr)).toBe('T:sweet')
    expect(categoryLabel({ id: '2', key: null, name: 'Boissons' }, tr)).toBe('Boissons')
  })
  it('normalizes accents and case', () => {
    expect(normalize('Gâteau À la CRÈME')).toBe('gateau a la creme')
  })
})
