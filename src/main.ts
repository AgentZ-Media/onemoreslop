import '@fontsource/bagel-fat-one/latin-400.css'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import '@fontsource/grand-hotel/latin-400.css'
import './style.css'
import './clones.css'
import './brand.css'
import './brand'
import { ask, done as answered, held, infoFor, isQuestion, open as chatWindow, own as replyTo, seconds as writes, snippet, stream, worth, type Ask } from './answers'
import { buy, done, nope, press, ready, release, speak, tap, thud, toggle, toss, unlock } from './audio'
import { flinch, live } from './body'
import { shake, step as chat } from './chats'
import { eras, exits, first, spoken, ups, voice, type Line, type Pic, type Up } from './data'
import type { EndId } from './act2'
import { intro, people } from './crowd'
import { bought, direct, viral } from './events'
import { publish, rotate } from './feed'
import { infoOf } from './facts'
import { assistant } from './kai'
import { premiere } from './look'
import { $, any, bump, dev, everybody, fmt, game, gift, has, html, icon, load, next, own, phone, rnd, endAt, save, saved, speed, startAt, wait } from './kit'
import { lang, tr } from './lang'
import { hangNoodles, install, noodles, perform, pile, saidEarly } from './shows'

// One page, one button. Press, get a picture, get likes, buy something that makes it worse.
document.documentElement.style.setProperty('--burst', `polygon(${Array.from({ length: 36 }, (_, i) => {
  const r = i % 2 ? 41 : 50
  const a = (i / 36) * Math.PI * 2
  return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`
}).join()})`)
game.likes = dev('l')
const seconds = () => (has('bots') ? 0.42 : has('auto') ? 1.1 : has('schnell') ? 1.6 : 3.2)

// ---------------------------------------------------------------- what comes next
/** Hands out the pictures of an era in order, newest era most often. */
type Era = keyof typeof eras
const at: Record<string, number> = {}
function fromEra(id: Era) {
  const list = eras[id]
  at[id] = (at[id] ?? -1) + 1
  return list[at[id] % list.length]
}
let fresh: Era[] = []
function nextPic(): Pic {
  const now = fresh.shift()
  if (now) return fromEra(now)
  const open: Era[] = ['augen']
  if (has('finger1')) open.push('finger')
  if (has('nudel')) open.push('nudel')
  if (has('kram')) open.push('kram')
  if (has('garnele')) open.push('garnele')
  if (has('futter')) return fromEra('brei')
  return fromEra(Math.random() < 0.66 ? open.at(-1)! : any(open.slice(-4)))
}
type Job = { pics: Pic[]; ask?: Ask; star?: boolean }
let rounds = 0
let lastStar = 0
let stars = 0
/** The newest era gets its premiere right away, afterwards one follows now and then. */
let due = false
const shownBig = new Set<string>()
const stem = (p: Pic) => p.src.replace(/^.*\/|\.\w+$/g, '')
function starPic() {
  const owned: Era[] = ['augen', ...(['finger', 'hand', 'nudel', 'kram', 'garnele'] as const).filter((e) => has(e === 'finger' ? 'finger1' : e === 'hand' ? 'finger3' : e))]
  for (const e of owned.reverse()) {
    const p = eras[e].find((x) => spoken.includes(stem(x)) && !shownBig.has(x.src))
    if (p) return p
  }
}
function plan(): Job {
  rounds++
  if (rounds === 1) return { pics: [first], star: true }
  const t = performance.now()
  if (!has('bots') && has('finger1') && !game.busy && (due || t - lastStar > 38_000 / speed)) {
    const p = starPic()
    if (p) {
      due = false
      lastStar = t
      shownBig.add(p.src)
      return { pics: [p], star: true }
    }
  }
  if (has('schnell') && !has('bots') && rounds % (has('auto') ? 14 : 10) === 0) return { pics: [], ask: ask() }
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
type Slot = { el: HTMLElement; ask?: Ask; wish?: string; pic?: Pic; img?: HTMLImageElement; g?: CanvasRenderingContext2D; tiny?: HTMLCanvasElement }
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
  if (text && isQuestion(text)) {
    later = job
    job = { pics: [], ask: replyTo(text) }
  }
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
      return { el, pic: x, wish: text || x.wish, img: load(x.src), g: ($('canvas', el) as HTMLCanvasElement).getContext('2d')!, tiny: document.createElement('canvas') }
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
/** From noise to picture. Progress is the only input, so pressing really speeds it up. */
function paint(now: number) {
  if (now - lastPaint < 45) return
  lastPaint = now
  if (job.ask) return stream(p)
  for (const s of open) {
    const g = s.g!
    const n = 112
    const cap = $('.cap', s.el)
    if (cap.textContent !== s.wish) cap.textContent = s.wish!.slice(0, Math.ceil(s.wish!.length * p * 2.6))
    if (s.img!.complete && s.img!.naturalWidth) {
      const w = Math.max(2, Math.round(3 + 95 * p ** 2))
      s.tiny!.width = s.tiny!.height = w
      const i = s.img!
      const cut = Math.min(i.naturalWidth, i.naturalHeight)
      s.tiny!.getContext('2d')!.drawImage(i, (i.naturalWidth - cut) / 2, (i.naturalHeight - cut) / 2, cut, cut, 0, 0, w, w)
      g.drawImage(s.tiny!, 0, 0, n, n)
    }
    const d = g.getImageData(0, 0, n, n)
    const a = (1 - p) ** 1.2 * 230
    for (let k = 0; k < d.data.length; k += 4) {
      const v = (Math.random() - 0.5) * a
      d.data[k] += v + (Math.random() - 0.5) * a * 0.6
      d.data[k + 1] += v
      d.data[k + 2] += v + (Math.random() - 0.5) * a * 0.6
      d.data[k + 3] = 255
    }
    g.putImageData(d, 0, 0)
  }
}

let streak = 0
let shownAt = 0
let queued = false
function finish() {
  working = false
  shownAt = performance.now()
  const now = job
  const typed = ownText ? input.value.trim() : ''
  knob.classList.remove('working')
  const planName = document.body.dataset.plan
  label.textContent = has('bots') ? tr('Läuft.', 'Running.') : game.made ? tr('Generieren', 'Generate') + (planName ? ' ' + planName : '') : tr('Noch eins', 'One more')
  label.classList.toggle('long', !!planName && planName.length > 4)
  fill.style.width = '0'
  done(++streak % 8)
  release(skin())
  const each = game.perPic() * (now.ask ? worth(now.ask) * game.slots() : 1)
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
  game.made += open.length
  // A text answer has said enough by itself.
  if (typed && !now.ask) void tell(tr(`„${typed}“, tolle Idee! Ich habe stattdessen Folgendes gemacht: ${now.pics[0].wish}.`, `“${typed}”. What a great idea! I made this instead: ${now.pics[0].wish}.`), 3000)
  // Later the mouth only speaks when it matters. Otherwise nobody would listen.
  else if (!has('schnell') && !now.star && !now.ask) void tell(now.pics[0].reply)
  if (!now.ask) publish(now.pics)
  if (now.star) void big(now.pics[0])
  milestones()
  job = later ?? plan()
  later = undefined
  job.pics.forEach((x) => load(x.src))
  const mine = game.made
  void wait(game.made === 1 ? 900 : 260).then(() => {
    if (!working && mine === game.made) void wish(wanted())
  })
}
/** One picture leaves the machine and takes the whole stage. */
async function big(x: Pic) {
  const s = open[0]
  const wish = s.wish!
  await wait(420)
  const r = s.el.getBoundingClientRect()
  // The next one starts to form while everybody looks at this one.
  if (open[0] === s) dream()
  stars++
  await premiere({ ...x, wish }, x === first ? 'first' : 'bild-' + stem(x), r, x === first ? 0 : gift(9))
  shownAt = performance.now() - 5000
  if (stars % 4 === 0) viral()
}
const prizes: [number, Line, string][] = [[1000, 'tausend', tr('1.000 Likes', '1,000 likes')], [1_000_000, 'million', tr('1 Mio. Likes', '1 million likes')]]
/** Round numbers win a golden finger. */
function awards() {
  const next = prizes[0]
  if (!next || game.act > 1 || game.total < next[0] || game.paused || game.busy || working) return
  prizes.shift()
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
  p = Math.min(1, p + (has('auto') ? 0.16 : 0.1))
  press(p, skin())
  const r = button.getBoundingClientRect()
  spark(r.left + r.width * (0.2 + Math.random() * 0.6), r.top + 6)
  bump(stage, 'jolt')
}
button.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  unlock()
  go()
})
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
  const n = Math.max(1, Math.round(exits[id][0] - drift))
  drift = 0
  return n
}
let online = everybody()
function numbers(dt: number) {
  shown += (game.likes - shown) * Math.min(1, dt * 9)
  if (Math.abs(game.likes - shown) < 0.6) shown = game.likes
  const t = fmt(shown)
  if (likesEl.textContent !== t) likesEl.textContent = t
  const s = share()
  $('#strip > i').style.width = Math.max(0.4, s) + '%'
  const digits = s < 0.1 ? 4 : s < 1 ? 2 : 1
  $('.share').innerHTML = `<b>${s.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits })}${tr(' %', '%')}</b> ${phone() ? tr('Slop', 'slop') : tr('des Internets sind Slop', 'of the internet is slop')}`
  const nextUp = ups.find((u) => !has(u.id))
  if (nextUp && !game.paused) drift = Math.max(drift, exits[nextUp.id][0] * 0.4 * Math.min(1, game.likes / nextUp.cost))
  const goal = everybody() - game.gone - drift
  online = game.online = game.last || online + (Math.max(2, goal) - online) * Math.min(1, dt * 2.6)
  const full = !phone() || !game.made
  $('.people b').textContent = full ? Math.round(online).toLocaleString(lang) : fmt(online)
  $('.people em').textContent = online < 1.5 ? tr('echter Mensch online', 'real person online') : !full ? tr('Menschen online', 'people online') : has('finger1') ? tr('echte Menschen online', 'real people online') : tr('echte Menschen online. Noch.', 'real people online. For now.')
}

// ---------------------------------------------------------------- the shop
const shop = $('#shop')
const cards = new Map<string, HTMLElement>()
function stock() {
  if (game.made < 2) return
  document.body.classList.add('shop')
  if (has('bots')) $('#shop h2').innerHTML = tr('Angebote <small>Nur noch für Maschinen</small>', 'Offers <small>Machines only</small>')
  for (const u of ups.filter((x) => !has(x.id) && (!x.late || has('bots'))).slice(0, Math.min(phone() && innerHeight < 820 ? 2 : 3, own.size + 1))) {
    if (cards.has(u.id)) continue
    const c = html(`<button class="deal" data-id="${u.id}"><img alt="" src="/cut/up-${u.id}.webp"><span><b>${u.name}</b><em>${u.gain}</em><small>${u.joke}</small></span><strong><i></i><u>${fmt(u.cost)}</u>${icon.heart}</strong></button>`)
    c.onclick = () => void purchase(u, c)
    shop.append(c)
    cards.set(u.id, c)
  }
}
async function purchase(u: Up, c: HTMLElement) {
  if (has(u.id) || game.paused) return
  if (game.likes < u.cost) {
    nope()
    bump(c, 'no')
    return
  }
  game.likes -= u.cost
  own.add(u.id)
  cards.delete(u.id)
  c.classList.add('gone')
  buy()
  hint.textContent = ''
  if (u.id.startsWith('finger')) fresh = [u.id === 'finger3' ? 'hand' : 'finger']
  if (u.id === 'nudel') fresh = ['nudel', 'nudel', 'nudel']
  if (u.id === 'kram') fresh = ['kram', 'kram', 'kram', 'kram']
  if (u.id === 'garnele') fresh = ['garnele', 'garnele', 'garnele', 'garnele']
  due = ['finger1', 'finger3', 'nudel', 'kram', 'garnele'].includes(u.id)
  if (u.id === 'zwei') ownText = false
  const room = Math.max(0.45, Math.min(1.5, (innerWidth * innerHeight) / 1_166_400))
  pile.limit = Math.round((12 + own.size * 3.2) * room)
  await perform(u, c)
  c.remove()
  stock()
  bought(u.id)
  shownAt = performance.now()
  if (u.id === 'bots') {
    pile.limit = phone() ? 130 : 260
    void tell(tr('Ab jetzt kommentieren Bots. Die sind viel höflicher und haben immer Zeit.', 'Bots do the commenting now. They are very polite and they never sleep.'), 5000)
  } else if (!saidEarly(u.id)) say(u.id as Line)
  if (u.id === 'futter') void wait(26_000).then(() => second(false))
  if (due && !working) {
    job = plan()
    void wish(wanted())
  }
}
/** Half of the internet is slop. Nobody needs a picture button any more. */
async function second(resume: boolean) {
  while (game.busy || game.paused) await wait(400)
  game.act = 2
  const { start } = await import('./act2')
  await start(resume, shownStats)
}
function shelves() {
  for (const [id, c] of cards) {
    const u = ups.find((x) => x.id === id)!
    c.style.setProperty('--f', String(Math.min(1, shown / u.cost)))
    const can = game.likes >= u.cost
    if (can && !c.classList.contains('can')) ready()
    c.classList.toggle('can', can)
  }
}

// ---------------------------------------------------------------- pacing
const shownStats = () => ({ seconds: (saved?.seconds ?? 0) + Math.round((performance.now() - began) / 1000), pictures: game.made, likes: game.total })
let lastInput = performance.now()
let hundred = false
let nagged = false
function milestones() {
  const n = game.made
  if (n === 1) {
    hint.textContent = tr('Drück noch mal. Jedes Bild bringt Likes.', 'Press again. Every picture earns likes.')
  }
  if (n === 2) say('drueck')
  if (n === 4 && !has('finger1')) {
    say('menschen')
    bump($('.people'), 'nod')
  }
  if (n >= 2 && !has('finger1')) hint.textContent = tr('Von Likes kaufst du mehr Finger.', 'Likes buy more fingers.')
  if (n >= 100 && !hundred && !has('bots')) {
    hundred = true
    say('hundert')
  }
  stock()
}
const began = performance.now()
let last = began
function loop(now: number) {
  requestAnimationFrame(loop) // first, so that one mishap never stops the game
  const dt = Math.min(0.1, (now - last) / 1000) * speed
  last = now
  if (working && !game.paused) {
    const time = job.ask ? writes(job.ask) : game.made ? seconds() : 3.8
    p = Math.min(1, p + dt / time)
    fill.style.width = p * 100 + '%'
    if (p < 1) paint(now)
    else finish()
  } else dreaming(now)
  if (!working && !game.paused && !nagged && !game.made && now - lastInput > 9000) {
    nagged = true
    void speak('warten', true)
    hint.textContent = tr('Der große rote Knopf.', 'The big red button.')
  }
  autopilot(now)
  awards()
  chat(Math.min(0.05, dt))
  pile.step(Math.min(0.05, dt))
  noodles.step(dt)
  numbers(dt)
  shelves()
}
/** After a reload there is a wish in the field and something in the frame. */
function resume() {
  document.body.classList.add('started')
  job = plan()
  if (job.star) job = { pics: [nextPic()] }
  stock()
  fillIn(wanted())
  dream()
}
if (startAt) {
  for (const u of ups) {
    if (u.id === startAt) {
      game.likes = u.cost
      game.total = u.cost * 2
      break
    }
    own.add(u.id)
    game.gone += exits[u.id][0]
    install(u)
  }
  game.made = 30
  while (prizes[0]?.[0] < game.total) prizes.shift()
  lastStar = performance.now()
  rounds = 5
  resume()
}
else if (saved?.own.length || saved?.made) {
  const s = saved!
  for (const u of ups) if (s.own.includes(u.id)) (own.add(u.id), (game.gone += exits[u.id][0]), install(u))
  Object.assign(game, { likes: s.likes, total: s.total, made: s.made, act: s.act, store: s.store })
  if (s.plan) document.body.dataset.plan = s.plan
  while (prizes[0]?.[0] <= game.total) prizes.shift()
  online = everybody() - game.gone
  lastStar = performance.now()
  rounds = 5
  resume()
  if (s.act > 1) void second(true)
  else if (has('futter')) void wait(6000).then(() => second(false))
}
/** ?at=tip plays the great change, ?at=act2 starts right after it. */
if (endAt) {
  document.body.classList.add('started')
  for (const u of ups) (own.add(u.id), install(u))
  game.act = 2
  void import('./ends').then((m) => m.finale(endAt as EndId, { seconds: 1140, pictures: 1464, likes: 859_000_000 }))
}
if (startAt === 'tip' || startAt === 'act2') void second(startAt === 'act2')
setInterval(() => {
  save(shownStats().seconds)
  if (game.act > 1 || game.last) return // Somebody else runs the page now.
  rotate()
  live(performance.now())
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
load(first.src)
for (const x of eras.augen.slice(0, 3)) load(x.src)
for (const f of ['finger-a', 'finger-b', 'up-finger1']) load(`/cut/${f}.webp`)
// The rest of the props arrive while the first pictures are being made.
void wait(6000).then(() => ['finger-c', 'arm', 'brain', 'tangle-a', 'tangle-b', 'fork', 'shrimp', 'jesus', 'tongue', 'ear-shut', 'nose', 'pout', 'eye', 'trophy', ...ups.map((u) => 'up-' + u.id)].forEach((f) => load(`/cut/${f}.webp`)))
if (saved?.made || startAt || endAt) people()
else game.paused = true, fillIn(first.wish), void intro().then(() => ((game.paused = false), (lastInput = performance.now()), people(), wish(first.wish)))
if (game.act < 2) assistant()
addEventListener('resize', fit)
void document.fonts.ready.then(fit)
requestAnimationFrame(loop)
