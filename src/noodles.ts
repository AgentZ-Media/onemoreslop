// Real noodles: ropes that hang from the top edge, sway, can be plucked, pulled and torn off.
const N = 13
type Dot = { x: number; y: number; px: number; py: number }
type Rope = { dots: Dot[]; seg: number; free: number; w: number; wave: number; dash: number[] }

export class Noodles {
  private g: CanvasRenderingContext2D
  private ropes: Rope[] = []
  private w = 0
  private h = 0
  private dpr = 1
  private mouse = { x: -999, y: -999, vx: 0, vy: 0 }
  private held?: { rope: Rope; dot: Dot }
  /** Somebody tore a noodle off. */
  torn = (_x: number, _y: number) => {}
  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.g = canvas.getContext('2d')!
    const fit = () => {
      this.dpr = Math.min(1.5, devicePixelRatio)
      const before = this.w
      this.w = innerWidth
      this.h = innerHeight
      canvas.width = this.w * this.dpr
      canvas.height = this.h * this.dpr
      if (before) for (const r of this.ropes) for (const d of r.dots) d.px = d.x = (d.x / before) * this.w
    }
    fit()
    addEventListener('resize', fit)
    addEventListener('pointermove', (e) => {
      const m = this.mouse
      m.vx = Math.max(-24, Math.min(24, e.clientX - m.x))
      m.vy = Math.max(-24, Math.min(24, e.clientY - m.y))
      m.x = e.clientX
      m.y = e.clientY
    })
    addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button, input, textarea, a, video')) return
      let best = this.shy(e.clientX, e.clientY) ? 13 : 32
      for (const rope of this.ropes)
        for (const dot of rope.dots.slice(2)) {
          const d = Math.hypot(dot.x - e.clientX, dot.y - e.clientY)
          if (d < best && !rope.free) [best, this.held] = [d, { rope, dot }]
        }
      Object.assign(this.mouse, { x: e.clientX, y: e.clientY, vx: 0, vy: 0 })
    })
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (this.held = undefined))
  }
  /** Something else could be meant here. Then only a direct hit counts. */
  shy = (_x: number, _y: number) => false
  near = (x: number, y: number) => this.ropes.some((r) => !r.free && r.dots.slice(2).some((d) => Math.hypot(d.x - x, d.y - y) < 13))
  get count() {
    return this.ropes.length
  }
  /** Lets one noodle drop from the top edge. `reach` is its length as a share of the page. */
  hang(x: number, reach: number, w = 5 + Math.random() * 1.2) {
    const seg = (reach * this.h) / N
    this.ropes.push({ seg, w, free: 0, wave: Math.random() * 9, dash: [18 + Math.random() * 40, 14 + Math.random() * 50, 8 + Math.random() * 14, 22 + Math.random() * 30], dots: Array.from({ length: N }, (_, i) => ({ x: x + Math.sin(i) * 3, y: -12 - (N - i) * 7, px: x + Math.sin(i * 2) * 5, py: -20 - (N - i) * 7 })) })
  }
  /** Everything trembles when the machine thumps. */
  kick(power: number) {
    for (const r of this.ropes) for (const d of r.dots.slice(1)) d.px += (Math.random() - 0.5) * power
  }
  cutAll() {
    for (const r of this.ropes) r.free ||= 0.01
  }
  /** Noodles live at 60 steps a second, whatever the screen does. */
  private owed = 0
  step(dt: number) {
    if (!this.ropes.length || (this.owed += dt) < 0.0125) return
    const n = Math.min(3, Math.max(1, Math.round(this.owed * 60)))
    for (let k = 0; k < n; k++) this.move(this.owed / n)
    this.owed = 0
    this.draw()
  }
  private move(dt: number) {
    const m = this.mouse
    for (const r of this.ropes) {
      if (r.free) r.free += dt
      r.dots.forEach((d, i) => {
        if (!i && !r.free) return
        const vx = (d.x - d.px) * 0.982
        const vy = (d.y - d.py) * 0.982
        d.px = d.x
        d.py = d.y
        d.x += vx
        d.y += vy + 0.55
        const near = Math.hypot(d.x - m.x, d.y - m.y)
        if (near < 46) {
          d.x += m.vx * 0.22 * (1 - near / 46)
          d.y += m.vy * 0.12 * (1 - near / 46)
        }
      })
      if (this.held?.rope === r) {
        this.held.dot.x = m.x
        this.held.dot.y = m.y
      }
      for (let k = 0; k < 4; k++)
        for (let i = 1; i < N; i++) {
          const a = r.dots[i - 1]
          const b = r.dots[i]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const len = Math.hypot(dx, dy) || 1
          const pull = ((len - r.seg) / len) * 0.5
          const fixed = i === 1 && !r.free
          const mine = this.held?.dot
          if (!fixed && a !== mine) {
            a.x += dx * pull
            a.y += dy * pull
          }
          if (b !== mine) {
            b.x -= dx * pull * (fixed ? 2 : 1)
            b.y -= dy * pull * (fixed ? 2 : 1)
          }
        }
      if (this.held?.rope === r) {
        const i = r.dots.indexOf(this.held.dot)
        const top = r.dots[0]
        if (Math.hypot(m.x - top.x, m.y - top.y) > i * r.seg * 1.45 + 60) {
          r.free = 0.01
          this.held = undefined
          this.torn(m.x, m.y)
        }
      }
    }
    m.vx *= 0.8
    m.vy *= 0.8
    const gone = this.ropes.filter((r) => r.free && r.dots.every((d) => d.y > this.h + 40))
    if (gone.length) this.ropes = this.ropes.filter((r) => !gone.includes(r))
  }
  private draw() {
    const g = this.g
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    g.clearRect(0, 0, this.w, this.h)
    g.lineCap = g.lineJoin = 'round'
    for (const r of this.ropes) {
      // Overcooked pasta is never straight: every strand keeps its own soft curl, less where it is held.
      const at = r.dots.map((d, i) => {
        const a = r.dots[Math.max(0, i - 1)]
        const b = r.dots[Math.min(N - 1, i + 1)]
        const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
        const k = Math.sin(r.wave + i * 1.15 + Math.sin(i * 0.7 + r.wave) * 0.9) * Math.min(4.5, r.seg * 0.24) * Math.min(1, i / 3)
        return [d.x + ((b.y - a.y) / l) * k, d.y - ((b.x - a.x) / l) * k]
      })
      const line = new Path2D()
      line.moveTo(at[0][0], at[0][1])
      for (let i = 1; i < N - 1; i++) line.quadraticCurveTo(at[i][0], at[i][1], (at[i][0] + at[i + 1][0]) / 2, (at[i][1] + at[i + 1][1]) / 2)
      line.lineTo(at[N - 1][0], at[N - 1][1])
      const coat = (color: string, w: number, dx = 0, dy = 0) => {
        g.translate(dx, dy)
        g.strokeStyle = color
        g.lineWidth = w
        g.stroke(line)
        g.translate(-dx, -dy)
      }
      // Boiled durum wheat: pale, a little see-through at the rim, and wet only here and there.
      coat('#3a240c2e', r.w + 1, 2.5, 3)
      coat('#c08f3d', r.w)
      coat('#e9c36a', r.w - 1.1, -0.2)
      coat('#f6dc98', r.w * 0.46, -r.w * 0.1)
      g.setLineDash(r.dash)
      coat('#fffaeb', r.w * 0.17, -r.w * 0.2)
      g.setLineDash([])
    }
  }
}
