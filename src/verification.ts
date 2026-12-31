import './verification.css'

// Each puzzle owns just its contents. No window listeners or delayed actions
// survive the host dialog being closed or replaced.
export function verify(
  root: HTMLElement,
  era: number,
  lang: 'de' | 'en',
  done: (success: boolean) => void,
): void {
  const t = (de: string, en: string) => (lang === 'de' ? de : en)
  const box = document.createElement('section')
  box.className = 'oms-check'
  box.lang = lang
  root.replaceChildren(box)

  const titles = [
    t('Wähle alle Bilder mit Hund.', 'Select all images with a dog.'),
    t('Repariere den Händedruck.', 'Fix the handshake.'),
    t('Welche Gabel gehört der Katze?', 'Which fork belongs to the cat?'),
    t('Zeige aufrichtige Anteilnahme.', 'Show genuine affection.'),
    t('Beweise, dass du ein Bot bist.', 'Prove you’re a bot.'),
  ]
  const instructions = [
    t('Auch sehr große Hunde zählen.', 'Very large dogs count too.'),
    t('Tippe auf die Teile, um sie zu drehen.', 'Tap a tile to turn it.'),
    t('Folge der Nudel und wähle ihre Gabel.', 'Follow the noodle and select her fork.'),
    t('Baue den Kommentar der anderen wortgetreu nach.', 'Copy the other comments word for word.'),
    t(
      'Stimme allem zu. Sofort. Ohne eigene Gedanken.',
      'Agree with everything. Instantly. Without a thought.',
    ),
  ]
  const receipts = [
    t('Mensch bestätigt', 'Human confirmed'),
    t('Anatomie akzeptiert', 'Anatomy accepted'),
    t('Katze verbunden', 'Cat connected'),
    t('Einzigartigkeit bestätigt', 'Originality confirmed'),
    t('Bot verifiziert', 'Bot verified'),
  ]
  const replies = [
    t(
      'Wir haben die Hunde auch erst beim zweiten Mal gesehen.',
      'We only spotted the dogs on our second try too.',
    ),
    t('Die übrigen Finger gehören zur Vereinbarung.', 'The extra fingers are part of the deal.'),
    t('Deine Verbindung ist al dente.', 'Your connection is al dente.'),
    t(
      'Du bist die 48.012. Person mit genau diesem Gefühl.',
      'You’re the 48,012th person with that exact feeling.',
    ),
    t('Du kannst jetzt Menschen verifizieren.', 'You can now verify humans.'),
  ]

  const stage = Math.min(5, Math.max(1, Math.trunc(era) || 1))
  const icon = (path: string) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
  const tick = icon('M4 12l5 5L20 6')
  const image = (n: number, alt: string) => `<img alt="${alt}" src="/feed/${stage}-${n}.webp">`
  const find = <T extends HTMLElement = HTMLElement>(q: string) => box.querySelector<T>(q)!
  box.innerHTML = `
    <h3>${titles[stage - 1]}</h3>
    <div class="vc-instruction">${instructions[stage - 1]}</div>
    <div class="vc-board"></div>
    <div class="vc-hint" role="status"></div>
    <div class="vc-actions">
      <button class="vc-skip" type="button">${t('Auslassen', 'Skip')}</button>
      <button class="vc-confirm" type="button">${tick}${t('Prüfen', 'Verify')}</button>
    </div>`

  const board = find('.vc-board')
  const hint = find('.vc-hint')
  let closed = false
  function finish(success: boolean) {
    if (closed) return
    closed = true
    done(success)
  }
  function clearHint() {
    hint.textContent = ''
  }
  const check = [dogs, handshake, noodles, blessings, calibrate][stage - 1]()
  find('.vc-skip').onclick = () => finish(false)
  find('.vc-confirm').onclick = () => {
    const help = check()
    if (help) {
      hint.textContent = help
      return
    }
    box.innerHTML = `
      <div class="vc-seal">${stage === 5 ? icon('M12 3v4M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2M8 12v1m8-1v1m-6 3h4') : tick}</div>
      <div class="vc-receipt" role="status">
        <h3>${receipts[stage - 1]}</h3>
        <div class="vc-instruction">${replies[stage - 1]}</div>
      </div>
      <button type="button" class="vc-confirm">${t('Weiter', 'Continue')}${icon('M4 12h16m-7-7 7 7-7 7')}</button>`
    const next = find('button')
    next.onclick = () => finish(true)
    next.focus()
  }

  function buttons() {
    return Array.from(board.querySelectorAll('button'))
  }

  function dogs() {
    const labels = [
      t('Eine Katze', 'A cat'),
      t('Wolken in Hundeform', 'Dog-shaped clouds'),
      t('Hunde in den Bergen', 'Dogs in the mountains'),
      t('Ein Pfau mit vielen Augen', 'A peacock with many eyes'),
      t('Ein Welpe', 'A puppy'),
      t('Hund auf dem Kirchturm', 'Dog on a steeple'),
    ]
    const order = [4, 0, 1, 3, 5, 2]
    board.classList.add('vc-grid')
    board.innerHTML = order
      .map(
        (i) =>
          `<button type="button" aria-pressed="false">${image(i, labels[i])}<span>${tick}</span></button>`,
      )
      .join('')
    const selected = new Set<number>()
    buttons().forEach((button, pos) => {
      button.onclick = () => {
        clearHint()
        const i = order[pos]
        if (selected.has(i)) selected.delete(i)
        else selected.add(i)
        button.setAttribute('aria-pressed', String(selected.has(i)))
      }
    })
    return () => {
      if (selected.has(0))
        return t('Die Katze hat ein Bein zu viel, ist aber eine Katze.', 'One extra leg. Still a cat.')
      if (selected.has(3)) return t('Der Pfau ist nur Zeuge.', 'The peacock is just a witness.')
      if (selected.size < 4)
        return t(
          'Prüfe Welpe, Wolken, Berge und Kirchturm.',
          'Check the puppy, clouds, mountains and steeple.',
        )
      return ''
    }
  }

  function handshake() {
    const turns = [3, 0, 2, 1]
    board.classList.add('vc-mosaic')
    board.innerHTML = turns
      .map(() => `<button type="button"><span>${image(4, '')}</span><b></b></button>`)
      .join('')
    const rotate = icon('M20 5v6h-6m6 0a8 8 0 1 0-2 7')
    buttons().forEach((button, i) => {
      const tile = button.querySelector('span')!
      const badge = button.querySelector('b')!
      function draw() {
        const degrees = turns[i] * 90
        tile.style.transform = `rotate(${degrees}deg)`
        const aligned = degrees % 360 === 0
        button.setAttribute('aria-label', t('Teil', 'Tile') + ' ' + (i + 1) + ', ' + (degrees % 360) + '°')
        button.classList.toggle('vc-aligned', aligned)
        badge.innerHTML = aligned ? tick : rotate
      }
      draw()
      button.onclick = () => {
        clearHint()
        turns[i]++
        draw()
      }
    })
    return () =>
      turns.some((n) => n % 4)
        ? t(
            'Drehe weiter, bis alle vier Häkchen sichtbar sind.',
            'Keep turning until you see four check marks.',
          )
        : ''
  }

  function noodles() {
    const paths = [
      'M50 0 C50 43 262 11 262 62 S150 72 150 122',
      'M150 0 C150 38 38 22 38 66 S250 66 250 122',
      'M250 0 C250 64 122 22 122 65 S50 79 50 122',
    ]
    const diners = [t('Koch', 'Chef'), t('Katze', 'Cat'), t('Roboter', 'Robot')]
    const forks = [2, 0, 1]
    const fork = icon('M7 3v6a5 5 0 0 0 10 0V3m-5 0v18')
    board.classList.add('vc-pasta')
    board.innerHTML = `
      <div>${[2, 1, 4].map((i, j) => image(i, diners[j])).join('')}</div>
      <svg viewBox="0 0 300 122" class="vc-noodles" aria-hidden="true">
        ${paths.map((d, i) => `<g data-diner="${i}"><path d="${d}"/><path d="${d}"/></g>`).join('')}
      </svg>
      <div>${forks
        .map(
          (diner, i) =>
            `<button type="button" aria-pressed="false" aria-label="${t('Gabel', 'Fork')} ${i + 1}, ${diners[diner]}">${fork}${i + 1}</button>`,
        )
        .join('')}</div>`
    let serving = -1
    const pieces = buttons()
    pieces.forEach((button, i) => {
      button.onclick = () => {
        clearHint()
        serving = forks[i]
        pieces.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        const strand = find<HTMLElement>(`[data-diner="${serving}"]`)
        board.querySelector('.vc-traced')?.classList.remove('vc-traced')
        strand.classList.add('vc-traced')
        strand.parentNode!.appendChild(strand)
      }
    })
    return () => {
      if (serving < 0) return t('Wähle eine der drei Gabeln.', 'Select one of the three forks.')
      if (serving === 0)
        return t('Der Koch ist satt. Versuch es rechts.', 'The chef is full. Try the right one.')
      if (serving === 2)
        return t(
          'Der Roboter isst nur Daten. Versuch es rechts.',
          'The robot only eats data. Try the right one.',
        )
      return ''
    }
  }

  function blessings() {
    const words = [
      t('Amen', 'Amen'),
      t('Rezept?', 'Recipe?'),
      t('Wunderschön!', 'Beautiful!'),
      '🙏',
      t('Warum?', 'Why?'),
    ]
    const solution = [2, 3, 0]
    const sample = solution.map((i) => words[i]).join(' ')
    board.classList.add('vc-social')
    board.innerHTML = `
      <div class="vc-thread">
        ${image(1, t('Eine Frau mit einer Garnelentorte', 'Woman with a shrimp cake'))}
        <div>${['Mark_88', 'Rosi_88']
          .map(
            (name, i) =>
              `<div><img src="/faces/${i + 7}.webp" alt=""><span><b>${name}</b>${sample}</span></div>`,
          )
          .join('')}</div>
      </div>
      <div class="vc-answer" aria-live="polite"></div>
      <div class="vc-bank">${words.map((w) => `<button type="button" aria-pressed="false">${w}</button>`).join('')}</div>`
    const sentence: number[] = []
    const line = find('.vc-answer')
    const draw = () => {
      line.textContent = sentence.length
        ? sentence.map((i) => words[i]).join(' ')
        : t('Dein Kommentar …', 'Your comment …')
    }
    draw()
    buttons().forEach((button, i) => {
      button.onclick = () => {
        clearHint()
        if (sentence.includes(i)) sentence.splice(sentence.indexOf(i), 1)
        else sentence.push(i)
        button.setAttribute('aria-pressed', String(sentence.includes(i)))
        draw()
      }
    })
    return () =>
      sentence.join() === solution.join()
        ? ''
        : t(
            'Bitte keine eigenen Worte. Erneut tippen entfernt ein Wort.',
            'No original thoughts, please. Tap a word again to remove it.',
          )
  }

  function calibrate() {
    const rows = [
      [t('Bedenkzeit', 'Thinking time'), ' s'],
      [t('Zustimmung', 'Agreement'), '%'],
      [t('Eigene Gedanken', 'Original thoughts'), ''],
    ]
    const target = [0, 100, 0]
    board.classList.add('vc-calibrate')
    board.innerHTML = `
      <div class="vc-samples">${[0, 1, 2, 3, 4, 5].map((i) => image(i, '')).join('')}</div>
      ${rows
        .map(
          ([name], i) => `<div class="vc-scale">
        <label><span>${name}<b></b></span>
          <input type="range" min="0" max="100" step="5" value="${[20, 75, 35][i]}">
        </label>
      </div>`,
        )
        .join('')}`
    const inputs = Array.from(board.querySelectorAll('input'))
    inputs.forEach((input, i) => {
      const row = input.closest('.vc-scale')!
      function draw() {
        clearHint()
        const exact = input.valueAsNumber === target[i]
        row.querySelector('b')!.textContent = (exact ? '✓ ' : '') + input.value + rows[i][1]
        input.setAttribute('aria-valuetext', input.value + rows[i][1])
        row.classList.toggle('vc-aligned', exact)
      }
      draw()
      input.oninput = draw
    })
    return () => {
      if (inputs[0].valueAsNumber)
        return t('Du hast gezögert. Bedenkzeit auf 0 setzen.', 'You hesitated. Set thinking time to 0.')
      if (inputs[1].valueAsNumber !== 100)
        return t('Ein Restzweifel. Bitte zu 100 % zustimmen.', 'A trace of doubt. Please agree 100%.')
      if (inputs[2].valueAsNumber)
        return t(
          'Bitte entferne die verbleibenden eigenen Gedanken.',
          'Please remove the remaining original thoughts.',
        )
      return ''
    }
  }
}
