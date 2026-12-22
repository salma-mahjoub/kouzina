<script lang="ts">
  import { getPhotoUrl } from '../lib/store'

  let { path, full = false, alt = '' }: { path: string | null; full?: boolean; alt?: string } = $props()
  let url = $state<string | null>(null)

  $effect(() => {
    const current = path
    let made: string | null = null
    url = null
    if (!current) return
    getPhotoUrl(current, full).then((u) => {
      made = u
      if (path === current) url = u
    })
    return () => {
      if (made) URL.revokeObjectURL(made)
    }
  })
</script>

{#if url}<img src={url} {alt} loading="lazy" />{/if}

<style>
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
</style>
