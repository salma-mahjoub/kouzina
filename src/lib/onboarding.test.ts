import { get } from 'svelte/store'
import { beforeEach, describe, expect, it, vi } from 'vitest'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}

describe('onboarding', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubGlobal('localStorage', memoryStorage())
  })

  it('starts as not seen', async () => {
    const { onboarded } = await import('./onboarding')
    expect(get(onboarded)).toBe(false)
  })

  it('is remembered once finished, including after a reload', async () => {
    const first = await import('./onboarding')
    first.finishOnboarding()
    expect(get(first.onboarded)).toBe(true)

    vi.resetModules()
    const reloaded = await import('./onboarding')
    expect(get(reloaded.onboarded)).toBe(true)
  })
})
