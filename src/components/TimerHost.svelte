<script lang="ts">
  import { fade, fly } from 'svelte/transition'
  import { activeTimers, clock, dismissRinging, rememberStep, ringing } from '../lib/cooking'
  import { formatClock } from '../lib/duration'
  import { iosEase } from '../lib/ease'
  import { tr } from '../lib/i18n'
  import { go, route } from '../lib/route'
  import { isRunning, remainingMs } from '../lib/timer'
  import Icon from './Icon.svelte'

  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const ms = (n: number) => (calm ? 0 : n)

  // Timers sorted by what ends first; the pill shows that one, and how many others are running.
  const sorted = $derived([...$activeTimers].sort((a, b) => remainingMs(a.state, $clock) - remainingMs(b.state, $clock)))
  const first = $derived(sorted[0])
  const onCookingScreen = $derived($route.name === 'cook')
  const current = $derived($ringing[0])
  const viewingIt = $derived(!!current && $route.name === 'cook' && $route.id === current.recipeId)

  function open(t: { recipeId: string; step: number }) {
    rememberStep(t.recipeId, t.step)
    go(`#/cook/${t.recipeId}`)
  }
  function goToStep() {
    if (!current) return
    const target = current
    dismissRinging()
    open(target)
  }
</script>

<svelte:window onkeydown={(e) => current && e.key === 'Escape' && dismissRinging()} />

{#if first && !onCookingScreen && !current}
  <button class="pill" onclick={() => open(first)} transition:fly={{ y: 30, duration: ms(400), easing: iosEase }}>
    <span class={isRunning(first.state) ? 'dot' : 'dot paused'}><Icon name="timer" size={16} /></span>
    <span class="txt">
      <strong>{formatClock(remainingMs(first.state, $clock) / 1000)}</strong>
      <small>{first.recipeTitle} · {$tr('timerStepChip', { n: first.step + 1 })}</small>
    </span>
    {#if sorted.length > 1}<span class="more">+{sorted.length - 1}</span>{/if}
  </button>
{/if}

{#if current}
  <div class="alarm" role="alertdialog" aria-live="assertive" aria-label={$tr('timerReady')} transition:fade={{ duration: ms(250) }}>
    <div class="alarm-card">
      <span class="bell"><Icon name="bell" size={34} stroke={1.5} /></span>
      <h2>{$tr('timerReady')}</h2>
      <p>{current.recipeTitle} · {$tr('timerReadyStep', { n: current.step + 1 })}</p>
      <div class="abuttons">
        <button class="tbtn" onclick={() => dismissRinging(120)}>{$tr('timerMore')}</button>
        <button class="ok" onclick={() => dismissRinging()}>{$tr('timerStop')}</button>
      </div>
      {#if !viewingIt}
        <button class="goto" onclick={goToStep}>{$tr('timerGoTo')}</button>
      {/if}
      {#if $ringing.length > 1}<small class="queue">+{$ringing.length - 1}</small>{/if}
    </div>
  </div>
{/if}

<style>
  .pill {
    position: fixed;
    z-index: 60;
    left: 50%;
    bottom: calc(max(0.8rem, env(safe-area-inset-bottom)) + 4.9rem);
    translate: -50% 0;
    max-width: calc(100% - 1.8rem);
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.5rem 1rem 0.5rem 0.55rem;
    border: 0;
    border-radius: 999px;
    background: #1c1412;
    color: var(--snow);
    box-shadow: 0 10px 30px rgb(0 0 0 / 0.35);
    text-align: left;
    transition: transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .pill:active {
    transform: scale(0.96);
  }
  .dot {
    flex: none;
    width: 2.2rem;
    height: 2.2rem;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--tomato);
    animation: pulse 2s ease-in-out infinite;
  }
  .dot.paused {
    background: rgb(250 245 236 / 0.2);
    animation: none;
  }
  @keyframes pulse {
    50% { box-shadow: 0 0 0 6px rgb(179 38 30 / 0.25); }
  }
  .txt {
    display: grid;
    min-width: 0;
    line-height: 1.15;
  }
  .txt strong {
    font-family: var(--font-serif);
    font-size: 1.15rem;
    font-variant-numeric: tabular-nums;
  }
  .txt small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: rgb(250 245 236 / 0.65);
    font-size: 0.75rem;
  }
  .more {
    flex: none;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    background: rgb(250 245 236 / 0.16);
    font-size: 0.75rem;
  }
  @media (min-width: 900px) {
    .pill {
      left: auto;
      right: 1.6rem;
      bottom: 1.6rem;
      translate: none;
    }
  }

  .alarm {
    position: fixed;
    inset: 0;
    z-index: 120;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: rgb(20 8 6 / 0.72);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
  .alarm-card {
    width: min(360px, 100%);
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 1.6rem 1.4rem 1.2rem;
    border-radius: 26px;
    background: var(--cream);
    color: var(--ink);
    text-align: center;
    box-shadow: 0 24px 70px rgb(0 0 0 / 0.5);
  }
  .bell {
    width: 4.2rem;
    height: 4.2rem;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
    animation: ring-bell 0.9s ease-in-out infinite;
  }
  @keyframes ring-bell {
    0%, 100% { transform: rotate(0); }
    20% { transform: rotate(-14deg); }
    40% { transform: rotate(12deg); }
    60% { transform: rotate(-8deg); }
    80% { transform: rotate(5deg); }
  }
  .alarm-card h2 {
    margin: 0.5rem 0 0;
    font-size: 1.6rem;
  }
  .alarm-card p {
    margin: 0 0 0.6rem;
    color: var(--muted);
  }
  .abuttons {
    display: flex;
    gap: 0.6rem;
    width: 100%;
  }
  .abuttons .tbtn {
    flex: 1;
    justify-content: center;
    background: var(--paper);
    color: var(--ink);
    border: 1px solid var(--line);
  }
  .abuttons .ok {
    flex: 1.4;
    border: 0;
    border-radius: 999px;
    padding: 0.8rem;
    background: var(--tomato);
    color: #fff;
    font-weight: 600;
    font-size: 1rem;
  }
  .tbtn {
    display: inline-flex;
    align-items: center;
    padding: 0.7rem 1.1rem;
    border-radius: 999px;
    font-size: 0.95rem;
    font-weight: 600;
  }
  .goto {
    margin-top: 0.3rem;
    border: 0;
    background: none;
    color: var(--tomato-dark);
    text-decoration: underline;
    font-size: 0.9rem;
  }
  .queue {
    color: var(--muted);
  }
  @media (prefers-reduced-motion: reduce) {
    .bell,
    .dot {
      animation: none;
    }
  }
</style>
