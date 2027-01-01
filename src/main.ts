import '@fontsource/bagel-fat-one/latin-400.css'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '@fontsource/grand-hotel/latin-400.css'
import './style.css'
import './clones.css'
import './brand.css'
import './brand'
import './marks'
import './stats'
import { ask, done as answered, held, infoFor, isQuestion, open as chatWindow, own as replyTo, seconds as writes, snippet, stream, worth, type Ask } from './answers'
import { buy, done, music, nope, press, ready, release, speak, tap, thud, toggle, toss, unlock } from './audio'
import { flinch, live } from './body'
import { shake, step as chat } from './chats'
import { exits, first, voice, type Line, type Pic } from './data'
import { ahead, back, bring, lost, nextPic, ready as arrived, spare, starPic, type Era } from './deck'
import * as eco from './eco'
import { offers, type Offer } from './goods'
import { asleep, go as walk, live as pass, start as open_ } from './hub'
import { known, next as offered, price, shop as market } from './shop'
import { intro, people } from './crowd'
import { bought, direct, viral } from './events'
import { publish, rotate } from './feed'
import { infoOf } from './facts'
import type { Packed } from './pile'
import { training } from './improve'
import { assistant } from './kai'
import { premiere } from './look'
import { $, bump, dev, emit, ever, everybody, first as once, fmt, game, gift, has, html, icon, load, next, on, own, phone, rnd, endAt, rule, run, S, saved, speed, startAt, tight, touch, wait } from './kit'
import { lang, tr } from './lang'
import { skills } from './skills'
import { fetched, small } from './small'
import { hangNoodles, install, noodles, perform, pile, saidEarly } from './shows'

