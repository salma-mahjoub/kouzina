<script lang="ts">
  import Segmented from '../components/Segmented.svelte'
  import { lang, tr, type Lang } from '../lib/i18n'
  import { theme, type ThemePref } from '../lib/theme'

  let language = $state<Lang>('fr')
  let appearance = $state<ThemePref>('system')

  $effect(() => {
    language = $lang
    appearance = $theme
  })
  $effect(() => {
    if (language !== $lang) lang.set(language)
  })
  $effect(() => {
    if (appearance !== $theme) theme.set(appearance)
  })
</script>

<div class="page">
  <a class="back" href="#/profile">← {$tr('back')}</a>
  <h1>{$tr('settings')}</h1>

  <section>
    <h2>{$tr('language')}</h2>
    <Segmented
      bind:value={language}
      label={$tr('language')}
      options={[
        { value: 'fr', label: 'Français' },
        { value: 'en', label: 'English' },
      ]}
    />
  </section>

  <section>
    <h2>{$tr('appearance')}</h2>
    <Segmented
      bind:value={appearance}
      label={$tr('appearance')}
      options={[
        { value: 'system', label: $tr('themeSystem') },
        { value: 'light', label: $tr('themeLight') },
        { value: 'dark', label: $tr('themeDark') },
      ]}
    />
  </section>
</div>

<style>
  .page {
    display: grid;
    gap: 1.5rem;
    max-width: 460px;
  }
  .back {
    color: var(--muted);
    text-decoration: none;
  }
  h1 {
    margin: 0;
    font-size: 1.8rem;
  }
  h2 {
    margin: 0 0 0.6rem;
    font-size: 1rem;
    color: var(--muted);
    font-family: var(--font-sans);
    font-weight: 500;
  }
</style>
