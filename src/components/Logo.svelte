<script lang="ts">
  /** A chef's toque floating above an open recipe notebook, drawn with fine strokes. */
  let { size = 28, stroke = 1.8 }: { size?: number; stroke?: number } = $props()
</script>

<svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke="currentColor" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M19 31C10 31 9 19 18 18C18 9 30 6 33 12C37 6 49 9 47 18C56 19 55 31 46 31Z" />
  <path d="M19 31V37H46V31" />
  <path d="M7 42L32 46V59L7 55Z" />
  <path d="M57 42L32 46V59L57 55Z" />
  <path d="M12 48.5L27 51M12 52.5L27 55M52 48.5L37 51M52 52.5L37 55" />
</svg>
