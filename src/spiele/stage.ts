// The console under every little game: one canvas, one hand, one noodle that burns down as the clock.
import { drum, letter, nope, plop, ready, slurp, tap as tick } from '../audio'
import { html, load, wait } from '../kit'
import { tr } from '../lang'

/** Whoever plays: mouse, finger, arrow keys or Kai. Places in canvas pixels, speeds in pixels a second. */
export type Hand = { x: number; y: number; dx: number; dy: number; vx: number; vy: number; down: boolean; tap: boolean; up: boolean; seen: boolean; touch: boolean; held: number; dir: '' | 'l' | 'r' | 'u' | 'd' }
export type Aim = [x: number, y: number, down?: boolean, dir?: Hand['dir']]
export type Scene = { step(dt: number): void; draw(): void; /** What a good player would do right now. */ bot(): Aim }
/** What the twist of an order does to the picture. */
export type Mood = '' | 'regen' | 'dunkel' | 'wasser' | 'oma' | 'werbung' | 'grau' | 'herz' | 'schnee'
export type How = {
  /** 1 is normal speed. */
  tempo?: number
  mood?: Mood
  /** Sold before it was finished: some pictures are still missing. */
  bare?: boolean
  /** Kai plays, this well (0 to 1). */
  bot?: number
  /** Somebody touches the game while Kai is playing. */
  meddle?: () => void
  /** No sound, for the small screen. */
  mute?: boolean
  /** The first time: everybody gets a moment longer to read. */
  teach?: boolean
}
export type Round = { done: Promise<boolean>; stop(): void; /** A line about how it went. */ note: string; /** Where a good player would point, for the test script. */ aim(touch?: boolean): Aim; secs: number }
export type Micro = { id: string; ask: string; make(box: HTMLElement, level: number, how?: How): Round }
type Put = { r?: number; sx?: number; sy?: number; flip?: boolean; a?: number; ax?: number; ay?: number; crop?: [number, number, number, number]; tint?: string }
type Write = { color?: string; edge?: string; fat?: boolean; w?: number; r?: number; a?: number; left?: boolean; weight?: number }
type Bit = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; t: number; life: number; g: number; color: string; img?: string; round: boolean }
type Label = { x: number; y: number; text: string; t: number; size: number; color: string; ink: string }

const src = (n: string) => (n[0] === '/' ? n : `/cut/${n}.webp`)
const tints = new Map<string, HTMLCanvasElement>()
/** The same cutout in another colour. */
function tinted(n: string, color: string) {
  const i = load(src(n))
  const k = n + color
  let c = tints.get(k)
  if (c || !i.naturalWidth) return c ?? i
  c = document.createElement('canvas')
  c.width = i.naturalWidth
  c.height = i.naturalHeight
  const x = c.getContext('2d')!
  x.drawImage(i, 0, 0)
  x.globalCompositeOperation = 'multiply'
  x.fillStyle = color
  x.fillRect(0, 0, c.width, c.height)
  x.globalCompositeOperation = 'destination-in'
  x.drawImage(i, 0, 0)
  tints.set(k, c)
  return c
}
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const between = (a: number, b: number) => a + Math.random() * (b - a)
export const far = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by)
/** Overshoots a little at the end. */
export const back = (p: number) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2

export class Stage {
  c: CanvasRenderingContext2D
  w = 0
  h = 0
  /** A hundredth of the shorter side. Everything is measured in it. */
  u = 1
  /** Seconds since the start, and what is left. */
  t = 0
  left = 0
  level: number
  /** 0 for the first level, 1 for the ninth and everything after. */
  hard: number
  over = false
  won = false
  note = ''
  hand: Hand = { x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, down: false, tap: false, up: false, seen: false, touch: false, held: 0, dir: '' }
  private bits: Bit[] = []
  private labels: Label[] = []
  private jolt = 0
  private still = 0
  private ending = 0
  private how: How
  private finish: (ok: boolean) => void = () => {}
  constructor(c: CanvasRenderingContext2D, level: number, how: How) {
    this.c = c
    this.level = level
    this.hard = clamp((level - 1) / 8)
    this.how = how
  }
  get portrait() { return this.h > this.w * 1.1 }
  win(note = '') { this.end(true, note) }
  lose(note = '') { this.end(false, note) }
  private end(ok: boolean, note: string) {
    if (this.over) return
    this.over = true
    this.won = ok
    this.note = note
    this.ending = 1.15
    if (!this.how.mute) ok ? ready() : nope()
    this.finish(ok)
  }
  onEnd(f: (ok: boolean) => void) { this.finish = f }
  /** Sound, unless the game runs on the small screen. */
  play(f: () => unknown) { if (!this.how.mute) f() }

