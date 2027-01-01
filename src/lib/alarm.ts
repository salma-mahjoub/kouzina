/**
 * The sound played when a timer ends. It is synthesised, so the app ships no audio file.
 * To use a recorded sound instead, replace `chime()` with playing an <audio> element.
 */
let context: AudioContext | null = null

type AudioContextCtor = typeof AudioContext
const Ctor = (): AudioContextCtor | undefined =>
  typeof window === 'undefined'
    ? undefined
    : window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext

/** Browsers only allow sound after a tap: call this from the tap that starts a timer. */
export function prepareAlarm(): void {
  const AC = Ctor()
  if (!AC) return
  context ??= new AC()
  void context.resume()
}

// A bright three-note bell: E6, G6, C7.
const NOTES = [1318.5, 1568, 2093]

function chime(): void {
  if (!context) return
  const start = context.currentTime
  NOTES.forEach((freq, i) => {
    const at = start + i * 0.16
    const osc = context!.createOscillator()
    const gain = context!.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.35, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1)
    osc.connect(gain).connect(context!.destination)
    osc.start(at)
    osc.stop(at + 1.2)
  })
}

/** Rings every 2 seconds, and vibrates where supported, until the returned function is called. */
export function startAlarm(maxSeconds = 60): () => void {
  prepareAlarm()
  const ring = () => {
    chime()
    navigator.vibrate?.([200, 100, 200])
  }
  ring()
  const every = setInterval(ring, 2000)
  const limit = setTimeout(() => clearInterval(every), maxSeconds * 1000)
  return () => {
    clearInterval(every)
    clearTimeout(limit)
    navigator.vibrate?.(0)
  }
}
