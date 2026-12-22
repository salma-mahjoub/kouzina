import { openDB } from 'idb'
import { derived, get, writable } from 'svelte/store'
import { mergeRecipes } from './merge'
import { Outbox } from './outbox'
import { compressPhoto } from './photo'
import { supabase } from './supabase'
import type { Category, Op, Recipe, RecipeInput } from './types'

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error'

const cache = openDB('recipes-cache', 1, {
  upgrade(db) {
    db.createObjectStore('recipes', { keyPath: 'id' })
    db.createObjectStore('categories', { keyPath: 'id' })
    db.createObjectStore('photos')
    db.createObjectStore('meta')
  },
})
const outbox = new Outbox()

export const allRecipes = writable<Recipe[]>([])
export const categories = writable<Category[]>([])
export const status = writable<SyncStatus>('idle')
export const pendingCount = writable(0)

export const recipes = derived(allRecipes, ($all) =>
  $all.filter((r) => !r.deleted).sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
)

let userId: string | null = null
let syncing = false
let syncAgain = false

const RECIPE_FIELDS = ['id', 'title', 'category_id', 'ingredients', 'steps', 'notes', 'source_url', 'photo_path', 'servings', 'deleted', 'updated_at'] as const

function toRecipe(row: Record<string, unknown>): Recipe {
  return Object.fromEntries(RECIPE_FIELDS.map((k) => [k, row[k]])) as unknown as Recipe
}

async function persist(): Promise<void> {
  const db = await cache
  const tx = db.transaction(['recipes', 'categories'], 'readwrite')
  await Promise.all([
    tx.objectStore('recipes').clear(),
    tx.objectStore('categories').clear(),
  ])
  for (const r of get(allRecipes)) tx.objectStore('recipes').put(r)
  for (const c of get(categories)) tx.objectStore('categories').put(c)
  await tx.done
}

/** Loads the local cache for this user (instantly, offline-safe), then syncs. */
export async function startStore(uid: string): Promise<void> {
  userId = uid
  const db = await cache
  if ((await db.get('meta', 'user')) !== uid) {
    await Promise.all([db.clear('recipes'), db.clear('categories'), db.clear('photos'), outbox.clear()])
    await db.put('meta', uid, 'user')
  }
  allRecipes.set((await db.getAll('recipes')) as Recipe[])
  categories.set((await db.getAll('categories')) as Category[])
  pendingCount.set((await outbox.pending()).length)
  void sync()
}

export function stopStore(): void {
  userId = null
  allRecipes.set([])
  categories.set([])
}

async function send(op: Op): Promise<void> {
  if (op.kind === 'recipe') {
    const { data } = await supabase.from('recipes').select('updated_at').eq('id', op.recipe.id).maybeSingle()
    if (data && data.updated_at > op.recipe.updated_at) return // remote is newer: it wins
    const { error } = await supabase.from('recipes').upsert(op.recipe)
    if (error) throw error
  } else if (op.kind === 'category') {
    const { error } = await supabase.from('categories').upsert(op.category)
    if (error) throw error
  } else if (op.kind === 'category-delete') {
    const { error } = await supabase.from('categories').delete().eq('id', op.id)
    if (error) throw error
  } else {
    const { error } = await supabase.storage.from('photos').upload(op.path, op.blob, {
      upsert: true,
      contentType: 'image/jpeg',
    })
    if (error) throw error
  }
}

