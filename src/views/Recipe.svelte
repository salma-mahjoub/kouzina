<script lang="ts">
  import Icon from '../components/Icon.svelte'
  import Photo from '../components/Photo.svelte'
  import { categoryLabel } from '../lib/categories'
  import { ask } from '../lib/dialog'
  import { tr } from '../lib/i18n'
  import { countIngredients, groupIngredients } from '../lib/ingredients'
  import { cookingSessions } from '../lib/cooking'
  import { go } from '../lib/route'
  import { scaleLine } from '../lib/scale'
  import { allRecipes, categories, deleteRecipe } from '../lib/store'

  let { id }: { id: string } = $props()
  const recipe = $derived($allRecipes.find((r) => r.id === id && !r.deleted))
  const category = $derived($categories.find((c) => c.id === recipe?.category_id))
  let servings = $state<number | null>(null)
  let checked = $state<Record<number, boolean>>({})
  const current = $derived(servings ?? recipe?.servings ?? 4)
  const resumeAt = $derived(($cookingSessions[id]?.step ?? 0) > 0 && (recipe?.steps.length ?? 0) > ($cookingSessions[id]?.step ?? 0) ? $cookingSessions[id].step : 0)
  const groups = $derived(groupIngredients(recipe?.ingredients ?? []))
  const notes = $derived(recipe?.notes ? recipe.notes.split('\n').filter(Boolean) : [])

  async function remove() {
    const ok = await ask({
      title: $tr('deleteRecipeTitle', { title: recipe?.title ?? '' }),
      message: $tr('deleteRecipeHint'),
      confirmLabel: $tr('delete'),
      cancelLabel: $tr('cancel'),
      danger: true,
    })
    if (!ok) return
    await deleteRecipe(id)
    go('#/')
  }
</script>

