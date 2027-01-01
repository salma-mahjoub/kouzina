<script lang="ts">
  import { onMount } from 'svelte'
  import { fade, fly } from 'svelte/transition'
  import Floaties from '../components/Floaties.svelte'
  import Icon from '../components/Icon.svelte'
  import TimerPicker from '../components/TimerPicker.svelte'
  import { prepareAlarm, startAlarm } from '../lib/alarm'
  import { findDuration, formatClock, formatDuration, isCookingStep } from '../lib/duration'
  import { iosEase } from '../lib/ease'
  import { groupIngredients } from '../lib/ingredients'
  import { tr } from '../lib/i18n'
  import { go } from '../lib/route'
  import { scaleLine } from '../lib/scale'
  import { allRecipes } from '../lib/store'
  import { addTime, isRunning, pauseTimer, progress, remainingMs, resumeTimer, startTimer, type TimerState } from '../lib/timer'
  import { keepAwake } from '../lib/wakelock'

  let { id, servings }: { id: string; servings?: number } = $props()
  const recipe = $derived($allRecipes.find((r) => r.id === id && !r.deleted))
  const total = $derived(Math.max(recipe?.steps.length ?? 0, 1))
  const groups = $derived(groupIngredients(recipe?.ingredients ?? []))

  // Without steps there is nothing to walk through: go back to the recipe.
  $effect(() => {
    if (recipe && recipe.steps.length === 0) go(`#/r/${id}`)
  })

  let index = $state(0)
  let direction = $state(1)
  let sheet = $state(false)
  let checked = $state<Record<number, boolean>>({})
  let dragX = $state(0)
  let sheetY = $state(0)
  let dragging = false
  let startX = 0
  let startY = 0

  // On a phone held upright, the cooking screen is shown sideways (landscape). When the phone is
  // actually turned, the media query flips and the normal landscape layout takes over.
  const portraitPhone = typeof matchMedia !== 'undefined' ? matchMedia('(orientation: portrait) and (max-width: 700px)') : null
  let rotated = $state(portraitPhone?.matches ?? false)

  const calm =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const ms = (n: number) => (calm ? 0 : n)

  const last = $derived(index >= total - 1)
  let swiped = $state(false)

  let wheelLock = false

  // ---- timers: one per step, several can run at once ----
  let timers = $state<Record<number, TimerState>>({})
  let now = $state(Date.now())
  let picker = $state(false)
  let ringing = $state<number[]>([])
  let stopAlarm: (() => void) | null = null

  const stepText = $derived(recipe?.steps[index] ?? '')
  const suggested = $derived(findDuration(stepText))
  const cookingStep = $derived(isCookingStep(stepText))
  const timer = $derived<TimerState | undefined>(timers[index])
  const others = $derived(Object.entries(timers).filter(([key]) => Number(key) !== index))
  const anyRunning = $derived(Object.values(timers).some(isRunning))
  const RING = 2 * Math.PI * 46

  $effect(() => {
    if (!anyRunning) return
    const every = setInterval(() => {
      now = Date.now()
      for (const [key, t] of Object.entries(timers)) {
        if (isRunning(t) && remainingMs(t, now) <= 0) {
          delete timers[Number(key)]
          ringing = [...ringing, Number(key)]
          stopAlarm ??= startAlarm()
        }
      }
    }, 250)
    return () => clearInterval(every)
  })

  function begin(seconds: number) {
    prepareAlarm()
    now = Date.now()
    timers[index] = startTimer(seconds, now)
    picker = false
  }
  function togglePause() {
    const t = timers[index]
    if (!t) return
    now = Date.now()
    timers[index] = isRunning(t) ? pauseTimer(t, now) : resumeTimer(t, now)
  }
  function plusMinute() {
    const t = timers[index]
    if (t) timers[index] = addTime(t, 60, Date.now())
  }
  function cancelTimer() {
    delete timers[index]
  }
  function dismissAlarm(extraSeconds = 0) {
    const step = ringing[0]
    ringing = ringing.slice(1)
    if (extraSeconds && step !== undefined) {
      prepareAlarm()
      now = Date.now()
      timers[step] = startTimer(extraSeconds, now)
    }
    if (!ringing.length) {
      stopAlarm?.()
      stopAlarm = null
    }
  }
  function jump(step: number) {
    direction = step > index ? 1 : -1
    index = step
    swiped = true
  }

  function go_(delta: number) {
    const next = index + delta
    if (next < 0 || next >= total) return
    direction = delta
    index = next
    swiped = true
    navigator.vibrate?.(8)
  }

  function onDown(event: PointerEvent) {
    dragging = true
    startX = rotated ? event.clientY : event.clientX
    dragX = 0
  }
  function onMove(event: PointerEvent) {
    if (!dragging) return
    const dx = (rotated ? event.clientY : event.clientX) - startX
    const atEdge = (dx > 0 && index === 0) || (dx < 0 && index >= total - 1)
    dragX = dx * (atEdge ? 0.25 : 0.7)
  }
  function onUp() {
    if (!dragging) return
    dragging = false
    if (dragX < -30) go_(1)
    else if (dragX > 30) go_(-1)
    dragX = 0
  }
  function onWheel(event: WheelEvent) {
    const along = rotated ? event.deltaY : event.deltaX
    const across = rotated ? event.deltaX : event.deltaY
    if (wheelLock || Math.abs(along) < 30 || Math.abs(along) < Math.abs(across)) return
    wheelLock = true
    go_(along > 0 ? 1 : -1)
    setTimeout(() => (wheelLock = false), 500)
  }

  function sheetDown(event: PointerEvent) {
    startY = event.clientY
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }
  function sheetMove(event: PointerEvent) {
    if (event.buttons) sheetY = Math.max(0, event.clientY - startY)
  }
  function sheetUp() {
    if (sheetY > 90) sheet = false
    sheetY = 0
  }

  onMount(() => {
    const onOrientation = () => (rotated = portraitPhone?.matches ?? false)
    portraitPhone?.addEventListener('change', onOrientation)
    let release = () => {}
    keepAwake().then((r) => (release = r))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go_(1)
      else if (e.key === 'ArrowLeft') go_(-1)
      else if (e.key === 'Escape') {
        if (ringing.length) dismissAlarm()
        else if (picker) picker = false
        else if (sheet) sheet = false
        else go(`#/r/${id}`)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      release()
      stopAlarm?.()
      portraitPhone?.removeEventListener('change', onOrientation)
      window.removeEventListener('keydown', onKey)
    }
  })
