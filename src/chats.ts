// Comments are things. They fall out of the feed, bounce off the furniture and pile up, looking exactly as before.
// Each one is a stick of two points with a radius (a capsule), moved by Verlet steps.
import { pop, tap } from './audio'
import { comment, toggle, voiceOf, type App, type Voice } from './comment'
import { $, any, game, gift, phone, speed } from './kit'
import { tr } from './lang'

type Body = { el: HTMLElement; w: number; h: number; r: number; a: number[]; b: number[]; age: number; life: number; ghost: number; leaving: boolean; sleep: number; held?: number[]; thrown?: number }
const layer = $('#chats')
let bodies: Body[] = []
const most = () => (phone() ? 5 : 12)

/** Turns an element into a body. It must already have its final size. */
function add(el: HTMLElement, cx: number, cy: number, turn = 0, vx = 0, vy = 0) {
  layer.append(el)
  const w = el.offsetWidth
  const h = el.offsetHeight
  const r = h / 2
  const half = Math.max(1, w / 2 - r)
  const [dx, dy] = [Math.cos(turn) * half, Math.sin(turn) * half]
  const point = (x: number, y: number) => [x, y, x - vx, y - vy]
  // Nobody stays for long. Then the floor lets go of them.
  const life = (phone() ? 4 : 6) + Math.random() * 4
  const body: Body = { el, w, h, r, a: point(cx - dx, cy - dy), b: point(cx + dx, cy + dy), age: 0, life, ghost: 0, leaving: false, sleep: 0 }
  bodies.push(body)
  let over = bodies.filter((x) => !x.leaving).length - most()
  for (const x of bodies) if (over > 0 && !x.leaving) (over--, (x.leaving = true), (x.sleep = 0))
  show(body)
  return body
}
function show(o: Body) {
  const x = (o.a[0] + o.b[0]) / 2 - o.w / 2
  const y = (o.a[1] + o.b[1]) / 2 - o.h / 2
  o.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${Math.atan2(o.b[1] - o.a[1], o.b[0] - o.a[0]).toFixed(3)}rad)`
}
function drop(o: Body) {
  bodies = bodies.filter((x) => x !== o)
  o.el.remove()
}
/** One comment as a thing. The first press likes it, the second one pops it. */
function thing(app: App, v: Voice, n: number, ago?: string) {
  const el = comment(app, { ...v, reply: false, truth: undefined }, { n, ago })
  el.classList.add('chat')
  el.onclick = null
  return el
}
function touchable(o: Body, app: App, v: Voice) {
  const el = o.el
  el.classList.add('grab')
  el.onpointerdown = (e) => {
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    const from = [e.clientX, e.clientY]
    const grip = [(o.a[0] + o.b[0]) / 2 - e.clientX, (o.a[1] + o.b[1]) / 2 - e.clientY]
    let way: number[][] = []
    el.onpointermove = (m) => {
      if (!o.held && Math.hypot(m.clientX - from[0], m.clientY - from[1]) < 6) return
      o.held = [m.clientX + grip[0], m.clientY + grip[1]]
      Object.assign(o, { ghost: 0, leaving: false, sleep: 0 })
      way = [...way.filter((p) => m.timeStamp - p[2] < 90), [m.clientX, m.clientY, m.timeStamp]]
    }
    el.onpointerup = el.onpointercancel = (u) => {
      el.onpointermove = el.onpointerup = el.onpointercancel = null
      if (o.held) {
        // It flies as fast as the hand was. Then it gets a little more time on the floor.
        const p = way[0]
        const t = Math.max(16, u.timeStamp - p[2]) / (1000 / 120)
        const [vx, vy] = [(u.clientX - p[0]) / t, (u.clientY - p[1]) / t]
        for (const q of [o.a, o.b]) ((q[2] = q[0] - vx), (q[3] = q[1] - vy))
        o.held = undefined
        o.thrown = o.age
        o.life = o.age + 9
        return
      }
      if (u.type === 'pointercancel') return
      if (el.classList.contains('loved')) {
        pop()
        return drop(o)
      }
      toggle(app, el, v)
      kick(o, 9)
    }
  }
}
/** Free floor: nothing stands there, and nothing hangs too low. */
function landing(o: Body) {
  furniture(0)
  const low = boxes.filter((b) => b.bottom > innerHeight - o.h - 16).sort((p, q) => p.left - q.left)
  const free: number[][] = []
  let x = 8
  for (const b of [...low, { left: innerWidth - 50, right: 0 }]) {
    if (b.left - x > o.w + 24) free.push([x + o.w / 2 + 8, b.left - o.w / 2 - 8])
    x = Math.max(x, b.right)
  }
  const spot = free.length ? any(free) : undefined
  return spot && spot[0] + Math.random() * (spot[1] - spot[0])
}
/** The one throw that gets it there, high enough to clear the button. */
function throwTo(o: Body, x: number) {
  const from = [(o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2]
  const up = Math.max(40, from[1] - innerHeight * 0.42)
  const [rise, sink] = [Math.sqrt((2 * up) / 2300), Math.sqrt((2 * (up + innerHeight - o.r - from[1])) / 2300)]
  const vx = (x - from[0]) / (rise + sink) / 120
  const vy = -Math.sqrt(2 * 2300 * up) / 120
  for (const p of [o.a, o.b]) ((p[2] = p[0] - vx * 1.12), (p[3] = p[1] - vy * 1.06))
}
let fell = 0
/** A comment lets go of its post and jumps out of the window. The post keeps the original. */
export function fall(c: HTMLElement) {
  const v = voiceOf(c)
  const now = performance.now()
  if (!v || game.act > 1 || game.last || document.hidden || now - fell < 2600 / speed || bodies.filter((o) => !o.leaving).length > most() / 2) return
  const r = c.getBoundingClientRect()
  const win = c.closest('.win')
  const box = win?.getBoundingClientRect()
  if (!r.width || !box || !win!.classList.contains('front') || r.top > box.bottom - 20 || r.bottom < box.top + 60 || (phone() && !document.body.classList.contains('sheet'))) return
  fell = now
  const app = (['buch', 'kram', 'tick'] as const).find((a) => c.classList.contains('fd-' + a))!
  const el = thing(app, v, Number(c.dataset.n))
  el.classList.toggle('loved', c.classList.contains('loved'))
  const [x, y] = [r.left + r.width / 2, Math.min(r.top + r.height / 2, box.bottom - 30)]
  const o = add(el, x, y, 0, 0, 1)
  // It jumps to a free piece of floor, in front of everything on the way. If there is none, it just drops out of the page.
  const to = landing(o)
  o.ghost = to ? innerHeight - o.h - 12 : Infinity
  if (to) throwTo(o, to)
  touchable(o, app, v)
}
/** Torben. Every one of him can be pressed, in the air and on the floor. */
export function torben(hit: () => void) {
  const el = thing('buch', { name: 'Torben', face: '/img/torben.webp', text: tr('AI Slop.', 'AI slop.'), who: 'torben' }, 0)
  const o = add(el, innerWidth * (0.06 + Math.random() * 0.88), -60, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 7, 2)
  el.onpointerdown = (e) => {
    e.preventDefault()
    const r = el.getBoundingClientRect()
    drop(o)
    hit()
    game.earn(gift(1.5), r)
  }
}
/** Somebody says something out of the blue. */
export function chatter(face: string, name: string, text: string) {
  const v = { face, name, text }
  const o = add(thing('buch', v, 0), innerWidth * (0.12 + Math.random() * 0.76), -50, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 4, 2)
  o.life = 24
  touchable(o, 'buch', v)
}
function kick(o: Body, v: number) {
  o.sleep = 0
  for (const p of [o.a, o.b]) {
    p[2] = p[0] + (Math.random() - 0.5) * v
    p[3] = p[1] + v * (0.7 + Math.random() * 0.5)
  }
}
/** The big button shakes the floor. */
export function shake(v = 3) {
  for (const o of bodies) if (!o.leaving && o.age > 1 && Math.random() < 0.5) kick(o, v)
}
/** Everything still lying around falls out of the page. */
export const clear = () => bodies.forEach((o) => ((o.leaving = true), (o.sleep = 0)))

type Box = { left: number; top: number; right: number; bottom: number; round: number }
let boxes: Box[] = []
let looked = 0
function furniture(now: number) {
  if (now && now - looked < 400) return
  looked = now
  boxes = [...document.querySelectorAll('#knob button, .win.front, .shop #shop h2, .shop #shop .deal:not(.gone)' + (phone() ? '' : ', .paper.done figure'))]
    .map((e) => ({ r: e.getBoundingClientRect(), round: e.tagName === 'BUTTON' && !e.classList.contains('deal') ? 1 : 0 }))
    .filter(({ r }) => r.width)
    // Nothing fits under the button, so it stands on the floor.
    .map(({ r, round }) => ({ left: r.left, top: r.top, right: r.right, bottom: round ? innerHeight + 200 : r.bottom, round: round ? r.height / 2 : 0 }))
}
/** Pushes one round end out of a box with rounded corners. */
function out(p: number[], r: number, b: Box) {
  const x = Math.max(b.left + b.round, Math.min(b.right - b.round, p[0]))
  const y = Math.max(b.top + b.round, Math.min(b.bottom - b.round, p[1]))
  const [dx, dy] = [p[0] - x, p[1] - y]
  const d = Math.hypot(dx, dy)
  const reach = r + b.round
  if (d >= reach) return false
  if (d > 0.01) {
    p[0] = x + (dx / d) * reach
    p[1] = y + (dy / d) * reach
  } else {
    // Deep inside: leave through the nearest side.
    const s = [p[0] - b.left, b.right - p[0], p[1] - b.top, b.bottom - p[1]]
    const i = s.indexOf(Math.min(...s))
    if (i < 2) p[0] = i ? b.right + r : b.left - r
    else p[1] = i === 3 ? b.bottom + r : b.top - r
  }
  return true
}
const inside = (o: Body, b: Box) => {
  const x = (o.a[0] + o.b[0]) / 2
  const y = (o.a[1] + o.b[1]) / 2
  return x + o.w / 2 > b.left && x - o.w / 2 < b.right && y + o.r > b.top && y - o.r < b.bottom
}
/** Closest points of two sticks, as shares of their length. */
function near(p: Body, q: Body) {
  const d1 = [p.b[0] - p.a[0], p.b[1] - p.a[1]]
  const d2 = [q.b[0] - q.a[0], q.b[1] - q.a[1]]
  const r = [p.a[0] - q.a[0], p.a[1] - q.a[1]]
  const [a, e, f] = [d1[0] ** 2 + d1[1] ** 2, d2[0] ** 2 + d2[1] ** 2, d2[0] * r[0] + d2[1] * r[1]]
  const c = d1[0] * r[0] + d1[1] * r[1]
  const b = d1[0] * d2[0] + d1[1] * d2[1]
  const den = a * e - b * b
  const in01 = (v: number) => Math.max(0, Math.min(1, v))
  let s = den > 1 ? in01((b * f - c * e) / den) : 0.5
  let t = e > 0.01 ? (b * s + f) / e : 0.5 // two ends on the same spot are a ball, not a stick
  if (t < 0 || t > 1) {
    t = in01(t)
    s = a > 0.01 ? in01((b * t - c) / a) : 0.5
  }
  return [s, t]
}
/** Heavy at the bottom, like a roly-poly: comments come to rest the right way up. */
function upright(o: Body) {
  const [x, y] = [o.b[0] - o.a[0], o.b[1] - o.a[1]]
  const d = Math.hypot(x, y) || 1
  const [nx, ny] = [-y / d, x / d]
  const spin = ((o.b[0] - o.b[2] - o.a[0] + o.a[2]) * nx + (o.b[1] - o.b[3] - o.a[1] + o.a[3]) * ny) / 2
  const push = Math.sin(Math.atan2(y, x) / 2) * d * 0.0017 + spin * 0.02
  o.a[0] += nx * push
  o.a[1] += ny * push
  o.b[0] -= nx * push
  o.b[1] -= ny * push
}
/** In the hand it hangs level, just where the hand is. */
function carry(o: Body) {
  const half = Math.max(1, o.w / 2 - o.r)
  o.a = [o.held![0] - half, o.held![1], o.held![0] - half, o.held![1]]
  o.b = [o.held![0] + half, o.held![1], o.held![0] + half, o.held![1]]
}
let left = 0
let quiet = 0
function knock() {
  if (performance.now() - quiet < 70) return
  quiet = performance.now()
  tap()
}
export function step(dt: number) {
  if (!bodies.length) return
  furniture(performance.now())
  const floor = innerHeight - 4
  left = Math.min(left + dt, 0.05)
  const tick = 1 / 120
  for (; left >= tick; left -= tick) {
    for (const o of bodies) {
      o.age += tick
      if (o.sleep > 0.8) continue
      if (o.held) {
        carry(o)
        continue
      }
      let moved = 0
      const top = o.thrown !== undefined && o.age - o.thrown < 1.5 ? 24 : 11
      for (const p of [o.a, o.b]) {
        // Whoever gets squeezed pops out, but not into orbit.
        const vx = Math.max(-top, Math.min(top, (p[0] - p[2]) * 0.996))
        const vy = Math.max(-top, Math.min(top + 3, (p[1] - p[3]) * 0.998))
        p[2] = p[0]
        p[3] = p[1]
        p[0] += vx
        p[1] += vy + 2300 * tick * tick
        moved += Math.abs(vx) + Math.abs(vy)
      }
      upright(o)
      o.sleep = moved < 0.35 && o.age > 1 ? o.sleep + tick : 0
    }
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < bodies.length; i++) {
        const o = bodies[i]
        if (o.leaving) continue
        for (let j = i + 1; j < bodies.length; j++) {
          const q = bodies[j]
          if (q.leaving || (o.sleep > 0.8 && q.sleep > 0.8)) continue
          const [s, t] = near(o, q)
          const x = q.a[0] + (q.b[0] - q.a[0]) * t - o.a[0] - (o.b[0] - o.a[0]) * s
          const y = q.a[1] + (q.b[1] - q.a[1]) * t - o.a[1] - (o.b[1] - o.a[1]) * s
          const d = Math.hypot(x, y) || 0.01
          const over = o.r + q.r - 3 - d
          if (over <= 0) continue
          if (over > 1.5) o.sleep = q.sleep = 0
          const [nx, ny] = [(x / d) * over * 0.42, (y / d) * over * 0.42]
          for (const [p, m] of [[o.a, s - 1], [o.b, -s], [q.a, 1 - t], [q.b, t]] as [number[], number][]) {
            p[0] += nx * m * 1.3
            p[1] += ny * m * 1.3
          }
        }
      }
      for (const o of bodies) {
        // Keep the stick its length.
        const [x, y] = [o.b[0] - o.a[0], o.b[1] - o.a[1]]
        const d = Math.hypot(x, y) || 1
        const k2 = (d - Math.max(2, o.w - o.h)) / d / 2
        o.a[0] += x * k2
        o.a[1] += y * k2
        o.b[0] -= x * k2
        o.b[1] -= y * k2
        if (o.leaving) continue
        // Nothing stops it before it has arrived.
        if ((o.a[1] + o.b[1]) / 2 > o.ghost) o.ghost = 0
        if (o.ghost) continue
        for (const b of boxes) {
          if (!inside(o, b)) continue
          for (const s of [0, 1, 0.5, 0.25, 0.75]) {
            const [x, y] = [o.a[0] + (o.b[0] - o.a[0]) * s, o.a[1] + (o.b[1] - o.a[1]) * s]
            const q = [x, y, x, y]
            if (!out(q, o.r, b)) continue
            for (const [p, m] of [[o.a, 1 - s], [o.b, s]] as [number[], number][]) {
              const k = m / ((1 - s) ** 2 + s ** 2)
              p[0] += (q[0] - x) * k
              p[1] += (q[1] - y) * k
              p[2] += (p[0] - p[2]) * 0.04 * m
              p[3] += (p[1] - p[3]) * 0.35 * m
              // The fingers do not like being sat on.
              if (b.round) p[2] -= Math.sign(p[0] - (b.left + b.right) / 2 || 1) * 0.12 * m
            }
          }
        }
        for (const p of [o.a, o.b]) {
          for (const [wall, hit] of [[o.r, p[0] < o.r], [innerWidth - o.r, p[0] > innerWidth - o.r]] as [number, boolean][]) {
            if (!hit) continue
            const v = p[0] - p[2]
            p[0] = wall
            p[2] = wall + v * 0.6
            if (Math.abs(v) > 5) knock()
          }
          if (o.thrown !== undefined && p[1] < o.r) {
            p[3] = o.r + (p[1] - p[3]) * 0.6
            p[1] = o.r
          }
          if (p[1] > floor - o.r) {
            const v = p[1] - p[3]
            p[1] = floor - o.r
            p[3] = p[1] + v * 0.32
            p[2] += (p[0] - p[2]) * 0.12
            if (v > 4) knock()
          }
        }
      }
    }
  }
  for (const o of bodies) {
    if (o.held) carry(o)
    if (!Number.isFinite(o.a[0] + o.a[1] + o.b[0] + o.b[1])) drop(o)
    else if (o.a[1] > innerHeight + 200 && o.b[1] > innerHeight + 200) drop(o)
    else if (o.sleep < 0.8) show(o)
    if (!o.leaving && !o.held && o.age > o.life) ((o.leaving = true), (o.sleep = 0))
  }
}
