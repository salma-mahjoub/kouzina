import { readable } from 'svelte/store'

export type Route =
  | { name: 'home' }
  | { name: 'new' }
  | { name: 'profile' }
  | { name: 'settings' }
  | { name: 'about' }
  | { name: 'recipe'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'cook'; id: string; servings?: number }

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  const [head, id] = path.split('/')
  if (head === 'new') return { name: 'new' }
  if (head === 'profile') return { name: 'profile' }
  if (head === 'settings') return { name: 'settings' }
  if (head === 'about') return { name: 'about' }
  if (id && head === 'r') return { name: 'recipe', id }
  if (id && head === 'edit') return { name: 'edit', id }
  if (id && head === 'cook') {
    const s = Number(new URLSearchParams(query).get('s'))
    return { name: 'cook', id, servings: s > 0 ? s : undefined }
  }
  return { name: 'home' }
}

export const route = readable<Route>(parseRoute(location.hash), (set) => {
  const onChange = () => set(parseRoute(location.hash))
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
})

export function go(hash: string): void {
  location.hash = hash
}
