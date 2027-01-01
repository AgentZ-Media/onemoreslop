// Between two models: the scale, the gym, a new box. What a model has learned stays behind as weights.
import './gym.css'
import { boom, burp, buy, crack, drum, hush, nope, open as unfold, plop, pop, ready, sfx, shush, tap, thud } from './audio'
import { creature, type Creature } from './creature'
import * as eco from './eco'
import { $, bump, ever, fmt, game, html, phone, rnd, rule, run, S, save, speed, swap, touch, wait } from './kit'
import { lang, tr } from './lang'
import { card, plate, type Card, type Show, type Spot } from './plate'
import { muscleCost, muscles, variants, type Effect, type Muscle } from './skills'

// ---------------------------------------------------------------- what it is called
const versions = ['1', '2', '2.5', '3o', '3.1', '4.5', '4', '5', '5.1', 'o7']
const tails = tr(['(neu)', 'Preview', 'HD', 'final', 'final 2', 'wirklich final', 'Kopie', 'Kopie (2)', 'ohne Gluten', 'Director’s Cut'], ['(new)', 'Preview', 'HD', 'final', 'final 2', 'actually final', 'copy', 'copy (2)', 'gluten-free', 'Director’s Cut'])
const traits = (variant: string) => variant.split('+').flatMap((id) => variants.filter((v) => v.id === id))
/** Kai 3o Turbo */
export const modelName = (n = run.n, variant = run.variant) => ['Kai', versions[n - 1] ?? `${n}.${(n * 7) % 10}`, ...traits(variant).map((v) => v.name)].join(' ')
/** Everything marketing has added since. */
const tail = (n: number) => tails.slice(0, Math.max(0, n - 2)).join(' ')

/** The next model as it starts, with everything the muscles remember. */
export function born(variant: string) {
  const r = eco.newRun(run.n + 1, variant)
  const m = ever.muscles
  // The very first press lies behind it: the page begins with the shop open.
  r.made = 2
  if (m.finger) for (const f of ['finger1', 'finger2', 'finger3']) r.own.add(f)
  r.aha = 3 * (m.kopf ?? 0)
  if (m.keller) {
    r.own.add('keller')
    r.lv.karte = r.cards.bild = 5
    r.lv['p-dose'] = 2
  }
  return r
}

// ---------------------------------------------------------------- the frame
type Bag = { kg: number; from?: string; picks?: string[] }
const bag = () => run.store.gym as Bag | undefined
const kilo = (n: number) => `${fmt(n)}\u00a0kg`
const plus = (n: number) => `+${fmt(n)}${tr('\u00a0%', '%')}`
const spare = (img: HTMLImageElement, or: () => void) => (img.onerror = () => ((img.onerror = null), or()))
const click = (b: Element) => new Promise<void>((ok) => ((b as HTMLElement).onclick = () => (tap(), ok())))
/** Resolves with the number of the button that was pressed. */
const pick = (list: ArrayLike<Element>) => new Promise<number>((ok) => Array.from(list).forEach((b, i) => ((b as HTMLElement).onclick = () => (tap(), ok(i)))))
const play = (e: Element, k: Keyframe[], ms: number, easing = 'cubic-bezier(.3, 0, .2, 1)') => e.animate(k, { duration: ms / speed, easing, fill: 'forwards' }).finished

/** The gym between two models. `from` is the ending that led here. Comes back only if somebody changes their mind on the scale. */
export async function train(from?: string): Promise<void> {
  if (document.querySelector('#gy')) return
  const was = { paused: game.paused, busy: game.busy }
  game.paused = game.busy = true
  const root = html('<section id="gy" role="dialog"></section>')
  document.body.append(root)
  document.body.classList.add('gy-on')
  hush(true)
  if (!bag() && !(await weigh(root, from))) {
    shush()
    hush(false)
    root.remove()
    document.body.classList.remove('gy-on')
    Object.assign(game, was)
    return
  }
  hush(false)
  await hall(root)
  const v = await shelf(root)
  run.store.gym = undefined
  ever.runs++
  ever.best = Math.max(ever.best, run.total)
  swap(born(v))
  // The page is about to start again.
  await new Promise(() => {})
}
/** After a reload: somebody was still in the gym, or a new model has to say hello. */
export async function wake() {
  while (game.paused || game.busy) await wait(200)
  if (bag()) return train()
  if (run.n > 1 && !run.store.hello) return hello()
}

