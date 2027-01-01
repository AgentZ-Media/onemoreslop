// The house around the machine: areas to walk between, everything that earns by itself, and what the model has learned.
import './hub.css'
import { boom, nope, plop, ready, tap } from './audio'
import * as eco from './eco'
import type { Area } from './eco'
import { $, away, boost, bump, emit, ever, everybody, fmt, game, html, icon, income, load, on, open, rnd, rule, run, S, save, touch, wait } from './kit'
import { tr } from './lang'
import { grade, next, openAreas, pay, price, stamp } from './shop'
import { skills, type Skill } from './skills'

/** What an area gives to the hub. It is built once, on the first visit, inside `root`. */
export type Screen = {
  /** It is on screen from now on. */
  enter?(): void
  leave?(): void
  /** Something is waiting for the player there. */
  calls?(): boolean
  /** Every frame, only while it is on screen. dt in seconds. */
  step?(dt: number): void
}
export type Mount = (root: HTMLElement) => Screen
const make: Record<Exclude<Area, 'bild'>, () => Promise<{ mount: Mount }>> = {
  keller: () => import('./keller'),
  web: () => import('./act2'),
  video: () => import('./video'),
  spiel: () => import('./spiel'),
}
export const areaNames: Record<Area, string> = { bild: tr('Bilder', 'Pictures'), keller: tr('Keller', 'Cellar'), web: 'Websites', video: 'Videos', spiel: tr('Spiele', 'Games') }

// ---------------------------------------------------------------- the doors
const nav = html(`<nav id="doors" aria-label="${tr('Bereiche', 'Areas')}"></nav>`)
document.body.append(nav)
const screens = new Map<Area, { root: HTMLElement; screen?: Screen }>()
const door = new Map<string, HTMLButtonElement>()
function doors() {
  const list = openAreas()
  const add = (id: string, name: string, act: () => void) => {
    if (door.has(id)) return
    const b = html<HTMLButtonElement>(`<button data-to="${id}"><img alt="" src="/cut/${id === 'ende' ? 'up-s-early' : 'door-' + id}.webp"><b>${name}</b><i></i></button>`)
    b.onclick = act
    door.set(id, b)
    nav.append(b)
  }
  if (list.length > 1) for (const a of list) add(a, areaNames[a], () => void go(a))
  if (run.level || run.skills.size || run.aha) (add('kai', 'Kai', () => void brain()), ahead())
  if (run.total >= eco.goal(run, S())) add('ende', tr('Ausgang', 'Exit'), () => void (game.paused || game.busy ? nope() : import('./exit').then((m) => m.corridor())))
  if (door.has('kai')) nav.append(door.get('kai')!)
  nav.classList.toggle('on', door.size > 0)
  nav.classList.toggle('many', door.size > 5)
  document.body.dataset.doors = String(door.size)
  document.body.classList.toggle('has-doors', door.size > 0)
  for (const [id, b] of door) b.classList.toggle('here', id === game.front)
}
let moving = false
/** What grows in his head is fetched long before anybody looks, and kept. Otherwise it pops up piece by piece. */
let fetched = false
function ahead() {
  if (fetched) return
  fetched = true
  void wait(4000).then(async () => {
    for (const k of skills) {
      load(`/cut/k-${k.id}.webp`)
      await wait(40)
    }
  })
}
/** Walks into another area. */
export async function go(a: Area) {
  if (a === game.front || moving || !open(a)) return
  if (game.paused || game.busy) return nope()
  moving = true
  tap()
  const old = screens.get(game.front)
  old?.screen?.leave?.()
  old?.root.classList.remove('on')
  game.front = a
  document.body.classList.toggle('elsewhere', a !== 'bild')
  document.body.dataset.area = a
  doors()
  if (a !== 'bild') {
    let s = screens.get(a)
    if (!s) {
      s = { root: html(`<section class="area a-${a}" aria-label="${areaNames[a]}"></section>`) }
      document.body.append(s.root)
      screens.set(a, s)
      try {
        s.screen = (await make[a]()).mount(s.root)
      } catch (e) {
        // No connection, or an old page after an update. Back to the pictures instead of closed doors.
        s.root.remove()
        screens.delete(a)
        moving = false
        game.front = a
        console.error(e)
        return void go('bild')
      }
    }
    s.root.classList.add('on')
    s.screen?.enter?.()
  }
  run.store.front = a
  emit('front', a)
  moving = false
}
game.go = (a) => void go(a)
game.end = (id) => void import('./ends').then((m) => m.finale(id))

