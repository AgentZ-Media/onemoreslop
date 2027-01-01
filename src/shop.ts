// The shop of an area: the next offers, and below them the one thing that can be bought again and again.
import { nope, ready, tap } from './audio'
import { exits } from './data'
import * as eco from './eco'
import type { Area, Work } from './eco'
import { offers, type Offer } from './goods'
import { $, bump, emit, ever, everybody, fmt, game, has, html, icon, on, open, phone, rule, run, S, touch } from './kit'
import { lang, tr } from './lang'

/** What an offer costs right now. */
export const price = (o: Offer) => Math.ceil(eco.price(o, S()) * (o.opens && rule('m-adresse') ? 0.01 : 1))
/** Everything an area could sell next, cheapest first. */
export const next = (a: Area) => offers.filter((o) => o.area === a && !has(o.id) && (!o.needs || has(o.needs))).sort((x, y) => price(x) - price(y))

/** What gets better with every level, and how it is written. */
const grades: Record<Work, { name: string; level: (n: number) => string; one: string }> = {
  bild: { name: tr('Auflösung', 'Resolution'), level: (n) => (n < 1 ? '64 px' : `${fmt(64 * 1.3 ** n)} px`), one: tr('pro Bild', 'per picture') },
  web: { name: tr('Runde Ecken', 'Round corners'), level: (n) => `${fmt(4 + n * 3)} px`, one: tr('pro Seite', 'per site') },
  video: { name: tr('Bildrate', 'Frame rate'), level: (n) => `${fmt(12 * 1.18 ** n)} fps`, one: tr('pro Video', 'per video') },
  spiel: { name: tr('Polygone', 'Polygons'), level: (n) => fmt(500 * 1.4 ** n), one: tr('pro Spiel', 'per game') },
}
/** Pays, and lets everybody know. The show belongs to whoever sells it. */
export function pay(o: Offer) {
  const c = price(o)
  if (has(o.id) || run.likes < c) return false
  run.likes -= c
  if (rule('treue')) run.likes += c * 0.12
  run.own.add(o.id)
  touch()
  if (o.year) emit('year', o.year)
  emit('bought', o.id)
  if (o.opens) emit('opened', o.opens)
  return true
}
export function grade(w: Work, times = 1) {
  let done = 0
  while (done < times) {
    const c = eco.qualityCost(run, S(), w)
    if (run.likes < c) break
    run.likes -= c
    run.lv['q-' + w] = (run.lv['q-' + w] ?? 0) + 1
    done++
  }
  if (done) (touch(), emit('grade', w))
  return done
}
/** Fills `host` with cards for one area. `sold` plays the show; until it is over, the card stays a gap. */
export function shop(area: Area, host: HTMLElement, sold: (o: Offer, card: HTMLElement) => Promise<void>) {
  const cards = new Map<string, HTMLElement>()
  let row: HTMLElement | undefined
  let shown = 0
  const many = () => (phone() ? (innerHeight < 820 ? 1 : 2) : innerHeight < 760 ? 2 : 3)
  function stock() {
    // After a new model or an automatic purchase some cards are no longer true.
    for (const [id, c] of cards) if (has(id) && !c.classList.contains('gone')) (c.remove(), cards.delete(id))
    for (const o of next(area).slice(0, Math.min(many(), area === 'bild' ? run.own.size + 1 : 9))) {
      if (cards.has(o.id)) continue
      const c = html(`<button class="deal" data-id="${o.id}"><img alt="" src="/cut/up-${o.id}.webp"><span><b>${o.name}</b><em>${o.gain}</em><small>${o.joke}</small></span><strong><i></i><u>${fmt(price(o))}</u>${icon.heart}</strong></button>`)
      c.onclick = () => void buy(o, c)
      if (row) row.before(c)
      else host.append(c)
      cards.set(o.id, c)
    }
    if (area !== 'keller' && !row && (area !== 'bild' || has('nudel'))) {
      row = html(`<button class="grade"><span><span><b></b><small></small></span><small class="then"></small></span><em><b></b><i></i></em><strong><u></u>${icon.heart}</strong></button>`)
      row.onclick = (e) => {
        const n = grade(area as Work, e.shiftKey ? 10 : 1)
        if (!n) return (nope(), bump(row!, 'no'))
        tap()
        bump(row!, 'got')
        // On phones there is no room for the value beside the name, so it takes its place for a moment.
        row!.classList.add('now')
        clearTimeout(shown)
        shown = setTimeout(() => row?.classList.remove('now'), 1600)
        draw()
      }
      host.append(row)
    }
    draw()
  }
  async function buy(o: Offer, c: HTMLElement) {
    if (has(o.id) || game.paused) return
    if (!pay(o)) return (nope(), bump(c, 'no'))
    cards.delete(o.id)
    c.classList.add('gone')
    await sold(o, c)
    c.remove()
    stock()
  }
  const set = (e: Element, v: string) => e.textContent !== v && (e.textContent = v)
  function draw() {
    if (!row) return
    const w = area as Work
    const n = run.lv['q-' + w] ?? 0
    set($('b', row), grades[w].name)
    const more = rule('kenner') ? 12 : 9
    set($('small', row), grades[w].level(n))
    set($('.then', row), `→ ${grades[w].level(n + 1)}`)
    set($('em b', row), tr(`+${more}\u00a0%`, `+${more}%`))
    set($('em i', row), ` ${tr('Likes', 'likes')} ${grades[w].one}`)
  }
  /** Called on every frame while the area is on screen. */
  function step() {
    for (const [id, c] of cards) {
      const o = offers.find((x) => x.id === id)!
      const cost = price(o)
      const f = Math.min(1, run.likes / cost).toFixed(3)
      if (c.dataset.f !== f) c.style.setProperty('--f', (c.dataset.f = f))
      set($('u', c), fmt(cost))
      const can = run.likes >= cost
      if (can && !c.classList.contains('can')) ready()
      c.classList.toggle('can', can)
    }
    if (row) {
      const cost = eco.qualityCost(run, S(), area as Work)
      set($('u', row), fmt(cost))
      row.classList.toggle('can', run.likes >= cost)
    }
  }
  on('grade', () => draw())
  on('skill', () => (draw(), stock()))
  on('bought', () => void setTimeout(stock))
  return { stock, step }
}

/** The short version of a purchase: a stamp, and the people it costs. For small offers, and for everything somebody has seen before. */
export function stamp(o: Offer, from: Element) {
  const r = from.getBoundingClientRect()
  const [n, why] = exits[o.id] ?? [0, '']
  const e = html(`<div class="stamped" style="--g:${o.ground};left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px"><img alt="" src="/cut/up-${o.id}.webp"><b>${o.name}</b><em>${o.gain}</em>${n ? `<p><u>−${Math.round(n * S().stay).toLocaleString(lang)}</u> ${why}</p>` : ''}</div>`)
  $('#fx').append(e)
  setTimeout(() => e.remove(), 4300)
}
/** Whether somebody has to sit through the big show. */
export const known = (o: Offer) => !o.big || ever.seen.includes('o:' + o.id)
/** People who are offline because of what was bought. */
export const lost = () => Math.min(everybody() - 2, Math.max(0, [...run.own].reduce((a, id) => a + (exits[id]?.[0] ?? 0), 0) * S().stay + run.gone))
export const openAreas = () => eco.areas.filter(open)
