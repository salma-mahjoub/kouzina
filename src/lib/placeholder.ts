export type PlaceholderKind = 'sweet' | 'savory' | 'other'

/** Which family of drawings a recipe without a photo gets, from its category key. */
export function placeholderKind(categoryKey: string | null | undefined): PlaceholderKind {
  return categoryKey === 'sweet' || categoryKey === 'savory' ? categoryKey : 'other'
}

/** Small deterministic hash, so the same recipe always gets the same drawing. */
export function hashSeed(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Picks `count` distinct entries from `pool`, starting from a seed-dependent offset. */
export function pickDistinct<T>(pool: readonly T[], seed: string, count: number): T[] {
  const start = hashSeed(seed) % pool.length
  const step = 1 + (hashSeed(seed + '!') % (pool.length - 1))
  const picked: T[] = []
  for (let i = 0; picked.length < Math.min(count, pool.length) && i < pool.length * 3; i++) {
    const item = pool[(start + i * step) % pool.length]
    if (!picked.includes(item)) picked.push(item)
  }
  return picked
}