  // ---------------------------------------------------------------- drawing
  /** A cutout by its height, held by its middle. */
  put(n: string, x: number, y: number, h: number, o: Put = {}) {
    const i = load(src(n))
    const c = this.c
    const [px, py, pw, ph] = o.crop ?? [0, 0, 1, 1]
    const iw = (i.naturalWidth || 100) * pw
    const ih = (i.naturalHeight || 100) * ph
    const w = (h * iw) / ih
    c.save()
    c.translate(x, y)
    if (o.r) c.rotate(o.r)
    c.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1)
    if (o.a !== undefined) c.globalAlpha *= clamp(o.a)
    const ax = -w * (o.ax ?? 0.5)
    const ay = -h * (o.ay ?? 0.5)
    if (this.how.bare && missing(n)) {
      c.fillStyle = '#d7d5cf'
      c.strokeStyle = '#8b8780'
      c.lineWidth = Math.max(1, this.u * 0.5)
      c.setLineDash([this.u * 1.6, this.u * 1.2])
      c.fillRect(ax, ay, w, h)
      c.strokeRect(ax, ay, w, h)
      c.setLineDash([])
      if (o.flip) c.scale(-1, 1)
      this.write(tr('Bild\nfolgt', 'Image\npending'), o.flip ? -(ax + w / 2) : ax + w / 2, ay + h / 2, Math.min(w * 0.24, h * 0.26), { color: '#55514b' })
    } else if (i.naturalWidth) c.drawImage(o.tint ? tinted(n, o.tint) : i, px * i.naturalWidth, py * i.naturalHeight, iw, ih, ax, ay, w, h)
    c.restore()
    return w
  }
  /** A soft shadow on the floor. */
  shade(x: number, y: number, w: number, a = 0.2) {
    const c = this.c
    c.fillStyle = `rgba(23,19,26,${a})`
    c.beginPath()
    c.ellipse(x, y, w / 2, w * 0.09, 0, 0, 7)
    c.fill()
  }
  /** Text on one or more lines, never wider than o.w. */
  write(text: string, x: number, y: number, size: number, o: Write = {}) {
    const c = this.c
    const lines = text.split('\n')
    const font = (s: number) => (o.fat ? `400 ${s}px "Bagel Fat One", sans-serif` : `${o.weight ?? 800} ${s}px "Schibsted Grotesk Variable", sans-serif`)
    c.save()
    c.translate(x, y)
    if (o.r) c.rotate(o.r)
    if (o.a !== undefined) c.globalAlpha *= clamp(o.a)
    c.font = font(size)
    if (o.w) {
      const wide = Math.max(...lines.map((l) => c.measureText(l).width))
      if (wide > o.w) c.font = font((size *= o.w / wide))
    }
    c.textAlign = o.left ? 'left' : 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    for (const [i, l] of lines.entries()) {
      const ly = (i - (lines.length - 1) / 2) * size * 1.08
      if (o.edge) {
        c.strokeStyle = o.edge
        c.lineWidth = size * 0.24
        c.strokeText(l, 0, ly)
      }
      c.fillStyle = o.color ?? '#17131a'
      c.fillText(l, 0, ly)
    }
    c.restore()
    return size
  }
  box(x: number, y: number, w: number, h: number, color: string, r = this.u * 2, shadow = true) {
    const c = this.c
    if (shadow) {
      c.fillStyle = '#17131a26'
      c.beginPath()
      c.roundRect(x, y + this.u * 0.9, w, h, r)
      c.fill()
    }
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  /** Wall and floor. */
  room(wall: string, floor: string, y: number) {
    const m = this.u * 6 // the picture may shake
    this.c.fillStyle = wall
    this.c.fillRect(-m, -m, this.w + m * 2, y + m)
    this.c.fillStyle = floor
    this.c.fillRect(-m, y, this.w + m * 2, this.h - y + m)
  }

  // ---------------------------------------------------------------- feeling
  shake(n = 1) { this.jolt = Math.max(this.jolt, n) }
  /** Everything holds its breath for a moment. */
  freeze(ms = 70) { this.still = Math.max(this.still, ms / 1000) }
  burst(x: number, y: number, n = 14, o: { color?: string | string[]; img?: string; v?: number; size?: number; g?: number; round?: boolean; up?: number; life?: number } = {}) {
    const u = this.u
    for (let i = 0; i < n && this.bits.length < 260; i++) {
      const a = Math.random() * 7
      const v = (o.v ?? 60) * u * between(0.35, 1)
      const list = o.color ?? ['#f0341a', '#ffd400', '#fffdf6', '#17131a']
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 20) * u, r: a, vr: between(-9, 9), s: (o.size ?? 2.2) * u * between(0.6, 1.3), t: 0, life: (o.life ?? 0.9) * between(0.7, 1.2), g: (o.g ?? 130) * u, color: typeof list === 'string' ? list : list[i % list.length], img: o.img, round: !!o.round })
    }
  }
  /** A word somebody says, on a white label. */
  say(text: string, x: number, y: number, o: { size?: number; color?: string; ink?: string } = {}) {
    if (this.labels.length > 5) this.labels.shift()
    this.labels.push({ x, y, text, t: 0, size: (o.size ?? 5.2) * this.u, color: o.color ?? '#fffdf6', ink: o.ink ?? '#17131a' })
  }
  /** Moves particles and labels, says whether the scene may move. */
  tick(dt: number) {
    this.jolt *= Math.exp(-dt * 7)
    for (const b of this.bits) {
      b.t += dt
      b.vy += b.g * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.r += b.vr * dt
    }
    this.bits = this.bits.filter((b) => b.t < b.life)
    for (const l of this.labels) l.t += dt
    this.labels = this.labels.filter((l) => l.t < 1.5)
    if (this.still > 0) return ((this.still -= dt), false)
    return true
  }
  /** After the end the scene goes on for a breath. */
  gone(dt: number) { return this.over && (this.ending -= dt) <= 0 }
  begin() {
    const c = this.c
    const j = this.jolt * this.u
    c.translate(between(-j, j), between(-j, j))
  }
  over_() {
    const c = this.c
    for (const b of this.bits) {
      const a = clamp((b.life - b.t) * 5)
      if (b.img) this.put(b.img, b.x, b.y, b.s * 3, { r: b.r, a })
      else {
        c.save()
        c.translate(b.x, b.y)
        c.rotate(b.r)
        c.globalAlpha = a
        c.fillStyle = b.color
        if (b.round) (c.beginPath(), c.arc(0, 0, b.s * 0.6, 0, 7), c.fill())
        else c.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66)
        c.restore()
      }
    }
    for (const l of this.labels) {
      const p = back(clamp(l.t / 0.14))
      const a = clamp((1.5 - l.t) * 5)
      c.save()
      c.font = `800 ${l.size}px "Schibsted Grotesk Variable", sans-serif`
      const lines = l.text.split('\n')
      const w = Math.max(...lines.map((s) => c.measureText(s).width)) + l.size * 1.1
      const h = l.size * (0.75 + lines.length * 1.08)
      const x = clamp(l.x, w / 2 + this.u, this.w - w / 2 - this.u)
      const y = Math.max(h, l.y - l.t * this.u * 5)
      c.translate(x, y)
      c.scale(p, p)
      c.globalAlpha = a
      this.box(-w / 2, -h / 2, w, h, l.color, l.size * 0.45)
      this.write(l.text, 0, l.size * 0.04, l.size, { color: l.ink })
      c.restore()
    }
  }
}
const missing = (n: string) => [...n].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 5 < 2

