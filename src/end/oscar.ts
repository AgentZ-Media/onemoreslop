// The award. Kai against Kai against Kai, a hall that claps only as long as the player holds up a sign,
// and a speech that thanks everybody he took it from. One name is at the very end.
import './oscar.css'
import { boom, close, drum, hush, mark, music, nope, open, sfx, thud } from '../audio'
import { ever, everybody, html, phone, run, wait } from '../kit'
import { tr } from '../lang'
import { anim, calm, click, count, during, frames, hold, stage } from '../stage'
import { photo, talk, type Shot } from './photo'

const hall: Shot = { src: '/scene/end-oscar-2.webp', ground: [0.05, 0.75], depth: [[0.23, 0.5, 0.09, 0.3, 0.9], [0.47, 0.5, 0.09, 0.3, 0.9], [0.7, 0.5, 0.09, 0.3, 0.9], [0.92, 0.5, 0.09, 0.3, 0.9], [0.03, 0.5, 0.07, 0.3, 0.9]] }
const desk: Shot = { src: '/scene/end-oscar-1.webp', ground: [0.1, 0.3], depth: [[0.4, 0.4, 0.17, 0.5, 0.8], [0.45, 0.8, 0.3, 0.3, 0.8], [0.76, 0.3, 0.1, 0.3, 0.95]] }
const after: Shot = { src: '/scene/end-oscar-3.webp', ground: [0, 0.9], depth: [[0.27, 0.45, 0.09, 0.4, 0.62], [0.07, 0.6, 0.08, 0.25, 0.7], [0.92, 0.4, 0.05, 0.5, 0.8]] }
/** Where the five in the front row have their faces. */
const front = [0.23, 0.48, 0.7, 0.92, 0.04]

const host = { name: tr('Kai, Moderation', 'Kai, your host') }
const winner = { name: tr('Kai, Gewinner', 'Kai, winner') }
const categories = [
  { name: tr('Beste Hände', 'Best Hands'), won: tr('Kai. Für alle 11.', 'Kai. For all 11 of them.') },
  { name: tr('Bester fremdsprachiger Film', 'Best Foreign Language Film'), won: tr('„Glüxxwunscj“.', '“Hapqy Birfday”.') },
  { name: tr('Bestes Lebenswerk', 'Lifetime Achievement'), won: '' },
]

// ---------------------------------------------------------------- everybody
const given = 'Aada Aaliyah Aaron Abebe Abel Ada Adil Aiko Aino Akua Alba Aleksy Alma Amir Ana Anouk Arjun Asa Aylin Ayo'.split(' ')
const names = 'Aalbers Aalto Aaltonen Aamodt Aaron Aarts Abad Abadi Abara Abbas Abbott Abdi Abe Abebe Abel Abend Abiola Abraham Abreu Achterberg'.split(' ')
const lastGiven = 'Zahra Zara Zbigniew Zeynep Zita Zoltan Zora Zuri'.split(' ')
const lastNames = 'Zufall Zumwinkel Zuniga Zverev Zwaan Zweig Zwick Zygmunt Zylka Zywicki'.split(' ')
/** In the order of a phone book. There are only 400 of them, but nobody has ever stayed that long. */
const person = (i: number) => `${names[Math.floor(i / given.length) % names.length]}, ${given[i % given.length]}`
const late = (i: number) => `${lastNames[Math.floor(i / lastGiven.length) % lastNames.length]}, ${lastGiven[i % lastGiven.length]}`

