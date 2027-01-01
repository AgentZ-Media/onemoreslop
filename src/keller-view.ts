// How the cellar looks: where everything stands, the room behind it, and the cards. No rules of the game in here.
import type { Work } from './eco'
import { load } from './kit'

export type Box = { x: number; y: number; w: number; h: number }
/** Five sizes of the same cellar: cellar, hall, village, countryside, orbit. */
export type Stage = 0 | 1 | 2 | 3 | 4
export type Bay = { work: Work; open: boolean; sign: Box; rack: Box; rail: Box }
export type Plan = {
  w: number
  h: number
  small: boolean
  bays: Bay[]
  /** The hole in the wall. On phones every rack has its own. */
  holes: Box[]
  /** Upper floor: everything stands on this board. */
  deck: number
  ledge: Box
  window: Box
  cool: Box
  pipe: Box
  shop: Box
  kevin: Box
  mode: Box
  /** Lower floor: the power. */
  low: Box
  fuse: Box
  sources: Box[]
  /** Storeys: the wall behind each and where it starts. */
  floors: Box[]
  lamps: [number, number, number][]
}
const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h })
export const inside = (b: Box, x: number, y: number, by = 0) => x > b.x - by && y > b.y - by && x < b.x + b.w + by && y < b.y + b.h + by
const between = (a: number, x: number, b: number) => Math.min(b, Math.max(a, x))

export function plan(w: number, view: number, list: { work: Work; open: boolean }[], sources: number, deals: number): Plan {
  if (w < 860) return tall(w, view, list, sources, deals)
  const shopW = w < 1360 ? 326 : 356
  const rx = w - shopW - 20
  const wide = (rx - 66 - 24 - 42) / 4
  const end = view - 40
  const power = between(160, view * 0.22, 220)
  const ledge = between(50, view * 0.082, 86)
  const deck = end - power
  const rail = 116
  const railY = deck - ledge - rail - 4
  const bays = list.map(({ work, open }, i): Bay => {
    const x = 24 + i * (wide + 14)
    return { work, open, sign: box(x, 118, wide, 48), rack: box(x, 172, wide, railY - 178), rail: box(x, railY, wide, rail) }
  })
  const fuse = box(20, deck + 22, 196, power - 26)
  const each = (w - 236 - 24) / 10
  return {
    w, h: view, small: false, bays, deck, fuse,
    holes: [box(8, 108, rx - 70, railY - 104)],
    ledge: box(24, deck - ledge, rx - 90, ledge),
    window: box(26, 12, 128, 88),
    cool: box(164, 14, 208, 84),
    pipe: box(rx - 50, -10, 32, deck + 4),
    shop: box(rx, 14, shopW, deck - 160),
    kevin: box(rx - 4, deck - 138, shopW + 4, 138),
    mode: box(24, deck - ledge + (ledge - 40) / 2 - 2, 206, 40),
    low: box(0, deck, w, view - deck),
    sources: Array.from({ length: 10 }, (_, i) => box(236 + i * each, deck + 14, each, power - 12)),
    floors: [box(0, 0, w, deck), box(0, deck, w, view - deck)],
    lamps: [[wide + 31, 74, 1], [rx - 90, 78, 1], [rx + shopW * 0.668, deck - 190, 0.8], [w * 0.36, deck + 40, 0.62], [w * 0.8, deck + 40, 0.62]],
  }
}
function tall(w: number, view: number, list: { work: Work; open: boolean }[], sources: number, deals: number): Plan {
  const m = 10
  const wide = w - m * 2
  const shown = list.filter((b, i) => b.open || i === list.findIndex((x) => !x.open))
  let y = 108
  const mode = box(m, y, wide, 42)
  y += 58
  const bays = shown.map(({ work, open }): Bay => {
    const rack = open ? 168 : 74
    const b = { work, open, sign: box(m, y, wide, 46), rack: box(m, y + 48, wide, rack), rail: open ? box(m, y + 52 + rack, wide, 124) : box(m + 34, y + 58, wide - 68, 54) }
    y += 52 + rack + (open ? 124 : 0) + 24
    return b
  })
  const shop = box(m, y, wide, deals ? 46 + deals * 116 : 0)
  y += shop.h + 12
  const ledge = box(m, y, wide, 64)
  y += 64
  const deck = y
  const kevin = box(m, y + 14, wide, 142)
  y += 170
  const low = y
  const fuse = box(m, y + 26, wide, 150)
  y += 190
  const rows = Math.ceil(sources / 2)
  const cell = 166
  const src = Array.from({ length: 10 }, (_, i) => box(m + (i % 2) * (wide / 2), y + Math.floor(i / 2) * cell, wide / 2, cell - 8))
  const h = Math.max(view, y + rows * cell + 20)
  const floors = [box(0, 0, w, 164), ...bays.map((b, i) => box(0, b.sign.y - 10, w, (bays[i + 1]?.sign.y ?? shop.y) - b.sign.y)), box(0, shop.y - 10, w, deck - shop.y + 10), box(0, deck, w, low - deck), box(0, low, w, h - low)]
  return {
    w, h, small: true, bays, deck, ledge, shop, kevin, mode, fuse, low: box(0, low, w, h - low), sources: src, floors,
    holes: bays.filter((b) => b.open).map((b) => box(-20, b.sign.y - 4, w + 40, b.rack.y + b.rack.h - b.sign.y + 8)),
    window: box(m, 12, 124, 84),
    cool: box(m + 134, 12, wide - 134, 84),
    pipe: box(w - 40, deck, 26, 150),
    lamps: [[w * 0.4, 58, 0.7], ...bays.map((b, i): [number, number, number] => [w * (i % 2 ? 0.16 : 0.84), b.sign.y + 66, 0.75]), [w * 0.5, shop.y + 30, 0.8], [w * 0.25, deck + 40, 0.7], [w * 0.7, low + 46, 0.9], [w * 0.3, low + 330, 0.7], [w * 0.7, low + 640, 0.7]],
  }
}

