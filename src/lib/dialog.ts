import { get, writable } from 'svelte/store'

export interface DialogOptions {
  title: string
  message?: string
  /** Bullet points shown under the message. */
  items?: string[]
  confirmLabel: string
  /** Leave out for an information-only dialog with a single button. */
  cancelLabel?: string
  danger?: boolean
}

type Pending = DialogOptions & { resolve: (ok: boolean) => void }

export const dialog = writable<Pending | null>(null)

/** Shows the in-app confirmation sheet; resolves true when the user confirms. */
export function ask(options: DialogOptions): Promise<boolean> {
  return new Promise((resolve) => dialog.set({ ...options, resolve }))
}

export function answer(ok: boolean): void {
  const current = get(dialog)
  dialog.set(null)
  current?.resolve(ok)
}

/** Shows a message with a single button; resolves once it is dismissed. */
export async function inform(options: Omit<DialogOptions, 'cancelLabel'>): Promise<void> {
  await ask({ ...options, cancelLabel: undefined })
}
