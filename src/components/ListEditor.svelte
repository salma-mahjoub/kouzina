<script lang="ts">
  import { tick, untrack } from 'svelte'
  import { flip } from 'svelte/animate'
  import { tr } from '../lib/i18n'
  import { headingText, isHeading, makeHeading } from '../lib/ingredients'
  import { move } from '../lib/reorder'

  let {
    items = $bindable<string[]>([]),
    numbered = false,
    sections = false,
    placeholder = '',
    addLabel = '',
  }: { items?: string[]; numbered?: boolean; sections?: boolean; placeholder?: string; addLabel?: string } = $props()

  interface Row {
    key: number
    text: string
    heading: boolean
  }

  let nextKey = 0
  const toRow = (line: string): Row =>
    sections && isHeading(line)
      ? { key: nextKey++, text: headingText(line), heading: true }
      : { key: nextKey++, text: line, heading: false }

  let rows = $state<Row[]>(untrack(() => (items.length ? items : ['']).map(toRow)))
  const fields: Record<number, HTMLTextAreaElement | undefined> = {}
  let list = $state<HTMLElement>()

  // A blank line always waits at the end, so there is no "add" button to press.
  $effect(() => {
    const last = rows[rows.length - 1]
    if (!last || last.heading || last.text.trim()) rows.push({ key: nextKey++, text: '', heading: false })
  })

  $effect(() => {
    items = rows.map((r) => (r.heading ? makeHeading(r.text) : r.text))
  })

  const isGhost = (row: Row, i: number) => !row.text && !row.heading && i === rows.length - 1 && rows.length > 1

  const numbers = $derived.by(() => {
    let n = 0
    return rows.map((r) => (r.heading ? 0 : ++n))
  })

  /** Grows the textarea with its content; re-runs whenever the row text changes. */
  const fit = (row: Row) => (el: HTMLTextAreaElement) => {
    void row.text
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  async function insertAfter(index: number) {
    const row: Row = { key: nextKey++, text: '', heading: false }
    rows.splice(index + 1, 0, row)
    await tick()
    fields[row.key]?.focus()
  }

  async function addSection() {
    const last = rows[rows.length - 1]
    const row: Row = { key: nextKey++, text: '', heading: true }
    if (last && !last.text.trim() && !last.heading) rows.splice(rows.length - 1, 0, row)
    else rows.push(row)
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
      if (!rows[index].text.trim()) return
      const next = rows[index + 1]
      if (next && !next.text && !next.heading) fields[next.key]?.focus()
      else void insertAfter(index)
    } else if (event.key === 'Backspace' && rows[index].text === '' && rows.length > 1) {
      event.preventDefault()
      void remove(index)
    }
  }

  // ---- reordering: drag the grip, or press the arrow keys while it is focused ----
  let dragKey = $state<number | null>(null)
  let dragDy = $state(0)
  let startY = 0

  const indexOf = (key: number) => rows.findIndex((r) => r.key === key)
  const rowEl = (key: number) => list?.querySelector<HTMLElement>(`[data-key="${key}"]`) ?? null

  function gripDown(event: PointerEvent, key: number) {
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    dragKey = key
    dragDy = 0
    startY = event.clientY
    navigator.vibrate?.(8)
  }

  function gripMove(event: PointerEvent) {
    if (dragKey === null) return
    dragDy = event.clientY - startY
    const i = indexOf(dragKey)
    const self = rowEl(dragKey)
    if (!self) return
    const center = self.getBoundingClientRect().top + self.offsetHeight / 2
    const above = rows[i - 1] && rowEl(rows[i - 1].key)
    const below = rows[i + 1] && rowEl(rows[i + 1].key)
    if (above && center < above.getBoundingClientRect().top + above.offsetHeight / 2) {
      startY -= above.offsetHeight + 1
      rows = move(rows, i, i - 1)
      dragDy = event.clientY - startY
    } else if (below && center > below.getBoundingClientRect().top + below.offsetHeight / 2) {
      startY += below.offsetHeight + 1
      rows = move(rows, i, i + 1)
      dragDy = event.clientY - startY
    }
  }

  function gripUp() {
    dragKey = null
    dragDy = 0
  }

  async function gripKey(event: KeyboardEvent, key: number) {
    const i = indexOf(key)
    const to = event.key === 'ArrowUp' ? i - 1 : event.key === 'ArrowDown' ? i + 1 : i
    if (to === i || to < 0 || to >= rows.length) return
    event.preventDefault()
    rows = move(rows, i, to)
    await tick()
    rowEl(key)?.querySelector<HTMLElement>('.grip')?.focus()
  }
</script>

