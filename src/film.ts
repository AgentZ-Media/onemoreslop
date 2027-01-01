// The film before the game: how it was when people made pictures. Three drawings, three likes, all from the same person.
// Then somebody delivers a crate.
import './film.css'
import { boom, burp, buy, crack, done, drum, heart, music, nope, plop, pop, sfx, shush, speak, tap, thud } from './audio'
import { $, bump, ever, html, icon, load, phone, rnd, save, speed, wait } from './kit'
import { tr } from './lang'
import { pad, type Pad } from './pad'

const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const scene = (id: string) => `/scene/film-${id}.webp`
type T = [string, string]
/** Year, what the card says, and the picture before it. */
const past: [string, T, T][] = [
  ['hoehle', ['Vor 40.000 Jahren', '40,000 years ago'], ['Der 1. Mensch malt ein Bild. Der 2. hat Anmerkungen.', 'Human no. 1 makes a picture. Human no. 2 has notes.']],
  ['moench', ['1350', '1350'], ['Bruder Anselm malt 1 Buchstaben. Dauer: 4 Monate. Die Katze ist dagegen.', 'Brother Anselm paints 1 letter. It takes 4 months. The cat is against it.']],
  ['maler', ['1510', '1510'], ['4 Jahre für 1 Decke. Der Kunde fragt, ob es das auch in Beige gibt.', '4 years for 1 ceiling. The client asks if it also comes in beige.']],
  ['foto', ['1888', '1888'], ['Alle müssen 40 Sekunden stillhalten. Das Baby wusste das nicht.', 'Nobody may move for 40 seconds. The baby was not told.']],
]
type Round = { wish: T; note: T; says: T; like: T }
const rounds: Round[] = [
  {
    wish: ['Mal eine Katze.', 'Draw a cat.'],
    note: ['Kritzeln reicht. Es sieht ja keiner zu.', 'A scribble will do. Nobody is watching.'],
    says: ['Meine Katze. Selbst gemalt.', 'My cat. Drew it myself.'],
    like: ['1 Like. Von dir. Es fühlt sich fast echt an.', '1 like. From you. It almost feels real.'],
  },
  {
    wish: ['Mal deine Mama.', 'Draw your mama.'],
    note: ['Bitte mit Hals. Sie achtet da drauf.', 'With a neck, please. She will check.'],
    says: ['Mama. Aus dem Kopf.', 'Mama. From memory.'],
    like: ['2 Likes. Du wirst langsam beliebt.', '2 likes. You are becoming popular.'],
  },
  {
    wish: ['Mal dich selbst.', 'Draw yourself.'],
    note: ['Ein Spiegel ist nicht nötig. Du warst dabei.', 'No mirror needed. You were there.'],
    says: ['Das bin ich.', 'This is me.'],
    like: ['3 Likes. Es ist dein bestes Jahr.', '3 likes. It is your best year so far.'],
  },
]
const pick = (t: T) => tr(...t)

/** Line work of a title card: two rules, and in every corner somebody has practised. */
const corner = '<svg class="fi-corner" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><path stroke-width="3" d="M4 120V44C4 22 22 4 44 4h76"/><path stroke-width="1.400" d="M14 120V52c0-21 17-38 38-38h68"/><path stroke-width="2" d="M24 96c0-34 4-46 20-52s29 2 27 15-19 14-22 3 9-13 13-6M96 24c-34 0-46 4-52 20s2 29 15 27 14-19 3-22"/><path stroke-width="1.400" d="M30 104c6-14 6-22 1-31M104 30c-14 6-22 6-31 1"/></g><circle cx="30" cy="110" r="2.600" fill="currentColor"/><circle cx="110" cy="30" r="2.600" fill="currentColor"/></svg>'
/** The company that made the film. All of it by hand. */
const maker = `<svg class="fi-maker" viewBox="0 0 64 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M22 38c-6-5-9-10-11-16-1-3 3-4 5-1l4 6V8c0-4 5-4 5 0v10-13c0-4 5-4 5 0v13-11c0-4 5-4 5 0v12-7c0-4 5-4 5 0v14c0 6-2 9-4 12"/></svg>`
const title = (big: string, text = '', extra = '') => html(`<div class="fi-card">${corner.repeat(4)}<div class="fi-words">${big ? `<h2>${big}</h2>` : ''}${text ? `<p>${text}</p>` : ''}${extra}</div><small>${maker}${tr('Handfilm-Gesellschaft', 'Handmade Picture Co.')}</small></div>`)

