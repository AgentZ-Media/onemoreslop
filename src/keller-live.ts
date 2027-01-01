// Everything in the cellar that moves: fans, current, steam, the street behind the window, the train, the rat.
import { load } from './kit'
import { cable, fans, good, ratio, sheet, type Box, type Plan, type Spot } from './keller-view'

type G = CanvasRenderingContext2D
/** A cable that something travels along. */
export class Wire {
  private len: number[] = [0]
  pts: [number, number][]
  color: string
  constructor(pts: [number, number][], color: string) {
    this.pts = pts
    this.color = color
    for (let i = 1; i < pts.length; i++) this.len.push(this.len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  }
  get length() { return this.len[this.len.length - 1] }
  at(d: number): [number, number] {
    let i = 1
    while (i < this.len.length - 1 && this.len[i] < d) i++
    const k = Math.min(1, Math.max(0, (d - this.len[i - 1]) / (this.len[i] - this.len[i - 1] || 1)))
    const [a, b] = [this.pts[i - 1], this.pts[i]]
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  }
  draw(g: G, thick: number) {
    // Corners are bent, not folded.
    const p = this.pts.flatMap((q, i): [number, number][] => {
      const [a, b] = [this.pts[i - 1], this.pts[i + 1]]
      if (!a || !b) return [q]
      const cut = (t: [number, number]): [number, number] => {
        const d = Math.hypot(t[0] - q[0], t[1] - q[1])
        const k = Math.min(0.5, 9 / d)
        return [q[0] + (t[0] - q[0]) * k, q[1] + (t[1] - q[1]) * k]
      }
      return [cut(a), q, cut(b)]
    })
    cable(g, p, thick, this.color)
  }
}
type Bit = { kind: 'steam' | 'dust' | 'heart' | 'spark' | 'snow' | 'drop' | 'cold'; x: number; y: number; vx: number; vy: number; age: number; life: number; size: number }
type Flight = { from: Box; to: Box; t: number; turn: number }

const soft = (() => {
  const [c, g] = sheet(64, 64)
  const l = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  l.addColorStop(0, '#ffffff')
  l.addColorStop(0.4, '#ffffff70')
  l.addColorStop(1, '#ffffff00')
  g.fillStyle = l
  g.fillRect(0, 0, 64, 64)
  return (color: string) => {
    const [d, k] = sheet(64, 64)
    k.drawImage(c, 0, 0)
    k.globalCompositeOperation = 'source-in'
    k.fillStyle = color
    k.fillRect(0, 0, 64, 64)
    return d
  }
})()
const puff = { steam: soft('#e9ded2'), dust: soft('#ffd9a0'), glow: soft('#ff5a1f'), warm: soft('#ffb347'), cold: soft('#bfe0ff'), green: soft('#5dff9b') }
const heart = (() => {
  const [c, g] = sheet(40, 40)
  g.scale(40 / 24, 40 / 24)
  g.fillStyle = '#ff3040'
  g.fill(new Path2D('M12 20.500S3 15 3 8.800A4.800 4.800 0 0 1 12 6.600a4.800 4.800 0 0 1 9 2.200c0 6.200-9 11.700-9 11.700z'))
  return c
})()
/** The fan in the middle of the photo that shows a card from the front, a little blurred because it turns. */
let blades: HTMLCanvasElement | undefined
function rotor() {
  const i = load('/cut/door-keller.webp')
  if (blades || !good(i)) return blades
  const [c, g] = sheet(96, 96)
  g.beginPath()
  g.arc(48, 48, 48, 0, 7)
  g.clip()
  const [w, h] = [i.naturalWidth, i.naturalHeight]
  const r = w * 0.318
  g.translate(48, 48)
  for (let k = 0; k < 5; k++) {
    g.globalAlpha = 1 / (k + 1)
    g.save()
    g.rotate((k - 2) * 0.07)
    g.drawImage(i, w * 0.5814 - r, h * 0.534 - r, r * 2, r * 2, -48, -48, 96, 96)
    g.restore()
  }
  return (blades = c)
}

export class Live {
  near: Spot[] = []
  /** Power comes in, likes go out. `flow` is 0 to 1 for each of the outgoing wires. */
  power: Wire[] = []
  out: { wire: Wire; flow: number }[] = []
  juice = 1
  heat = 0
  /** How far the window is open. */
  gap = 0
  night = false
  eyes = false
  pointer = { x: 0, y: 0 }
  hot?: { spot: Spot; blow: number }
  train?: { x: number; loaded: boolean; hurry: boolean }
  rat?: { x: number; dir: number; helmet: boolean; scared: boolean }
  jar = [0, 0, 0]
  jars?: Box
  flood = 0
  /** The power stations, with the place of their photo. */
  works: (Box & { id: string })[] = []
  private bits: Bit[] = []
  private flights: Flight[] = []
  private t = 0
  private spin = 0
  private walk = 0
  c: HTMLCanvasElement
  private g: G
  constructor(c: HTMLCanvasElement) {
    this.c = c
    this.g = c.getContext('2d')!
  }
  add(kind: Bit['kind'], x: number, y: number, n = 1, spread = 12) {
    for (let i = 0; i < n && this.bits.length < 170; i++) {
      const r = () => Math.random() - 0.5
      const b: Bit = { kind, x: x + r() * spread, y: y + r() * spread * 0.6, vx: r() * 14, vy: -20 - Math.random() * 20, age: 0, life: 1.6 + Math.random(), size: 10 + Math.random() * 16 }
      if (kind === 'heart') (b.size = 9 + Math.random() * 6), (b.vy = -44 - Math.random() * 30), (b.life = 0.9 + Math.random() * 0.4)
      if (kind === 'spark') (b.vx = r() * 260), (b.vy = -60 - Math.random() * 160), (b.life = 0.5 + Math.random() * 0.4), (b.size = 3)
      if (kind === 'snow') (b.vx = 60 + Math.random() * 150), (b.vy = 30 + Math.random() * 70), (b.life = 2.4 + Math.random() * 2), (b.size = 3 + Math.random() * 4)
      if (kind === 'cold') (b.vx = 90 + Math.random() * 120), (b.vy = 26 + Math.random() * 50), (b.life = 1.8), (b.size = 60 + Math.random() * 70)
      if (kind === 'dust') (b.vx = r() * 90), (b.vy = -8 - Math.random() * 20), (b.life = 0.7 + Math.random() * 0.5), (b.size = 12 + Math.random() * 18)
      this.bits.push(b)
    }
  }
  fly(from: Box, to: Box, n: number) {
    for (let i = 0; i < Math.min(n, 8) && this.flights.length < 24; i++) this.flights.push({ from, to, t: -i * 0.06, turn: Math.random() - 0.5 })
  }
  step(dt: number, p: Plan, scroll: number, view: number, dpr: number, calm: boolean) {
    const g = this.g
    this.t += dt
    const pace = this.juice >= 1 ? 1 : 0.12 + this.juice * 0.4
    if (!calm) this.spin += dt * (9 + this.heat * 5) * pace
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, this.c.width, this.c.height)
    g.scale(dpr, dpr)
    g.translate(0, -scroll)
    const seen = (y: number, h = 0) => y + h > scroll - 20 && y < scroll + view + 20

