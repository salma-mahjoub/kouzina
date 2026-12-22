import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { Outbox } from './outbox'
import type { Op, Recipe } from './types'

const recipe = (id: string): Recipe => ({
  id, title: id, category_id: null, ingredients: [], steps: [], notes: '',
  source_url: null, photo_path: null, servings: 4, deleted: false, updated_at: '2026-01-01T00:00:00.000Z',
})
const op = (id: string): Op => ({ kind: 'recipe', recipe: recipe(id) })
const ids = (ops: Op[]) => ops.map((o) => (o.kind === 'recipe' ? o.recipe.id : o.kind))

let n = 0
let box: Outbox
beforeEach(() => {
  box = new Outbox(`test-${n++}`)
})

describe('Outbox', () => {
  it('persists operations across instances', async () => {
    const name = `persist-${n++}`
    await new Outbox(name).push(op('a'))
    expect(ids(await new Outbox(name).pending())).toEqual(['a'])
  })

  it('drains in order and empties', async () => {
    await box.push(op('a'))
    await box.push(op('b'))
    const seen: string[] = []
    await box.drain(async (o) => void seen.push(...ids([o])))
    expect(seen).toEqual(['a', 'b'])
    expect(await box.pending()).toEqual([])
  })

  it('stops at the first failing recipe op and keeps it', async () => {
    await box.push(op('a'))
    await box.push(op('b'))
    await box.push(op('c'))
    const result = await box.drain(async (o) => {
      if (ids([o])[0] === 'b') throw new Error('offline')
    })
    expect(result.failed).toBe(true)
    expect(ids(await box.pending())).toEqual(['b', 'c'])
  })

  it('does not let a failed photo upload block later operations', async () => {
    await box.push({ kind: 'photo', recipeId: 'a', path: 'u/a.jpg', blob: new Blob(['x']) })
    await box.push(op('b'))
    await box.drain(async (o) => {
      if (o.kind === 'photo') throw new Error('upload failed')
    })
    expect((await box.pending()).map((o) => o.kind)).toEqual(['photo'])
  })
})

describe('Outbox category deletion', () => {
  it('keeps category-delete operations in order', async () => {
    const box2 = new Outbox(`del-${n++}`)
    await box2.push({ kind: 'category-delete', id: 'c1' })
    expect((await box2.pending()).map((o) => o.kind)).toEqual(['category-delete'])
  })
})
