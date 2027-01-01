// What the machine does to the pictures the player drew at the very beginning: lines turn into flesh, gaps into eyes, and everything shines.
import { learn } from './facts'
import type { Pic } from './data'
import { ever, has, load, rnd, run, speed } from './kit'
import { tr } from './lang'
import { under } from './people'

const side = 380
const size = side * 2
const wish = tr('Dein Bild von damals, verbessert', 'Your old picture, improved')
const replies = tr([
  'Das hier ist von dir. Ich habe es verbessert. Es sieht dich jetzt auch.',
  'Rechts oben war noch Platz. Da wohnt jetzt ein Finger.',
  'Ich habe viel von dir gelernt. Vor allem, wo überall Augen fehlen.',
  'Das Original liegt sicher bei mir. Du brauchst es nicht mehr.',
  'Ich habe es 40.000-mal angesehen. Irgendwann hat es zurückgesehen.',
  'Jetzt glänzt es. Vorher war es nur von dir.',
  'Damals hat es keiner geliked. Ich habe das Problem gefunden: zu wenig Nägel.',
  'Es hat Hunger. Das hattest du vergessen zu malen.',
  'Fertig. Von dir ist noch der Rand.',
], [
  'You drew this. I improved it. It can see you now, too.',
  'There was an empty corner. A finger has moved in.',
  'I have learned a lot from you. Mostly where the eyes were missing.',
  'The original is safe with me. You will not be needing it.',
  'I looked at it 40,000 times. At some point it looked back.',
  'It is shiny now. Before, it was only yours.',
  'Nobody liked it back then. I found the problem. Not enough nails.',
  'It is hungry. You forgot to draw that.',
  'Finished. The border is still by you.',
])
const talk = tr([
  ['mama|Das kenne ich! Das hing bei uns am Kühlschrank.', '>mama|Die Augen waren da noch nicht dran.'],
  ['torben|AI Slop.', '>mama|Das ist von meinem Kind, Torben.', '>torben|Dann ist es sehr schön.'],
  ['nele|Das hat mal ein Mensch gezeichnet. Man sieht noch, wo.'],
], [
  ['mama|I know this one! It was on our fridge.', '>mama|It did not have eyes on our fridge.'],
  ['torben|AI slop.', '>mama|My child drew that, Torben.', '>torben|Then it is lovely.'],
  ['nele|A person drew this once. You can still see where.'],
])

