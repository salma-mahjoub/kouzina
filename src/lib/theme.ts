import { writable } from 'svelte/store'

export type ThemePref = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'recipes.theme'
const BAR = { light: '#b3261e', dark: '#171110' }

export function resolveTheme(pref: ThemePref, systemDark: boolean): 'light' | 'dark' {
  return pref === 'system' ? (systemDark ? 'dark' : 'light') : pref
}

function stored(): ThemePref {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

export const theme = writable<ThemePref>(stored())

function apply(pref: ThemePref): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (pref === 'system') delete root.dataset.theme
  else root.dataset.theme = pref
  const dark = matchMedia('(prefers-color-scheme: dark)').matches
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[resolveTheme(pref, dark)])
}

theme.subscribe((pref) => {
  if (typeof localStorage !== 'undefined') {
    if (pref === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, pref)
  }
  apply(pref)
})

if (typeof matchMedia !== 'undefined') {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    let current: ThemePref = 'system'
    theme.subscribe((v) => (current = v))()
    apply(current)
  })
}
