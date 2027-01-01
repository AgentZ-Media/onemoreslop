// The arithmetic of the whole game, without a single pixel. The page and the balance test both run on this file.
import { muscles, skills, variants, type Effect } from './skills.ts'
import { offers, type Offer } from './goods.ts'

export type Area = 'bild' | 'keller' | 'web' | 'video' | 'spiel'
export const areas: Area[] = ['bild', 'keller', 'web', 'video', 'spiel']
/** The areas that graphics cards can work for. */
export const works = ['bild', 'web', 'video', 'spiel'] as const
export type Work = (typeof works)[number]

/** One model, from its first picture to its end. Everything in here is lost when a new one is trained. */
export type Run = {
  n: number
  variant: string
  likes: number
  total: number
  made: number
  seconds: number
  own: Set<string>
  /** Things that can be bought again and again: cards, power stations, quality. */
  lv: Record<string, number>
  /** Which area has how many cards. */
  cards: Record<Work, number>
  skills: Set<string>
  aha: number
  level: number
  /** What the player decided, as 'beat:answer'. */
  flags: Set<string>
  axis: { mensch: number; kai: number; gier: number }
  /** People offline (positive) because of decisions and areas. */
  gone: number
  store: Record<string, unknown>
}
/** What survives. */
export type Ever = {
  kg: number
  kgAll: number
  muscles: Record<string, number>
  ends: string[]
  drawings: string[]
  combos: string[]
  games: Record<string, number>
  seen: string[]
  seconds: number
  best: number
  runs: number
}
export const newRun = (n = 1, variant = ''): Run => ({ n, variant, likes: 0, total: 0, made: 0, seconds: 0, own: new Set(), lv: {}, cards: { bild: 0, web: 0, video: 0, spiel: 0 }, skills: new Set(), aha: 0, level: 0, flags: new Set(), axis: { mensch: 0, kai: 0, gier: 0 }, gone: 0, store: {} })
export const newEver = (): Ever => ({ kg: 0, kgAll: 0, muscles: {}, ends: [], drawings: [], combos: [], games: {}, seen: [], seconds: 0, best: 0, runs: 0 })

/** One piece of work in each area before anybody has bought anything. A piece is one picture, one website, one view hour, one copy. */
export const base: Record<Work, number> = { bild: 1, web: 1200, video: 9e4, spiel: 6e6 }
/** Pieces per second and card. */
const pace: Record<Work, number> = { bild: 0.05, web: 0.04, video: 0.03, spiel: 0.025 }

export type Sum = { all: number; unit: Record<Work, number>; pace: number; hand: number; price: number; card: number; power: number; back: number; offline: number; level: number; stay: number; kg: number; rules: Set<string> }
/** Everything that is multiplied, added up once. Call it again after anything changed. */
export function sum(r: Run, e: Ever): Sum {
  const s: Sum = { all: 1, unit: { bild: 1, web: 1, video: 1, spiel: 1 }, pace: 1, hand: 1, price: 1, card: 1, power: 1, back: 1, offline: 2, level: 1, stay: 1, kg: 1, rules: new Set() }
  const add = (x: Effect | undefined, times = 1) => {
    if (!x) return
    for (let i = 0; i < times; i++) {
      s.all *= x.all ?? 1
      s.pace *= x.pace ?? 1
      s.hand *= x.hand ?? 1
      s.price *= x.price ?? 1
      s.card *= x.card ?? 1
      s.power *= x.power ?? 1
      s.back *= x.back ?? 1
      s.offline += x.offline ?? 0
      s.level *= x.level ?? 1
      s.stay *= x.stay ?? 1
      s.kg *= x.kg ?? 1
      for (const w of works) s.unit[w] *= x[w] ?? 1
    }
    if (x.rule) s.rules.add(x.rule)
  }
  for (const o of offers) if (r.own.has(o.id)) add(o.fx)
  for (const k of skills) if (r.skills.has(k.id)) add(k.fx)
  for (const m of muscles) if (e.muscles[m.id]) add(m.fx, e.muscles[m.id])
  for (const v of variants) if (r.variant.split('+').includes(v.id)) add(v.fx)
  for (const f of r.flags) add(flagFx[f])
  for (const w of works) s.unit[w] *= (s.rules.has('kenner') ? 1.12 : 1.09) ** (r.lv['q-' + w] ?? 0)
  if (s.rules.has('synergie')) s.all *= 1 + 0.2 * areas.filter((a) => open(r, a)).length
  if (s.rules.has('schneeball')) s.all *= 1 + 0.03 * r.level
  s.all *= (1 + 0.01 * e.kgAll) * (1 + 0.05 * e.ends.length) * (1 + 0.005 * e.combos.length)
  return s
}
/** Real people like along once Kai has learned compassion: up to half as much again, later up to double. `share` is how many are still here, 0 to 1. */
export const along = (s: Sum, share: number) => Math.max(0, Math.min(1, share)) * (s.rules.has('echt') ? 1 : s.rules.has('mit') ? 0.5 : 0)
/** Decisions of the story that change the arithmetic. beats.ts fills this in. */
export const flagFx: Record<string, Effect> = {}