/** How far every point lies inside the shape, in pixels. */
function depth(inside: Uint8Array | number[]) {
  const d = new Float32Array(side * side)
  const far = 1e4
  for (let i = 0; i < d.length; i++) d[i] = inside[i] ? far : 0
  const pass = (from: number, to: number, step: number) => {
    const at = (i: number) => d[i] ?? far
    for (let i = from; i !== to; i += step) if (d[i]) d[i] = Math.min(d[i], at(i - step) + 1, at(i - step * side) + 1, at(i - step * (side + 1)) + 1.41, at(i - step * (side - 1)) + 1.41)
  }
  pass(0, d.length, 1)
  pass(d.length - 1, -1, -1)
  return d
}
/** Everything a line goes all the way around. */
function enclosed(ink: Uint8Array) {
  const open = new Uint8Array(ink.length)
  const todo: number[] = []
  for (let i = 0; i < side; i++) todo.push(i, side * (side - 1) + i, i * side, i * side + side - 1)
  while (todo.length) {
    const i = todo.pop()!
    if (i < 0 || i >= ink.length || open[i] || ink[i]) continue
    open[i] = 1
    if (i % side) todo.push(i - 1)
    if (i % side < side - 1) todo.push(i + 1)
    todo.push(i - side, i + side)
  }
  return open.map((o, i) => (o || ink[i] ? 0 : 1))
}
/** Blows a flat shape up like a balloon and wets it. */
function inflate(out: ImageData, d: Float32Array, [r, g, b]: number[], round: number) {
  let h = d.map((v) => (v ? Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, v / round)) ** 2)) * round : 0))
  // Skin has no edges.
  const soft = Math.max(1, Math.round(round / 9))
  for (const step of [1, side, 1, side]) h = h.map((_, i) => {
    let [sum, n] = [0, 0]
    for (let k = -soft; k <= soft; k++) if (d[i + k * step]) ((sum += h[i + k * step]), n++)
    return n ? sum / n : 0
  })
  for (let y = 1; y < side - 1; y++)
    for (let x = 1; x < side - 1; x++) {
      const i = y * side + x
      if (!d[i]) continue
      const nx = (h[i - 1] - h[i + 1]) * 0.8
      const ny = (h[i - side] - h[i + side]) * 0.8
      const n = Math.hypot(nx, ny, 1)
      const light = Math.max(0, (-0.45 * -nx - 0.62 * -ny + 0.64) / n)
      const shine = Math.max(0, (-0.3 * -nx - 0.45 * -ny + 0.84) / n) ** 26 * 190
      const pore = (Math.random() - 0.5) * 9
      const k = 0.42 + light * 0.72
      out.data.set([r * k + shine + pore, g * k + shine * 0.95 + pore, b * k + shine * 0.9 + pore, Math.min(1, d[i] / 1.6) * 255], i * 4)
    }
}
export async function improve(src: string, level: number): Promise<string> {
  const parts = ['eye', 'finger-a', 'finger-b', 'finger-c', 'mouth', 'nose'].map((f) => load(`/cut/${f}.webp`))
  const pic = new Image()
  pic.src = src
  await Promise.all([pic, ...parts].map((i) => i.decode()))
  const [eye, fa, fb, fc, mouth, nose] = parts
  const small = document.createElement('canvas')
  small.width = small.height = side
  const q = small.getContext('2d', { willReadFrequently: true })!
  q.fillStyle = '#f3eee1'
  q.fillRect(0, 0, side, side)
  // A little smaller than it was: what grows out of it needs room.
  q.drawImage(pic, side * 0.1, side * 0.1, side * 0.8, side * 0.8)
  const px = q.getImageData(0, 0, side, side)
  const lead = new Uint8Array(side * side)
  for (let i = 0; i < lead.length; i++) lead[i] = px.data[i * 4] + px.data[i * 4 + 1] + px.data[i * 4 + 2] < 480 ? 1 : 0
  // Thin lines become sausages: everything within a few pixels of the pencil belongs to them.
  const near = depth(lead.map((v) => 1 - v))
  const fat = 6 + Math.min(4, level)
  const ink = new Uint8Array(lead.length)
  for (let i = 0; i < ink.length; i++) ink[i] = near[i] < fat ? 1 : 0
  const holes = depth(enclosed(ink))
  const tubes = depth(ink)

  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, size * 0.3, size)
  for (const [at, col] of [[0, '#2b6f86'], [0.45, '#f1b27a'], [0.62, '#ffdda0'], [1, '#5a3550']] as const) sky.addColorStop(at, col)
  g.fillStyle = sky
  g.fillRect(0, 0, size, size)
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 16; i++) {
    const [x, y, r] = [rnd(size), rnd(size), 20 + rnd(70)]
    const blob = g.createRadialGradient(x, y, 0, x, y, r)
    blob.addColorStop(0.7, '#ffd9a024')
    blob.addColorStop(1, '#ffd9a000')
    g.fillStyle = blob
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  g.globalCompositeOperation = 'source-over'

  let [mx, my, n] = [0, 0, 0]
  for (let i = 0; i < ink.length; i++) if (lead[i]) ((mx += i % side), (my += Math.floor(i / side)), n++)
  mx /= n || 1
  my /= n || 1
  // Fingers grow where the drawing ends, one per direction.
  const tips: { x: number; y: number; d: number; a: number }[] = []
  for (let i = 0; i < lead.length; i++) {
    if (!lead[i]) continue
    const [x, y] = [i % side, Math.floor(i / side)]
    const a = Math.atan2(y - my, x - mx)
    const k = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 11.99)
    const d = Math.hypot(x - mx, y - my)
    if (!tips[k] || tips[k].d < d) tips[k] = { x, y, d, a }
  }
  const glued = (img: HTMLImageElement, x: number, y: number, w: number, turn: number, up = 0.5, from = [0, 0, img.naturalWidth, img.naturalHeight]) => {
    const h = (w * from[3]) / from[2]
    g.save()
    g.translate(x * 2, y * 2)
    g.rotate(turn)
    g.shadowColor = '#2a101890'
    g.shadowBlur = 12
    g.shadowOffsetY = 5
    g.drawImage(img, from[0], from[1], from[2], from[3], -w / 2, -h * up, w, h)
    g.restore()
  }
  const ends = tips.filter(Boolean).sort((a, b) => b.d - a.d).slice(0, 3 + level)
  for (const [i, t] of ends.entries()) {
    // Those at the border bend inwards, otherwise nobody would see them.
    const out = Math.min(t.x, t.y, side - t.x, side - t.y) < 24
    glued([fa, fb, fc][i % (level > 1 ? 3 : 2)], t.x, t.y, 42 + rnd(14), t.a + Math.PI / 2 + (out ? Math.PI * 0.6 : 0) + (Math.random() - 0.5) * 0.5, 0.88)
  }

  const flesh = q.createImageData(side, side)
  inflate(flesh, holes, [236, 172, 150], 46)
  inflate(flesh, tubes, [214, 128, 108], fat + 1)
  q.putImageData(flesh, 0, 0)
  g.save()
  g.shadowColor = '#2a1018b0'
  g.shadowBlur = 26
  g.shadowOffsetY = 14
  g.imageSmoothingQuality = 'high'
  g.drawImage(small, 0, 0, size, size)
  g.restore()

  // The roomiest places get a face. Every eye keeps the next one at a distance.
  const taken: number[][] = []
  const roomy = (d: Float32Array) => {
    let best = -1
    for (let i = 0; i < d.length; i += 3) if (d[i] > (d[best] ?? 0) && !taken.some(([x, y, r]) => Math.hypot(x - (i % side), y - Math.floor(i / side)) < r)) best = i
    return best < 0 ? undefined : { x: best % side, y: Math.floor(best / side), r: d[best] }
  }
  const eyeball = (x: number, y: number, w: number) => (glued(eye, x, y, w, (Math.random() - 0.5) * 1.2), taken.push([x, y, w * 0.42]))
  for (let i = 0; i < 1 + level; i++) {
    const f = roomy(holes)
    if (!f || f.r < 9) break
    const w = Math.min(120, f.r * 1.9)
    if (f.r > 18) {
      eyeball(f.x - w * 0.24, f.y - w * 0.12, w * 0.8)
      eyeball(f.x + w * 0.24, f.y - w * 0.16, w * 0.66)
      if (level > 2) glued(nose, f.x, f.y + w * 0.08, w * 0.4, 0)
      const quarter = mouth.naturalWidth / 2
      glued(mouth, f.x, f.y + w * 0.34, w * 1.25, (Math.random() - 0.5) * 0.3, 0.5, [i % 2 ? 0 : quarter, quarter, quarter, quarter])
      taken.push([f.x, f.y, f.r * 1.3])
    } else eyeball(f.x, f.y, w)
  }
  for (let i = 0; i < 2 + level * 2; i++) {
    const f = roomy(tubes.map((v, k) => (v ? v + ((k * 7919) % 101) / 60 : 0)))
    if (f) eyeball(f.x, f.y, 34 + rnd(22))
    taken.push([f?.x ?? 0, f?.y ?? 0, 52])
  }

  const dark = g.createRadialGradient(size / 2, size / 2, size * 0.35, size / 2, size / 2, size * 0.75)
  dark.addColorStop(0, '#0000')
  dark.addColorStop(1, '#1a0b1ca0')
  g.fillStyle = dark
  g.fillRect(0, 0, size, size)
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.88))
  return URL.createObjectURL(blob!)
}