export async function sync(): Promise<void> {
  if (!userId) return
  if (syncing) {
    syncAgain = true
    return
  }
  if (!navigator.onLine) {
    status.set('offline')
    return
  }
  syncing = true
  status.set('syncing')
  try {
    const result = await outbox.drain(send)
    const pending = await outbox.pending()
    pendingCount.set(pending.length)

    const [remoteRecipes, remoteCategories] = await Promise.all([
      supabase.from('recipes').select('*'),
      supabase.from('categories').select('id,name,key'),
    ])
    if (remoteRecipes.error || remoteCategories.error) throw remoteRecipes.error ?? remoteCategories.error

    const pendingIds = new Set(pending.flatMap((o) => (o.kind === 'recipe' ? [o.recipe.id] : [])))
    allRecipes.set(mergeRecipes(get(allRecipes), (remoteRecipes.data ?? []).map(toRecipe), pendingIds))

    const pendingCategories = new Map(pending.flatMap((o) => (o.kind === 'category' ? [[o.category.id, o.category] as const] : [])))
    const merged = new Map((remoteCategories.data as Category[]).map((c) => [c.id, c]))
    for (const [id, c] of pendingCategories) merged.set(id, c)
    for (const o of pending) if (o.kind === 'category-delete') merged.delete(o.id)
    categories.set([...merged.values()])

    await persist()
    status.set(result.failed ? 'error' : 'idle')
  } catch {
    status.set(navigator.onLine ? 'error' : 'offline')
  } finally {
    syncing = false
    if (syncAgain) {
      syncAgain = false
      void sync()
    }
  }
}

export async function saveRecipe(input: RecipeInput): Promise<string> {
  if (!userId) throw new Error('not signed in')
  const id = input.id ?? crypto.randomUUID()
  const existing = get(allRecipes).find((r) => r.id === id)
  let photo_path = input.removePhoto ? null : (existing?.photo_path ?? null)
  if (input.photo) photo_path = `${userId}/${id}.jpg`

  const recipe: Recipe = {
    id,
    title: input.title.trim(),
    category_id: input.category_id,
    ingredients: input.ingredients,
    steps: input.steps,
    notes: input.notes,
    source_url: input.source_url,
    servings: input.servings,
    photo_path,
    deleted: false,
    updated_at: new Date().toISOString(),
  }
  await commit(recipe)
  if (input.photo && photo_path) {
    const db = await cache
    await db.put('photos', await compressPhoto(input.photo, 400), photo_path)
    await outbox.push({ kind: 'photo', recipeId: id, path: photo_path, blob: input.photo })
    pendingCount.set((await outbox.pending()).length)
  }
  void sync()
  return id
}

export async function deleteRecipe(id: string): Promise<void> {
  const existing = get(allRecipes).find((r) => r.id === id)
  if (!existing) return
  await commit({ ...existing, deleted: true, updated_at: new Date().toISOString() })
  void sync()
}

async function commit(recipe: Recipe): Promise<void> {
  allRecipes.update((list) => [...list.filter((r) => r.id !== recipe.id), recipe])
  await persist()
  await outbox.push({ kind: 'recipe', recipe })
  pendingCount.set((await outbox.pending()).length)
}

export async function addCategory(name: string): Promise<string> {
  const category: Category = { id: crypto.randomUUID(), name: name.trim(), key: null }
  categories.update((list) => [...list, category])
  await persist()
  await outbox.push({ kind: 'category', category })
  void sync()
  return category.id
}

/** Deletes a custom category; its recipes become uncategorised. Default categories are kept. */
export async function deleteCategory(id: string): Promise<void> {
  const category = get(categories).find((c) => c.id === id)
  if (!category || category.key) return
  for (const r of get(allRecipes).filter((x) => x.category_id === id)) {
    await commit({ ...r, category_id: null, updated_at: new Date().toISOString() })
  }
  categories.update((list) => list.filter((c) => c.id !== id))
  await persist()
  await outbox.push({ kind: 'category-delete', id })
  pendingCount.set((await outbox.pending()).length)
  void sync()
}

/** Returns an object URL for a recipe photo: cached thumbnail, or the full image when `full` and online. */
export async function getPhotoUrl(path: string, full = false): Promise<string | null> {
  const db = await cache
  const thumb = (await db.get('photos', path)) as Blob | undefined
  if (thumb && (!full || !navigator.onLine)) return URL.createObjectURL(thumb)
  if (!navigator.onLine) return null
  const { data, error } = await supabase.storage.from('photos').download(path)
  if (error || !data) return thumb ? URL.createObjectURL(thumb) : null
  if (full) return URL.createObjectURL(data)
  const small = await compressPhoto(data, 400)
  await db.put('photos', small, path)
  return URL.createObjectURL(small)
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => void sync())
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void sync())
}