    if (seen(p.window.y, p.window.h)) this.street(p.window, dt, calm)
    this.turn(seen)
    if (this.jars && seen(this.jars.y, this.jars.h)) this.glass(this.jars)
    this.run(calm ? 0 : dt, seen, pace)
    for (const w of this.works) if (seen(w.y, w.h)) this.labour(w, calm ? 0 : dt)
    if (this.train) this.rails(p)
    if (this.rat) this.rodent(p)

    // Cards that move house walk there on their own legs.
    this.flights = this.flights.filter((f) => (f.t += dt / 0.55) < 1)
    const i = load('/cut/karte-hand.webp')
    for (const f of this.flights) {
      if (f.t < 0 || !good(i)) continue
      const e = 1 - (1 - f.t) ** 2
      const x = f.from.x + f.from.w / 2 + (f.to.x + f.to.w / 2 - f.from.x - f.from.w / 2) * e
      const y = f.from.y + f.from.h / 2 + (f.to.y + f.to.h / 2 - f.from.y - f.from.h / 2) * e - Math.sin(f.t * Math.PI) * 90
      const w = 74 * (1 - 0.3 * f.t)
      g.save()
      g.translate(x, y)
      g.rotate(f.turn * 0.7 + Math.sin(f.t * 30) * 0.12)
      g.drawImage(i, -w / 2, -w / 2, w, (w * i.naturalHeight) / i.naturalWidth)
      g.restore()
    }
    this.weather(dt)
    if (this.flood > 0.01) this.water(p, scroll, view)
  }
  private turn(seen: (y: number, h?: number) => boolean) {
    const g = this.g
    const r = ratio()
    const fan = rotor()
    for (const [n, s] of this.near.entries()) {
      const h = s.w / r
      if (!seen(s.y, h)) continue
      if (fan && s.on && s.w > 20) for (const [i, [x, y, a, b]] of fans.entries()) {
        g.save()
        g.translate(s.x + x * s.w, s.y + y * h)
        g.scale((a * s.w) / 48, (b * h) / 48)
        g.rotate(this.spin * (1 + ((n * 7 + i * 3) % 5) * 0.06) + n + i)
        g.drawImage(fan, -48, -48)
        g.restore()
        if (this.eyes && s.w > 40) this.eye(s.x + x * s.w, s.y + y * h, a * s.w * 0.62, n + i)
      }
      const hot = this.hot?.spot === s
      if (hot) {
        const k = (0.65 + 0.25 * Math.sin(this.t * 7)) * (1 - this.hot!.blow)
        g.save()
        g.globalCompositeOperation = 'lighter'
        g.globalAlpha = k
        g.drawImage(puff.glow, s.x - s.w * 0.45, s.y - h * 0.9, s.w * 1.9, h * 2.8)
        g.globalAlpha = k * 0.8
        g.drawImage(puff.warm, s.x - s.w * 0.05, s.y - h * 0.15, s.w * 1.1, h * 1.3)
        g.restore()
        if (Math.random() < 0.12) this.add('steam', s.x + s.w / 2, s.y, 1, s.w * 0.5)
      }
      // One little lamp per card: green works, orange waits.
      const on = s.on ? Math.sin(this.t * (3 + (n % 7)) + n * 2.1) > -0.4 : Math.sin(this.t * 2 + n) > 0.2
      if (on && s.w > 8) {
        const d = Math.max(4, s.w * 0.1)
        g.globalCompositeOperation = 'lighter'
        g.drawImage(s.on ? puff.green : puff.warm, s.x + s.w * 0.9 - d, s.y + h * 0.16 - d, d * 2, d * 2)
        g.globalCompositeOperation = 'source-over'
      }
    }
  }
  private eye(x: number, y: number, r: number, n: number) {
    const g = this.g
    const blink = Math.sin(this.t * 0.9 + n * 1.7) > 0.985 ? 0.1 : 1
    const a = Math.atan2(this.pointer.y - y, this.pointer.x - x)
    const e = load('/cut/eye.webp')
    if (!good(e)) return
    g.save()
    g.translate(x, y)
    g.scale(1, blink)
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.clip()
    g.drawImage(e, -r * 1.35 + Math.cos(a) * r * 0.35, -r * 1.35 + Math.sin(a) * r * 0.35, r * 2.7, r * 2.7)
    g.restore()
  }
  private run(dt: number, seen: (y: number) => boolean, pace: number) {
    const g = this.g
    g.globalCompositeOperation = 'lighter'
    const beads = (w: Wire, img: HTMLCanvasElement, gap: number, speed: number, size: number) => {
      const off = (this.t * speed) % gap
      for (let d = off; d < w.length; d += gap) {
        const [x, y] = w.at(d)
        if (seen(y)) g.drawImage(img, x - size / 2, y - size / 2, size, size)
      }
    }
    for (const w of this.power) beads(w, puff.warm, 92, 150 * pace, 17)
    for (const o of this.out) if (o.flow > 0) beads(o.wire, puff.glow, 74 - 46 * o.flow, 60 + 150 * o.flow, 15)
    g.globalCompositeOperation = 'source-over'
    for (const o of this.out) {
      const [x, y] = o.wire.pts[0]
      if (o.flow > 0 && dt && seen(y) && Math.random() < dt * (0.6 + o.flow * 3)) this.add('heart', x, y, 1, 10)
    }
  }
  /** Each source of power does what it does. */
  private labour(b: Box & { id: string }, dt: number) {
    const g = this.g
    const smoke = (x: number, y: number, often: number) => Math.random() < dt * often && this.add('steam', b.x + x * b.w, b.y + y * b.h, 1, 8)
    const shine = (img: HTMLCanvasElement, x: number, y: number, r: number, a: number) => {
      g.save()
      g.globalCompositeOperation = 'lighter'
      g.globalAlpha = a
      g.drawImage(img, b.x + x * b.w - r, b.y + y * b.h - r, r * 2, r * 2)
      g.restore()
    }
    if (b.id === 'kohle') (smoke(0.12, 0.2, 3), smoke(0.55, 0.08, 4), smoke(0.88, 0.16, 3))
    if (b.id === 'see') smoke(0.5, 0.35, 5)
    if (b.id === 'atom') shine(puff.green, 0.36, 0.5, b.w * 0.7, 0.4 + 0.25 * Math.sin(this.t * 2.6))
    if (b.id === 'sonne') shine(puff.warm, 0.5, 0.36, b.w * 0.95, 0.42 + 0.08 * Math.sin(this.t * 3))
    if (b.id === 'dose' && Math.random() < dt * 0.35) this.add('spark', b.x + b.w * 0.85, b.y + b.h * 0.14, 5, 6)
    if (b.id === 'gletscher') {
      const k = (this.t * 1.1) % 1
      g.fillStyle = '#9fdcf4'
      g.beginPath()
      g.arc(b.x + b.w * 0.585, b.y + b.h * (0.96 + k * k * 0.16), 2.6, 0, 7)
      g.fill()
    }
    if (b.id === 'hamster') {
      // The rungs fly past.
      g.save()
      g.beginPath()
      g.ellipse(b.x + b.w * 0.62, b.y + b.h * 0.45, b.w * 0.335, b.h * 0.42, -0.06, 0, 7)
      g.strokeStyle = '#ffffff8c'
      g.lineWidth = b.w * 0.045
      g.setLineDash([1.6, b.w * 0.07])
      g.lineDashOffset = -this.t * 160 * (this.juice < 1 ? 1.5 : 1)
      g.stroke()
      g.restore()
    }
  }
  /** One sees the street from below. Mostly shoes. */
  private street(b: Box, dt: number, calm: boolean) {
    const g = this.g
    g.save()
    g.beginPath()
    g.rect(b.x, b.y, b.w, b.h)
    g.clip()
    const sky = g.createLinearGradient(0, b.y, 0, b.y + b.h)
    sky.addColorStop(0, this.night ? '#0d1a3c' : '#8fb4d8')
    sky.addColorStop(1, this.night ? '#2c3a66' : '#dfe8ee')
    g.fillStyle = sky
    g.fillRect(b.x, b.y, b.w, b.h)
    if (this.night) {
      g.fillStyle = '#f6ecd0'
      g.beginPath()
      g.arc(b.x + b.w * 0.8, b.y + 20, 9, 0, 7)
      g.fill()
    }
    g.fillStyle = '#6a6660'
    g.fillRect(b.x, b.y + b.h - 15, b.w, 15)
    g.fillStyle = '#8a857c'
    g.fillRect(b.x, b.y + b.h - 15, b.w, 3)
    if (!calm) this.walk += dt * 34
    // Two pairs of legs and, now and then, a hand that walks by itself.
    for (const [i, [gap, coat, shoe]] of ([[0, '#2d3446', '#17130f'], [b.w * 1.9 + 60, '#6d4a33', '#7d1f16']] as const).entries()) {
      const x = b.x - 60 + ((this.walk * (i ? 0.8 : 1) + gap) % (b.w * 3.6 + 120))
      if (x > b.x + b.w + 50) continue
      for (const s of [0, Math.PI]) {
        const a = Math.sin(this.walk * 0.13 + s + i)
        const fx = x + a * 17
        const fy = b.y + b.h - 11 - Math.max(0, Math.cos(this.walk * 0.13 + s + i)) * 7
        g.strokeStyle = coat
        g.lineWidth = 12
        g.beginPath()
        g.moveTo(x, b.y - 24)
        g.lineTo(fx, fy - 8)
        g.stroke()
        g.fillStyle = shoe
        g.beginPath()
        g.ellipse(fx + 6, fy - 2, 13, 5, 0, 0, 7)
        g.fill()
      }
    }
    const hx = b.x - 40 + ((this.walk * 0.6 + b.w) % (b.w * 7))
    const hand = load('/cut/finger-c.webp')
    if (hx < b.x + b.w + 30 && good(hand)) g.drawImage(hand, hx, b.y + b.h - 50 - Math.abs(Math.sin(this.walk * 0.2)) * 5, 24, 40)
    g.restore()

    // The pane swings up when somebody pulls it.
    const o = this.gap
    const h = b.h * (1 - 0.86 * o)
    g.save()
    g.fillStyle = `rgba(214,232,240,${0.2 * (1 - o * 0.4)})`
    g.fillRect(b.x, b.y, b.w, h)
    g.fillStyle = '#ffffff30'
    g.beginPath()
    g.moveTo(b.x + b.w * 0.16, b.y)
    g.lineTo(b.x + b.w * 0.34, b.y)
    g.lineTo(b.x + b.w * 0.2, b.y + h)
    g.lineTo(b.x + b.w * 0.02, b.y + h)
    g.fill()
    g.strokeStyle = '#e8dcc4'
    g.lineWidth = 7
    g.shadowColor = '#000a'
    g.shadowBlur = 6
    g.shadowOffsetY = 2
    g.strokeRect(b.x + 3, b.y + 3, b.w - 6, h - 6)
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(b.x + b.w / 2, b.y + 3)
    g.lineTo(b.x + b.w / 2, b.y + h - 3)
    g.stroke()
    g.fillStyle = '#c79a3b'
    g.fillRect(b.x + b.w / 2 - 14, b.y + h - 8, 28, 6)
    g.restore()
    if (o > 0.9 && Math.random() < 0.5) this.add('snow', b.x + b.w * Math.random(), b.y + b.h * 0.7, 1, 40)
    if (o > 0.9 && Math.random() < 0.12) this.add('cold', b.x + b.w * 0.7, b.y + b.h, 1, 30)
  }
  private glass(b: Box) {
    const g = this.g
    const w = b.w / 3
    const ids = ['finger-a', 'finger-b', 'finger-c']
    for (let i = 0; i < 3; i++) {
      const x = b.x + i * w + 3
      const jw = w - 6
      const top = b.y + b.h * 0.14
      const jh = b.h * 0.86
      this.jar[i] = Math.max(0, this.jar[i] - 0.012)
      g.save()
      g.beginPath()
      g.roundRect(x, top, jw, jh, [5, 5, 7, 7])
      g.clip()
      const l = g.createLinearGradient(x, 0, x + jw, 0)
      l.addColorStop(0, '#7a4310')
      l.addColorStop(0.5, '#e09a35')
      l.addColorStop(1, '#6b3a0d')
      g.fillStyle = l
      g.fillRect(x, top, jw, jh)
      const f = load(`/cut/${ids[i]}.webp`)
      if (good(f)) {
        const fh = jh * 0.86
        const fw = (fh * f.naturalWidth) / f.naturalHeight
        g.translate(x + jw / 2, b.y + b.h - 2)
        g.rotate(Math.sin(this.t * (1 + this.jar[i] * 26) + i) * (0.05 + this.jar[i] * 0.22))
        g.drawImage(f, -fw / 2, -fh + Math.sin(this.t * 1.3 + i) * 1.5, fw, fh)
      }
      g.restore()
      g.fillStyle = '#c96f1238'
      g.fillRect(x, top, jw, jh)
      const s = g.createLinearGradient(x, 0, x + jw, 0)
      s.addColorStop(0, '#fff6')
      s.addColorStop(0.16, '#fff0')
      s.addColorStop(0.2, '#ffffff8c')
      s.addColorStop(0.28, '#fff0')
      s.addColorStop(0.9, '#fff0')
      s.addColorStop(1, '#ffffff66')
      g.fillStyle = s
      g.fillRect(x, top, jw, jh)
      const m = g.createLinearGradient(x, 0, x + jw, 0)
      m.addColorStop(0, '#6e1510')
      m.addColorStop(0.35, '#e8573f')
      m.addColorStop(1, '#5c100c')
      g.fillStyle = m
      g.beginPath()
      g.roundRect(x - 1, b.y, jw + 2, b.h * 0.17, 3)
      g.fill()
    }
  }
  private rails(p: Plan) {
    const g = this.g
    const t = this.train!
    const y = p.deck - 2
    const h = Math.min(34, p.ledge.h * 0.62)
    const k = h / 34
    g.save()
    g.translate(t.x, y)
    g.scale(k, k)
    // Wagons with cards, and hearts on top while nobody has taken them.
    const c = load('/cut/karte.webp')
    for (let i = 0; i < 3; i++) {
      const x = -62 - i * 52
      g.fillStyle = '#5a1712'
      g.beginPath()
      g.roundRect(x, -16, 46, 10, 2)
      g.fill()
      g.fillStyle = '#ffffff22'
      g.fillRect(x, -16, 46, 2)
      if (good(c)) g.drawImage(c, x + 4, -40, 38, 38 / ratio())
      if (t.loaded) for (let j = 0; j < 3; j++) g.drawImage(heart, x + 2 + j * 14, -30 - (j % 2) * 6 + Math.sin(this.t * 9 + j + i) * 1.4, 17, 17)
      this.wheels(x + 9, 2, 14)
      g.fillStyle = '#222'
      g.fillRect(x + 46, -9, 7, 2.5)
    }
    const body = g.createLinearGradient(0, -30, 0, -6)
    body.addColorStop(0, '#5f7a66')
    body.addColorStop(0.35, '#2f4d3a')
    body.addColorStop(1, '#12241a')
    g.fillStyle = body
    g.beginPath()
    g.roundRect(8, -26, 40, 18, [4, 9, 4, 4])
    g.fill()
    g.fillRect(-6, -34, 18, 27)
    g.fillStyle = '#ffd27a'
    g.fillRect(-2, -30, 9, 9)
    g.fillStyle = '#7d1f16'
    g.fillRect(-9, -37, 24, 4)
    g.fillRect(-6, -9, 60, 4)
    g.fillStyle = '#17131a'
    g.fillRect(37, -37, 6, 13)
    g.fillRect(35, -39, 10, 3.5)
    g.fillStyle = '#d0a13c'
    g.beginPath()
    g.arc(23, -27, 3.4, 0, 7)
    g.fill()
    this.wheels(2, 4, 13)
    g.globalCompositeOperation = 'lighter'
    g.drawImage(puff.warm, 34, -36, 44, 36)
    g.restore()
    if (Math.random() < 0.3) this.add('steam', t.x + 40 * k, y - 40 * k, 1, 3)
  }
  private wheels(x: number, n: number, gap: number) {
    const g = this.g
    for (let i = 0; i < n; i++) {
      g.save()
      g.translate(x + i * gap, -4.5)
      g.rotate(this.t * 8)
      g.fillStyle = '#1a1416'
      g.beginPath()
      g.arc(0, 0, 5, 0, 7)
      g.fill()
      g.fillStyle = '#b5402c'
      g.fillRect(-4, -0.8, 8, 1.6)
      g.fillRect(-0.8, -4, 1.6, 8)
      g.restore()
    }
  }
  private rodent(p: Plan) {
    const g = this.g
    const r = this.rat!
    const y = p.small ? p.deck + 160 : p.deck - 5
    const go = Math.sin(this.t * 26)
    g.save()
    g.translate(r.x, y)
    g.scale(r.dir, 1)
    // The lamp on the helmet goes ahead.
    if (r.helmet) {
      g.globalCompositeOperation = 'lighter'
      const l = g.createLinearGradient(26, 0, 190, 0)
      l.addColorStop(0, '#ffe9a866')
      l.addColorStop(1, '#ffe9a800')
      g.fillStyle = l
      g.beginPath()
      g.moveTo(24, -22)
      g.lineTo(190, -46)
      g.lineTo(190, 16)
      g.fill()
      g.globalCompositeOperation = 'source-over'
    }
    g.fillStyle = '#0008'
    g.beginPath()
    g.ellipse(0, 1, 30, 4, 0, 0, 7)
    g.fill()
    g.strokeStyle = '#b57f78'
    g.lineWidth = 3
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(-22, -7)
    g.bezierCurveTo(-42, -4, -46, -20 + go * 4, -66, -10 + go * 3)
    g.stroke()
    const fur = g.createRadialGradient(-2, -19, 2, 0, -9, 32)
    fur.addColorStop(0, '#8d7b6c')
    fur.addColorStop(1, '#3a2e28')
    g.fillStyle = fur
    g.beginPath()
    g.moveTo(-26, -4)
    g.bezierCurveTo(-28, -24, -4, -28, 8, -21)
    g.bezierCurveTo(20, -25, 34, -14, 38, -7)
    g.bezierCurveTo(34, -2, 10, 0, -26, -1)
    g.fill()
    g.strokeStyle = '#2a201c66'
    g.lineWidth = 1
    for (let i = 0; i < 16; i++) {
      g.beginPath()
      g.moveTo(-22 + i * 2.7, -9 - ((i * 5) % 9))
      g.lineTo(-27 + i * 2.7, -6 - ((i * 5) % 9))
      g.stroke()
    }
    g.fillStyle = '#c98f88'
    g.beginPath()
    g.ellipse(14, -23, 6, 6.5, 0.3, 0, 7)
    g.fill()
    g.beginPath()
    g.arc(38, -7, 2.2, 0, 7)
    g.fill()
    g.fillStyle = '#0b0808'
    g.beginPath()
    g.arc(26, -15, 2.2, 0, 7)
    g.fill()
    g.fillStyle = '#fff'
    g.fillRect(26, -16.500, 1.2, 1.2)
    g.strokeStyle = '#b57f78'
    g.lineWidth = 3
    for (const [x, s] of [[-14, 1], [10, -1]]) {
      g.beginPath()
      g.moveTo(x, -3)
      g.lineTo(x + go * 6 * s, 1)
      g.stroke()
    }
    // The helmet is cut out of another photo in this house.
    const h = load('/cut/up-zwei.webp')
    if (r.helmet && good(h)) g.drawImage(h, h.naturalWidth * 0.29, 0, h.naturalWidth * 0.26, h.naturalHeight * 0.155, 5, -39, 28, 18)
    g.restore()
  }
  private weather(dt: number) {
    const g = this.g
    this.bits = this.bits.filter((b) => (b.age += dt) < b.life)
    for (const b of this.bits) {
      const k = b.age / b.life
      if (b.kind === 'spark') b.vy += 620 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      const a = Math.sin(Math.min(1, k * 1.05) * Math.PI)
      if (b.kind === 'heart') {
        g.globalAlpha = Math.min(1, (1 - k) * 2)
        g.drawImage(heart, b.x + Math.sin(b.age * 5) * 3 - b.size / 2, b.y, b.size, b.size)
      } else if (b.kind === 'spark') {
        g.globalAlpha = 1 - k
        g.fillStyle = '#ffd98a'
        g.fillRect(b.x, b.y, 2.6, 2.6)
      } else if (b.kind === 'snow') {
        g.globalAlpha = a
        g.fillStyle = '#fff'
        g.beginPath()
        g.arc(b.x + Math.sin(b.age * 3 + b.size) * 8, b.y, b.size / 2, 0, 7)
        g.fill()
      } else {
        const s = b.size * (b.kind === 'cold' ? 1 + k : 0.7 + k * 1.6)
        g.globalAlpha = a * (b.kind === 'cold' ? 0.16 : 0.34)
        g.drawImage(b.kind === 'cold' ? puff.cold : b.kind === 'dust' ? puff.dust : puff.steam, b.x - s / 2, b.y - s / 2, s, s)
      }
    }
    g.globalAlpha = 1
  }
  /** The lake comes in, looks around and leaves again. */
  private water(p: Plan, scroll: number, view: number) {
    const g = this.g
    const top = scroll + view - (view - 20) * this.flood
    const w = (x: number) => top + Math.sin(x * 0.014 + this.t * 2.2) * 7 + Math.sin(x * 0.031 - this.t * 3) * 3
    g.save()
    g.beginPath()
    g.moveTo(0, scroll + view)
    for (let x = 0; x <= p.w + 12; x += 12) g.lineTo(x, w(x))
    g.lineTo(p.w, scroll + view)
    g.closePath()
    const l = g.createLinearGradient(0, top, 0, scroll + view)
    l.addColorStop(0, '#4fc3c8b8')
    l.addColorStop(1, '#0f4f66e0')
    g.fillStyle = l
    g.fill()
    g.clip()
    const swim = load('/cut/shrimp.webp')
    const duck = load('/cut/up-k-pool.webp')
    if (good(swim)) for (let i = 0; i < 5; i++) {
      const s = 60 + i * 22
      const x = ((this.t * (70 + i * 24) + i * 340) % (p.w + 300)) - 150
      g.drawImage(swim, p.w - x, top + 70 + i * 74 + Math.sin(this.t * 2 + i) * 16, s, s)
    }
    g.restore()
    if (good(duck)) {
      const x = p.w * 0.38 + Math.sin(this.t * 0.7) * 60
      g.save()
      g.translate(x, w(x) + 26)
      g.rotate(Math.sin(this.t * 1.7) * 0.08)
      g.drawImage(duck, -95, -120, 190, 184)
      g.restore()
    }
    g.strokeStyle = '#dff9f6cc'
    g.lineWidth = 3
    g.beginPath()
    for (let x = 0; x <= p.w + 12; x += 12) g.lineTo(x, w(x))
    g.stroke()
  }
}
