import { mount } from 'svelte'
import './styles/theme.css'
import './lib/theme'
import App from './App.svelte'
import { session } from './lib/auth'

const started = performance.now()
const MIN_SPLASH_MS = 1500

mount(App, { target: document.getElementById('app')! })

// Keep the splash up long enough to enjoy the animation, and until we know if someone is signed in.
const unsubscribe = session.subscribe((value) => {
  if (value === undefined) return
  const wait = Math.max(0, MIN_SPLASH_MS - (performance.now() - started))
  setTimeout(() => {
    const splash = document.getElementById('splash')
    splash?.classList.add('hide')
    setTimeout(() => splash?.remove(), 700)
  }, wait)
  queueMicrotask(() => unsubscribe())
})
