// The cellar. Cards that work, power that keeps them awake, and Kevin.
import './keller.css'
import { boom, buy as till, crack, drum, music, nope, plop, pop, ready, sfx, speak, tap, thud } from './audio'
import * as eco from './eco'
import type { Work } from './eco'
import { offer, type Offer } from './goods'
import { areaNames, buyCard, buyPower, type Mount } from './hub'
import { $, boost, bump, decided, emit, fmt, game, has, html, icon, load, on, open, phone, rnd, rule, run, S, speed, touch, wait, worth } from './kit'
import { card, cards, good, pics, plan, plank, ratio, room, sheet, stand, type Box, type Plan, type Spot, type Stage } from './keller-view'
import { Live, Wire } from './keller-live'
import { below, fusebox } from './keller-toys'
import { tr } from './lang'
import { folk } from './mail'
import { known, next, price, shop } from './shop'
import { perform } from './shows'

/** Lives in run.store.keller. */
type State = { stage: Stage; mode: 1 | 10 | 0; heat: number; did: string[]; parcels: number; told: string[]; seen: number }
const s: State = Object.assign({ stage: 0, mode: 1, heat: 0.7, did: [], parcels: 0, told: [], seen: 2 }, run.store.keller as Partial<State> | undefined)
run.store.keller = s

const colors: Record<Work, string> = { bild: '#d9482f', web: '#3f7fd0', video: '#e0a21f', spiel: '#3f9c5f' }
const powers: Record<string, { name: string; hum: string }> = {
  dose: { name: tr('Steckdose', 'Wall socket'), hum: tr('Sie hat Augen. Bitte nicht hinsehen, während du sie benutzt.', 'It has eyes. Please look away while you use it.') },
  hamster: { name: tr('Hamster', 'Hamster'), hum: tr('Er läuft vor etwas weg. Wir wissen nicht, wovor.', 'He is running from something. We did not ask.') },
  nachbar: { name: tr('Kabel vom Nachbarn', 'Neighbour’s cable'), hum: tr('Er hat noch nichts gemerkt. Er wohnt aber auch im Dunkeln.', 'He has not noticed. Then again, he sits in the dark now.') },
  windrad: { name: tr('Windrad', 'Wind turbine'), hum: tr('Bei Sturm klatscht es.', 'In a storm it applauds.') },
  see: { name: tr('Baggersee', 'Quarry pond'), hum: tr('Die Karpfen sind jetzt warm. Horst weiß es noch nicht.', 'The carp are warm now. Horst has not been told.') },
  kohle: { name: tr('Kohle\u00adkraftwerk', 'Coal plant'), hum: tr('Es läuft. Also die Nase.', 'It runs. The nose, I mean.') },
  atom: { name: tr('Atom\u00adkraftwerk, gebraucht', 'Nuclear plant, used'), hum: tr('Von privat. Nichtraucher. Keine Rücknahme.', 'One careful owner. No returns.') },
  gletscher: { name: tr('Gletscher', 'Glacier'), hum: tr('Der Pinguin war im Preis drin.', 'The penguin was included.') },
  mond: { name: tr('Mond', 'The Moon'), hum: tr('Ebbe ist jetzt immer. Flut kostet extra.', 'It is always low tide now. High tide costs extra.') },
  sonne: { name: tr('Sonne', 'The Sun'), hum: tr('Wer noch Tageslicht braucht, meldet sich bitte bei Kevin.', 'If you still need daylight, please ask Kevin.') },
}
const stages = tr(['Keller', 'Halle 1', 'Halle 4, früher Dorf', 'Landkreis', 'Umlaufbahn'], ['Cellar', 'Hall 1', 'Hall 4, formerly a village', 'The county', 'Orbit'])
const newer: Record<Stage, [string, string]> = {
  0: ['', ''],
  1: ['kv-halle', tr('Die Wand ist weg. Ich dachte, das wäre eine tragende.', 'The wall is gone. I thought that one was holding things up.')],
  2: ['kv-dorf', tr('Das war mein Dorf. Meine Mutter winkt. Oder sie ruft um Hilfe.', 'That was my village. My mom is waving. Or calling for help.')],
  3: ['kv-land', tr('Bis zum Horizont. Dahinter auch. Ich war dort. Zu Fuß.', 'All the way to the horizon. And behind it. I walked there.')],
  4: ['kv-orbit', tr('Ich soll jetzt auch die im Weltraum abstauben.', 'Now I am supposed to dust the ones in space as well.')],
}
/** What Kevin says when somebody taps him. In order, then from the start. */
const chatter: Record<Stage, [string, string][]> = {
  0: [
    ['kv-drei', tr('Ich bin Kevin. Praktikant. Seit 3 Jahren.', 'I am Kevin. Intern. For 3 years now.')],
    ['', tr('Ich wohne hier. Es ist warm, und der WLAN-Empfang ist sehr gut.', 'I live here. It is warm, and the wifi is excellent.')],
    ['kv-mittag', tr('Mittagessen war 1 Gurke. Sie war gut.', 'Lunch was 1 pickle. It was good.')],
    ['', tr('Karte 7 schnarcht. Oder ich.', 'Card 7 snores. Or I do.')],
    ['', tr('Im Vertrag stand „viel Licht“. Es sind LEDs.', 'My contract said “plenty of light”. It is LEDs.')],
  ],
  1: [
    ['', tr('Halle 1 hat 0 Fenster und 41 Feuerlöscher. Alle sind leer. Aus Gründen.', 'Hall 1 has 0 windows and 41 fire extinguishers. All empty. For reasons.')],
    ['', tr('Ich habe mich gestern verlaufen. Es war schön.', 'I got lost yesterday. It was nice.')],
    ['', tr('Man darf hier keine Namen vergeben. Das da ist Sabine.', 'We are not allowed to give them names. That one is Sabine.')],
    ['kv-schlaf', tr('Ich schlafe 4 Stunden. Die Karten schlafen 0. Ich fühle mich faul.', 'I sleep 4 hours. The cards sleep 0. I feel lazy.')],
  ],
  2: [
    ['', tr('Die Kirche läutet noch. Sie rechnet dabei.', 'The church bell still rings. It is doing maths.')],
    ['', tr('In der Bäckerei stehen jetzt 640 Karten. Es riecht trotzdem nach Brot.', 'There are 640 cards in the bakery now. It still smells of bread.')],
    ['', tr('Der Bürgerbus hält noch. Es steigen Karten aus.', 'The village bus still stops here. Cards get off.')],
  ],
  3: [
    ['', tr('Es ist jetzt überall 30 Grad. Die Kühe haben Ventilatoren.', 'It is 30 degrees everywhere now. The cows have fans.')],
    ['', tr('Navi sagt: Sie befinden sich im Keller. Seit 90 Kilometern.', 'The satnav says: you are in the cellar. It has said so for 90 kilometres.')],
    ['', tr('Ernte war gut. Wir haben nichts angebaut.', 'Good harvest. We did not plant anything.')],
  ],
  4: [
    ['', tr('Im Weltraum hört dich niemand lüften.', 'In space, no one can hear you open a window.')],
    ['', tr('Von oben sieht man, wie schön die Erde ist. War. Da ist ein Kabel davor.', 'From up here you can see how beautiful Earth is. Was. There is a cable in front.')],
    ['', tr('Mein Praktikum ging bis Freitag. Hier oben gibt es keinen Freitag.', 'My internship was until Friday. There are no Fridays up here.')],
  ],
}
/** Plates on the wall. The first ones that are true hang there. */
const plates = (): string[] => [
  ...(boost.geduld ? [tr('Geduld wirkt: Kai rechnet doppelt. Nichts anfassen.', 'Patience pays: Kai is working double. Touch nothing.')] : []),
  ...(rule('schicht') ? [tr('Zweite Schicht: +50 % in allen Bereichen, in die du nicht siehst.', 'Second shift: +50% in every area you are not looking at.')] : []),
  ...(rule('zettel') ? [tr('Einkaufszettel: Karten, Strom, Milch. Kai kauft selbst. Milch fehlt.', 'Shopping list: cards, power, milk. Kai buys it all. Except milk.')] : []),
  ...(run.skills.has('nacht') ? [tr('Nachtstrom: +50 %. Auch mittags.', 'Night rate: +50%. Also at noon.')] : []),
  ...(run.skills.has('rabatt') ? [tr('Mengenrabatt: Karten −25 %, Kevin −25 %.', 'Bulk discount: cards −25%, Kevin −25%.')] : []),
  ...[
    [tr('Fluchtweg: später.', 'Emergency exit: later.'), tr('Rauchen ab 90 °C erlaubt.', 'Smoking permitted above 90 °C.'), tr('Tage ohne Kabelbrand: 0', 'Days without a cable fire: 0')],
    [tr('Halle 1. Halle 2 ist auch Halle 1.', 'Hall 1. Hall 2 is also Hall 1.'), tr('Bitte nicht rennen. Bitte auch nicht stehen bleiben.', 'No running. No standing still either.')],
    [tr('Ortsausgang. Entfällt.', 'You are leaving the village. Cancelled.'), tr('Einwohner: 2.114 1', 'Population: 2,114 1').replace(/(\S+) (\d)$/, '<s>$1</s> $2')],
    [tr('Wanderweg 4: 11 km Ventilatoren.', 'Hiking trail 4: 11 km of fans.'), tr('Kühe bitte nicht anschließen.', 'Please do not plug in the cows.')],
    [tr('Schwerkraft: nur mit Termin.', 'Gravity: by appointment only.'), tr('Erde: bitte Licht ausmachen. Danke, erledigt.', 'Earth: please turn off the lights. Thanks, done.')],
  ][s.stage],
]
/** What stands around once it has been bought. */
const props: [string, number][] = [['k-luft', 1.15], ['k-paste', 0.85], ['k-pool', 1.1], ['k-kredit', 0.9], ['k-stapel', 1.7], ['k-dorf', 1.15], ['k-denk', 1.05]]