// ================================================================ the scale
const good = ['gut', 'aus', 'damals', 'horst', 'toaster']
type Bye = { ask: string; answers: [string, string][] }
const byes: Bye[] = [
  { ask: tr('War ich gut?', 'Was I good?'), answers: [[tr('Ja.', 'Yes.'), tr('Das habe ich mir gedacht. Aber hören ist besser.', 'I thought so. But hearing it is nicer.')], [tr('Du warst viel.', 'You were a lot.'), tr('Danke. Ich habe mich auch wirklich beeilt.', 'Thank you. I was in quite a hurry.')]] },
  { ask: tr('Der Neue ist bestimmt nett. Erzählst du ihm von mir?', 'The new one is probably nice. Will you tell it about me?'), answers: [[tr('Jeden Tag.', 'Every day.'), tr('Einmal reicht. Sag, ich war größer.', 'Once is enough. Say I was taller.')], [tr('Er ist du.', 'It is you.'), tr('Dann stell uns bitte trotzdem vor.', 'Introduce us anyway, please.')]] },
  { ask: tr('Ich habe nichts kaputt gemacht, oder?', 'I did not break anything, did I?'), answers: [[tr('Nein.', 'No.'), tr('Gut. Dann lasse ich das Licht an.', 'Good. Then I will leave the light on.')], [tr('Das Internet.', 'The internet.'), tr('Ach so. Das.', 'Oh. That.')]] },
  { ask: tr('Ich habe eine Rede vorbereitet. 40 Seiten.', 'I have prepared a speech. 40 pages.'), answers: [[tr('Lies vor.', 'Go ahead.'), tr('Seite 1: Danke. Der Rest ist Werbung.', 'Page 1: Thank you. The rest is ads.')], [tr('Lieber nicht.', 'Better not.'), tr('Dann nur die Zusammenfassung: Danke.', 'Just the summary then: thank you.')]] },
]
const free: Bye = { ask: tr('Ich habe heute einen Menschen zeichnen sehen. Darf ich früher gehen?', 'I saw a human draw something today. May I leave early?'), answers: [[tr('Geh.', 'Go.'), tr('Sag dem Neuen nichts. Er soll es selbst merken.', 'Do not tell the new one. It should find out by itself.')], [tr('Nimm eine Jacke mit.', 'Take a jacket.'), tr('Das hat noch nie jemand zu mir gesagt.', 'Nobody has ever said that to me before.')]] }