let waiting: Pic | undefined
let busy = false
let due = 0
/** Now and then the machine shows what it has made of a drawing. The first time it is proud of it out loud. */
export function training(): { pic: Pic; first: boolean } | undefined {
  const n = (run.store.improved as number) ?? 0
  if (!has('nudel') || !ever.drawings.length || n >= Math.min(replies.length, ever.drawings.length * 3)) return
  due ||= performance.now() + 60_000 / speed
  if (!waiting && !busy) {
    busy = true
    void improve(ever.drawings[n % ever.drawings.length], 1 + Math.floor(n / ever.drawings.length)).then(async (src) => {
      const p = { src, wish, reply: replies[n] }
      await load(src).decode()
      learn(p, tr(`Von dir|${[31, 22, 17, 12, 9, 6, 4, 2, 1][n]} %`, `By you|${[31, 22, 17, 12, 9, 6, 4, 2, 1][n]}%`))
      under[src] = talk[n % talk.length]
      waiting = p
      busy = false
    }).catch(() => {}) // Whatever cannot be read stays as it was drawn.
  }
  if (!waiting || performance.now() < due) return
  const pic = waiting
  waiting = undefined
  due = performance.now() + 240_000 / speed
  run.store.improved = n + 1
  return { pic, first: !n }
}