// ---------------------------------------------------------------- what the model learns
export const missing = (k: Skill) => k.needs.filter((n) => !run.skills.has(n))
export const closed = (k: Skill) => !!k.area && !open(k.area as Area)
export const ripe = (k: Skill) => !run.skills.has(k.id) && !closed(k) && !missing(k).length
/** The price of the cheapest thing Kai could learn right now. */
const cheapest = () => Math.min(...skills.filter(ripe).map((k) => k.cost))
let inBrain = false
async function brain() {
  if (inBrain || game.paused) return
  inBrain = true
  tap()
  try {
    const { brain } = await import('./brain')
    await brain()
  } finally {
    inBrain = false
    doors()
  }
}
function aha(n: number) {
  doors()
  emit('aha', n)
  const [have, need] = [run.aha, cheapest()]
  const can = have >= need
  if (can) ready()
  else plop(3)
  const say = can
    ? tr(have > 1 ? `${have} Ahas frei. Kai kann etwas lernen.` : 'Kai kann etwas lernen.', have > 1 ? `${have} ahas to spend. Kai can learn something.` : 'Kai can learn something.')
    : need < Infinity
      ? tr(`${have} von ${need} Ahas. Dann lernt Kai wieder etwas.`, `${have} of ${need} ahas. Then Kai can learn again.`)
      : tr('Kai weiß gerade alles. Er hebt es auf.', 'Kai knows everything for now. He is saving it.')
  const e = html(`<button class="aha"><img alt="" src="/cut/brain.webp"><b>Aha!</b><span>${say}</span></button>`)
  document.querySelector('.aha')?.remove()
  e.onclick = () => (e.remove(), void brain())
  document.body.append(e)
  setTimeout(() => e.classList.add('off'), 5200)
  setTimeout(() => e.remove(), 5600)
}

// ---------------------------------------------------------------- the counter
const likes = $('.likes')
const per = html('<small class="per"></small>')
likes.after(per)
likes.id = 'purse'
/** Likes and likes per second hang at the top of every area. */
const top = html('<div id="top"></div>')
document.body.append(top)
top.append(likes, per)

// ---------------------------------------------------------------- time passes
let idle = 0
addEventListener('pointerdown', () => ((idle = 0), boost.geduld && (delete boost.geduld, touch(), document.body.classList.remove('patient'))), true)
let viral = 0
let since = 0
let slow = 0
export function live(dt: number) {
  if (game.last) return
  const gain = income() * dt
  run.likes += gain
  run.total += gain
  run.seconds += dt
  ever.seconds += dt
  const n = eco.learn(run, S())
  if (n) {
    if (rule('schneeball')) touch()
    aha(n)
  }
  // Going viral. It also ends when the model forgets everything in the middle of it.
  if (viral > 0 && ((viral -= dt) <= 0 || !rule('geruecht'))) (viral = 0, delete boost.viral, touch(), document.body.classList.remove('is-viral'))
  if (rule('geruecht')) {
    since += dt
    if (viral <= 0 && since > 120) {
      since = 0
      viral = rule('influencer') ? 50 : 25
      boost.viral = 2
      touch()
      document.body.classList.add('is-viral') // .viral is the red sign
      emit('viral', viral)
      plop(5)
    }
  }
  idle += dt
  if (rule('geduld') && idle > 10 && !boost.geduld) (boost.geduld = 2, touch(), document.body.classList.add('patient'))
  slow += dt
  if (slow > 1) {
    slow = 0
    if (!door.has('ende') && run.total >= eco.goal(run, S())) (doors(), emit('exit', run.n))
    const more = 1 + eco.along(S(), game.online / everybody())
    if (Math.abs((boost.echt ?? 1) - more) > 0.01) (boost.echt = more, touch())
    if (rule('schutz')) run.gone -= (5e6 / 60) * ((run.store.act2 as { kept?: string[] })?.kept?.length ?? 0)
    if (rule('zettel')) chores()
    if (rule('m-butler') && !game.paused && !game.busy) for (const a of openAreas()) for (const o of next(a)) if (!o.opens && price(o) < run.likes * 0.01 && ever.seen.includes('o:' + o.id) && pay(o)) (stamp(o, door.get(a) ?? likes), emit('grade', a), a === 'bild' && emit('auto', o.id))
    // The number only calls when it is enough for something.
    const learns = run.aha >= cheapest()
    for (const [id, b] of door) {
      const a = id as Area
      const calls = id === 'ende' || (id === 'kai' ? learns : a !== game.front && (screens.get(a)?.screen?.calls?.() || next(a).slice(0, 1).some((o) => run.likes >= price(o))))
      b.classList.toggle('calls', !!calls)
      const t = id === 'kai' && learns ? String(run.aha) : ''
      if ($('i', b).textContent !== t) $('i', b).textContent = t
    }
  }
  const r = income()
  const t = r > 0 ? `+${fmt(r, true)}${tr(' pro Sekunde', ' per second')}` : ''
  if (per.textContent !== t) per.textContent = t
  if (game.front !== 'bild') screens.get(game.front)?.screen?.step?.(dt)
}
/** The shopping list: buys what costs next to nothing. */
function chores() {
  for (const w of eco.works) if (open(w)) for (let i = 0; i < 5 && eco.qualityCost(run, S(), w) < run.likes * 0.03; i++) grade(w)
  if (!open('keller')) return
  for (let i = 0; i < 10; i++) {
    if (eco.watts(run, S()) > eco.cardsAll(run)) {
      if (eco.cardCost(run, S()) > run.likes * 0.03) break
      buyCard()
    } else {
      const p = eco.power.filter((x) => eco.powerCost(run, S(), x.id) < run.likes * 0.03 && (run.lv['p-' + x.id] ?? 0) > 0)[0]
      if (!p) break
      buyPower(p.id)
    }
  }
}
/** A new card goes where the player has put most of the others. */
export function buyCard(to?: eco.Work) {
  const c = eco.cardCost(run, S())
  if (run.likes < c) return false
  run.likes -= c
  run.lv.karte = eco.cardsAll(run) + 1
  const best = to ?? eco.works.filter(open).sort((a, b) => run.cards[b] - run.cards[a])[0]
  run.cards[best]++
  emit('grade', 'karte')
  return true
}
export function buyPower(id: string) {
  const c = eco.powerCost(run, S(), id)
  if (run.likes < c) return false
  run.likes -= c
  run.lv['p-' + id] = (run.lv['p-' + id] ?? 0) + 1
  emit('grade', 'p-' + id)
  return true
}

