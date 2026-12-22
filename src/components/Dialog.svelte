<script lang="ts">
  import { fade, scale } from 'svelte/transition'
  import { answer, dialog } from '../lib/dialog'
  import { iosEase } from '../lib/ease'

  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const ms = (n: number) => (calm ? 0 : n)
</script>

<svelte:window onkeydown={(e) => $dialog && e.key === 'Escape' && answer(false)} />

{#if $dialog}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="backdrop" onclick={() => answer(false)} transition:fade={{ duration: ms(200) }}>
    <div
      class="card"
      role="alertdialog"
      aria-modal="true"
      aria-label={$dialog.title}
      tabindex="-1"
      onclick={(e) => e.stopPropagation()}
      transition:scale={{ start: 0.9, duration: ms(320), easing: iosEase }}
    >
      <h2>{$dialog.title}</h2>
      {#if $dialog.message}<p>{$dialog.message}</p>{/if}
      {#if $dialog.items?.length}
        <ul>{#each $dialog.items as item (item)}<li>{item}</li>{/each}</ul>
      {/if}
      <div class={$dialog.cancelLabel ? 'buttons' : 'buttons single'}>
        {#if $dialog.cancelLabel}<button class="cancel" onclick={() => answer(false)}>{$dialog.cancelLabel}</button>{/if}
        <button class={$dialog.danger ? 'ok danger' : 'ok'} onclick={() => answer(true)}>{$dialog.confirmLabel}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: rgb(20 10 8 / 0.45);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .card {
    width: min(320px, 100%);
    background: var(--cream);
    border-radius: 22px;
    padding: 1.4rem 1.2rem 1rem;
    text-align: center;
    box-shadow: 0 20px 60px rgb(0 0 0 / 0.35);
  }
  h2 {
    margin: 0 0 0.4rem;
    font-size: 1.2rem;
    line-height: 1.25;
  }
  p {
    margin: 0 0 1rem;
    color: var(--muted);
    font-size: 0.92rem;
  }
  ul {
    margin: 0 0 0.4rem;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.5rem;
    text-align: left;
  }
  li {
    padding: 0.7rem 0.9rem;
    border-radius: 12px;
    background: var(--paper);
    border: 1px solid var(--line);
    color: var(--ink);
    font-size: 0.95rem;
    line-height: 1.35;
  }
  .buttons.single {
    grid-template-columns: 1fr;
  }
  .buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.6rem;
    margin-top: 1rem;
  }
  button {
    border: 0;
    border-radius: 14px;
    padding: 0.8rem;
    font-weight: 600;
    white-space: nowrap;
    background: var(--paper);
    color: var(--ink);
    border: 1px solid var(--line);
    transition: transform 0.2s cubic-bezier(0.32, 0.72, 0, 1);
  }
  button:active {
    transform: scale(0.95);
  }
  .ok {
    background: var(--tomato);
    color: #fff;
    border-color: var(--tomato);
  }
</style>
