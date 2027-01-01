// An anatomical plate one can walk around on: parts that are alive, and the strands that hold them together.
// brain.ts draws Kai's head with it, gym.ts his muscles.
import './plate.css'
import { $, html, load, rnd } from './kit'
import { tr } from './lang'

/** Size of one step in skills.ts, in pixels at zoom 1. */
export const U = 130
export type Strand = 'finger' | 'nerve' | 'tongue' | 'vein' | 'muscle'
/** own: grown on. can: could be learned next. near: something is still missing. far: only an outline. secret: not even a name. */
export type Look = 'own' | 'can' | 'near' | 'far' | 'secret'
export type Spot = { id: string; x: number; y: number; size: number; pic: string; or: string; needs: string[]; kind: Strand; name: string }
export type Show = { look: Look; name: string; tag?: string; rich?: boolean; note?: string }
type Point = [number, number]
type Opts = {
  spots: Spot[]
  show: (id: string) => Show
  /** A part was chosen, or nothing any more. */
  pick: (id?: string) => void
  /** Where on the body a part without a parent starts. */
  from: (s: Spot) => Point
  label: string
}
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const shrunk = new Map<string, HTMLCanvasElement>()
/** Small copies: a strand is drawn from hundreds of slices, every frame. */
function skin(id: string, w: number, h: number) {
  let c = shrunk.get(id)
  if (c) return c
  c = document.createElement('canvas')
  c.width = w
  c.height = h
  shrunk.set(id, c)
  const i = load(`/cut/${id}.webp`)
  const draw = () => {
    const g = c!.getContext('2d')!
    g.imageSmoothingQuality = 'high'
    g.drawImage(i, 0, 0, w, h)
  }
  if (i.complete && i.naturalWidth) draw()
  else i.addEventListener('load', draw, { once: true })
  return c
}
/** The line a surgeon draws on the skin before anything is there. */
const pen = '#3b4391'
const drawn = new Map<string, HTMLCanvasElement>()
function outline(i: HTMLImageElement) {
  const old = drawn.get(i.src)
  if (old) return old
  const m = Math.max(i.naturalWidth, i.naturalHeight)
  const k = 220 / m
  const [w, h] = [Math.ceil(i.naturalWidth * k), Math.ceil(i.naturalHeight * k)]
  const c = document.createElement('canvas')
  c.width = w + 12
  c.height = h + 12
  const g = c.getContext('2d')!
  for (let a = 0; a < 20; a++) g.drawImage(i, 6 + Math.cos((a / 20) * 6.283) * 3.4, 6 + Math.sin((a / 20) * 6.283) * 3.4, w, h)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = pen
  g.fillRect(0, 0, c.width, c.height)
  g.globalCompositeOperation = 'destination-out'
  g.drawImage(i, 6, 6, w, h)
  g.drawImage(i, 6, 6, w, h)
  drawn.set(i.src, c)
  return c
}

