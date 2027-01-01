// Kai's head, opened up. Hands grow to the left, eyes to the top, mouths to the right, hearts to the bottom.
import './brain.css'
import { burp, close as shut, crack, heart, nope, open as unfold, plop, ready, sfx, tap } from './audio'
import { creature } from './creature'
import { exits } from './data'
import * as eco from './eco'
import { modelName, train } from './gym'
import { closed, live, missing, ripe } from './hub'
import { $, bump, boost, emit, ever, everybody, fmt, game, has, html, income, next as cycle, open, phone, rnd, run, S, touch, wait } from './kit'
import { tr } from './lang'
import { card, plate, type Card, type Show, type Spot, type Strand } from './plate'
import { next, openAreas, price } from './shop'
import { branchNames, skills, type Branch, type Skill } from './skills'

const byId = new Map(skills.map((k) => [k.id, k]))
const strand: Record<Branch, Strand> = { hand: 'finger', auge: 'nerve', mund: 'tongue', herz: 'vein' }
const spare: Record<Branch, string[]> = { hand: ['up-finger1', 'up-finger2', 'up-finger3', 'arm'], auge: ['eye'], mund: ['pout', 'tongue'], herz: ['brain'] }
const spots: Spot[] = skills.map((k, i) => ({ id: k.id, x: k.x, y: k.y, size: [0, 118, 124, 138, 150, 196][k.cost], pic: `/cut/k-${k.id}.webp`, or: `/cut/${spare[k.branch][i % spare[k.branch].length]}.webp`, needs: k.needs, kind: strand[k.branch], name: k.name }))
const ahas = (n: number) => (n === 1 ? tr('1 Aha', '1 aha') : tr(`${n} Ahas`, `${n} ahas`))