// ---------------------------------------------------------------- pictures
export const pics = ['wall', 'floor', 'wood', 'steel', 'cloth', 'view1', 'view2', 'view3', 'view4'].map((n) => load(`/scene/keller-${n}.webp`))
const scene = (n: string) => load(`/scene/keller-${n}.webp`)
export const good = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0
export function sheet(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')!] as const
}
type G = CanvasRenderingContext2D
/** A photo cutout with a soft shadow, standing on (x, y). */
export function stand(g: G, id: string, x: number, y: number, h: number, turn = 0, shade = 0.5) {
  const i = load(id[0] === '/' ? id : `/cut/${id}.webp`)
  if (!good(i)) return 0
  const w = (h * i.naturalWidth) / i.naturalHeight
  g.save()
  g.translate(x, y)
  if (shade) {
    const s = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.6)
    s.addColorStop(0, `rgba(8,4,4,${shade})`)
    s.addColorStop(1, 'rgba(8,4,4,0)')
    g.save()
    g.scale(1, 0.16)
    g.fillStyle = s
    g.fillRect(-w, -w, w * 2, w * 2)
    g.restore()
  }
  g.rotate(turn)
  g.drawImage(i, -w / 2, -h, w, h)
  g.restore()
  return w
}
const fill = (g: G, tile: HTMLImageElement, zoom: number, x = 0, y = 0) => {
  const p = good(tile) ? g.createPattern(tile, 'repeat') : null
  p?.setTransform(new DOMMatrix([zoom, 0, 0, zoom, x, y]))
  return p ?? '#4a3325'
}
/** A piece of wood, lit from above. */
export function plank(g: G, b: Box, o: { upright?: boolean; dark?: number; shadow?: number } = {}) {
  g.save()
  if (o.shadow !== 0) {
    g.shadowColor = '#0a0506b0'
    g.shadowBlur = o.shadow ?? 14
    g.shadowOffsetY = (o.shadow ?? 14) * 0.5
  }
  g.fillStyle = '#4a3020'
  g.fillRect(b.x, b.y, b.w, b.h)
  g.restore()
  g.save()
  g.beginPath()
  g.rect(b.x, b.y, b.w, b.h)
  g.clip()
  const at = b.x * 1.7 + b.y * 2.3
  if (o.upright) {
    g.translate(b.x, b.y)
    g.rotate(Math.PI / 2)
    g.fillStyle = fill(g, scene('wood'), 0.42, at % 200, at % 170)
    g.fillRect(0, -b.w, b.h, b.w)
    g.rotate(-Math.PI / 2)
    g.translate(-b.x, -b.y)
  } else {
    g.fillStyle = fill(g, scene('wood'), 0.42, at % 200, at % 170)
    g.fillRect(b.x, b.y, b.w, b.h)
  }
  const l = o.upright ? g.createLinearGradient(b.x, 0, b.x + b.w, 0) : g.createLinearGradient(0, b.y, 0, b.y + b.h)
  l.addColorStop(0, '#ffe3b055')
  l.addColorStop(0.18, '#ffe3b000')
  l.addColorStop(0.6, '#0a050500')
  l.addColorStop(1, '#0a0505a8')
  g.fillStyle = l
  g.fillRect(b.x, b.y, b.w, b.h)
  if (o.dark) (g.fillStyle = `rgba(12,7,8,${o.dark})`), g.fillRect(b.x, b.y, b.w, b.h)
  g.restore()
}
export function cable(g: G, pts: [number, number][], thick: number, color = '#17131a', shine = '#8f8790') {
  const go = () => {
    g.beginPath()
    g.moveTo(...pts[0])
    for (let i = 1; i < pts.length - 2; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
    if (pts.length > 2) g.quadraticCurveTo(...pts[pts.length - 2], ...pts[pts.length - 1])
    else g.lineTo(...pts[1])
    g.stroke()
  }
  g.save()
  g.lineCap = 'round'
  g.lineWidth = thick
  g.strokeStyle = color
  g.shadowColor = '#000a'
  g.shadowBlur = 5
  g.shadowOffsetY = 4
  go()
  g.restore()
  g.save()
  g.lineCap = 'round'
  g.translate(-thick * 0.16, -thick * 0.2)
  g.lineWidth = Math.max(0.7, thick * 0.2)
  g.strokeStyle = shine
  g.globalAlpha = 0.6
  go()
  g.restore()
}

// ---------------------------------------------------------------- the room
const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 31.7) * 43758.5453
  return x - Math.floor(x)
}
/** A hole has the outline of the bricks that are missing. */
function hole(b: Box, k: number) {
  const p = new Path2D()
  const bw = 66 * k
  const bh = 23 * k
  for (let r = Math.floor(b.y / bh) - 1; r * bh < b.y + b.h + bh; r++)
    for (let c = Math.floor(b.x / bw) - 2; c * bw < b.x + b.w + bw * 2; c++) {
      const x = (c + (r % 2 ? 0.5 : 0)) * bw
      const y = r * bh
      const d = Math.max(b.x - (x + bw / 2), x + bw / 2 - b.x - b.w, b.y - (y + bh / 2), y + bh / 2 - b.y - b.h)
      if (d < (seeded(r * 71 + c * 13) - 0.45) * 34 * k) p.rect(x - 0.6, y - 0.6, bw + 1.2, bh + 1.2)
    }
  return p
}
export const horizon = 0.42
/** Everything that never moves. */
export function room(c: HTMLCanvasElement, p: Plan, stage: Stage, dpr: number, more: (g: G) => void, after: (g: G) => void) {
  c.width = p.w * dpr
  c.height = p.h * dpr
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  g.imageSmoothingQuality = 'high'
  const k = p.small ? 0.68 : Math.max(p.w / 1600, 0.94)
  for (const [i, f] of p.floors.entries()) {
    g.save()
    g.beginPath()
    g.rect(f.x, f.y, f.w, f.h)
    g.clip()
    g.fillStyle = '#5a4034'
    g.fillRect(f.x, f.y, f.w, f.h)
    const from = (i * 353) % 1100
    if (good(scene('wall'))) for (let x = 0; x < f.w; x += 1600 * k) g.drawImage(scene('wall'), p.small ? from : 0, ((i * 390) % 520) * 1.3, 2080 - (p.small ? from : 0), 650 * 1.3, x, f.y, (2080 - (p.small ? from : 0)) / 1.3 * k, 650 * k)
    if (f.h > 650 * k) g.drawImage(scene('wall'), 0, 640, 2080, 520, 0, f.y + 650 * k, 1600 * k, 400 * k)
    g.restore()
  }
  // Two floors: concrete down where the power stands, wood above.
  const base = p.small ? p.low.y + 178 : p.low.y + (p.h - 40 - p.low.y) * 0.4
  if (good(scene('floor'))) g.drawImage(scene('floor'), p.small ? 600 : 0, 0, p.small ? 1000 : 2400, 390, 0, base, p.w, p.small ? p.h - base : Math.max(p.h - base, 240))
  const s = g.createLinearGradient(0, base - 34, 0, base + 16)
  s.addColorStop(0, '#0000')
  s.addColorStop(0.68, '#0b0607c0')
  s.addColorStop(1, '#0000')
  g.fillStyle = s
  g.fillRect(0, base - 34, p.w, 50)

  // Every source of power has its own place, marked on the floor long before it arrives.
  g.save()
  g.strokeStyle = g.fillStyle = '#efe0b8'
  g.globalAlpha = 0.9
  g.lineWidth = 3.5
  g.font = `400 ${p.small ? 30 : 26}px "Bagel Fat One", sans-serif`
  g.textAlign = 'center'
  if (!p.small) for (const [i, b] of p.sources.entries()) {
    const [top, foot] = [base + 14, p.h - 12]
    const lean = (x: number) => p.w / 2 + (x - p.w / 2) * 1.05
    g.beginPath()
    g.moveTo(b.x + 5, top)
    g.lineTo(lean(b.x + 5), foot)
    g.moveTo(b.x + b.w - 5, top)
    g.lineTo(lean(b.x + b.w - 5), foot)
    g.stroke()
    g.fillText(String(i + 1), b.x + b.w / 2, top + (foot - top) * 0.52)
  }
  g.restore()
  if (!stage) for (const b of p.bays) shelf(g, b, p.small)
  more(g)
  light(g, p)

  // What lies behind the wall has its own light.
  if (stage) for (const b of p.holes) {
    const path = hole(b, k)
    g.save()
    g.shadowColor = '#000'
    g.shadowBlur = 16
    g.fillStyle = '#1a0f0d'
    g.fill(path)
    g.restore()
    g.save()
    g.clip(path)
    if (good(scene('wall'))) {
      g.globalAlpha = 0.42
      g.drawImage(scene('wall'), 0, 0, 2080, 1170, b.x, b.y - 30, b.w * 1.1, Math.max(b.h * 1.3, b.w * 0.6))
      g.globalAlpha = 1
    }
    const deep = 10 * k
    g.translate(deep * 0.7, deep)
    g.clip(path)
    g.translate(-deep * 1.4, 0)
    g.clip(path)
    g.translate(deep * 0.7, -deep)
    view(g, stage, b)
    g.restore()
  }
  if (stage) for (const b of p.bays) if (!b.open) nailed(g, b.rack)
  for (const f of p.floors.slice(1)) plank(g, box(-4, f.y - 2, p.w + 8, p.small ? 12 : 15), { shadow: 22 })
  plank(g, box(-4, -6, p.w + 8, 14), { shadow: 26, dark: 0.35 })
  after(g)
  for (const [x, y] of p.lamps) bulb(g, x, y, Math.max(0, ...p.floors.map((f) => f.y).filter((f) => f < y)))
}
function view(g: G, stage: Stage, b: Box) {
  const i = scene('view' + stage)
  if (!good(i)) return
  // The horizon of the picture has to lie on the horizon of the cards.
  const s = Math.max(b.w / 2400, b.h / 1040)
  g.drawImage(i, b.x + b.w / 2 - 1200 * s, b.y + (b.h - 1040 * s) * horizon, 2400 * s, 1040 * s)
}
function light(g: G, p: Plan) {
  const q = 0.25
  const [c, l] = sheet(p.w * q, p.h * q)
  l.scale(q, q)
  l.fillStyle = '#5d4d54'
  l.fillRect(0, 0, p.w, p.h)
  l.globalCompositeOperation = 'lighter'
  const lamp = (x: number, y: number, r: number, power: number, color: string) => {
    const a = l.createRadialGradient(x, y, 0, x, y, r)
    a.addColorStop(0, color)
    a.addColorStop(1, '#0000')
    l.globalAlpha = power
    l.fillStyle = a
    l.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const size = p.small ? 260 : Math.max(420, p.w * 0.33)
  for (const [x, y, power] of p.lamps) lamp(x, y + 30, size, power, '#d3a066')
  lamp(p.window.x + p.window.w / 2, p.window.y + 60, 260, 0.5, '#6f8fc4')
  g.save()
  g.globalCompositeOperation = 'multiply'
  g.imageSmoothingEnabled = true
  g.drawImage(c, 0, 0, p.w, p.h)
  g.restore()
}
function bulb(g: G, x: number, y: number, from: number) {
  cable(g, [[x, from], [x + 1, (from + y) / 2], [x, y - 12]], 2.6)
  g.fillStyle = '#2b211c'
  g.fillRect(x - 5, y - 15, 10, 11)
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (const [r, a] of [[120, 0.24], [46, 0.45], [17, 0.95]]) {
    const l = g.createRadialGradient(x, y + 4, 0, x, y + 4, r)
    l.addColorStop(0, `rgba(255,196,116,${a})`)
    l.addColorStop(1, 'rgba(255,150,60,0)')
    g.fillStyle = l
    g.fillRect(x - r, y + 4 - r, r * 2, r * 2)
  }
  g.restore()
  g.fillStyle = '#fff3d6'
  g.beginPath()
  g.ellipse(x, y + 4, 7, 9, 0, 0, 7)
  g.fill()
}
/** How many boards a shelf has, and where they are. */
export const boards = (b: Box) => {
  const n = between(2, Math.round(b.h / 84), 5)
  return Array.from({ length: n }, (_, i) => b.y + ((i + 1) * b.h) / n - 8)
}
function shelf(g: G, b: Bay, small: boolean) {
  const r = b.rack
  if (!b.open && small) return void nailed(g, r)
  // The back of the shelf lies in the shade.
  g.fillStyle = '#0d070866'
  g.fillRect(r.x, r.y, r.w, r.h)
  plank(g, box(r.x - 2, r.y - 4, 11, r.h + 6), { upright: true })
  plank(g, box(r.x + r.w - 9, r.y - 4, 11, r.h + 6), { upright: true })
  for (const y of boards(r)) {
    const s = g.createLinearGradient(0, y + 9, 0, y + 38)
    s.addColorStop(0, '#080405c0')
    s.addColorStop(1, '#08040500')
    g.fillStyle = s
    g.fillRect(r.x + 9, y + 9, r.w - 18, 30)
    plank(g, box(r.x - 4, y, r.w + 8, 9), { shadow: 7 })
  }
  if (!b.open) nailed(g, r)
}
function nailed(g: G, r: Box) {
  for (const [a, y] of [[-0.06, 0.2], [0.05, 0.52], [-0.03, 0.82]]) {
    g.save()
    g.translate(r.x + r.w / 2, r.y + r.h * y)
    g.rotate(a)
    const h = between(18, r.h * 0.16, 34)
    plank(g, box(-r.w / 2 - 6, -h / 2, r.w + 12, h))
    g.fillStyle = '#1b1210'
    for (const x of [-r.w / 2 + 6, r.w / 2 - 6]) for (const d of [-5, 5]) g.fillRect(x, d - 1, 2.4, 2.4)
    g.restore()
  }
}

// ---------------------------------------------------------------- the cards
/** Where the three fans sit on the photo, as parts of its width and height: x, y, radius across, radius down. */
export const fans: [number, number, number, number][] = [[0.325, 0.446, 0.15, 0.262], [0.616, 0.405, 0.13, 0.246], [0.87, 0.361, 0.11, 0.232]]
export const card = () => load('/cut/karte.webp')
export const ratio = () => (good(card()) ? card().naturalWidth / card().naturalHeight : 1.6)
/** Smaller copies of a picture: scaling 380 pixels down to 12 every time looks bad and takes long. */
const copies = new Map<string, HTMLCanvasElement>()
function small(key: string, src: CanvasImageSource & { width: number; height: number }, w: number, paint?: (g: G, w: number, h: number) => void) {
  const size = [16, 32, 64, 128, 256, 400].find((x) => x >= w) ?? 400
  const id = key + size
  let c = copies.get(id)
  if (!c) {
    const [n, g] = sheet(size, (size * src.height) / src.width)
    g.imageSmoothingQuality = 'high'
    let from: CanvasImageSource & { width: number; height: number } = src
    while (from.width > size * 2) {
      const [m, k] = sheet(from.width / 2, from.height / 2)
      k.drawImage(from, 0, 0, m.width, m.height)
      from = m
    }
    g.drawImage(from, 0, 0, n.width, n.height)
    if (paint) {
      g.globalCompositeOperation = 'source-atop'
      paint(g, n.width, n.height)
    }
    copies.set(id, (c = n))
  }
  return c
}
const veil = (color: string) => (g: G, w: number, h: number) => ((g.fillStyle = color), g.fillRect(0, 0, w, h))
/** One card that is `w` wide: running, or waiting for power. */
export const single = (w: number, on = true) => (good(card()) ? small(on ? 'on' : 'off', card(), w, on ? undefined : veil('#0b0709b8')) : undefined)

/** Eight cards make one row. In every stage a row is something else. `at` says where its cards are, 0 to 1. */
const each = 8
type Group = { w: number; h: number; at: [x: number, y: number, w: number][] }
const groups: Record<1 | 2 | 3 | 4, () => Group> = {
  1: () => ({ w: 400, h: 214, at: Array.from({ length: each }, (_, i) => [0.055 + (i % 4) * 0.225, i < 4 ? 0.53 : 0.05, 0.215]) }),
  2: () => ({ w: 400, h: 250, at: Array.from({ length: each }, (_, i) => [[0.05, 0.255, 0.57, 0.775][i % 4], i < 4 ? 0.72 : 0.47, 0.175]) }),
  3: () => ({ w: 400, h: 150, at: Array.from({ length: each }, (_, i) => [i * 0.122 + 0.005, 0.12 + 0.1 * Math.sin(i * 1.3), 0.15]) }),
  4: () => ({ w: 400, h: 190, at: Array.from({ length: each }, (_, i) => [i * 0.12 + 0.02, 0.1 + 0.42 * seeded(i + 4), 0.15]) }),
}
const made = new Map<string, HTMLCanvasElement>()
export const cardsOf = (stage: 1 | 2 | 3 | 4) => groups[stage]()
function group(stage: 1 | 2 | 3 | 4, n: number, on: number, v: number) {
  const key = `${stage}/${n}/${on}/${v}`
  let c = made.get(key)
  if (c || !good(card())) return c
  const { w, h, at } = groups[stage]()
  const [s, g] = sheet(w, h)
  if (stage === 1) {
    g.fillStyle = '#0c0b0dcc'
    g.fillRect(12, 8, w - 24, h - 14)
  }
  if (stage === 2) for (const x of [0.02, 0.54]) if (n > (x > 0.5 ? 2 : 0)) house(g, x * w, 0.44 * w, h, seeded(x * 90 + v * 7 + 1))
  const cardAt = (i: number) => {
    const [x, y, cw] = at[i]
    const i2 = single(cw * w, i < on)!
    const ch = cw * w / ratio()
    g.save()
    g.translate((x + cw / 2) * w, y * h + ch / 2)
    if (stage === 3) {
      g.fillStyle = '#231a14'
      g.fillRect(-2.5, 0, 5, h)
      g.rotate(-0.1)
    }
    if (stage === 4) {
      g.rotate((seeded(i + 20) - 0.5) * 0.7)
      // Solar panels left and right make a satellite of anything.
      for (const s of [-1, 1]) {
        g.fillStyle = '#c9a24a'
        g.fillRect(s > 0 ? cw * w * 0.4 : -cw * w * 0.4 - 6, -1.5, 6, 3)
        const x0 = s > 0 ? cw * w * 0.46 : -cw * w * 0.46 - 22
        g.fillStyle = '#23407e'
        g.fillRect(x0, -9, 22, 18)
        g.fillStyle = '#7fb0ff66'
        for (let k = 0; k < 3; k++) g.fillRect(x0 + 1 + k * 7.3, -8, 5.6, 7), g.fillRect(x0 + 1 + k * 7.3, 1, 5.6, 7)
      }
    }
    g.shadowColor = '#000c'
    g.shadowBlur = 5
    g.shadowOffsetY = 3
    g.drawImage(i2, (-cw * w) / 2, -ch / 2, cw * w, ch)
    g.restore()
  }
  // Two houses fill up one after the other, racks from the lower board.
  for (let i = 0; i < n; i++) cardAt(stage === 2 ? [0, 1, 4, 5, 2, 3, 6, 7][i] : i)
  if (stage === 1) {
    g.fillStyle = fill(g, scene('steel'), 0.3) as CanvasPattern
    for (const y of [0.45, 0.94]) g.fillRect(4, y * h, w - 8, 9)
    for (const x of [4, w - 13]) g.fillRect(x, 0, 9, h)
    g.fillStyle = '#fff3'
    for (const y of [0.45, 0.94]) g.fillRect(4, y * h, w - 8, 1.6)
  }
  made.set(key, (c = s))
  return c
}
/** Timber frame, plaster, a red roof. The windows are for the cards. */
function house(g: G, x: number, w: number, h: number, r: number) {
  const top = h * 0.4
  const area = (color: string | CanvasPattern | CanvasGradient, x0: number, y0: number, w0: number, h0: number) => ((g.fillStyle = color), g.fillRect(x0, y0, w0, h0))
  area(['#c9b48c', '#b98f6d', '#a9a893', '#c2a24f'][Math.floor(r * 4)], x + 6, top, w - 12, h - top)
  const beam = (x0: number, y0: number, x1: number, y1: number) => {
    g.lineWidth = 6.5
    g.strokeStyle = '#24150e'
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo(x1, y1)
    g.stroke()
    g.lineWidth = 1.2
    g.strokeStyle = '#8a5f3f'
    g.beginPath()
    g.moveTo(x0 - 2, y0 - 2)
    g.lineTo(x1 - 2, y1 - 2)
    g.stroke()
  }
  const [l, m, q, mid] = [x + 9, x + w / 2, x + w - 9, h * 0.705]
  for (const [a, b] of [[l, m], [m, q]]) (beam(a, h - 3, b, mid), beam(b, mid, a, top + 3))
  for (const y of [top + 3, mid, h - 4]) beam(x + 6, y, x + w - 6, y)
  for (const k of [l, m, q]) beam(k, top, k, h)
  g.save()
  g.globalCompositeOperation = 'source-atop'
  g.globalAlpha = 0.5
  g.globalCompositeOperation = 'multiply'
  area(fill(g, scene('cloth'), 0.5), x + 6, top, w - 12, h - top)
  g.restore()
  // Evening sun from the right, dusk on the left, dirt at the bottom.
  const sun = g.createLinearGradient(x, 0, x + w, 0)
  sun.addColorStop(0, '#120a1450')
  sun.addColorStop(0.5, '#120a1400')
  sun.addColorStop(1, '#ffb05a55')
  area(sun, x + 6, top, w - 12, h - top)
  const dirt = g.createLinearGradient(0, h * 0.8, 0, h)
  dirt.addColorStop(0, '#0a060600')
  dirt.addColorStop(1, '#0a0606b0')
  area(dirt, x + 6, h * 0.8, w - 12, h * 0.2)
  area('#3a2620', x + w * 0.68, 0, w * 0.09, h * 0.16)
  area('#6e4a38', x + w * 0.745, 0, w * 0.025, h * 0.16)
  g.save()
  g.beginPath()
  g.moveTo(x - 7, top + 5)
  g.lineTo(x + w * 0.2, h * 0.07)
  g.lineTo(x + w * 0.8, h * 0.07)
  g.lineTo(x + w + 7, top + 5)
  g.closePath()
  g.clip()
  area('#4a1f17', x - 8, 0, w + 16, top + 6)
  for (let y = h * 0.07, k = 0; y < top + 5; y += 5.6, k++) for (let a = x - 10 + (k % 2) * 4; a < x + w + 8; a += 8) {
    const t = seeded(a * 3.1 + k * 17 + r)
    area(`rgb(${122 + t * 62},${52 + t * 30},${36 + t * 18})`, a, y, 7, 4.6)
  }
  const shade = g.createLinearGradient(x, 0, x + w, top)
  shade.addColorStop(0, '#0d060c80')
  shade.addColorStop(0.5, '#0d060c10')
  shade.addColorStop(1, '#ffb05a60')
  area(shade, x - 8, 0, w + 16, top + 6)
  g.restore()
  const eaves = g.createLinearGradient(0, top + 4, 0, top + 18)
  eaves.addColorStop(0, '#080405c0')
  eaves.addColorStop(1, '#08040500')
  area(eaves, x + 6, top + 4, w - 12, 14)
}

/** Air between here and there. */
const air: Record<1 | 2 | 3 | 4, string> = { 1: '96,88,68', 2: '122,72,52', 3: '176,110,62', 4: '46,92,160' }
export type Spot = { x: number; y: number; w: number; on: boolean }
/** Rows of cards, the nearest first: depth, middle, foot, width, height. */
export function rows(b: Bay, h: Box, stage: 1 | 2 | 3 | 4, n: number) {
  const { w, h: gh } = groups[stage]()
  const mid = b.rack.x + b.rack.w / 2
  const vp = h.x + h.w / 2
  const hy = h.y + h.h * horizon
  const foot = b.rack.y + b.rack.h + (stage === 4 ? -14 : 2)
  const list: { z: number; x: number; y: number; w: number; h: number; n: number }[] = []
  for (let k = 0; k * each < n; k++) {
    const z = 1 + k * (stage === 4 ? 0.36 : 0.42)
    const wide = (Math.min(b.rack.w * 1.02, (foot - hy) * (stage === 1 ? 1.9 : 1.75)) * (k ? 1 : 1)) / z
    const x = mid + (vp - mid) * (1 - 1 / (1 + (z - 1) * 0.2)) + (stage > 1 ? (seeded(k + mid) - 0.5) * wide * 0.3 : 0)
    let y = hy + (foot - hy) / z
    if (stage === 3) y += (Math.sin(k * 1.1 + mid) * 9) / z
    if (stage === 4) y += (((x - vp) / h.w) ** 2 * h.h * 0.5) - Math.max(0, 26 - k * 3)
    list.push({ z, x, y, w: wide, h: (wide * gh) / w, n: Math.min(each, n - k * each) })
  }
  return list
}
/** Draws one bay of cards. Returns the ones that are near enough to look at: their fans turn. */
export function cards(g: G, p: Plan, b: Bay, stage: Stage, n: number, lit: number): Spot[] {
  if (!n || !good(card())) return []
  const near: Spot[] = []
  if (!stage) {
    const ys = boards(b.rack)
    const tall_ = b.rack.h / ys.length - 15
    const cw = Math.min(tall_ * ratio(), b.rack.w * 0.56)
    const ch = cw / ratio()
    const per = Math.ceil(n / ys.length)
    const room_ = b.rack.w - 24 - cw
    // Fill from the lowest board. Many cards lean on each other like books.
    for (let i = 0; i < n; i++) {
      const row = i % ys.length
      const col = Math.floor(i / ys.length)
      const step = Math.min(cw * 0.98, room_ / Math.max(1, per - 1))
      const x = b.rack.x + 12 + col * step
      const y = ys[ys.length - 1 - row] + 2
      const on = i < lit
      g.save()
      g.shadowColor = '#000b'
      g.shadowBlur = 8
      g.shadowOffsetX = 3
      g.drawImage(single(cw * 1.6, on)!, x, y - ch, cw, ch)
      g.restore()
      // Hidden ones have nothing to turn.
      if (step > cw * 0.5 || col === per - 1 || i + ys.length >= n) near.push({ x, y: y - ch, w: cw, on })
    }
    return near
  }
  const h = p.small ? p.holes[p.bays.filter((x) => x.open).indexOf(b)] : p.holes[0]
  const list = rows(b, h, stage, n)
  const { at } = groups[stage]()
  let left = n
  const lits = list.map((r) => {
    const on = Math.max(0, Math.min(r.n, lit - (n - left)))
    left -= r.n
    return on
  })
  for (let k = list.length - 1; k >= 0; k--) {
    const r = list[k]
    const v = stage === 2 ? k % 4 : 0
    const src = group(stage, r.n, lits[k], v)
    if (!src) continue
    const fog = Math.min(6, Math.floor((1 - 1 / r.z) * 7.4))
    if (stage !== 4 && r.w > 20) {
      g.fillStyle = `rgba(6,4,5,${0.5 / Math.sqrt(r.z)})`
      g.beginPath()
      g.ellipse(r.x, r.y, r.w * 0.52, r.w * 0.05, 0, 0, 7)
      g.fill()
    }
    g.drawImage(small(`g${stage}/${r.n}/${lits[k]}/${v}/${fog}`, src, r.w * 1.5, fog ? veil(`rgba(${air[stage]},${fog * 0.115})`) : undefined), r.x - r.w / 2, r.y - r.h, r.w, r.h)
    if (k < 3) for (let i = 0; i < r.n; i++) {
      const [x, y, w] = at[stage === 2 ? [0, 1, 4, 5, 2, 3, 6, 7][i] : i]
      const q = { x: r.x - r.w / 2 + x * r.w, y: r.y - r.h + y * r.h, w: w * r.w, on: i < lits[k] }
      // Whatever stands behind something else does not have to move.
      const hidden = stage !== 4 && list.slice(0, k).some((f) => q.x + q.w > f.x - f.w / 2 && q.x < f.x + f.w / 2 && q.y + q.w / ratio() > f.y - f.h)
      if (!hidden) near.push(q)
    }
  }
  return near
}
