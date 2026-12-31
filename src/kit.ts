import type { Line } from './data'
import { lang, tr } from './lang'

export const $ = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector(q) as T
export function html<T extends HTMLElement = HTMLElement>(s: string) {
  const t = document.createElement('template')
  t.innerHTML = s.trim()
  return t.content.firstElementChild as T
}
export const rnd = (n: number) => Math.floor(Math.random() * n)
export const any = <T>(a: readonly T[]) => a[rnd(a.length)]
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
export const phone = () => innerWidth < 860
// The page itself is written in German. Where it says data-en, the English text takes over.
if (lang === 'en') {
  document.documentElement.lang = lang
  for (const e of document.querySelectorAll<HTMLElement>('[data-en]')) {
    const label = ['aria-label', 'content'].find((a) => e.hasAttribute(a))
    if (label) e.setAttribute(label, e.dataset.en!)
    else e.innerHTML = e.dataset.en!
  }
}
const query = new URLSearchParams(location.search)
/** Playtest switches: ?s=5 runs five times as fast, ?l=5000 starts with 5000 likes, ?at=nudel right before that purchase. */
export const dev = (key: string) => (import.meta.env.DEV && Number(query.get(key))) || 0
export const startAt = import.meta.env.DEV ? (query.get('at') ?? '') : ''
/** ?end=gut plays one ending. */
export const endAt = import.meta.env.DEV ? (query.get('end') ?? '') : ''
export const speed = dev('s') || 1
export const wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms / speed))
const units = tr([' Mio.', ' Mrd.', ' Bio.', ' Brd.'], ['M', 'B', 'T', 'Q'])
export function fmt(n: number) {
  if (n < 1e6) return Math.floor(n).toLocaleString(lang)
  const u = Math.min(3, Math.floor(Math.log10(n) / 3) - 2)
  return (n / 10 ** (6 + u * 3)).toLocaleString(lang, { maximumFractionDigits: 1 }) + units[u]
}
export function bump(el: HTMLElement, cls = 'bump') {
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
}
/** Hands out a list in order and starts over at the end. */
const at = new Map<unknown, number>()
export function next<T>(list: readonly T[]) {
  const i = ((at.get(list) ?? -1) + 1) % list.length
  at.set(list, i)
  return list[i]
}
const path = (d: string, fill = false) => `<svg viewBox="0 0 24 24" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}><path d="${d}"/></svg>`
const heart = 'M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 2.2c0 6.2-9 11.7-9 11.7z'
export const icon = {
  heart: path(heart, true),
  love: path(heart),
  thumb: path('M7 11v9H4v-9zM7 11l4-8c1.700 0 2.500 1.200 2.200 2.800L12.500 9H18a2 2 0 0 1 2 2.400l-1.400 7A2 2 0 0 1 16.600 20H7'),
  talk: path('M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z'),
  share: path('M14 5l7 7-7 7v-4C8 15 5 17 3 20c0-6 4-10 11-11z'),
  plane: path('M21 3L10 14M21 3l-7 18-4-7-7-4z'),
  save: path('M6 3h12v18l-6-5-6 5z'),
  bell: path('M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4'),
  search: path('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5'),
  close: path('M5 5l14 14M19 5L5 19'),
  sound: path('M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11'),
  mute: path('M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4'),
}

export const images = new Map<string, HTMLImageElement>()
export function load(src: string) {
  let i = images.get(src)
  if (!i) {
    i = new Image()
    i.src = src
    void i.decode().catch(() => {})
    images.set(src, i)
  }
  return i
}
/** A photographic cutout glued onto the page. */
export const cut = (id: string, cls = '') => `<img class="cut ${cls}" alt="" src="/cut/${id}.webp" draggable="false">`

export const own = new Set<string>()
export const has = (id: string) => own.has(id)
/** What the parts of the page share. main.ts fills in the functions. */
export const game = {
  likes: 0,
  total: 0,
  made: 0,
  /** A show has the stage: the machine stands still. */
  paused: false,
  /** Something wants attention: no second event at the same time. */
  busy: false,
  slots: () => (has('vier') ? 4 : has('zwei') ? 2 : 1),
  perPic: () =>
    (has('finger2') ? 8 : has('finger1') ? 3 : 1) * (has('buch') ? 2 : 1) * (has('nudel') ? 3 : 1) * (has('finger3') ? 2 : 1) * (has('kram') ? 3 : 1) * (has('garnele') ? 3 : 1) * (has('wein') ? 2 : 1) * (has('tick') ? 4 : 1) * (has('bots') ? 10 : 1) * (has('futter') ? 5 : 1) * (has('leser') ? 4 : 1),
  /** 1: pictures. 2: the agent builds the internet again (act2.ts). */
  act: 1,
  /** Whatever later parts want to find again after a reload. Kept in the save. */
  store: {} as Record<string, unknown>,
  /** Set at the very end, when the number is counted by hand. */
  last: 0,
  /** The last press of the button belongs to the ending. */
  onPress: undefined as undefined | (() => void),
  /** The number at the top right. */
  online: 0,
  /** People who have left so far. */
  gone: 0,
  /** How many people a purchase drives away right now. */
  leaves: (_id: string): number => 0,
  earn: (_n: number, _from: DOMRect) => {},
  say: (_line: Line) => {},
  tell: (_text: string, _hold?: number) => {},
}
/** UN estimate for 1 July 2026, growing by about 2.2 people a second. */
export const everybody = () => 8_300_678_395 + ((Date.now() - Date.UTC(2026, 6, 1)) / 1000) * 2.2
/** Likes worth so many clicks, whatever a click is worth by now. */
export const gift = (clicks: number) => Math.round(clicks * game.perPic() * game.slots())

// ---------------------------------------------------------------- memory, on this device only
const read = <T>(k: string, or: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null') ?? or
  } catch {
    return or
  }
}
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    // Private windows may refuse. Then the game simply starts over next time.
  }
}
export type Save = { v: 1; own: string[]; likes: number; total: number; made: number; plan: string; act: number; seconds: number; store: Record<string, unknown> }
const testing = !!(query.get('at') || query.get('l') || query.get('end') || query.get('fresh')) && import.meta.env.DEV
export const saved = testing ? undefined : read<Save | undefined>('slop-save', undefined)
let gone = testing
export const save = (seconds: number) => {
  if (gone || game.last || !game.made) return
  write('slop-save', { v: 1, own: [...own], likes: Math.round(game.likes), total: Math.round(game.total), made: game.made, plan: document.body.dataset.plan ?? '', act: game.act, seconds, store: game.store } satisfies Save)
}
/** Starts the whole game over. Found endings stay. */
export function forget() {
  gone = true
  try {
    localStorage.removeItem('slop-save')
  } catch {
    // Nothing was kept.
  }
  location.href = location.pathname
}
export const ended = () => read<string[]>('slop-ends', [])
export const finish = (id: string) => write('slop-ends', [...new Set([...ended(), id])])
