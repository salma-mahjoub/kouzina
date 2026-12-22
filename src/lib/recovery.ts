const MAX = 16

/** Uppercases and strips everything that is not a letter or digit; caps at 16 characters. */
export function normalizeRecoveryCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, MAX)
}

/** Formats as XXXX-XXXX-XXXX-XXXX (also while the user is still typing). */
export function formatRecoveryCode(input: string): string {
  return (normalizeRecoveryCode(input).match(/.{1,4}/g) ?? []).join('-')
}
