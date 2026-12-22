<script lang="ts">
  import Photo from '../components/Photo.svelte'
  import { categoryLabel } from '../lib/categories'
  import { tr } from '../lib/i18n'
  import { go } from '../lib/route'
  import { scaleLine } from '../lib/scale'
  import { allRecipes, categories, deleteRecipe } from '../lib/store'

  let { id }: { id: string } = $props()
  const recipe = $derived($allRecipes.find((r) => r.id === id && !r.deleted))
  const category = $derived($categories.find((c) => c.id === recipe?.category_id))
  let servings = $state<number | null>(null)
  const current = $derived(servings ?? recipe?.servings ?? 4)

  async function remove() {
    if (!confirm($tr('confirmDelete'))) return
    await deleteRecipe(id)
    go('#/')
  }
</script>

{#if recipe}
  <article>
    <a class="back" href="#/">← {$tr('back')}</a>
    {#if recipe.photo_path}
      <div class="hero"><Photo path={recipe.photo_path} full alt={recipe.title} /></div>
    {/if}
    <h1>{recipe.title}</h1>
    {#if category}<p class="cat">{categoryLabel(category, $tr)}</p>{/if}

    <div class="actions">
      <a class="btn" href={`#/cook/${id}?s=${current}`}>{$tr('cook')}</a>
      <a class="btn ghost" href={`#/edit/${id}`}>{$tr('edit')}</a>
      <button class="btn ghost" onclick={remove}>{$tr('delete')}</button>
    </div>

    <section>
      <div class="head">
        <h2>{$tr('ingredients')}</h2>
        <div class="stepper" aria-label={$tr('servingsLabel')}>
          <button aria-label="-" onclick={() => (servings = Math.max(1, current - 1))}>−</button>
          <span>{$tr('servings', { n: current })}</span>
          <button aria-label="+" onclick={() => (servings = Math.min(99, current + 1))}>+</button>
        </div>
      </div>
      <ul>
        {#each recipe.ingredients as line, i (i)}<li>{scaleLine(line, recipe.servings, current)}</li>{/each}
      </ul>
    </section>

    {#if recipe.steps.length}
      <section>
        <h2>{$tr('steps')}</h2>
        <ol>{#each recipe.steps as step, i (i)}<li>{step}</li>{/each}</ol>
      </section>
    {/if}

    {#if recipe.notes}
      <section>
        <h2>{$tr('notes')}</h2>
        <p class="notes">{recipe.notes}</p>
      </section>
    {/if}

    {#if recipe.source_url}
      <a class="source" href={recipe.source_url} target="_blank" rel="noopener noreferrer">{$tr('openSource')} ↗</a>
    {/if}
  </article>
{:else}
  <p><a href="#/">← {$tr('back')}</a></p>
{/if}

<style>
  article {
    display: grid;
    gap: 1rem;
    padding-bottom: 3rem;
  }
  .back {
    color: var(--muted);
    text-decoration: none;
  }
  .hero {
    aspect-ratio: 16 / 10;
    border-radius: var(--radius);
    overflow: hidden;
    background: #f1e3d2;
  }
  h1 {
    margin: 0;
    font-size: 2rem;
  }
  .cat {
    margin: -0.5rem 0 0;
    color: var(--tomato);
    font-weight: 600;
    font-size: 0.9rem;
  }
  .actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .actions a {
    text-decoration: none;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }
  h2 {
    margin: 0;
    font-size: 1.3rem;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 999px;
    padding: 0.2rem;
  }
  .stepper button {
    width: 2rem;
    height: 2rem;
    border: 0;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
  }
  ul,
  ol {
    padding-left: 1.2rem;
    display: grid;
    gap: 0.5rem;
  }
  .notes {
    white-space: pre-wrap;
    color: var(--muted);
  }
  .source {
    color: var(--tomato);
  }
</style>
