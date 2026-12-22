/** Keeps the screen on while cooking. Returns a release function; does nothing where unsupported. */
export async function keepAwake(): Promise<() => void> {
  if (!('wakeLock' in navigator)) return () => {}
  let lock: WakeLockSentinel | null = null
  let released = false
  const acquire = async () => {
    try {
      lock = await navigator.wakeLock.request('screen')
    } catch {
      lock = null
    }
  }
  const onVisible = () => document.visibilityState === 'visible' && !released && void acquire()
  document.addEventListener('visibilitychange', onVisible)
  await acquire()
  return () => {
    released = true
    document.removeEventListener('visibilitychange', onVisible)
    void lock?.release()
  }
}
