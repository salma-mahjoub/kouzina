import { describe, expect, it } from 'vitest'
import { countIngredients, groupIngredients, headingText, isHeading, makeHeading } from './ingredients'

describe('ingredient sections', () => {
  it('stores a section title as a marked line and reads it back', () => {
    const line = makeHeading('Ganache')
    expect(isHeading(line)).toBe(true)
    expect(headingText(line)).toBe('Ganache')
    expect(isHeading('200 g de farine')).toBe(false)
  })

  it('keeps a list without titles as a single untitled group', () => {
    expect(groupIngredients(['a', 'b'])).toEqual([
      { title: null, items: [{ line: 'a', index: 0 }, { line: 'b', index: 1 }] },
    ])
  })

  it('splits at each title, keeping ingredients before the first title untitled', () => {
    const groups = groupIngredients(['eau', makeHeading('Pâte'), 'farine', 'sel', makeHeading('Ganache'), 'chocolat'])
    expect(groups.map((g) => [g.title, g.items.map((i) => i.line)])).toEqual([
      [null, ['eau']],
      ['Pâte', ['farine', 'sel']],
      ['Ganache', ['chocolat']],
    ])
    expect(groups[2].items[0].index).toBe(5)
  })

  it('drops empty groups and blank lines', () => {
    expect(groupIngredients([makeHeading('Vide'), '', makeHeading('Pâte'), 'farine']).map((g) => g.title)).toEqual(['Pâte'])
  })

  it('counts only real ingredients', () => {
    expect(countIngredients([makeHeading('Pâte'), 'farine', ' ', 'sel'])).toBe(2)
  })
})