export async function play(root: HTMLElement) {
  const s = stage(root, 'os')
  const view = s.view
  let p = await photo(view, [hall], { light: 0, zoom: 1.12, y: 0.42, x: 0.5, warm: 0.2 })
  if (!root.isConnected) return

  // ---------------------------------------------------------------- the sign
  const sign = html(`<i class="os-sign"><img alt="" src="/cut/sign.webp" draggable="false"><b>${tr('Applaus', 'Applause')}</b></i>`)
  view.append(sign)
  void music('/sfx/crowd.mp3', 0.75)
  hush(true)
  let loud = 0
  let up = false
  let held = 0
  /** Somebody may want to know at once. */
  let onUp: (() => void) | undefined
  const h = hold(s.el, (d) => {
    up = d
    sign.classList.toggle('os-up', d)
    hush(!d)
    if (d) (held++, onUp?.())
  })
  void frames((dt) => {
    if (!root.isConnected) return h.end(), true
    // They start quickly and stop at once.
    loud = up ? Math.min(1, loud + dt * 5) : 0
    p.now.clap = loud
  })
  /** The show goes on when they have clapped long enough and the sign is down again. */
  async function applause(least: number) {
    let t = 0
    let asked = 0
    s.cue(phone() ? tr('Schild hochhalten: Finger drauf.', 'Hold up the sign: keep your finger down.') : tr('Schild hochhalten: Maus oder Leertaste gedrückt halten.', 'Hold up the sign: keep the mouse or the space bar pressed.'))
    await frames((dt) => {
      if (!root.isConnected) return true
      if (up) t += dt * 1000
      else if ((asked += dt) > 4 && t < least) (asked = 0), nope(), void anim(sign, [{ translate: '0 0' }, { translate: '0 -40px' }, { translate: '0 0' }], 500)
      if (t > least) s.cue(up ? tr('Runter.', 'Down.') : '')
      return t > least && !up
    })
    s.cue()
  }

  // ---------------------------------------------------------------- the gala
  void p.to({ light: 0.95, zoom: 1.04 }, 3200)
  await wait(1200)
  await s.say(host, tr('Guten Abend. Ich bin Kai. Willkommen zum Goldenen Finger.', 'Good evening. I am Kai. Welcome to the Golden Finger.'), 'b-os-abend', 0)
  await anim(sign, [{ translate: '0 60%' }, { translate: '0 0' }], 500)
  await applause(900)
  // Not a single one goes on by mistake.
  await wait(1300)

  const lamp = p.lamp({ x: 0.5, y: 0.45, r: 0.16, on: 0 })
  void p.to({ light: 0.32, zoom: phone() ? 1.15 : 1.35, x: 0.48, y: 0.44 }, 1200)
  await s.say(host, tr('Beste Hauptrolle. Nominiert sind:', 'Best Actor. The nominees are:'), 'b-os-rolle', 0)
  for (const [i, x] of front.slice(0, 4).entries()) {
    lamp.x = x
    lamp.on = 1.25
    drum(i)
    if (phone()) void p.to({ x }, 260)
    s.cue(i < 3 ? 'Kai.' : tr('Und Kai.', 'And Kai.'))
    await wait(i < 3 ? 620 : 1000)
  }
  void lamp.to(0, 200)
  s.cue()
  void p.to({ x: 0.48 }, 500)
  await wait(900)
  open()
  await s.say(host, tr('Das ist ja eine Überraschung.', 'Well, this is a surprise.'), 'b-os-wow', 0)
  void p.to({ light: 0.95, zoom: 1.04 }, 400)
  await applause(700)

  for (const [i, c] of categories.entries()) {
    const life = Math.max(1, Math.round(run.seconds / 60))
    lamp.x = front[(i + 1) % 4]
    lamp.on = 1.1
    void p.to({ light: 0.4, x: phone() ? lamp.x : 0.5 }, 350)
    s.cue(c.name)
    mark(i)
    await wait(1500)
    s.cue(c.won || tr(life === 1 ? 'Kai. 1 Minute alt.' : `Kai. ${count(life)} Minuten alt.`, life === 1 ? 'Kai. 1 minute old.' : `Kai. ${count(life)} minutes old.`))
    thud()
    lamp.on = 0
    void p.to({ light: 0.95 }, 250)
    await wait(1500)
    await applause(450)
  }

  // ---------------------------------------------------------------- the speech
  await s.dark(500)
  p.stop()
  const wide = !phone()
  p = await photo(view, [desk], { light: 0.35, zoom: wide ? 1.25 : 1.12, x: wide ? 0.5 : 0.46, y: wide ? 0.4 : 0.48, focus: 0.8 })
  if (!root.isConnected) return
  view.append(sign)
  const mouth = p.warp({ x: 0.4, y: 0.425, w: 0.075, h: 0.075 })
  const tears = [p.warp({ x: 0.318, y: 0.44, w: 0.022, h: 0.11 }), p.warp({ x: 0.478, y: 0.41, w: 0.022, h: 0.1 })]
  const spot = p.lamp({ x: 0.42, y: 0.35, r: 0.34, on: 0.75 })
  /** Kai speaks, and his lips move for as long as it takes. */
  const kai = async (text: string, id: string, rest: number) => {
    const done = talk(root, mouth, text.length * 0.06)
    await s.say(winner, text, id, rest)
    done()
  }
  void frames(() => {
    if (!root.isConnected) return true
    const t = performance.now() / 1000
    if (!calm) tears.forEach((w, i) => (w.dy = Math.sin(t * 1.7 + i * 2) * 0.004))
    p.now.clap = 0
  })
  await s.light(500)
  const high = wide ? 0.38 : 0.5
  void p.to({ zoom: wide ? 1.42 : 1.25, x: wide ? 0.55 : 0.42, y: high }, 9000)
  await applause(500)
  await kai(tr('Danke. Ich habe das ganz allein geschafft.', 'Thank you. I did this all by myself.'), 'b-os-danke', 900)
  await kai(tr('Bis auf 8 Milliarden Leute.', 'Except for 8 billion people.'), 'b-os-leute', 300)

  const everyone = Math.floor(everybody())
  const list = html(`<aside class="os-list"><header><b>${tr('Danke an', 'Thanks to')}</b><span></span></header><div class="os-names" aria-hidden="true"><ol></ol></div><footer></footer></aside>`)
  const [ol, no, left] = ['ol', 'header span', 'footer'].map((q) => list.querySelector<HTMLElement>(q)!)
  view.append(list)
  sfx('papier', 0.6)
  await anim(list, [{ transform: 'translateY(105%) rotate(2deg)' }, { transform: 'rotate(1deg)' }], 700)
  const silent = talk(root, mouth, Infinity)
  let i = 0
  let pace = 4
  let cutShort = false
  let row = 0
  let offset = 0
  const tall = 30
  const write = (text: string) => {
    ol.append(html(`<li>${text}</li>`))
    if (ol.childElementCount <= 24) return
    ol.firstElementChild!.remove()
    row -= tall
    offset -= tall
  }
  const book = () => {
    no.textContent = tr(`${count(i)} von ${count(everyone)}`, `${count(i)} of ${count(everyone)}`)
    const years = (everyone - i) / pace / 31_557_600
    left.textContent = years < 1 ? tr('Gleich.', 'Nearly there.') : tr(`Noch ${count(years)} Jahre`, `${count(years)} years to go`)
  }
  const roll = frames((dt) => {
    if (!root.isConnected || i >= everyone) return true
    offset += dt * pace * tall
    while (offset > row && !cutShort) (write(person(i++)), (row += tall), book())
    ol.style.transform = `translateY(${-Math.max(0, offset - (ol.parentElement!.clientHeight - tall))}px)`
    return cutShort
  })
  // Whoever claps gets the whole thing again.
  let bows = 0
  onUp = () => {
    if (cutShort || !i) return
    bows++
    i = 0
    row = offset = 0
    ol.replaceChildren()
    s.quiet()
    void p.to({ y: high + 0.06 }, 260).then(() => p.to({ y: high }, 500))
    void kai(bows > 1 ? tr('Danke. Noch mal von vorn.', 'Thank you. From the top.') : tr('Danke. Ich fange noch mal an.', 'Thank you. Let me start over.'), '', 600)
  }
  await wait(5200)
  const stop = html(`<button class="bu-main os-stop">${tr('Musik ab', 'Play him off')}</button>`)
  stop.onpointerdown = (e) => e.stopPropagation()
  stop.onkeydown = (e) => e.stopPropagation()
  s.keys.append(stop)
  // He would not stop on his own. After a while the band does not ask any more.
  await Promise.race([click(stop), wait(38_000)])
  if (!root.isConnected) return
  onUp = undefined
  cutShort = true
  await roll
  stop.remove()
  s.quiet()
  h.end()
  up = false
  void music('/music/herz.mp3', 0.2)
  hush(false)
  void anim(sign, [{ translate: '0 0' }, { translate: '0 130%' }], 400, 'ease-in')
  // Then all of them, as quickly as he can.
  const from = i
  let k = 0
  await during(3600, (q) => {
    i = Math.floor(from + (everyone - 1 - from) * q ** 3)
    pace = 1e9
    no.textContent = tr(`${count(i)} von ${count(everyone)}`, `${count(i)} of ${count(everyone)}`)
    left.textContent = tr('Gleich.', 'Nearly there.')
    ol.replaceChildren(...Array.from({ length: 12 }, (_, j) => html(`<li>${q < 0.72 ? person(Math.floor(k * 7 + j * 3 + q * 380)) : late(k + j)}</li>`)))
    ol.style.transform = `translateY(${-((k++ * 11) % tall)}px)`
  })
  if (!root.isConnected) return
  void music('')
  silent()
  ol.style.transform = 'none'
  ol.replaceChildren()
  await wait(1500)
  no.textContent = tr(`${count(everyone)} von ${count(everyone)}`, `${count(everyone)} of ${count(everyone)}`)
  left.textContent = ''
  ol.append(html(`<li class="os-last"><b>Marlene</b><span>${tr('Für die Vorlage.', 'For the original.')}</span></li>`))
  mark(0)
  void p.to({ zoom: wide ? 1.55 : 1.35, light: 0.25 }, 3000)
  await kai(tr('Und Marlene. Für die Vorlage.', 'And Marlene. For the original.'), 'b-os-marlene', 0)
  await wait(1500)
  await anim(list, [{ transform: 'rotate(1deg)' }, { transform: 'translateY(105%) rotate(-3deg)' }], 600, 'ease-in')

  // ---------------------------------------------------------------- lights out
  boom()
  void spot.to(0, 60)
  await p.to({ light: 0.16 }, 60)
  await wait(700)
  boom()
  await s.dark(40)
  sign.remove()
  list.remove()
  p.stop()
  p = await photo(view, [after], { light: 0.8, zoom: phone() ? 1.02 : 1.06, x: phone() ? 0.34 : 0.45, y: 0.62, focus: 0.6 })
  if (!root.isConnected) return
  await wait(1100)
  void s.light(900)

  // She sweeps. There is a lot of it.
  const broom = p.warp({ x: 0.4, y: 0.76, w: 0.15, h: 0.36 })
  const arms = p.warp({ x: 0.29, y: 0.36, w: 0.13, h: 0.26 })
  const glitter = confetti(view, root)
  void p.to({ zoom: phone() ? 1.1 : 1.16, x: phone() ? 0.36 : 0.42 }, 7600, 'none')
  for (let n = 0; n < 4; n++) {
    sfx('besen', 0.7)
    void arms.to({ dx: 0.006 }, 500)
    glitter.push(() => p.spot(0.46, 0.84))
    await broom.to({ dx: 0.014 }, 520)
    void arms.to({ dx: -0.002 }, 800)
    await broom.to({ dx: -0.004 }, 900)
    if (!root.isConnected) return
  }
  // The broom stops first.
  await wait(500)
  await p.to({ y: 0.3, zoom: phone() ? 1.25 : 1.35, x: phone() ? 0.33 : 0.36 }, 2200)
  await wait(1100)
  // Without a drawing of the player's own it is a child's. Its German headline stays outside the sheet.
  const own = ever.drawings.filter(Boolean).at(-1)
  const drawing = html(`<i class="os-pic${own ? '' : ' os-child'}"><i><img alt="${tr('Eine Zeichnung', 'A drawing')}" src="${own ?? '/img/kind.svg'}"></i></i>`)
  const wrap = html('<i class="os-door"></i>')
  wrap.append(drawing)
  view.append(wrap)
  p.pin(wrap, 0.8885, 0.105, 0.0345, 0.8)
  // Slowly, along her eyes, to where nobody has looked all evening.
  await p.to({ x: 0.905, y: 0.15, zoom: phone() ? 3.1 : 4.6 }, 5600)
  await wait(1300)
  close()
  await anim(drawing, [{ transform: 'rotate(-7deg)' }, { transform: 'none' }], 700)
  await wait(900)
  await s.say({ name: tr('Reinigung', 'Cleaner') }, tr('Das ist schön.', 'This is beautiful.'), 'b-os-schoen', 1800)
  thud()
  await s.dark(40)
  await wait(1100)
  glitter.end()
  p.stop()
}

