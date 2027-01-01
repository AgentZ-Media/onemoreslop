// A sheet of paper and a pencil that behave like paper and a pencil. No undo: there was none.
import './pad.css'
import { drum, nope, sfx, toss } from './audio'
import { bump, html, rnd } from './kit'
import { tr } from './lang'

export type Pad = {
  el: HTMLElement
  strokes: () => number
  /** Seconds between the first and the last line. */
  took: () => number
  /** Nothing on it, or nothing left on it. */
  blank: () => boolean
  /** The drawing on its paper, small enough to be kept for ever. */
  picture: () => string
  /** Called whenever a line begins. */
  onDraw?: () => void
  close: () => void
}
const side = 720
export const paper = '#f3eee1'

/** Pencil lead does not make lines, it leaves crumbs. A few different crumbs are enough. */
const crumbs = (soft: boolean) => Array.from({ length: 8 }, () => {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')!
  const d = g.createImageData(32, 32)
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const r = Math.hypot(x - 15.5, y - 15.5) / 15.5
    const i = (y * 32 + x) * 4
    d.data[i] = 34
    d.data[i + 1] = 31
    d.data[i + 2] = 33
    d.data[i + 3] = r > 1 ? 0 : soft ? 150 * (1 - r) : 235 * (1 - r ** 3) * (Math.random() < 0.3 ? 0.12 : 0.45 + Math.random() * 0.55)
  }
  g.putImageData(d, 0, 0)
  return c
})
const ball = '<svg viewBox="0 0 60 56" aria-hidden="true"><path fill="#e9e3d4" d="M9 17L22 5l16-2 14 10 5 17-7 16-17 7-18-3L4 36z"/><path fill="#cfc8b6" d="M22 5l7 14-20-2zM38 3l-9 16 18 5 5-11zM29 19L16 33 4 36l5-19zM47 24l10 6-7 16-12-9zM16 33l12 8 10-4 12 9-17 7-18-3z" opacity=".75"/><path fill="none" stroke="#a49c88" stroke-width="1.2" d="M22 5l7 14 18 5 10 6M29 19L16 33l12 8 10-4M9 17l20 2M47 24l-9 13 12 9M28 41l5 12M4 36l12-3-1 17"/></svg>'