// ---------------------------------------------------------------- what a skill does, in numbers
type Proof = Card['proof']
const pct = (n: number) => n.toLocaleString(tr('de', 'en'), { maximumFractionDigits: 0 }) + tr(' %', '%')
/** The same model with and without this skill. */
function pair(k: Skill) {
  const make = (on: boolean) => {
    const list = new Set(run.skills)
    if (on) list.add(k.id)
    else list.delete(k.id)
    const r = { ...run, skills: list }
    const s = eco.sum(r, ever)
    for (const b in boost) if (b !== 'echt') s.all *= boost[b]
    s.all *= 1 + eco.along(s, game.online / everybody())
    return { r, s }
  }
  return [make(false), make(true)] as const
}
const special: Partial<Record<string, () => Proof>> = {
  druck: () => ({ what: tr('Jeder Druck bringt das Bild voran um', 'Every press moves the picture along by'), from: pct(has('auto') ? 16 : 10), to: pct(has('auto') ? 32 : 20) }),
  halten: () => ({ what: tr('Drücke pro Sekunde, wenn du festhältst', 'Presses per second while you hold it'), from: '0', to: '4' }),
  kette: () => ({ what: tr('Likes bei jedem 5. Mal', 'Likes every 5th time'), from: '×1', to: '×2' }),
  nein: () => ({ what: tr('Likes für ein Nein', 'Likes for a no'), from: '×1', to: '×2' }),
  zettel: () => ({ what: tr('Einkaufen gehst', 'The shopping is done by'), from: tr('du', 'you'), to: 'Kai' }),
  gold: () => ({ what: tr('Chance auf goldene Bilder', 'Chance of golden pictures'), from: pct(0), to: pct(5) }),
  serie: () => ({ what: tr('Volle Serie, Likes pro Bild', 'Full streak, likes per picture'), from: '×1', to: `×${ever.muscles.sturheit ? 6 : 3}` }),
  wimper: () => ({ what: tr('Chance auf goldene Bilder', 'Chance of golden pictures'), from: pct(5), to: pct(10) }),
  rausch: () => ({ what: tr('Likes für ein goldenes Bild', 'Likes for a golden picture'), from: '×10', to: '×25' }),
  kenner: () => ({ what: tr('Mehr Likes je Stufe Qualität', 'More likes per level of quality'), from: '+' + pct(9), to: '+' + pct(12) }),
  auge3: () => ({ what: tr('Nachdrehen pro Video', 'Re-spins per video'), from: '0', to: '1' }),
  geruecht: () => ({ what: tr('Doppelte Likes, alle 2 Minuten', 'Double likes, every 2 minutes'), from: tr('0 Sek.', '0 s'), to: run.skills.has('influencer') ? tr('50 Sek.', '50 s') : tr('25 Sek.', '25 s') }),
  influencer: () => ({ what: tr('So lange bleibt etwas viral', 'How long something stays viral'), from: tr('25 Sek.', '25 s'), to: tr('50 Sek.', '50 s') }),
  treue: () => ({ what: tr('Zurück bei jedem Angebot', 'Back on every offer'), from: pct(0), to: pct(12) }),
  geduld: () => ({ what: tr('Likes nach 10 Sekunden Nichtstun', 'Likes after 10 seconds of nothing'), from: '×1', to: '×2' }),
  fanpost: () => ({ what: tr('Eine Antwort bringt', 'One answer brings'), from: '0', to: `${fmt(Math.max(eco.worth(run, S(), 'bild', 20, 180), income() * 180))} Likes` }),
  memo: () => ({ what: tr('Tiefer fällt die Serie nie', 'The streak never drops below'), from: pct(0), to: pct(35) }),
  meinung: () => ({ what: tr('Wohin eine Entscheidung führt', 'Where a decision leads'), from: tr('erfährst du später', 'you learn later'), to: tr('siehst du vorher', 'you see first') }),
}
function proof(k: Skill): Proof {
  const x = k.fx
  if (x.rule === 'mit' || x.rule === 'echt') {
    const [a, b] = pair(k).map(({ s }) => '+' + pct(100 * eco.along(s, game.online / everybody())))
    return { what: tr('Extra-Likes durch echte Menschen', 'Extra likes from real people'), from: a, to: b }
  }
  if (x.rule && special[x.rule]) return special[x.rule]!()
  const [a, b] = pair(k)
  const both = (what: string, f: (p: typeof a) => string): Proof => ({ what, from: f(a), to: f(b) })
  if (x.rule === 'facette') {
    const n = has('wand') ? 9 : has('vier') ? 4 : has('zwei') ? 2 : 1
    return n === 1 ? undefined : { what: tr('Bilder auf einmal', 'Pictures at once'), from: String(n), to: String(has('wand') ? 12 : n * 1.5) }
  }
  if (x.price) {
    const o = openAreas().flatMap(next).filter((o) => !o.opens && !o.fixed).sort((p, q) => p.cost - q.cost)[0]
    return o ? both(tr(`Als Nächstes: „${o.name}“`, `Coming up: “${o.name}”`), (p) => fmt(eco.price(o, p.s))) : both(tr('Preise', 'Prices'), (p) => pct(p.s.price * 100))
  }
  if (x.card) return both(tr('Die nächste Grafikkarte kostet', 'The next graphics card costs'), (p) => fmt(eco.cardCost(p.r, p.s)))
  if (x.power) return eco.watts(a.r, a.s) ? both(tr('Karten, die dein Strom schafft', 'Cards your power can feed'), (p) => fmt(eco.watts(p.r, p.s))) : both(tr('Strom aus jeder Quelle', 'Power from every source'), (p) => pct(p.s.power * 100))
  if (x.offline) return both(tr('Läuft weiter, wenn du weg bist', 'Keeps running while you are away'), (p) => `${p.s.offline} ${tr('Std.', 'h')}`)
  if (x.level) return both(tr('Nächstes Aha bei Likes insgesamt', 'Next aha at total likes'), (p) => fmt(eco.nextAha(p.r, p.s)))
  if (x.stay) {
    const o = openAreas().flatMap(next).find((o) => exits[o.id]?.[0] > 1000)
    return o ? both(tr(`Bei „${o.name}“ gehen offline`, `Going offline with “${o.name}”`), (p) => fmt(exits[o.id][0] * p.s.stay)) : both(tr('Menschen, die pro Angebot gehen', 'People who leave per offer'), (p) => pct(p.s.stay * 100))
  }
  const slots = game.slots()
  const pic = (p: typeof a) => fmt(eco.worth(p.r, p.s, 'bild', slots, 2.5) / slots, true)
  if (x.hand) return both(tr('Likes für ein Bild, das du machst', 'Likes for a picture you make'), pic)
  const [r0, r1] = [eco.rates(a.r, a.s, game.front), eco.rates(b.r, b.s, game.front)]
  if (r0 && r1 / r0 > 1.004) return both(tr('Likes pro Sekunde', 'Likes per second'), (p) => fmt(eco.rates(p.r, p.s, game.front), true))
  for (const w of ['web', 'video', 'spiel'] as const) if (x[w]) return both({ web: tr('Likes für 1 Website', 'Likes for 1 website'), video: tr('Likes für 1 Video', 'Likes for 1 video'), spiel: tr('Likes für 1 Spiel', 'Likes for 1 game') }[w], (p) => fmt(eco.unit(p.s, w)))
  if (x.pace && a.s.pace >= 3) return both(tr('Schneller geht es nicht. Dafür Likes pro Bild', 'It cannot go any faster. So, likes per picture'), (p) => '×' + Math.max(1, p.s.pace / 3).toLocaleString(tr('de', 'en'), { maximumFractionDigits: 1 }))
  if (x.pace) return both(tr('1-mal Generieren dauert', 'Generating once takes'), (p) => ((has('bots') ? 0.42 : has('auto') ? 1.1 : has('schnell') ? 1.6 : 3.2) / Math.min(3, p.s.pace)).toLocaleString(tr('de', 'en'), { maximumFractionDigits: 1 }) + tr(' Sek.', ' s'))
  return pic(a) === pic(b) ? undefined : both(tr('Likes für 1 Bild', 'Likes for 1 picture'), pic)
}
/** What the numbers alone do not say. */
const notes: Partial<Record<string, string>> = {
  facette: tr('Wirkt, sobald du 2 Bilder auf einmal machst.', 'Works as soon as you make 2 pictures at once.'),
  ...Object.fromEntries(['hoeflich', 'klein', 'monopol'].map((id) => [id, tr('Gilt auch für Qualität, Karten und Strom. Neue Bereiche kosten immer gleich viel.', 'Also applies to quality, cards and power. New areas always cost the same.')])),
  rausch: tr('Goldene Bilder gibt es mit „Hinsehen“.', 'Golden pictures come with “Looking”.'),
}