// ---------------------------------------------------------------- what the twist does to the picture
function weather(g: Stage, m: Mood) {
  const { c, w, h, u, t } = g
  if (m === 'regen') {
    c.fillStyle = '#26406014'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#ffffffb0'
    c.lineWidth = u * 0.35
    c.beginPath()
    for (let i = 0; i < 46; i++) {
      const x = ((i * 97.3 + t * 9) % 113) / 100
      const y = ((i * 53.7) / 100 + t * (1.5 + (i % 5) * 0.2)) % 1.1
      c.moveTo(x * w, y * h)
      c.lineTo(x * w - u, y * h + u * 6)
    }
    c.stroke()
  } else if (m === 'dunkel') {
    const x = g.hand.seen ? g.hand.x : w / 2
    const y = g.hand.seen ? g.hand.y : h / 2
    const l = c.createRadialGradient(x, y, u * 18, x, y, u * 62)
    l.addColorStop(0, '#0a071000')
    l.addColorStop(1, '#0a0710d0')
    c.fillStyle = l
    c.fillRect(0, 0, w, h)
  } else if (m === 'wasser') {
    c.fillStyle = '#0a6ea84d'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#ffffffa0'
    c.lineWidth = u * 0.4
    for (let i = 0; i < 16; i++) {
      const y = 1.05 - ((i * 0.137 + t * (0.1 + (i % 4) * 0.05)) % 1.1)
      c.beginPath()
      c.arc((((i * 61) % 100) / 100) * w + Math.sin(t * 2 + i) * u * 2, y * h, u * (0.8 + (i % 4) * 0.7), 0, 7)
      c.stroke()
    }
  } else if (m === 'oma') {
    const p = clamp(Math.sin(t * 0.9 - 0.4) * 2.4, 0, 1)
    g.put('sp-oma', w - u * 11, h * 0.36 + (1 - back(p)) * u * 8, u * 34, { r: -0.5, a: p })
    if (p > 0.95) g.write(tr('Iss was!', 'Eat something!'), w - u * 23, h * 0.36 + u * 20, u * 5, { edge: '#fffdf6' })
  } else if (m === 'werbung') {
    // Slides in once the explanation is gone, and again when it feels ignored.
    const bh = u * 10
    const y = u * 3 - (1 - back(clamp(Math.sin(t * 1.2 - 2.9) * 5, 0, 1))) * u * 18
    if (y < -bh) return
    g.box(w / 2 - u * 40, y, u * 80, bh, '#fffdf6', u)
    g.put('nose', w / 2 - u * 34, y + bh / 2, bh * 0.8)
    g.write(tr('Nasen. Jetzt 2 zum Preis von 3.', 'Noses. 2 for the price of 3.'), w / 2 + u * 3, y + bh * 0.6, u * 4, { w: u * 58 })
    g.write(tr('Anzeige', 'Ad'), w / 2 + u * 33, y + u * 2.4, u * 2.4, { color: '#5b5361' })
  } else if (m === 'grau') {
    c.save()
    c.globalCompositeOperation = 'saturation'
    c.fillStyle = '#888'
    c.fillRect(0, 0, w, h)
    c.restore()
  } else if (m === 'herz') {
    for (let i = 0; i < 9; i++) {
      const y = 1.1 - ((i * 0.21 + t * (0.14 + (i % 3) * 0.05)) % 1.2)
      g.put('pout', (((i * 37) % 100) / 100) * w, y * h, u * 6, { r: Math.sin(t * 2 + i) * 0.4, a: 0.55 })
    }
  } else if (m === 'schnee') {
    c.fillStyle = '#ffffffe0'
    for (let i = 0; i < 44; i++) {
      c.beginPath()
      c.arc((((i * 71.3) % 100) / 100) * w + Math.sin(t + i) * u * 3, (((i * 0.077 + t * (0.12 + (i % 5) * 0.04)) % 1.05)) * h, u * (0.4 + (i % 3) * 0.35), 0, 7)
      c.fill()
    }
  }
}

