<script lang="ts">
  /** A chef's toque resting on a rolling pin that unrolls a recipe, drawn with fine strokes. */
  let { size = 28, stroke = 1.8 }: { size?: number; stroke?: number } = $props()
</script>

<svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke="currentColor" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M22.64 21.8C16.16 21.8 15.44 13.16 21.92 12.44C21.92 5.96 30.56 3.8 32.72 8.12C35.6 3.8 44.24 5.96 42.8 12.44C49.28 13.16 48.56 21.8 42.08 21.8ZM22.64 21.8L22.64 26.12L42.08 26.12L42.08 21.8" />
  <path d="M14.64 27L49.36 27C51.37 27 53 28.63 53 30.64L53 31.36C53 33.37 51.37 35 49.36 35L14.64 35C12.63 35 11 33.37 11 31.36L11 30.64C11 28.63 12.63 27 14.64 27Z" />
  <path d="M6.33 29.67L11.17 29.67C11.9 29.67 12.5 30.26 12.5 31L12.5 31C12.5 31.74 11.9 32.33 11.17 32.33L6.33 32.33C5.6 32.33 5 31.74 5 31L5 31C5 30.26 5.6 29.67 6.33 29.67Z" />
  <path d="M52.83 29.67L57.67 29.67C58.4 29.67 59 30.26 59 31L59 31C59 31.74 58.4 32.33 57.67 32.33L52.83 32.33C52.1 32.33 51.5 31.74 51.5 31L51.5 31C51.5 30.26 52.1 29.67 52.83 29.67Z" />
  <path d="M13 35L13 57C18 60.5 24 54 29 57C34 60 40 54 51 57L51 35" />
  <path d="M19 42L45 42M19 47L45 47M19 52L36 52" />
</svg>