export function plate(host: HTMLElement, o: Opts) {
  const root = html(`<div class="pl" role="group" aria-label="${o.label}"><canvas></canvas><div class="pl-world"></div></div>`)
  host.append(root)
  const world = $('.pl-world', root)
  const canvas = root.firstElementChild as HTMLCanvasElement
  const g = canvas.getContext('2d')!
  const byId = new Map(o.spots.map((s) => [s.id, s]))
  type Link = { a?: Spot; b: Spot; bend: number; phase: number; grown: number; first: boolean }
  const links: Link[] = o.spots.flatMap((b, n) => (b.needs.length ? b.needs : ['']).map((id, i) => ({ a: byId.get(id), b, bend: Math.sin(n * 7.3 + i * 2.1) * 0.17, phase: n * 1.7 + i, grown: 0, first: !i })))
  // What lies further out is drawn first, so that every strand starts underneath its parent.
  links.sort((p, q) => Math.hypot(q.b.x, q.b.y) - Math.hypot(p.b.x, p.b.y))

  // ---------------------------------------------------------------- the parts
  const parts = new Map<string, HTMLButtonElement>()
  const shows = new Map<string, Show>()
  for (const s of o.spots) {
    const e = html<HTMLButtonElement>(`<button class="pl-n pl-${s.kind}" style="left:${s.x * U}px;top:${s.y * U}px;--w:${s.size}px;--d:-${rnd(5000)}ms;--v:${(0.8 + Math.random() * 0.5).toFixed(2)}"><i class="pl-pic"><img alt="" decoding="sync" draggable="false"></i><span><b></b><em></em></span></button>`)
    const img = $<HTMLImageElement>('img', e)
    img.onerror = () => {
      img.onerror = null
      img.src = s.or
    }
    // Outlines need the picture first, and only what nobody knows yet has one.
    img.onload = () => lines(s.id)
    img.src = load(s.pic).src
    e.onclick = () => !dragged && choose(s.id)
    e.onfocus = () => e.matches(':focus-visible') && reveal(s.id)
    world.append(e)
    parts.set(s.id, e)
  }
  function lines(id: string) {
    const e = parts.get(id)
    const look = shows.get(id)?.look
    if (!e || (look !== 'far' && look !== 'secret') || e.querySelector('canvas')) return
    const img = $<HTMLImageElement>('img', e)
    if (img.complete && img.naturalWidth) $('.pl-pic', e).append(outline(img))
  }
  const aim = (l: Link) => {
    const look = shows.get(l.b.id)!.look
    const from = l.a ? shows.get(l.a.id)!.look === 'own' : true
    return look === 'own' ? 1 : look === 'can' && from ? 0.46 : 0
  }
  function refresh(first = false) {
    for (const s of o.spots) shows.set(s.id, o.show(s.id))
    for (const [id, e] of parts) {
      const x = shows.get(id)!
      e.dataset.s = x.look
      e.classList.toggle('rich', !!x.rich)
      $('b', e).textContent = x.name
      $('em', e).textContent = x.tag ?? x.note ?? ''
      $('em', e).className = x.tag ? 'pl-tag' : ''
      e.setAttribute('aria-label', [x.name, x.tag, x.note].filter(Boolean).join(', '))
      lines(id)
    }
    if (first) for (const l of links) l.grown = aim(l)
  }
  let chosen: string | undefined
  function choose(id?: string) {
    if (chosen) parts.get(chosen)!.classList.remove('on')
    chosen = id
    if (id) {
      parts.get(id)!.classList.add('on')
      reveal(id)
    }
    o.pick(id)
  }

  // ---------------------------------------------------------------- the camera
  /** Edges that something else needs: the numbers at the top, a card on the right. */
  const pad = { l: 20, t: 20, r: 20, b: 20 }
  let W = 1
  let H = 1
  let dpr = 1
  const cam = { x: 0, y: 0, s: 1 }
  const to = { x: 0, y: 0, s: 1 }
  const reach = Math.max(...o.spots.map((s) => Math.max(Math.abs(s.x), Math.abs(s.y)))) * U + 160
  const low = () => Math.min(0.5, (Math.min(W, H) / reach / 2) * 0.8)
  const hold = () => {
    to.s = clamp(to.s, low(), 1.9)
    // The middle of the window never leaves the drawing.
    const box = bounds(o.spots.map((s) => s.id))
    to.x = clamp(to.x, W / 2 - box.r * to.s, W / 2 - box.l * to.s)
    to.y = clamp(to.y, H / 2 - box.b * to.s, H / 2 - box.t * to.s)
  }
  function bounds(ids: string[], head = 0) {
    const b = { l: -head, r: head, t: -head, b: head }
    if (!head) Object.assign(b, { l: 1e9, r: -1e9, t: 1e9, b: -1e9 })
    for (const id of ids) {
      const s = byId.get(id)!
      const m = s.size / 2 + 10
      b.l = Math.min(b.l, s.x * U - m)
      b.r = Math.max(b.r, s.x * U + m)
      b.t = Math.min(b.t, s.y * U - m - (s.kind === 'nerve' ? 64 : 0))
      b.b = Math.max(b.b, s.y * U + m + (s.kind === 'nerve' ? 0 : 44))
    }
    return b
  }
  /** Something else needs room at the edges: the drawing moves over by half of it. */
  function room(p: typeof pad) {
    to.x += (p.l - p.r - pad.l + pad.r) / 2
    Object.assign(pad, p)
  }
  function fit(ids = o.spots.map((s) => s.id), head = 0, most = 1.25) {
    const b = bounds(ids, head)
    const [w, h] = [W - pad.l - pad.r, H - pad.t - pad.b]
    to.s = clamp(Math.min(w / (b.r - b.l), h / (b.b - b.t)), low() * 0.7, most)
    to.x = pad.l + w / 2 - ((b.l + b.r) / 2) * to.s
    to.y = pad.t + h / 2 - ((b.t + b.b) / 2) * to.s
  }
  /** Moves only as far as it takes to see a part completely. */
  function reveal(id: string) {
    const s = byId.get(id)!
    to.s = Math.max(to.s, W < 860 ? 0.6 : 0.62)
    const m = (s.size / 2 + 40) * to.s
    const [x, y] = [to.x + s.x * U * to.s, to.y + s.y * U * to.s]
    to.x += Math.max(0, pad.l + m - x) - Math.max(0, x - (W - pad.r - m))
    to.y += Math.max(0, pad.t + m - y) - Math.max(0, y - (H - pad.b - m - 34))
  }
  function zoom(f: number, x = pad.l + (W - pad.l - pad.r) / 2, y = pad.t + (H - pad.t - pad.b) / 2) {
    const s = clamp(to.s * f, low(), 1.9)
    to.x = x - ((x - to.x) / to.s) * s
    to.y = y - ((y - to.y) / to.s) * s
    to.s = s
    hold()
  }
  const size = () => {
    const [w, h] = [root.clientWidth, root.clientHeight]
    if (!w || (w === W && h === H)) return
    to.x += (w - W) / 2
    to.y += (h - H) / 2
    W = w
    H = h
    dpr = Math.min(1.5, devicePixelRatio)
    canvas.width = W * dpr
    canvas.height = H * dpr
  }
  const watch = new ResizeObserver(size)
  watch.observe(root)
  size()

  const touch = new Map<number, Point>()
  let dragged = false
  let start: Point = [0, 0]
  let slide = { x: 0, y: 0 }
  const down = (e: PointerEvent) => {
    if (!touch.size) ((dragged = false), (start = [e.clientX, e.clientY]))
    touch.set(e.pointerId, [e.clientX, e.clientY])
    slide = { x: 0, y: 0 }
  }
  const move = (e: PointerEvent) => {
    const r = root.getBoundingClientRect()
    eye = [e.clientX - r.left, e.clientY - r.top]
    const was = touch.get(e.pointerId)
    if (!was) return
    if (!dragged && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 7 && touch.size < 2) return
    dragged = true
    root.classList.add('pl-drag')
    if (touch.size === 2) {
      const other = [...touch].find(([id]) => id !== e.pointerId)![1]
      const before = Math.hypot(was[0] - other[0], was[1] - other[1])
      const now = Math.hypot(e.clientX - other[0], e.clientY - other[1])
      zoom(now / Math.max(20, before), (e.clientX + other[0]) / 2 - r.left, (e.clientY + other[1]) / 2 - r.top)
    }
    const k = 1 / touch.size
    slide = { x: (e.clientX - was[0]) * k, y: (e.clientY - was[1]) * k }
    to.x += slide.x
    to.y += slide.y
    hold()
    // The hand holds it: no smoothing while dragging.
    if (touch.size === 1) ((cam.x = to.x), (cam.y = to.y))
    touch.set(e.pointerId, [e.clientX, e.clientY])
  }
  const up = (e: PointerEvent) => {
    if (!touch.delete(e.pointerId) || touch.size) return
    root.classList.remove('pl-drag')
    if (dragged) ((to.x += slide.x * 9), (to.y += slide.y * 9), hold())
    else if (e.type === 'pointerup' && !(e.target as Element).closest('button')) choose()
    // The click that follows a drag still has to find out about it.
    setTimeout(() => (dragged = false))
  }
  const wheel = (e: WheelEvent) => {
    e.preventDefault()
    const r = root.getBoundingClientRect()
    // Two fingers on a trackpad push, a mouse wheel zooms.
    if (!e.ctrlKey && !e.deltaMode && (e.deltaX || Math.abs(e.deltaY) < 40)) ((to.x -= e.deltaX), (to.y -= e.deltaY), hold())
    else zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * (e.ctrlKey ? 0.012 : 0.0024)), e.clientX - r.left, e.clientY - r.top)
  }
  root.addEventListener('pointerdown', down)
  root.addEventListener('wheel', wheel, { passive: false })
  addEventListener('pointermove', move)
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  /** Arrow keys jump to the next part in that direction. */
  const keys = (e: KeyboardEvent) => {
    if (!root.isConnected || e.altKey || e.metaKey || e.ctrlKey) return
    const way = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Point>)[e.key]
    if (way) {
      e.preventDefault()
      const here = byId.get(chosen ?? '') ?? { id: '', x: 0, y: 0 }
      let best: Spot | undefined
      let least = 1e9
      for (const s of o.spots) {
        const [dx, dy] = [s.x - here.x, s.y - here.y]
        const along = dx * way[0] + dy * way[1]
        const d = along + Math.abs(dx * way[1] + dy * way[0]) * 1.8
        if (s.id !== here.id && along > 0.2 && d < least) [best, least] = [s, d]
      }
      if (best) (parts.get(best.id)!.focus({ preventScroll: true }), choose(best.id))
    } else if (e.key === '+' || e.key === '=') zoom(1.25)
    else if (e.key === '-') zoom(0.8)
    else if (e.key === '0') fit()
  }
  addEventListener('keydown', keys)

  // ---------------------------------------------------------------- strands
  const N = 22
  function path(l: Link, t: number, wild: number): Point[] {
    const [ax, ay] = l.a ? [l.a.x * U, l.a.y * U] : o.from(l.b)
    const [bx, by] = [l.b.x * U, l.b.y * U]
    const d = Math.hypot(bx - ax, by - ay) || 1
    const [ux, uy] = [(bx - ax) / d, (by - ay) / d]
    const [s, e] = [l.a ? l.a.size * 0.3 : 0, d - l.b.size * 0.34]
    const sway = calm.matches ? 0 : 1
    const b1 = d * (l.bend + 0.035 * sway * Math.sin(t * 0.9 + l.phase))
    const b2 = d * (-l.bend * 0.5 + 0.03 * sway * Math.sin(t * 1.1 + l.phase * 2))
    return Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N
      const along = mix(s, e, u)
      const side = 3 * (1 - u) * u * ((1 - u) * b1 + u * b2) + wild * sway * u * u * Math.sin(t * 5 - u * 7 + l.phase) * 15
      return [ax + ux * along - uy * side, ay + uy * along + ux * side]
    })
  }
  const at = (p: Point[], u: number): Point => {
    const k = clamp(u, 0, 1) * N
    const i = Math.min(N - 1, Math.floor(k))
    return [mix(p[i][0], p[i + 1][0], k - i), mix(p[i][1], p[i + 1][1], k - i)]
  }
  /** Bends a photograph along a line, slice by slice. Its lower edge is where the line starts. */
  function ribbon(img: HTMLCanvasElement, p: Point[], from: number, end: number, w: number, n: number) {
    const sh = img.height / n
    for (let i = 0; i < n; i++) {
      const a = at(p, mix(from, end, i / n))
      const b = at(p, mix(from, end, (i + 1) / n))
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      g.save()
      g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
      g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2)
      g.drawImage(img, 0, img.height - (i + 1) * sh, img.width, sh, -w / 2, -len / 2 - 1.4, w, len + 2.8)
      g.restore()
    }
  }
  /** A line along the strand, `off` pixels beside it. */
  function trace(p: Point[], from: number, end: number, off: (u: number) => number = () => 0) {
    const l = new Path2D()
    for (let i = 0; i <= 18; i++) {
      const u = mix(from, end, i / 18)
      const a = at(p, u - 0.03)
      const b = at(p, u + 0.03)
      const m = at(p, u)
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const k = off(u)
      l[i ? 'lineTo' : 'moveTo'](m[0] - ((b[1] - a[1]) / d) * k, m[1] + ((b[0] - a[0]) / d) * k)
    }
    return l
  }
  const coat = (l: Path2D, color: string, w: number) => {
    g.strokeStyle = color
    g.lineWidth = w
    g.stroke(l)
  }
  const draw: Record<Strand, (p: Point[], l: Link, t: number, len: number) => void> = {
    finger(p, l, _t, len) {
      const n = Math.max(1, Math.round(len / 92))
      for (let k = n - 1; k >= 0; k--) {
        const part = clamp(l.grown * n - k, 0, 1)
        if (part > 0.04) ribbon(skin('finger-' + 'aba'[(k + Math.round(l.phase)) % 3], 56, 176), p, k / n - (k ? 0.1 : 0), (k + part) / n, 34 - k * 2, 7)
      }
    },
    nerve(p, l) {
      const e = l.grown
      const body = trace(p, 0, e)
      coat(body, '#0f3b3030', 19)
      coat(body, '#a8433f', 14)
      coat(body, '#e8977f', 11.5)
      coat(trace(p, 0, e, () => -2), '#f8cdb4', 5)
      coat(trace(p, 0, e, (u) => Math.sin(u * 9 + l.phase) * 4), '#b51f2c', 1.7)
      coat(trace(p, 0, e * 0.8, (u) => Math.cos(u * 13 + l.phase) * 4), '#c8323acc', 1.2)
      coat(trace(p, 0, e, () => -3.6), '#fff6ec99', 1.4)
    },
    tongue(p, l) {
      // The first way to a mouth is a tongue. Every other one is pasta.
      if (l.first) {
        coat(trace(p, 0, l.grown * 0.96), '#0f3b3026', 36)
        return ribbon(skin('tongue', 78, 240), p, -0.02, l.grown, 34, 16)
      }
      for (const k of [-1, 1, 0]) {
        const s = trace(p, 0, l.grown, (u) => Math.sin(u * 8 + l.phase + k * 2.1) * 5 + k * 4)
        coat(s, '#b9842f', 6.4)
        coat(s, '#eec66c', 5)
        coat(s, '#fbe5a9', 2)
      }
    },
    vein(p, l, t) {
      const twist = (k: number) => (u: number) => Math.sin(u * 8 + l.phase) * 6.5 * k
      const blue = trace(p, 0, l.grown, twist(-1))
      const red = trace(p, 0, l.grown, twist(1))
      const tube = (s: Path2D, a: string, b: string, c: string) => (coat(s, a, 11), coat(s, b, 8), coat(s, c, 2.4))
      tube(blue, '#232c5c', '#4d62b4', '#b3c0f1')
      tube(red, '#7b0d1a', '#d3283a', '#ff9a93')
      // Every beat pushes a small bulge outwards.
      const u = (t * 0.85 + l.phase * 0.1) % 1.5
      if (u < l.grown && l.grown === 1 && !calm.matches) {
        const b = trace(p, Math.max(0, u - 0.06), Math.min(1, u + 0.06), twist(1))
        coat(b, '#7b0d1a', 16)
        coat(b, '#e23a49', 13)
        coat(b, '#ffb3aa', 4)
      }
    },
    muscle(p, l, t) {
      const e = l.grown
      const pull = calm.matches ? 1 : 1 + 0.12 * Math.sin(t * 2.4 + l.phase)
      const fat = (u: number) => 3.5 + 15 * pull * Math.sin(clamp((u / e - 0.12) / 0.76, 0, 1) * Math.PI) ** 0.8
      const body = new Path2D()
      const edge = (k: number, back: boolean) => {
        for (let i = 0; i <= 20; i++) {
          const u = ((back ? 20 - i : i) / 20) * e
          const a = at(p, u - 0.03)
          const b = at(p, u + 0.03)
          const m = at(p, u)
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
          const f = fat(u) * k
          body[i || back ? 'lineTo' : 'moveTo'](m[0] - ((b[1] - a[1]) / d) * f, m[1] + ((b[0] - a[0]) / d) * f)
        }
      }
      edge(1, false)
      edge(-1, true)
      body.closePath()
      g.fillStyle = '#a92f2c'
      g.fill(body)
      coat(body, '#7a1a1c', 2)
      for (const k of [-0.7, -0.42, -0.14, 0.14, 0.42, 0.7]) coat(trace(p, 0, e, (u) => fat(u) * k), k < 0 ? '#e0776a' : '#c44b43', 1.8)
      for (const [a, b] of [[0, 0.14], [0.86, 1]]) {
        const s = trace(p, a * e, b * e)
        coat(s, '#c9b8a6', 9)
        coat(s, '#f6ede0', 6)
      }
    },
  }
  /** Four stitches where something was sewn on. */
  function stitch(p: Point[], w: number) {
    g.strokeStyle = '#1d1a22'
    g.lineWidth = 2
    for (const u of [0.1, 0.17, 0.24]) {
      const a = at(p, u - 0.02)
      const b = at(p, u + 0.02)
      const m = at(p, u)
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const [x, y] = [(-(b[1] - a[1]) / d) * w * 0.55, ((b[0] - a[0]) / d) * w * 0.55]
      g.beginPath()
      g.moveTo(m[0] - x, m[1] - y)
      g.lineTo(m[0] + x, m[1] + y)
      g.stroke()
    }
  }

  // ---------------------------------------------------------------- every frame
  let eye: Point = [0, 0]
  let stop = false
  let last = performance.now()
  let seen = ''
  let gaze = 0
  let due = 1
  function frame(now: number) {
    if (stop) return
    requestAnimationFrame(frame)
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000)
    last = now
    if (document.hidden) return
    const k = calm.matches ? 1 : 1 - Math.exp(-dt * 11)
    cam.x = mix(cam.x, to.x, k)
    cam.y = mix(cam.y, to.y, k)
    cam.s = mix(cam.s, to.s, k)
    const v = `translate(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px) scale(${cam.s.toFixed(4)})`
    const moved = v !== seen
    if (moved) {
      seen = v
      world.style.transform = v
      // Labels stay readable when the whole body is on screen.
      const s = clamp(0.92 / cam.s, 0.8, 1.7).toFixed(1)
      if (world.style.getPropertyValue('--k') !== s) world.style.setProperty('--k', s)
      root.classList.toggle('pl-away', cam.s < 0.52)
    }
    // The strands sway slowly. Unless the camera moves, 40 pictures a second are plenty.
    due += dt
    if (!moved && due < 0.024) return
    const grow = due
    due = 0
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, canvas.width, canvas.height)
    g.setTransform(cam.s * dpr, 0, 0, cam.s * dpr, cam.x * dpr, cam.y * dpr)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const t = now / 1000
    for (const l of links) {
      const goal = aim(l)
      if (l.grown < goal) l.grown = calm.matches ? goal : Math.min(goal, l.grown + grow * (goal === 1 ? 0.9 : 0.6))
      else if (l.grown > goal) l.grown = calm.matches ? goal : Math.max(goal, l.grown - grow * 1.4)
      const [x1, y1] = l.a ? [l.a.x * U, l.a.y * U] : o.from(l.b)
      const [x2, y2] = [l.b.x * U, l.b.y * U]
      const [sx, sy] = [cam.x + ((x1 + x2) / 2) * cam.s, cam.y + ((y1 + y2) / 2) * cam.s]
      const far = (Math.hypot(x2 - x1, y2 - y1) / 2 + 60) * cam.s
      if (sx + far < 0 || sx - far > W || sy + far < 0 || sy - far > H) continue
      const p = path(l, t, l.grown > 0 && l.grown < 1 ? 1 : 0)
      const look = shows.get(l.b.id)!.look
      if (l.grown < 1) {
        g.lineCap = 'butt'
        g.setLineDash([11, 9])
        g.globalAlpha = look === 'can' ? 0.9 : look === 'near' ? 0.6 : 0.3
        coat(trace(p, l.grown, 1), pen, look === 'can' ? 3.4 : 2.6)
        g.globalAlpha = 1
        g.setLineDash([])
        g.lineCap = 'round'
      }
      if (l.grown > 0) {
        draw[l.b.kind](p, l, t, Math.hypot(x2 - x1, y2 - y1))
        if (l.grown === 1 && l.b.kind !== 'muscle' && cam.s > 0.4) stitch(p, l.b.kind === 'finger' ? 34 : l.b.kind === 'tongue' ? (l.first ? 34 : 20) : 18)
      }
    }
    // The eyes follow whoever moves.
    if (now > gaze) {
      gaze = now + 110
      for (const s of o.spots) {
        if (s.kind !== 'nerve') continue
        const [x, y] = [eye[0] - cam.x - s.x * U * cam.s, eye[1] - cam.y - s.y * U * cam.s]
        const d = Math.hypot(x, y) + 90
        const to = `${((x / d) * 9).toFixed(1)}px ${((y / d) * 7).toFixed(1)}px`
        const el = parts.get(s.id)!
        if (el.style.getPropertyValue('--g') !== to) el.style.setProperty('--g', to)
      }
    }
  }
  refresh(true)
  requestAnimationFrame(frame)
  return {
    world,
    room,
    parts,
    refresh: () => refresh(),
    choose,
    fit,
    zoom,
    reveal,
    /** Jumps there without a flight. */
    now: () => Object.assign(cam, to),
    chosen: () => chosen,
    stop() {
      stop = true
      watch.disconnect()
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      removeEventListener('keydown', keys)
    },
  }
}
export type Plate = ReturnType<typeof plate>