/** Plays once, before the very first model. Whoever has seen it is never made to see it again. */
export async function film() {
  if (ever.runs || ever.seen.includes('film')) return void document.body.classList.remove('in-film')
  const main = $('main')
  main.inert = true
  document.body.classList.add('in-film')
  const root = html(`<div id="film" role="region" aria-label="${tr('Ein alter Film', 'An old film')}"><div class="fi-strip"></div><canvas class="fi-grain" aria-hidden="true"></canvas><button class="fi-skip">${tr('Film überspringen', 'Skip the film')}</button></div>`)
  document.body.append(root)
  const strip = $('.fi-strip', root)

  // ---------------------------------------------------------------- getting out
  let stop = () => {}
  let over = false
  const cut = new Promise<never>((_, no) => (stop = () => ((over = true), no(new Error('cut')))))
  cut.catch(() => {})
  let onward = () => {}
  /** Waits, but not longer than the audience wants to. */
  const rest = (ms: number, firm = false) => Promise.race([wait(ms), cut, ...(firm ? [] : [new Promise<void>((ok) => (onward = ok))])])
  $('.fi-skip', root).onclick = (e) => (e.stopPropagation(), stop())
  root.addEventListener('click', (e) => (e.target as Element).closest('button, .pd, .fi-table') || onward())
  const key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Escape') return stop()
    if ([' ', 'Enter', 'ArrowRight'].includes(e.key) && !(e.target as Element).closest?.('button, a')) (e.preventDefault(), onward())
  }
  addEventListener('keydown', key)
  /** Resolves with the number of the button that was pressed. */
  const press = (...all: HTMLElement[]) => Promise.race([cut, new Promise<number>((ok) => all.forEach((b, i) => (b.onclick = () => ok(i))))])

  // ---------------------------------------------------------------- the projector
  const grain = projector($<HTMLCanvasElement>('.fi-grain', root), strip)
  /** The strip moves on by one picture. */
  const show = async (e: HTMLElement, calm = false) => {
    const f = html('<section class="fi-frame"><div class="fi-gate"></div></section>')
    f.firstElementChild!.append(e)
    for (const old of strip.children) (old as HTMLElement).inert = true
    strip.append(f)
    grain.calm = true
    const from = strip.children.length - 2
    const h = f.offsetHeight
    if (from >= 0) {
      for (let i = 0; i < 4; i++) void wait(i * 62).then(() => over || drum(i))
      const a = strip.animate([{ transform: `translateY(${-from * h}px)` }, { transform: `translateY(${-(from + 1) * h}px)` }], { duration: (still ? 1 : 260) / speed, easing: still ? 'linear' : 'steps(5)', fill: 'forwards' })
      await Promise.race([a.finished, cut])
      while (strip.children.length > 2) strip.firstElementChild!.remove()
      a.cancel()
      strip.style.transform = `translateY(${-(strip.children.length - 1) * 100}%)`
      strip.style.transform = `translateY(${-(strip.children.length - 1) * h}px)`
    }
    grain.calm = calm
    return e
  }
  const refit = () => {
    const f = strip.lastElementChild as HTMLElement | null
    if (f) strip.style.transform = `translateY(${-(strip.children.length - 1) * f.offsetHeight}px)`
  }
  addEventListener('resize', refit)
  /** A photograph. If it has not arrived, the card has to do. */
  const photo = async (id: string, ms: number, text = '') => {
    const i = load(scene(id))
    await Promise.race([i.decode().catch(() => {}), wait(1500), cut])
    if (!i.naturalWidth) return text ? card('', text, ms) : undefined
    await show(html(`<div class="fi-photo"><img alt="" src="${i.src}">${text ? `<p><span>${text}</span></p>` : ''}</div>`))
    await rest(ms)
  }
  const card = async (big: string, text: string, ms = 900 + (big.length + text.length) * 27) => {
    await show(title(big, text))
    await rest(ms)
  }

  try {
    for (const [id] of past) load(scene(id))
    // One press at the start: without it no browser lets anybody hear anything.
    const poster = title(tr('Damals', 'Back then'), tr('Ein kurzer Film über Bilder, die jemand gemacht hat.', 'A short film about pictures that somebody made.'), `<button class="fi-go">${tr('Film ab', 'Roll film')}</button>`)
    poster.classList.add('fi-poster')
    await show(poster)
    $('.fi-go', poster).focus({ preventScroll: true })
    await Promise.race([press($('.fi-go', poster)), wait(14_000), cut])
    void music('/music/damals.mp3', 0.16)
    const from = Math.min(3, ever.drawings.length)
    if (!from) {
      const lead = html('<div class="fi-lead"><i></i><b></b></div>')
      await show(lead)
      for (const n of [3, 2, 1]) {
        $('b', lead).textContent = String(n)
        bump(lead, 'fi-sweep')
        done(3 - n)
        await rest(560, true)
      }
      for (const [id, year, text] of past) {
        await photo(id, 1600)
        await card(pick(year), pick(text))
      }
      for (const id of ['stift', 'briefkasten', 'warten', 'blitz', 'mund']) load(scene(id))
      await photo('nacht', 1300)
      await card('2021', tr('Eine Küche. Ein Bleistift. Und du.', 'A kitchen. A pencil. And you.'))
      await photo('stift', 1500)
    }
    for (let i = from; i < 3; i++) await round(i)
    await crate()
    ever.seen.push('film')
    void music('')
    await Promise.race([burn(root), cut])
  } catch (e) {
    if (!over) throw e
    if (!ever.seen.includes('film')) ever.seen.push('film')
    shush()
  } finally {
    save()
    grain.off()
    void music('')
    removeEventListener('keydown', key)
    removeEventListener('resize', refit)
    main.inert = false
    document.body.classList.remove('in-film')
    root.remove()
  }

  // ---------------------------------------------------------------- draw, show, wait
  async function round(i: number) {
    const r = rounds[i]
    const p: Pad = pad()
    const table = html(`<div class="fi-table"><div class="fi-task"><small>${tr(`Bild ${i + 1} von 3`, `Picture ${i + 1} of 3`)}</small><h2>${pick(r.wish)}</h2><p>${pick(r.note)}</p></div><button class="fi-go">${tr('Leer abgeben', 'Hand in blank')}</button></div>`)
    $('.fi-task', table).after(p.el)
    const ready = $('.fi-go', table)
    p.onDraw = () => (ready.textContent = tr('Fertig', 'Done'))
    p.el.addEventListener('click', () => p.blank() && !p.strokes() && (ready.textContent = tr('Leer abgeben', 'Hand in blank')))
    await show(table, true)
    await press(ready).finally(p.close)
    tap()
    const blank = p.blank()
    ever.drawings[i] = p.picture()
    if (blank) ever.seen.push(`leer:${i}`)
    save()
    if (!i) await photo('briefkasten', 1900, tr('Man zeigt es der ganzen Welt.', 'One shows it to the whole world.'))
    await post(i, blank ? tr('0 Striche. Bewusst.', '0 lines. On purpose.') : tr(`Bleistift. ${p.took()} ${p.took() > 1 ? 'Sekunden' : 'Sekunde'} Arbeit.`, `Pencil. ${p.took()} ${p.took() > 1 ? 'seconds' : 'second'} of work.`))
  }
  /** What a post looked like before anybody optimised it. Nobody comes. */
  async function post(i: number, fine: string) {
    const r = rounds[i]
    const e = html(`<div class="fi-post"><article><header><i class="fi-me"></i><b>${tr('Du', 'You')}</b><time>${tr('gerade eben', 'just now')}</time></header><img alt="${tr('Deine Zeichnung', 'Your drawing')}" src="${ever.drawings[i]}"><p>${pick(r.says)}<small>${fine}</small></p><footer><button class="fi-heart" aria-label="${tr('Gefällt mir', 'Like')}" disabled><span>${icon.love}${icon.heart}</span><b>0</b></button><div class="fi-talk"></div></footer></article><aside>${clock}<b class="fi-time"></b><p role="status"></p></aside></div>`)
    const [btn, sum, note, time, talk] = [$<HTMLButtonElement>('.fi-heart', e), $('.fi-heart b', e), $('aside p', e), $('.fi-time', e), $('.fi-talk', e)]
    let t = 0
    /** The hands run to that time, and then somebody says what has happened: nothing. */
    const at = async (h: number, m: number, text: string, ms: number) => {
      let to = h * 60 + m
      while (to < t) to += 1440
      const [from, t0, run] = [t, performance.now(), t ? Math.min(900, 260 + (to - t) * 2) : 1]
      t = to
      const [hour, minute] = [$('.fi-h', e), $('.fi-m', e)]
      note.textContent = ''
      const turn = () => {
        const p = Math.min(1, ((performance.now() - t0) * speed) / run)
        const v = from + (to - from) * p
        hour.style.rotate = `${v / 2}deg`
        minute.style.rotate = `${v * 6}deg`
        time.textContent = `${String(Math.floor(v / 60) % 24).padStart(2, '0')}:${String(Math.floor(v % 60)).padStart(2, '0')}`
        if (p < 1 && !over) requestAnimationFrame(turn)
      }
      turn()
      await rest(run, true)
      drum(h)
      note.textContent = text
      bump(note, 'fi-in')
      await rest(ms)
    }
    const say = (face: string, name: string, text: string) => {
      const c = html(`<div class="fi-say"><i style="background-image:url(${face})"></i><p><b>${name}</b>${text}</p></div>`)
      talk.replaceChildren(c)
      pop()
      return c
    }
    await show(e)
    thud()
    if (i === 0) {
      await at(20, 14, tr('Gepostet.', 'Posted.'), 1000)
      await at(20, 31, tr('Noch keiner da.', 'Nobody here yet.'), 1100)
      await at(22, 40, tr('Neu geladen. 46-mal.', 'Reloaded. 46 times.'), 1300)
      void music('')
      await photo('warten', 2400, tr('Der Kühlschrank brummt. Er hat kein Konto.', 'The fridge hums. It has no account.'))
      await show(e)
      await at(7, 30, tr('Guten Morgen. 0 Likes. Einer muss ja anfangen.', 'Good morning. 0 likes. Somebody has to start.'), 700)
    } else if (i === 1) {
      await at(18, 2, tr('Gepostet.', 'Posted.'), 700)
      await at(18, 40, tr('1 Mensch sieht es gerade an!', '1 person is looking at it right now!'), 1300)
      say('/scene/who-horst.webp', 'Horst', '<span class="fi-dots"><i></i><i></i><i></i></span>')
      note.textContent = tr('Er schreibt etwas.', 'He is writing something.')
      await rest(1500)
      say('/scene/who-horst.webp', 'Horst', tr('Schön. Gibt es das auch mit Karpfen?', 'Lovely. Do you also have this with carp?'))
      note.textContent = tr('Es gibt es nicht mit Karpfen.', 'It does not come with carp.')
      await rest(2300)
      await at(18, 44, tr('Horst ist weg. 0 Likes.', 'Horst has left. 0 likes.'), 500)
    } else {
      await at(19, 0, tr('Gepostet.', 'Posted.'), 600)
      heart()
      sum.textContent = '1'
      btn.classList.add('fi-warm')
      bump(btn, 'fi-pop')
      note.textContent = tr('Mama gefällt das!', 'Mama likes this!')
      bump(note, 'fi-in')
      for (let k = 0; k < 12; k++) btn.append(html(`<u style="--x:${rnd(180) - 90}px;--y:${-40 - rnd(110)}px;--d:${k * 40}ms">${icon.heart}</u>`))
      await rest(1700, true)
      nope()
      btn.classList.remove('fi-warm')
      btn.querySelectorAll('u').forEach((u) => u.remove())
      sum.textContent = '0'
      note.textContent = tr('Mama gefällt das nicht mehr.', 'Mama no longer likes this.')
      await rest(900, true)
      say('/scene/who-mama.webp', 'Mama', tr('Huch, da war mein Daumen drauf. Ist schon wieder weg!', 'Oops, my thumb was on it. All gone now!'))
      await rest(1900)
    }
    // The only one left is you.
    e.classList.add('fi-alone')
    btn.disabled = false
    btn.classList.add('fi-wants')
    const hint = html(`<em>${tr('Selbst liken', 'Like it yourself')}</em>`)
    btn.append(hint)
    btn.focus({ preventScroll: true })
    await press(btn)
    hint.remove()
    btn.disabled = true
    btn.classList.remove('fi-wants')
    btn.classList.add('fi-own')
    bump(btn, 'fi-pop')
    heart()
    sum.textContent = '1'
    if (!i) void music('/music/damals.mp3', 0.16)
    note.textContent = pick(r.like)
    bump(note, 'fi-in')
    time.innerHTML = `<span class="fi-purse">${icon.heart.repeat(i + 1)}</span>`
    await rest(2300 - i * 200)
  }

  // ---------------------------------------------------------------- the only thing there was to buy
  async function crate() {
    const e = html(`<div class="fi-ad"><div class="fi-print">${load(scene('blitz')).naturalWidth ? `<img alt="" src="${scene('blitz')}">` : ''}<div><small>${tr('Anzeige', 'Advertisement')}</small><h2>${tr('Die Malmaschine', 'The Picture Machine')}</h2><p>${tr('Nie wieder selbst malen! Sie wünschen, sie malt. Ungefähr das.', 'Never draw again! You wish, it draws. Roughly that.')}</p><ul><li>${tr('Braucht keinen Bleistift', 'Needs no pencil')}</li><li>${tr('Schläft nie', 'Never sleeps')}</li><li>${tr('Hat Finger, so viele Sie wollen', 'Has fingers, as many as you like')}</li></ul></div><button class="fi-go">${tr('Kaufen', 'Buy it')}<span>3 ${icon.heart}</span></button><button class="fi-no">${tr('Lieber selbst weitermalen', 'I would rather keep drawing')}</button></div></div>`)
    await show(e)
    const [go, no] = [$('.fi-go', e), $<HTMLButtonElement>('.fi-no', e)]
    go.focus({ preventScroll: true })
    if (await press(go, no)) {
      nope()
      no.disabled = true
      no.textContent = tr('Der Bleistift ist leider alle.', 'Sadly, you are out of pencil.')
      await press(go)
    }
    buy()
    go.classList.add('fi-sold')
    go.textContent = tr('Verkauft. 0 Likes übrig.', 'Sold. 0 likes left.')
    await rest(1100, true)
    await card(tr('Am nächsten Morgen', 'The next morning'), tr('Die Kiste ist da. Sie ist warm. Sie atmet.', 'The crate is here. It is warm. It is breathing.'), 2300)
    void music('')
    const i = load(scene('mund'))
    const last = html(`<div class="fi-photo fi-still">${i.naturalWidth ? `<img alt="" src="${i.src}">` : '<i class="mouth" data-m="0"></i>'}<p></p></div>`)
    await show(last)
    await rest(1100, true)
    // The first sound in the history of this film.
    for (const [id, text] of [['film-hand', tr('Das hast du alles mit der Hand gemacht?', 'You made all of this by hand?')], ['film-leid', tr('Das tut mir leid.', 'I am so sorry.')]]) {
      const p = $('p', last)
      p.innerHTML = `<span>${text}</span>`
      bump(p, 'fi-in')
      if (id === 'film-hand') burp()
      await Promise.race([Promise.all([speak(id, false, true), rest(700 + text.length * 48, true)]), cut])
    }
    await rest(350, true)
  }
}

