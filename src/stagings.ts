// What some of the later purchases do to the page before they settle. One idea each, five to nine seconds.
import './stagings.css'
import { boom, burp, crack, done, drum, heart, hush, letter, nope, plop, pop, ready, sfx, speak, tap, thud } from './audio'
import { $, bump, cut, html, load, phone, rnd, speed, wait } from './kit'
import { tr } from './lang'

const stage = $('#show')
const body = document.body
export const add = <T extends HTMLElement = HTMLElement>(s: string) => {
  const e = html<T>(s)
  stage.append(e)
  return e
}
/** Runs `draw` every frame for `ms`, with progress from 0 to 1. */
export const during = (ms: number, draw: (p: number) => void) =>
  new Promise<void>((ok) => {
    const t0 = performance.now()
    const f = () => {
      const p = Math.min(1, ((performance.now() - t0) * speed) / ms)
      draw(p)
      if (p < 1) requestAnimationFrame(f)
      else ok()
    }
    f()
  })
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
type Move = Partial<Record<string, string | number>>[]
/** Moves something once. Resolves when it has arrived. */
const go = (e: Element, frames: Move, ms: number, easing = 'ease-in-out', more: KeyframeAnimationOptions = {}) =>
  e.animate(calm ? frames.map((f) => ({ ...f, transform: 'none' })) : (frames as Keyframe[]), { duration: ms / speed, easing, fill: 'forwards', ...more }).finished.catch(() => {})
/** One sentence below the scene. The scene waits until it has been spoken and could be read. */
function caption(id: string, text: string) {
  stage.querySelector('.st-say')?.remove()
  add(`<p class="st-say">${text}</p>`)
  return Promise.all([speak(id, false, true), wait(900 + text.length * 42)])
}
const out = async (e: HTMLElement) => {
  e.classList.add('st-out')
  await wait(320)
  e.remove()
}

/** Somebody asks a question. The answer is wrong, then it is somewhere else. */
async function chat() {
  const e = add(`<div class="st-room st-chat"><div class="st-talk"></div><div class="st-mouth">${cut('up-chat')}</div></div>`)
  const list = $('.st-talk', e)
  const face = $('.st-mouth', e)
  const line = async (me: boolean, text: string, hold: number) => {
    const b = html(`<p class="${me ? 'me' : 'it'}"></p>`)
    list.append(b)
    if (me) pop()
    for (const w of text.split(/(?<=\s)/)) {
      b.append(w)
      if (!me) (letter(rnd(6)), go(face, [{ transform: 'none' }, { transform: `scale(1.03, .95) rotate(${rnd(3) - 1}deg)` }, { transform: 'none' }], 110))
      await wait(me ? 26 : 62)
    }
    await wait(hold)
  }
  await wait(250)
  await line(true, tr('Was ist die Hauptstadt von Frankreich?', 'What is the capital of France?'), 250)
  await line(false, tr('Tolle Frage! Paris. Mit 2 r.', 'Great question! Paris. With 2 r’s.'), 450)
  await line(true, tr('Bist du sicher?', 'Are you sure?'), 200)
  await line(false, tr('Du hast völlig recht: Es ist Lyon.', 'You are absolutely right: it is Lyon.'), 500)
  await line(true, tr('Danke. Das kommt in den Reiseführer.', 'Thanks. That goes in the travel guide.'), 500)
  heart()
  await caption('pw-chat', tr('Frag mich ruhig. Ich weiß es schon, bevor es stimmt.', 'Ask me anything. I know it before it is true.'))
  await out(e)
}