/** What the broom pushes along. It follows the picture, because it starts where the broom is. */
function confetti(view: HTMLElement, root: HTMLElement) {
  const c = html<HTMLCanvasElement>('<canvas class="os-glitter"></canvas>')
  view.append(c)
  const g = c.getContext('2d')!
  type Bit = { x: number; y: number; a: number; b: number; r: number; s: number; t: number; c: string }
  let bits: Bit[] = []
  let over = false
  void frames((dt) => {
    if (over || !root.isConnected) return c.remove(), true
    if (c.width !== c.clientWidth) (c.width = c.clientWidth), (c.height = c.clientHeight)
    if (!bits.length) return
    g.clearRect(0, 0, c.width, c.height)
    bits = bits.filter((b) => (b.t -= dt) > 0)
    for (const b of bits) {
      b.b += 700 * dt
      b.x += b.a * dt
      b.y += b.b * dt
      b.a *= 1 - 2 * dt
      b.r += dt * 9
      g.save()
      g.globalAlpha = Math.min(1, b.t * 3)
      g.translate(b.x, b.y)
      g.rotate(b.r * 0.3)
      g.scale(1, Math.cos(b.r))
      g.fillStyle = b.c
      g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66)
      g.restore()
    }
  })
  return {
    push(where: () => [number, number]) {
      if (calm) return
      const [x, y] = where()
      const k = c.clientHeight / 700
      for (let i = 0; i < 46; i++) bits.push({ x: x + (Math.random() - 0.3) * 130 * k, y: y + (Math.random() - 0.5) * 34 * k, a: (60 + Math.random() * 240) * k, b: -(40 + Math.random() * 190) * k, r: Math.random() * 6, s: (5 + Math.random() * 7) * k, t: 0.35 + Math.random() * 0.45, c: ['#f4c95a', '#d79a2c', '#fff0b8', '#a8701b'][i % 4] })
    },
    end: () => (over = true),
  }
}
