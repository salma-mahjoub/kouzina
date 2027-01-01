<script lang="ts">
  import { categoryLabel } from '../lib/categories'
  import { ask } from '../lib/dialog'
  import { tr } from '../lib/i18n'
  import { categories, deleteRecipe } from '../lib/store'
  import type { Recipe } from '../lib/types'
  import { placeholderKind } from '../lib/placeholder'
  import Photo from './Photo.svelte'
  import Placeholder from './Placeholder.svelte'

  let { recipe }: { recipe: Recipe } = $props()
  const category = $derived($categories.find((c) => c.id === recipe.category_id))

  const REVEAL = 96
  let offset = $state(0)
  let open = $state(false)
  let dragging = $state(false)
  let moved = false
  let startX = 0

  const desktop = () => matchMedia('(min-width: 900px)').matches

  function down(event: PointerEvent) {
    if (desktop()) return
    startX = event.clientX - (open ? -REVEAL : 0)
    moved = false
    dragging = true
  }
  function move(event: PointerEvent) {
    if (!dragging) return
    const dx = event.clientX - startX
    if (Math.abs(dx) > 6) moved = true
    if (moved) offset = Math.max(-REVEAL - 24, Math.min(0, dx))
  }
  function up() {
    dragging = false
    open = offset < -REVEAL / 2
    offset = open ? -REVEAL : 0
  }
  function click(event: MouseEvent) {
    if (moved || open) {
      event.preventDefault()
      if (open && !moved) {
        open = false
        offset = 0
      }
    }
  }

  async function remove() {
    const ok = await ask({
      title: $tr('deleteRecipeTitle', { title: recipe.title }),
      message: $tr('deleteRecipeHint'),
      confirmLabel: $tr('delete'),
      cancelLabel: $tr('cancel'),
      danger: true,
    })
    if (ok) await deleteRecipe(recipe.id)
    else {
      open = false
      offset = 0
    }
  }
</script>

<div class="swipe">
  <button class="delete" onclick={remove} aria-label={$tr('delete')} tabindex={open ? 0 : -1}>{$tr('delete')}</button>
  <a
    class={dragging ? 'card drag' : 'card'}
    style:transform={`translateX(${offset}px)`}
    href={`#/r/${recipe.id}`}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onclick={click}
    draggable="false"
  >
    <div class="thumb">
      {#if recipe.photo_path}<Photo path={recipe.photo_path} />{:else}<Placeholder kind={placeholderKind(category?.key)} seed={recipe.id} />{/if}
    </div>
    <div class="text">
      <h3>{recipe.title}</h3>
      <p>
        {#if category}{categoryLabel(category, $tr)} · {/if}{$tr('servings', { n: recipe.servings })}
      </p>
    </div>
  </a>
  <button class="trash" onclick={remove} aria-label={$tr('delete')}>{$tr('delete')}</button>
</div>

<style>
  .swipe {
    position: relative;
    border-radius: var(--radius);
    overflow: hidden;
  }
  .delete {
    position: absolute;
    inset: 0 0 0 auto;
    width: 112px;
    border: 0;
    background: #8c1c16;
    color: #fff;
    font-weight: 600;
    font-size: 0.9rem;
  }
  .card {
    position: relative;
    display: flex;
    gap: 0.9rem;
    align-items: center;
    padding: 0.7rem;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    color: inherit;
    text-decoration: none;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
    transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .card.drag {
    transition: none;
  }
  .thumb {
    width: 64px;
    height: 64px;
    flex: none;
    border-radius: 10px;
    overflow: hidden;
    background: linear-gradient(135deg, var(--ph-a), var(--ph-b));
    pointer-events: none;
  }
  .trash {
    display: none;
  }
  @media (min-width: 900px) {
    .delete {
      display: none;
    }
    .swipe {
      overflow: visible;
    }
    .card {
      flex-direction: column;
      align-items: stretch;
      padding: 0.6rem 0.6rem 0.9rem;
      height: 100%;
      transition:
        transform 0.35s cubic-bezier(0.32, 0.72, 0, 1),
        box-shadow 0.35s cubic-bezier(0.32, 0.72, 0, 1);
    }
    .card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 28px rgb(0 0 0 / 0.1);
    }
    .thumb {
      width: 100%;
      height: 150px;
      border-radius: 12px;
    }
    .text {
      padding: 0 0.3rem;
    }
    .trash {
      display: block;
      position: absolute;
      top: 1rem;
      right: 1rem;
      border: 0;
      border-radius: 999px;
      padding: 0.3rem 0.8rem;
      background: rgb(20 10 8 / 0.65);
      color: #fff;
      font-size: 0.8rem;
      backdrop-filter: blur(6px);
      opacity: 0;
      transition: opacity 0.2s;
    }
    .swipe:hover .trash,
    .trash:focus-visible {
      opacity: 1;
    }
  }
  h3 {
    margin: 0;
    font-size: 1.1rem;
  }
  p {
    margin: 0.15rem 0 0;
    color: var(--muted);
    font-size: 0.85rem;
  }
</style>