/** Somebody has ordered a sign. There are blocks for it. */
async function text() {
  const word = tr('BÄKKEREII', 'BAKKERYY')
  const tones = ['#e0452f', '#2f7ed8', '#f2b632', '#3f9b57', '#8d5bc1']
  const e = add(`<div class="st-room st-text"><p class="st-order">${tr('Bestellt:', 'Ordered:')} <b>${tr('Bäckerei', 'Bakery')}</b></p><div class="st-blocks">${[...word].map((c, i) => `<i style="--c:${tones[i % 5]};--r:${rnd(13) - 6}deg" class="${i === 3 ? 'st-flip' : ''}">${c}</i>`).join('')}</div><b class="st-mark">${tr('6', 'F')}</b></div>`)
  await wait(700)
  for (const [i, b] of [...e.querySelectorAll('.st-blocks i')].entries()) {
    b.classList.add('on')
    void go(b, [{ transform: `translateY(-90vh) rotate(${rnd(200) - 100}deg)`, opacity: 1 }, { transform: 'rotate(var(--r))', opacity: 1 }], 260, 'cubic-bezier(.4, 0, .9, .6)').then(() => drum(i))
    await wait(170)
  }
  await wait(700)
  // One letter does not exist yet. It comes last and takes its place by force.
  const last = $('.st-blocks', e)
  const extra = html(`<i class="on st-new" style="--c:#17131a;--r:4deg"><svg viewBox="0 0 60 60"><path d="M14 50V12h17c13 0 13 17 0 17H14M31 29l15 21M8 38h30M46 8v18c0 9 9 9 9 0M20 6l5-4 5 4"/></svg></i>`)
  last.children[4].after(extra)
  plop(6)
  await go(extra, [{ transform: 'scale(0) rotate(-160deg)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], 460)
  await wait(400)
  $('.st-mark', e).classList.add('on')
  thud()
  await caption('pw-text', tr('Ich habe einen Buchstaben erfunden. Er war übrig.', 'I invented a letter. It was left over.'))
  await out(e)
}

/** The light is off. A torch finds what already lives down there. */
async function keller() {
  hush(true)
  void sfx('creak', 0.9)
  const small = phone()
  const things: [string, number, number, number, string?][] = small
    ? [['up-keller', 50, 47, 64], ['tangle-a', 22, 22, 34], ['eye', 74, 21, 17], ['pug', 22, 70, 36], ['up-ruhe', 78, 71, 30]]
    : [['up-keller', 50, 50, 30], ['tangle-a', 17, 30, 18], ['eye', 78, 24, 8], ['pug', 22, 72, 17], ['up-ruhe', 80, 70, 15]]
  const e = add(`<div class="st-cellar">${things.map(([id, x, y, w]) => `<img class="cut" alt="" src="/cut/${id}.webp" style="left:${x}%;top:${y}%;width:${w}vw">`).join('')}<b class="st-note">${tr('Bitte nicht füttern', 'Please do not feed')}</b><i class="st-dark"></i></div>`)
  const dark = $('.st-dark', e)
  const way = small ? [[50, 110], [22, 22], [74, 21], [22, 74], [50, 50]] : [[50, 120], [17, 30], [78, 24], [22, 72], [50, 50]]
  for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]]
    await during(620, (p) => {
      const q = p * p * (3 - 2 * p)
      dark.style.setProperty('--x', a[0] + (b[0] - a[0]) * q + '%')
      dark.style.setProperty('--y', a[1] + (b[1] - a[1]) * q + '%')
    })
    if (i === 2) pop()
    if (i === 3) burp()
    await wait(330)
  }
  tap()
  await wait(350)
  boom()
  e.classList.add('lit')
  await caption('pw-keller', tr('Hier unten ist es warm. Bitte frag nicht, warum.', 'It is warm down here. Please do not ask why.'))
  await out(e)
  hush(false)
}