/** The card that explains one part. */
export type Card = { pic: string; or: string; kicker: string; name: string; does: string; proof?: { what: string; from: string; to: string }; joke: string; more?: string; act?: string; can?: boolean }
export function card(c: Card, act: () => void, away: () => void) {
  const e = html(`<section class="pl-card" aria-live="polite"><button class="pl-x" aria-label="${tr('Schließen', 'Close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button><img alt="" src="${c.pic}"><small>${c.kicker}</small><h2>${c.name}</h2><p class="pl-does">${c.does}</p>${c.proof ? `<dl><dt>${c.proof.what}</dt><dd><span>${c.proof.from}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-label="${tr('wird zu', 'becomes')}"><path d="M4 12h15M13 6l6 6-6 6"/></svg><b>${c.proof.to}</b></dd></dl>` : ''}<p class="pl-joke">${c.joke}</p>${c.more ? `<div class="pl-more">${c.more}</div>` : ''}${c.act ? `<button class="pl-act${c.can ? '' : ' no'}">${c.act}</button>` : ''}</section>`)
  const i = $<HTMLImageElement>('img', e)
  i.onerror = () => ((i.onerror = null), (i.src = c.or))
  $('.pl-x', e).onclick = away
  const b = e.querySelector<HTMLButtonElement>('.pl-act')
  if (b) b.onclick = act
  return e
}