export function pad(): Pad {
  const el = html(`<div class="pd"><div class="pd-sheet"><canvas width="${side}" height="${side}" aria-label="${tr('Zeichenblatt', 'Drawing paper')}"></canvas></div><img class="pd-hand" alt="" src="/cut/pencil.webp" draggable="false"><i class="pd-floor" aria-hidden="true"></i>
    <div class="pd-tools"><button class="pd-rub"><i><u></u></i><span>${tr('Radiergummi', 'Eraser')}</span></button><button class="pd-new">${ball}<span>${tr('Zerknüllen', 'Crumple')}</span></button></div></div>`)
  const $ = <T extends HTMLElement>(q: string) => el.querySelector<T>(q)!
  const c = $<HTMLCanvasElement>('canvas')
  const g = c.getContext('2d', { willReadFrequently: true })!
  const [lead, soft] = [crumbs(false), crumbs(true)]
  const [hand, rub, sheet] = [$('.pd-hand'), $<HTMLButtonElement>('.pd-rub'), $('.pd-sheet')]
  let rubbing = false
  let rubber = 1
  let n = 0
  let [first, last] = [0, 0]
  type P = { x: number; y: number; w: number }
  let now: P | undefined
  let mid: P | undefined
  let speed = 0
  const it: Pad = {
    el,
    strokes: () => n,
    took: () => Math.max(1, Math.round((last - first) / 1000)),
    blank() {
      const d = g.getImageData(0, 0, side, side).data
      let ink = 0
      for (let i = 3; i < d.length; i += 64) if (d[i] > 40) ink++
      return ink < 4
    },
    picture() {
      const o = document.createElement('canvas')
      o.width = o.height = 300
      const q = o.getContext('2d')!
      q.fillStyle = paper
      q.fillRect(0, 0, 300, 300)
      q.imageSmoothingQuality = 'high'
      q.drawImage(c, 0, 0, 300, 300)
      let best = ''
      for (const k of [0.75, 0.55, 0.35, 0.2]) {
        best = o.toDataURL('image/webp', k)
        if (!best.startsWith('data:image/webp')) best = o.toDataURL('image/jpeg', k)
        if (best.length < 38_000) break
      }
      return best
    },
    close() {
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    },
  }
  const at = (e: PointerEvent): P => {
    const r = c.getBoundingClientRect()
    const p = { x: ((e.clientX - r.left) / r.width) * side, y: ((e.clientY - r.top) / r.height) * side, w: 0 }
    const d = now ? Math.hypot(p.x - now.x, p.y - now.y) : 0
    speed += (d - speed) * 0.35
    // Slow and careful is dark and wide, fast is thin. A real pen knows better.
    p.w = e.pointerType === 'pen' && e.pressure ? 4 + e.pressure * 9 : Math.max(5, 10 - speed * 0.12)
    if (now) p.w = now.w + (p.w - now.w) * 0.3
    return p
  }
  const dot = (x: number, y: number, w: number) => {
    const s = rubbing ? 46 + rubber * 30 : w
    g.globalAlpha = rubbing ? 0.6 : 0.62
    g.globalCompositeOperation = rubbing ? 'destination-out' : 'source-over'
    g.drawImage((rubbing ? soft : lead)[rnd(8)], x - s / 2, y - s / 2, s, s)
  }
  /** From the middle of the last piece to the middle of this one, bent around the point between them. */
  const line = (a: P, b: P, d: P) => {
    const far = Math.hypot(b.x - a.x, b.y - a.y) + Math.hypot(d.x - b.x, d.y - b.y)
    const steps = Math.max(1, Math.ceil(far / (rubbing ? 8 : 1.5)))
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const u = 1 - t
      dot(u * u * a.x + 2 * u * t * b.x + t * t * d.x, u * u * a.y + 2 * u * t * b.y + t * t * d.y, u * a.w + t * d.w)
    }
    if (!rubbing) return
    rubber = Math.max(0, rubber - far / 5200)
    rub.style.setProperty('--left', String(rubber))
    if (rubber) return
    // They used to be finite.
    rubbing = false
    now = undefined
    rub.disabled = true
    el.classList.remove('pd-rubbing')
    rub.querySelector('span')!.textContent = tr('Alle.', 'All gone.')
    nope()
  }
  c.onpointerdown = (e) => {
    if (e.button) return
    e.preventDefault()
    e.stopPropagation()
    try {
      c.setPointerCapture(e.pointerId)
    } catch {
      // A made-up pointer cannot be held. It draws anyway.
    }
    speed = 0
    now = undefined
    now = mid = at(e)
    now.w = Math.min(6, now.w)
    dot(now.x, now.y, now.w)
    last = performance.now()
    first ||= last
    if (!rubbing) n++
    void sfx('film-stift', 0.6)
    it.onDraw?.()
    el.classList.add('pd-down')
  }
  c.onpointermove = (e) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      const r = el.getBoundingClientRect()
      hand.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`
      el.classList.add('pd-held')
    }
    if (!now || !mid) return
    const all = e.getCoalescedEvents?.() ?? []
    for (const x of all.length ? all : [e]) {
      if (!now) return
      const p = at(x)
      if (Math.hypot(p.x - now.x, p.y - now.y) < 1.5) continue
      const m: P = { x: (now.x + p.x) / 2, y: (now.y + p.y) / 2, w: (now.w + p.w) / 2 }
      line(mid, now, m)
      if (!now) return
      now = p
      mid = m
    }
    last = performance.now()
  }
  c.onpointerleave = () => now || el.classList.remove('pd-held')
  const up = () => {
    if (now && mid) line(mid, now, now)
    now = mid = undefined
    el.classList.remove('pd-down')
  }
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  rub.onclick = () => {
    rubbing = !rubbing
    el.classList.toggle('pd-rubbing', rubbing)
    drum(1)
  }
  let balls = 0
  $('.pd-new').onclick = () => {
    if (it.blank()) return nope()
    toss()
    g.clearRect(0, 0, side, side)
    n = first = 0
    bump(sheet, 'pd-fresh')
    // What was not good enough stays next to the table.
    const b = html(`<i class="pd-ball" style="--x:${[-9, 101, -15, 107, -5, 97][balls % 6]}%;--y:${[72, 80, 45, 52, 88, 30][balls % 6]}%;--t:${rnd(300)}deg">${ball}</i>`)
    if (balls++ < 6) $('.pd-floor').append(b)
  }
  return it
}
