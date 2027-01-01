<script lang="ts">
  import { untrack } from 'svelte'
  import { categoryLabel } from '../lib/categories'
  import { ask, inform } from '../lib/dialog'
  import { tr } from '../lib/i18n'
  import { parseRecipeText } from '../lib/parse'
  import { compressPhoto } from '../lib/photo'
  import { go } from '../lib/route'
  import { allRecipes, categories, saveRecipe } from '../lib/store'
  import { validateRecipe } from '../lib/validate'
  import Icon from '../components/Icon.svelte'
  import ListEditor from '../components/ListEditor.svelte'
  import Photo from '../components/Photo.svelte'

  let { id }: { id?: string } = $props()
  // svelte-ignore state_referenced_locally
  const existing = id ? $allRecipes.find((r) => r.id === id) : undefined

  const clean = (list: string[]) => list.map((l) => l.trim()).filter(Boolean)

  let title = $state(existing?.title ?? '')
  let categoryId = $state<string | null>(existing?.category_id ?? null)
  let servings = $state(existing?.servings ?? 4)
  let ingredients = $state<string[]>(existing?.ingredients ?? [])
  let steps = $state<string[]>(existing?.steps ?? [])
  let notes = $state<string[]>(existing?.notes ? existing.notes.split('\n') : [])
  let version = $state(0)
  let source = $state(existing?.source_url ?? '')
  let pasted = $state('')
  let imported = $state(false)
  let newPhoto = $state<Blob | null>(null)
  let previewUrl = $state<string | null>(null)
  let removePhoto = $state(false)
  let attempted = $state(false)
  let busy = $state(false)
  let form = $state<HTMLFormElement>()

  // After the first save attempt the errors follow what the user types, and disappear as they fix them.
  const errors = $derived(attempted ? validateRecipe({ title, ingredients, source }) : {})

  const snapshot = () =>
    JSON.stringify([title.trim(), categoryId, servings, clean(ingredients), clean(steps), clean(notes), source.trim(), !!newPhoto, removePhoto])
  const initial = untrack(snapshot)
  const dirty = $derived(snapshot() !== initial)

  function importText() {
    const parsed = parseRecipeText(pasted)
    if (parsed.title && !title.trim()) title = parsed.title
    if (parsed.ingredients.length) ingredients = parsed.ingredients
    if (parsed.steps.length) steps = parsed.steps
    if (parsed.notes) notes = [...clean(notes), ...parsed.notes.split('\n')]
    pasted = ''
    imported = true
    version++
  }

  async function pickPhoto(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    newPhoto = await compressPhoto(file)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    previewUrl = URL.createObjectURL(newPhoto)
    removePhoto = false
    input.value = ''
  }

  function dropPhoto() {
    newPhoto = null
    previewUrl = null
    removePhoto = true
  }

  const closeTarget = $derived(id ? `#/r/${id}` : '#/')

  async function close() {
    if (dirty) {
      const leave = await ask({
        title: $tr('discardTitle'),
        message: $tr('discardHint'),
        confirmLabel: $tr('discard'),
        cancelLabel: $tr('keepEditing'),
        danger: true,
      })
      if (!leave) return
    }
    go(closeTarget)
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    attempted = true
    const problems = validateRecipe({ title, ingredients, source })
    const first = (['title', 'ingredients', 'source'] as const).find((field) => problems[field])
    if (first) {
      void inform({
        title: $tr('missingTitle'),
        items: (['title', 'ingredients', 'source'] as const).filter((f) => problems[f]).map((f) => $tr(problems[f]!)),
        confirmLabel: $tr('gotIt'),
      })
      const target = form?.querySelector<HTMLElement>(`[data-field="${first}"]`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      target?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
      return
    }
    busy = true
    const savedId = await saveRecipe({
      id,
      title,
      category_id: categoryId,
      servings: Math.max(1, Math.round(servings) || 1),
      ingredients: clean(ingredients),
      steps: clean(steps),
      notes: clean(notes).join('\n'),
      source_url: source.trim() || null,
      photo: newPhoto,
      removePhoto,
    })
    go(`#/r/${savedId}`)
  }

  const hasPhoto = $derived(!!previewUrl || (!!existing?.photo_path && !removePhoto))
</script>

<form bind:this={form} onsubmit={submit} novalidate>
  <header class="bar">
    <h1>{id ? $tr('editRecipeTitle') : $tr('newRecipe')}</h1>
    <button type="button" class="x" onclick={close} aria-label={$tr('closeForm')} title={$tr('closeForm')}>
      <Icon name="close" size={20} stroke={1.5} />
    </button>
  </header>

  {#if !existing}
    <section class="paste">
      <div class="paste-head">
        <span class="badge"><Icon name="clipboard" size={22} /></span>
        <div>
          <h2>{$tr('pasteTitle')}</h2>
          <p>{$tr('pasteHeroText')}</p>
        </div>
      </div>
      <textarea rows="4" bind:value={pasted} oninput={() => (imported = false)} aria-label={$tr('pasteTitle')}></textarea>
      {#if imported}
        <p class="done" role="status"><Icon name="check" size={16} stroke={2} /> {$tr('pasteDone')}</p>
      {/if}
      <button type="button" class="btn sort" disabled={!pasted.trim()} onclick={importText}>{$tr('pasteAction')}</button>
    </section>
  {/if}

  <section class="photo">
    {#if hasPhoto}
      <div class="shot">
        {#if previewUrl}<img src={previewUrl} alt="" />{:else}<Photo path={existing?.photo_path ?? null} full />{/if}
        <div class="shot-actions">
          <label class="round" title={$tr('changePhoto')}>
            <Icon name="camera" size={18} />
            <span class="sr">{$tr('changePhoto')}</span>
            <input type="file" accept="image/*" onchange={pickPhoto} hidden />
          </label>
          <button type="button" class="round" onclick={dropPhoto} title={$tr('removePhoto')} aria-label={$tr('removePhoto')}>
            <Icon name="trash" size={18} />
          </button>
        </div>
      </div>
    {:else}
      <label class="drop">
        <span class="badge"><Icon name="camera" size={24} /></span>
        <strong>{$tr('photoDrop')}</strong>
        <small>{$tr('photoHint')}</small>
        <input type="file" accept="image/*" onchange={pickPhoto} hidden />
      </label>
    {/if}
  </section>

  <label class="field title" data-field="title">
    <span class="lbl">{$tr('title')}</span>
    <input
      bind:value={title}
      placeholder={$tr('titlePlaceholder')}
      aria-invalid={!!errors.title}
      aria-describedby={errors.title ? 'err-title' : undefined}
    />
    {#if errors.title}<span class="error" id="err-title" role="alert">{$tr(errors.title)}</span>{/if}
  </label>

  <div class="two">
    <label class="field">
      <span class="lbl">{$tr('category')}</span>
      <select bind:value={categoryId}>
        <option value={null}>{$tr('noCategory')}</option>
        {#each $categories as c (c.id)}<option value={c.id}>{categoryLabel(c, $tr)}</option>{/each}
      </select>
    </label>
    <label class="field">
      <span class="lbl">{$tr('servingsLabel')}</span>
      <input type="number" min="1" max="99" bind:value={servings} />
    </label>
  </div>

  {#key version}
    <section class="block" data-field="ingredients">
      <h2>{$tr('ingredients')}</h2>
      <ListEditor bind:items={ingredients} sections placeholder={$tr('ingredientPlaceholder')} addLabel={$tr('addIngredient')} />
      {#if errors.ingredients}<span class="error" role="alert">{$tr(errors.ingredients)}</span>{/if}
    </section>
    <section class="block">
      <h2>{$tr('steps')} <small>{$tr('optional')}</small></h2>
      <ListEditor bind:items={steps} numbered placeholder={$tr('stepPlaceholder')} addLabel={$tr('addStep')} />
    </section>
    <section class="block">
      <h2>{$tr('notes')} <small>{$tr('optional')}</small></h2>
      <ListEditor bind:items={notes} placeholder={$tr('notePlaceholder')} addLabel={$tr('addNote')} />
    </section>
  {/key}

  <label class="field" data-field="source">
    <span class="lbl">{$tr('source')} <small>{$tr('optional')}</small></span>
    <input inputmode="url" bind:value={source} placeholder="https://" aria-invalid={!!errors.source} />
    {#if errors.source}<span class="error" role="alert">{$tr(errors.source)}</span>{/if}
  </label>

  <div class="savebar">
    <button class="btn" disabled={busy}>{$tr('save')}</button>
  </div>
</form>

<style>
  form {
    display: grid;
    gap: 1.4rem;
    max-width: 680px;
    margin-inline: auto;
    padding-top: 0.6rem;
  }
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  .bar h1 {
    margin: 0;
    font-size: 1.7rem;
  }
  .x {
    width: 2.4rem;
    height: 2.4rem;
    display: grid;
    place-items: center;
    border: 1px solid var(--line);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
    transition: background 0.2s, transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .x:hover {
    background: var(--line);
  }
  .x:active {
    transform: scale(0.92);
  }

  h2 {
    margin: 0 0 0.6rem;
    font-size: 1.2rem;
  }
  h2 small,
  .lbl small {
    margin-left: 0.3rem;
    color: var(--muted);
    font-family: var(--font-sans, inherit);
    font-size: 0.78rem;
    font-weight: 400;
  }

  .badge {
    flex: none;
    width: 2.8rem;
    height: 2.8rem;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
  }

  /* the paste feature is the first thing on the page */
  .paste {
    display: grid;
    gap: 0.8rem;
    padding: 1.1rem;
    border-radius: 22px;
    border: 1.5px solid color-mix(in srgb, var(--tomato) 45%, transparent);
    background:
      radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--tomato) 14%, transparent), transparent 60%),
      var(--paper);
    box-shadow: 0 6px 24px color-mix(in srgb, var(--tomato) 12%, transparent);
  }
  .paste-head {
    display: flex;
    gap: 0.9rem;
    align-items: center;
  }
  .paste-head h2 {
    margin: 0;
    font-size: 1.25rem;
  }
  .paste-head p {
    margin: 0.15rem 0 0;
    color: var(--muted);
    font-size: 0.9rem;
    line-height: 1.35;
  }
  .paste textarea {
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
    min-height: 6.5rem;
    font: inherit;
    padding: 0.8rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--cream);
    color: var(--ink);
  }
  .paste textarea:focus {
    outline: 2px solid var(--tomato);
    outline-offset: 1px;
  }
  .done {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: #2e7d32;
    font-size: 0.9rem;
  }
  .sort:disabled {
    opacity: 0.45;
  }

  .photo .drop {
    display: grid;
    justify-items: center;
    gap: 0.25rem;
    padding: 1.6rem 1rem;
    border: 1.5px dashed color-mix(in srgb, var(--tomato) 55%, transparent);
    border-radius: 22px;
    background: var(--paper);
    color: var(--ink);
    text-align: center;
    cursor: pointer;
    transition: background 0.2s, transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .photo .drop:hover {
    background: color-mix(in srgb, var(--tomato) 6%, var(--paper));
  }
  .photo .drop:active {
    transform: scale(0.985);
  }
  .photo .drop .badge {
    margin-bottom: 0.3rem;
  }
  .photo small {
    color: var(--muted);
  }
  .shot {
    position: relative;
    aspect-ratio: 16 / 10;
    border-radius: 22px;
    overflow: hidden;
    background: var(--line);
  }
  .shot img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .shot-actions {
    position: absolute;
    top: 0.7rem;
    right: 0.7rem;
    display: flex;
    gap: 0.5rem;
  }
  .round {
    width: 2.4rem;
    height: 2.4rem;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: rgb(20 10 8 / 0.62);
    color: #fff;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    cursor: pointer;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .title input {
    font-family: var(--font-serif);
    font-size: 1.5rem;
    padding: 0.7rem 0.9rem;
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 7.5rem;
    gap: 0.8rem;
  }
  .lbl {
    color: var(--muted);
    font-size: 0.85rem;
  }
  .error {
    display: block;
    margin-top: 0.4rem;
    color: var(--tomato-dark);
    font-size: 0.9rem;
  }

  .savebar {
    position: sticky;
    bottom: 0;
    z-index: 4;
    margin: 0 -1.25rem;
    padding: 0.8rem 1.25rem max(0.8rem, env(safe-area-inset-bottom));
    background: linear-gradient(to top, var(--cream) 70%, transparent);
  }
  .savebar .btn {
    width: 100%;
  }
  @media (min-width: 900px) {
    .savebar {
      margin: 0;
      padding-inline: 0;
    }
  }
</style>