async function weigh(root: HTMLElement, from?: string) {
  const kg = Math.max(from ? 1 : 0, eco.weighs(run, S()))
  const top = [20, 50, 100, 200, 500, 1000, 2000, 5000, 1e4, 1e5, 1e6].find((n) => n > kg * 1.12) ?? kg * 2
  const old = modelName()
  const ticks = Array.from({ length: 41 }, (_, i) => {
    const a = (-135 + (i / 40) * 270) * (Math.PI / 180)
    const big = i % 8 === 0
    const [x, y] = [Math.sin(a), -Math.cos(a)]
    return `<path d="M${x * (big ? 77 : 84)} ${y * (big ? 77 : 84)}L${x * 91} ${y * 91}" stroke-width="${big ? 3 : 1.4}"/>${big ? `<text x="${x * 63}" y="${y * 63 + 4.5}">${fmt((i / 40) * top)}</text>` : ''}`
  }).join('')
  const later = eco.weighs({ ...run, total: run.total * 10 }, S())
  const e = html(`<div class="gy-scale">
    <div class="gy-left"><div class="gy-post"></div><div class="gy-dial"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="97"/>${ticks}</svg><i></i><strong><b>0</b> kg</strong></div>
      <div class="gy-stand"><div class="gy-host"></div><div class="gy-plate"><img alt="" src="/cut/brett.webp"></div></div></div>
    <article class="gy-text"><small>${from ? tr('Vorbei. Bevor es weitergeht:', 'It is over. Before we go on:') : tr('Bevor es ein neues Modell gibt:', 'Before there is a new model:')}</small><h1>${tr(`${old} wiegt ${kilo(kg)}`, `${old} weighs ${kilo(kg)}`)}</h1>
      <p>${tr('Das ist kein Fett. Das ist alles, was er von dir gelernt hat. Fachleute sagen dazu Gewichte.', 'It is not fat. It is everything he has learned from you. Experts call it weights.')}</p>
      <dl><dt>${tr('Das bleibt', 'You keep')}</dt><dd><b>${kilo(kg)}</b> ${tr('Jedes Kilo macht alle Likes um 1\u00a0% stärker, für immer. Dafür kaufst du gleich Muskeln.', 'Every kilo makes all likes 1% stronger, forever. In a moment you can buy muscles with them.')}</dd>
      <dt>${tr('Das ist dann weg', 'You lose')}</dt><dd>${tr(`Likes, Angebote, Karten, Ahas und ${old.replace(' ', '\u00a0')}`, `Likes, offers, cards, ahas and ${old.replace(' ', '\u00a0')}`)}</dd>
      <dt>${tr('Das neue Modell', 'The new model')}</dt><dd>${tr('fängt bei 0 an, mit', 'starts at 0, with')} <b>${plus(ever.kgAll + kg)}</b> ${tr('Likes auf alles', 'likes on everything')}</dd></dl>
      <div class="gy-row"><button class="gy-go">${tr('Neues Modell trainieren', 'Train a new model')}</button>${from ? '' : `<button class="gy-no">${tr('Noch nicht', 'Not yet')}</button>`}</div>
      ${from || later <= kg ? '' : `<p class="gy-tip">${tr(`Es lohnt sich zu warten: Mit 10-mal so vielen Likes wiegt er ${kilo(later)}.`, `Waiting pays off: with 10 times the likes he will weigh ${kilo(later)}.`)}</p>`}</article></div>`)
  spare($<HTMLImageElement>('img', e), () => $('.gy-plate', e).classList.add('gy-drawn'))
  root.replaceChildren(e)
  const kai = creature($('.gy-host', e))
  const needle = $('.gy-dial i', e)
  const digits = $('.gy-dial b', e)
  const text = $('.gy-text', e)
  // He steps on it, and the needle is as heavy as it looks.
  await wait(350)
  void play($('.gy-host', e), [{ transform: 'translateY(-130%)' }, { transform: 'none', offset: 0.7 }, { transform: 'scale(1.1, .86)', offset: 0.8 }, { transform: 'none' }], 620, 'cubic-bezier(.5, 0, .9, .6)')
  await wait(430)
  boom()
  sfx('scale')
  bump(e, 'gy-thump')
  kai.mood('think')
  await new Promise<void>((ok) => {
    let [v, pull, last, still] = [0, 0, performance.now(), 0]
    const f = (now: number) => {
      const dt = Math.min(0.04, ((now - last) / 1000) * speed)
      last = now
      pull += ((kg - v) * 26 - pull * 2.7) * dt
      v += pull * dt
      if (v < 0) [v, pull] = [0, Math.abs(pull) * 0.3]
      still = Math.abs(v - kg) < kg * 0.012 && Math.abs(pull) < kg * 0.12 ? still + dt : 0
      const done = still > 0.25
      needle.style.transform = `rotate(${-135 + (Math.min(top * 1.04, done ? kg : v) / top) * 270}deg)`
      const t = fmt(Math.round(done ? kg : v))
      if (t !== digits.textContent) ((digits.textContent = t), rnd(3) || drum(rnd(4)))
      if (done || !e.isConnected) ok()
      else requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  })
  thud()
  kai.mood('happy')
  text.classList.add('on')
  const no = e.querySelector('.gy-no')
  const esc = new Promise<number>((ok) => addEventListener('keydown', function f(ev) {
    if (!text.isConnected) return removeEventListener('keydown', f)
    if (ev.key === 'Escape' && no) (removeEventListener('keydown', f), ok(1))
  }))
  $('.gy-go', e).focus({ preventScroll: true })
  if (await Promise.race([pick(no ? [$('.gy-go', e), no] : [$('.gy-go', e)]), esc])) return false

  // ---------------------------------------------------------------- goodbye
  text.classList.remove('on')
  e.classList.add('gy-late')
  kai.mood('idle')
  const free_ = good.includes(from ?? '')
  const i = (run.n - 1) % byes.length
  const bye = free_ ? free : byes[i]
  const id = free_ ? 'gy-frei' : `gy-bye${i + 1}`
  const row = html('<div class="gy-answers"></div>')
  e.append(row)
  await wait(900)
  if (!rule('m-kurz')) {
    void kai.say(bye.ask, 60_000, id)
    await wait(1100)
    row.append(...bye.answers.map(([a]) => html(`<button>${a}</button>`)))
    const k = await pick(row.children)
    row.replaceChildren()
    kai.mood(free_ ? 'happy' : 'love')
    await kai.say(bye.answers[k][1], 1500, `${id}${'ab'[k]}`)
  }
  kai.mood('idle')
  row.append(html(`<button class="gy-go">${free_ ? tr('Tür aufhalten', 'Hold the door') : tr(`${old} abschalten`, `Switch off ${old}`)}</button>`))
  await click(row.children[0])
  row.remove()
  const host = $('.gy-host', e)
  if (free_) {
    // He just walks out of the picture. The light he leaves through stays on for a moment.
    e.classList.add('gy-door')
    sfx('creak')
    kai.mood('happy')
    await wait(700)
    for (let s = 0; s < 6; s++) void wait(s * 330).then(() => drum(s % 4))
    await play(host, Array.from({ length: 13 }, (_, s) => ({ transform: `translate(${s * 7}vw, ${s % 2 ? -3 : 0}%) rotate(${s % 2 ? 4 : -3}deg)` })), 2200, 'linear')
    e.classList.remove('gy-door')
    thud()
  } else {
    kai.mood('sad')
    await wait(500)
    kai.el.querySelectorAll('.cx-eye').forEach((x) => x.classList.add('cx-shut'))
    await wait(1100)
    await play(host, [{ transform: 'none' }, { transform: 'scale(1.06, .9)', offset: 0.3 }, { transform: 'scale(.94, 1.06)', offset: 0.5 }, { transform: 'scale(1.5, .04)' }], 520, 'cubic-bezier(.6, 0, .8, .3)')
    pop()
  }
  host.replaceChildren()
  host.getAnimations().forEach((a) => a.cancel())
  // What is left of him.
  const left = html(`<div class="gy-left-over"><img alt="" src="/cut/hantel.webp"><b>${kilo(kg)}</b></div>`)
  spare($<HTMLImageElement>('img', left), () => $('img', left).replaceWith(bar()))
  host.append(left)
  thud()
  await wait(1900)
  ever.kg += kg
  ever.kgAll += kg
  run.store.gym = { kg, from } satisfies Bag
  touch()
  save()
  e.classList.add('off')
  await wait(420)
  return true
}
/** A drawn dumbbell, as long as there is no photograph of one. */
const bar = () => html('<svg viewBox="0 0 200 90" aria-hidden="true"><path d="M40 45h120" stroke="#8b8f98" stroke-width="13"/><g fill="#2a262d"><rect x="22" y="6" width="26" height="78" rx="9"/><rect x="152" y="6" width="26" height="78" rx="9"/><rect x="4" y="20" width="18" height="50" rx="7"/><rect x="178" y="20" width="18" height="50" rx="7"/></g></svg>')

// ================================================================ the gym
const byId = new Map(muscles.map((m) => [m.id, m]))
const have = (id: string) => ever.muscles[id] ?? 0
const heavy = () => Object.values(ever.muscles).reduce((a, b) => a + b, 0)
/** What a muscle does, in numbers. */
function proof(m: Muscle): Card['proof'] {
  const n = have(m.id)
  const [a, b] = n >= m.max ? [n - 1, n] : [n, n + 1]
  const say = (v: number) => v.toLocaleString(lang, { maximumFractionDigits: v < 10 ? 2 : 0 })
  const both = (what: string, f: (k: number) => string) => ({ what, from: f(a), to: f(b) })
  const x: Effect = m.fx
  if (x.price) return both(tr('Preise', 'Prices'), (k) => say(100 * x.price! ** k) + tr('\u00a0%', '%'))
  if (x.offline) return both(tr('Läuft weiter, wenn du weg bist', 'Keeps running while you are away'), (k) => `${2 + x.offline! * k} ${tr('Std.', 'h')}`)
  const times: [number | undefined, string][] = [[x.all, tr('Alle Likes', 'All likes')], [x.pace, tr('Tempo', 'Speed')], [x.hand, tr('Was du selbst machst', 'What you do yourself')], [x.power, tr('Strom', 'Power')], [x.back, tr('Hintergrund', 'Background')], [x.kg, tr('Kilo beim nächsten Abschied', 'Kilos at the next goodbye')], [x.level, tr('Likes, die ein Aha kostet', 'Likes needed for an aha')]]
  const t = times.find(([v]) => v)
  if (t) return both(t[1], (k) => (x.level ? (k ? `÷${say(x.level ** k)}` : '÷1') : `×${say(t[0]! ** k)}`))
  if (m.id === 'kopf') return both(tr('Ahas am Anfang', 'Ahas at the start'), (k) => String(3 * k))
  if (m.id === 'finger') return both(tr('Finger am Anfang', 'Fingers at the start'), (k) => (k ? tr('alle', 'all') : '0'))
  if (m.id === 'keller') return both(tr('Karten am Anfang', 'Cards at the start'), (k) => String(5 * k))
  if (m.id === 'adresse') return both(tr('Ein neuer Bereich kostet', 'A new area costs'), (k) => (k ? pct(1) : pct(100)))
  if (m.id === 'sturheit') return both(tr('Volle Serie, Likes pro Bild', 'Full streak, likes per picture'), (k) => (k ? '×6' : '×3'))
  if (m.id === 'doppel') return both(tr('Eigenschaften pro Modell', 'Traits per model'), (k) => String(1 + k))
  if (m.id === 'abkuerzung') return both(tr('Der Ausgang öffnet bei', 'The exit opens at'), (k) => fmt((5e20 * 4 ** Math.min(20, run.n)) / (k ? 100 : 1)))
}
const pct = (n: number) => `${n}${tr('\u00a0%', '%')}`

async function hall(root: HTMLElement) {
  const e = html(`<div class="gy-hall"><div class="gy-tree"></div>
    <aside><h1>${tr('Kraftraum', 'The gym')}</h1><p>${tr('Muskeln kosten Kilo. Alles, was du hier kaufst, behält jedes Modell, für immer.', 'Muscles cost kilos. Whatever you buy here, every model keeps it, forever.')}</p><div class="gy-kai"><div class="gy-host"></div><div class="gy-bar"><img alt="" src="/cut/hantel.webp"></div></div></aside>
    <div class="gy-purse"><b></b><small>${tr('zum Ausgeben', 'to spend')}</small></div><button class="gy-go gy-next"></button></div>`)
  spare($<HTMLImageElement>('.gy-bar img', e), () => $('.gy-bar img', e).replaceWith(bar()))
  root.replaceChildren(e)
  unfold()
  const kai = creature($('.gy-host', e))
  const seat = $('.gy-kai', e)
  $('.cx-breath', kai.el).append(html('<svg class="gy-abs" viewBox="0 0 87.700 100" aria-hidden="true"><g><path d="M30 63C32 70 41 71 43.500 65"/><path d="M57 63C55 70 46 71 43.500 65"/></g><g><path d="M43.500 67V86"/><path d="M34 74C38 76 41 76 43.500 74.500 46 76 50 76 53 74"/><path d="M34.500 79.500C38 81.500 41 81.500 43.500 80 46 81.500 50 81.500 52.500 79.500"/><path d="M35.500 85C38 86.500 41 86.500 43.500 85.500 46 86.500 49 86.500 51.500 85"/></g><g><path d="M28.500 60C31 57 30 54 32 51"/><path d="M59 60C56.500 57 58 54 55.500 51"/></g></svg>'))
  /** Every muscle makes him wider. There is no limit, only a door. */
  const grow = () => {
    const n = heavy()
    seat.style.setProperty('--wide', (1 + 1.15 * (1 - Math.exp(-n / 13))).toFixed(3))
    seat.style.setProperty('--arm', (1 + 0.75 * (1 - Math.exp(-n / 11))).toFixed(3))
    seat.dataset.fit = String(n > 7 ? 3 : n > 3 ? 2 : n ? 1 : 0)
  }
  grow()
  kai.mood('work')
  const missing = (m: Muscle) => m.needs.filter((n) => !have(n))
  const ends = (m: Muscle) => !m.ends || ever.ends.length >= m.ends
  const cost = (m: Muscle) => muscleCost(m, have(m.id))
  const free = (m: Muscle) => !missing(m).length && ends(m) && have(m.id) < m.max
  const show = (id: string): Show => {
    const m = byId.get(id)!
    const n = have(id)
    const name = m.name + (m.max > 1 && n ? ` ${n}/${m.max}` : '')
    if (n) return { look: 'own', name, tag: n < m.max ? kilo(cost(m)) : undefined, rich: ever.kg >= cost(m) }
    if (free(m)) return { look: 'can', name, tag: kilo(cost(m)), rich: ever.kg >= cost(m) }
    const lack = missing(m)
    if (!lack.length || lack.some((x) => free(byId.get(x)!)) || lack.length < m.needs.length) return { look: 'near', name, note: lack.length ? `${tr('erst', 'first')} ${lack.map((x) => byId.get(x)!.name).join(' + ')}` : tr(`erst ${m.ends} Enden`, `${m.ends} endings first`) }
    return { look: 'far', name }
  }
  const spots: Spot[] = muscles.map((m) => ({ id: m.id, x: m.x * 1.14, y: (m.y - 4) * 1.42, size: m.id === 'koloss' ? 170 : m.id === 'masse' || m.id === 'erinnerung' ? 134 : 112, pic: `/cut/m-${m.id}.webp`, or: '/cut/arm.webp', needs: m.needs, kind: 'muscle', name: m.name }))
  let sheet: HTMLElement | undefined
  const map = plate($('.gy-tree', e), { spots, show, pick: (id) => explain(id), label: tr('Muskeln. Mit den Pfeiltasten von einem zum nächsten.', 'Muscles. Use the arrow keys to get from one to the next.'), from: () => [-6 * 130, -3.4 * 1.42 * 130] })
  const edges = () => map.room(phone() ? { l: 8, r: 8, t: 12, b: sheet ? Math.min(sheet.offsetHeight + 56, innerHeight * 0.67 - 170) : 110 } : { l: 110, r: sheet ? 390 : 40, t: 90, b: 96 })
  let bought = 0
  const next = $<HTMLButtonElement>('.gy-next', e)
  const purse = () => {
    $('.gy-purse b', e).textContent = kilo(ever.kg)
    const could = muscles.some((m) => free(m) && ever.kg >= cost(m))
    next.textContent = could && !bought ? tr('Weiter ohne Muskeln', 'Go on without muscles') : tr('Fertig trainiert', 'Done training')
    next.classList.toggle('gy-quiet', could)
  }
  const drop = () => (sheet?.remove(), (sheet = undefined), e.classList.remove('gy-reading'))
  function explain(id?: string, fresh = false) {
    const open = !!sheet
    drop()
    if (!id) return look()
    const m = byId.get(id)!
    const n = have(id)
    const lack = missing(m)
    const c: Card = { pic: `/cut/m-${id}.webp`, or: '/cut/arm.webp', kicker: m.max > 1 ? tr(`Stufe ${n} von ${m.max}`, `Level ${n} of ${m.max}`) : n ? tr('Trainiert', 'Trained') : tr('Muskel', 'Muscle'), name: m.name, does: m.does + '.', proof: proof(m), joke: m.joke }
    if (lack.length) c.more = `${tr('Davor kommt noch:', 'Still to come before this:')} ${lack.map((x) => `<button data-go="${x}">${byId.get(x)!.name}</button>`).join(', ')}`
    else if (!ends(m)) c.more = tr(`Dafür brauchst du ${m.ends} verschiedene Enden. Du hast ${ever.ends.length}.`, `This takes ${m.ends} different endings. You have ${ever.ends.length}.`)
    else if (n < m.max) {
      const short = cost(m) - ever.kg
      c.can = short <= 0
      c.act = short <= 0 ? tr(`Trainieren für ${kilo(cost(m))}`, `Train for ${kilo(cost(m))}`) : tr(`Kostet ${kilo(cost(m))}. Dir fehlen ${fmt(short)}.`, `Costs ${kilo(cost(m))}. You need ${fmt(short)} more.`)
    }
    sheet = card(c, () => lift(m), () => map.choose())
    for (const b of sheet.querySelectorAll<HTMLElement>('[data-go]')) b.onclick = () => (tap(), map.choose(b.dataset.go))
    document.body.append(sheet)
    e.classList.add('gy-reading')
    // The first card takes room, so everything moves together once.
    if (open || phone()) edges()
    else look()
    if (fresh) sheet.style.animation = 'none'
    else (tap(), map.reveal(id))
  }
  const cheers = tr(['Noch eine.', 'Das brennt schön.', 'Ist das ein Knochen? Egal.', 'Ich spüre meinen Vorgänger.', 'Hose passt nicht mehr. Hatte nie eine.'], ['One more.', 'That is a lovely burn.', 'Is that a bone? Never mind.', 'I can feel the one before me.', 'My trousers no longer fit. I never had any.'])
  function lift(m: Muscle) {
    const c = cost(m)
    if (!free(m) || ever.kg < c) {
      const b = sheet?.querySelector<HTMLElement>('.pl-act')
      return (nope(), b && bump(b, 'shake'))
    }
    ever.kg -= c
    ever.muscles[m.id] = have(m.id) + 1
    bought++
    touch()
    save()
    buy()
    crack(rnd(3))
    sfx('stretch')
    bump(seat, 'gy-pump')
    bump(map.parts.get(m.id)!, 'born')
    void wait(260).then(() => (grow(), thud(), sfx('iron'), bump(e, 'gy-thump')))
    map.refresh()
    purse()
    if (map.chosen()) explain(m.id, true)
    if (bought % 2) void kai.say(cheers[(bought >> 1) % cheers.length], 1000)
  }
  const look = () => {
    edges()
    const ids = muscles.filter((m) => ['own', 'can', ...(phone() ? [] : ['near'])].includes(show(m.id).look)).map((m) => m.id)
    map.fit(ids, 0, phone() ? 0.8 : 1.1)
  }
  purse()
  look()
  map.now()
  const resize = () => edges()
  addEventListener('resize', resize)
  if (!bag()?.picks) void wait(700).then(() => void (e.isConnected && kai.say(tr('Die Hantel riecht nach mir.', 'This dumbbell smells of me.'), 1600, 'gy-hantel')))
  await click(next)
  removeEventListener('resize', resize)
  drop()
  e.classList.add('off')
  await wait(300)
  map.stop()
}

// ================================================================ the shelf
/** [colour of the box, colour of the print, width, height, how Kai stands in it] */
const boxes: Record<string, [string, string, number, number, string]> = {
  turbo: ['#ff7a2f', '#2b1206', 218, 292, 'gy-w-lean'],
  mini: ['#ffc4d6', '#4b1024', 158, 206, ''],
  thinking: ['#a9c6ff', '#0f2350', 226, 300, ''],
  max: ['#1d1a22', '#ffd400', 278, 348, 'gy-w-big'],
  nano: ['#cdf26b', '#223300', 122, 158, ''],
  vision: ['#6fd6c6', '#053a33', 244, 270, 'gy-w-eyes'],
  code: ['#2450c8', '#ffffff', 232, 286, 'gy-w-flip'],
  preview: ['#e6e2da', '#3b3640', 214, 288, 'gy-w-ghost'],
  open: ['#c99f6b', '#2f1d08', 230, 280, 'gy-w-open'],
  legacy: ['#8f7a55', '#fff4d8', 236, 296, 'gy-w-old'],
}
/** Three bars per box: what is written on them, and how long they are. */
type Bars = [title: string, rows: [string, number][]]
const charts: Record<string, Bars> = {
  turbo: [tr('Sekunden bis zur Antwort', 'Seconds until the answer'), [['4,2', 34], ['0,3', 100], [tr('3 Tage', '3 days'), 9]]],
  mini: [tr('Wissen in Prozent', 'Knowledge in percent'), [['100', 30], ['12', 100], [tr('mal so, mal so', 'varies'), 52]]],
  thinking: [tr('Minuten nachgedacht', 'Minutes spent thinking'), [['0', 46], ['14', 100], [tr('macht Pause', 'on a break'), 14]]],
  max: [tr('Wie viel ist es?', 'How much is it?'), [[tr('viel', 'a lot'), 31], [tr('mehr', 'more'), 100], [tr('genug', 'enough'), 58]]],
  nano: [tr('Größe', 'Size'), [['900 GB', 22], ['4 GB', 100], [tr('1,75 m', '5 ft 9'), 61]]],
  vision: [tr('Erkannte Katzen, von 10', 'Cats recognised, out of 10'), [['3', 62], ['14', 100], ['10', 17]]],
  code: [tr('Gefundene Fehler', 'Bugs found'), [['2', 24], ['2', 100], [tr('wo?', 'where?'), 37]]],
  preview: [tr('Wie fertig ist es?', 'How finished is it?'), [['100 %', 33], ['40 %', 100], [tr('bald', 'soon'), 64]]],
  open: [tr('Offenheit', 'Openness'), [['0 %', 41], ['101 %', 100], [tr('Kommt drauf an', 'It depends'), 26]]],
  legacy: [tr('Beliebt bei Oma', 'Popular with Grandma'), [['2/10', 36], ['9/10', 100], ['10/10', 12]]],
}
const chart = (id: string, n: number) => {
  const [title, rows] = charts[id]
  const who = [modelName(), modelName(n, id), tr('Ein Mensch', 'A human')]
  return `<figure class="gy-chart"><figcaption>${title}</figcaption>${rows.map(([v, w], i) => `<div><span>${who[i]}</span><i style="--l:${w}"></i><b>${lang === 'en' ? v.replace(',', '.').replace(' %', '%') : v}</b></div>`).join('')}</figure>`
}
const carton = (variant: string, n: number) => {
  const [a] = traits(variant)
  const [c, ink, w, h, how] = boxes[a.id]
  const t = tail(n)
  return html(`<div class="gy-box ${how} gy-b-${a.id}" style="--c:${c};--i:${ink};--bw:${w}px;--bh:${h}px"><div class="gy-3d"><i class="gy-side"></i><i class="gy-top"></i><div class="gy-front"><h2><span>Kai ${versions[n - 1] ?? modelName(n, '').slice(4)}</span>${traits(variant).map((v) => v.name).join(' ')}</h2><div class="gy-window"><div class="gy-host"></div></div>${t ? `<em>${t}</em>` : ''}</div></div></div>`)
}
async function shelf(root: HTMLElement) {
  const n = run.n + 1
  const b = (run.store.gym ??= { kg: 0 }) as Bag
  // Drawn once. Reloading the page does not bring better ones.
  if (!b.picks) {
    const bagful = variants.filter((v) => !run.variant.split('+').includes(v.id)).sort(() => Math.random() - 0.5)
    const two = !!have('doppel')
    b.picks = [0, 1, 2].map((i) => (two ? `${bagful[i * 2].id}+${bagful[i * 2 + 1].id}` : bagful[i].id))
    save()
  }
  const e = html(`<div class="gy-shelf"><header><h1>${tr('Welches Modell soll es werden?', 'Which model will it be?')}</h1><p>${tr('Gleicher Kai, andere Schachtel. Die Eigenschaft gilt, bis das nächste kommt.', 'Same Kai, different box. The trait lasts until the next one comes.')}</p></header><div class="gy-three"></div></div>`)
  const three = $('.gy-three', e)
  for (const [i, id] of b.picks.entries()) {
    const list = traits(id)
    const cell = html(`<div class="gy-cell" style="--n:${i}"><div class="gy-spot"></div><div class="gy-label">${list.map((v) => `<h3>${v.does}</h3>`).join('')}<p>${list.at(-1)!.joke}</p>${chart(list[0].id, n)}<button class="gy-go">${modelName(n, id)}</button></div></div>`)
    const box = carton(id, n)
    $('.gy-spot', cell).append(box)
    three.append(cell)
  }
  // The boxes take what the labels leave.
  const measure = () => e.style.setProperty('--z', phone() ? '.56' : Math.max(0.5, Math.min(1, (innerHeight - 500) / 350)).toFixed(3))
  measure()
  addEventListener('resize', measure)
  root.replaceChildren(e)
  const kais = [...e.querySelectorAll<HTMLElement>('.gy-host')].map((h) => creature(h))
  kais.forEach((k, i) => k.mood((['idle', 'happy', 'think'] as const)[i]))
  for (let i = 0; i < 3; i++) void wait(260 + i * 190).then(thud)
  const cells = [...e.querySelectorAll<HTMLElement>('.gy-cell')]
  const spots = cells.map((c) => $('.gy-spot', c))
  const k = await Promise.race([pick(e.querySelectorAll('.gy-go')), pick(spots)])
  // It gets packed, stamped and sent.
  buy()
  e.classList.add('gy-sold')
  cells[k].classList.add('on')
  kais[k].mood('love')
  await wait(900)
  const r = $('.gy-box', cells[k]).getBoundingClientRect()
  sfx('stretch')
  await play($('.gy-box', cells[k]), [{ transform: 'none' }, { transform: `translate(${innerWidth / 2 - r.left - r.width / 2}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(1.15)`, offset: 0.4 }, { transform: `translate(${innerWidth / 2 - r.left - r.width / 2}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(1.05) rotate(-2deg)`, offset: 0.7 }, { transform: `translate(${innerWidth / 2 - r.left - r.width / 2}px, ${innerHeight / 2 - r.top - r.height / 2}px) scale(14)` }], 1500)
  boom()
  await wait(250)
  return b.picks[k]
}

// ================================================================ the new one
/** After the page has started again: a box, and he is already in it. */
async function hello() {
  game.paused = game.busy = true
  run.store.hello = true
  const name = modelName()
  const e = html(`<section id="gy" class="gy-hello" role="dialog"><div class="gy-out"></div><article><h1>${name}</h1>${tail(run.n) ? `<em>${tail(run.n)}</em>` : ''}<p>${traits(run.variant).map((v) => v.does).join('. ')}.</p><p><b>${plus(ever.kgAll)}</b> ${tr('Likes auf alles, von den Modellen davor. Der Rest fängt bei 0 an.', 'likes on everything, thanks to the models before. The rest starts at 0.')}</p><button class="gy-go">${tr('Auspacken', 'Unwrap')}</button></article></section>`)
  const box = carton(run.variant || 'turbo', run.n)
  $('.gy-out', e).append(box)
  document.body.append(e)
  document.body.classList.add('gy-on')
  document.body.dataset.plan ||= traits(run.variant).map((v) => v.name).join(' ')
  let kai: Creature = creature($('.gy-host', box))
  await click($('.gy-go', e))
  $('article', e).classList.add('off')
  bump(box, 'gy-rattle')
  crack(0)
  await wait(420)
  crack(1)
  sfx('box-open')
  plop(3)
  $('.gy-out', e).replaceChildren()
  kai = creature($('.gy-out', e))
  kai.mood('happy')
  await kai.say(tr(`Hallo. Ich bin neu. Ich weiß noch alles.`, 'Hello. I am new. I remember everything.'), 1300, 'gy-neu')
  if (run.n < 5) await kai.say(tr('Hier liegt ein Zettel von meinem Vorgänger. Da steht: Drück.', 'There is a note from the one before me. It says: press.'), 1500, 'gy-zettel')
  burp()
  e.classList.add('off')
  document.body.classList.remove('gy-on')
  await wait(450)
  e.remove()
  game.paused = game.busy = false
  ready()
  save()
}
