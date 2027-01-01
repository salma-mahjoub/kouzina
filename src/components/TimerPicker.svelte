<script lang="ts">
  import { fade, fly } from 'svelte/transition'
  import { iosEase } from '../lib/ease'
  import { tr } from '../lib/i18n'
  import Icon from './Icon.svelte'

  let {
    initialMinutes = 10,
    onstart,
    onclose,
  }: { initialMinutes?: number; onstart: (seconds: number) => void; onclose: () => void } = $props()

  // svelte-ignore state_referenced_locally
  let minutes = $state(Math.min(600, Math.max(1, Math.round(initialMinutes))))
  const quick = [5, 10, 15, 20, 30, 45, 60]
  const label = $derived(minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`)

  const set = (n: number) => (minutes = Math.min(600, Math.max(1, n)))
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="backdrop" onclick={onclose} transition:fade={{ duration: 250 }}>
  <div
    class="picker"
    role="dialog"
    aria-modal="true"
    aria-label={$tr('timerTitle')}
    tabindex="-1"
    onclick={(e) => e.stopPropagation()}
    transition:fly={{ y: 420, duration: 480, easing: iosEase, opacity: 1 }}
  >
    <span class="grab" aria-hidden="true"></span>
    <h2><Icon name="timer" size={22} /> {$tr('timerTitle')}</h2>

    <div class="dial">
      <button class="step" aria-label="-1" onclick={() => set(minutes - 1)}>−</button>
      <output aria-live="polite">{label}</output>
      <button class="step" aria-label="+1" onclick={() => set(minutes + 1)}>+</button>
    </div>

    <div class="chips" role="group" aria-label={$tr('timerQuick')}>
      {#each quick as q (q)}
        <button class={q === minutes ? 'chip on' : 'chip'} onclick={() => set(q)}>{q}</button>
      {/each}
      <!-- TEMPORARY, for testing notifications: remove with the commit that adds it. -->
      <button class="chip" onclick={() => onstart(5)}>5 s</button>
    </div>

    <button class="go" onclick={() => onstart(minutes * 60)}><Icon name="timer" size={20} /> {$tr('timerStart')}</button>
    <button class="skip" onclick={onclose}>{$tr('timerSkip')}</button>
  </div>
</div>

<style>
  .backdrop {
    position: absolute;
    inset: 0;
    z-index: 30;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgb(0 0 0 / 0.5);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .picker {
    width: min(100%, 460px);
    display: grid;
    justify-items: center;
    gap: 1.1rem;
    padding: 0.7rem 1.4rem max(1.4rem, env(safe-area-inset-bottom));
    border-radius: 28px 28px 0 0;
    background: var(--cream);
    color: var(--ink);
    box-sizing: border-box;
    max-height: 100%;
    overflow: auto;
  }
  .grab {
    width: 2.6rem;
    height: 5px;
    border-radius: 3px;
    background: var(--line);
  }
  h2 {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.25rem;
  }
  .dial {
    display: flex;
    align-items: center;
    gap: 1.2rem;
  }
  output {
    min-width: 7rem;
    text-align: center;
    font-family: var(--font-serif);
    font-size: 2.6rem;
    font-weight: 600;
    color: var(--tomato-dark);
  }
  .step {
    width: 3rem;
    height: 3rem;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
    font-size: 1.5rem;
    line-height: 1;
    transition: transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .step:active {
    transform: scale(0.9);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }
  .chip {
    min-width: 2.8rem;
    padding: 0.45rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    transition: background 0.2s, color 0.2s;
  }
  .chip.on {
    background: var(--tomato);
    border-color: var(--tomato);
    color: #fff;
  }
  .go {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    border: 0;
    border-radius: var(--radius);
    padding: 0.9rem;
    background: var(--tomato);
    color: #fff;
    font-weight: 600;
    font-size: 1rem;
  }
  .skip {
    border: 0;
    background: none;
    color: var(--muted);
    padding: 0.2rem 0.6rem;
  }
</style>