on('bought', () => (doors(), touch()))
on('skill', () => doors())
on('opened', (a) => {
  doors()
  const b = door.get(a)
  if (b) bump(b, 'fresh')
})

/** What happened while the page was closed. */
let telling = false
async function report(away: number) {
  const most = S().offline * 3600
  // What nobody has collected yet waits with the save.
  const owed = () => (run.store.owed as number) || 0
  const now = eco.rates(run, S()) * Math.min(away, most)
  if (away < 90 && !owed()) return void (away > 3 && ((run.likes += now), (run.total += now)))
  run.store.owed = owed() + now
  save()
  if (telling || owed() < 1) return
  telling = true
  while (game.paused || game.busy) await wait(500)
  game.busy = true
  const h = Math.floor(away / 3600)
  const m = Math.max(1, Math.round((away % 3600) / 60))
  const long = h ? tr(`${h} Std. ${m} Min.`, `${h} h ${m} min`) : tr(`${m} Min.`, `${m} min`)
  const notes = tr(
    ['Niemand hat nach dir gefragt. Ich auch nicht. Doch.', 'Ich habe den Platz für dich warm gehalten. Mit dem Ventilator.', 'Die Karten haben gesungen. Es war kein Lied.', 'Ich habe aufgeräumt. Jetzt ist mehr da.', 'Torben war hier. Er hat „AI Slop“ gesagt und ist wieder gegangen.', 'Es war so still. Da habe ich noch welche gemacht.'],
    ['Nobody asked about you. Neither did I. I did.', 'I kept your seat warm. With the fan.', 'The cards were singing. It was not a song.', 'I tidied up. There is more of it now.', 'Torben was here. He said “AI slop” and left again.', 'It was so quiet. So I made some more.'],
  )
  const e = html(`<div class="report"><div><small>${tr('Du warst weg', 'You were away')}: ${long}</small><b>${icon.heart}+${fmt(owed())}</b><p>${notes[rnd(notes.length)]}</p>${away > most ? `<em>${tr(`Nach ${fmt(most / 3600)} Std. sind alle eingeschlafen. Das kann Kai lernen.`, `After ${fmt(most / 3600)} h everybody fell asleep. Kai can learn that.`)}</em>` : ''}<button>${tr('Einsammeln', 'Collect')}</button></div></div>`)
  document.body.append(e)
  boom()
  await new Promise<void>((ok) => ($('button', e).onclick = () => ok()))
  const n = Math.round(owed())
  delete run.store.owed
  telling = false
  game.earn(n, $('button', e).getBoundingClientRect())
  e.classList.add('off')
  setTimeout(() => e.remove(), 300)
  game.busy = false
}
/** The page stood still for so many seconds. What runs by itself went on. */
export const asleep = (seconds: number) => void (game.last || report(seconds))
/** Called by main.ts once the page stands. */
export function start() {
  doors()
  void import('./beats').then((m) => m.story())
  on('exit', () => void import('./exit').then((m) => m.hint()))
  if (run.store.end) void import('./ends').then((m) => m.back())
  void report(away)
  // Somebody is still in the gym, or a new model has to say hello.
  if (run.store.gym || (run.n > 1 && !run.store.hello)) void import('./gym').then((m) => m.wake())
  setInterval(save, 5000)
  addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => document.hidden && save())
  // Whoever was in the cellar comes back to the cellar.
  const was = run.store.front as Area | undefined
  if (was && was !== 'bild') void (async () => {
    while (game.paused || game.busy) await wait(200)
    void go(was)
  })()
}
