import type { Recipe } from './types'

/** Last-write-wins by `updated_at`; recipes with pending local changes are never replaced. */
export function mergeRecipes(local: Recipe[], remote: Recipe[], pendingIds: Set<string>): Recipe[] {
  const byId = new Map(local.map((r) => [r.id, r]))
  for (const incoming of remote) {
    const current = byId.get(incoming.id)
    if (!current) {
      byId.set(incoming.id, incoming)
    } else if (!pendingIds.has(incoming.id) && incoming.updated_at > current.updated_at) {
      byId.set(incoming.id, incoming)
    }
  }
  return [...byId.values()]
}