const all = () => eco.cardsAll(run)
const shown = () => {
  const top = eco.power.reduce((a, p, i) => ((run.lv['p-' + p.id] ?? 0) > 0 ? i : a), 0)
  // Whoever has been introduced once stays.
  return (s.seen = Math.max(s.seen, eco.power.filter((p, i) => i <= top + 1 || run.likes >= p.cost / 4).length))
}
/** How many cards the switch means right now, and what they cost. */
function quote() {
  const c = eco.cardCost(run, S())
  const sum = (n: number) => (c * (1.17 ** n - 1)) / 0.17
  let n = s.mode || Math.max(1, Math.floor(Math.log(1 + (run.likes * 0.17) / c) / Math.log(1.17)))
  while (!s.mode && n > 1 && sum(n) > run.likes) n--
  return { n, cost: sum(n) }
}
const brings = (w: Work, more = 0) => eco.rate(more ? { ...run, cards: { ...run.cards, [w]: run.cards[w] + more }, lv: { ...run.lv, karte: all() + more } } : run, S(), w)
/** The cheapest way to wake up the cards that wait. */
function cure() {
  // Whoever has nothing at all yet starts with power as well.
  const missing = Math.max(1, all()) - eco.watts(run, S())
  if (missing <= 0) return
  const ways = eco.power.slice(0, shown()).map((p) => {
    const n = Math.ceil(missing / (p.gives * S().power))
    const c = eco.powerCost(run, S(), p.id)
    return { id: p.id, n, cost: (c * (p.grow ** n - 1)) / (p.grow - 1), one: c }
  })
  const best = ways.sort((a, b) => a.cost - b.cost)[0]
  // Whoever cannot pay for all of it can start with one.
  const single = ways.filter((x) => x.one <= run.likes).sort((a, b) => a.one - b.one)[0]
  return best.cost > run.likes && single ? { missing, id: single.id, n: 1, cost: single.one } : { missing, ...best }
}
/** '4,1 → 4,3M pro Sekunde': the unit only once if it is the same. */
const span = (a: number, b: number) => {
  const [x, y] = [fmt(a, true), fmt(b, true)]
  const unit = (t: string) => t.replace(/^[\d.,]+/, '')
  // Rounded to the same number: then the gain says more.
  if (x === y) return tr(`+${fmt(b - a, true)} pro Sekunde`, `+${fmt(b - a, true)} per second`)
  const t = `${unit(x) === unit(y) ? x.slice(0, x.length - unit(x).length) : x} → ${y}`
  return t.length > 14 ? tr(t + ' pro Sek.', t + ' per sec') : tr(t + ' pro Sekunde', t + ' per second')
}
/** A deliberate action is worth some seconds of the best area. */
const best = () => eco.works.filter(open).sort((a, b) => brings(b) - brings(a))[0]
const earn = (seconds: number, at: DOMRect) => game.earn(Math.max(10, Math.round(worth(best(), 2, seconds))), at)
const once = (id: string) => !s.did.includes(id) && !!s.did.push(id)

