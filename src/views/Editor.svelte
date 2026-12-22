<script lang="ts">
  import { categoryLabel } from '../lib/categories'
  import { tr } from '../lib/i18n'
  import { parseRecipeText } from '../lib/parse'
  import { compressPhoto } from '../lib/photo'
  import { inform } from '../lib/dialog'
  import { go } from '../lib/route'
  import { validateRecipe } from '../lib/validate'
  import { allRecipes, categories, saveRecipe } from '../lib/store'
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
  let newPhoto = $state<Blob | null>(null)
  let previewUrl = $state<string | null>(null)
  let removePhoto = $state(false)
  let attempted = $state(false)
  let busy = $state(false)
  let form = $state<HTMLFormElement>()

  // After the first save attempt the errors follow what the user types, and disappear as they fix them.
  const errors = $derived(attempted ? validateRecipe({ title, ingredients, source }) : {})

  function importText() {
    const parsed = parseRecipeText(pasted)
    if (parsed.title && !title.trim()) title = parsed.title
    if (parsed.ingredients.length) ingredients = parsed.ingredients
    if (parsed.steps.length) steps = parsed.steps
    if (parsed.notes) notes = [...clean(notes), ...parsed.notes.split('\n')]
    pasted = ''
    version++
  }

  async function pickPhoto(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (!file) return
    newPhoto = await compressPhoto(file)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    previewUrl = URL.createObjectURL(newPhoto)
    removePhoto = false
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
      target?.querySelector<HTMLElement>('input')?.focus({ preventScroll: true })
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
  <a class="back" href={id ? `#/r/${id}` : '#/'}>← {$tr('back')}</a>

  {#if !existing}
    <details class="paste">
      <summary>{$tr('pasteTitle')}</summary>
      <p>{$tr('pasteHint')}</p>
      <textarea rows="6" bind:value={pasted} aria-label={$tr('pasteTitle')}></textarea>
      <button type="button" class="btn ghost" disabled={!pasted.trim()} onclick={importText}>
        {$tr('pasteAction')}
      </button>
    </details>
  {/if}

  <label class="field" data-field="title">
    {$tr('title')}
    <input bind:value={title} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'err-title' : undefined} />
    {#if errors.title}<span class="error" id="err-title" role="alert">{$tr(errors.title)}</span>{/if}
  </label>

  <div class="row">
    <label class="field">
      {$tr('category')}
      <select bind:value={categoryId}>
        <option value={null}>{$tr('noCategory')}</option>
        {#each $categories as c (c.id)}<option value={c.id}>{categoryLabel(c, $tr)}</option>{/each}
      </select>
    </label>
    <label class="field">
      {$tr('servingsLabel')}
      <input type="number" min="1" max="99" bind:value={servings} />
    </label>
  </div>

  {#key version}
    <div class="field" data-field="ingredients">
      {$tr('ingredients')}
      <ListEditor bind:items={ingredients} placeholder={$tr('ingredientPlaceholder')} addLabel={$tr('addIngredient')} />
      {#if errors.ingredients}<span class="error" role="alert">{$tr(errors.ingredients)}</span>{/if}
    </div>
    <div class="field">
      {$tr('steps')}
      <ListEditor bind:items={steps} numbered placeholder={$tr('stepPlaceholder')} addLabel={$tr('addStep')} />
    </div>
    <div class="field">
      {$tr('notes')}
      <ListEditor bind:items={notes} placeholder={$tr('notePlaceholder')} addLabel={$tr('addNote')} />
    </div>
  {/key}
  <label class="field" data-field="source">
    {$tr('source')}
    <input inputmode="url" bind:value={source} placeholder="https://" aria-invalid={!!errors.source} />
    {#if errors.source}<span class="error" role="alert">{$tr(errors.source)}</span>{/if}
  </label>

  <div class="field">
    {$tr('photo')}
    {#if hasPhoto}
      <div class="preview">
        {#if previewUrl}<img src={previewUrl} alt="" />{:else}<Photo path={existing?.photo_path ?? null} full />{/if}
      </div>
    {/if}
    <div class="row">
      <label class="btn ghost file">
        {hasPhoto ? $tr('changePhoto') : $tr('addPhoto')}
        <input type="file" accept="image/*" onchange={pickPhoto} hidden />
      </label>
      {#if hasPhoto}
        <button
          type="button"
          class="btn ghost"
          onclick={() => {
            newPhoto = null
            previewUrl = null
            removePhoto = true
          }}>{$tr('removePhoto')}</button
        >
      {/if}
    </div>
  </div>

  <button class="btn" disabled={busy}>{$tr('save')}</button>
</form>

<style>
  form {
    display: grid;
    gap: 1rem;
    padding-bottom: 2rem;
    max-width: 720px;
    margin-inline: auto;
  }
  .back {
    color: var(--muted);
    text-decoration: none;
  }
  .row {
    display: flex;
    gap: 0.75rem;
  }
  .row > :global(.field) {
    flex: 1;
  }
  .paste {
    background: var(--paper);
    border: 1px dashed var(--tomato);
    border-radius: var(--radius);
    padding: 0.8rem 1rem;
    display: grid;
  }
  .paste summary {
    color: var(--tomato);
    font-weight: 600;
    cursor: pointer;
  }
  .paste textarea {
    font: inherit;
    width: 100%;
    margin: 0.5rem 0;
    padding: 0.6rem;
    border: 1px solid var(--line);
    border-radius: 10px;
  }
  .file {
    cursor: pointer;
    text-align: center;
  }
  .preview {
    width: 100%;
    aspect-ratio: 16 / 10;
    border-radius: var(--radius);
    overflow: hidden;
  }
  .preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .error {
    color: var(--tomato-dark);
    font-size: 0.9rem;
  }
</style>
