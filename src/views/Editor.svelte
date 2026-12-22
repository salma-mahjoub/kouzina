<script lang="ts">
  import { categoryLabel } from '../lib/categories'
  import { tr } from '../lib/i18n'
  import { parseRecipeText } from '../lib/parse'
  import { compressPhoto } from '../lib/photo'
  import { go } from '../lib/route'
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
  let error = $state('')
  let busy = $state(false)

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
    if (!title.trim()) {
      error = 'titleRequired'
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

<form onsubmit={submit}>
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

  <label class="field">{$tr('title')}<input bind:value={title} required /></label>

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
    <div class="field">
      {$tr('ingredients')}
      <ListEditor bind:items={ingredients} placeholder={$tr('ingredientPlaceholder')} addLabel={$tr('addIngredient')} />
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
  <label class="field">{$tr('source')}<input type="url" inputmode="url" bind:value={source} placeholder="https://" /></label>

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

  {#if error}<p class="error" role="alert">{$tr(error)}</p>{/if}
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
    margin: 0;
    color: var(--tomato-dark);
  }
</style>