/** The clock: a mouth sucks in one long noodle. */
function noodle(g: Stage, p: number) {
  const { c, w, h, u, t } = g
  const y = h - u * 6
  const x0 = u * 9
  const x1 = x0 + (w - u * 18) * p
  c.lineCap = 'round'
  for (const [width, color] of [[2.6, '#fffdf6'], [1.5, p < 0.25 ? '#f0341a' : '#f0b429']] as const) {
    c.strokeStyle = color
    c.lineWidth = u * width
    c.beginPath()
    c.moveTo(x0, y)
    for (let x = x0; x < x1; x += u * 2) c.lineTo(x, y + Math.sin(x / (u * 4) + t * 16) * u * 0.9 * clamp((x - x0) / (u * 12)))
    c.stroke()
  }
  g.put('mouth', u * 6, y, u * (11 + Math.sin(t * 24) * 0.4), { crop: [0.5, 0, 0.5, 0.5] })
}

type Def = {
  id: string
  /** One to three words. */
  ask: string
  /** How it is played, small, only for the first moments. */
  hint: string
  secs: number
  /** Whoever survives until the end has won. */
  survive?: boolean
  pics: string[]
  /** The line if the time is up. */
  late?: string
  start(g: Stage): Scene
}
/** A little game after the common pattern. */
export const micro = (d: Def): Micro => ({
  id: d.id,
  ask: d.ask,
  make(box, level, how = {}) {
    const canvas = document.createElement('canvas')
    canvas.className = 'sm-canvas'
    const ask = html(`<div class="sm-ask"><b>${d.ask}</b><span>${d.hint}</span></div>`)
    box.append(canvas, ask)
    const c = canvas.getContext('2d')!
    const g = new Stage(c, level, how)
    const tempo = how.tempo ?? 1
    const secs = d.secs * (1 - g.hard * 0.12)
    g.left = secs
    let scene: Scene | undefined
    let raf = 0
    let last = 0
    let alive = true
    /** Nothing moves while the order is being read. */
    let read = how.bot !== undefined ? 0.7 : how.teach ? 1.9 : 0.95
    let beat = 0
    let human = 0
    let slow = 0
    const keys = new Set<string>()
    const target = { x: 0, y: 0, down: false }
    let held = false
    const pend = { tap: false, up: false, dir: '' as Hand['dir'] }
    let swipe: { x: number; y: number } | undefined
    const dpr = Math.min(2, devicePixelRatio || 1)
    const size = () => {
      const w = box.clientWidth
      const h = box.clientHeight
      if (!w || !h || (w === g.w && h === g.h)) return
      canvas.width = w * dpr
      canvas.height = h * dpr
      const [kx, ky] = g.w ? [w / g.w, h / g.h] : [1, 1]
      g.w = w
      g.h = h
      g.u = Math.min(w, h) / 100
      if (g.hand.seen) (g.hand.x *= kx, g.hand.y *= ky)
      else (target.x = g.hand.x = w / 2, target.y = g.hand.y = h * 0.6)
      box.style.setProperty('--u', g.u + 'px')
      box.style.setProperty('--hint', h / 2 + g.u * 8 - Math.max(38, g.u * 6) + 'px')
    }
    size()
    const place = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      target.x = ((e.clientX - r.left) * g.w) / r.width
      target.y = ((e.clientY - r.top) * g.h) / r.height
      g.hand.touch = e.pointerType === 'touch'
    }
    const press = (e: PointerEvent) => {
      e.preventDefault()
      if (how.bot !== undefined) (human = 0.7, how.meddle?.())
      canvas.setPointerCapture?.(e.pointerId)
      place(e)
      // A tap jumps, it does not swipe across the picture.
      Object.assign(g.hand, { x: target.x, y: target.y, seen: true })
      target.down = pend.tap = true
      swipe = { x: target.x, y: target.y }
    }
    const move = (e: PointerEvent) => {
      if (how.bot !== undefined && human <= 0) return
      if (!g.hand.seen) (place(e), Object.assign(g.hand, { x: target.x, y: target.y, seen: true }))
      place(e)
      if (swipe && target.down) {
        const x = target.x - swipe.x
        const y = target.y - swipe.y
        if (Math.hypot(x, y) > g.u * 9) (pend.dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : y > 0 ? 'd' : 'u', swipe = undefined)
      }
    }
    const lift = () => {
      if (target.down) pend.up = true
      target.down = false
      swipe = undefined
    }
    const dirs: Record<string, Hand['dir']> = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }
    const key = (e: KeyboardEvent) => {
      if (how.bot !== undefined || !(e.key in dirs || e.key === ' ' || e.key === 'Enter')) return
      e.preventDefault()
      e.stopPropagation()
      const on = e.type === 'keydown'
      if (on && e.repeat) return
      g.hand.seen = true
      if (e.key in dirs) {
        if (on) (keys.add(e.key), (pend.dir = dirs[e.key]))
        else keys.delete(e.key)
      } else if (on) (target.down = pend.tap = true)
      else (target.down = false, pend.up = true)
    }
    canvas.addEventListener('pointerdown', press)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', lift)
    canvas.addEventListener('pointercancel', lift)
    addEventListener('keydown', key, true)
    addEventListener('keyup', key, true)
    const see = new ResizeObserver(size)
    see.observe(box)

    let ok: (won: boolean) => void
    const done = new Promise<boolean>((r) => (ok = r))
    const stop = () => {
      if (!alive) return
      alive = false
      cancelAnimationFrame(raf)
      see.disconnect()
      removeEventListener('keydown', key, true)
      removeEventListener('keyup', key, true)
      ask.remove() // The last picture stays until somebody clears the box.
      ok(g.won)
    }
    g.onEnd((won) => {
      round.note = g.note
      if (won) g.play(() => plop(6))
    })
    const kai = { x: 0, y: 0, down: false, dir: '' as Hand['dir'], wrong: 0 }
    const frame = (now: number) => {
      if (!alive) return
      raf = requestAnimationFrame(frame)
      if (!last) return void (last = now)
      let dt = Math.min(0.034, Math.max(0, now - last) / 1000) * tempo
      last = now
      if (!scene || !g.w) return
      if (g.over && slow < 0.25) (slow += dt, dt *= 0.45) // the last blow lands slowly
      const f = g.hand
      human -= dt
      if (how.bot !== undefined && human <= 0) {
        // Kai's hand is quick but not magic.
        const [x, y, down = false, dir = ''] = scene.bot()
        kai.wrong = Math.max(0, kai.wrong - dt)
        const wob = (1 - how.bot) * g.u * 26
        const tx = x + Math.sin(g.t * 3.1) * wob
        const ty = y + Math.cos(g.t * 2.3) * wob
        const d = far(f.x, f.y, tx, ty)
        const go = Math.min(d, g.u * 230 * dt)
        if (d > 0.01) (target.x = f.x + ((tx - f.x) / d) * go, target.y = f.y + ((ty - f.y) / d) * go)
        const want = down && (kai.down || d < g.u * 5)
        if (want && !kai.down) pend.tap = true
        if (!want && kai.down) pend.up = true
        target.down = kai.down = want
        if (dir && dir !== kai.dir) pend.dir = dir
        kai.dir = dir
        f.seen = true
      }
      if (keys.size) {
        const v = g.u * 95 * dt
        target.x = clamp(f.x + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * v, 0, g.w)
        target.y = clamp(f.y + ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * v, 0, g.h)
      }
      f.dx = target.x - f.x
      f.dy = target.y - f.y
      f.x = target.x
      f.y = target.y
      const k = 1 - Math.exp(-dt * 22)
      f.vx += (f.dx / Math.max(dt, 0.004) - f.vx) * k
      f.vy += (f.dy / Math.max(dt, 0.004) - f.vy) * k
      f.tap = pend.tap && !g.over
      f.up = pend.up
      f.dir = g.over ? '' : pend.dir
      f.down = (target.down || pend.tap) && !g.over
      f.held = f.down ? (f.tap ? 0 : f.held + dt) : f.held
      pend.tap = pend.up = false
      pend.dir = ''
      if (read > 0) {
        read -= dt
        if (read <= 0) (ask.classList.add('off'), g.play(() => plop(5)))
        // A tap on the sign puts it away.
        if (f.tap && read < (how.teach ? 1.5 : 0.7)) read = Math.min(read, 0.01)
        f.tap = f.down = f.up = false
        f.dir = ''
        if (target.down) held = true
      } else if (g.tick(dt)) {
        if (held) (held = false, target.down && ((f.tap = f.down = true), (f.held = 0)))
        g.t += dt
        scene.step(dt)
        if (!g.over) {
          g.left -= dt
          const b = Math.ceil(g.left * 2)
          if (b !== beat && b > 0) (beat = b, g.play(() => (b <= 6 ? letter(12 - b) : drum(b))))
          if (g.left <= 0) d.survive ? g.win(g.note) : (g.play(slurp), g.lose(d.late ?? ''))
        }
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.save()
      g.begin()
      scene.draw()
      if (how.mood) weather(g, how.mood)
      g.over_()
      c.restore()
      noodle(g, clamp(g.left / secs))
      if (how.bot !== undefined || keys.size || (!f.touch && f.seen && usedKeys)) paw(g)
      if (keys.size) usedKeys = true
      if (g.gone(dt)) stop()
    }
    let usedKeys = false
    // Nobody plays with pictures that have not arrived yet.
    void Promise.race([Promise.all(['mouth', 'arm', ...d.pics].map((p) => load(src(p)).decode().catch(() => {}))), wait(1600)]).then(() => {
      if (!alive) return
      size()
      scene = d.start(g)
      ask.classList.add('on')
      g.play(() => tick())
      raf = requestAnimationFrame(frame)
    })
    const round: Round = { done, stop, note: '', secs, aim: (touch) => {
      const q = scene?.bot() ?? [g.w / 2, g.h / 2]
      // A finger in the air is not seen by the screen, so the script has to say where it is.
      if (touch && !target.down) [target.x, target.y] = q
      return q
    } }
    return round
  },
})
/** The hand that nobody sees otherwise: for arrow keys, and when Kai plays. */
function paw(g: Stage) {
  const s = g.hand.down ? 0.92 : 1
  g.put('arm', g.hand.x, g.hand.y, g.u * 62 * s, { ax: 0.42, ay: 0.01, r: -0.32 })
}