const clock = `<svg class="fi-clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#efe8d8" stroke="#1b1713" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 9v${i % 3 ? 5 : 9}" stroke="#1b1713" stroke-width="${i % 3 ? 2 : 4}" transform="rotate(${i * 30} 50 50)"/>`).join('')}<path class="fi-h" d="M50 55V28" stroke="#1b1713" stroke-width="6" stroke-linecap="round"/><path class="fi-m" d="M50 58V14" stroke="#1b1713" stroke-width="3.500" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#1b1713"/></svg>`

/** Dust, scratches, a lamp that is not quite steady. Runs at 14 pictures a second, like the real one. */
function projector(c: HTMLCanvasElement, strip: HTMLElement) {
  const g = c.getContext('2d')!
  const noise = Array.from({ length: 5 }, () => {
    const n = document.createElement('canvas')
    n.width = n.height = 220
    const q = n.getContext('2d')!
    const d = q.createImageData(220, 220)
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random()
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0
      d.data[i + 3] = Math.abs(v - 0.5) * 46
    }
    q.putImageData(d, 0, 0)
    return n
  })
  const it = { calm: false, off: () => clearInterval(beat) }
  let lines: { x: number; left: number; dark: boolean }[] = []
  const frame = () => {
    if (document.hidden) return
    const [w, h] = [Math.round(innerWidth / 1.5), Math.round(innerHeight / 1.5)]
    if (c.width !== w || c.height !== h) (c.width = w, c.height = h)
    else g.clearRect(0, 0, w, h)
    const n = noise[rnd(5)]
    const [ox, oy] = [rnd(220), rnd(220)]
    g.globalAlpha = it.calm ? 0.45 : 1
    for (let y = -oy; y < h; y += 220) for (let x = -ox; x < w; x += 220) g.drawImage(n, x, y)
    if (!it.calm && !still) {
      if (lines.length < 3 && !rnd(12)) lines.push({ x: w * (0.2 + Math.random() * 0.6), left: 6 + rnd(30), dark: !rnd(3) })
      for (const l of lines) {
        l.left--
        l.x += Math.random() * 1.6 - 0.8
        g.globalAlpha = 0.16 + Math.random() * 0.22
        g.fillStyle = l.dark ? '#000' : '#fff6e2'
        g.fillRect(l.x, rnd(4) ? 0 : rnd(h), 1, h)
      }
      lines = lines.filter((l) => l.left > 0)
      // Dust, and once in a while a hair.
      for (let k = rnd(4); k > 0; k--) {
        g.globalAlpha = 0.55
        g.fillStyle = rnd(3) ? '#0b0907' : '#fff6e2'
        g.beginPath()
        g.ellipse(rnd(w), rnd(h), 0.6 + Math.random() * 2, 0.6 + Math.random() * 1.4, rnd(3), 0, 7)
        g.fill()
      }
      if (!rnd(34)) {
        const [x, y] = [rnd(w), rnd(h)]
        g.globalAlpha = 0.6
        g.strokeStyle = '#0b0907'
        g.beginPath()
        g.moveTo(x, y)
        g.bezierCurveTo(x + 14, y - 22, x + 30, y + 16, x + 44, y - 8)
        g.stroke()
      }
      g.globalAlpha = Math.random() * 0.09
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      strip.style.translate = `${(Math.random() * 1.6 - 0.8).toFixed(1)}px ${rnd(26) ? (Math.random() * 1.8 - 0.9).toFixed(1) : 5}px`
    } else if (strip.style.translate) strip.style.translate = ''
  }
  const beat = setInterval(frame, 1000 / 14)
  return it
}