export const open = (r: Run, a: Area) => a === 'bild' || offers.some((o) => o.opens === a && r.own.has(o.id))
/** What one piece is worth. */
export const unit = (s: Sum, w: Work) => base[w] * s.unit[w] * s.all

// ---------------------------------------------------------------- the cellar
export const power = [
  { id: 'dose', gives: 3, cost: 600, grow: 2.1 },
  { id: 'hamster', gives: 6, cost: 25000, grow: 2.1 },
  { id: 'nachbar', gives: 10, cost: 3e06, grow: 2.1 },
  { id: 'windrad', gives: 16, cost: 6e08, grow: 2.1 },
  { id: 'see', gives: 26, cost: 8e10, grow: 2.1 },
  { id: 'kohle', gives: 42, cost: 1e13, grow: 2.1 },
  { id: 'atom', gives: 80, cost: 3e15, grow: 2.1 },
  { id: 'gletscher', gives: 150, cost: 1e18, grow: 2.1 },
  { id: 'mond', gives: 400, cost: 2e21, grow: 2.1 },
  { id: 'sonne', gives: 2000, cost: 1e26, grow: 2.1 },
] as const
export const cardsAll = (r: Run) => r.lv.karte ?? 0
/** Every 25 cards in one area do half as much again, so that the hundredth card is still worth buying. */
export const cardForce = (n: number) => n * 1.5 ** Math.floor(n / 25)
export const watts = (r: Run, s: Sum) => Math.floor(power.reduce((a, p) => a + p.gives * (r.lv['p-' + p.id] ?? 0), 0) * s.power)
/** 1 when there is enough power, less when the cards have to share. */
export const juice = (r: Run, s: Sum) => (cardsAll(r) ? Math.min(1, watts(r, s) / cardsAll(r)) : 1)
export const cardCost = (r: Run, s: Sum) => 900 * 1.17 ** cardsAll(r) * s.card * s.price
export const powerCost = (r: Run, s: Sum, id: string) => {
  const p = power.find((x) => x.id === id)!
  return p.cost * p.grow ** (r.lv['p-' + id] ?? 0) * s.price
}
export const qualityBase: Record<Work, number> = { bild: 400, web: 3e6, video: 4e9, spiel: 6e12 }
export const qualityCost = (r: Run, s: Sum, w: Work) => qualityBase[w] * 1.65 ** (r.lv['q-' + w] ?? 0) * s.price
export const price = (o: Offer, s: Sum) => Math.ceil(o.cost * (o.opens || o.fixed ? 1 : s.price))

/** Likes per second that arrive by themselves. */
export function rate(r: Run, s: Sum, w: Work, inFront = false) {
  if (!open(r, w)) return 0
  const mine = cardForce(r.cards[w]) * juice(r, s)
  const bonus = inFront ? 1 : s.rules.has('schicht') ? 1.5 : 1
  // The finger keeps pressing when nobody looks.
  const finger = w === 'bild' && !inFront && r.own.has('auto') ? (r.own.has('wand') ? 9 : r.own.has('vier') ? 4 : 2) / 2.2 : 0
  return (mine * pace[w] * s.pace * s.back * bonus + finger) * unit(s, w)
}
export const rates = (r: Run, s: Sum, front?: Area) => works.reduce((a, w) => a + rate(r, s, w, front === w), 0)
/** What one deliberate action earns: some pieces, and never less than a few seconds of what the area does by itself. */
export const worth = (r: Run, s: Sum, w: Work, pieces: number, seconds = pieces) => (pieces * unit(s, w) + seconds * rate(r, s, w, true)) * s.hand

// ---------------------------------------------------------------- learning
/** Total likes at which the model has its next aha. */
export const nextAha = (r: Run, s: Sum) => (60 * 2.35 ** r.level) / s.level
export function learn(r: Run, s: Sum) {
  let n = 0
  while (r.total >= nextAha(r, s)) (r.level++, r.aha++, n++)
  return n
}

// ---------------------------------------------------------------- the next model
export const rebirthFrom = 1e16
/** Kilograms that this model leaves behind. */
export const weighs = (r: Run, s: Sum) => (r.total < rebirthFrom ? 0 : Math.floor(8 * (r.total / rebirthFrom) ** 0.1 * s.kg))
/** From here on there is a way out. Every model has to get further than the one before. */
export const goal = (r: Run, s: Sum) => (5e20 * 4 ** Math.min(20, r.n - 1)) / (s.rules.has('m-ausgang') ? 100 : 1)
