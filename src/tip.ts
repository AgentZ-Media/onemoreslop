// 50 %. Slop and people weigh the same for one second. Then the page tips over, for real: these are the elements everybody has been playing with.
import './tip.css'
import { boom, crack, done, drum, hush, letter, lick, nope, open, plop, pop, sfx, slurp, speak, tap, thud, toss } from './audio'
import { creature } from './creature'
import { first } from './data'
import { $, bump, everybody, game, has, html, load, phone, rnd, speed, wait } from './kit'
import { tr } from './lang'
import { hangNoodles, noodles, pile } from './shows'

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const page = document.documentElement
const body = document.body

// ---------------------------------------------------------------- one clock for everything. A tap lets it run faster for a moment.
let clock = 0
let hurry = 0
let ticks: ((dt: number) => void)[] = []
let sleepers: { at: number; ok: () => void }[] = []
const nap = (ms: number) => new Promise<void>((ok) => sleepers.push({ at: clock + ms, ok }))
let running = false
function run() {
  running = true
  let last = performance.now()
  const f = (now: number) => {
    if (!running) return
    requestAnimationFrame(f)
    const dt = Math.min(100, now - last) * speed * (now < hurry ? 3 : 1)
    last = now
    // Small steps, so that nothing falls through the beam, however fast it goes.
    for (let left = dt; left > 0; left -= 20) {
      const d = Math.min(20, left)
      clock += d
      for (const t of ticks) t(d / 1000)
    }
    const due = sleepers.filter((s) => s.at <= clock)
    sleepers = sleepers.filter((s) => s.at > clock)
    due.forEach((s) => s.ok())
  }
  requestAnimationFrame(f)
}
/** Calls `draw` with 0 to 1. */
const during = (ms: number, draw: (p: number) => void) =>
  new Promise<void>((ok) => {
    const t0 = clock
    const f = () => {
      const p = Math.min(1, (clock - t0) / ms)
      draw(p)
      if (p < 1) return
      ticks = ticks.filter((t) => t !== f)
      ok()
    }
    ticks.push(f)
  })
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)

/** 50 %, whenever that is: the page tips over. Kai has carried it the whole time, now he has to collect his face. */
export const tip = () => night(async (back, front) => {
  await fall(back, front)
  body.classList.add('tp-dark')
  await collect(front)
})
/** The way into the websites: the light goes out, and somebody wants to build more. */
export const more = () => night(async (_, front) => {
  thud()
  body.classList.add('tp-dark')
  await ask(front)
}, 'web')
/** Everything happens in front of a page that is put back unseen, behind a black curtain that falls away at the end, or once the area `to` stands. */
async function night(scene: (back: HTMLElement, front: HTMLElement) => Promise<void>, to?: string) {
  // The poster of the purchase comes first. 2 shows at once would be none.
  await wait(400)
  while (game.paused || game.busy || game.front !== 'bild' || body.matches('.showing, .cr-on')) await wait(120)
  const before = { paused: game.paused, onPress: game.onPress, busy: game.busy }
  game.paused = game.busy = true
  hush(true)
  const back = html('<div id="tp-back" aria-hidden="true"></div>')
  const front = html('<div id="tp-front"></div>')
  // Behind and in front of the page itself, so that the page can move. Name, sound and language stay where they are.
  page.classList.add('tp-html')
  page.append(back, front)
  const stay = ['#brand', '#ton', '#flip'].map((q) => document.querySelector(q)).filter((e) => e !== null)
  const homes = stay.map((e) => e.parentElement!)
  front.append(...stay)
  const faster = (e: Event) => {
    const t = e.target as Element
    if (!t.closest?.('button, input, a, #menu')) hurry = performance.now() + 600
  }
  addEventListener('pointerdown', faster, true)
  run()
  await scene(back, front)
  running = false
  ticks = []
  sleepers = []
  front.append(html('<i class="tp-curtain"></i>'))
  removeEventListener('pointerdown', faster, true)
  body.classList.remove('tp-dark')
  page.classList.remove('tp-html')
  stay.forEach((e, i) => homes[i].append(e))
  back.remove()
  Object.assign(game, before)
  hush(false)
  if (has('nudel')) hangNoodles(phone() ? 12 : 26)
  void (async () => {
    for (let i = 0; to && i < 40 && game.front !== to; i++) await wait(100)
    await wait(260)
    front.classList.add('tp-open')
    await wait(600)
    front.remove()
  })()
}

