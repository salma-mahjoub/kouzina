<script lang="ts">
  import { categoryLabel } from '../lib/categories'
  import { tr } from '../lib/i18n'
  import { addCategory, categories } from '../lib/store'

  let { selected = $bindable<string | null>(null) } = $props()
  let adding = $state(false)
  let name = $state('')

  async function create(event: SubmitEvent) {
    event.preventDefault()
    if (!name.trim()) return
    selected = await addCategory(name)
    name = ''
    adding = false
  }
</script>

<div class="chips">
  <button class={selected === null ? 'chip on' : 'chip'} onclick={() => (selected = null)}>{$tr('all')}</button>
  {#each $categories as c (c.id)}
    <button class={selected === c.id ? 'chip on' : 'chip'} onclick={() => (selected = c.id)}>
      {categoryLabel(c, $tr)}
    </button>
  {/each}
  {#if adding}
    <form onsubmit={create}>
      <input bind:value={name} placeholder={$tr('categoryName')} aria-label={$tr('categoryName')} />
      <button class="chip on">{$tr('add')}</button>
    </form>
  {:else}
    <button class="chip plus" aria-label={$tr('addCategory')} onclick={() => (adding = true)}>+</button>
  {/if}
</div>

<style>
  .chips {
    display: flex;
    gap: 0.5rem;
    overflow-x: auto;
    padding: 0.25rem 0;
    scrollbar-width: none;
  }
  .chip {
    flex: none;
    border: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
    padding: 0.4rem 0.95rem;
    border-radius: 999px;
  }
  .chip.on {
    background: var(--tomato);
    border-color: var(--tomato);
    color: #fff;
  }
  .plus {
    color: var(--tomato);
  }
  form {
    display: flex;
    gap: 0.4rem;
  }
  input {
    font: inherit;
    padding: 0.35rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    width: 9rem;
  }
</style>
