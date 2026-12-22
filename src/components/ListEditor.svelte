<script lang="ts">
  import { tick, untrack } from 'svelte'
  import { tr } from '../lib/i18n'

  let {
    items = $bindable<string[]>([]),
    numbered = false,
    placeholder = '',
    addLabel = '',
  }: { items?: string[]; numbered?: boolean; placeholder?: string; addLabel?: string } = $props()

  let nextKey = 0
  let rows = $state(
    untrack(() => (items.length ? items : ['']).map((text) => ({ key: nextKey++, text }))),
  )
  const fields: Record<number, HTMLTextAreaElement | undefined> = {}

  $effect(() => {
    items = rows.map((r) => r.text)
  })

  /** Grows the textarea with its content; re-runs whenever the row text changes. */
  const fit = (row: { text: string }) => (el: HTMLTextAreaElement) => {
    void row.text
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  async function insertAfter(index: number) {
    const row = { key: nextKey++, text: '' }
    rows.splice(index + 1, 0, row)
    await tick()
    fields[row.key]?.focus()
  }

  async function remove(index: number) {
    if (rows.length === 1) {
      rows[0].text = ''
      return
    }
    const previous = rows[Math.max(0, index - 1)].key
    rows.splice(index, 1)
    await tick()
    fields[rows[Math.min(index, rows.length - 1)]?.key ?? previous]?.focus()
  }

  function onKey(event: KeyboardEvent, index: number) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (rows[index].text.trim()) void insertAfter(index)
    } else if (event.key === 'Backspace' && rows[index].text === '' && rows.length > 1) {
      event.preventDefault()
      void remove(index)
    }
  }
</script>

<ul>
  {#each rows as row, i (row.key)}
    <li>
      <span class={numbered ? 'mark num' : 'mark'}>{numbered ? i + 1 : ''}</span>
      <textarea
        rows="1"
        {placeholder}
        bind:value={row.text}
        bind:this={fields[row.key]}
        {@attach fit(row)}
        onkeydown={(e) => onKey(e, i)}
        enterkeyhint="next"
      ></textarea>
      <button type="button" class="rm" aria-label={$tr('removeItem')} onclick={() => remove(i)}>×</button>
    </li>
  {/each}
</ul>
<button type="button" class="add" onclick={() => insertAfter(rows.length - 1)}>+ {addLabel}</button>

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }
  li {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
  }
  .mark {
    flex: none;
    width: 1.7rem;
    height: 1.7rem;
    margin-top: 0.6rem;
    display: grid;
    place-items: center;
    font-size: 0.85rem;
    font-weight: 700;
  }
  .mark:not(.num)::before {
    content: '';
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 50%;
    background: var(--tomato);
  }
  .mark.num {
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
  }
  textarea {
    flex: 1;
    min-width: 0;
    resize: none;
    overflow: hidden;
    font: inherit;
    font-size: 1rem;
    line-height: 1.4;
    padding: 0.65rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
  }
  textarea:focus {
    outline: 2px solid var(--tomato);
    outline-offset: 1px;
  }
  .rm {
    flex: none;
    width: 2rem;
    height: 2rem;
    margin-top: 0.4rem;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--muted);
    font-size: 1.4rem;
    line-height: 1;
  }
  .rm:hover {
    background: var(--line);
  }
  .add {
    margin-top: 0.6rem;
    border: 1px dashed var(--tomato);
    background: transparent;
    color: var(--tomato);
    border-radius: var(--radius);
    padding: 0.65rem;
    width: 100%;
    font-weight: 600;
  }
</style>
