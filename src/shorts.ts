import './shorts.css'

const copy = {
  de: {
    name: 'TickTot',
    draft: 'Entwurf',
    play: 'Abspielen',
    pause: 'Anhalten',
    publish: 'Veröffentlichen',
    titles: ['Welche Hook hält sie im Video?', 'Wer spricht hier?', 'Schaffst du über 100 %?'],
    clips: [
      'Eine Gabel verschmilzt mit einer Hand.',
      'Aus einer kochenden Katze werden drei.',
      'Eine geflügelte Garnele rettet einen Welpen.',
    ],
    hooks: ['Warte bis Sekunde 5.', 'Zähl mal seine Finger.'],
    forecasts: [
      '187 % Wiedergabedauer. Alle warten auf Sekunde 5.',
      '83 Kommentare. Bisher 61 verschiedene Ergebnisse.',
    ],
    tracks: ['Ich koche heute nur', 'für mich.', 'Für mich. Für mich.'],
    subtitle: 'Untertitel setzen',
    all: 'Alle erkennen',
    transcript: 'Drei Sprecher erkannt. Alle drei heißen „Ich“.',
    retention: 'Wiedergabedauer',
    repeat: 'Noch eine Schleife',
    result: '1 Zuschauer. Das bist du. Deine Vorschau zählt.',
  },
  en: {
    name: 'DoomLoop',
    draft: 'Draft',
    play: 'Play',
    pause: 'Pause',
    publish: 'Publish',
    titles: ['What keeps them watching?', 'Who’s speaking?', 'Can you get past 100%?'],
    clips: [
      'A fork melts into a hand.',
      'A cat cooks pasta and turns into three cats.',
      'A winged shrimp rescues a puppy.',
    ],
    hooks: ['Wait for second 5.', 'Count his fingers.'],
    forecasts: [
      '187% watch time. Everyone is waiting for second 5.',
      '83 comments. So far, 61 different answers.',
    ],
    tracks: ['Tonight I’m cooking', 'for one.', 'And one. And one.'],
    subtitle: 'Add caption',
    all: 'Detect all',
    transcript: 'Three speakers detected. All three are called “Me”.',
    retention: 'Watch time',
    repeat: 'Loop again',
    result: '1 viewer. That’s you. Your preview counts.',
  },
}

export function shorts(
  root: HTMLElement,
  lang: 'de' | 'en',
  index: number,
  motionReduced: boolean,
  done: (choice: number) => void,
): void {
  const t = copy[lang]
  const clip = ['pasta', 'cat', 'rescue'][index]!
  root.innerHTML = `
    <div class="tt-studio">
      <div class="tt-head">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5H8a7 7 0 0 0 0 14h1m3 0h4a7 7 0 0 0 0-14h-1" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M9 7v10l8-5z" fill="currentColor"/></svg>
        ${t.name}<span>${t.draft} 0${index + 1}</span>
      </div>
      <button type="button" class="tt-video" aria-label="${t.play}">
        <video playsinline muted loop preload="auto" aria-label="${t.clips[index]}" src="/${clip}.mp4"></video>
        <span class="tt-time">0:04</span><span class="tt-play" aria-hidden="true">▶</span>
        <span class="tt-caption"></span><span class="tt-scrub"></span>
      </button>
      <div class="tt-body">
        <strong class="tt-title">${t.titles[index]}</strong>
        <div class="tt-response" role="status"></div>
        <div class="tt-options"></div>
        <button type="button" class="tt-publish" hidden>${t.publish} →</button>
      </div>
    </div>`

  const video = root.querySelector('video')!
  const button = root.querySelector<HTMLButtonElement>('.tt-video')!
  const label = root.querySelector<HTMLElement>('.tt-play')!
  const caption = root.querySelector<HTMLElement>('.tt-caption')!
  const scrub = root.querySelector<HTMLElement>('.tt-scrub')!
  const reply = root.querySelector<HTMLElement>('.tt-response')!
  const options = root.querySelector<HTMLElement>('.tt-options')!
  const publish = root.querySelector<HTMLButtonElement>('.tt-publish')!
  let choice = 0
  let tracks = 0
  let views = 0
  let previous = 0
  let complete = false

  function option(text: string, action: (b: HTMLButtonElement) => void) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = text
    b.onclick = () => action(b)
    options.append(b)
  }
  function ready(message: string) {
    complete = true
    reply.textContent = message
    options.hidden = true
    publish.hidden = false
  }
  function watch() {
    const percent = Math.floor(views * 100)
    caption.textContent = t.retention + ' · ' + percent + ' %'
    if (percent > 100 && !complete) ready(t.result)
  }
  function draw() {
    const fraction = video.currentTime / (video.duration || 4)
    scrub.style.transform = 'scaleX(' + fraction + ')'
    if (index === 1 && tracks && !video.paused)
      caption.textContent = t.tracks[Math.min(tracks - 1, Math.floor(fraction * 3))]!
    if (index === 2) {
      views += (fraction < previous ? 1 : 0) + fraction - previous
      previous = fraction
      watch()
    }
  }
  if (index === 0) {
    t.hooks.forEach((hook, i) =>
      option(hook, () => {
        choice = i
        caption.textContent = hook
        ready(t.forecasts[i]!)
      }),
    )
  } else if (index === 1) {
    function insert(all: boolean) {
      if (all) choice = 1
      tracks = all ? 3 : tracks + 1
      video.currentTime = (tracks - 1) * 1.3 + 0.3
      caption.textContent = t.tracks[tracks - 1]!
      if (tracks === 3) ready(t.transcript)
    }
    option(t.subtitle + ' · 1/3', (b) => {
      insert(false)
      b.textContent = t.subtitle + ' · ' + Math.min(tracks + 1, 3) + '/3'
    })
    option(t.all, () => insert(true))
  } else {
    watch()
    option(t.repeat, () => {
      choice = 1
      views++
      watch()
    })
  }

  // Keep the native loop as the only clock, including on slow or paused tabs.
  const play = () =>
    void video.play().catch(() => {
      /* The preview can still be started manually. */
    })
  video.muted = true
  button.onclick = () => (video.paused ? play() : video.pause())
  video.onplay = video.onpause = () => {
    label.textContent = video.paused ? '▶' : 'Ⅱ'
    button.setAttribute('aria-label', video.paused ? t.play : t.pause)
  }
  const dialog = root.closest('dialog')
  const stop = () => {
    video.pause()
    video.ontimeupdate = null
    dialog?.removeEventListener('close', stop)
  }
  video.ontimeupdate = () => (video.isConnected ? draw() : stop())
  if (!motionReduced) play()
  dialog?.addEventListener('close', stop, { once: true })
  publish.onclick = () => {
    publish.disabled = true
    stop()
    done(choice)
  }
}
