import { writable } from 'svelte/store'

const STORAGE_KEY = 'recipes.onboarded'

function read(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/** True once the language choice and the short introduction have been seen on this device. */
export const onboarded = writable<boolean>(read())

export function finishOnboarding(): void {
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Private mode: the introduction simply shows again next time.
  }
  onboarded.set(true)
}