{#if recipe}
  <article>
    <header class={recipe.photo_path ? 'hero photo' : 'hero'}>
      {#if recipe.photo_path}<div class="img"><Photo path={recipe.photo_path} full alt="" /></div>{/if}
      <div class="rings" aria-hidden="true"></div>
      <div class="titles">
        {#if category}<span class="tag">{categoryLabel(category, $tr)}</span>{/if}
        <h1>{recipe.title}</h1>
        <p class="meta">
          {$tr('servings', { n: recipe.servings })} · {$tr('ingredientsCount', { n: countIngredients(recipe.ingredients) })}{#if recipe.steps.length}
            · {$tr('stepsCount', { n: recipe.steps.length })}{/if}
        </p>
      </div>
    </header>

    {#if recipe.steps.length}
      <a class="btn cook" href={`#/cook/${id}?s=${current}`}>▶ {resumeAt ? $tr('resumeCooking', { n: resumeAt + 1 }) : $tr('startCooking')}</a>
    {/if}

    <div class="cols">
    {#if groups.length}
      <section class="card">
        <div class="head">
          <h2>{$tr('ingredients')}</h2>
          <div class="stepper" role="group" aria-label={$tr('servingsLabel')}>
            <button aria-label="-" onclick={() => (servings = Math.max(1, current - 1))}>−</button>
            <span>{$tr('servings', { n: current })}</span>
            <button aria-label="+" onclick={() => (servings = Math.min(99, current + 1))}>+</button>
          </div>
        </div>
        {#each groups as group, g (g)}
          {#if group.title}<h3 class="group">{group.title}</h3>{/if}
          <ul class="ingredients">
            {#each group.items as item (item.index)}
              <li>
                <button class={checked[item.index] ? 'tick done' : 'tick'} onclick={() => (checked[item.index] = !checked[item.index])}>
                  <span class="box">{checked[item.index] ? '✓' : ''}</span>
                  <span class="label">{scaleLine(item.line, recipe.servings, current)}</span>
                </button>
              </li>
            {/each}
          </ul>
        {/each}
      </section>
    {/if}

    <div class="main">
    {#if recipe.steps.length}
      <section>
        <h2>{$tr('steps')}</h2>
        <ol class="steps">
          {#each recipe.steps as step, i (i)}
            <li>
              <span class="n">{i + 1}</span>
              <p>{step}</p>
            </li>
          {/each}
        </ol>
      </section>
    {/if}

    {#if notes.length}
      <section>
        <h2>{$tr('notes')}</h2>
        <ul class="notes">
          {#each notes as note, i (i)}<li>{note}</li>{/each}
        </ul>
      </section>
    {/if}

    {#if recipe.source_url}
      <a class="source" href={recipe.source_url} target="_blank" rel="noopener noreferrer">{$tr('openSource')} ↗</a>
    {/if}
    </div>
    </div>

    <div class="actions" role="group">
      <a class="icon" href={`#/edit/${id}`} aria-label={$tr('edit')} title={$tr('edit')}><Icon name="pencil" size={20} stroke={1.4} /></a>
      <span class="sep" aria-hidden="true"></span>
      <button class="icon danger" onclick={remove} aria-label={$tr('delete')} title={$tr('delete')}><Icon name="trash" size={20} stroke={1.4} /></button>
    </div>
  </article>
{:else}
  <p><a href="#/">← {$tr('back')}</a></p>
{/if}

<style>
  article {
    display: grid;
    gap: 1.5rem;
    padding-bottom: 3rem;
  }
  .cols,
  .main {
    display: grid;
    gap: 1.5rem;
    align-content: start;
  }
  @media (min-width: 900px) {
    .cols {
      grid-template-columns: 340px minmax(0, 1fr);
      gap: 2.5rem;
      align-items: start;
    }
    .card {
      position: sticky;
      top: 1.5rem;
    }
    .hero {
      min-height: 280px;
      padding: 2rem 2.4rem;
    }
    .hero.photo {
      min-height: 380px;
    }
    .cook {
      max-width: 340px;
    }
  }

  .hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    min-height: 220px;
    display: flex;
    align-items: flex-end;
    padding: 1.5rem;
    border-radius: 28px;
    color: var(--snow);
    background: linear-gradient(150deg, var(--tomato) 0%, #7d1712 100%);
  }
  .hero.photo {
    min-height: 300px;
  }
  .img {
    position: absolute;
    inset: 0;
    z-index: -2;
  }
  .hero.photo::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(to top, rgb(30 12 10 / 0.85) 5%, rgb(30 12 10 / 0) 65%);
  }
  .rings {
    position: absolute;
    z-index: -1;
    right: -70px;
    top: -70px;
    width: 260px;
    height: 260px;
    border-radius: 50%;
    border: 1px solid rgb(250 245 236 / 0.25);
    box-shadow:
      0 0 0 28px rgb(250 245 236 / 0.07),
      0 0 0 60px rgb(250 245 236 / 0.05);
  }
  .hero.photo .rings {
    display: none;
  }
  .tag {
    display: inline-block;
    padding: 0.2rem 0.7rem;
    border-radius: 999px;
    background: rgb(250 245 236 / 0.18);
    backdrop-filter: blur(8px);
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  h1 {
    margin: 0.5rem 0 0.3rem;
    font-size: clamp(1.9rem, 7vw, 2.8rem);
    line-height: 1.05;
  }
  .meta {
    margin: 0;
    opacity: 0.85;
    font-size: 0.9rem;
  }

  .actions {
    justify-self: center;
    display: flex;
    align-items: center;
    gap: 0.2rem;
    margin-top: 0.5rem;
    padding: 0.3rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
  }
  .icon {
    width: 2.8rem;
    height: 2.8rem;
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink);
    text-decoration: none;
    transition: background 0.2s, transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .icon:hover {
    background: var(--cream);
  }
  .icon:active {
    transform: scale(0.9);
  }
  .icon.danger {
    color: var(--tomato-dark);
  }
  .sep {
    width: 1px;
    height: 1.4rem;
    background: var(--line);
  }
  .group {
    margin: 0.9rem 0 0.1rem;
    font-family: var(--font-serif);
    font-size: 1.05rem;
    color: var(--tomato-dark);
  }
  .group:first-of-type {
    margin-top: 0.4rem;
  }
  .cook {
    text-align: center;
    text-decoration: none;
    background: #1c1412;
    color: var(--snow);
    border: 1px solid var(--line);
    padding: 0.95rem;
  }
  h2 {
    margin: 0 0 0.8rem;
    font-size: 1.4rem;
  }
  .card {
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 22px;
    padding: 1.2rem 1.2rem 0.8rem;
    box-shadow: 0 1px 0 var(--line);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.8rem;
    flex-wrap: wrap;
    margin-bottom: 0.4rem;
  }
  .head h2 {
    margin: 0;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--cream);
    border-radius: 999px;
    padding: 0.2rem;
    font-size: 0.9rem;
  }
  .stepper button {
    width: 2rem;
    height: 2rem;
    border: 0;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
    font-size: 1.1rem;
  }
  .ingredients {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .ingredients li + li {
    border-top: 1px dashed var(--line);
  }
  .tick {
    width: 100%;
    display: flex;
    gap: 0.8rem;
    align-items: center;
    text-align: left;
    border: 0;
    background: none;
    padding: 0.7rem 0;
    color: var(--ink);
    font-size: 1rem;
  }
  .box {
    flex: none;
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 50%;
    border: 1.5px solid var(--tomato);
    display: grid;
    place-items: center;
    color: #fff;
    font-size: 0.8rem;
    transition:
      background 0.25s cubic-bezier(0.32, 0.72, 0, 1),
      transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .done .box {
    background: var(--tomato);
    transform: scale(1.1);
  }
  .done .label {
    color: var(--muted);
    text-decoration: line-through;
  }

  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1.1rem;
  }
  .steps li {
    display: grid;
    grid-template-columns: 3rem 1fr;
    gap: 0.5rem;
    align-items: start;
  }
  .n {
    font-family: var(--font-serif);
    font-size: 2.6rem;
    line-height: 0.9;
    font-weight: 600;
    color: transparent;
    -webkit-text-stroke: 1.5px var(--tomato);
  }
  .steps p {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.55;
  }

  .notes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.6rem;
  }
  .notes li {
    padding: 0.8rem 1rem;
    border-left: 3px solid var(--tomato);
    background: var(--paper);
    border-radius: 0 14px 14px 0;
    color: var(--ink-soft);
  }
  .source {
    color: var(--tomato);
  }
</style>