<div class="list" bind:this={list}>
  {#each rows as row, i (row.key)}
    <div
      class={`row${row.heading ? ' heading' : ''}${dragKey === row.key ? ' lifted' : ''}${isGhost(row, i) ? ' ghost' : ''}`}
      data-key={row.key}
      style:transform={dragKey === row.key ? `translateY(${dragDy}px)` : undefined}
      animate:flip={{ duration: 220 }}
    >
      {#if !isGhost(row, i)}
        <button
          type="button"
          class="grip"
          aria-label={$tr('moveItem')}
          title={$tr('moveItem')}
          onpointerdown={(e) => gripDown(e, row.key)}
          onpointermove={gripMove}
          onpointerup={gripUp}
          onpointercancel={gripUp}
          onkeydown={(e) => gripKey(e, row.key)}
        >
          <svg viewBox="0 0 12 18" width="10" height="15" fill="currentColor" aria-hidden="true">
            <circle cx="3" cy="3" r="1.4" /><circle cx="9" cy="3" r="1.4" />
            <circle cx="3" cy="9" r="1.4" /><circle cx="9" cy="9" r="1.4" />
            <circle cx="3" cy="15" r="1.4" /><circle cx="9" cy="15" r="1.4" />
          </svg>
        </button>
      {:else}
        <span class="grip-space"></span>
      {/if}

      {#if !row.heading}
        <span class={numbered ? 'mark num' : 'mark'}>{numbered ? numbers[i] : ''}</span>
      {/if}

      <textarea
        rows="1"
        placeholder={row.heading ? $tr('sectionPlaceholder') : isGhost(row, i) ? addLabel : placeholder}
        bind:value={row.text}
        bind:this={fields[row.key]}
        {@attach fit(row)}
        onkeydown={(e) => onKey(e, i)}
        enterkeyhint="next"
        aria-label={row.heading ? $tr('sectionPlaceholder') : placeholder}
      ></textarea>

      {#if !isGhost(row, i)}
        <button type="button" class="rm" aria-label={$tr('removeItem')} onclick={() => remove(i)}>×</button>
      {/if}
    </div>
  {/each}
</div>

{#if sections}
  <button type="button" class="section-link" onclick={addSection}>
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
      <path d="M5 7h14M5 12h9M5 17h5" />
    </svg>
    {$tr('addSection')}
  </button>
{/if}

<style>
  .list {
    display: grid;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    overflow: hidden;
  }
  .row {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 0.3rem;
    padding: 0.15rem 0.4rem 0.15rem 0.2rem;
    background: var(--paper);
    touch-action: pan-y;
  }
  .row + .row {
    border-top: 1px solid var(--line);
  }
  .row.lifted {
    z-index: 3;
    border-radius: 12px;
    box-shadow: 0 10px 28px rgb(0 0 0 / 0.18);
    transform-origin: center;
    outline: 1px solid var(--tomato);
  }
  .row.heading {
    background: var(--cream);
  }
  .grip {
    flex: none;
    width: 1.7rem;
    height: 2.6rem;
    display: grid;
    place-items: center;
    border: 0;
    background: none;
    color: var(--muted);
    opacity: 0.55;
    cursor: grab;
    touch-action: none;
    border-radius: 8px;
  }
  .grip:hover,
  .grip:focus-visible {
    opacity: 1;
  }
  .lifted .grip {
    cursor: grabbing;
    opacity: 1;
    color: var(--tomato);
  }
  .grip-space {
    flex: none;
    width: 1.7rem;
  }
  .mark {
    flex: none;
    width: 1.6rem;
    height: 1.6rem;
    margin-top: 0.5rem;
    display: grid;
    place-items: center;
    font-size: 0.8rem;
    font-weight: 700;
  }
  .mark:not(.num)::before {
    content: '';
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 50%;
    background: var(--tomato);
  }
  .mark.num {
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
  }
  .ghost .mark {
    opacity: 0.3;
  }
  textarea {
    flex: 1;
    min-width: 0;
    resize: none;
    overflow: hidden;
    font: inherit;
    font-size: 1rem;
    line-height: 1.4;
    padding: 0.6rem 0.4rem;
    border: 0;
    background: transparent;
    color: var(--ink);
  }
  textarea:focus {
    outline: none;
  }
  .row:focus-within:not(.lifted) {
    background: color-mix(in srgb, var(--tomato) 5%, var(--paper));
  }
  .heading textarea {
    font-family: var(--font-serif);
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--tomato-dark);
  }
  .rm {
    flex: none;
    width: 1.9rem;
    height: 1.9rem;
    margin-top: 0.35rem;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--muted);
    font-size: 1.3rem;
    line-height: 1;
    opacity: 0.6;
  }
  .rm:hover {
    background: var(--line);
    opacity: 1;
  }
  .section-link {
    margin-top: 0.5rem;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    border: 0;
    background: none;
    padding: 0.3rem 0.2rem;
    color: var(--muted);
    font-size: 0.9rem;
  }
  .section-link:hover {
    color: var(--tomato);
  }
</style>
