// Every picture is thrown somewhere on the page and stays lying there. All of them can be picked up, looked at and thrown again.
import type { Info } from './facts'
import { fetched, small } from './small'
type Image = HTMLImageElement | HTMLCanvasElement
export type Thing = { img: Image; info?: Info; x: number; y: number; w: number; h: number; turn: number; raw: boolean; keep: boolean; clean?: boolean }
/** Something somebody has in the hand, or has just let go of. Speeds in pixels a second. */
type Loose = { it: Thing; held: boolean; gx: number; gy: number; vx: number; vy: number; spin: number; lift: number; met: Set<Thing>; tries: number }
type Flight = { it: Thing; t: number; x: number; y: number; w: number; spin: number }
/** One picture as it is written into the save: file, place in shares of the page, width, turn, 1 = without paper, 2 = never falls off, 4 = clean; cutouts bring their words along. */
export type Packed = [src: string, x: number, y: number, w: number, turn: number, flags: number, info?: Info]
const mini = (img: Image): CanvasImageSource => (img instanceof HTMLImageElement && small(img.src)) || img
/** White paper with its soft shadow. All cards have the same shape, so one sheet is enough. */
const sheets = new Map<number, HTMLCanvasElement>()
const PAPER = 160
const EDGE = 12
function sheet(k: number) {
  let c = sheets.get(k)
  if (c) return c
  c = document.createElement('canvas')
  const [w, h] = [PAPER, PAPER * 1.13]
  c.width = (w + EDGE * 2) * k
  c.height = (h + EDGE * 2) * k
  const g = c.getContext('2d')!
  g.scale(k, k)
  g.shadowColor = '#17131a47'
  g.shadowBlur = 5 * k
  g.shadowOffsetY = 2 * k
  g.fillStyle = '#fff'
  g.beginPath()
  g.roundRect(EDGE, EDGE, w, h, w * 0.06)
  g.fill()
  sheets.set(k, c)
  return c
}
/** Cutouts have a shadow of their own shape. It is drawn once for each of them, in steps of 100 pixels. */
const shaded = new WeakMap<Image, Map<number, HTMLCanvasElement>>()
function cutout(img: Image, step: number, h: number, k: number) {
  const of = shaded.get(img) ?? new Map<number, HTMLCanvasElement>()
  shaded.set(img, of)
  let c = of.get(step)
  if (c) return c
  c = document.createElement('canvas')
  c.width = Math.ceil((step + EDGE * 2) * k)
  c.height = Math.ceil((h + EDGE * 2) * k)
  const g = c.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  g.shadowColor = '#17131a47'
  g.shadowBlur = 5 * k
  g.shadowOffsetY = 2 * k
  g.drawImage(img, EDGE * k, EDGE * k, step * k, h * k)
  of.set(step, c)
  return c
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export class Pile {
  things: Thing[] = []
  hover: Thing | undefined
  /** How many may lie around before the oldest falls off the table. */
  limit = 14
  land = () => {}
  /** A thrown one has met a wall or another picture, this hard (0 to 1). */
  knock = (_power: number) => {}
  /** What stands in front of the table, and what must stay readable. */
  front = (): DOMRect[] => []
  clear = (): DOMRect[] => []
  /** From the last visit, still on their way out of the cache. */
  waiting: Packed[] = []
  private flights: Flight[] = []
  private loose: Loose[] = []
  private trail: [number, number, number][] = []
  /** In front of everything: what is in the hand or in the air. */
  private air = document.querySelector<HTMLCanvasElement>('#air')!
  private over = this.air.getContext('2d')!
  private aired = false
  private leaving: { it: Thing; t: number }[] = []
  private sucked: { it: Thing; t: number; x: number; y: number }[] = []
  private canvas: HTMLCanvasElement
  private g: CanvasRenderingContext2D
  private rest = document.createElement('canvas')
  private r: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private dpr = 1
  private dirty = true

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.g = canvas.getContext('2d')!
    this.r = this.rest.getContext('2d')!
    this.fit()
    addEventListener('resize', () => this.fit())
  }
  private fit() {
    const [w, h] = [this.w, this.h]
    this.dpr = Math.min(1.5, devicePixelRatio)
    this.w = innerWidth
    this.h = innerHeight
    for (const c of [this.canvas, this.rest, this.air]) {
      c.width = this.w * this.dpr
      c.height = this.h * this.dpr
    }
    if (w) for (const t of [...this.things, ...this.flights.map((f) => f.it), ...this.loose.map((l) => l.it)]) ((t.x *= this.w / w), (t.y *= this.h / h))
    this.lay()
  }
  /** Tries a few random places. Free table is better than a place behind a window; text stays readable. */
  private place(w: number, h: number) {
    const front = this.front()
    const clear = this.clear()
    let best = [this.w / 2, this.h / 2]
    let top = -Infinity
    for (let i = 0; i < 16; i++) {
      const x = Math.random() * this.w
      const y = Math.random() * this.h
      let seen = 0
      for (let k = 0; k < 9; k++) {
        const px = x + ((k % 3) - 1) * w * 0.4
        const py = y + (Math.floor(k / 3) - 1) * h * 0.4
        if (px > 0 && py > 34 && px < this.w && py < this.h && !front.some((r) => px > r.left && px < r.right && py > r.top && py < r.bottom)) seen++
      }
      const crowd = this.things.reduce((n, t) => n + Math.max(0, 1 - Math.hypot(t.x - x, t.y - y) / w), 0)
      const bad = clear.some((r) => x + w * 0.55 > r.left && x - w * 0.55 < r.right && y + h * 0.55 > r.top && y - h * 0.55 < r.bottom)
      const score = Math.min(seen, 6) - crowd * 1.5 - (bad ? 20 : 0) + Math.random() * 2
      if (score > top) [top, best] = [score, [x, y]]
    }
    return best
  }
  /** `raw` things are cutouts without white paper around them. `keep` things never fall off. */
  drop(img: Image, from: DOMRect, { raw = false, size = 0, x = NaN, y = NaN, keep = false, info = undefined as Info | undefined, clean = false } = {}) {
    const w = size || clamp(this.w * 0.105, 78, 156) * (0.78 + Math.random() * 0.5)
    const k = raw ? ((img as HTMLImageElement).naturalHeight || img.height || 1) / ((img as HTMLImageElement).naturalWidth || img.width || 1) : 1.13
    const h = w * k
    const [px, py] = x === x ? [x, y] : this.place(w, h)
    const it: Thing = { img, info, x: px, y: py, w, h, raw, keep, clean, turn: (Math.random() - 0.5) * 0.9 }
    this.flights.push({ it, t: 0, x: from.left + from.width / 2, y: from.top + from.height / 2, w: from.width, spin: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 4) })
  }
  /** Where everything lies, newest last. The files are on the site anyway, so this is all there is to remember. `name` may shorten an address or refuse it. */
  pack(max: number, name: (src: string) => string | undefined): Packed[] {
    const all = [...this.things, ...this.loose.map((l) => l.it), ...this.flights.map((f) => f.it)].flatMap((t): Packed[] => {
      const src = t.img instanceof HTMLImageElement ? name(t.img.src) : undefined
      if (!src) return []
      const p: Packed = [src, +(t.x / this.w).toFixed(3), +(t.y / this.h).toFixed(3), Math.round(t.w), +t.turn.toFixed(2), (t.raw ? 1 : 0) + (t.keep ? 2 : 0) + (t.clean ? 4 : 0)]
      if (t.raw && t.info) p.push(t.info)
      return [p]
    })
    const list = [...this.waiting, ...all]
    let over = list.length - max
    return list.filter((p) => p[5] & 2 || over-- <= 0)
  }
  /** Puts them back without a show, the ones on top first. Whatever is made in the meantime lands above them. */
  async unpack(list: Packed[], load: (src: string) => HTMLImageElement | undefined, info: (p: Packed) => Info | undefined) {
    this.waiting = list
    while (this.waiting.length) {
      const some = this.waiting.slice(-10)
      const imgs = some.map((p) => load(p[0]))
      await Promise.allSettled(imgs.map((i, k) => (some[k][5] & 1 ? i?.decode() : i && Promise.all([fetched(i.src), i.complete || i.decode()]))))
      if (!this.waiting.includes(some[0])) return // The table has been cleared since.
      this.waiting = this.waiting.slice(0, -some.length)
      this.things.unshift(...some.flatMap((p, i): Thing[] => {
        const img = imgs[i]
        if (!img?.naturalWidth) return []
        const raw = !!(p[5] & 1)
        return [{ img, info: info(p), x: p[1] * this.w, y: p[2] * this.h, w: p[3], h: p[3] * (raw ? img.naturalHeight / img.naturalWidth : 1.13), turn: p[4], raw, keep: !!(p[5] & 2), clean: !!(p[5] & 4) }]
      }))
      this.lay()
    }
  }
  /** The topmost thing at a point of the page. */
  hit(x: number, y: number) {
    return [...this.things].reverse().find((t) => {
      const c = Math.cos(-t.turn)
      const s = Math.sin(-t.turn)
      const [dx, dy] = [x - t.x, y - t.y]
      return Math.abs(dx * c - dy * s) < t.w / 2 && Math.abs(dx * s + dy * c) < t.h / 2
    })
  }
  take(it: Thing) {
    this.things = this.things.filter((t) => t !== it)
    if (this.hover === it) this.hover = undefined
    this.lay()
  }
  // ---------------------------------------------------------------- in the hand
  /** Picks a picture up at this point. It hangs from the finger and swings. */
  grab(it: Thing, x: number, y: number) {
    this.things = this.things.filter((t) => t !== it)
    this.hover = undefined
    const [c, s] = [Math.cos(-it.turn), Math.sin(-it.turn)]
    const [dx, dy] = [it.x - x, it.y - y]
    // Whatever lies underneath already is not in the way.
    this.loose.push({ it, held: true, gx: dx * c - dy * s, gy: dx * s + dy * c, vx: 0, vy: 0, spin: 0, lift: 0, met: new Set(this.things.filter((t) => Math.hypot(t.x - it.x, t.y - it.y) < (t.w + it.w) * 0.6)), tries: 0 })
    this.trail = [[x, y, performance.now()]]
    this.lay()
  }
  drag(x: number, y: number) {
    const now = performance.now()
    const [px, py] = this.trail.at(-1) ?? [x, y]
    this.trail = [...this.trail.filter((t) => now - t[2] < 90), [x, y, now]]
    for (const l of this.loose) {
      if (!l.held) continue
      const [c, s] = [Math.cos(l.it.turn), Math.sin(l.it.turn)]
      const [rx, ry] = [l.gx * c - l.gy * s, l.gx * s + l.gy * c]
      // The hand pulls at the grip, the rest lags behind.
      l.spin = clamp(l.spin - ((rx * (y - py) - ry * (x - px)) / l.it.w ** 2) * 9, -12, 12)
    }
  }
  release() {
    const [a, b] = [this.trail[0], this.trail.at(-1)]
    // Whoever holds still before letting go puts it down.
    const ms = a && b ? Math.max(16, b[2] - a[2]) : 1
    const fast = a && b && performance.now() - b[2] < 70
    for (const l of this.loose) {
      if (!l.held) continue
      l.held = false
      if (!fast) continue
      l.vx = ((b[0] - a[0]) / ms) * 1000
      l.vy = ((b[1] - a[1]) / ms) * 1000
      const k = Math.min(1, 3400 / (Math.hypot(l.vx, l.vy) || 1))
      l.vx *= k
      l.vy *= k
      l.spin += (l.vx / 900) * (Math.random() * 0.8 + 0.4)
    }
    this.trail = []
  }
  get holding() {
    return this.loose.some((l) => l.held)
  }
  private slide(dt: number) {
    const [mx, my] = this.trail.at(-1) ?? [0, 0]
    for (const l of [...this.loose]) {
      const t = l.it
      t.turn += l.spin * dt
      if (l.held) {
        l.spin *= Math.exp(-5 * dt)
        const [c, s] = [Math.cos(t.turn), Math.sin(t.turn)]
        t.x = mx + l.gx * c - l.gy * s
        t.y = my + l.gx * s + l.gy * c
        l.lift += (1 - l.lift) * Math.min(1, dt * 14)
        continue
      }
      const v = Math.hypot(l.vx, l.vy)
      const slow = Math.max(0, v - 160 * dt) / (v || 1) * Math.exp(-0.95 * dt)
      l.vx *= slow
      l.vy *= slow
      l.spin *= Math.exp(-(v < 60 ? 6 : 0.9) * dt)
      t.x += l.vx * dt
      t.y += l.vy * dt
      l.lift += (clamp(v / 900, 0, 0.9) - l.lift) * Math.min(1, dt * 9)
      // Four walls. The top one is the line with the numbers.
      const [c, s] = [Math.abs(Math.cos(t.turn)), Math.abs(Math.sin(t.turn))]
      const [ex, ey] = [((t.w * c + t.h * s) / 2) * 0.94, ((t.w * s + t.h * c) / 2) * 0.94]
      const hit = (speed: number, along: number) => {
        l.spin = l.spin * -0.35 + clamp(along / 260, -7, 7)
        if (Math.abs(speed) > 90) this.knock(Math.min(1, Math.abs(speed) / 1800))
      }
      if ((t.x < ex && l.vx < 0) || (t.x > this.w - ex && l.vx > 0)) (hit(l.vx, t.x < ex ? l.vy : -l.vy), (l.vx *= -0.74))
      if ((t.y < 34 + ey && l.vy < 0) || (t.y > this.h - ey && l.vy > 0)) (hit(l.vy, t.y > this.h - ey ? l.vx : -l.vx), (l.vy *= -0.74))
      if (v > 260) this.bump(l)
      if (v < 16 && Math.abs(l.spin) < 0.25 && l.lift < 0.04) this.rests(l)
    }
  }
  /** A fast one pushes away what it meets, once. */
  private bump(l: Loose) {
    if (this.loose.length > 14) return
    for (const t of this.things) {
      const [dx, dy] = [t.x - l.it.x, t.y - l.it.y]
      const d = Math.hypot(dx, dy) || 1
      if (l.met.has(t) || d > (t.w + l.it.w) * 0.4) continue
      l.met.add(t)
      const push = (l.vx * dx + l.vy * dy) / d
      if (push < 120) continue
      const [nx, ny] = [(dx / d) * push, (dy / d) * push]
      this.things = this.things.filter((x) => x !== t)
      this.loose.push({ it: t, held: false, gx: 0, gy: 0, vx: nx * 0.7, vy: ny * 0.7, spin: (Math.random() - 0.5) * 7, lift: 0.1, met: new Set([l.it, ...this.things.filter((o) => Math.hypot(o.x - t.x, o.y - t.y) < (o.w + t.w) * 0.4)]), tries: 0 })
      l.vx -= nx * 0.6
      l.vy -= ny * 0.6
      this.knock(Math.min(1, push / 1800))
      this.lay()
      return
    }
  }
  private rests(l: Loose) {
    const t = l.it
    // Nothing gets lost behind a window: it slides out on the nearest side.
    const r = this.front().find((b) => t.x > b.left && t.x < b.right && t.y > b.top && t.y < b.bottom)
    if (r && l.tries++ < 2) {
      const ways = [[r.left - 0, -1, 0], [this.w - r.right, 1, 0], [r.top - 34, 0, -1], [this.h - r.bottom, 0, 1]]
      const far = [t.x - r.left, r.right - t.x, t.y - r.top, r.bottom - t.y]
      const i = [0, 1, 2, 3].filter((k) => ways[k][0] > t.w * 0.7).sort((a, b) => far[a] - far[b])[0]
      if (i !== undefined) {
        const v = 240 + far[i] * 2
        l.vx = ways[i][1] * v
        l.vy = ways[i][2] * v
        return
      }
    }
    this.loose = this.loose.filter((x) => x !== l)
    this.things.push(t)
    this.lay()
  }
  /** Whatever is still moving counts as lying there. */
  private calm() {
    this.things.push(...this.loose.map((l) => l.it))
    this.loose = []
  }
  /** Every picture on the table disappears into one point. */
  suck(x: number, y: number) {
    this.calm()
    this.waiting = []
    const go = this.things.filter((t) => !t.keep)
    this.things = this.things.filter((t) => t.keep)
    this.sucked.push(...go.map((it, i) => ({ it, t: -i * 0.045, x, y })))
    this.lay()
  }
  /** The table is tipped over. */
  tip() {
    this.calm()
    this.waiting = []
    this.leaving.push(...this.things.map((it) => ({ it, t: -Math.random() * 0.9 })))
    this.things = []
    this.flights = []
    this.lay()
  }
  /** A picture that can be seen right now. */
  some() {
    const front = this.front()
    const list = this.things.filter((t) => t.info && !t.raw && !front.some((r) => t.x > r.left && t.x < r.right && t.y > r.top && t.y < r.bottom) && this.hit(t.x, t.y) === t)
    return list[Math.floor(Math.random() * list.length)]
  }
  private lay() {
    this.r.setTransform(1, 0, 0, 1, 0, 0)
    this.r.clearRect(0, 0, this.rest.width, this.rest.height)
    for (const t of this.things) if (t !== this.hover) this.card(this.r, t)
    this.dirty = true
  }
  private card(g: CanvasRenderingContext2D, t: Thing, x = t.x, y = t.y, scale = 1, turn = t.turn, lift = 0) {
    const w = t.w * scale
    const h = t.h * scale
    g.save()
    g.setTransform(this.dpr, 0, 0, this.dpr, x * this.dpr, y * this.dpr)
    g.rotate(turn)
    const k = this.dpr
    if (lift > 0.02) {
      g.shadowColor = '#17131a47'
      g.shadowBlur = (5 + lift * 16) * k
      g.shadowOffsetY = (2 + lift * 16) * k
    }
    if (t.raw) {
      const step = Math.ceil(t.w / 100) * 100
      const e = (EDGE * w) / step
      const ready = lift <= 0.02 && (t.img instanceof HTMLCanvasElement || t.img.naturalWidth > 0)
      if (ready) g.drawImage(cutout(t.img, step, (t.h * step) / t.w, k), -w / 2 - e, -h / 2 - e, w + e * 2, h + e * 2)
      else g.drawImage(t.img, -w / 2, -h / 2, w, h)
    } else {
      const m = w * 0.055
      if (lift > 0.02) {
        g.fillStyle = '#fff'
        g.beginPath()
        g.roundRect(-w / 2, -h / 2, w, h, w * 0.06)
        g.fill()
        g.shadowColor = 'transparent'
      } else {
        const e = (EDGE * w) / PAPER
        g.drawImage(sheet(k), -w / 2 - e, -h / 2 - e, w + e * 2, h + e * 2)
      }
      const inner = w - 2 * m
      g.drawImage(mini(t.img), -w / 2 + m, -h / 2 + m, inner, inner)
    }
    g.restore()
  }
  step(dt: number) {
    if (this.flights.length + this.leaving.length + this.sucked.length + this.loose.length === 0 && !this.dirty) return
    this.slide(dt)
    for (const f of this.flights) f.t += dt / 0.6
    const landed = this.flights.filter((f) => f.t >= 1)
    if (landed.length) {
      this.flights = this.flights.filter((f) => f.t < 1)
      for (const { it } of landed) {
        this.things.push(it)
        this.card(this.r, it)
        this.land()
      }
      let over = this.things.length - this.limit
      if (over > 0) {
        const off = this.things.filter((t) => !t.keep && over-- > 0)
        this.things = this.things.filter((t) => !off.includes(t))
        this.leaving.push(...off.map((it) => ({ it, t: 0 })))
        this.lay()
      }
    }
    for (const l of this.leaving) l.t += dt
    this.leaving = this.leaving.filter((l) => l.t < 1.1)
    for (const s of this.sucked) s.t += dt / 0.55
    this.sucked = this.sucked.filter((s) => s.t < 1)
    this.dirty = false
    this.draw()
  }
  look(it: Thing | undefined) {
    if (it === this.hover || (it && this.holding)) return
    this.hover = it
    this.lay() // The one in the hand is not on the table.
  }
  private draw() {
    const g = this.g
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, this.canvas.width, this.canvas.height)
    g.drawImage(this.rest, 0, 0)
    for (const l of this.leaving) {
      const t = Math.max(0, l.t)
      this.card(g, l.it, l.it.x, l.it.y - 180 * t + 1500 * t * t, 1, l.it.turn + t * 2)
    }
    for (const { it, t: s, x, y } of this.sucked) {
      const e = Math.max(0, s) ** 2.2
      this.card(g, it, it.x + (x - it.x) * e, it.y + (y - it.y) * e, 1 - e * 0.9, it.turn + e * 5)
    }
    if (this.hover) this.card(g, this.hover, undefined, undefined, 1.12, this.hover.turn * 0.6, 0.6)
    const up = this.loose.filter((l) => l.held || l.lift > 0.2)
    if (up.length || this.aired) {
      this.over.setTransform(1, 0, 0, 1, 0, 0)
      this.over.clearRect(0, 0, this.air.width, this.air.height)
      this.aired = up.length > 0
    }
    for (const l of this.loose) this.card(up.includes(l) ? this.over : g, l.it, undefined, undefined, 1 + l.lift * 0.14, undefined, l.lift)
    for (const f of this.flights) {
      const e = 1 - (1 - f.t) ** 2.4
      const up = Math.sin(Math.PI * f.t)
      const scale = (f.w / f.it.w) * (1 - e) + e + up * 0.18
      this.card(g, f.it, f.x + (f.it.x - f.x) * e, f.y + (f.it.y - f.y) * e - up * 46, scale, f.it.turn + f.spin * (1 - e), up)
    }
  }
}