// One page, one button. Press, get a picture, get likes, buy something that makes it worse.
document.documentElement.style.setProperty('--burst', `polygon(${Array.from({ length: 36 }, (_, i) => {
  const r = i % 2 ? 41 : 50
  const a = (i / 36) * Math.PI * 2
  return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`
}).join()})`)
if (dev('l')) game.likes = game.total = dev('l')
const seconds = () => (has('bots') ? 0.42 : has('auto') ? 1.1 : has('schnell') ? 1.6 : 3.2) / Math.min(3, S().pace)

// ---------------------------------------------------------------- what comes next
/** `line` is what the voice says, `kid` a drawing of the player that has been improved. */
type Job = { pics: Pic[]; ask?: Ask; star?: boolean; kid?: boolean; line?: string }
let rounds = 0
let lastStar = 0
let stars = 0
/** The newest era gets its premiere right away, afterwards one follows now and then. */
let due: Era | undefined
/** The first question comes right after the chatbot has been bought. */
let asked = false
const stem = (p: Pic) => p.src.replace(/^.*\/|\.\w+$/g, '')
function plan(): Job {
  rounds++
  if (rounds === 1) return { pics: [first], star: true }
  const t = performance.now()
  if (!has('bots') && has('finger1') && !game.busy && (due || t - lastStar > 38_000 / speed)) {
    const p = starPic(due)
    if (p) {
      due = undefined
      lastStar = t
      return { pics: [p], star: true }
    }
  }
  const kid = game.busy ? undefined : training()
  if (kid) return { pics: [kid.pic], kid: true, star: kid.first && !has('bots'), line: 'bild-deins' }
  if (has('chat') && !has('bots') && (rounds % (has('auto') ? 14 : 9) === 0 || asked)) return ((asked = false), { pics: [], ask: ask() })
  return { pics: Array.from({ length: game.slots() }, nextPic) }
}

// ---------------------------------------------------------------- the machine
const stage = $('#stage')
const replyBox = $('#reply')
const reply = $('#reply p')
const mouth = $('.mouth')
const field = $('#field')
const input = $<HTMLTextAreaElement>('#field textarea')
const knob = $('#knob')
const button = $('#knob button')
const label = $('#knob span')
const fill = $('#knob button > i')
const hint = $('#hint')
pile.land = () => {
  if (Math.random() < (has('bots') ? 0.12 : 0.8)) thud()
}
noodles.torn = (x, y) => {
  void import('./audio').then((a) => a.sfx('splat'))
  game.earn(game.perPic(), new DOMRect(x - 20, y - 20, 40, 40))
  void wait(2500).then(() => hangNoodles(1))
}

let job = plan()
/** The planned round waits while the player asks something. */
let later: Job | undefined
let ownText = false
let working = false
let p = 0
type Slot = { el: HTMLElement; ask?: Ask; wish?: string; pic?: Pic; img?: HTMLImageElement; g?: CanvasRenderingContext2D; tiny?: CanvasRenderingContext2D; small?: HTMLCanvasElement }
let open: Slot[] = []

/** Every wish fits, however long: first the letters get smaller, then there are more lines. */
function fit() {
  const box = field.clientHeight
  if (!box) return
  const style = input.style
  let tall = 0
  for (const [cls, lines] of [['', 1], ['two', 2], ['more', 9]] as const) {
    field.classList.remove('two', 'more')
    if (cls) field.classList.add(cls)
    style.paddingBlock = style.height = '0'
    tall = input.scrollHeight
    if (tall < parseFloat(getComputedStyle(input).lineHeight) * (lines + 0.5)) break
  }
  const h = Math.max(box, tall + 14)
  style.height = h + 'px'
  style.paddingBlock = (h - tall) / 2 + 'px'
}
/** The field is never empty. */
function fillIn(text: string) {
  input.value = input.placeholder = text
  fit()
}
const wanted = () => job.ask?.q ?? job.pics[0].wish
let typing = 0
/** The next wish types itself into the field. The player may overwrite it. */
async function wish(text: string) {
  if (has('zwei')) return // The mouth has eaten the field.
  const mine = ++typing
  ownText = false
  fillIn(text)
  input.value = ''
  const ms = has('schnell') ? 12 : 34
  for (const c of text) {
    if (mine !== typing) return
    input.value += c
    await wait(ms)
  }
}
input.oninput = () => {
  input.value = input.value.replace(/\n/g, ' ')
  fit()
  typing++
  ownText = true
}
input.onkeydown = (e) => {
  if (e.key !== 'Enter') return
  e.preventDefault()
  if (!e.repeat) go()
}

let quiet = 0
let writing = 0
/** The mouth says it, letter by letter. Spoken lines stay for a moment. */
async function tell(text: string, hold = 0) {
  if (!hold && performance.now() < quiet) return
  quiet = hold ? performance.now() + hold / speed : 0
  const mine = ++writing
  reply.textContent = ''
  replyBox.classList.add('on')
  const words = text.split(/(?<=\s)/)
  for (const [i, w] of words.entries()) {
    if (mine !== writing) return
    reply.append(w)
    mouth.dataset.m = String([1, 2, 1, 0][i % 4])
    await wait(hold ? 95 : 48)
  }
  const rest = hold ? 700 : 0
  for (let t = 0; t < rest; t += 110) {
    if (mine !== writing) return
    mouth.dataset.m = String(rnd(3))
    await wait(110)
  }
  mouth.dataset.m = '3'
  await wait(900)
  if (mine !== writing) return
  mouth.dataset.m = '0'
  // Old remarks do not stay under new pictures.
  await wait(2600 + text.length * 18)
  if (mine === writing) reply.textContent = ''
}
function say(line: Line) {
  void speak(line, !has('nudel'))
  void tell(voice[line], 1500 + voice[line].length * 48)
}
game.say = say
game.tell = (t, h) => void tell(t, h)

function begin() {
  if (working || game.paused) return
  working = true
  p = 0
  typing++
  const text = ownText && !has('zwei') ? input.value.trim() : ''
  if (text && has('chat') && isQuestion(text)) {
    later = job
    job = { pics: [], ask: replyTo(text) }
  }
  job.pics = job.pics.map((x) => (lost(x.src) ? nextPic() : x))
  fillIn(text || wanted())
  document.body.classList.add('started')
  // The last pictures join the pile.
  if (open.length) toss()
  for (const s of open) {
    if (s.pic && !s.img!.naturalWidth) continue
    if (s.pic) pile.drop(s.img!, s.el.getBoundingClientRect(), { info: infoOf(s.pic.src) })
    else pile.drop(snippet(s.ask!), s.el.getBoundingClientRect(), { raw: true, info: infoFor(s.ask!) })
  }
  stage.replaceChildren()
  stage.className = 'n' + (job.ask ? 'q' : job.pics.length) + (job.star ? ' star1' : '')
  document.body.classList.toggle('asking', !!job.ask)
  if (job.ask) {
    const el = chatWindow(job.ask)
    stage.append(el)
    open = [{ el, ask: job.ask }]
  } else {
    open = job.pics.map((x) => {
      const el = html('<div class="slot"><canvas width="112" height="112"></canvas><p class="cap"></p></div>')
      stage.append(el)
      return { el, pic: x, wish: text || x.wish, img: load(x.src), g: ($('canvas', el) as HTMLCanvasElement).getContext('2d', calc)!, tiny: document.createElement('canvas').getContext('2d', calc)! }
    })
  }
  label.textContent = has('bots') ? tr('Läuft.', 'Running.') : game.made ? tr('Schneller!', 'Faster!') : tr('Moment …', 'One moment …')
  knob.classList.add('working')
}

// ---------------------------------------------------------------- the frame before the picture
const plans = tr(['Ich sehe es schon vor mir', 'Fast fertig. Es fehlt nur der Klick.', 'Hat schon mal angefangen', '0 %, aber sehr gute 0 %', 'Wartet auf deinen Finger', 'Träumt vor'], ['I can already see it', 'Almost done. Only the click is missing.', 'Got a head start', '0%, but a very good 0%', 'Waiting for your finger', 'Dreaming ahead'])
const side = 24
type Dream = { g: CanvasRenderingContext2D; img?: HTMLImageElement; dots?: Uint8ClampedArray }
let dreams: Dream[] = []
/** While nothing is being made, the frame already dreams of the next picture. */
function dream() {
  if (working) return
  open = []
  const n = job.ask ? 1 : job.pics.length
  stage.className = 'n' + n
  document.body.classList.remove('asking')
  dreams = Array.from({ length: n }, (_, i) => ({ g: document.createElement('canvas').getContext('2d')!, img: job.pics[i] && load(job.pics[i].src) }))
  stage.replaceChildren(...dreams.map(({ g }) => {
    g.canvas.width = g.canvas.height = side * 14
    const el = html('<div class="slot dream"><p class="cap"></p></div>')
    el.prepend(g.canvas)
    el.lastElementChild!.textContent = next(plans)
    el.onclick = go
    return el
  }))
}
/** A field of dots, swelling and shrinking. In the swell they take on the colours of what is coming. */
function dreaming(now: number) {
  if (!dreams.length || now - lastPaint < 40) return
  if (!dreams[0].g.canvas.isConnected) return void (dreams = [])
  lastPaint = now
  const t = (now * speed) / 1000
  for (const [k, d] of dreams.entries()) {
    if (!d.dots && d.img?.complete && d.img.naturalWidth) {
      const c = document.createElement('canvas')
      c.width = c.height = side
      const q = c.getContext('2d')!
      const cut = Math.min(d.img.naturalWidth, d.img.naturalHeight)
      q.imageSmoothingQuality = 'high'
      q.drawImage(d.img, (d.img.naturalWidth - cut) / 2, (d.img.naturalHeight - cut) / 2, cut, cut, 0, 0, side, side)
      d.dots = q.getImageData(0, 0, side, side).data
    }
    d.g.clearRect(0, 0, side * 14, side * 14)
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const a = x / side
        const b = y / side
        const swell = Math.sin(a * 5 + t * 1.3 + k) + Math.sin(b * 6 - t * 1.05) + Math.sin((a + b) * 4 + Math.sin(t * 0.7) * 3)
        const s = Math.max(0, Math.min(1, swell / 3 + 0.42))
        const i = (y * side + x) * 4
        const mix = d.dots ? s * 0.92 : 0
        // Without a picture there is at least the violet that all of them have.
        const [r0, g0, b0] = d.dots ? [201, 194, 214] : [201 - 60 * s, 194 - 90 * s, 214 + 30 * s]
        const c = (n: number, from: number) => Math.round(from + ((d.dots?.[i + n] ?? from) - from) * mix)
        d.g.fillStyle = `rgb(${c(0, r0)} ${c(1, g0)} ${c(2, b0)})`
        d.g.beginPath()
        d.g.arc(x * 14 + 7, y * 14 + 7, 1.6 + s * s * 5.6, 0, 7)
        d.g.fill()
      }
  }
}

let lastPaint = 0
/** These canvases are read back all the time, so they live where that costs nothing. */
const calc: CanvasRenderingContext2DSettings = { willReadFrequently: true }
const N = 112
/** Noise, rolled once. Every frame starts somewhere else in it. */
const grain = Float32Array.from({ length: N * N * 3 + 9973 }, () => Math.random() - 0.5)
/** The picture at the size of the noise, as soon as there is a small copy of it. Drawings are small enough themselves. */
function little(large: HTMLImageElement) {
  const i = small(large.src) ?? (large.src.startsWith(location.origin + '/') ? undefined : large)
  if (!i) return
  const [w, h] = i instanceof HTMLImageElement ? [i.naturalWidth, i.naturalHeight] : [i.width, i.height]
  const c = document.createElement('canvas')
  c.width = c.height = N
  const g = c.getContext('2d', calc)!
  const cut = Math.min(w, h)
  g.imageSmoothingQuality = 'medium'
  g.drawImage(i, (w - cut) / 2, (h - cut) / 2, cut, cut, 0, 0, N, N)
  return c
}
/** From noise to picture. Progress is the only input, so pressing really speeds it up. */
function paint(now: number) {
  if (now - lastPaint < 45) return
  lastPaint = now
  if (job.ask) return stream(p)
  for (const s of open) {
    const g = s.g!
    const cap = $('.cap', s.el)
    const said = s.wish!.slice(0, Math.ceil(s.wish!.length * p * 2.6))
    if (cap.textContent !== said) cap.textContent = said
    if (s.img!.complete && s.img!.naturalWidth) {
      const w = Math.max(2, Math.round(3 + 95 * p ** 2))
      s.small ??= little(s.img!)
      if (s.small) {
        s.tiny!.canvas.width = s.tiny!.canvas.height = w
        s.tiny!.drawImage(s.small, 0, 0, w, w)
        g.drawImage(s.tiny!.canvas, 0, 0, N, N)
      }
    }
    const d = g.getImageData(0, 0, N, N)
    const px = d.data
    const a = (1 - p) ** 1.2 * 230
    for (let k = 0, j = rnd(9973); k < px.length; k += 4, j += 3) {
      const v = grain[j] * a
      px[k] += v + grain[j + 1] * a * 0.6
      px[k + 1] += v
      px[k + 2] += v + grain[j + 2] * a * 0.6
      px[k + 3] = 255
    }
    g.putImageData(d, 0, 0)
  }
}

/** A file that is still on its way is left out. Something else is always there. */
function inTime(now: Job) {
  for (const [i, s] of open.entries()) {
    if (!s.pic || arrived(s.pic.src)) continue
    const x = spare()
    if (!x) continue
    back([s.pic])
    if (s.wish === s.pic.wish) s.wish = x.wish
    s.img = load((s.pic = now.pics[i] = x).src)
  }
}
let streak = 0
let shownAt = 0
let queued = false
function finish() {
  working = false
  shownAt = performance.now()
  const now = job
  inTime(now)
  const typed = ownText ? input.value.trim() : ''
  knob.classList.remove('working')
  const planName = document.body.dataset.plan
  label.textContent = has('bots') ? tr('Läuft.', 'Running.') : game.made ? tr('Generieren', 'Generate') + (planName ? ' ' + planName : '') : tr('Noch eins', 'One more')
  label.classList.toggle('long', !!planName && planName.length > 4)
  fill.style.width = '0'
  done(++streak % 8)
  release(skin())
  const lucky = golden(now)
  const fifth = rule('kette') && !now.star && ++chain % 5 === 0 ? 2 : 1
  // Faster than 3 times is not possible any more. What is left over counts as likes.
  const each = game.perPic() * (now.ask ? worth(now.ask) * game.slots() : 1) * lucky * heat() * fifth * Math.max(1, S().pace / 3)
  emit('round', open.length)
  for (const [i, s] of open.entries()) {
    if (s.img) {
      const el = s.img.cloneNode() as HTMLImageElement
      el.alt = now.pics[i].wish
      $('canvas', s.el).replaceWith(el)
      $('.cap', s.el).textContent = s.wish!
    } else answered()
    s.el.classList.add('done')
    if (open.length < 4) game.earn(each, s.el.getBoundingClientRect())
  }
  if (open.length > 3) game.earn(each * open.length, stage.getBoundingClientRect())
  if (lucky > 1) shine()
  game.made += open.length
  // A text answer has said enough by itself.
  if (typed && !now.ask) void tell(tr(`„${typed}“, tolle Idee! Ich habe stattdessen Folgendes gemacht: ${now.pics[0].wish}.`, `“${typed}”. What a great idea! I made this instead: ${now.pics[0].wish}.`), 3000)
  // Later the mouth only speaks when it matters. Otherwise nobody would listen.
  else if (now.kid && !now.star) {
    void tell(now.pics[0].reply, 3000)
    shownAt += 3000 / speed // Even the bots wait for this one.
  } else if (!has('schnell') && !now.star && !now.ask) void tell(now.pics[0].reply)
  if (!now.ask) publish(now.pics)
  if (now.star) void big(now.pics[0], now.line)
  milestones()
  job = later ?? plan()
  later = undefined
  job.pics.forEach((x) => void fetched(load(x.src).src))
  const mine = game.made
  void wait(game.made === 1 ? 900 : 260).then(() => {
    if (!working && mine === game.made) void wish(wanted())
  })
}
/** One picture leaves the machine and takes the whole stage. */
async function big(x: Pic, line = x === first ? 'first' : 'bild-' + stem(x)) {
  const s = open[0]
  const wish = s.wish!
  await wait(420)
  const r = s.el.getBoundingClientRect()
  // The next one starts to form while everybody looks at this one.
  if (open[0] === s) dream()
  stars++
  await premiere({ ...x, wish }, line, r, x === first ? 0 : gift(9))
  shownAt = performance.now() - 5000
  if (stars % 4 === 0) viral()
}
// ---------------------------------------------------------------- what the model has learned about pictures
let chain = 0
/** Now and then a round is golden. */
function golden(now: Job) {
  if (!rule('gold') || now.ask) return 1
  return Math.random() < (rule('wimper') ? 0.1 : 0.05) ? (rule('rausch') ? 25 : 10) : 1
}
function shine() {
  ready()
  for (const o of open) o.el.classList.add('golden')
  bump($('.likes'))
}
/** Working without a break: grows with every round, falls when nobody presses. */
let warm = 0
const heat = () => (rule('serie') ? 1 + warm * (rule('m-stur') ? 5 : 2) : 1)
const meter = html('<i class="heat"><u></u></i>')
knob.append(meter)
function cool(dt: number) {
  if (!rule('serie')) return
  const idle = performance.now() - lastInput
  if (idle > 2500 / speed) warm = Math.max(rule('memo') ? 0.35 : 0, warm - dt * 0.12)
  else warm = Math.min(1, warm + dt / 45)
  if (news('warm', warm.toFixed(2))) meter.style.setProperty('--h', wrote.warm)
  meter.classList.toggle('on', warm > 0.02)
}
const prizes: [number, Line, string][] = [[1000, 'tausend', tr('1.000 Likes', '1,000 likes')], [1_000_000, 'million', tr('1M Likes', '1 million likes')]]
/** Round numbers win a golden finger. */
function awards() {
  const next = prizes[0]
  if (!next || game.act > 1 || game.total < next[0] || game.paused || game.busy || working) return
  prizes.shift()
  if (!once(next[1])) return
  void premiere({ src: 'trophy', wish: next[2], reply: voice[next[1]] }, next[1], likesEl.getBoundingClientRect(), 0, true)
}
const skin = () => (has('nudel') ? 'noodle' : has('finger1') ? 'flesh' : 'plain')
/** With the finger hired, the machine starts itself. Called every frame. */
function autopilot(now: number) {
  if (!has('auto') || working || game.paused || game.act > 1 || document.body.classList.contains('ka-nohand')) return
  const rest = stage.classList.contains('nq') ? (held() ? Infinity : 0) : has('bots') ? 160 : 1050
  if (now - shownAt > rest / speed) {
    bump(knob, 'poked')
    noodles.kick(has('bots') ? 2 : 4)
    if (!has('bots')) press(0, skin())
    flinch()
    begin()
  }
}

function go() {
  lastInput = performance.now()
  if (game.onPress) return game.onPress()
  if (game.paused || game.act > 1) return
  noodles.kick(5)
  flinch()
  shake()
  if (!working) {
    press(0, skin())
    // A finished picture can be looked at for a moment, however fast somebody presses.
    const left = (has('bots') || !game.made ? 0 : stage.classList.contains('nq') ? 1000 : 820) / speed - (performance.now() - shownAt)
    if (left <= 0) begin()
    else if (!queued) {
      queued = true
      setTimeout(() => ((queued = false), begin()), left)
    }
    return
  }
  p = Math.min(1, p + (has('auto') ? 0.16 : 0.1) * (rule('druck') ? 2 : 1))
  press(p, skin())
  const r = button.getBoundingClientRect()
  spark(r.left + r.width * (0.2 + Math.random() * 0.6), r.top + 6)
  bump(stage, 'jolt')
}
button.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  unlock()
  go()
  clearInterval(holding)
  if (rule('halten')) holding = window.setInterval(go, 210 / speed)
})
let holding = 0
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, () => clearInterval(holding))
// Keyboard users press Enter or Space; the pointer is already handled above.
button.addEventListener('click', (e) => {
  if (e.detail === 0) go()
})
addEventListener('pointerdown', unlock, true)
addEventListener('keydown', unlock, true)

// ---------------------------------------------------------------- numbers
const likesEl = $('.likes b')
let shown = 0
/** A price sticker lands on the thing that earned it and then flies up to the counter. */
game.earn = (n, r) => {
  game.likes += n
  game.total += n
  const f = html(`<b class="plus">${icon.heart}${fmt(n)}</b>`)
  const x = Math.min(innerWidth - 40, r.right - Math.min(26, r.width * 0.2))
  const y = phone() ? r.top + 24 : r.bottom - Math.min(26, r.height * 0.2) // comments pop up over the lower half on phones
  f.style.left = x + 'px'
  f.style.top = y + 'px'
  const to = $('.likes').getBoundingClientRect()
  f.style.setProperty('--x', to.left + to.width / 2 - x + 'px')
  f.style.setProperty('--y', to.top + to.height / 2 - y + 'px')
  $('#fx').append(f)
  for (let i = 0; i < 3; i++) spark(x + rnd(50) - 25, y - 10, 'up')
  setTimeout(() => {
    f.remove()
    bump($('.likes'))
  }, 900)
}
/** Small hearts, as in every live stream. */
function spark(x: number, y: number, cls = '') {
  const s = html(`<i class="spark ${cls}">${icon.heart}</i>`)
  s.style.left = x + 'px'
  s.style.top = y + 'px'
  s.style.setProperty('--x', rnd(120) - 60 + 'px')
  s.style.setProperty('--y', -30 - rnd(70) + 'px')
  $('#fx').append(s)
  setTimeout(() => s.remove(), cls ? 1100 : 500)
}
/** An exchange: every person who leaves makes room for slop. One number is the other one turned around. */
const share = () => 100 * (1 - online / everybody())
/** Before a purchase drives a whole group away, the first of them already leave. */
let drift = 0
game.leaves = (id) => {
  const n = Math.max(1, Math.round(exits[id][0] * S().stay - drift))
  drift = 0
  return n
}
let online = everybody()
const [bar, slop, folk, who] = ['#strip > i', '.share', '.people b', '.people em'].map((q) => $(q))
/** Written only when it is different. A page that changes is a page that has to be laid out again. */
const put = (e: HTMLElement, v: string) => e.textContent !== v && (e.textContent = v)
const wrote: Record<string, string> = {}
const news = (k: string, v: string) => wrote[k] !== v && !!(wrote[k] = v)
function numbers(dt: number) {
  shown += (game.likes - shown) * Math.min(1, dt * 9)
  if (Math.abs(game.likes - shown) < 0.6) shown = game.likes
  const t = fmt(shown)
  if (likesEl.textContent !== t) likesEl.textContent = t
  const s = share()
  const wide = Math.max(0.4, s).toFixed(2) + '%'
  if (news('bar', wide)) bar.style.width = wide
  const digits = s < 0.1 ? 4 : s < 1 ? 2 : 1
  const text = `<b>${s.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits })}${tr(' %', '%')}</b> ${tight() ? tr('Slop', 'slop') : tr('des Internets sind Slop', 'of the internet is slop')}`
  if (news('slop', text)) slop.innerHTML = text
  const nextUp = offered(game.front)[0]
  if (nextUp && !game.paused) drift = Math.max(drift, exits[nextUp.id][0] * S().stay * 0.4 * Math.min(1, game.likes / price(nextUp)))
  const goal = everybody() - game.gone - drift
  online = game.online = game.last || online + (Math.max(2, goal) - online) * Math.min(1, dt * 2.6)
  const full = !tight() || !game.made
  put(folk, full ? Math.round(online).toLocaleString(lang) : fmt(online))
  put(who, online < 1.5 ? tr('echter Mensch online', 'real person online') : !full ? tr('Menschen online', 'people online') : has('finger1') ? tr('echte Menschen online', 'real people online') : tr('echte Menschen online. Noch.', 'real people online. For now.'))
}

// ---------------------------------------------------------------- the shop
const counter = market('bild', $('#shop'), sold)
function stock() {
  if (game.made < 2) return
  document.body.classList.add('shop')
  if (has('bots')) $('#shop h2').innerHTML = tr('Angebote <small>Nur noch für Maschinen</small>', 'Offers <small>Machines only</small>')
  counter.stock()
}
/** The first pictures after a purchase show what it was for. */
const brings: Partial<Record<string, Era>> = { finger1: 'finger', finger2: 'finger', finger3: 'hand', nudel: 'nudel', kram: 'kram', garnele: 'garnele', gelb: 'gelb', blister: 'blister', brumm: 'brumm', glanz: 'glanz', futter: 'brei' }
async function sold(u: Offer, c: HTMLElement) {
  buy()
  hint.textContent = ''
  const brief = known(u)
  const era = brings[u.id]
  if (era) bring(era, era === 'hand' ? 1 : Math.max(4, game.slots()))
  if (era && !ever.seen.includes('o:' + u.id) && u.id !== 'finger2' && u.id !== 'futter') due = era
  if (u.id === 'zwei') ownText = false
  if (u.id === 'chat') asked = true
  pile.limit = roomy()
  await perform(u, c)
  bought(u.id)
  shownAt = performance.now()
  if (u.id === 'bots') pile.limit = phone() ? 130 : 260
  if (!brief && !saidEarly(u.id) && voice[u.id as Line]) say(u.id as Line)
  if (era && !working) {
    back(job.pics)
    job = plan()
    void wish(wanted())
  }
}
/** How many things may lie on the table. */
const roomy = () => Math.round((12 + Math.min(20, own.size) * 3.2) * Math.max(0.45, Math.min(1.5, (innerWidth * innerHeight) / 1_166_400)))
/** Bought by the self-starter: it still has to be put in place, as soon as somebody looks at the pictures. */
on('auto', (id) => void (async () => {
  while (game.front !== 'bild' || game.paused || game.busy) await wait(400)
  const u = offers.find((x) => x.id === id)!
  install(u)
  if (id === 'zwei') ownText = false
  pile.limit = id === 'bots' ? (phone() ? 130 : 260) : roomy()
  bought(id)
  stock()
})())
/** The song of the picture machine. After a reload and after a walk it comes back by itself. */
const tune = () => void (has('ruhe') ? music('') : has('garnele') ? music('/music/brainrot.mp3', 0.09) : has('buch') ? music('/music/herz.mp3', 0.1) : music(''))
on('front', (a) => a === 'bild' && tune())
on('opened', (a) => {
  // The first way into a new area is part of the show.
  void (async () => {
    while (game.paused || game.busy) await wait(300)
    if (a === 'web' && once('web')) {
      const { more } = await import('./tip')
      await more()
    }
    walk(a)
  })()
})

/** Half of the internet is slop: the page tips over. Not because of a purchase, but when it is true. */
function balance() {
  if (!has('finger1') || game.front !== 'bild' || game.paused || game.busy || !game.online || game.online > everybody() / 2 || !once('kipp')) return
  void import('./tip').then((m) => m.tip())
}
/** 1 million pixels are enough to find somebody in there. */
on('grade', (w) => {
  if (w !== 'bild' || 64 * 1.3 ** (run.lv['q-bild'] ?? 0) < 1e6 || !once('pixel')) return
  void (async () => {
    while (game.paused || game.busy || game.front !== 'bild') await wait(300)
    const { pixel } = await import('./pixel')
    await pixel(job.pics[0]?.src ?? first.src)
  })()
})

// ---------------------------------------------------------------- pacing
let lastInput = performance.now()
let nagged = false
function milestones() {
  const n = game.made
  if (n === 1) {
    hint.textContent = tr('Drück noch mal. Jedes Bild bringt Likes.', 'Press again. Every picture earns likes.')
  }
  if (n === 2 && once('drueck')) say('drueck')
  if (n === 4 && !has('finger1')) {
    if (once('menschen')) say('menschen')
    bump($('.people'), 'nod')
  }
  if (n >= 2 && !has('finger1')) hint.textContent = tr('Von Likes kaufst du mehr Finger.', 'Likes buy more fingers.')
  if (n >= 100 && !has('bots') && once('hundert')) say('hundert')
  stock()
}
const began = performance.now()
let last = began
function loop(now: number) {
  requestAnimationFrame(loop) // first, so that one mishap never stops the game
  const gap = Math.max(0, now - last) / 1000
  const dt = Math.min(0.1, gap) * speed
  // The tab was in the background, or the computer was asleep.
  if (gap > 3) asleep(gap)
  last = now
  if (working && !game.paused && game.front === 'bild') {
    const time = job.ask ? writes(job.ask) : game.made ? seconds() : 3.8
    p = Math.min(1, p + dt / time)
    fill.style.width = p * 100 + '%'
    if (p < 1) paint(now)
    else finish()
  } else if (game.front === 'bild' && !game.covered) dreaming(now)
  if (!working && !game.paused && !nagged && !game.made && now - lastInput > 9000) {
    nagged = true
    void speak('warten', true)
    hint.textContent = tr('Der große rote Knopf.', 'The big red button.')
  }
  autopilot(now)
  awards()
  cool(dt)
  numbers(dt)
  if (!game.paused || game.front !== 'bild') pass(dt)
  if (game.front !== 'bild' || game.covered) return
  chat(Math.min(0.05, dt))
  pile.step(Math.min(0.05, dt))
  noodles.step(dt)
  counter.step()
}
/** After a reload there is a wish in the field and something in the frame. */
function resume() {
  tune()
  document.body.classList.add('started')
  job = plan()
  if (job.star) job = { pics: [nextPic()] }
  stock()
  fillIn(wanted())
  dream()
}
// The page used to tip over on the way to the websites.
if (ever.seen.includes('tip')) (once('kipp'), once('web'))
// Older saves do not know yet what has been said.
if (saved && (ever.runs || game.made >= 100)) for (const x of ['drueck', 'menschen', 'hundert', ...(ever.runs ? ['tausend', 'million'] : [])]) once(x)
const list = offers.filter((o) => o.id !== startAt).sort((x, y) => x.cost - y.cost)
if (startAt || endAt) {
  // ?at=nudel stands right before that purchase, ?at=keller-in goes straight into an area, ?end=beige plays an ending.
  const inside = startAt.endsWith('-in') ? (startAt.slice(0, -3) as eco.Area) : undefined
  const goal = offers.find((o) => o.id === (inside ?? startAt)) ?? offers.at(-1)!
  for (const u of list) if (u.cost < goal.cost || (inside && u.id === inside)) (own.add(u.id), ever.seen.push('o:' + u.id))
  touch()
  run.total = goal.cost * 4
  eco.learn(run, S())
  run.likes = price(goal) * (inside ? 3 : 1)
  if (goal.cost > 1e5) (run.lv.karte = 8 + Math.floor(Math.log2(goal.cost)), (run.cards.bild = run.lv.karte), (run.lv['p-dose'] = 4), (run.lv['p-hamster'] = 6))
  // Whoever got this far has also spent something on the way.
  for (let k; (k = skills.filter((x) => !run.skills.has(x.id) && x.cost <= run.aha && (!x.area || eco.open(run, x.area as eco.Area)) && (!x.needs.length || x.needs.some((y) => run.skills.has(y)))).sort((p, q) => p.cost - q.cost)[0]); touch()) (run.aha -= k.cost, run.skills.add(k.id))
  for (const x of eco.works) while (eco.open(run, x) && eco.qualityCost(run, S(), x) < goal.cost * 0.1) (run.lv['q-' + x] = (run.lv['q-' + x] ?? 0) + 1, touch())
  run.made = 30
  for (const u of offers) if (has(u.id) && u.area === 'bild') install(u)
  online = everybody() - game.gone
  while (prizes[0]?.[0] < game.total) prizes.shift()
  lastStar = performance.now()
  rounds = 5
  if (online < everybody() / 2) once('kipp')
  if (has('web')) once('web')
  resume()
  if (inside) walk(inside)
} else if (saved?.run.made || run.own.size) {
  for (const u of offers) if (has(u.id) && u.area === 'bild') install(u)
  if (saved?.plan) document.body.dataset.plan = saved.plan
  while (prizes[0]?.[0] <= game.total) once(prizes.shift()![1])
  pile.limit = roomy()
  online = everybody() - game.gone
  lastStar = performance.now()
  rounds = 5
  resume()
}
if (endAt) {
  document.body.classList.add('started')
  void import('./ends').then((m) => m.finale(endAt))
}
setInterval(() => {
  if (game.act > 1 || game.last) return // Somebody else runs the page now.
  rotate()
  live(performance.now())
  balance()
  void direct()
}, 500)
const ton = $('#ton img')
$('#ton').onclick = () => {
  ton.setAttribute('src', toggle() ? '/cut/ear-shut.webp' : '/cut/ear.webp')
  tap()
}
const rects = (q: string) => [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width)
pile.front = () => rects('.win.front, #shop h2, .deal:not(.gone), #knob, .slot, #field, #reply p')
pile.clear = () => rects('.likes, #hint, .mouth')
// The table is the same after a reload. Drawings are kept with the save already, here they are only named.
on('save', () => {
  run.store.pile = { lang, list: pile.pack(phone() ? 40 : 80, (src) => {
    const own = ever.drawings.indexOf(src)
    return own >= 0 ? 'd' + own : src.startsWith(location.origin + '/') ? src.slice(location.origin.length) : undefined
  }) }
})
const table = run.store.pile as { lang: string; list: Packed[] } | undefined
if (table) {
  const real = (src: string) => (src[0] === '/' ? src : ever.drawings[+src.slice(1)])
  void pile.unpack(table.list, (src) => (real(src) ? load(real(src)) : undefined), (p) => (p[5] & 1 ? (table.lang === lang ? p[6] : undefined) : p[0][0] === '/' ? infoOf(p[0]) : undefined))
}
load(first.src)
ahead()
for (const f of ['finger-a', 'finger-b', 'up-finger1']) load(`/cut/${f}.webp`)
// The rest of the props arrive while the first pictures are being made.
void wait(6000).then(() => ['finger-c', 'arm', 'brain', 'tangle-a', 'tangle-b', 'fork', 'shrimp', 'jesus', 'tongue', 'ear-shut', 'nose', 'pout', 'eye', 'trophy', ...list.slice(own.size, own.size + 12).map((u) => 'up-' + u.id)].forEach((f) => load(`/cut/${f}.webp`)))
if (saved?.run.made || ever.runs || startAt || endAt) (people(), open_())
else {
  game.paused = true
  fillIn(first.wish)
  // Dark until the first picture of the film is there.
  document.body.classList.toggle('in-film', !ever.seen.includes('film'))
  void (async () => {
    const { film } = await import('./film')
    await film()
    await intro()
    game.paused = false
    lastInput = performance.now()
    people()
    open_()
    void wish(first.wish)
  })()
}
assistant()
addEventListener('resize', fit)
void document.fonts.ready.then(fit)
requestAnimationFrame(loop)