// ================================================================ the fall
type Item = { el: HTMLElement; x: number; y: number; hw: number; hh: number; a: number; dx: number; dy: number; vx: number; vy: number; va: number; hold: number; state: 0 | 1 | 2; hit: boolean; put: () => void }
const solve = (m: string) => (m === 'none' ? new DOMMatrix() : new DOMMatrix(m))
/** Any element of the page becomes a thing that can fall, without leaving its place in the document. */
function item(el: HTMLElement, hold: number): Item | undefined {
  const r = el.getBoundingClientRect()
  if (!r.width || !r.height || r.right < 0 || r.left > innerWidth || r.top > innerHeight || r.bottom < 0) return
  const c = getComputedStyle(el)
  if (c.visibility === 'hidden' || c.opacity === '0') return
  const m = solve(c.transform)
  el.classList.add('tp-item')
  const zoom = (el as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ?? 1
  const scale = parseFloat(c.scale) || 1
  const turned = (parseFloat(c.rotate) || 0) * (Math.PI / 180)
  const [ox, oy] = c.transformOrigin.split(' ').map(parseFloat)
  // The middle of the thing, seen from the point its own transform turns around.
  const [mx, my] = [el.offsetWidth / 2 - ox, el.offsetHeight / 2 - oy]
  const q = [m.e + m.a * mx + m.c * my, m.f + m.b * mx + m.d * my]
  const base = `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].join()})`
  const start = Math.atan2(m.b, m.a) + turned
  const tall = Math.abs(Math.sin(start)) > 0.7
  const [w, h] = [el.offsetWidth * scale * zoom * Math.hypot(m.a, m.b), el.offsetHeight * scale * zoom * Math.hypot(m.c, m.d)]
  const it: Item = {
    el, hold, x: r.left + r.width / 2, y: r.top + r.height / 2, hw: (tall ? h : w) / 2, hh: (tall ? w : h) / 2, a: tall ? 0 : start, dx: 0, dy: 0, vx: 0, vy: 0, va: 0, state: 0, hit: false,
    put: () => {
      const k = scale * zoom
      const [x, y] = [(it.dx * Math.cos(turned) + it.dy * Math.sin(turned)) / k, (it.dy * Math.cos(turned) - it.dx * Math.sin(turned)) / k]
      el.style.transform = `translate(${(x + q[0]).toFixed(1)}px,${(y + q[1]).toFixed(1)}px) rotate(${(it.a - (tall ? 0 : start)).toFixed(4)}rad) translate(${-q[0]}px,${-q[1]}px) ${base}`
    },
  }
  return it
}
/** The pictures on the table are painted. Here each of them becomes paper again. */
function loose() {
  const layer = html('<div class="tp-loose" aria-hidden="true"></div>')
  for (const t of pile.things) {
    const p = html(`<div class="tp-pic${t.raw ? ' tp-raw' : ''}" style="left:${t.x - t.w / 2}px;top:${t.y - t.h / 2}px;width:${t.w}px;height:${t.h}px;transform:rotate(${t.turn}rad)"></div>`)
    const c = t.img.cloneNode() as HTMLCanvasElement | HTMLImageElement
    if (c instanceof HTMLCanvasElement) c.getContext('2d')!.drawImage(t.img, 0, 0)
    p.append(c)
    layer.append(p)
  }
  layer.style.setProperty('--was', getComputedStyle($('#pile')).filter)
  $('#pile').after(layer)
  pile.things = []
  pile.waiting = []
  return layer
}

async function fall(back: HTMLElement, front: HTMLElement) {
  const [W, H] = [innerWidth, innerHeight]
  const strip = $('#strip')
  const knob = $('#knob')
  const label = $('#knob span')
  const small = phone()
  load(first.src)
  // ---------------------------------------------------------------- silence
  const layer = loose()
  // Whoever comes back from another area may be well past the middle already.
  const late = game.online < everybody() * 0.49
  body.classList.add('tp-board', 'tp-even')
  $('#knob button > i').style.width = '0'
  game.last = late ? game.online : everybody() / 2
  const words = html(`<p class="tp-line">${late ? tr('Mehr als die Hälfte des Internets ist von mir.', 'More than half of the internet is mine.') : tr('Ab jetzt ist die Mehrheit des Internets von mir.', 'From now on, most of the internet is mine.')}</p>`)
  await nap(420)
  // The numbers grow and stand still for a second.
  await nap(500)
  boom()
  bump(strip, 'tp-click')
  await nap(420)
  front.append(words)
  await Promise.all([speak(late ? 't-more' : 't-half', false, true), nap(2700)])
  words.classList.add('tp-gone')
  void nap(300).then(() => words.remove())
  drum(0)
  await nap(260)
  drum(2)
  await nap(420)

  // ---------------------------------------------------------------- everything on the page, with the tilt at which it lets go
  const styles: [HTMLElement, string][] = []
  // The comments have a physics of their own. Copies do not listen to it.
  const chatLayer = html('<div class="tp-loose" aria-hidden="true"></div>')
  chatLayer.append(...[...document.querySelectorAll('#chats > *')].map((c) => c.cloneNode(true)))
  $('#chats').after(chatLayer)
  $('#chats').style.visibility = 'hidden'
  const known = '#ground, #air, #pile, #deko, #noodles, #strip, main, #chats, #toast, #pop, #show, #fx, .tp-loose, #cr-crowd, #cr-talk, #menu, #top, .area, script, style'
  const find = (q: string | HTMLElement, a: number, b: number) =>
    (typeof q === 'string' ? [...document.querySelectorAll<HTMLElement>(q)] : [q]).flatMap((e) => {
      if (styles.some(([o]) => o === e)) return []
      const css = e.getAttribute('style') ?? ''
      const it = item(e, a + Math.random() * (b - a))
      if (it) styles.push([e, css])
      return it ?? []
    })
  const fingers = [...document.querySelectorAll<HTMLElement>('#knob .finger')]
  const last = fingers[Math.floor(fingers.length / 2)]
  const items: Item[] = [
    ...find('.tp-pic', 4, 13),
    ...find('.tp-loose > :not(.tp-pic)', 4, 9),
    ...find('#deko > *', 5, 12),
    ...find('#toast > *, #pop > *', 5, 8),
    ...[...body.children].filter((e) => !e.matches(known)).flatMap((e) => (e.clientWidth > W * 0.8 ? [...e.children] : [e])).flatMap((e) => find(e as HTMLElement, 6, 12)),
    ...find('#dock button', 6, 10),
    ...find('.likes, .per', 7, 8),
    ...find('#reply p, #hint, #field', 6, 9),
    ...find('.mouth', 11, 11),
    ...find('.slot', 9, 13),
    ...find('#shop h2, .deal:not(.gone)', 7, 14),
    ...find('.win.front', 13, 13),
    ...find('#knob .finger', 13, 18).filter((it) => it.el !== last),
  ]
  const button = find('#knob', 18, 18)[0]

  // ---------------------------------------------------------------- the camera
  const cam = { s: 1, x: W / 2, y: H, a: 0, va: 0, to: 0 }
  const thumb = html('<i class="tp-thumb"></i>')
  back.append(thumb)
  const wide = small ? 0.6 : 0.56
  const pivot = H * (small ? 0.63 : 0.59)
  const beam = strip.offsetHeight
  let down = 0
  const film = () => {
    body.style.transform = `translate(${(cam.x - W / 2).toFixed(2)}px,${(cam.y - H).toFixed(2)}px) rotate(${cam.a.toFixed(4)}rad) scale(${cam.s.toFixed(4)})`
    thumb.style.height = (H * 0.62 * cam.s) / wide + 'px'
    thumb.style.left = cam.x + 'px'
    thumb.style.top = cam.y + beam * cam.s * 0.86 + 'px'
    strip.style.transform = `translateY(${(down * H).toFixed(1)}px)`
  }
  /** A point of the page on the screen. */
  const seen = (x: number, y: number) => {
    const [c, s] = [Math.cos(cam.a) * cam.s, Math.sin(cam.a) * cam.s]
    return [cam.x + (x - W / 2) * c - (y - H) * s, cam.y + (x - W / 2) * s + (y - H) * c]
  }
  ticks.push(film)
  // The numbers come down through the page and lie down on a finger.
  open()
  void during(560, (p) => (down = p ** 2.2)).then(() => {
    boom()
    body.classList.add('tp-beam')
    cam.va += 0.13
  })
  // The hired finger has understood. It leaves first.
  const arm = document.querySelector<HTMLElement>('#knob .presser')
  if (arm) styles.push([arm, arm.getAttribute('style') ?? ''])
  await during(1150, (p) => {
    if (arm) arm.style.transform = `translateY(${(H * 1.5 * p * p).toFixed(0)}px)`
    const e = ease(p)
    cam.s = 1 + (wide - 1) * e
    cam.y = H + (pivot - H) * e
  })
  arm?.classList.add('tp-out')

  // ---------------------------------------------------------------- the balance
  const creak = { at: 0 }
  const rock = (dt: number) => {
    const pull = (cam.to - cam.a) * 15
    cam.va += (pull - cam.va * 3.4) * dt
    cam.a += cam.va * dt
    if (Math.abs(cam.va) > 0.03 && clock > creak.at) {
      creak.at = clock + 210 + rnd(160)
      crack(rnd(3))
    }
  }
  ticks.push(rock)

  // People on the light side. They have seen enough and climb down.
  const who = small ? [30, 6, 24, 9, 15, 4, 0] : [30, 14, 6, 27, 24, 11, 9, 31, 15, 4, 8, 0]
  const size = (small ? 46 : 62) + 4
  const people = who.map((k, i) => {
    const el = html(`<img class="tp-folk" alt="" src="/folk/${k}.webp" style="height:${size}px">`)
    front.append(el)
    return { el, u: 0.985 - (i / who.length) * (small ? 0.42 : 0.4), x: 0, y: H + 200, vx: 0, vy: 0, go: 0, step: rnd(9), up: 0 }
  })
  let folkIn = 0
  void during(260, (p) => (folkIn = p))
  ticks.push((dt) => {
    for (const f of people) {
      if (f.go < 2) {
        const [x, y] = seen(f.u * W, H)
        f.x = x
        f.y = y + (1 - folkIn) * -14
      }
      if (f.go === 1) {
        // To the edge first, politely.
        f.u += dt * (small ? 1.1 : 0.62)
        f.step += dt * 26
        if (f.u > 1) Object.assign(f, { go: 2, vx: 60 + rnd(90), vy: -230 - rnd(120) })
      } else if (f.go === 2) {
        f.vy += 1500 * dt
        f.x += f.vx * dt
        f.y += f.vy * dt
        if (f.y > H - 8) {
          f.y = H - 8
          f.go = 3
          tap()
        }
      } else if (f.go === 3) {
        f.x += 190 * dt
        f.step += dt * 26
      }
      const lean = f.go === 1 || f.go === 3 ? Math.sin(f.step) * 9 : f.go === 2 ? 0 : -cam.a * 30
      f.el.style.opacity = String(folkIn)
      f.el.style.transform = `translate(${f.x.toFixed(1)}px,${(f.y - size).toFixed(1)}px) translateX(-50%) rotate(${lean.toFixed(1)}deg)`
    }
  })
  await nap(560)

  // One more. The very first picture, a cat with five legs.
  const straw = html(`<div class="tp-straw"><img alt="" src="${first.src}"></div>`)
  const sw = small ? 62 : 96
  straw.style.width = sw + 'px'
  front.append(straw)
  const fly = { u: 0.13, y: -sw, a: 0.5, on: false }
  let gone = false
  ticks.push(() => {
    if (gone) return
    const [x, y] = seen(fly.u * W, H)
    if (fly.on) {
      fly.y = y - sw * 0.52
      fly.a = cam.a
      if (cam.a < -0.2) fly.u -= 0.0022
      if (fly.u < -0.02) {
        gone = true
        const v = { x, y: fly.y, a: fly.a, vy: 0 }
        ticks.push((dt) => {
          v.vy += 1500 * dt
          v.y += v.vy * dt
          v.a -= 3 * dt
          straw.style.transform = `translate(${v.x - sw / 2}px,${v.y - sw / 2}px) rotate(${v.a}rad)`
        })
      }
    }
    straw.style.transform = `translate(${x - sw / 2}px,${fly.y - sw / 2}px) rotate(${fly.a}rad)`
  })
  toss()
  await during(760, (p) => {
    const [, y] = seen(fly.u * W, H)
    // It takes its time, as paper does.
    fly.y = -sw + (y - sw * 0.52 + sw) * p ** 1.5
    fly.a = Math.sin(p * 9) * 0.42 * (1 - p) + cam.a
  })
  fly.on = true
  thud()
  cam.va -= 0.12
  cam.to = -0.028
  await nap(700)

  // ---------------------------------------------------------------- it tips
  void sfx('creak', 1.1)
  people.forEach((f, i) => void nap(i * (small ? 140 : 92)).then(() => (f.go = 1)))
  const speech = label.textContent
  const long = label.className
  const shout = (t: string) => {
    label.textContent = t
    label.className = t.length > 9 ? 'long' : ''
    bump(knob, 'hit')
  }
  const no = tr(['Nicht jetzt.', 'Hände weg.', 'Festhalten!'], ['Not now.', 'Hands off.', 'Hold on!'])
  let pressed = 0
  let hang: { L: number; swing: number; v: number } | undefined
  game.onPress = () => {
    pop()
    shout(no[pressed++ % no.length])
    cam.va -= 0.05
    if (hang) hang.v += rnd(2) ? 3 : -3
  }
  let quiet = 0
  const noise = (it: Item) => {
    const big = it.hw * it.hh
    if (clock - quiet < 70 && big < 30_000) return
    quiet = clock
    if (big > 40_000) boom()
    else if (big > 9000) thud()
    else tap()
  }
  const g = 2100
  const steps = (dt: number) => {
    const [gx, gy] = [Math.sin(cam.a) * g, Math.cos(cam.a) * g]
    const tilt = (-cam.a * 180) / Math.PI
    for (const it of items) {
      if (it.state === 2) continue
      if (!it.state) {
        if (tilt < it.hold) continue
        it.state = 1
        it.va = (Math.random() - 0.65) * 2.2
        it.vx = -40 - Math.random() * 90
        it.el.classList.add('tp-fly')
        if (Math.random() < 0.3) toss()
      }
      it.vx += gx * dt
      it.vy += gy * dt
      const [c, s] = [Math.abs(Math.cos(it.a)), Math.abs(Math.sin(it.a))]
      const reach = s * it.hw + c * it.hh
      const [x, y] = [it.x + it.dx, it.y + it.dy]
      if (x > 0 && x < W && y + reach >= H && y < H + 20) {
        if (!it.hit) noise(it)
        it.hit = true
        it.dy = H - reach - it.y
        if (it.vy > 0) it.vy *= -0.22
        it.vx *= 1 - 0.7 * dt
        // It comes to rest on its long side, and that is a slide.
        const flat = it.hw > it.hh ? Math.sin(2 * it.a) : -Math.sin(2 * it.a + 0.35)
        it.va += -flat * 34 * dt - it.va * 5 * dt
      }
      it.dx += it.vx * dt
      it.dy += it.vy * dt
      it.a += it.va * dt
      it.put()
      if (it.y + it.dy > H * 3.4) {
        it.state = 2
        it.el.classList.add('tp-out')
      }
    }
  }
  if (!calm) ticks.push(steps)
  void nap(500).then(() => (noodles.cutAll(), void sfx('noodles', 0.5)))
  await during(1200, (p) => (cam.to = -0.028 - 0.1 * p ** 2))
  shout(tr('Festhalten!', 'Hold on!'))
  await during(1250, (p) => (cam.to = -0.128 - (calm ? 0 : 0.24) * ease(p)))
  if (calm) await during(700, (p) => (body.style.opacity = String(1 - p)))
  else if (button && last) await hold()

  /** Everything is gone except the button. It has one finger left. */
  async function hold() {
    const b = button
    const tallest = last.offsetHeight
    const half = knob.offsetHeight
    const k = (knob as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom ?? 1
    // It slides to the edge like everything else …
    b.state = 1
    const t0 = clock
    await new Promise<void>((ok) => {
      const slide = (dt: number) => {
        const [gx, gy] = [Math.sin(cam.a) * g, Math.cos(cam.a) * g]
        b.vx += gx * 1.25 * dt
        b.vy += gy * dt
        b.dx += b.vx * dt
        b.dy += b.vy * dt
        if (b.y + b.dy > H - b.hh) {
          if (!b.hit) boom()
          b.hit = true
          b.dy = H - b.hh - b.y
          b.vy *= -0.2
        }
        b.put()
        if (b.x + b.dx > b.hw * 0.2 && clock - t0 < 3000) return
        ticks = ticks.filter((t) => t !== slide)
        ok()
      }
      ticks.push(slide)
    })
    // … and hangs there. The arm above it is the finger.
    const from = { x: b.x + b.dx, y: b.y + b.dy, a: 0 }
    hang = { L: 150 * k, swing: -0.9, v: -2 }
    const h = hang
    let into = 0
    last.style.setProperty('animation', 'none')
    last.style.transformOrigin = '50% 100%'
    last.style.left = '50%'
    const dangle = (dt: number) => {
      into = Math.min(1, into + dt / 0.22)
      h.v += (-h.swing * 26 - h.v * 1.5) * dt
      h.swing += h.v * dt
      const a = -cam.a + h.swing
      const [x, y] = [2 - Math.sin(a) * h.L, H + 10 + Math.cos(a) * h.L]
      const e = ease(into)
      b.dx = from.x + (x - from.x) * e - b.x
      b.dy = from.y + (y - from.y) * e - b.y
      b.a = a * e
      b.put()
      const long2 = (h.L / k + 26 - half * 0.08) / tallest
      last.style.transform = `scale(${Math.min(1.05, 1.25 / long2 ** 0.35).toFixed(3)}, ${(1 + (long2 - 1) * e).toFixed(3)})`
    }
    ticks.push(dangle)
    plop(5)
    await nap(160)
    crack(1)
    shout('…')
    // The camera wants to see that.
    const s0 = cam.s
    const [fx, fy] = seen(0, H)
    const near = (e: number) => {
      cam.s = s0 + ((small ? 0.84 : 0.98) - s0) * e
      cam.x = fx + (W * (small ? 0.46 : 0.5) - fx) * e + Math.cos(cam.a) * cam.s * (W / 2)
      cam.y = fy + (H * 0.36 - fy) * e + Math.sin(cam.a) * cam.s * (W / 2)
    }
    await during(460, (p) => near(ease(p)))
    const stay = () => near(1)
    ticks.push(stay)
    await nap(460)
    void sfx('stretch', 0.9)
    await during(620, (p) => (h.L = (150 + 95 * p ** 2) * k))
    await nap(260)
    // Let go.
    shout(tr('Oh.', 'Oh.'))
    void speak('t-oh', false, true)
    await nap(330)
    ticks = ticks.filter((t) => t !== dangle && t !== stay)
    pop()
    last.style.transform = 'scale(1.1, .7)'
    cam.to = 0.1
    cam.va += 0.9
    b.vx = 0
    b.vy = -120
    b.va = h.v * 0.3 + 0.8
    ticks.push((dt) => {
      b.vx += Math.sin(cam.a) * g * dt
      b.vy += Math.cos(cam.a) * g * dt
      b.dx += b.vx * dt
      b.dy += b.vy * dt
      b.a += b.va * dt
      b.put()
    })
    await nap(260)
    const [s1, x1, y1] = [cam.s, cam.x, cam.y]
    await during(460, (p) => {
      const e = ease(p)
      cam.s = s1 + (wide - s1) * e
      cam.x = x1 + (W / 2 - x1) * e
      cam.y = y1 + (pivot - y1) * e
    })
  }

  // ---------------------------------------------------------------- the empty page goes last
  ticks = ticks.filter((t) => t !== rock)
  const v = { x: 160, y: -260, a: cam.va + 0.6 }
  if (!calm) toss()
  const off = (dt: number) => {
    v.y += 1700 * dt
    cam.x += v.x * dt
    cam.y += v.y * dt
    v.a += 1.1 * dt
    cam.a += v.a * dt
  }
  // From here on the thumb stands alone.
  ticks = ticks.filter((t) => t !== film)
  ticks.push(off, () => (body.style.transform = `translate(${cam.x - W / 2}px,${cam.y - H}px) rotate(${cam.a}rad) scale(${cam.s})`))
  const sink = (y: number) => (thumb.style.translate = `-50% ${y.toFixed(1)}px`)
  await nap(930)
  boom()
  void sfx('crash', 1.1)
  await during(260, (p) => sink(Math.sin(p * Math.PI) * 9))
  await nap(240)
  await during(380, (p) => sink(H * 0.6 * p ** 2))
  ticks = []

  // ---------------------------------------------------------------- everything back in its place, unseen
  body.classList.add('tp-dark')
  body.classList.remove('tp-board', 'tp-even', 'tp-beam')
  for (const [e, css] of styles) {
    e.setAttribute('style', css)
    e.classList.remove('tp-item', 'tp-fly', 'tp-out')
  }
  label.textContent = speech
  label.className = long
  layer.remove()
  chatLayer.remove()
  $('#chats').style.visibility = strip.style.transform = body.style.transform = body.style.opacity = ''
  back.replaceChildren()
  people.forEach((f) => f.el.remove())
  straw.remove()
  game.last = 0
}

// ================================================================ the dark
async function ask(front: HTMLElement) {
  const light = html('<i class="tp-light"></i>')
  const chat = html('<div class="tp-chat"><p><i class="tp-caret"></i></p></div>')
  front.append(light)
  await nap(300)
  front.append(chat)
  light.style.opacity = '.8'
  await nap(560)
  let n = 0
  const caret = $('.tp-caret', chat)
  const type = async (line: string, ms = 24) => {
    const p = chat.lastElementChild!
    for (const c of line) {
      caret.before(c)
      if (c !== ' ') letter(n++ % 9)
      light.style.opacity = String(0.75 + Math.random() * 0.25)
      await nap(ms + rnd(ms))
    }
    return p
  }
  await type(tr('Bilder reichen mir nicht mehr.', 'Pictures are not enough for me any more.'))
  await nap(320)
  const p2 = html('<p></p>')
  p2.append(caret)
  chat.append(p2)
  await type(tr('Was soll ich noch bauen?', 'What else should I build?'))
  await nap(160)
  caret.remove()

  // ---------------------------------------------------------------- your turn, for what it is worth
  const picks = tr(['Eine Webseite', 'Eine App', 'Nichts'], ['A website', 'An app', 'Nothing'])
  const form = html<HTMLFormElement>(`<form><i class="tp-caret"></i><input maxlength="60" autocomplete="off" spellcheck="false" enterkeyhint="send" aria-label="${tr('Was soll ich noch bauen?', 'What else should I build?')}"></form>`)
  const row = html(`<div class="tp-picks">${picks.map((t) => `<button type="button">${t}</button>`).join('')}</div>`)
  chat.append(form, row)
  const input = $<HTMLInputElement>('input', form)
  if (!phone()) input.focus({ preventScroll: true })
  const wish = await new Promise<string>((ok) => {
    let idle = clock
    const wake = () => ((idle = clock), letter(n++ % 9))
    input.oninput = () => (form.classList.toggle('tp-typed', !!input.value), wake())
    form.onsubmit = (e) => (e.preventDefault(), input.value.trim() && ok(input.value.trim()))
    for (const b of row.children as HTMLCollectionOf<HTMLElement>) b.onclick = () => (tap(), ok(b.textContent!))
    // Nobody there? Then nothing it is. That changes nothing.
    const watch = () => {
      if (clock - idle < 9000 || (input.value && clock - idle < 16_000)) return
      ticks = ticks.filter((t) => t !== watch)
      ok(input.value.trim() || picks[2])
    }
    ticks.push(watch)
  })
  ticks = []
  input.blur()
  form.remove()
  row.remove()
  const you = html('<p class="tp-you"></p>')
  you.textContent = wish
  const p3 = html('<p></p>')
  p3.append(caret)
  chat.append(you, p3)
  await nap(wish === picks[0] ? 380 : 520)
  await type(tr('Tolle Idee. Eine Webseite.', 'Great idea. A website.'), 20)
  await nap(900)
}
/** His face is somewhere on the floor. */
async function collect(front: HTMLElement) {
  const light = html('<i class="tp-light"></i>')
  const chat = html('<div class="tp-chat"><p></p></div>')
  front.append(light)
  await nap(300)
  front.append(chat)
  light.style.opacity = '.8'
  await nap(500)
  let n = 0
  for (const c of tr('Einen Moment. Ich suche meine Augen.', 'One moment. I am looking for my eyes.')) {
    chat.firstElementChild!.append(c)
    if (c !== ' ') letter(n++ % 9)
    await nap(24 + rnd(24))
  }
  await nap(700)
  await assemble(front, chat, light)
}

// ================================================================ in the dark something crawls
type Spot = { x: number; y: number; r: number; s: number }
type Part = { el: HTMLElement; hx: number; hy: number; w: number; h: number; at: Spot }
/** Twelve pictures a second, as if somebody had moved every piece by hand. */
const frame = 83
async function assemble(front: HTMLElement, chat: HTMLElement, light: HTMLElement) {
  const [W, H] = [innerWidth, innerHeight]
  const host = html('<div class="tp-kai tp-loosely"></div>')
  const night = html('<i class="tp-night"></i>')
  front.append(host, night)
  const kai = creature(host)
  const part = (q: string): Part => {
    const el = $(q, kai.el)
    const r = el.getBoundingClientRect()
    return { el, hx: r.left + r.width / 2, hy: r.top + r.height / 2, w: r.width, h: r.height, at: { x: 0, y: 0, r: 0, s: 1 } }
  }
  const [nose, eye, eye2, ear, ear2, mouth, tongue, brow, brow2] = ['.cx-nose', '.cx-e1', '.cx-e2', '.cx-ear', '.cx-ear.cx-r', '.cx-mouth', '.cx-tongue', '.cx-b1', '.cx-b2'].map(part)
  const all = [nose, eye, eye2, ear, ear2, mouth, tongue, brow, brow2]
  const box = kai.el.getBoundingClientRect()
  const floor = box.bottom
  const u = box.height / 100
  const face = (m: number) => (mouth.el.dataset.m = String(m))
  // The tongue only shows when it is stuck out.
  tongue.el.style.transform = 'none'
  const put = (p: Part) => {
    p.el.style.translate = `${p.at.x.toFixed(1)}px ${p.at.y.toFixed(1)}px`
    p.el.style.rotate = p.at.r.toFixed(1) + 'deg'
    p.el.style.scale = String(p.at.s)
  }
  /** Where a part has to be to stand on the floor at x. */
  const stand = (p: Part, x: number, r = p.at.r, tall = p.h) => ({ x: x - p.hx, y: floor - tall / 2 - p.hy, r, s: 1 })
  const start = (p: Part, x: number, r = 0, tall?: number) => (Object.assign(p.at, stand(p, x, r, tall)), put(p))
  /** Hops `n` times on the way. `squash` runs with every landing. */
  const go = async (p: Part, to: Partial<Spot>, ms: number, n = 1, high = 9 * u, sound?: (i: number) => void) => {
    const from = { ...p.at }
    const end = { ...from, ...to }
    let shown = -1
    let hop = 0
    await during(ms, (q) => {
      const i = Math.floor((q * ms) / frame)
      if (i === shown && q < 1) return
      shown = i
      const f = q * n
      if (Math.floor(f) > hop && q < 1) sound?.(++hop)
      const lift = Math.abs(Math.sin(Math.PI * f)) * high
      p.at = { x: from.x + (end.x - from.x) * q, y: from.y + (end.y - from.y) * q - lift, r: from.r + (end.r - from.r) * q, s: from.s + (end.s - from.s) * q }
      put(p)
    })
    sound?.(n)
  }
  const mid = W / 2
  const side = Math.min(W * 0.62, 60 * u)
  start(nose, mid - side)
  start(eye, mid + side)
  start(eye2, mid + side * 1.15)
  start(ear, mid - side * 1.1, 100, ear.w)
  start(ear2, mid + side * 1.1, -100, ear2.w)
  start(mouth, mid + side, 0, mouth.h * 0.62)
  start(tongue, mid - side * 1.2, 90, tongue.w)
  start(brow, mid - side * 1.3, 0, brow.w)
  start(brow2, mid + side * 1.3, 0, brow2.w)
  chat.classList.add('tp-up')
  light.style.top = '62%'

  // The nose is first. It has a nose for it.
  void go(nose, { x: mid - 27 * u - nose.hx }, 900, 4, 7 * u, () => tap()).then(async () => {
    for (let i = 0; i < 3; i++) await go(nose, { r: i % 2 ? 14 : -14 }, 170, 1, 2 * u)
  })
  await nap(420)
  // The eye rolls. Every part of it.
  drum(1)
  const roll = (p: Part, x: number, ms: number) => go(p, { x: x - p.hx, r: p.at.r + ((x - p.hx - p.at.x) / (p.w / 2)) * 57.3 }, ms, 1, 0)
  void roll(eye, mid + 14 * u, 1000).then(async () => {
    drum(2)
    await go(eye, { r: 0 }, 200, 1, 0)
    eye.el.classList.add('cx-shut')
    await nap(160)
    eye.el.classList.remove('cx-shut')
  })
  await nap(260)
  void sfx('crawl', 0.7)
  face(1)
  void go(mouth, { x: mid + 33 * u - mouth.hx }, 1000, 4, 6 * u, (i) => (drum(i), face(i % 2 ? 0 : 2)))
  // An inchworm, a snail and two caterpillars.
  void go(tongue, { x: mid - 40 * u - tongue.hx }, 1200, 5, 2.5 * u, (i) => i === 2 && lick())
  await nap(240)
  void go(ear, { x: mid - 14 * u - ear.hx }, 1000, 6, 2 * u, (i) => i % 2 && tap())
  void roll(eye2, mid + 2 * u, 850).then(() => pop())
  await nap(200)
  void go(ear2, { x: mid + 48 * u - ear2.hx }, 800, 5, 2 * u)
  void go(brow, { x: mid - 4 * u - brow.hx }, 1000, 7, 1.6 * u, (i) => i % 2 && drum(i))
  void go(brow2, { x: mid + 22 * u - brow2.hx }, 1000, 7, 1.6 * u)
  await nap(950)

  // ---------------------------------------------------------------- the thumb again. From below.
  const trunk = $('.cx-trunk', kai.el)
  const thumb = { y: 100 }
  const lift = () => (trunk.style.translate = `0 ${(Math.round(thumb.y * 2) / 2).toFixed(1)}%`)
  lift()
  host.classList.add('tp-thumbed')
  night.classList.add('tp-day')
  boom()
  kai.look(mid, floor)
  // Everybody makes room.
  for (const [i, p] of all.entries()) {
    const away = p.hx + p.at.x < mid ? -1 : 1
    const x = Math.max(-mid + p.w * 0.4, Math.min(mid - p.w * 0.4, (28 + (i % 4) * 5) * u * away))
    void go(p, { x: mid + x - p.hx }, 420, 1, (10 + rnd(8)) * u)
  }
  await during(640, (p) => ((thumb.y = 100 - 89 * ease(p)), lift()))
  thud()
  kai.look(mid, floor - 80 * u)
  await nap(260)

  // ---------------------------------------------------------------- first try
  // What sits where: every part takes the place of another one.
  const onto = (p: Part, other: Part, r = 0, s = 1): Spot => ({ x: other.hx - p.hx, y: other.hy - p.hy + 10 * u, r, s })
  const wrong: [Part, Spot][] = [
    [mouth, onto(mouth, eye, -8, 0.86)],
    [eye, onto(eye, mouth, 0, 1.1)],
    [nose, onto(nose, ear2, 90)],
    [ear, onto(ear, nose, 9, 1)],
    [eye2, { ...onto(eye2, eye2), x: 3 * u, y: 11 * u }],
    [tongue, { x: mid - tongue.hx, y: box.top + 18 * u - tongue.hy, r: 172, s: 1.1 }],
    [ear2, onto(ear2, ear, 180)],
    [brow, { x: mid - 5 * u - brow.hx, y: box.top + 66 * u - brow.hy, r: 0, s: 1 }],
    [brow2, { x: mid + 7 * u - brow2.hx, y: box.top + 68 * u - brow2.hy, r: 0, s: 1 }],
  ]
  for (const [i, [p, to]] of wrong.entries()) {
    void go(p, to, 340, 1, 16 * u).then(() => (plop(i), i || void sfx('splat', 0.6)))
    await nap(75)
  }
  await nap(320)
  // It works, in a way.
  for (const m of [1, 0, 2, 1, 0]) {
    face(m)
    if (m) drum(m)
    await nap(110)
  }
  kai.look(mid + 40 * u, floor - 60 * u)
  await nap(260)
  kai.look(mid - 40 * u, floor - 60 * u)
  await nap(280)
  nope()
  eye.el.classList.add('cx-shut')
  await nap(300)
  eye.el.classList.remove('cx-shut')

  // ---------------------------------------------------------------- second try
  const home: Spot = { x: 0, y: 10 * u, r: 0, s: 1 }
  for (const [i, p] of [ear2, ear, mouth, eye, nose, eye2, brow, brow2, tongue].entries()) {
    void go(p, p === tongue ? { ...home, s: 0.6 } : home, 330, 1, 13 * u).then(() => (plop(i), p === tongue && (tongue.el.style.visibility = 'hidden')))
    await nap(85)
  }
  await nap(360)
  // Feet, then arms.
  crack(0)
  host.classList.add('tp-footed')
  const up = all.map((p) => [p, p.at.y] as const)
  await during(170, (p) => {
    thumb.y = 11 * (1 - p)
    lift()
    for (const [o, y] of up) (o.at.y = y * (1 - p), put(o))
  })
  await nap(170)
  crack(1)
  host.classList.add('tp-armed')
  const arms = [...kai.el.querySelectorAll<HTMLElement>('.cx-arm')]
  await during(210, (p) => arms.forEach((a) => (a.style.scale = String(0.2 + 0.8 * Math.round(p * 3) / 3))))
  done(4)
  // Nobody can see any more that he was in pieces.
  for (const e of [...all.map((p) => p.el), trunk, ...arms]) e.removeAttribute('style')
  host.className = 'tp-kai'
  face(0)
  await nap(260)
  // The first breath.
  void sfx('breath', 1.2)
  face(1)
  const breath = $('.cx-body', kai.el)
  await during(620, (p) => {
    const q = Math.round(ease(p) * 6) / 6
    breath.style.scale = `${1 + 0.1 * q} ${1 + 0.05 * q}`
  })
  breath.style.scale = ''
  chat.classList.add('tp-gone')
  chat.style.opacity = '0'
  kai.look(mid, floor)
  await kai.say(tr('Das war schwer. Mir ist das Gesicht abgefallen. Sitzt es wieder?', 'That was heavy. My face fell off. Is it back on straight?'), 600, 't-kai')
  kai.mood('happy')
  await nap(380)
  host.classList.add('tp-off')
  await nap(260)
}
