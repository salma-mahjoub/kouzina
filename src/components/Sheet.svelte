<script lang="ts">
  import type { Snippet } from 'svelte'
  import { fade, fly } from 'svelte/transition'
  import { iosEase } from '../lib/ease'
  import { tr } from '../lib/i18n'

  let { open = $bindable(false), title, children }: { open: boolean; title: string; children: Snippet } = $props()

  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const ms = (n: number) => (calm ? 0 : n)
</script>

<svelte:window onkeydown={(e) => open && e.key === 'Escape' && (open = false)} />

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="backdrop" onclick={() => (open = false)} transition:fade={{ duration: ms(250) }}>
    <div
      class="sheet"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabindex="-1"
      onclick={(e) => e.stopPropagation()}
      transition:fly={{ y: 600, duration: ms(480), easing: iosEase, opacity: 1 }}
    >
      <header>
        <h2>{title}</h2>
        <button class="close" onclick={() => (open = false)} aria-label={$tr('close')}>✕</button>
      </header>
      <div class="body">{@render children()}</div>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgb(20 10 8 / 0.45);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .sheet {
    width: min(100%, 560px);
    max-height: 88dvh;
    display: flex;
    flex-direction: column;
    background: var(--cream);
    border-radius: 28px 28px 0 0;
    box-shadow: 0 -10px 40px rgb(0 0 0 / 0.25);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.1rem 1.4rem 0.6rem;
  }
  h2 {
    margin: 0;
    font-size: 1.4rem;
  }
  .close {
    width: 2.2rem;
    height: 2.2rem;
    border: 0;
    border-radius: 50%;
    background: var(--line);
    color: var(--ink);
  }
  .body {
    overflow: auto;
    padding: 0.4rem 1.4rem max(1.6rem, env(safe-area-inset-bottom));
  }
  @media (min-width: 900px) {
    .backdrop {
      align-items: center;
    }
    .sheet {
      border-radius: 28px;
      max-height: 80dvh;
    }
  }
</style>
