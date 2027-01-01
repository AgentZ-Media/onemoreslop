// The parts of the studio: which piece of a picture is shown, the reels, the words that are burned in.
import { pop, thud } from './audio'
import { html, load } from './kit'
import { acts, looks, signs, whos } from './video-text'
import type { Crop } from './video-gl'
import type { Sign } from './video-text'

const W = 480
const H = 720
/** The part of the picture that fills a frame of this shape (width / height). Heads are always near the top. */
export function cropOf(shape: number): Crop {
  const ch = W / shape / H
  if (ch <= 1) return [0, (1 - ch) * 0.12, 1, ch]
  return [(1 - 1 / ch) / 2, 0, 1 / ch, 1]
}
/** Behind these speakers hangs the emblem of a real organisation. It becomes a golden wall: outlines around it, in 640ths of the width. */
const emblems: Record<string, string> = {
  'oma-rede': '290,0 632,0 632,110 600,170 540,192 462,190 448,180 425,135 385,100 340,88 296,88',
  'baby-rede': '316,0 574,0 574,150 530,196 470,196 462,150 440,108 395,92 325,92',
  'garnele-rede': '402,0 640,0 640,175 590,205 530,200 520,180 500,130 430,130 410,100',
  'nonne-rede': '260,0 514,0 514,95 470,155 428,162 428,110 412,78 385,62 340,60 295,78 266,98',
  'karpfen-rede': '368,0 640,0 640,200 560,226 490,218 478,180 462,140 425,108 382,98',
  'zahnarzt-rede': '266,0 590,0 590,165 540,230 468,238 462,180 440,128 400,96 335,90 290,96 258,120',
}
async function cover(id: string) {
  const img = new Image()
  img.src = `/clip/${id}.webp`
  await img.decode()
  const sheet = (w: number, h: number) => {
    const c = document.createElement('canvas')
    ;[c.width, c.height] = [w, h]
    return [c, c.getContext('2d')!] as const
  }
  // Tiny and large again is the softest blur there is, and every browser can do it.
  const [tiny, t] = sheet(15, 22)
  t.drawImage(img, 0, 0, 15, 22)
  const [mask, m] = sheet(120, 180)
  m.beginPath()
  for (const p of emblems[id].split(' ')) m.lineTo(+p.split(',')[0] * 0.1875, +p.split(',')[1] * 0.1875)
  m.fill()
  const [soft, s] = sheet(W, H)
  s.imageSmoothingQuality = 'high'
  s.drawImage(tiny, 0, 0, W, H)
  s.globalCompositeOperation = 'destination-in'
  s.drawImage(mask, 0, 0, W, H)
  const [out, o] = sheet(W, H)
  o.drawImage(img, 0, 0, W, H)
  o.drawImage(soft, 0, 0)
  const blob = await new Promise<Blob | null>((ok) => out.toBlob(ok, 'image/jpeg', 0.9))
  if (blob) ready.set(id, URL.createObjectURL(blob))
}
const ready = new Map<string, string>()
/** If a picture does not load, the same person is shown doing something else. */
const missing = new Set<string>()
export function picture(w: number, a: number) {
  const id = `${whos[w].id}-${acts[a].id}`
  if (missing.has(id)) return `/clip/${whos[w].id}-tanz.webp`
  return id in emblems ? (ready.get(id) ?? '') : `/clip/${id}.webp`
}
/** Called once, before anything is shown. */
export function prepare() {
  for (const id in emblems) void cover(id).catch(() => missing.add(id))
}
export async function decoded(w: number, a: number) {
  while (!picture(w, a)) await new Promise((ok) => setTimeout(ok, 30))
  let i = load(picture(w, a))
  await i.decode().catch(() => {})
  if (!i.naturalWidth) {
    missing.add(`${whos[w].id}-${acts[a].id}`)
    i = load(picture(w, a))
    await i.decode().catch(() => {})
  }
  return i
}
/** A picture inside a box of any shape, cropped like the film. `pad` in CSS is not needed: the box cuts it off. */
export function still(w: number, a: number, shape: number, look = -1) {
  const [x, y, cw, ch] = cropOf(shape)
  return `<i class="vd-still" style="background-image:url(${picture(w, a) || `/clip/${whos[w].id}-tanz.webp`});background-size:${100 / cw}% ${100 / ch}%;background-position:${cw < 1 ? (x / (1 - cw)) * 100 : 0}% ${ch < 1 ? (y / (1 - ch)) * 100 : 0}%;${look < 0 ? '' : `filter:${looks[look].css}`}"></i>`
}
const square = (pic: string, [x, y, s]: [number, number, number]) => {
  const h = (s * W) / H
  return `background-image:url(/clip/${pic}.webp);background-size:${100 / s}% auto;background-position:${s < 1 ? (x / (1 - s)) * 100 : 0}% ${(y / (1 - h)) * 100}%`
}
export const faceOf = (w: number) => square(`${whos[w].id}-${whos[w].pic}`, whos[w].face)
export const sign = (s: Sign) => `<svg class="vd-sign ${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${signs[s].d}"/></svg>`

