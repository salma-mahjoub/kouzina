import { describe, expect, it } from 'vitest'
import { mergeRecipes } from './merge'
import type { Recipe } from './types'

const base: Recipe = {
  id: 'a', title: 'x', category_id: null, ingredients: [], steps: [], notes: '',
  source_url: null, photo_path: null, servings: 4, deleted: false, updated_at: '2026-01-01T00:00:00.000Z',
}
const r = (over: Partial<Recipe>): Recipe => ({ ...base, ...over })

describe('mergeRecipes', () => {
  it('takes the remote row when it is newer', () => {
    const out = mergeRecipes([r({ title: 'old' })], [r({ title: 'new', updated_at: '2026-02-01T00:00:00.000Z' })], new Set())
    expect(out).toHaveLength(1)
    expect(out[0].title).toBe('new')
  })
  it('keeps the local row when it is newer', () => {
    const out = mergeRecipes([r({ title: 'mine', updated_at: '2026-03-01T00:00:00.000Z' })], [r({ title: 'theirs' })], new Set())
    expect(out[0].title).toBe('mine')
  })
  it('never overwrites a recipe with pending local changes', () => {
    const out = mergeRecipes([r({ title: 'mine' })], [r({ title: 'theirs', updated_at: '2027-01-01T00:00:00.000Z' })], new Set(['a']))
    expect(out[0].title).toBe('mine')
  })
  it('adds recipes that only exist remotely, without duplicates', () => {
    const out = mergeRecipes([r({ id: 'a' })], [r({ id: 'a' }), r({ id: 'b' })], new Set())
    expect(out.map((x) => x.id).sort()).toEqual(['a', 'b'])
  })
  it('keeps recipes that only exist locally (not yet synced)', () => {
    const out = mergeRecipes([r({ id: 'new' })], [], new Set(['new']))
    expect(out.map((x) => x.id)).toEqual(['new'])
  })
})