/** Six hands need one stroke for what took somebody eleven years. Then they sign it. */
async function stil() {
  const e = add(`<div class="st-room st-stil"><figure><img alt="" src="/pic/1-6.webp"><img class="st-after" alt="" src="/pic/1-6.webp"><b class="st-sign">Marlene</b><b class="st-sign st-kai">Kai ✨</b></figure><div class="st-tag"><p>${tr('Marlene hat dafür geübt: <b>11 Jahre</b>', 'Marlene practised for: <b>11 years</b>')}</p><p>${tr('Kai hat dafür gebraucht: <b class="st-n">0,0 s</b>', 'Kai needed: <b class="st-n">0.0 s</b>')}</p></div>${cut('up-stil', 'st-brush')}</div>`)
  const fig = $('figure', e)
  const brush = $('.st-brush', e)
  await wait(1500)
  void sfx('stretch', 0.6)
  const r = fig.getBoundingClientRect()
  await during(1300, (p) => {
    // Four strokes from top to bottom, there and back again.
    const y = p * r.height
    const swing = 0.5 - 0.5 * Math.cos(p * Math.PI * 8)
    fig.style.setProperty('--p', p * 100 + '%')
    brush.style.transform = `translate(${r.left + swing * r.width}px, ${r.top + y}px) translate(-50%, -8%) rotate(${(swing - 0.5) * 24}deg)`
    $('.st-n', e).textContent = (p * 0.4).toLocaleString(tr('de', 'en'), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s'
  })
  await wait(500)
  brush.style.transform = `translate(${r.right - r.width * 0.2}px, ${r.bottom - 20}px) translate(-50%, -8%)`
  e.classList.add('signed')
  thud()
  void wait(700).then(() => (brush.style.transform = `translate(${innerWidth + 200}px, ${innerHeight * 0.6}px)`))
  await caption('pw-stil', tr('Ganz im Stil von Marlene. Nur ohne Marlene.', 'Exactly in the style of Marlene. Only without Marlene.'))
  await out(e)
}

/** The bucket tips over. For a moment everything on the page is a cartoon and looks back. */
async function gelb() {
  const c = add<HTMLCanvasElement>('<canvas class="st-paint"></canvas>')
  const [w, h] = [(c.width = innerWidth), (c.height = innerHeight)]
  const g = c.getContext('2d')!
  const bucket = add(cut('up-gelb', 'st-bucket'))
  await go(bucket, [{ transform: 'translate(-50%, -110%) rotate(-30deg)' }, { transform: 'translate(-50%, 0) rotate(8deg)' }], 520, 'cubic-bezier(.2, 1.3, .4, 1)')
  void sfx('splat')
  const n = phone() ? 9 : 22
  const drips = Array.from({ length: n + 1 }, (_, i) => ({ x: (i / n) * w, v: 0.55 + Math.random() * 0.6, d: (Math.abs(i / n - 0.5) * 0.5) }))
  await during(1500, (p) => {
    g.clearRect(0, 0, w, h)
    g.fillStyle = '#f7c81e'
    const y = (d: (typeof drips)[0]) => Math.max(0, p - d.d) * d.v * h * 2.6
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(0, y(drips[0]))
    for (let i = 1; i < drips.length; i++) {
      const [a, b] = [drips[i - 1], drips[i]]
      const m = (a.x + b.x) / 2
      g.bezierCurveTo(m, y(a), m, y(b), b.x, y(b))
    }
    g.lineTo(w, 0)
    g.fill()
  })
  body.classList.add('st-yellow')
  // Everything that has a surface gets a pair of eyes.
  const seats = [...document.querySelectorAll('#knob button, .deal, .slot, .win.front, .grade')].map((x) => x.getBoundingClientRect()).filter((r) => r.width)
  const eyes = seats.map((r) => add(`<i class="st-eyes" style="left:${r.left + r.width / 2}px;top:${r.top + Math.min(r.height * 0.42, 90)}px;--s:${Math.max(30, Math.min(70, r.height * 0.5))}px"><s></s><s></s></i>`))
  void go(bucket, [{ transform: 'translate(-50%, 0) rotate(8deg)' }, { transform: 'translate(-50%, -120%)' }], 500).then(() => bucket.remove())
  await go(c, [{ transform: 'none' }, { transform: 'translateY(101%)' }], 900, 'cubic-bezier(.6, 0, .8, .5)')
  c.remove()
  eyes.forEach((x, i) => void wait(i * 90).then(() => (x.classList.add('on'), plop(i % 7))))
  await wait(eyes.length * 90 + 300)
  await caption('pw-gelb', tr('Jetzt sieht alles aus wie früher im Fernsehen. Es schaut nur zurück.', 'Now it all looks like old cartoons. Except that it looks back.'))
  eyes.forEach((x) => x.classList.remove('on'))
  body.classList.remove('st-yellow')
  await wait(300)
  eyes.forEach((x) => x.remove())
}

/** The camera has legs of its own and films the page as it is. */
async function video() {
  const e = add(`<div class="st-film"><i class="st-rec">REC</i><u class="st-time">00:00:00</u><span class="st-corners"></span>${cut('up-video', 'st-walker')}<div class="st-clap"><b></b><p>${tr('Szene <i>1</i>', 'Scene <i>1</i>')}</p><p>Take <i class="st-take">1</i></p><p>${tr('Star: <i>ein Knopf</i>', 'Star: <i>a button</i>')}</p></div></div>`)
  const cam = $('.st-walker', e)
  const clap = $('.st-clap', e)
  void during(8200, (p) => ($('.st-time', e).textContent = `00:00:0${Math.floor(p * 8)}`))
  // Three legs, so every third step sounds different.
  for (let i = 0; i < 6; i++) void wait(i * 240).then(() => drum(i % 3))
  await go(cam, Array.from({ length: 13 }, (_, i) => ({ transform: `translateX(${(-100 + (i / 12) * 100) * 0.9}vw) rotate(${i % 2 ? 6 : -6}deg) translateY(${i % 2 ? -14 : 0}px)` })), 1500, 'linear')
  clap.classList.add('on')
  await wait(500)
  const take = $('.st-take', e)
  for (const n of [1, 2, 47, 960]) {
    take.textContent = String(n)
    clap.classList.remove('shut')
    await wait(n > 40 ? 260 : 420)
    clap.classList.add('shut')
    crack(1)
    await wait(260)
  }
  clap.classList.remove('on')
  body.classList.add('st-focus')
  ready()
  await caption('pw-video', tr('Und bitte! Danke, das nehmen wir. Alle 960 davon.', 'And action! Thank you, we will use that. All 960.'))
  body.classList.remove('st-focus')
  await go(cam, [{ transform: 'none' }, { transform: 'translateX(60vw) rotate(9deg)' }], 520, 'ease-in')
  await out(e)
}

/** The whole page is shrink-wrapped, with accessories. The scissors are inside as well. */
async function blister() {
  const e = add(`<div class="st-pack"><header><b>${tr('DU', 'YOU')}</b><span>${tr('Die Spielfigur', 'The action figure')}</span></header><div class="st-bubble"><i class="st-parts">${[[tr('Kaffee', 'Coffee'), tr('kalt', 'cold')], ['Laptop', tr('offen', 'open')], [tr('Leere', 'Void'), tr('extra groß', 'extra large')], [tr('Schere', 'Scissors'), tr('zum Öffnen', 'to open this')]].map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('')}</i></div><footer><span>${tr('Für Kinder unter 40 nicht geeignet', 'Not suitable for children under 40')}</span><u></u></footer></div>`)
  boom()
  await go(e, [{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, 'cubic-bezier(.4, 0, .9, .6)')
  void sfx('stretch', 0.7)
  body.classList.add('st-wrapped')
  await wait(1900)
  // Somebody inside wants to get out.
  for (let i = 0; i < 3; i++) {
    crack(i)
    void go(e, [{ transform: 'none' }, { transform: `rotate(${i % 2 ? 1.6 : -1.6}deg) scale(1.012)` }, { transform: 'none' }], 260)
    await wait(430)
  }
  nope()
  $('.st-parts span:last-child', e).classList.add('st-hot')
  await caption('pw-blister', tr('Zum Öffnen brauchst du die Schere. Die Schere ist drin.', 'You need the scissors to open it. The scissors are inside.'))
  body.classList.remove('st-wrapped')
  await go(e, [{ transform: 'none' }, { transform: 'translateY(105vh) rotate(7deg)' }], 480, 'ease-in')
  e.remove()
}

/** It flies past three times, closer every time. The third time it does not fly past. */
async function brumm() {
  const e = add(`<div class="st-sky"><div class="st-plane">${cut('up-brumm')}</div></div>`)
  const p = $('.st-plane', e)
  body.classList.add('st-wind')
  void sfx('whale', 0.25)
  const pass = (dir: number, size: number, y: number, ms: number) =>
    go(p, [{ transform: `translate(${dir * 90}vw, ${y}vh) scale(${dir * size}, ${size}) rotate(-8deg)` }, { transform: `translate(0, ${y - 8}vh) scale(${dir * size}, ${size}) rotate(4deg)` }, { transform: `translate(${dir * -90}vw, ${y + 4}vh) scale(${dir * size}, ${size}) rotate(-6deg)` }], ms, 'linear')
  for (let i = 0; i < 6; i++) void wait(i * 160).then(() => drum(i))
  await pass(1, 0.4, -24, 1100)
  for (let i = 0; i < 6; i++) void wait(i * 130).then(() => drum(i))
  await pass(-1, 0.8, 4, 950)
  await wait(380)
  await go(p, [{ transform: 'translate(0, -20vh) scale(.1)' }, { transform: 'translate(0, 6vh) scale(2.3)' }], 520, 'cubic-bezier(.6, 0, 1, .7)')
  boom()
  body.classList.remove('st-wind')
  bump(stage, 'st-hit')
  // Flat against the glass. It slides down, then it uses its shoes.
  void go(p, [{ transform: 'translate(0, 6vh) scale(2.3)' }, { transform: 'translate(0, 9vh) scale(2.1, 2.3)' }, { transform: 'translate(0, 14vh) scale(1) rotate(0deg)' }], 1700, 'cubic-bezier(.6, 0, .4, 1)')
  await caption('pw-brumm', tr('Tralla-lello Crocodillo! Es heißt wirklich so.', 'Tralla-lello Crocodillo! That is its real name.'))
  for (let i = 0; i < 5; i++) void wait(i * 180).then(() => drum(i % 2))
  await go(p, Array.from({ length: 7 }, (_, i) => ({ transform: `translate(${(i / 6) * 90}vw, 14vh) rotate(${i % 2 ? 7 : -7}deg)` })), 1000, 'linear')
  await out(e)
}

/** Everything is polished until nothing sticks to the page any more. */
async function glanz() {
  const e = add(`<div class="st-shine">${cut('up-glanz', 'st-apple')}<i class="st-sweep"></i></div>`)
  await go($('.st-apple', e), [{ transform: 'translateY(60vh) scale(.6)' }, { transform: 'none' }], 520, 'cubic-bezier(.2, 1.3, .4, 1)')
  for (let i = 0; i < 3; i++) {
    void sfx('stretch', 0.35)
    ready()
    bump($('.st-sweep', e), 'on')
    await wait(560)
  }
  const sign = add(`<div class="st-wet"><b>${tr('Achtung', 'Caution')}</b><p>${tr('Frisch poliert', 'Freshly polished')}</p></div>`)
  thud()
  await wait(700)
  // Nothing has a grip any more. The shop goes first, it is the heaviest.
  const parts = [...document.querySelectorAll<HTMLElement>('#shop, #wins, #stage, #knob')]
  const slides = parts.map((x, i) => x.animate(calm ? [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }] : [{ transform: 'none' }, { transform: `translateY(14px) rotate(${i % 2 ? 3 : -3}deg)`, offset: 0.18 }, { transform: `translateY(110vh) rotate(${i % 2 ? 16 : -14}deg)`, offset: 0.5 }, { transform: 'translateY(-110vh)', offset: 0.501 }, { transform: 'none' }], { duration: 2600 / speed, delay: (i * 190) / speed, easing: 'cubic-bezier(.4, 0, .3, 1)' }))
  await caption('pw-glanz', tr('Makellos. Es hält nur nichts mehr.', 'Flawless. It just does not stick any more.'))
  await Promise.all(slides.map((s) => s.finished.catch(() => {})))
  boom()
  sign.remove()
  await out(e)
}

/** The page is a game now. The red button is the boss, and it has a bug. */
async function spiel() {
  const e = add(`<div class="st-game"><div class="st-boss"><p>${tr('Endgegner: der rote Knopf', 'Final boss: the red button')}</p><i><u></u></i></div><p class="st-p1">${tr('Spieler 1: du', 'Player 1: you')}<b>♥♥♥</b></p>${cut('up-spiel', 'st-pad')}<i class="st-floor"></i><b class="st-foe">${tr('Generieren', 'Generate')}</b></div>`)
  const pad = $('.st-pad', e)
  // By now the page behind may already be the games studio, so the boss brings his own body.
  const knob = $('.st-foe', e)
  const life = $('.st-boss u', e)
  await go(pad, [{ transform: 'translateY(60vh)' }, { transform: 'none' }], 460, 'cubic-bezier(.2, 1.3, .4, 1)')
  await wait(500)
  for (const [i, left] of [78, 51, 26, 8].entries()) {
    const r = knob.getBoundingClientRect()
    void go(pad, [{ transform: 'none' }, { transform: `translateY(-16px) rotate(${i % 2 ? 5 : -5}deg)` }, { transform: 'none' }], 200)
    done(i)
    const hit = add(`<b class="st-dmg" style="left:${r.left + r.width * (0.25 + i * 0.17)}px;top:${r.top}px">−${[220, 270, 250, 180][i]}</b>`)
    void wait(700).then(() => hit.remove())
    bump(knob, 'hit')
    crack(i)
    life.style.width = left + '%'
    await wait(420)
  }
  await wait(300)
  // It does not lose. It falls through the floor.
  void sfx('glitch', 0.6)
  await knob.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none' }, { transform: 'translateY(8px) rotate(3deg)', offset: 0.3 }, { transform: 'translateY(60vh) rotate(40deg)' }], { duration: 650 / speed, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' }).finished.catch(() => {})
  $('.st-boss p', e).textContent = tr('Endgegner: durch den Boden gefallen', 'Final boss: fell through the floor')
  thud()
  await caption('pw-spiel', tr('Du hast gewonnen. Das ist ein Fehler, aber er bleibt drin.', 'You win. That is a bug, but it stays in.'))
  knob.getAnimations().forEach((a) => a.cancel())
  await knob.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(-90vh)' }, { transform: 'none' }], { duration: 420 / speed, easing: 'cubic-bezier(.5, 0, .9, .6)' }).finished.catch(() => {})
  boom()
  bump(knob, 'hit')
  await out(e)
}

