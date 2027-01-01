import type { Line } from './data'
import * as eco from './eco'
import { lost } from './shop'
import type { Area, Ever, Run, Work } from './eco'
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
// Asking the window every frame would force a layout every frame.
let wide = innerWidth
addEventListener('resize', () => (wide = innerWidth))
export const phone = () => wide < 860
/** Not much room at the top, once there are doors. */
export const tight = () => wide < [860, 1240, 1240, 1240, 1240, 1400, 1400, 1600, 1600][+(document.body.dataset.doors ?? 0)]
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
/** The short forms every idle game uses, in both languages. */
const units = ['M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc']
/** Numbers are always digits, never words. Small ones may show one decimal (`fine`), for rates per second. */
export function fmt(n: number, fine = false) {
  if (n < 1e6) return (fine && n < 100 ? Math.floor(n * 10) / 10 : Math.floor(n)).toLocaleString(lang)
  const u = Math.floor(Math.log10(n) * (1 + 1e-12) / 3) - 2
  if (u >= units.length) return n.toExponential(2).replace('e+', ' × 10^')
  return (n / 10 ** (6 + u * 3)).toLocaleString(lang, { maximumFractionDigits: n / 10 ** (6 + u * 3) < 100 ? 1 : 0 }) + units[u]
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
type Plain<T> = { [K in keyof T]: T[K] extends Set<string> ? string[] : T[K] }
type Save = { v: 2; at: number; plan: string; run: Plain<Run>; ever: Ever }
const testing = !!(query.get('at') || query.get('l') || query.get('end') || query.get('fresh')) && import.meta.env.DEV
const kept = testing ? undefined : read<Save | undefined>('slop-save', undefined)
export const saved = kept?.v === 2 ? kept : undefined
const wake = (): Run => {
  const r = eco.newRun()
  if (!saved) return r
  const x = saved.run
  return { ...r, ...x, cards: { ...r.cards, ...x.cards }, own: new Set(x.own), skills: new Set(x.skills), flags: new Set(x.flags) }
}
/** This model, and everything that outlives it. Both are plain objects: change them, then call touch(). */
export const run: Run = wake()
export const ever: Ever = { ...eco.newEver(), ...saved?.ever }
// Endings found in the first version of the game still count.
if (!saved && !testing) for (const id of read<string[]>('slop-ends', [])) if (!ever.ends.includes(id)) ever.ends.push(id)
let sums: eco.Sum | undefined
/** Factors for a while: something goes viral, somebody is patient. Set one, then call touch(). hub.ts takes them away again. */
export const boost: Record<string, number> = {}
/** All multipliers, added up. */
export const S = () => {
  if (!sums) {
    sums = eco.sum(run, ever)
    for (const k in boost) sums.all *= boost[k]
  }
  return sums
}
/** Something was bought, learned or decided. */
export const touch = () => void (sums = undefined)
/** What happens on the page, for everybody who wants to know. */
export type News = { bought: string; auto: string; opened: Area; grade: string; year: number; aha: number; skill: string; front: Area; flag: string; round: number; viral: number; ended: string; exit: number; save: number }
const ears: Partial<Record<keyof News, ((x: any) => void)[]>> = {}
export const on = <K extends keyof News>(k: K, f: (x: News[K]) => void) => void ((ears as Record<string, ((x: any) => void)[]>)[k] ??= []).push(f)
export const emit = <K extends keyof News>(k: K, x: News[K]) => ears[k]?.forEach((f) => f(x))
/** A decision of the story, 'beat:answer'. */
export const decide = (flag: string, axis: Partial<Run['axis']> = {}) => {
  run.flags.add(flag)
  for (const k in axis) run.axis[k as keyof Run['axis']] += axis[k as keyof Run['axis']]!
  touch()
  emit('flag', flag)
}
/** Decided in this run? decided('horst') gives the answer. */
export const decided = (beat: string) => [...run.flags].find((f) => f.startsWith(beat + ':'))?.slice(beat.length + 1)
/** Does the model behave in this special way? See `rule` in skills.ts. */
export const rule = (id: string) => S().rules.has(id)
export const open = (a: Area) => eco.open(run, a)

export const own = run.own
export const has = (id: string) => own.has(id)
/** What the parts of the page share. main.ts and hub.ts fill in the functions. */
export const game = {
  get likes() { return run.likes },
  set likes(n: number) { run.likes = n },
  get total() { return run.total },
  set total(n: number) { run.total = n },
  get made() { return run.made },
  set made(n: number) { run.made = n },
  /** A show has the stage: the machine stands still. */
  paused: false,
  /** Something opaque lies over the whole page: whatever is only there to be looked at may rest. */
  covered: false,
  /** Something wants attention: no second event at the same time. */
  busy: false,
  /** The area on screen. */
  front: 'bild' as Area,
  slots: () => (has('wand') ? 9 : has('vier') ? 4 : has('zwei') ? 2 : 1) + (rule('facette') && has('zwei') ? (has('wand') ? 3 : has('vier') ? 2 : 1) : 0),
  /** What one picture earns when the player makes it. */
  perPic: () => eco.worth(run, S(), 'bild', game.slots(), 2.5) / game.slots(),
  /** 1: the picture machine is on screen. 2: something else is. */
  get act() { return game.front === 'bild' ? 1 : 2 },
  /** Whatever parts of the page want to find again after a reload. Lost with the model. */
  store: run.store,
  /** Set at the very end, when the number is counted by hand. */
  last: 0,
  /** The last press of the button belongs to the ending. */
  onPress: undefined as undefined | (() => void),
  /** The number at the top right. */
  online: 0,
  /** People who have left so far: because of offers, and because of everything else. */
  get gone() { return lost() },
  set gone(n: number) { run.gone += n - lost() },
  /** How many people a purchase drives away right now. */
  leaves: (_id: string): number => 0,
  /** Likes, with a sticker that flies from `_from` to the counter. */
  earn: (_n: number, _from: DOMRect) => {},
  say: (_line: Line) => {},
  tell: (_text: string, _hold?: number) => {},
  /** Shows another area. */
  go: (_a: Area) => {},
  /** Plays an ending and then leads to the next model. */
  end: (_id: string) => {},
}
/** Likes per second from everything that runs by itself. */
export const income = () => eco.rates(run, S(), game.front)
/** What a deliberate action in an area earns, in pieces and in seconds of that area's own work. See eco.worth. */
export const worth = (w: Work, pieces: number, seconds?: number) => eco.worth(run, S(), w, pieces, seconds)
/** UN estimate for 1 July 2026, growing by about 2.2 people a second. */
export const everybody = () => 8_300_678_395 + ((Date.now() - Date.UTC(2026, 6, 1)) / 1000) * 2.2
/** Likes worth so many clicks, whatever a click is worth by now. */
export const gift = (clicks: number) => Math.round(clicks * Math.max(game.perPic() * game.slots(), income() * 1.2))

let gone = testing
/** Since when nobody has looked at this tab. Time that stands still is paid out later, so a save in between must not hide it. */
let hiddenAt = document.hidden ? Date.now() : 0
document.addEventListener('visibilitychange', () => (hiddenAt = document.hidden ? Date.now() : 0))
/** How long the page was closed, in seconds. */
export const away = saved ? Math.max(0, (Date.now() - saved.at) / 1000) : 0
export const save = () => {
  if (gone || (!run.made && !ever.runs && !ever.drawings.length)) return
  run.likes = Math.floor(run.likes)
  emit('save', 0)
  write('slop-save', { v: 2, at: hiddenAt || Date.now(), plan: document.body.dataset.plan ?? '', run: { ...run, own: [...run.own], skills: [...run.skills], flags: [...run.flags] }, ever } satisfies Save)
}
/** Puts another model in the place of this one and starts the page again. */
export function swap(next: Run) {
  Object.assign(run, next)
  run.own = next.own
  run.made = Math.max(1, run.made)
  document.body.dataset.plan = ''
  delete ears.save // What lies on the table belongs to the old model.
  save()
  gone = true
  location.href = location.pathname
}
/** Forgets everything, also what the models have learned. */
export function forget() {
  gone = true
  try {
    for (const k of ['slop-save', 'slop-ends']) localStorage.removeItem(k)
  } catch {
    // Nothing was kept.
  }
  location.href = location.pathname
}
/** True only the very first time, also after a reload and for every later model. Nobody hears a one-time line twice. */
export const first = (key: string) => !ever.seen.includes('1:' + key) && !!ever.seen.push('1:' + key)
export const ended = () => ever.ends
export const finish = (id: string) => void (ever.ends.includes(id) || (ever.ends.push(id), touch(), save()))
