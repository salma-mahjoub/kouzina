<script lang="ts">
  import Logo from '../components/Logo.svelte'
  import { tr } from '../lib/i18n'

  const points = ['aboutPoint1', 'aboutPoint2', 'aboutPoint3', 'aboutPoint4', 'aboutPoint5']
</script>

<div class="page">
  <a class="back" href="#/profile">← {$tr('back')}</a>

  <div class="brand">
    <span class="mark"><Logo size={44} stroke={1.6} /></span>
    <div>
      <h1>{$tr('appName')}</h1>
      <small>{$tr('version')} {__APP_VERSION__}</small>
    </div>
  </div>

  <section>
    <h2>{$tr('aboutWhyTitle')}</h2>
    <p>{$tr('aboutWhy')}</p>
  </section>

  <section>
    <h2>{$tr('aboutFeaturesTitle')}</h2>
    <ul>
      {#each points as key (key)}<li>{$tr(key)}</li>{/each}
    </ul>
  </section>

  <section>
    <h2>{$tr('aboutOfflineTitle')}</h2>
    <p>{$tr('aboutOffline')}</p>
  </section>

  <section>
    <h2>{$tr('aboutPrivacyTitle')}</h2>
    <p>{$tr('aboutPrivacy')}</p>
  </section>
</div>

<style>
  .page {
    display: grid;
    gap: 1.6rem;
    max-width: 620px;
    padding-bottom: 2rem;
  }
  .back {
    color: var(--muted);
    text-decoration: none;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .mark {
    width: 4.2rem;
    height: 4.2rem;
    border-radius: 18px;
    display: grid;
    place-items: center;
    background: var(--tomato);
    color: var(--snow);
  }
  h1 {
    margin: 0;
    font-size: 1.8rem;
  }
  small {
    color: var(--muted);
  }
  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.25rem;
  }
  p {
    margin: 0;
    line-height: 1.6;
    color: var(--ink-soft);
  }
  ul {
    margin: 0;
    padding-left: 1.2rem;
    display: grid;
    gap: 0.4rem;
    color: var(--ink-soft);
  }
  li::marker {
    color: var(--tomato);
  }
</style>