</script>

{#if recipe}
  <div class={rotated ? 'cook rotated' : 'cook'} transition:fade={{ duration: ms(250) }}>
    <div class="glow" aria-hidden="true"></div>
    <Floaties step={index} shift={dragX} />

    <header>
      <button class="glass round" onclick={() => go(`#/r/${id}`)} aria-label={$tr('close')}>✕</button>
      <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax={total} aria-valuenow={index + 1}>
        {#each { length: total } as _, i (i)}
          <span class={i <= index ? 'seg on' : 'seg'}></span>
        {/each}
      </div>
      <button class="glass pill" onclick={() => (sheet = true)}>{$tr('showIngredients')}</button>
    </header>

    {#if others.length}
      <div class="strip" transition:fade={{ duration: ms(200) }}>
        {#each others as [key, t] (key)}
          <button class="glass chip" onclick={() => jump(Number(key))}>
            <Icon name="timer" size={14} />
            {$tr('timerStepChip', { n: Number(key) + 1 })} · {formatClock(remainingMs(t, now) / 1000)}
          </button>
        {/each}
      </div>
    {/if}

    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="stage"
      style:touch-action={rotated ? 'none' : 'pan-y'}
      onpointerdown={onDown}
      onpointermove={onMove}
      onpointerup={onUp}
      onpointercancel={onUp}
      onwheel={onWheel}
    >
      {#key index}
        <div
          class="step"
          style:transform={`translateX(${dragX}px)`}
          in:fly={{ x: direction * 80, duration: ms(550), easing: iosEase, opacity: 0 }}
          out:fly={{ x: direction * -80, duration: ms(300), easing: iosEase, opacity: 0 }}
        >
          <span class="count">{$tr('stepOf', { n: index + 1, total })}</span>
          <span class="ghost-n" aria-hidden="true">{index + 1}</span>
          <p>{recipe.steps[index] ?? recipe.title}</p>

          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div class="tz" onpointerdown={(e) => e.stopPropagation()}>
            {#if timer}
              <div class="ring-box">
                <svg class="ring" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" class="track" />
                  <circle cx="50" cy="50" r="46" class="bar" style:stroke-dasharray={RING} style:stroke-dashoffset={RING * progress(timer, now)} />
                </svg>
                <output class="clock" aria-live="off">{formatClock(remainingMs(timer, now) / 1000)}</output>
              </div>
              <div class="tcontrols">
                <button class="glass tbtn" onclick={togglePause}>
                  {isRunning(timer) ? $tr('timerPause') : $tr('timerResume')}
                </button>
                <button class="glass tbtn" onclick={plusMinute}>{$tr('timerPlus')}</button>
                <button class="glass tbtn round-s" onclick={cancelTimer} aria-label={$tr('timerCancel')} title={$tr('timerCancel')}>
                  <Icon name="close" size={16} stroke={1.8} />
                </button>
              </div>
            {:else if suggested}
              <div class="offer-row">
                <button class="tbtn main" onclick={() => begin(suggested)}>
                  <Icon name="timer" size={20} /> {$tr('timerRun')} · {formatDuration(suggested)}
                </button>
                <button class="glass round-s" onclick={() => (picker = true)} aria-label={$tr('timerSet')} title={$tr('timerSet')}>
                  <Icon name="pencil" size={16} stroke={1.6} />
                </button>
              </div>
            {:else if cookingStep}
              <div class="offer-row">
                <span class="offer">{$tr('timerOffer')}</span>
                <button class="glass tbtn" onclick={() => (picker = true)}><Icon name="timer" size={18} /> {$tr('timerSet')}</button>
              </div>
            {/if}
          </div>
        </div>
      {/key}
    </div>

    <footer>
      {#if last}
        <button class="done" onclick={() => go(`#/r/${id}`)} in:fly={{ y: 30, duration: ms(500), easing: iosEase }}>
          ✓ {$tr('finish')}
        </button>
      {:else if !swiped}
        <p class="hint" out:fade={{ duration: ms(300) }}><span class="arrow">‹</span> {$tr('swipeHint')} <span class="arrow r">›</span></p>
      {/if}
    </footer>

    {#if sheet}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="backdrop" onclick={() => (sheet = false)} transition:fade={{ duration: ms(300) }}></div>
      <div
        class="sheet"
        style:transform={`translateY(${sheetY}px)`}
        style:transition={sheetY ? 'none' : 'transform 0.4s cubic-bezier(0.32, 0.72, 0, 1)'}
        transition:fly={{ y: 520, duration: ms(500), easing: iosEase, opacity: 1 }}
      >
        <div class="handle" onpointerdown={sheetDown} onpointermove={sheetMove} onpointerup={sheetUp} role="presentation">
          <span></span>
        </div>
        <h2>{$tr('ingredients')}</h2>
        {#each groups as group, g (g)}
          {#if group.title}<h3 class="group">{group.title}</h3>{/if}
          <ul>
            {#each group.items as item (item.index)}
              <li>
                <button class={checked[item.index] ? 'row done' : 'row'} onclick={() => (checked[item.index] = !checked[item.index])}>
                  <span class="box">{checked[item.index] ? '✓' : ''}</span>
                  <span>{scaleLine(item.line, recipe.servings, servings ?? recipe.servings)}</span>
                </button>
              </li>
            {/each}
          </ul>
        {/each}
      </div>
    {/if}

    {#if picker}
      <TimerPicker initialMinutes={Math.round((suggested ?? 600) / 60) || 10} onstart={begin} onclose={() => (picker = false)} />
    {/if}

    {#if ringing.length}
      <div class="alarm" role="alertdialog" aria-live="assertive" aria-label={$tr('timerReady')} transition:fade={{ duration: ms(250) }}>
        <div class="alarm-card">
          <span class="bell"><Icon name="bell" size={34} stroke={1.5} /></span>
          <h2>{$tr('timerReady')}</h2>
          <p>{$tr('timerReadyStep', { n: ringing[0] + 1 })}</p>
          <div class="abuttons">
            <button class="glass tbtn" onclick={() => dismissAlarm(120)}>{$tr('timerMore')}</button>
            <button class="ok" onclick={() => dismissAlarm()}>{$tr('timerStop')}</button>
          </div>
        </div>
      </div>
    {/if}
  </div>
{/if}

<style>
  .cook {
    --spring: cubic-bezier(0.32, 0.72, 0, 1);
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    padding: max(1rem, env(safe-area-inset-top)) 1.25rem max(1rem, env(safe-area-inset-bottom));
    background: #1c1412;
    color: var(--snow);
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    container-type: size;
    overscroll-behavior: contain;
  }
  .cook.rotated {
    inset: auto;
    top: 0;
    left: 0;
    width: 100dvh;
    height: 100dvw;
    transform-origin: top left;
    transform: translateX(100dvw) rotate(90deg);
  }
  .glow {
    position: absolute;
    width: 120vw;
    height: 120vw;
    max-width: 800px;
    max-height: 800px;
    right: -40%;
    top: -35%;
    border-radius: 50%;
    background: radial-gradient(circle, rgb(179 38 30 / 0.55), transparent 65%);
    pointer-events: none;
  }
  header,
  .stage,
  footer {
    width: min(100%, 780px);
    align-self: center;
  }
  header {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }
  .glass {
    border: 0;
    color: var(--snow);
    background: rgb(250 245 236 / 0.12);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    transition:
      transform 0.25s var(--spring),
      background 0.25s;
  }
  .glass:active:not(:disabled) {
    transform: scale(0.92);
    background: rgb(250 245 236 / 0.22);
  }
  .glass:disabled {
    opacity: 0.3;
  }
  .round {
    width: 2.6rem;
    height: 2.6rem;
    border-radius: 50%;
    font-size: 1rem;
    flex: none;
  }
  .pill {
    padding: 0.55rem 1rem;
    border-radius: 999px;
    font-size: 0.9rem;
    flex: none;
  }
  .progress {
    flex: 1;
    display: flex;
    gap: 4px;
  }
  .seg {
    flex: 1;
    height: 4px;
    border-radius: 2px;
    background: rgb(250 245 236 / 0.18);
    position: relative;
    overflow: hidden;
  }
  .seg::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--snow);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.6s var(--spring);
  }
  .seg.on::after {
    transform: scaleX(1);
  }

  .stage {
    position: relative;
    flex: 1;
    margin: 1rem 0;
  }
  .step {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1rem;
    will-change: transform, opacity;
  }
  .count {
    font-size: 0.8rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #e0a39e;
    z-index: 1;
  }
  .ghost-n {
    position: absolute;
    right: -0.05em;
    top: 50%;
    transform: translateY(-62%);
    font-family: var(--font-serif);
    font-size: min(60cqw, 90cqh, 420px);
    font-weight: 700;
    line-height: 1;
    color: rgb(250 245 236 / 0.05);
    pointer-events: none;
  }
  .step p {
    position: relative;
    margin: 0;
    font-family: var(--font-serif);
    font-size: clamp(1.6rem, 5.2cqw, 2.9rem);
    line-height: 1.28;
    letter-spacing: -0.01em;
  }

  footer {
    position: relative;
    min-height: 3.6rem;
    display: grid;
    place-items: center;
  }
  .hint {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.7rem;
    color: rgb(250 245 236 / 0.55);
    font-size: 0.9rem;
  }
  .arrow {
    display: inline-block;
    font-size: 1.4rem;
    animation: nudge 1.6s var(--spring) infinite;
  }
  .arrow.r {
    animation-name: nudge-r;
  }
  @keyframes nudge {
    50% {
      transform: translateX(-6px);
    }
  }
  @keyframes nudge-r {
    50% {
      transform: translateX(6px);
    }
  }
  .done {
    width: 100%;
    border: 0;
    border-radius: 999px;
    padding: 1rem;
    background: var(--tomato);
    color: #fff;
    font-size: 1.1rem;
    font-weight: 600;
    box-shadow: 0 10px 30px rgb(179 38 30 / 0.45);
    transition: transform 0.25s var(--spring);
  }
  .done:active {
    transform: scale(0.96);
  }

  .strip {
    width: min(100%, 780px);
    align-self: center;
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 0.7rem;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.8rem;
    border-radius: 999px;
    font-size: 0.82rem;
    font-variant-numeric: tabular-nums;
  }
  .tz {
    position: relative;
    margin-top: 0.4rem;
    display: grid;
    gap: 0.9rem;
    justify-items: start;
  }
  .offer-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.7rem;
  }
  .offer {
    color: rgb(250 245 236 / 0.6);
    font-size: 0.95rem;
  }
  .tbtn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 1.1rem;
    border-radius: 999px;
    font-size: 0.95rem;
    font-weight: 600;
  }
  .tbtn.main {
    border: 0;
    background: var(--tomato);
    color: #fff;
    box-shadow: 0 8px 24px rgb(179 38 30 / 0.4);
    transition: transform 0.25s var(--spring);
  }
  .tbtn.main:active {
    transform: scale(0.96);
  }
  .round-s {
    width: 2.6rem;
    height: 2.6rem;
    padding: 0;
    display: inline-grid;
    place-items: center;
    border-radius: 50%;
  }
  .ring-box {
    position: relative;
    width: 7.5rem;
    height: 7.5rem;
  }
  .ring {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }
  .ring circle {
    fill: none;
    stroke-width: 5;
  }
  .ring .track {
    stroke: rgb(250 245 236 / 0.14);
  }
  .ring .bar {
    stroke: var(--snow);
    stroke-linecap: round;
    transition: stroke-dashoffset 0.3s linear;
  }
  .clock {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-family: var(--font-serif);
    font-size: 1.7rem;
    font-variant-numeric: tabular-nums;
  }
  .tcontrols {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .alarm {
    position: absolute;
    inset: 0;
    z-index: 40;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: rgb(20 8 6 / 0.72);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
  .alarm-card {
    width: min(360px, 100%);
    display: grid;
    justify-items: center;
    gap: 0.5rem;
    padding: 1.6rem 1.4rem 1.2rem;
    border-radius: 26px;
    background: var(--cream);
    color: var(--ink);
    text-align: center;
    box-shadow: 0 24px 70px rgb(0 0 0 / 0.5);
  }
  .bell {
    width: 4.2rem;
    height: 4.2rem;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
    animation: ring-bell 0.9s ease-in-out infinite;
  }
  @keyframes ring-bell {
    0%, 100% { transform: rotate(0); }
    20% { transform: rotate(-14deg); }
    40% { transform: rotate(12deg); }
    60% { transform: rotate(-8deg); }
    80% { transform: rotate(5deg); }
  }
  .alarm-card h2 {
    margin: 0.5rem 0 0;
    font-size: 1.6rem;
  }
  .alarm-card p {
    margin: 0 0 0.6rem;
    color: var(--muted);
  }
  .abuttons {
    display: flex;
    gap: 0.6rem;
    width: 100%;
  }
  .abuttons .tbtn {
    flex: 1;
    justify-content: center;
    background: var(--paper);
    color: var(--ink);
    border: 1px solid var(--line);
  }
  .abuttons .ok {
    flex: 1.4;
    border: 0;
    border-radius: 999px;
    padding: 0.8rem;
    background: var(--tomato);
    color: #fff;
    font-weight: 600;
    font-size: 1rem;
  }
  .sheet .group {
    margin: 0.8rem 0 0;
    font-family: var(--font-serif);
    font-size: 1.05rem;
    color: var(--tomato-dark);
  }
  @media (prefers-reduced-motion: reduce) {
    .bell {
      animation: none;
    }
  }
  .backdrop {
    position: absolute;
    inset: 0;
    background: rgb(0 0 0 / 0.45);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
  .sheet {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 78%;
    overflow: auto;
    padding: 0 1.4rem max(1.5rem, env(safe-area-inset-bottom));
    border-radius: 28px 28px 0 0;
    background: var(--cream);
    color: var(--ink);
  }
  .handle {
    position: sticky;
    top: 0;
    display: grid;
    place-items: center;
    padding: 0.7rem 0 0.9rem;
    background: var(--cream);
    touch-action: none;
    cursor: grab;
  }
  .handle span {
    width: 2.6rem;
    height: 5px;
    border-radius: 3px;
    background: var(--line);
  }
  .sheet h2 {
    margin: 0 0 0.4rem;
    font-size: 1.4rem;
  }
  .sheet ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.75rem 0;
    border: 0;
    border-top: 1px dashed var(--line);
    background: none;
    text-align: left;
    color: var(--ink);
    font-size: 1.05rem;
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
      background 0.25s var(--spring),
      transform 0.25s var(--spring);
  }
  .done .box {
    background: var(--tomato);
    transform: scale(1.12);
  }
  .done span:last-child {
    color: var(--muted);
    text-decoration: line-through;
  }
</style>
