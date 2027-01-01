// Which picture comes next. Every era is a deck: shuffled once per model, and nothing comes twice before the deck is through.
import { eras, spoken, type Pic } from './data'
import { any, game, has, images, load, run } from './kit'

export type Era = keyof typeof eras
type Kept = { left: Partial<Record<Era, string[]>>; laps: Partial<Record<Era, number>>; big: string[] }
const kept = () => (run.store.deck ??= { left: {}, laps: {}, big: [] }) as Kept
const bySrc = new Map<string, [Pic, Era]>()
for (const e in eras) for (const p of eras[e as Era]) bySrc.set(p.src, [p, e as Era])
/** What has to be bought for which era, oldest first. */
const order: [Era, string][] = [['augen', ''], ['finger', 'finger1'], ['nudel', 'nudel'], ['kram', 'kram'], ['garnele', 'garnele'], ['gelb', 'gelb'], ['blister', 'blister'], ['brumm', 'brumm'], ['glanz', 'glanz'], ['brei', 'futter']]
const open = () => order.filter(([, id]) => !id || has(id)).map(([e]) => e)

const asked = new Set<string>()
const missing = new Set<string>()
/** The file is missing. Such a picture never reaches the frame. */
export const lost = (src: string) => missing.has(src)
function fetchPic(src: string) {
  if (asked.has(src)) return
  asked.add(src)
  load(src).addEventListener('error', () => missing.add(src))
}
export const ready = (src: string) => !!images.get(src)?.complete && !!images.get(src)!.naturalWidth
function deck(e: Era) {
  const k = kept()
  let left = (k.left[e] ?? []).filter((s) => bySrc.has(s) && !lost(s))
  if (!left.length) {
    if (k.left[e]) k.laps[e] = (k.laps[e] ?? 0) + 1
    left = eras[e].map((p) => p.src).filter((s) => !lost(s) && s !== last)
    for (let i = left.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[left[i], left[j]] = [left[j], left[i]]
    }
  }
  return (k.left[e] = left)
}
const speech = (e: Era) => eras[e].filter((p) => spoken.includes(p.src.replace(/^.*\/|\.\w+$/g, '')) && !kept().big.includes(p.src) && !lost(p.src))
/** Fetches only what is about to be shown. */
export function ahead(e: Era = open().at(-1)!) {
  const n = e === open().at(-1) || fresh.includes(e) ? Math.max(4, Math.min(12, game.slots() * 2)) : 2
  for (const s of deck(e).slice(0, n)) fetchPic(s)
  if (!has('bots')) for (const p of speech(e).slice(0, 2)) fetchPic(p.src)
}
let last = ''
/** Takes a picture out of the deck, if there is one that fits. */
function pull(e: Era, fits: (src: string) => boolean): Pic | undefined {
  const left = deck(e)
  const i = left.findIndex(fits)
  if (i < 0) return
  last = left.splice(i, 1)[0]
  fetchPic(last)
  return bySrc.get(last)![0]
}
function take(e: Era): Pic | undefined {
  ahead(e)
  // Whatever is waiting for the big stage is only taken when nothing else is left.
  const waits = has('bots') ? [] : speech(e).map((p) => p.src)
  const p = pull(e, (s) => ready(s) && !waits.includes(s)) ?? pull(e, (s) => !waits.includes(s)) ?? pull(e, () => true)
  if (p && waits.includes(p.src)) kept().big.push(p.src)
  return p
}
/** The next ones are from this era, whatever happens. */
let fresh: Era[] = []
export function bring(e: Era, n: number) {
  fresh = Array.from({ length: n }, () => e)
  ahead(e)
}
export function nextPic(): Pic {
  for (let e; (e = fresh.shift()); ) {
    const p = take(e)
    if (p) return p
  }
  // The newest era most of the time, the oldest ones as a rare visit. Whatever has been through once steps back.
  const list = open().reverse().map((e, i): [Era, number] => [e, ([7, 3, 2][i] ?? 0.5) * 0.2 ** (kept().laps[e] ?? 0)])
  for (let tries = 0; tries < 8; tries++) {
    let r = Math.random() * list.reduce((n, [, w]) => n + w, 0)
    const p = take((list.find(([, w]) => (r -= w) < 0) ?? list[0])[0])
    if (p) return p
  }
  return eras.augen[0]
}
/** Never shown after all: back on top of the deck. */
export function back(pics: Pic[]) {
  for (const p of pics) {
    const e = bySrc.get(p.src)?.[1]
    if (e && !lost(p.src) && !deck(e).includes(p.src)) deck(e).unshift(p.src)
  }
}
/** Something that can be shown at once, for a picture that has not arrived in time. */
export function spare(): Pic | undefined {
  for (const e of open().reverse()) {
    const p = pull(e, ready)
    if (p) return p
  }
}
/** A picture for the big stage, newest era first. */
export function starPic(only?: Era): Pic | undefined {
  const owned = only ? [only] : [...open().filter((e) => e !== 'brei'), ...(has('finger3') ? (['hand'] as const) : [])].reverse()
  for (const e of owned) {
    const p = any(speech(e).filter((x) => ready(x.src)))
    if (!p) continue
    kept().big.push(p.src)
    kept().left[e] = deck(e).filter((s) => s !== p.src)
    return p
  }
}