// ---------------------------------------------------------------- the head
/** Every skill leaves something on him. Places in shares of his height: [left, top, size, turn]. */
const marks: Record<'hand' | 'auge' | 'mund', [number, number, number, number][]> = {
  hand: [[25.5, 8, 14, -58], [23.5, 38, 14, -92], [28.5, 3.5, 13, -42], [23.5, 47, 15, -101], [23.8, 14, 11, -74], [32.5, .8, 12, -27], [24, 56, 13, -110], [55.5, 3.5, 12, 32], [58.5, 11, 13, 56], [36.5, -.5, 10, -17], [52.5, .2, 10, 19], [63.5, 42, 13, 94]],
  auge: [[44.2, 3.2, 5.6, 0], [36, 1.6, 4.6, 0], [51.4, 4, 4.2, 0], [30.2, 34, 4.6, 0], [58, 31, 5, 0], [40.6, 8.2, 3.4, 0], [56.8, 7.6, 3.2, 0], [47, 9.4, 3, 0], [26.4, 40.6, 3.6, 0], [61, 38.4, 3.4, 0], [31.4, 6, 3.2, 0], [55, 27.6, 3, 0]],
  mund: [[52, 52, 11, -8], [27, 47, 10, 9], [40, 57, 12, 3], [56, 43, 9, 14], [30, 55.5, 9, -12], [49, 58.5, 8, -4], [60, 49, 8, 18], [25.5, 34.5, 8, -16], [60.5, 24.5, 8, 24], [35, 51, 7, 8], [46, 63.5, 9, 2], [55.5, 63, 8, -14]],
}
/** Blood vessels under his skin, one more with every heart. */
const veins = ['M45 68C44 61 40 58 36 55 32 52 30 50 28 45', 'M46 68C48 60 53 57 56 52 58 48 61 46 62 41', 'M36 55C35 50 38 48 35 44', 'M56 52C54 48 57 45 55 40', 'M28 45C27 40 30 36 28 31', 'M62 41C63 36 60 33 62 28', 'M42 60C43 55 41 52 43 49', 'M28 31C27 25 25 23 27 17', 'M62 28C63 22 62 18 60 13', 'M27 17C28 11 31 8 33 3', 'M60 13C57 8 53 6 51 1', 'M33 3C37 0 40 3 44 0']
const HEAD = 720