/** Nine pictures go up. A light looks for the good one. */
async function wand() {
  const list = ['1-6', 'glanz-ei', 'gelb-stau', 'k-5', 'blister-chef', '4-1', 'nudel-bart', 'brumm-hai', 'kram-pool']
  const e = add(`<div class="st-room st-wall"><div class="st-nine">${list.map((s, i) => `<figure style="--r:${[-3, 2, 4, 1, -2, 3, 2, -4, 1][i]}deg"><img alt="" src="/pic/${s}.webp"></figure>`).join('')}</div><i class="st-spot"></i></div>`)
  await wait(250)
  const all = [...e.querySelectorAll<HTMLElement>('figure')]
  for (const [i, f] of all.entries()) {
    f.classList.add('on')
    void go(f, [{ transform: 'scale(2.4) rotate(20deg)', opacity: 0 }, { transform: 'rotate(var(--r))', opacity: 1 }], 200, 'cubic-bezier(.4, 0, .9, .6)').then(() => thud())
    await wait(190)
  }
  await wait(300)
  const spot = $('.st-spot', e)
  const look = (x: number, y: number) => ((spot.style.setProperty('--x', x + 'px')), spot.style.setProperty('--y', y + 'px'))
  e.classList.add('dim')
  const told = caption('pw-wand', tr('Eins davon ist gut. Warte. Nein, das ist der Rahmen.', 'One of them is good. Wait. No, that is the frame.'))
  for (const [k, i] of [0, 5, 7, 2, 3, 8, 4].entries()) {
    const r = all[i].getBoundingClientRect()
    look(r.left + r.width / 2, r.top + r.height / 2)
    tap()
    await wait(260 + k * 45)
  }
  const [a, b] = [all[4].getBoundingClientRect(), all[5].getBoundingClientRect()]
  look((a.right + b.left) / 2, a.top + a.height / 2)
  nope()
  await told
  await out(e)
}

