import { describe, expect, it } from 'vitest'
import { answer, ask, dialog } from './dialog'
import { get } from 'svelte/store'

const options = { title: 't', confirmLabel: 'Yes', cancelLabel: 'No' }

describe('dialog', () => {
  it('resolves true on confirm and closes', async () => {
    const result = ask(options)
    expect(get(dialog)?.title).toBe('t')
    answer(true)
    expect(await result).toBe(true)
    expect(get(dialog)).toBeNull()
  })
  it('resolves false on cancel', async () => {
    const result = ask(options)
    answer(false)
    expect(await result).toBe(false)
  })
})
