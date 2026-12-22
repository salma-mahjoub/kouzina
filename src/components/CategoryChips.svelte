<script lang="ts">
  import { categoryLabel } from '../lib/categories'
  import { ask } from '../lib/dialog'
  import { tr } from '../lib/i18n'
  import { addCategory, categories, deleteCategory } from '../lib/store'

  let { selected = $bindable<string | null>(null) } = $props()
  let adding = $state(false)
  let name = $state('')

  function close() {
    adding = false
    name = ''
  }

  async function create(event: SubmitEvent) {
    event.preventDefault()
    if (!name.trim()) return close()
    selected = await addCategory(name)
    close()
  }

  /** An empty field is discarded as soon as it loses focus (unless the user is tapping "Add"). */
  function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (!name.trim() && !(next && (event.currentTarget as HTMLElement).contains(next))) close()
  }

  async function remove(id: string, label: string) {
    const ok = await ask({
      title: $tr('deleteCategoryTitle', { name: label }),
      message: $tr('deleteCategoryHint'),
      confirmLabel: $tr('delete'),
      cancelLabel: $tr('cancel'),
      danger: true,
    })
    if (!ok) return
    if (selected === id) selected = null
    await deleteCategory(id)
  }

  function focus(el: HTMLInputElement) {
    el.focus()
  }
</script>

<div class="chips">
  <button class={selected === null ? 'chip on' : 'chip'} onclick={() => (selected = null)}>{$tr('all')}</button>
  {#each $categories as c (c.id)}
    <span class={selected === c.id ? 'chip on wrap' : 'chip wrap'}>
      <button class="inner" onclick={() => (selected = c.id)}>{categoryLabel(c, $tr)}</button>
      {#if selected === c.id && !c.key}
        <button class="x" aria-label={$tr('delete')} onclick={() => remove(c.id, categoryLabel(c, $tr))}>×</button>
      {/if}
    </span>
  {/each}
  {#if adding}
    <form onsubmit={create} onfocusout={onFocusOut}>
      <input
        bind:value={name}
        placeholder={$tr('categoryName')}
        aria-label={$tr('categoryName')}
        {@attach focus}
        onkeydown={(e) => e.key === 'Escape' && close()}
      />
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
    transition:
      background 0.25s cubic-bezier(0.32, 0.72, 0, 1),
      color 0.25s;
  }
  .chip.on {
    background: var(--tomato);
    border-color: var(--tomato);
    color: #fff;
  }
  .wrap {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0;
  }
  .inner {
    border: 0;
    background: none;
    color: inherit;
    padding: 0.4rem 0.95rem;
  }
  .x {
    border: 0;
    background: rgb(255 255 255 / 0.25);
    color: inherit;
    width: 1.35rem;
    height: 1.35rem;
    margin-right: 0.45rem;
    border-radius: 50%;
    line-height: 1;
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
