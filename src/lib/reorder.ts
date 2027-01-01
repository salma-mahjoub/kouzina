/** Returns a copy of `list` with the item at `from` moved to `to`. Out-of-range indexes leave it unchanged. */
export function move<T>(list: readonly T[], from: number, to: number): T[] {
  const copy = [...list]
  if (from < 0 || from >= copy.length || to < 0 || to >= copy.length || from === to) return copy
  const [item] = copy.splice(from, 1)
  copy.splice(to, 0, item)
  return copy
}
