const UNIT = String.raw`(h|hr|hrs|heures?|hours?|min|mins|mn|minutes?|s|sec|secs|secondes?|seconds?)(?!\p{L})`
const NUMBER = String.raw`\d+(?:[.,]\d+)?`
// "20 minutes", "20-25 min", "20 à 25 minutes", "1h30", "1 h 15 min"
const DURATION = new RegExp(
  `(${NUMBER})(?:\\s*(?:à|a|to|-|–)\\s*${NUMBER})?\\s*${UNIT}(?:\\s*(\\d{1,2})(?!\\s*[°%\\d])\\s*(?:min|mins|mn|minutes?)?\\b)?`,
  'giu',
)
const HALF_HOUR = /\b(?:une\s+)?demi[-\s]?heure\b|\bhalf\s+an\s+hour\b/i

const COOKING = /\b(cuir\w*|cuisson|cuit\w*|enfour\w*|four|oven|mijot\w*|bouill\w*|frire|friture|fri[ts]\w*|grill\w*|r[ôo]ti\w*|dor[ée]\w*|saisi\w*|gratin\w*|bake\w*|cook\w*|simmer\w*|boil\w*|fry\w*|roast\w*|sear\w*|broil\w*)\b/i

function toSeconds(value: number, unit: string): number {
  const u = unit.toLowerCase()
  if (u.startsWith('h')) return value * 3600
  if (u.startsWith('s')) return value
  return value * 60
}

/** Longest duration mentioned in a step, in seconds, or null. A range like "20 à 25 min" gives the lower end. */
export function findDuration(text: string): number | null {
  let best: number | null = HALF_HOUR.test(text) ? 1800 : null
  for (const match of text.matchAll(DURATION)) {
    const value = Number(match[1].replace(',', '.'))
    let seconds = toSeconds(value, match[2])
    if (match[3] && match[2].toLowerCase().startsWith('h')) seconds += Number(match[3]) * 60
    if (seconds > 0 && (best === null || seconds > best)) best = seconds
  }
  return best
}

/** True for steps about cooking, baking, simmering... where a timer is likely wanted. */
export function isCookingStep(text: string): boolean {
  return COOKING.test(text)
}

/** "mm:ss", or "h:mm:ss" from one hour. */
export function formatClock(totalSeconds: number): string {
  const total = Math.max(0, Math.ceil(totalSeconds))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

/** Short human label: "30 s", "25 min", "1 min 30 s", "1 h 30". */
export function formatDuration(totalSeconds: number): string {
  const total = Math.round(totalSeconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return m > 0 ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`
  if (m > 0) return s > 0 ? `${m} min ${s} s` : `${m} min`
  return `${s} s`
}