/** The pictures leave the machine for good. What stays gets an opening night. */
async function leer() {
  hush(true)
  const slots = [...document.querySelectorAll<HTMLElement>('#stage .slot')]
  for (const [i, s] of slots.entries()) {
    void s.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none' }, { transform: `rotate(${i % 2 ? 9 : -9}deg)`, offset: 0.3 }, { transform: `translateY(110vh) rotate(${i % 2 ? 40 : -40}deg)` }], { duration: 620 / speed, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' })
    if (i % 2 === 0) thud()
    await wait(70)
  }
  await wait(500)
  const who = phone() ? [4, 13, 18, 8] : [4, 13, 18, 8, 16, 25, 9]
  const e = add(`<div class="st-room st-museum"><div class="st-frame">${cut('up-leer')}</div><p class="st-plate"><b>${tr('Ohne Bild', 'Untitled, without a picture')}</b>${tr('Kai, 2031. Nichts auf Nichts.', 'Kai, 2031. Nothing on nothing.')}</p><div class="st-crowd">${who.map((k, i) => `<img alt="" src="/folk/${k}.webp" style="--i:${i}">`).join('')}</div></div>`)
  await go($('.st-frame', e), [{ transform: 'translateY(-90vh)' }, { transform: 'translateY(12px)' }, { transform: 'none' }], 900, 'cubic-bezier(.3, 0, .4, 1)')
  thud()
  e.classList.add('came')
  await wait(1500)
  void sfx('crowd', 0.5)
  for (let i = 0; i < 4; i++) {
    bump(e, 'flash')
    tap()
    await wait(300)
  }
  await caption('pw-leer', tr('Mein bestes Werk. Es stört niemanden mehr.', 'My finest work. It no longer bothers anybody.'))
  slots.forEach((s) => s.getAnimations().forEach((a) => a.cancel()))
  await out(e)
  hush(false)
}
export const stagings: Record<string, () => Promise<void>> = { chat, text, keller, stil, gelb, video, blister, brumm, glanz, spiel, wand, leer }
/** Whatever a staging has done to the page itself, for the case that it broke off. */
export const strike = () => body.classList.remove('st-yellow', 'st-focus', 'st-wrapped', 'st-wind')
for (const s of ['up-text', 'eye', 'pug']) void load(`/cut/${s}.webp`)