/** The film gets stuck in front of the lamp. What comes through the hole is the present. */
async function burn(root: HTMLElement) {
  const strip = $('.fi-strip', root)
  strip.classList.add('fi-stuck')
  void sfx('film-riss')
  crack(1)
  await wait(520)
  boom()
  if (still) {
    await root.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(9)' }], { duration: 500 / speed, fill: 'forwards' }).finished
    return
  }
  const c = html<HTMLCanvasElement>('<canvas class="fi-burn"></canvas>')
  root.append(c)
  const w = 260
  const h = Math.max(120, Math.round((w * innerHeight) / innerWidth))
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const d = g.createImageData(w, h)
  // Smooth lumps of three sizes: film does not melt in a circle.
  const lump = (n: number) => {
    const a = Array.from({ length: (n + 2) * (n + 2) }, () => Math.random())
    return (x: number, y: number) => {
      const [u, v] = [x * n, y * n]
      const [i, j] = [Math.floor(u), Math.floor(v)]
      const s = (t: number) => t * t * (3 - 2 * t)
      const [p, q] = [s(u - i), s(v - j)]
      const k = j * (n + 2) + i
      return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + n + 2] * (1 - p) + a[k + n + 3] * p) * q
    }
  }
  const [l1, l2, l3] = [lump(4), lump(11), lump(30)]
  const far = Math.hypot(w, h) / 2
  const field = new Float32Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = l1(x / w, y / h) * 0.5 + l2(x / w, y / h) * 0.3 + l3(x / w, y / h) * 0.12
    field[y * w + x] = (Math.hypot(x - w * 0.54, y - h * 0.46) / far) * 0.8 + n * 0.75 - 0.28
  }
  const t0 = performance.now()
  const long = 1900 / speed
  const steps: [number, number[]][] = [[0, [255, 255, 255, 255]], [0.035, [255, 246, 190, 255]], [0.075, [255, 170, 40, 255]], [0.12, [196, 66, 12, 255]], [0.18, [70, 24, 8, 250]], [0.27, [16, 8, 4, 190]], [0.42, [30, 14, 6, 0]]]
  await new Promise<void>((ok) => {
    const draw = () => {
      const p = Math.min(1, (performance.now() - t0) / long)
      const t = -0.25 + p ** 1.7 * 1.75
      for (let i = 0; i < field.length; i++) {
        const v = field[i] - t
        let k = 0
        while (k < steps.length - 1 && v > steps[k + 1][0]) k++
        const a = steps[k]
        const b = steps[k + 1] ?? a
        const m = v <= 0 || b === a ? 0 : (v - a[0]) / (b[0] - a[0])
        for (let q = 0; q < 4; q++) d.data[i * 4 + q] = v > 0.42 ? 0 : a[1][q] + (b[1][q] - a[1][q]) * m
      }
      g.putImageData(d, 0, 0)
      if (p < 1) requestAnimationFrame(draw)
      else ok()
    }
    draw()
  })
  plop(4)
  await wait(phone() ? 120 : 200)
}
