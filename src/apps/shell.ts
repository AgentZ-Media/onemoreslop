// A window that behaves like a phone: pages slide in from the right, sheets come up, layers cover everything.
// Knows nothing about any platform. What is open here keeps the feed from moving and the window in front.
import './apps.css'
import { tap } from '../audio'
import type { App } from '../comment'
import { bump, game, gift, html, phone, run, save, wait } from '../kit'
import { tr } from '../lang'

/** What the player has done in the apps. Belongs to this model, like everything else. */
export type Mine = { src: string; text: string; look?: string; app: App; likes: number }
export type Kept = { found: string[]; follow: Record<string, number>; saved: string[]; set: Record<string, number>; mine: Mine[]; bag: string[]; seen: string[]; n: Record<string, number>; talk: Record<string, { me?: boolean; text: string }[]>; at: Record<string, string> }
export const kept = () => (run.store.apps ??= { found: [], follow: {}, saved: [], set: {}, mine: [], bag: [], seen: [], n: {}, talk: {}, at: {} }) as Kept
/** Counts how often something was done, starting with 1. */
export const times = (id: string) => (kept().n[id] = (kept().n[id] ?? 0) + 1)
/** The next line of a list, remembered under a name so that nobody reads the same joke twice in a row. */
export const line = <T>(id: string, list: readonly T[]) => list[(times('l-' + id) - 1) % list.length]
/** The first time somebody finds out that this does something is worth a little. */
export function found(id: string, at?: Element | null) {
  const k = kept()
  if (k.found.includes(id)) return
  k.found.push(id)
  const r = at?.getBoundingClientRect()
  if (r?.width) game.earn(gift(3), r)
  save()
}

export type Page = { id: string; el: HTMLElement; body: HTMLElement; off: (() => void)[] }
type Layer = { el: HTMLElement; close: () => void }
export type Frame = { app: App; win: HTMLElement; main: HTMLElement; home: HTMLElement; pages: Page[]; layers: Layer[]; change: () => void }
const frames = new Map<App, Frame>()
export const frame = (app: App) => frames.get(app)!
/** Something is open in there. */
export const deep = (app: App) => {
  const f = frames.get(app)
  return !!f && f.pages.length + f.layers.length > 0
}
/** Whoever reads in an app has to be known to the rest of the page. */
export const surface = () => document.body.classList.toggle('ap-front', !!document.querySelector('.win.front.ap-deep'))
/** Somebody could see this window right now. */
export const seen = (app: App) => !document.hidden && !game.covered && game.act === 1 && !game.last && frame(app).win.classList.contains('front') && (!phone() || document.body.classList.contains('sheet'))

const back = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>'
export function build(app: App, win: HTMLElement, main: HTMLElement, home: HTMLElement) {
  const f: Frame = { app, win, main, home, pages: [], layers: [], change: () => {} }
  frames.set(app, f)
  win.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && deep(app)) (e.stopPropagation(), undo(app))
  })
  // Whatever had the focus may be gone by now. Then the front window listens.
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.activeElement === document.body && !e.defaultPrevented && !game.paused && seen(app) && deep(app)) undo(app)
  })
  // Portraits arrive late, and some of them never. Then there is a face without a face.
  win.addEventListener('error', (e) => {
    const i = e.target
    if (!(i instanceof HTMLImageElement) || i.classList.contains('ap-gone')) return
    if (i.dataset.or && i.src !== new URL(i.dataset.or, location.href).href) i.src = i.dataset.or
    else i.classList.add('ap-gone')
  }, true)
  return f
}
/** One step back: first whatever lies on top, then the page. */
export function undo(app: App) {
  const f = frame(app)
  if (f.layers.length) f.layers.at(-1)!.close()
  else pull(app)
}
const covered = (f: Frame) => {
  const top = f.pages.length - 1
  f.home.classList.toggle('ap-under', top >= 0)
  f.pages.forEach((p, i) => p.el.classList.toggle('ap-under', i < top))
  f.change()
}
type How = { bare?: boolean; flat?: boolean; right?: HTMLElement; cls?: string }
/** Opens a page on top. Opening the page that is already there does nothing. */
export function push(app: App, id: string, title: string, fill: (body: HTMLElement, page: Page) => void, { bare, flat, right, cls = '' }: How = {}) {
  const f = frame(app)
  const last = f.pages.at(-1)
  if (last?.id === id) return last
  while (f.layers.length) f.layers.at(-1)!.close()
  const el = html(`<section class="ap-page ${cls}${flat ? ' ap-flat' : ''}" aria-label="${title.replace(/<[^>]*>|"/g, '')}">${bare ? '' : `<div class="ap-head">${flat ? '' : `<button class="ap-back" aria-label="${tr('Zurück', 'Back')}">${back}</button>`}<b>${title}</b></div>`}<div class="ap-body"></div></section>`)
  const body = el.querySelector<HTMLElement>('.ap-body')!
  const p: Page = { id, el, body, off: [] }
  if (right) el.querySelector('.ap-head')?.append(right)
  f.pages.push(p)
  fill(body, p)
  f.main.append(el)
  const b = el.querySelector<HTMLElement>('.ap-back')
  if (b) b.onclick = () => (tap(), pull(app))
  if (!flat) swipe(app, el)
  if (f.pages.length > 12) drop(f.pages.shift()!)
  void wait(flat ? 0 : 230).then(() => covered(f))
  f.change()
  return p
}
const drop = (p: Page) => (p.off.forEach((o) => o()), p.el.remove())
/** Closes the page on top. */
export function pull(app: App) {
  const f = frame(app)
  const p = f.pages.pop()
  if (!p) return
  covered(f)
  p.off.forEach((o) => o())
  p.off = []
  p.el.classList.add('ap-out')
  setTimeout(() => p.el.remove(), 240)
}
/** Back to the feed, whatever is open. */
export function clear(app: App) {
  const f = frame(app)
  while (f.layers.length) f.layers.at(-1)!.close()
  f.pages.splice(0).forEach(drop)
  covered(f)
}
/** A thumb may push a page away to the right. */
function swipe(app: App, el: HTMLElement) {
  let from: [number, number] | undefined
  let on = false
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !(e.target as Element).closest('.ap-row-x, input')) from = [e.clientX, e.clientY]
  })
  el.addEventListener('pointermove', (e) => {
    if (!from) return
    const [x, y] = [e.clientX - from[0], e.clientY - from[1]]
    if (!on && (Math.abs(y) > 14 || x < -14)) from = undefined
    else if (on || x > 18) ((on = true), (el.style.transition = 'none'), (el.style.transform = `translateX(${Math.max(0, x)}px)`))
  })
  const end = (e: PointerEvent) => {
    const far = on && from && e.clientX - from[0] > el.clientWidth * 0.33
    from = undefined
    if (!on) return
    on = false
    el.style.transition = el.style.transform = ''
    if (far && e.type === 'pointerup' && frame(app).pages.at(-1)?.el === el) pull(app)
  }
  el.addEventListener('pointerup', end)
  el.addEventListener('pointercancel', end)
}