/** One reel of the machine. Positions count in symbols; the strip repeats itself at both ends. */
export class Reel {
  el: HTMLElement
  /** The symbol in the middle. */
  at = 0
  pinned = false
  private strip: HTMLElement
  private pos = 0
  private size = 0
  private from = 0
  private to = 0
  private run = -1
  private going = false
  private n: number
  constructor(items: { art: string; sign: Sign }[]) {
    this.n = items.length
    const one = (i: number) => {
      const k = (i + this.n) % this.n
      return `<span data-k="${k}"><i style="${items[k].art}"></i>${sign(items[k].sign)}<em></em></span>`
    }
    this.el = html(`<div class="vd-reel"><div>${Array.from({ length: this.n + 4 }, (_, i) => one(i - 2)).join('')}</div></div>`)
    this.strip = this.el.firstElementChild as HTMLElement
  }
  art(k: number, css: string) {
    for (const e of this.strip.querySelectorAll<HTMLElement>(`[data-k="${k}"] > i`)) e.style.cssText = css
  }
  hot(k: number, on: boolean) {
    for (const e of this.strip.querySelectorAll(`[data-k="${k}"]`)) e.classList.toggle('hot', on)
  }
  set(k: number) {
    this.at = this.pos = k
    this.place()
  }
  fit() {
    this.size = (this.strip.children[1] as HTMLElement)?.offsetTop - (this.strip.children[0] as HTMLElement)?.offsetTop
    this.place()
  }
  spin() {
    this.going = true
    this.run = -1
  }
  /** Comes to rest at k, a little too far first. */
  stop(k: number) {
    this.going = false
    this.at = k
    this.from = this.pos
    const near = Math.ceil(this.pos + 2)
    this.to = near + ((((k - near) % this.n) + this.n) % this.n)
    while (this.to - this.pos > 7) this.from = this.pos = this.pos + 1
    this.run = 0
  }
  get busy() {
    return this.going || this.run >= 0
  }
  step(dt: number, fast = 16) {
    if (!this.busy) return
    const was = Math.floor(this.pos)
    if (this.going) this.pos += dt * fast
    else {
      this.run = Math.min(1, this.run + dt / 0.62)
      const p = this.run - 1
      this.pos = this.from + (this.to - this.from) * (1 + 2.4 * p * p * p + 1.4 * p * p)
      if (this.run === 1) {
        this.run = -1
        this.pos = this.at
        thud()
      }
    }
    if (Math.floor(this.pos) !== was) pop()
    this.strip.style.filter = this.going ? 'blur(1.5px)' : ''
    this.place()
  }
  private place() {
    const p = ((this.pos % this.n) + this.n) % this.n
    this.strip.style.transform = `translate3d(0,${-(p + 2) * this.size}px,0)`
  }
}

type Bit = { from: number; to: number; words: string[]; k: number; long: number }
/** Subtitles the way the apps do it: a few words at a time, the spoken one glows. */
export class Words {
  length = 0
  private bits: Bit[] = []
  private shown = -1
  private lit = -1
  readonly el: HTMLElement
  constructor(el: HTMLElement) {
    this.el = el
  }
  set(lines: string[], start: number, end: number) {
    const parts = lines.flatMap((l, k) => {
      const out: { words: string[]; k: number }[] = []
      for (const w of l.split(' ')) {
        const last = out.at(-1)
        // Never a single small word alone on the screen, never more than about two lines.
        if (last && (last.words.join(' ').length + w.length < 17 || /^[….!?0-9]+$/.test(w)) && !/[.!?:]$/.test(last.words.at(-1)!)) last.words.push(w)
        else out.push({ words: [w], k })
      }
      return out
    })
    const weight = (p: { words: string[] }) => 6 + p.words.join(' ').length + (/[.!?:]$/.test(p.words.at(-1)!) ? 5 : 0)
    const all = parts.reduce((s, p) => s + weight(p), 0)
    let t = start
    this.bits = parts.map((p) => {
      const d = (weight(p) / all) * (end - start)
      const b = { ...p, from: t, to: t + d, long: Math.max(...p.words.map((w) => w.length)) }
      t += d
      return b
    })
    this.length = end
    this.clear()
  }
  clear() {
    this.shown = this.lit = -1
    this.el.textContent = ''
  }
  step(t: number) {
    const i = this.bits.findIndex((b) => t >= b.from && t < b.to)
    if (i < 0) return this.shown >= 0 ? this.clear() : undefined
    const b = this.bits[i]
    if (i !== this.shown) {
      this.shown = i
      this.lit = -1
      this.el.style.setProperty('--fit', String(Math.min(12.4, 90 / (b.long * 0.66))))
      this.el.innerHTML = `<p>${b.words.map((w) => `<b>${w}</b>`).join(' ')}</p>`
    }
    const w = Math.min(b.words.length - 1, Math.floor(((t - b.from) / Math.max(0.3, (b.to - b.from) * 0.8)) * b.words.length))
    if (w !== this.lit) {
      this.lit = w
      ;[...this.el.querySelectorAll('b')].forEach((e, k) => e.classList.toggle('on', k === w))
    }
  }
}
