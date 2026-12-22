const NUM = String.raw`\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?`
const LEADING = new RegExp(`^(${NUM})(?:(\\s*(?:à|a|to|-|–)\\s*)(${NUM}))?`, 'i')

function parseNumber(raw: string): number {
  const mixed = raw.match(/^(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])
  const frac = raw.match(/^(\d+)\/(\d+)$/)
  if (frac) return Number(frac[1]) / Number(frac[2])
  return Number(raw.replace(',', '.'))
}

function formatNumber(value: number, useFraction: boolean, useComma: boolean): string {
  const rounded = Math.round(value * 100) / 100
  if (Number.isInteger(rounded)) return String(rounded)
  if (useFraction) {
    const whole = Math.floor(rounded)
    for (const den of [2, 3, 4]) {
      const num = Math.round((rounded - whole) * den)
      if (num > 0 && Math.abs(whole + num / den - rounded) < 0.01) {
        return whole > 0 ? `${whole} ${num}/${den}` : `${num}/${den}`
      }
    }
  }
  const text = String(rounded)
  return useComma ? text.replace('.', ',') : text
}

/** Rescales the leading quantity (or range) of an ingredient line from one serving count to another. */
export function scaleLine(line: string, from: number, to: number): string {
  if (!(from > 0) || !(to > 0) || !Number.isFinite(from) || !Number.isFinite(to)) return line
  const match = line.match(LEADING)
  if (!match) return line

  const ratio = to / from
  const [whole, first, separator, second] = match
  const scaled = [first, second].map((part) =>
    part === undefined ? undefined : formatNumber(parseNumber(part) * ratio, !/[.,]/.test(part), part.includes(',')),
  )
  const out = separator ? `${scaled[0]}${separator}${scaled[1]}` : scaled[0]
  return out + line.slice(whole.length)
}