// ---------------------------------------------------------------- what lies on top
/** Covers the whole window. `off` runs once, however it is closed. */
export function cover(app: App, el: HTMLElement, off?: () => void) {
  const f = frame(app)
  let open = true
  const layer: Layer = {
    el,
    close: () => {
      if (!open) return
      open = false
      f.layers.splice(f.layers.indexOf(layer), 1)
      off?.()
      el.classList.add('ap-off')
      setTimeout(() => el.remove(), 220)
      f.change()
    },
  }
  f.layers.push(layer)
  f.win.append(el)
  f.change()
  return layer.close
}
/** A sheet from below. A press beside it closes it. */
export function sheet(app: App, title: string, inner: string | HTMLElement, off?: () => void) {
  const el = html(`<div class="ap-veil"><div class="ap-sheet"><button class="ap-grip" aria-label="${tr('Schließen', 'Close')}"></button>${title ? `<h4>${title}</h4>` : ''}<div class="ap-roll"></div></div></div>`)
  el.querySelector('.ap-roll')!.append(typeof inner === 'string' ? html(`<div>${inner}</div>`) : inner)
  const close = cover(app, el, off)
  el.addEventListener('click', (e) => (e.target === el || (e.target as Element).closest('.ap-grip')) && (tap(), close()))
  return { el, close }
}
/** One question, as the system asks it. Resolves with the answer that was pressed, or -1. */
export const ask = (app: App, title: string, text: string, answers: string[]) =>
  new Promise<number>((ok) => {
    let k = -1
    const el = html(`<div class="ap-veil ap-mid"><div class="ap-ask" role="alertdialog"><h4>${title}</h4>${text ? `<p>${text}</p>` : ''}<div>${answers.map((a) => `<button>${a}</button>`).join('')}</div></div></div>`)
    const close = cover(app, el, () => ok(k))
    el.querySelectorAll('button').forEach((b, i) => (b.onclick = () => (tap(), (k = i), close())))
  })
let notes = 0
/** A short answer at the lower edge. */
export function note(app: App, text: string, hold = 1900) {
  const f = frame(app)
  const mine = ++notes
  f.win.querySelector('.ap-note')?.remove()
  const el = html(`<div class="ap-note" role="status">${text}</div>`)
  f.win.append(el)
  void wait(hold + text.length * 34).then(() => {
    if (mine === notes) el.classList.add('ap-off')
    setTimeout(() => el.remove(), 220)
  })
}
/** Runs `draw` for as long as somebody can see `el`, and looks up now and then otherwise. */
export function loop(app: App, el: HTMLElement, draw: (t: number, dt: number) => void) {
  let last = 0
  const go = (t: number) => {
    if (!el.isConnected) return
    if (!seen(app) || el.closest('.ap-under')) return void setTimeout(() => requestAnimationFrame(go), 350)
    draw(t, last ? Math.min(0.1, Math.max(0, t - last) / 1000) : 0)
    last = t
    requestAnimationFrame(go)
  }
  requestAnimationFrame(go)
}
/** Pressing and holding. The click that follows is swallowed. */
export function hold(el: HTMLElement, q: string, act: (t: HTMLElement) => void, ms = 380) {
  let timer = 0
  let at = [0, 0]
  let fired = false
  const stop = () => clearTimeout(timer)
  el.addEventListener('pointerdown', (e) => {
    const t = (e.target as Element).closest<HTMLElement>(q)
    fired = false
    stop()
    if (!t || e.button) return
    at = [e.clientX, e.clientY]
    timer = window.setTimeout(() => ((fired = true), act(t)), ms)
  }, true)
  el.addEventListener('pointermove', (e) => Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 9 && stop(), true)
  for (const n of ['pointerup', 'pointercancel', 'pointerleave'] as const) el.addEventListener(n, stop, true)
  el.addEventListener('contextmenu', (e) => (e.target as Element).closest(q) && e.preventDefault())
  el.addEventListener('click', (e) => fired && ((fired = false), e.stopPropagation(), e.preventDefault()), true)
}
export const more = `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.900"/><circle cx="12" cy="12" r="1.900"/><circle cx="19" cy="12" r="1.900"/></svg>`
export const nudge = (el: Element | null | undefined, cls = 'ap-nudge') => el && bump(el as HTMLElement, cls)