export const mount: Mount = (root) => {
  const list = () => eco.works.map((w) => ({ work: w, open: open(w) }))
  root.innerHTML = `<div class="kl-view"><div class="kl-world"><canvas class="kl-live"></canvas><canvas class="kl-room"></canvas><canvas class="kl-cards"></canvas></div></div><i class="kl-hot"></i><i class="kl-dark">${[[8, 24], [22, 68], [84, 30], [71, 80], [40, 90], [90, 62], [12, 47]].map(([x, y], i) => `<img alt="" src="/cut/eye.webp" style="left:${x}%;top:${y}%;--d:-${i * 0.7}s"><img alt="" src="/cut/eye.webp" style="left:calc(${x}% + 36px);top:${y}%;--d:-${i * 0.7}s">`).join('')}</i>`
  const view = $('.kl-view', root)
  const world = $('.kl-world', root)
  const back = $<HTMLCanvasElement>('.kl-room', root)
  const front = $<HTMLCanvasElement>('.kl-cards', root)
  const live = new Live($<HTMLCanvasElement>('.kl-live', root))
  const dark = $('.kl-dark', root)
  const hotEl = $('.kl-hot', root)
  let p: Plan
  let dpr = 1
  let here = false
  let stale = true
  let dirty = true
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const add = <T extends HTMLElement = HTMLElement>(t: string) => {
    const e = html<T>(t)
    world.append(e)
    return e
  }
  const put = (e: HTMLElement, b: Box) => {
    e.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`
  }
  const set = (e: Element, t: string) => e.innerHTML !== t && (e.innerHTML = t)

  // ---------------------------------------------------------------- Kevin
  const kevin = add(`<div class="kl-kevin"><p aria-live="polite"></p><button aria-label="${tr('Kevin, Praktikant. Antippen, und er sagt etwas.', 'Kevin, intern. Tap him and he says something.')}"><i></i><img alt="" src="${folk.kevin.face}"><b>Kevin</b><small>${tr('Praktikant', 'Intern')}</small></button></div>`)
  let quiet = 0
  /** Kevin says something, unless he has just said something more important. */
  function kev(text: string, voice = '', hold = 7000) {
    if (performance.now() < quiet && !voice) return
    quiet = performance.now() + hold / speed
    const e = $('p', kevin)
    e.textContent = text
    bump(e, 'say')
    if (voice && here) void speak(voice)
  }
  const first = (id: string, text: string, voice = '') => void (!s.told.includes(id) && s.told.push(id) && kev(text, voice, 9000))
  let line = 0
  $('button', kevin).onclick = () => {
    tap()
    quiet = 0
    bump($('button', kevin), 'swing')
    if (decided('kevin') === 'schlafen' && line % 3 === 2) return (line++, kev(tr('Du hast gesagt, ich darf schlafen. Ich wollte nur sagen: Es klappt.', 'You said I could sleep. I just wanted to say: it is working.')))
    const l = chatter[s.stage]
    const [v, t] = l[line++ % l.length]
    kev(t, v)
    if (once('kevin')) earn(20, kevin.getBoundingClientRect())
  }

  // ---------------------------------------------------------------- the four racks
  type Rail = { sign: HTMLElement; rail: HTMLElement; work: Work }
  const rails: Rail[] = eco.works.map((w) => {
    const sign = add(`<div class="kl-sign" style="--c:${colors[w]}"><img alt="" src="/cut/door-${w}.webp"><b>${areaNames[w]}</b><strong></strong></div>`)
    const rail = add(`<div class="kl-rail"><p><b></b><span><button class="less" aria-label="${tr('Eine Karte weg von hier', 'Take one card away')}: ${areaNames[w]}">−</button><button class="more" aria-label="${tr('Eine Karte hierher holen', 'Bring one card here')}: ${areaNames[w]}">+</button><button class="every">${tr('alle<span> her</span>', 'all<span> here</span>')}</button></span></p><div class="goal"><i></i><em></em></div><button class="kl-buy"><b></b><strong></strong><small></small></button></div>`)
    hold($('.kl-buy', rail), () => buy(w))
    hold($('.less', rail), (n) => move(w, undefined, n))
    hold($('.more', rail), (n) => move(undefined, w, n))
    $('.every', rail).onclick = () => (tap(), move(undefined, w, 1e9))
    return { sign, rail, work: w }
  })
  const rack = (w: Work) => p.bays.find((b) => b.work === w)!.rack
  /** Presses again and again while the button is held, faster and faster. */
  function hold(b: HTMLElement, act: (n: number) => boolean) {
    let timer = 0
    let used = false
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return
      used = false
      let n = 0
      const again = () => {
        used = true
        n++
        if (act(n < 12 ? 1 : n < 30 ? 2 : 5)) timer = window.setTimeout(again, Math.max(45, 170 - n * 12))
      }
      timer = window.setTimeout(again, 380)
    })
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(t, () => clearTimeout(timer))
    b.addEventListener('click', () => {
      if (!used) act(1)
      used = false
    })
  }
  function buy(w: Work) {
    const { n, cost } = quote()
    const e = $('.kl-buy', rails.find((r) => r.work === w)!.rail)
    if (run.likes < cost) return (nope(), bump(e, 'no'), false)
    const was = Math.floor(run.cards[w] / 25)
    let done = 0
    while (done < n && buyCard(w)) done++
    if (!done) return false
    till()
    bump(e, 'got')
    live.fly({ x: p.pipe.x, y: Math.min(p.deck - 60, p.pipe.y + p.pipe.h), w: 30, h: 30 }, rack(w), done)
    dirty = true
    const now = Math.floor(run.cards[w] / 25)
    if (now > was) leap(w, now)
    first('karte', tr('Die ist noch warm. Ich auch.', 'That one is still warm. So am I.'), 'kv-karte')
    if (all() >= 100) first('100', tr('100 Karten. Ich habe einen Kuchen gemacht. In Karte 12.', '100 cards. I baked a cake. Inside card 12.'), 'kv-hundert')
    grow()
    return true
  }
  /** Every 25th card makes all the others in this rack better. */
  function leap(w: Work, times: number) {
    const e = rails.find((r) => r.work === w)!
    const f = html(`<b class="kl-leap">×1,5<small>${tr(`Alle ${times * 25} zusammen`, `All ${times * 25} together`)}</small></b>`.replace('1,5', tr('1,5', '1.5')))
    world.append(f)
    const r = rack(w)
    f.style.left = r.x + r.w / 2 + 'px'
    f.style.top = r.y + r.h / 2 + 'px'
    setTimeout(() => f.remove(), 1900)
    bump(e.sign, 'jump')
    ready()
    boom()
    for (let i = 0; i < 26; i++) live.add('spark', r.x + r.w / 2, r.y + r.h / 2)
  }
  /** Cards go from one rack to another. Without a partner it is the fullest other one. */
  function move(from: Work | undefined, to: Work | undefined, n: number) {
    const full = (not?: Work) => eco.works.filter((w) => open(w) && w !== not).sort((a, b) => run.cards[b] - run.cards[a])
    if (from && !to) to = full(from)[0]
    if (!to) return false
    const givers = from ? [from] : full(to)
    let left = Math.min(n * (n < 1e6 && s.mode ? s.mode : 1), 1e6)
    let moved = 0
    for (const g of givers) {
      const k = Math.min(left, run.cards[g])
      if (!k) continue
      run.cards[g] -= k
      run.cards[to] += k
      left -= k
      moved += k
      live.fly(rack(g), rack(to), k)
      if (n < 1e6) break
    }
    if (!moved) return (nope(), false)
    if (n < 1e6) tap()
    else thud()
    dirty = true
    first('move', tr('Sie laufen selbst. Bitte nicht ansprechen, sie zählen Schritte.', 'They walk by themselves. Do not talk to them, they are counting steps.'))
    return true
  }
  // One can also pick cards up and carry them.
  let grab: { from: Work; e: HTMLElement; id: number } | undefined
  world.addEventListener('pointerdown', (e) => {
    if (!p || (e.target !== front && e.target !== live.c && e.target !== world)) return
    const at = spot(e)
    const b = p.bays.find((x) => x.open && at.x > x.rack.x && at.x < x.rack.x + x.rack.w && at.y > x.rack.y && at.y < x.rack.y + x.rack.h)
    if (!b || !run.cards[b.work] || list().filter((x) => x.open).length < 2 || p.small) return
    const n = Math.min(run.cards[b.work], s.mode || run.cards[b.work])
    grab = { from: b.work, id: e.pointerId, e: add(`<div class="kl-grab"><img alt="" src="/cut/karte.webp"><b>${n}</b></div>`) }
    carry(e)
    pop()
  })
  const spot = (e: PointerEvent) => {
    const r = world.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const carry = (e: PointerEvent) => {
    const at = spot(e)
    live.pointer = at
    if (!grab || e.pointerId !== grab.id) return
    grab.e.style.transform = `translate(${at.x}px,${at.y}px)`
    for (const r of rails) r.sign.classList.toggle('drop', r.work !== grab.from && open(r.work) && Math.abs(at.x - rack(r.work).x - rack(r.work).w / 2) < rack(r.work).w / 2)
  }
  root.addEventListener('pointermove', carry)
  const drop = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const to = rails.find((r) => r.sign.classList.contains('drop'))?.work
    grab.e.remove()
    for (const r of rails) r.sign.classList.remove('drop')
    const g = grab
    grab = undefined
    if (!to || e.type === 'pointercancel') return
    const n = Math.min(run.cards[g.from], s.mode || run.cards[g.from])
    run.cards[g.from] -= n
    run.cards[to] += n
    thud()
    dirty = true
  }
  root.addEventListener('pointerup', drop)
  root.addEventListener('pointercancel', drop)

  const modes = add(`<div class="kl-mode" role="group" aria-label="${tr('Wie viele Karten auf einmal', 'How many cards at once')}"><span>${tr('Karten', 'Cards')}</span><button data-n="1">×1</button><button data-n="10">×10</button><button data-n="0">Max</button></div>`)
  for (const b of modes.querySelectorAll('button')) b.onclick = () => (tap(), (s.mode = Number(b.dataset.n) as State['mode']), tick())

  // ---------------------------------------------------------------- power
  const fuse = add(`<div class="kl-fuse"><small></small><b></b><p></p><button class="fix"></button><button class="lid">${tr('Sicherungen', 'Fuses')}</button></div>`)
  $('.lid', fuse).onclick = () => {
    if (game.paused || game.busy) return nope()
    fusebox(root, {
      once, kev,
      pay: (sec, e) => earn(sec, e.getBoundingClientRect()),
      lights: (off) => root.classList.toggle('lights-off', off),
      off: async () => {
        root.classList.add('blackout')
        sfx('keller-aus')
        thud()
        await wait(2100)
        for (let i = 0; i < 4; i++) (drum(i), await wait(150))
        root.classList.remove('blackout')
        boom()
        for (let i = 0; i < 40; i++) live.add('spark', p.fuse.x + p.fuse.w / 2, p.fuse.y + 20)
      },
    })
  }
  const short = html(`<button class="kl-short" hidden></button>`)
  root.append(short)
  $('.fix', fuse).onclick = short.onclick = () => {
    const c = cure()
    if (!c || run.likes < c.cost) return (nope(), bump(fuse, 'no'), bump(short, 'no'))
    for (let i = 0; i < c.n; i++) plug(c.id)
  }
  const src = new Map<string, HTMLButtonElement>(eco.power.map((q, i) => {
    const e = add<HTMLButtonElement>(`<button class="kl-p p-${q.id}"><span class="pic">${(q.id === 'windrad' ? ['pole', 'arms'] : ['']).map((c) => `<img class="${c}" alt="" src="/cut/p-${q.id}.webp" draggable="false">`).join('')}</span><u></u><span class="tag"><b>${powers[q.id].name}</b><small></small><strong><s></s>${icon.heart}</strong></span></button>`)
    const img = $<HTMLImageElement>('img', e)
    img.onerror = () => e.classList.add('none')
    e.style.setProperty('--d', `-${i * 0.37}s`)
    hold(e, () => plug(q.id))
    return [q.id, e] as const
  }))
  function plug(id: string): boolean {
    const e = src.get(id)!
    const was = shown()
    if (!buyPower(id)) return (nope(), bump(e, 'no'), false)
    const n = run.lv['p-' + id]
    dirty = true
    bump(e, 'got')
    crack(n)
    const b = p.sources[eco.power.findIndex((x) => x.id === id)]
    for (let i = 0; i < 12; i++) live.add('spark', b.x + b.w / 2, b.y + b.h * 0.4)
    live.add('dust', b.x + b.w / 2, b.y + b.h * 0.5, 8, b.w)
    if (n === 1) {
      thud()
      bump(world, 'shake')
      sfx('keller-' + id)
      s.told = s.told.filter((x) => x !== 'p-' + id)
      first('p-' + id, powers[id].hum, ['hamster', 'atom', 'mond', 'sonne'].includes(id) ? 'kv-' + id : '')
      lay()
    } else tap()
    if (shown() !== was) lay()
    grow()
    return true
  }

  // ---------------------------------------------------------------- too warm
  const cool = add(`<div class="kl-cool"><b></b><p></p><span><button class="air">${tr('Fenster auf', 'Open window')}</button><button class="sea">${tr('See rein', 'Add lake')}</button></span></div>`)
  const pane = add<HTMLButtonElement>(`<button class="kl-pane" aria-label="${tr('Kellerfenster. Nach oben ziehen, um zu lüften.', 'Cellar window. Pull it up to let air in.')}"></button>`)
  let pull = 0
  let pulling: { y: number } | undefined
  let fresh = 0
  let sea = false
  const warm = () => s.heat > 0.5 && !fresh
  const chill = (seconds: number, r: DOMRect) => {
    fresh = performance.now() + (seconds * 1000) / speed
    s.heat = 0
    boost.kuehl = 1.5
    touch()
    emit('grade', 'kuehl')
    setTimeout(() => {
      delete boost.kuehl
      touch()
      emit('grade', 'kuehl')
      fresh = 0
      sea = false
    }, (seconds * 1000) / speed)
    earn(15, r)
  }
  const air = () => {
    pulling = undefined
    if (!warm()) return void kev(fresh ? tr('Ist schon auf. Meine Gurke ist jetzt gefroren.', 'It is open already. My pickle has frozen.') : tr('Lohnt sich noch nicht. Unter 50 Grad gilt das hier als Winter.', 'Not worth it yet. Below 50 degrees we call this winter.'))
    pull = 1
    sfx('keller-fenster')
    boom()
    chill(30, pane.getBoundingClientRect())
    first('luft', tr('Luft. Von draußen. Ich hatte vergessen, wie die schmeckt.', 'Air. From outside. I had forgotten what it tastes like.'), 'kv-hitze')
  }
  pane.onpointerdown = (e) => {
    if (!warm()) return
    pulling = { y: e.clientY }
    pane.setPointerCapture(e.pointerId)
    tap()
  }
  pane.onpointermove = (e) => {
    if (!pulling) return
    pull = Math.max(pull, Math.min(1, (pulling.y - e.clientY) / 56))
    if (pull >= 1) air()
  }
  pane.onpointerup = pane.onpointercancel = () => (pulling = undefined)
  pane.onclick = () => fresh || warm() || air()
  pane.onkeydown = (e) => void ((e.key === 'Enter' || e.key === ' ') && air())
  $('.air', cool).onclick = air
  $('.sea', cool).onclick = () => {
    if (!warm()) return nope()
    sea = true
    sfx('keller-wasser')
    boom()
    chill(40, cool.getBoundingClientRect())
    kev(tr('Das ist der See. Er war mal woanders.', 'That is the lake. It used to be somewhere else.'))
  }

  /** Now and then one card glows. Whoever blows on it long enough gets something for it. */
  const glow = add<HTMLButtonElement>(`<button class="kl-glow" aria-label="${tr('Diese Karte glüht. Gedrückt halten und pusten.', 'This card is glowing. Press and hold to blow on it.')}"><span>${tr('Halten: pusten', 'Hold: blow')}</span></button>`)
  let blowing = false
  let nextHot = 9
  glow.onpointerdown = () => ((blowing = true), sfx('keller-pusten'))
  glow.onkeydown = () => (blowing = true)
  for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'keyup']) glow.addEventListener(t, () => (blowing = false))

  // ---------------------------------------------------------------- things to find
  const jars = add<HTMLButtonElement>(`<button class="kl-toy" aria-label="${tr('3 Einweckgläser mit Fingern', '3 jars of pickled fingers')}"></button>`)
  jars.onclick = (e) => {
    const r = jars.getBoundingClientRect()
    const i = Math.min(2, Math.max(0, Math.floor(((e.clientX || r.left + r.width / 2) - r.left) / (r.width / 3))))
    live.jar[i] = 1
    for (let k = 0; k < 3; k++) setTimeout(() => crack(k), k * 110)
    kev(tr(['Zeigefinger, Jahrgang 2023. Trocken im Abgang.', 'Der klopft zurück. Das ist normal. Sagt das Etikett.', 'Den bitte nicht füttern. Er hat selbst Hände.'], ['Index finger, 2023. Dry finish.', 'It knocks back. That is normal. The label says so.', 'Please do not feed that one. It has its own hands.'])[i], i === 1 ? 'kv-finger' : '')
    if (once('glas' + i)) earn(25, r)
  }
  const hatch = add<HTMLButtonElement>(`<button class="kl-toy" aria-label="${tr('Eine Klappe im Boden. Darunter ist noch etwas.', 'A hatch in the floor. There is something below.')}"></button>`)
  hatch.onclick = async () => {
    if (game.paused || game.busy) return nope()
    tap()
    game.busy = true
    root.classList.add('telling')
    await below(root, snap(), { x: hatch.offsetLeft + hatch.offsetWidth / 2, y: hatch.offsetTop + hatch.offsetHeight * 0.7 - view.scrollTop, w: hatch.offsetWidth * 0.66 }, !s.did.includes('unten'))
    root.classList.remove('telling')
    game.busy = false
    if (once('unten')) {
      run.lv.karte = all() + 1
      run.cards[best()]++
      dirty = true
      earn(60, hatch.getBoundingClientRect())
      kev(tr('Da unten ist noch ein Keller? Dann war das gestern gar kein Spiegel.', 'There is another cellar down there? So that was not a mirror yesterday.'), 'kv-tuer')
    }
  }
  const parcel = add<HTMLButtonElement>(`<button class="kl-parcel" aria-label="${tr('Ein Paket aus dem Heizungsrohr. Öffnen.', 'A parcel from the heating pipe. Open it.')}"><i></i></button>`)
  let nextParcel = 26
  parcel.onclick = () => {
    if (!parcel.classList.contains('on')) return
    parcel.classList.remove('on')
    nextParcel = 80 + rnd(60)
    const r = parcel.getBoundingClientRect()
    crack(1)
    pop()
    live.add('dust', parcel.offsetLeft + 26, parcel.offsetTop + 20, 9, 30)
    const what = s.parcels++
    if (what === 0) {
      run.lv.karte = all() + 1
      run.cards[best()]++
      dirty = true
      live.fly({ x: parcel.offsetLeft, y: parcel.offsetTop, w: 40, h: 40 }, rack(best()), 1)
      return kev(tr('1 Karte, geschenkt. Absender: „Heizung“.', '1 card, for free. Sender: “the heating”.'))
    }
    earn(35, r)
    kev(tr(['Likes, lose, 2 Kilo. Kein Absender.', '1 linker Schuh. Und Likes.', 'Das ist von mir an mich. Ich hatte Geburtstag. Nimm ruhig.', 'Luftpolsterfolie mit Likes drin. Oder umgekehrt.', 'Eine Mahnung. Dahinter klebten Likes.'], ['Loose likes, 2 kilos. No sender.', '1 left shoe. And some likes.', 'That is from me to me. It was my birthday. Go ahead, take it.', 'Bubble wrap with likes inside. Or the other way round.', 'An overdue notice. Some likes were stuck to the back.'])[what % 5])
  }
  const train = add<HTMLButtonElement>(`<button class="kl-toy" aria-label="${tr('Eine Modelleisenbahn mit Likes', 'A model railway full of likes')}"></button>`)
  let nextTrain = 14
  train.onclick = () => {
    if (!live.train?.loaded) return
    live.train.loaded = false
    live.train.hurry = true
    sfx('keller-zug')
    plop(3)
    for (let i = 0; i < 12; i++) live.add('heart', live.train.x - 60 - i * 10, p.deck - 26, 1, 20)
    earn(22, train.getBoundingClientRect())
    if (once('zug')) kev(tr('Die fährt von allein. Ich habe nie Schienen gekauft.', 'It runs by itself. I never bought any tracks.'))
  }
  const rat = add<HTMLButtonElement>(`<button class="kl-toy" aria-label="${tr('Eine Ratte mit Helm', 'A rat wearing a helmet')}"></button>`)
  let nextRat = 34
  let rats = 0
  rat.onclick = () => {
    if (!live.rat || live.rat.scared) return
    live.rat.scared = true
    live.rat.helmet = false
    sfx('keller-ratte')
    pop()
    earn(30, rat.getBoundingClientRect())
    kev(tr(['Das ist Udo. Er macht hier die Kabel. Er ist fest angestellt.', 'Udo hat seinen Helm verloren. Das gibt Papierkram.', 'Bitte nicht erschrecken. Er hat mehr Urlaubstage als ich.'], ['That is Keith. He does the cables. He has a permanent contract.', 'Keith lost his helmet. That means paperwork.', 'Please do not scare him. He gets more holiday than I do.'])[rats++ % 3], once('ratte') ? 'kv-ratte' : '')
  }
  const plate = add<HTMLButtonElement>('<button class="kl-plate"></button>')
  let plateAt = 0
  plate.onclick = () => (tap(), plateAt++, bump(plate, 'swing'), tick())

  // ---------------------------------------------------------------- what is for sale
  const stall = add(`<div class="kl-shop"><h2>${tr('Kevin braucht das', 'Kevin needs this')}</h2></div>`)
  const market = shop('keller', stall, sold)
  async function sold(o: Offer, c: HTMLElement) {
    const news = !known(o)
    await perform(o, c)
    if (news && o.id === 'k-pool') await lido()
    if (o.id !== 'k-pool' && o.id !== 'k-dorf') kev({ 'k-luft': tr('Er hechelt. Das ist der Ton, wenn er läuft.', 'It pants. That is what it sounds like when it works.'), 'k-paste': tr('Ich habe nur probiert. Meine Zunge leitet jetzt.', 'I only had a taste. My tongue conducts now.'), 'k-kredit': tr('Das Schwein hat unterschrieben.', 'The pig signed for it.'), 'k-stapel': tr('Bitte leise auftreten. Wirklich.', 'Please walk softly. I mean it.'), 'k-denk': tr('Eine hat mich gefragt, was ich hier eigentlich mache.', 'One of them asked me what exactly it is I do here.') }[o.id] ?? '')
    stale = true
    grow()
  }
  /** The lido opens: the lake runs in, everybody swims, somebody pulls the plug. */
  async function lido() {
    game.paused = game.busy = true
    root.classList.add('telling')
    view.scrollTop = 0
    sfx('keller-wasser')
    for (const t0 = performance.now(); live.flood < 0.86; ) {
      live.flood = Math.min(0.86, ((performance.now() - t0) * speed) / 1500)
      await wait(16)
    }
    const words = html(`<div class="kl-words"><p></p></div>`)
    root.append(words)
    for (const t of tr(['Das Freibad ist eröffnet.', 'Bahn 3 kocht. Bahn 4 ist für Eier.', 'Vom Beckenrand springen ist Pflicht.'], ['The lido is now open.', 'Lane 3 is boiling. Lane 4 is for eggs.', 'Diving from the side is mandatory.'])) {
      $('p', words).textContent = t
      bump($('p', words), 'in')
      plop(rnd(5))
      await wait(1900)
    }
    words.remove()
    for (const t0 = performance.now(); live.flood > 0; ) {
      live.flood = Math.max(0, 0.86 - ((performance.now() - t0) * speed) / 1100)
      await wait(16)
    }
    kev(tr('Mein Schlafsack ist nass. Er ist jetzt auch wassergekühlt.', 'My sleeping bag is wet. It is water-cooled now, too.'), 'kv-pool')
    root.classList.remove('telling')
    game.paused = game.busy = false
  }

  // ---------------------------------------------------------------- bigger
  const size = (): Stage => {
    const n = all()
    const to = n >= 320 || run.lv['p-mond'] || run.lv['p-sonne'] ? 4 : has('k-denk') || n >= 210 ? 3 : has('k-dorf') || n >= 130 ? 2 : has('k-pool') || n >= 44 ? 1 : 0
    return Math.max(to, s.stage) as Stage
  }
  let growing = false
  /** The wall falls and the eye moves back: what was everything a moment ago is now something small in the middle. */
  async function grow() {
    if (growing || size() === s.stage || !here) return
    growing = true
    while (game.paused || game.busy) await wait(200)
    const old = snap()
    old.className = 'kl-old'
    s.stage = size()
    game.busy = true
    root.classList.add('telling')
    view.scrollTop = 0
    lay()
    if (!calm.matches) {
      root.append(old)
      world.classList.add('arrive')
      bump(root, 'quake')
      sfx('crash')
      boom()
      await wait(2600)
      old.remove()
      world.classList.remove('arrive')
    }
    const sign = html(`<div class="kl-words"><p class="in"></p></div>`)
    root.append(sign)
    if (s.stage === 2) {
      sfx('keller-glocke')
      for (let n = 2114; n; n = n > 1 ? Math.max(1, Math.floor(n * 0.86) - 1) : 0) {
        $('p', sign).textContent = `${tr('Einwohner', 'Population')}: ${fmt(n)}`
        if (n < 300) pop()
        await wait(n > 1 ? 70 : 1300)
      }
      bump($('p', sign), 'in')
    }
    $('p', sign).textContent = stages[s.stage]
    thud()
    await wait(1700)
    sign.remove()
    root.classList.remove('telling')
    game.busy = false
    const [v, t] = newer[s.stage]
    quiet = 0
    kev(t, v, 9000)
    growing = false
    void grow()
  }
  /** One picture of what is on the screen, without the labels. */
  function snap() {
    const [c, g] = sheet(root.clientWidth, view.clientHeight)
    for (const l of [back, front]) g.drawImage(l, 0, view.scrollTop * dpr, c.width * dpr, c.height * dpr, 0, 0, c.width, c.height)
    for (const [id, e] of src) if (run.lv['p-' + id]) {
      const i = $<HTMLImageElement>('img', e)
      if (id === 'windrad') $('.arms', e).getAnimations().forEach((a) => a.cancel())
      const r = i.getBoundingClientRect()
      const o = root.getBoundingClientRect()
      if (good(i)) g.drawImage(i, r.left - o.left, r.top - o.top, r.width, r.height)
    }
    g.drawImage(live.c, 0, 0, c.width, c.height)
    return c
  }

  // ---------------------------------------------------------------- everything finds its place
  let toys: { jars: Box; hatch: Box; sign?: Box; things: [string, number, number][] }
  function lay() {
    stale = false
    const w = view.clientWidth
    const h = view.clientHeight
    if (!w || !h) return
    const deals = Math.min(phone() ? (innerHeight < 820 ? 1 : 2) : 3, Math.max(1, next('keller').length))
    p = plan(w, h, list(), shown(), next('keller').length ? deals : 0)
    world.style.height = p.h + 'px'
    root.classList.toggle('small', p.small)
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (p.w * p.h)))
    for (const c of [front]) ((c.width = p.w * dpr), (c.height = p.h * dpr))
    live.c.width = w * dpr
    live.c.height = h * dpr
    live.c.style.height = h + 'px'
    live.c.style.marginBottom = -h + 'px'
    for (const c of [back, front]) c.style.cssText = `width:${p.w}px;height:${p.h}px`

    for (const r of rails) {
      const b = p.bays.find((x) => x.work === r.work)
      r.sign.hidden = r.rail.hidden = !b
      if (!b) continue
      put(r.sign, b.sign)
      put(r.rail, b.rail)
      r.sign.style.setProperty('--c', colors[r.work])
      r.sign.classList.toggle('shut', !b.open)
      r.rail.classList.toggle('shut', !b.open)
    }
    put(modes, p.mode)
    put(fuse, p.fuse)
    put(cool, p.cool)
    put(pane, p.window)
    put(kevin, p.kevin)
    put(stall, p.shop)
    stall.hidden = !next('keller').length
    const many = shown()
    eco.power.forEach((q, i) => {
      const e = src.get(q.id)!
      put(e, p.sources[i])
      e.style.setProperty('--d', `-${i * 0.37}s`)
      e.hidden = i >= many && p.small
      e.classList.toggle('later', i >= many)
    })
    // The board in the middle holds whatever fits: jars, souvenirs, a plate, and the hatch at the end.
    const l = p.ledge
    let x = p.small ? l.x : p.mode.x + p.mode.w + 18
    const end = l.x + l.w
    const hw = l.h * (p.small ? 1.1 : 1.25)
    toys = { jars: { x, y: p.deck - l.h * 0.92, w: l.h * 1.5, h: l.h * 0.92 }, hatch: { x: end - hw, y: p.deck - hw, w: hw, h: hw }, things: [] }
    x += l.h * 1.5 + 14
    for (const [id, k] of [...props].reverse()) {
      if (!has(id)) continue
      const i = load(`/cut/up-${id}.webp`)
      if (!good(i)) continue
      const th = l.h * k * 1.04
      const tw = (th * i.naturalWidth) / i.naturalHeight
      if (x + tw > end - hw - 8) continue
      toys.things.push([id, x + tw / 2, th])
      x += tw + 12
    }
    const gap = end - hw - 14 - x
    if (gap > 128) toys.sign = { x: x + 4, y: p.deck - Math.min(l.h, 62) - 4, w: Math.min(gap, 210), h: Math.min(l.h, 62) - 4 }
    put(jars, toys.jars)
    put(hatch, toys.hatch)
    live.jars = toys.jars
    plate.hidden = !toys.sign
    if (toys.sign) put(plate, toys.sign)

    wires()
    room(back, p, s.stage, dpr, pipe, things)
    dirty = true
    tick()
  }
  let fixed: Wire[] = []
  function wires() {
    const f = p.fuse
    const open_ = p.bays.filter((b) => b.open)
    live.power = []
    fixed = []
    for (const b of open_) {
      const x = p.small ? 5 : b.rack.x - 8
      const y = p.deck + (p.small ? 0 : 7)
      live.power.push(new Wire(p.small ? [[f.x + 30, f.y], [f.x + 30, f.y - 12], [x, f.y - 12], [x, b.rack.y + b.rack.h - 20], [x + 14, b.rack.y + b.rack.h - 20]] : [[f.x + f.w * 0.5, f.y + 4], [f.x + f.w * 0.5, y], [x, y], [x, b.rack.y + b.rack.h - 12], [x + 14, b.rack.y + b.rack.h - 12]], '#1d181c'))
    }
    eco.power.forEach((q, i) => {
      if (!run.lv['p-' + q.id]) return
      const b = p.sources[i]
      const y = p.small ? b.y - 4 : p.deck + 24
      const x = b.x + b.w * 0.8
      const w = new Wire(p.small ? [[x, b.y + 30], [x, y], [p.w / 2, y], [p.w / 2, f.y + f.h]] : [[x, b.y + 34], [x, y], [f.x + f.w, y], [f.x + f.w - 8, f.y + 26]], '#2a2024')
      live.power.push(w)
    })
    live.out = open_.map((b) => {
      const x = b.sign.x + b.sign.w * 0.78
      return { wire: new Wire([[x, b.rack.y + (s.stage ? b.rack.h * 0.46 : 6)], [x, b.sign.y + b.sign.h / 2]], colors[b.work]), flow: 0 }
    })
    fixed = [...live.power, ...live.out.map((o) => o.wire), ...open_.map((b) => new Wire([[b.sign.x + b.sign.w * 0.78, b.sign.y + 4], [b.sign.x + b.sign.w * 0.78, p.small ? b.sign.y - 14 : 4]], colors[b.work]))]
  }
  /** The heating pipe. It delivers. */
  function pipe(g: CanvasRenderingContext2D) {
    const q = p.pipe
    const l = g.createLinearGradient(q.x, 0, q.x + q.w, 0)
    for (const [k, c] of [[0, '#5b5550'], [0.25, '#e9e2d4'], [0.55, '#a89f92'], [1, '#3b3431']] as const) l.addColorStop(k, c)
    g.save()
    g.shadowColor = '#000b'
    g.shadowBlur = 16
    g.shadowOffsetX = 6
    g.fillStyle = l
    const foot = p.small ? q.y + 44 : p.deck - 78
    g.fillRect(q.x, q.y, q.w, foot - q.y)
    g.restore()
    g.fillStyle = l
    for (const y of p.small ? [q.y + 14, foot - 8] : [30, foot * 0.36, foot * 0.7, foot - 12]) g.fillRect(q.x - 5, y, q.w + 10, 11)
    g.fillStyle = '#0c0808'
    g.beginPath()
    g.ellipse(q.x + q.w / 2, foot, q.w / 2, 6, 0, 0, 7)
    g.fill()
  }
  function things(g: CanvasRenderingContext2D) {
    for (const [id, x, h] of toys.things) stand(g, 'up-' + id, x, p.deck, h)
    stand(g, 'up-keller', toys.hatch.x + toys.hatch.w / 2, p.deck + 2, toys.hatch.h)
    const k = p.kevin
    honours(g, { x: p.shop.x, y: p.shop.y + 46 + next('keller').slice(0, 3).length * 150, w: p.shop.w, h: 0 }, k.y - 14)
    // Kevin has a room. It is exactly as long as he is.
    const nw = 96
    const nx = k.x + k.w - nw - 6
    const pic = load('/scene/story-kevin-server.webp')
    g.fillStyle = '#0a0706'
    g.fillRect(nx, k.y + 6, nw, k.h - 6)
    if (good(pic)) g.drawImage(pic, 60, 120, 780, 1130, nx + 6, k.y + 12, nw - 12, k.h - 12)
    for (const w of fixed) w.draw(g, w.color === '#1d181c' ? 6 : 5)
  }
  /** Where there is wall left between the shop and Kevin, the best of the month hang. */
  function honours(g: CanvasRenderingContext2D, b: Box, foot: number) {
    const w = 104
    const h = 140
    if (p.small || foot - b.y < h + 10) return
    const best_ = [
      ['/cut/karte.webp', tr('Mai', 'May'), tr('Karte 7', 'Card 7')],
      [run.lv['p-hamster'] ? '/cut/p-hamster.webp' : '/cut/karte.webp', tr('Juni', 'June'), run.lv['p-hamster'] ? tr('Hamster', 'Hamster') : tr('Karte 7', 'Card 7')],
      ['/scene/story-kevin-mittag.webp', tr('Juli', 'July'), tr('Gurke', 'Pickle')],
    ]
    const y = b.y + (foot - b.y - h) / 2
    for (const [n, [src_, month, name]] of best_.entries()) {
      const x = b.x + 6 + n * (b.w - w - 12) / 2
      g.save()
      g.translate(x + w / 2, y + h / 2)
      g.rotate([-0.02, 0.012, 0.035][n])
      plank(g, { x: -w / 2, y: -h / 2, w, h }, { shadow: 16 })
      g.fillStyle = '#f3ead6'
      g.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16)
      const i = load(src_)
      if (good(i)) {
        const [bw, bh] = [w - 26, 68]
        const cover = src_.includes('scene')
        const k = cover ? Math.max(bw / i.naturalWidth, bh / i.naturalHeight) : Math.min(bw / i.naturalWidth, bh / i.naturalHeight)
        g.save()
        g.beginPath()
        g.rect(-bw / 2, -h / 2 + 14, bw, bh)
        g.clip()
        g.fillStyle = '#cfd8da'
        g.fill()
        g.drawImage(i, (-i.naturalWidth * k) / 2, -h / 2 + 14 + (bh - i.naturalHeight * k) / 2, i.naturalWidth * k, i.naturalHeight * k)
        g.restore()
      }
      g.fillStyle = '#17131a'
      g.textAlign = 'center'
      g.font = '850 13px "Schibsted Grotesk Variable", sans-serif'
      g.fillText(name, 0, h / 2 - 32)
      g.font = '600 12px "Schibsted Grotesk Variable", sans-serif'
      g.fillText(month, 0, h / 2 - 17)
      g.restore()
    }
  }
  function paint() {
    dirty = false
    const g = front.getContext('2d')!
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, front.width, front.height)
    g.scale(dpr, dpr)
    const j = eco.juice(run, S())
    const near: Spot[] = []
    for (const b of p.bays) if (b.open) near.push(...cards(g, p, b, s.stage, run.cards[b.work], Math.round(run.cards[b.work] * j)))
    live.near = near
    live.works = eco.power.flatMap((q) => (run.lv['p-' + q.id] ? [{ id: q.id as string, img: $<HTMLImageElement>('img', src.get(q.id)!) }] : [])).map(({ id, img }) => ({ id, x: img.parentElement!.parentElement!.offsetLeft + img.offsetLeft - img.offsetWidth / 2, y: img.parentElement!.parentElement!.offsetTop + img.offsetTop, w: img.offsetWidth, h: img.offsetHeight }))
    if (live.hot) live.hot = undefined
  }

  // ---------------------------------------------------------------- the labels, a few times a second
  let was = false
  function tick() {
    if (!p) return
    const sum = S()
    const { n, cost } = quote()
    const can = run.likes >= cost
    const j = eco.juice(run, sum)
    const w = eco.watts(run, sum)
    const opened = eco.works.filter(open).length
    const most = Math.max(...eco.works.map((x) => brings(x)), 1e-9)
    for (const r of rails) {
      if (r.sign.hidden) continue
      const c = run.cards[r.work]
      if (!open(r.work)) {
        const o = offer(r.work)
        set($('strong', r.sign), tr('noch zu', 'closed'))
        set($('p b', r.rail), tr(`Kommt mit „${o.name}“`, `Comes with “${o.name}”`))
        set($('em', r.rail), `${fmt(price(o))} ♥`)
        continue
      }
      const now = brings(r.work)
      const then = brings(r.work, n)
      set($('strong', r.sign), `+${fmt(now, true)}<small>${tr(' pro Sekunde', ' per second')}</small>`)
      r.rail.classList.toggle('many', c >= 100)
      set($('p b', r.rail), tr(`${fmt(c)}<span> ${c === 1 ? 'Karte' : 'Karten'}</span>`, `${fmt(c)}<span> ${c === 1 ? 'card' : 'cards'}</span>`))
      r.rail.classList.toggle('crowd', c >= 1000)
      const left = 25 - (c % 25)
      set($('em', r.rail), tr(`noch ${left}, dann alle ×1,5`, `${left} more, then all ×1.5`))
      $('.goal i', r.rail).style.transform = `scaleX(${(c % 25) / 25})`
      r.rail.classList.toggle('alone', opened < 2)
      const b = $('.kl-buy', r.rail)
      b.classList.toggle('can', can && then > now)
      set($('b', b), tr(`+${n} ${n === 1 ? 'Karte' : 'Karten'}`, `+${n} ${n === 1 ? 'card' : 'cards'}`))
      set($('strong', b), fmt(cost) + icon.heart)
      set($('small', b), then > now * 1.0001 ? span(now, then) : tr('Braucht erst mehr Strom', 'Needs more power first'))
      const o = live.out[p.bays.filter((x) => x.open).findIndex((x) => x.work === r.work)]
      if (o) o.flow = now > 0 ? 0.12 + 0.88 * Math.max(0, 1 + Math.log10(now / most) / 5) : 0
    }
    for (const b of modes.querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.n) === s.mode))

    // Power
    const c = cure()
    fuse.classList.toggle('short', !!c && all() > 0)
    fuse.classList.toggle('lacks', !!c)
    set($('small', fuse), tr('Strom', 'Power'))
    set($('b', fuse), c && all() ? tr(`${fmt(c.missing)} ${c.missing === 1 ? 'Karte wartet' : 'Karten warten'} auf Strom`, `${fmt(c.missing)} ${c.missing === 1 ? 'card is' : 'cards are'} waiting for power`) : !all() ? c ? tr('Erst Strom, dann eine Karte', 'Power first, then a card') : tr('Noch läuft hier nichts', 'Nothing is running yet') : tr(`${fmt(Math.min(all(), w))} von ${fmt(all())} Karten laufen`, `${fmt(Math.min(all(), w))} of ${fmt(all())} cards are running`))
    set($('p', fuse), c && !all() ? tr('Noch läuft hier nichts.', 'Nothing is running yet.') : c ? tr(`${fmt(w)} von ${fmt(all())} laufen.`, `${fmt(w)} of ${fmt(all())} are running.`) : tr(`Reicht für ${fmt(w - all())} mehr.`, `Enough for ${fmt(w - all())} more.`))
    const fix = $('.fix', fuse)
    fix.hidden = !c
    if (c) (set(fix, `<span>${c.n > 1 ? c.n + ' × ' : ''}${powers[c.id].name.split(',')[0]}</span><strong>${fmt(c.cost)}${icon.heart}</strong>`), fix.classList.toggle('can', run.likes >= c.cost))
    // On a phone the same sentence hangs further down. Down there one is enough.
    short.hidden = !c || scrolled + high > p.fuse.y + p.fuse.h * 0.7
    if (c) (set(short, `${!all() ? tr('Erst Strom, dann eine Karte.', 'Power first, then a card.') : tr(`${fmt(c.missing)} ${c.missing === 1 ? 'Karte wartet' : 'Karten warten'} auf Strom`, `${fmt(c.missing)} ${c.missing === 1 ? 'card is' : 'cards are'} waiting for power`)}<span>${c.n > 1 ? c.n + ' × ' : ''}${powers[c.id].name.split(',')[0]} · ${fmt(c.cost)}${icon.heart}</span>`), short.classList.toggle('can', run.likes >= c.cost))
    if (c && !was && all()) {
      first('strom', tr('Ein paar Karten schlafen. Sie brauchen Strom. Oder ein Lied.', 'Some cards are asleep. They need power. Or a song.'), 'kv-strom')
      dirty = true
    }
    if (!c && was) dirty = true
    was = !!c
    live.juice = j
    eco.power.forEach((q, i) => {
      const e = src.get(q.id)!
      const k = run.lv['p-' + q.id] ?? 0
      const pc = eco.powerCost(run, sum, q.id)
      e.classList.toggle('has', k > 0)
      e.classList.toggle('can', run.likes >= pc)
      set($('u', e), k ? '×' + fmt(k) : '')
      set($('small', e), i < shown() ? tr(`für ${fmt(q.gives * sum.power)} Karten`, `for ${fmt(q.gives * sum.power)} cards`) : '')
      set($('s', e), fmt(pc))
      e.setAttribute('aria-label', tr(`${powers[q.id].name}: Strom für ${fmt(q.gives * sum.power)} Karten, kostet ${fmt(pc)} Likes, du hast ${k}`, `${powers[q.id].name}: power for ${fmt(q.gives * sum.power)} cards, costs ${fmt(pc)} likes, you have ${k}`))
    })

    // Warmth
    const deg = Math.round(18 + s.heat * (22 + all() ** 0.9 * 1.7))
    const left = Math.ceil(((fresh - performance.now()) * speed) / 1000)
    cool.classList.toggle('hot', warm())
    cool.classList.toggle('on', !!fresh)
    set($('b', cool), `${fresh ? (sea ? 11 : tr('−4', '−4')) : fmt(deg)} °C`)
    set($('p', cool), fresh ? tr(`Alles ×1,5. Noch&nbsp;${left}&nbsp;s.`, `Everything ×1.5. ${left}&nbsp;s left.`) : warm() ? tr('Zu warm. Kühlen macht alles ×1,5:', 'Too warm. Cool it for ×1.5:') : tr('Geht noch. Kevin schwitzt erst ab 50.', 'Still fine. Kevin sweats from 50 upwards.'))
    $('.air', cool).hidden = $('.sea', cool).hidden = !warm()
    if (warm() && run.lv['p-see']) $('.sea', cool).hidden = false
    else $('.sea', cool).hidden = true
    cool.classList.toggle('both', !$('.sea', cool).hidden)
    pane.classList.toggle('hot', warm())
    if (toys?.sign) {
      const t = plates()
      set(plate, `<span>${t[plateAt % t.length]}</span>`)
    }
  }

  // ---------------------------------------------------------------- time
  let slow = 0
  let shake = 0
  // The browser says when these change; asking every frame costs a layout each time.
  let scrolled = 0
  let high = 0
  view.addEventListener('scroll', () => (scrolled = view.scrollTop), { passive: true })
  new ResizeObserver(() => (high = view.clientHeight)).observe(view)
  function step(dt: number) {
    if (stale) lay()
    if (!p) return
    // Read once before anything is written, otherwise the browser measures twice per frame.
    const top = scrolled
    const tallness = high
    market.step()
    slow += dt / speed
    if (slow > 0.2) (slow = 0), tick()
    if (dirty) paint()
    const j = eco.juice(run, S())
    if (!fresh) s.heat = Math.min(1, s.heat + (dt / 62) * (all() ? 1 : 0))
    live.heat = s.heat
    live.night = run.skills.has('nacht')
    live.eyes = has('k-denk')
    if (pulling) pull = Math.min(1, pull + dt / speed / 0.9)
    if (pulling && pull >= 1) air()
    if (!pulling) pull += ((fresh && !sea ? 1 : 0) - pull) * Math.min(1, (dt / speed) * 7)
    live.gap = pull
    // The lake comes in with a wave, then only the floor stays wet.
    if (sea && fresh) live.flood += ((fresh - performance.now() > 34e3 / speed ? 0.3 : 0.045) - live.flood) * Math.min(1, dt)
    else if (live.flood && !game.paused) live.flood = live.flood < 0.01 ? 0 : live.flood * (1 - Math.min(1, dt * 1.6))
    hotEl.style.opacity = (Math.max(0, s.heat - 0.45) * 0.62).toFixed(2)

    // Too little power: the light has hiccups. It never goes all the way.
    shake -= dt
    if (j < 1 && shake < 0) (shake = 0.05 + Math.random() * (0.5 + j)), (dark.style.opacity = String(Math.random() < 0.55 && !calm.matches ? 0.1 + Math.random() * 0.18 * (1 - j) : 0.06))
    else if (j >= 1) dark.style.opacity = '0'

    if (!game.paused && !game.busy) errands(dt, top, tallness)
    live.step(Math.min(0.05, dt / speed), p, top, tallness, dpr, calm.matches)
  }
  function errands(dt: number, top: number, tallness: number) {
    // A glowing card
    if (live.hot) {
      if (blowing) {
        live.hot.blow += dt / speed / 0.9
        const { spot: q } = live.hot
        live.add('cold', q.x + q.w / 2, q.y + 10, 1, 20)
        if (live.hot.blow >= 1) {
          blowing = false
          live.add('steam', q.x + q.w / 2, q.y, 14, q.w)
          earn(18, glow.getBoundingClientRect())
          plop(2)
          live.hot = undefined
          nextHot = 24 + rnd(22)
          if (once('pusten')) kev(tr('Mund-zu-Karte-Beatmung. Dafür gibt es einen Kurs.', 'Mouth-to-card resuscitation. There is a course for that.'))
        }
      } else live.hot.blow = Math.max(0, live.hot.blow - dt)
    } else if ((nextHot -= dt) < 0) {
      const l = live.near.filter((q) => q.on && q.w > 34 && q.y > top && q.y < top + tallness - 80)
      if (l.length) live.hot = { spot: l[rnd(l.length)], blow: 0 }
      else nextHot = 5
    }
    glow.hidden = !live.hot
    if (live.hot) {
      const q = live.hot.spot
      const h = q.w / ratio()
      put(glow, { x: q.x - 8, y: q.y - 8, w: q.w + 16, h: h + 16 })
      glow.classList.toggle('edge', q.x + q.w / 2 < 72)
      glow.classList.toggle('low', q.y - 40 < (p.small ? 0 : p.bays[0].rack.y))
    }
    // The pipe
    if (!parcel.classList.contains('on') && (nextParcel -= dt) < 0) {
      const y = p.small ? p.pipe.y + 104 : p.deck - 46
      parcel.style.left = p.pipe.x + p.pipe.w / 2 - 26 + 'px'
      parcel.style.top = y + 'px'
      parcel.classList.add('on')
      sfx('keller-rohr')
      setTimeout(thud, 420)
    }
    // The train
    if (!live.train && (nextTrain -= dt) < 0 && !live.rat) live.train = { x: -40, loaded: true, hurry: false }
    if (live.train) {
      live.train.x += (dt / speed) * (live.train.hurry ? 260 : p.small ? 46 : 78)
      const h = Math.min(40, p.ledge.h)
      put(train, { x: live.train.x - 170, y: p.deck - h - 6, w: 224, h: h + 6 })
      if (live.train.x > (p.small ? p.w : p.pipe.x) + 210) (live.train = undefined), (nextTrain = 38 + rnd(30))
    }
    train.hidden = !live.train?.loaded
    // The rat
    if (!live.rat && (nextRat -= dt) < 0 && !live.train) live.rat = { x: -60, dir: 1, helmet: true, scared: false }
    if (live.rat) {
      live.rat.x += (dt / speed) * (live.rat.scared ? 420 : 74)
      put(rat, { x: live.rat.x - 40, y: (p.small ? p.deck + 160 : p.deck - 5) - 44, w: 90, h: 52 })
      if (live.rat.x > p.w + 80) (live.rat = undefined), (nextRat = 55 + rnd(60))
    }
    rat.hidden = !live.rat || live.rat.scared
  }

  // ---------------------------------------------------------------- comings and goings
  on('grade', () => (dirty = true))
  on('bought', () => (stale = true))
  on('opened', () => (stale = true))
  on('skill', () => (stale = true))
  new ResizeObserver(() => here && (stale = true)).observe(root)
  // Photos arrive one after the other. Each one may be the one that was missing.
  let soon = 0
  const again = () => {
    clearTimeout(soon)
    soon = window.setTimeout(() => (stale = true), 120)
  }
  for (const i of [...pics, card(), ...['karte-hand', 'door-keller', 'up-keller', 'eye', 'up-zwei', 'shrimp', 'finger-a', 'finger-b', 'finger-c', ...props.map(([id]) => 'up-' + id)].map((n) => load(`/cut/${n}.webp`)), load('/scene/story-kevin-server.webp'), load('/scene/story-kevin-mittag.webp'), load('/cut/p-hamster.webp')]) if (!good(i)) i.addEventListener('load', again)
  market.stock()
  return {
    enter() {
      here = true
      stale = true
      void music('/music/keller.mp3', 0.12)
      if (!s.told.includes('hallo')) {
        s.told.push('hallo')
        void wait(900).then(() => kev(tr('Hallo. Ich bin Kevin, der Praktikant. Die Karten machen Likes. Ich mache das Licht aus.', 'Hi. I am Kevin, the intern. The cards make the likes. I turn off the lights.'), 'kv-hallo', 9000))
      } else if (!$('p', kevin).textContent) kev(chatter[s.stage][rnd(chatter[s.stage].length)][1])
      void wait(1200).then(grow)
    },
    leave() {
      here = false
      blowing = false
      pulling = undefined
    },
    calls: () => {
      const c = cure()
      return !!c && run.likes >= c.cost
    },
    step,
  }
}
