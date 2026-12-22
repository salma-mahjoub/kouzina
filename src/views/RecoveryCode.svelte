<script lang="ts">
  import { pendingRecoveryCode } from '../lib/auth'
  import { tr } from '../lib/i18n'

  let saved = $state(false)
  let copied = $state(false)
  const groups = $derived(($pendingRecoveryCode ?? '').split('-'))

  async function copy() {
    await navigator.clipboard?.writeText($pendingRecoveryCode ?? '')
    copied = true
    setTimeout(() => (copied = false), 1800)
  }
</script>

<section>
  <h1>{$tr('recoveryTitle')}</h1>
  <p class="intro">{$tr('recoveryIntro')}</p>

  <div class="code" aria-label={$pendingRecoveryCode ?? ''}>
    {#each groups as group, i (i)}<span>{group}</span>{/each}
  </div>

  <button class="btn ghost" onclick={copy}>{copied ? $tr('copied') : $tr('copyCode')}</button>

  <label class="check">
    <input type="checkbox" bind:checked={saved} />
    {$tr('savedIt')}
  </label>

  <button class="btn" disabled={!saved} onclick={() => pendingRecoveryCode.set(null)}>{$tr('continue')}</button>
</section>

<style>
  section {
    display: grid;
    gap: 1.2rem;
    max-width: 420px;
    margin: 2rem auto 0;
  }
  h1 {
    margin: 0;
    font-size: 1.8rem;
    color: var(--tomato);
  }
  .intro {
    margin: 0;
    color: var(--muted);
  }
  .code {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    padding: 1.1rem;
    background: var(--paper);
    border: 1px dashed var(--tomato);
    border-radius: var(--radius);
    font-family: ui-monospace, 'SF Mono', Menlo, monospace;
    font-size: 1.5rem;
    letter-spacing: 0.1em;
    text-align: center;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .check input {
    width: 1.2rem;
    height: 1.2rem;
    accent-color: var(--tomato);
  }
</style>