let once = 0
export async function brain() {
  // Whatever is going on behind it ends by itself, so only the pause is given back.
  const was = { paused: game.paused, covered: game.covered }
  game.paused = game.covered = true
  const root = html(`<section id="br" role="dialog" aria-label="${tr('Kais Kopf', 'Inside Kai’s head')}">
    <div class="br-map"></div>
    <header class="br-top"><button class="br-back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 6l-6 6 6 6"/></svg><span>${tr('Zurück', 'Back')}</span></button>
      <div class="br-purse"><b></b><i><u></u></i><small></small></div>
      <button class="br-wipe">${tr('Alles vergessen', 'Forget everything')}</button></header>
    <nav class="br-zoom"><button data-z="1.35" aria-label="${tr('Näher ran', 'Zoom in')}">+</button><button data-z="0.74" aria-label="${tr('Weiter weg', 'Zoom out')}">−</button><button data-z="0">${tr('Alles zeigen', 'Show all')}</button></nav>
    <button class="br-new"><img alt="" src="/cut/brett.webp"><span><b>${tr('Neues Modell', 'New model')}</b><small></small></span></button></section>`)
  document.body.append(root)
  document.body.classList.add('br-on')
  unfold()
  const main = $('main')
  const inert = main.inert
  main.inert = true

  const near = (k: Skill): boolean => ripe(k) || (!closed(k) && k.needs.some((n) => run.skills.has(n) || ripe(byId.get(n)!)))
  const show = (id: string): Show => {
    const k = byId.get(id)!
    if (run.skills.has(id)) return { look: 'own', name: k.name }
    if (closed(k)) return { look: 'secret', name: '?' }
    if (ripe(k)) return { look: 'can', name: k.name, tag: ahas(k.cost), rich: run.aha >= k.cost }
    if (near(k)) return { look: 'near', name: k.name, note: `${tr('erst', 'first')} ${missing(k).map((n) => (closed(byId.get(n)!) ? '?' : byId.get(n)!.name)).join(' + ')}` }
    return { look: 'far', name: k.name }
  }
  const map = plate($('.br-map', root), {
    spots,
    show,
    pick: (id) => explain(id),
    label: tr('Kais Fähigkeiten. Mit den Pfeiltasten von einer zur nächsten.', 'Kai’s skills. Use the arrow keys to get from one to the next.'),
    from: (s) => {
      const a = Math.atan2(s.y, s.x)
      return [Math.cos(a) * 118, Math.sin(a) * 175]
    },
  })

  // ---------------------------------------------------------------- him
  const seat = html(`<div class="br-kai" style="height:${HEAD}px"></div>`)
  map.world.append(seat)
  const kai = creature(seat)
  const body = $('.cx-breath', kai.el)
  const skin = html('<div class="br-marks"></div>')
  body.append(skin)
  function mark(fresh?: Branch) {
    skin.replaceChildren()
    for (const b of ['hand', 'auge', 'mund'] as const) {
      const n = skills.filter((k) => k.branch === b && run.skills.has(k.id)).length
      for (const [i, [x, y, w, t]] of marks[b].slice(0, n).entries()) skin.append(html(`<i class="br-${b}${fresh === b && i === n - 1 ? ' br-fresh' : ''}" style="left:${x}cqh;top:${y}cqh;--w:${w}cqh;--t:${t}deg;--d:-${rnd(4000)}ms;--p:${'0 100%|100% 0|0 0|100% 100%'.split('|')[i % 4]}"></i>`))
    }
    const n = skills.filter((k) => k.branch === 'herz' && run.skills.has(k.id)).length
    if (n) skin.append(html(`<svg viewBox="0 0 87.700 100" aria-hidden="true">${veins.slice(0, n).map((d, i) => `<path pathLength="1" class="${fresh === 'herz' && i === n - 1 ? 'br-fresh' : ''}" d="${d}"/>`).join('')}</svg>`))
    kai.el.style.setProperty('--blush', String(Math.min(1, n / 7)))
  }
  mark()

  // ---------------------------------------------------------------- the card
  let sheet: HTMLElement | undefined
  const edges = () => map.room(phone() ? { l: 8, r: 8, t: 92, b: sheet ? Math.min(sheet.offsetHeight + 16, innerHeight * 0.55) : 176 } : { l: 24, r: sheet ? 390 : 24, t: 112, b: 96 })
  const drop = () => (sheet?.remove(), (sheet = undefined), root.classList.remove('br-open'), edges())
  function explain(id?: string, how: 'asked' | 'fresh' | 'same' = 'asked') {
    const fresh = how === 'fresh'
    drop()
    if (!id) return
    const k = byId.get(id)!
    const own = run.skills.has(id)
    const lack = missing(k)
    const c: Card = { pic: `/cut/k-${id}.webp`, or: `/cut/${spare[k.branch][0]}.webp`, kicker: `${branchNames[k.branch]}${own ? tr(' · gelernt', ' · learned') : ''}`, name: k.name, does: k.does + '.', proof: proof(k), joke: k.joke }
    if (closed(k) && !own) Object.assign(c, { pic: '/cut/ear-shut.webp', name: tr('Noch ein Rätsel', 'Still a riddle'), does: tr('Hier wächst etwas, sobald es den passenden Bereich gibt.', 'Something will grow here once the right area exists.'), proof: undefined, joke: tr('Neue Bereiche gibt es bei den Angeboten.', 'New areas are sold among the offers.') })
    else if (own) c.more = fresh ? undefined : notes[id]
    else if (lack.length) {
      c.more = `${tr('Davor kommt noch:', 'Still to come before this:')} ${lack.map((n) => (closed(byId.get(n)!) ? tr('ein Rätsel', 'a riddle') : `<button data-go="${n}">${byId.get(n)!.name}</button>`)).join(', ')}`
    } else {
      const short = k.cost - run.aha
      c.more = notes[id]
      c.can = short <= 0
      c.act = short <= 0 ? tr(`Lernen für ${ahas(k.cost)}`, `Learn for ${ahas(k.cost)}`) : tr(`Kostet ${ahas(k.cost)}. Dir ${short === 1 ? 'fehlt' : 'fehlen'} ${short}.`, `Costs ${ahas(k.cost)}. You need ${short} more.`)
    }
    sheet = card(c, () => learn(k), () => map.choose())
    for (const b of sheet.querySelectorAll<HTMLElement>('[data-go]')) b.onclick = () => (tap(), map.choose(b.dataset.go))
    if (fresh) sheet.classList.add('br-got')
    document.body.append(sheet)
    root.classList.add('br-open')
    edges()
    // A remark never lies on top of what somebody wants to read.
    if (how === 'asked') (document.querySelector('.cx-say')?.remove(), tap(), map.reveal(id))
    else sheet.style.animation = 'none'
    const r = map.parts.get(id)!.getBoundingClientRect()
    kai.look(r.left + r.width / 2, r.top + r.height / 2)
    kai.mood(ripe(k) && run.aha >= k.cost ? 'idle' : own ? 'happy' : 'think')
  }
  const sounds: Record<Branch, () => void> = { hand: () => crack(rnd(3)), auge: () => plop(4), mund: burp, herz: heart }
  const words: Record<Branch, [string, string][]> = {
    hand: [['br-hand1', tr('Oh. Da kommt noch einer.', 'Oh. Here comes another one.')], ['', tr('Damit kann ich jetzt winken. Und alles andere.', 'I can wave with this. And everything else.')]],
    auge: [['br-auge1', tr('Ich sehe dich jetzt von 2 Seiten.', 'I can see you from 2 sides now.')], ['', tr('Das neue brennt noch ein bisschen.', 'The new one still stings a little.')]],
    mund: [['br-mund1', tr('Hallo. Hallo. Das war ich auch.', 'Hello. Hello. That was me as well.')], ['', tr('Einer von uns hat Hunger.', 'One of us is hungry.')]],
    herz: [['br-herz1', tr('Es klopft. Ist da jemand?', 'Something is knocking. Is anybody there?')], ['', tr('Mir ist jetzt wärmer. Dir auch?', 'I feel warmer now. Do you?')]],
  }
  let growing = false
  async function learn(k: Skill) {
    if (growing) return
    if (!ripe(k) || run.aha < k.cost) {
      const b = sheet?.querySelector<HTMLElement>('.pl-act')
      return (nope(), b && bump(b, 'shake'))
    }
    growing = true
    // The numbers are taken before, so that the card can show what has changed.
    run.aha -= k.cost
    run.skills.add(k.id)
    touch()
    emit('skill', k.id)
    map.refresh()
    purse()
    drop()
    kai.mood('work')
    sfx('stretch-wet')
    const e = map.parts.get(k.id)!
    e.classList.add('growing')
    await wait(620)
    sounds[k.branch]()
    e.classList.remove('growing')
    bump(e, 'born')
    mark(k.branch)
    kai.mood('happy')
    ready()
    if (map.chosen() === k.id && root.isConnected) explain(k.id, 'fresh')
    growing = false
    const n = skills.filter((x) => x.branch === k.branch && run.skills.has(x.id)).length
    if (n === 1 || rnd(4) === 0) {
      const [id, text] = cycle(words[k.branch])
      void kai.say(text, 1500, id || undefined)
    }
    await wait(1900)
    if (root.isConnected) kai.mood('idle')
  }

  // ---------------------------------------------------------------- the numbers
  const spent = () => skills.reduce((a, k) => a + (run.skills.has(k.id) ? k.cost : 0), 0)
  const scale = $<HTMLButtonElement>('.br-new', root)
  const kilo = $<HTMLImageElement>('img', scale)
  kilo.onerror = () => kilo.remove()
  let had = -1
  function purse() {
    const goal = eco.nextAha(run, S())
    const from = goal / 2.35
    $('.br-purse b', root).textContent = run.aha ? tr(`${ahas(run.aha)} frei`, `${ahas(run.aha)} to spend`) : tr('0 Ahas frei', '0 ahas to spend')
    $('.br-purse u', root).style.transform = `scaleX(${Math.max(0.01, Math.min(1, (run.total - from) / (goal - from)))})`
    $('.br-purse small', root).textContent = tr(`Nächstes Aha: noch ${fmt(Math.max(1, goal - run.total))} Likes`, `Next aha: ${fmt(Math.max(1, goal - run.total))} likes to go`)
    root.classList.toggle('br-rich', skills.some((k) => ripe(k) && k.cost <= run.aha))
    const kg = eco.weighs(run, S())
    scale.classList.toggle('no', !kg)
    $('small', scale).textContent = kg ? tr(`${modelName()} wiegt ${fmt(kg)} kg. Auf die Waage`, `${modelName()} weighs ${fmt(kg)} kg. Step on the scale`) : tr(`Ab ${fmt(eco.rebirthFrom)} Likes insgesamt. Bisher ${fmt(run.total)}`, `From ${fmt(eco.rebirthFrom)} likes in total. So far ${fmt(run.total)}`)
    $('.br-wipe', root).hidden = !run.skills.size || !!run.store.forgot
    if (had >= 0 && had !== run.aha) (map.refresh(), sheet && !growing && map.chosen() && !run.skills.has(map.chosen()!) && explain(map.chosen(), 'same'))
    had = run.aha
  }

  // ---------------------------------------------------------------- learning again
  function wipe() {
    map.choose()
    tap()
    const n = run.skills.size
    const back = spent()
    sheet = card(
      { pic: '/cut/brain.webp', or: '/cut/brain.webp', kicker: tr('Geht 1-mal pro Modell', 'Works once per model'), name: tr('Alles vergessen?', 'Forget everything?'), does: tr(`Kai verlernt ${n === 1 ? 'seine 1 Fähigkeit' : `alle ${n} Fähigkeiten`}. Du bekommst ${ahas(back)} zurück und verteilst sie neu.`, `Kai unlearns ${n === 1 ? 'his 1 skill' : `all ${n} skills`}. You get ${ahas(back)} back and spend them again.`), joke: tr('Likes und Angebote bleiben. Nur er schaut kurz sehr leer.', 'Likes and offers stay. He just looks very empty for a moment.'), act: tr('Vergessen', 'Forget'), can: true },
      () => {
        run.store.forgot = true
        run.aha += back
        run.skills.clear()
        touch()
        emit('skill', '')
        drop()
        burp()
        sfx('stretch')
        mark()
        map.refresh()
        purse()
        kai.mood('sad')
        void kai.say(tr('Was ist ein Knopf?', 'What is a button?'), 1600, 'br-leer').then(() => kai.mood('idle'))
        frame()
      },
      () => (tap(), drop()),
    )
    document.body.append(sheet)
    root.classList.add('br-open')
    edges()
  }

  // ---------------------------------------------------------------- where to look
  /** Everything that matters now. Early on that is little, so it can be big. */
  function frame() {
    edges()
    const learned = spots.filter((s) => run.skills.has(s.id))
    const now = spots.filter((s) => ripe(byId.get(s.id)!))
    const soon = phone() ? [] : spots.filter((s) => near(byId.get(s.id)!))
    // A phone cannot show a grown tree and be readable, so it stays with what is close to the head.
    const all = [...learned, ...now, ...soon].filter((s) => !phone() || Math.hypot(s.x, s.y) < 3.3)
    map.fit(all.map((s) => s.id), phone() ? 150 : 200)
    // Something to buy must always be in the picture.
    const [next] = [...now].sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
    if (next && !all.includes(next)) map.reveal(next.id)
  }
  edges()
  frame()
  map.now()

  let gone: () => void
  const over = new Promise<void>((ok) => (gone = ok))
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !root.isConnected || document.querySelector('#gy')) return
    if (sheet) map.choose()
    else gone()
    drop()
  }
  addEventListener('keydown', key)
  $('.br-back', root).onclick = () => gone()
  $('.br-wipe', root).onclick = wipe
  for (const b of root.querySelectorAll<HTMLElement>('[data-z]')) b.onclick = () => (tap(), +b.dataset.z! ? map.zoom(+b.dataset.z!) : (edges(), map.fit()))
  scale.onclick = () => {
    if (!eco.weighs(run, S())) return (nope(), bump(scale, 'shake'))
    map.choose()
    root.inert = true
    void train().then(() => (root.inert = false))
  }
  const resize = () => edges()
  addEventListener('resize', resize)

  // The world goes on while somebody looks inside. In the other areas main.ts already takes care of that.
  let last = performance.now()
  let tick = 0
  const loop = (t: number) => {
    if (!root.isConnected) return
    requestAnimationFrame(loop)
    const dt = Math.min(0.1, Math.max(0, t - last) / 1000)
    last = t
    if (document.querySelector('#gy')) return
    if (game.front === 'bild') live(dt)
    if (t > tick) ((tick = t + 200), purse())
  }
  purse()
  requestAnimationFrame(loop)
  if (!once++ && !ever.seen.includes('brain')) {
    ever.seen.push('brain')
    void wait(500).then(() => void (root.isConnected && kai.say(tr('Das ist mein Kopf. Such dir etwas aus, das hüpft.', 'This is my head. Pick anything that hops.'), 2600, 'br-hallo')))
  }
  $('.br-back', root).focus({ preventScroll: true })

  await over
  drop()
  shut()
  removeEventListener('keydown', key)
  removeEventListener('resize', resize)
  map.stop()
  root.classList.add('off')
  document.body.classList.remove('br-on')
  main.inert = inert
  Object.assign(game, was)
  await wait(160)
  root.remove()
}
