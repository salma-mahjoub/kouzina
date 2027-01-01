import { describe, expect, it } from 'vitest'
import { move } from './reorder'

describe('move', () => {
  it('moves an item up and down', () => {
    expect(move(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c'])
    expect(move(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd'])
  })
  it('does not change the original list', () => {
    const list = ['a', 'b']
    move(list, 0, 1)
    expect(list).toEqual(['a', 'b'])
  })
  it('ignores impossible moves', () => {
    expect(move(['a', 'b'], 0, 5)).toEqual(['a', 'b'])
    expect(move(['a', 'b'], -1, 0)).toEqual(['a', 'b'])
    expect(move(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
  })
})
