// Buying something is an event. The poster comes at once, then the thing itself arrives on the page.
import { boom, burp, crack, drum, hush, letter, music, plop, pop, sfx, siren, slurp, speak, thud, toss } from './audio'
import { middle, tongue } from './body'
import { exits, type Line, type Up } from './data'
import { known, stamp } from './shop'
import { openApp, swapFaces } from './feed'
import { parting } from './crowd'
import { $, bump, cut, ever, everybody, game, html, icon, load, phone, rnd, speed, wait } from './kit'
import { lang, tr } from './lang'
import { Noodles } from './noodles'
import { Pile } from './pile'
import { add, during, stagings, strike } from './stagings'

export const pile = new Pile($<HTMLCanvasElement>('#pile'))
export const noodles = new Noodles($<HTMLCanvasElement>('#noodles'))
const stage = $('#show')
const knob = $('#knob')
const body = document.body

// ---------------------------------------------------------------- the poster
async function poster(u: Up, from: Element) {
  const [x, y] = middle(from)
  const longest = Math.max(...u.title.map((l) => l.length))
  // Letters with a tail need room above the red label. On phones the picture starts at 39 % of the height.
  const tall = phone() ? 0.33 : /[gpy]/.test(u.title[1] ?? '') ? 0.5 : 0.62
  const size = Math.min((innerHeight * tall) / u.title.length, (innerWidth * (phone() ? 0.94 : u.title.length > 1 && longest > 7 ? 0.62 : 0.8)) / (longest * 0.6), innerHeight * 0.42)
  let n = 0
  const lines = u.title.map((l) => `<span>${[...l].map((c) => `<b style="--i:${n++};--r:${rnd(9) - 4}deg">${c === ' ' ? '&nbsp;' : c}</b>`).join('')}</span>`).join('')
  const p = add(`<div class="poster ${u.title.length === 1 ? 'single' : ''}" style="--g:${u.ground};--x:${x}px;--y:${y}px;--size:${size}px"><div class="lines">${lines}</div>${cut('up-' + u.id, 'hero')}<div class="facts"><p>${u.gain}</p></div></div>`)
  boom()
  for (let i = 0; i < n; i++) void wait(110 + i * 32).then(() => letter(i))
  if (early.has(u.id)) game.say(u.id as Line)
  await wait(n * 32 + 420)
  $('#ground').style.background = u.ground
  $('meta[name=theme-color]').setAttribute('content', u.ground)
  await wait(620)
  // The thing itself is one half of the news. Under the poster stand the people it costs.
  const them = gallery(u.id)
  stage.prepend(them.el)
  p.classList.add('off')
  void wait(380).then(() => p.remove())
  await them.run()
}

/** Everybody who goes offline because of this. One shelf, one heart each, one number that falls. */
function gallery(id: string) {
  const many = game.leaves(id)
  const end = Math.max(1, everybody() - game.gone)
  const small = phone()
  const n = many < 2 ? 1 : Math.min(small ? 14 : 22, Math.round(Math.log10(many) * (small ? 1.5 : 2.3)))
  const first = parting[id]?.[0] ?? []
  const others = Array.from({ length: 32 }, (_, i) => i).filter((i) => ![1, 2, 21, 22, 29].includes(i) && !first.includes(i)).sort(() => Math.random() - 0.5)
  const who = [...first, ...others].slice(0, n).sort(() => Math.random() - 0.5)
  const num = (x: number) => Math.round(x).toLocaleString(lang).replace(/\D/g, '<s>$&</s>')
  const el = html(`<div class="exodus${n < 2 ? ' one' : ''}"><div class="ex-n"><b>${num(end + many)}</b><span>${tr('echte Menschen online', 'real people online')}</span><u>−0</u></div><div class="ex-row">${who.map((k, i) => `<i style="--i:${i}"><img alt="" src="/folk/${k}.webp"></i>`).join('')}</div><p class="ex-why">${exits[id][1]}</p><div class="ex-gun"><img alt="" src="/cut/arm.webp"><u></u></div></div>`)
  const gun = $('.ex-gun', el)
  const total = $('.ex-n b', el)
  const minus = $('.ex-n u', el)
  let hurry = false
  el.onclick = () => (hurry = true)
  const pause = (ms: number) => (hurry ? Promise.resolve() : wait(ms))
  // The number rolls after the hits, a little late, like on a petrol pump.
  let goal = 0
  let at = 0
  let rolling = true
  const roll = () => {
    at += (goal - at) * 0.22
    if (goal - at < 0.0005 * many || !rolling) at = goal
    total.innerHTML = num(end + many - at)
    minus.innerHTML = '−' + num(at)
    if (rolling) requestAnimationFrame(roll)
  }
  /** Powder smoke, a few puffs that drift up and get lost. */
  const smoke = (x: number, y: number, n = 3) => {
    for (let k = 0; k < n; k++) {
      const p = html(`<i class="ex-smoke" style="left:${x + rnd(16) - 8}px;top:${y}px;--x:${rnd(70) - 35}px;--z:${30 + rnd(44)}px"></i>`)
      el.append(p)
      void wait(1100).then(() => p.remove())
    }
  }
  /** The finger is loaded. It aims, kicks back and smokes; a like flies out of it. */
  const shoot = async (i: HTMLElement, k: number) => {
    const a = i.getBoundingClientRect()
    const [x, y] = [a.left + a.width / 2, a.top + a.height * 0.34]
    const g = gun.offsetHeight
    const from = innerWidth / 2 + (x - innerWidth / 2) * 0.55
    const turn = Math.atan2(x - from, innerHeight - y) * 0.9
    const tip = [from + Math.sin(turn) * g, innerHeight - Math.cos(turn) * g]
    gun.style.transform = `translateX(${from}px) rotate(${turn}rad)`
    bump(gun, 'kick')
    void sfx('schuss', 0.75)
    smoke(tip[0], tip[1], small ? 2 : 3)
    const shot = html(`<span class="ex-shot">${icon.heart}</span>`)
    el.append(shot)
    const h = shot.offsetWidth / 2
    await shot.animate([{ transform: `translate(${tip[0] - h}px,${tip[1] - h}px) scale(1.5)` }, { transform: `translate(${x - h}px,${y - h}px) scale(.7)` }], { duration: 95 / speed, easing: 'linear' }).finished
    shot.remove()
    i.className = 'down'
    goal = (many * (k + 1)) / n
    bump(total, 'hit')
    crack(k)
    // Now and then one glances off the shelf and goes looking for something else.
    if (k % 4 === 2) {
      void sfx('querschlaeger', 0.6)
      const s = html('<i class="ex-spark"></i>')
      el.append(s)
      const way = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5)
      void s.animate([{ transform: `translate(${x}px,${a.bottom}px) rotate(${way * 60}deg)` }, { transform: `translate(${x + way * innerWidth * 0.7}px,${a.bottom - innerHeight * 0.5}px) rotate(${way * 60}deg)` }], { duration: 360 / speed }).finished.then(() => s.remove())
    }
  }
  return {
    el,
    async run() {
      roll()
      // Silent, so that the first shot does not come late.
      void sfx('schuss', 0)
      gun.style.transform = `translateX(${innerWidth / 2}px)`
      gun.classList.add('up')
      await pause(n > 1 ? 520 : 900)
      const targets = ([...$('.ex-row', el).children] as HTMLElement[]).sort(() => Math.random() - 0.5)
      for (const [k, i] of targets.entries()) {
        if (k === n - 1) {
          // The last one always looks around first.
          await pause(330)
          bump(i, 'last')
          await pause(620)
        }
        if (hurry) ((i.className = 'down'), (goal = many))
        else void shoot(i, k)
        await pause(Math.max(55, 1500 / n) * (1.25 - (0.5 * k) / n))
      }
      await pause(260)
      gun.style.transform = `translateX(${innerWidth / 2}px)`
      smoke(innerWidth / 2, innerHeight - gun.offsetHeight, 5)
      // The finger steps back, otherwise it stands in the middle of the sentence.
      await wait(hurry ? 0 : 260)
      gun.classList.add('away')
      $('.ex-why', el).classList.add('on')
      thud()
      await wait(hurry ? 700 : 1650)
      rolling = false
      el.classList.add('off')
      void wait(420).then(() => el.remove())
    },
  }
}
/** These have nothing else to say later, so the voice comes with the poster. */
const early = new Set(['finger1', 'schnell', 'finger2', 'zwei', 'buch', 'finger3', 'vier', 'tick'])
export const saidEarly = (id: string) => early.has(id)

// ---------------------------------------------------------------- fingers on the button
type F = [x: number, turn: number, size: number, kind: 'a' | 'b' | 'c']
const two: F[] = [[17, -19, 1, 'a'], [83, 17, 0.94, 'b']]
const three: F[] = [[34, -8, 1.1, 'b'], [50, 2, 1.2, 'a'], [66, 9, 1.08, 'a']]
const seven: F[] = [[7, -34, 0.86, 'c'], [20, -20, 1, 'c'], [34, -9, 1.12, 'c'], [50, 1, 1.22, 'c'], [66, 10, 1.12, 'c'], [80, 21, 1, 'c'], [93, 34, 0.86, 'c']]
const box = $('.fingers')
const grow = ([x, t, s, k]: F) => box.append(html(`<img class="finger ${k}" alt="" src="/cut/finger-${k}.webp" style="left:${x}%;--t:${t}deg;--s:${s};--d:-${rnd(3000)}ms">`))
async function closeUp(on: boolean) {
  const [x, y] = middle(knob)
  const m = $('main')
  m.style.setProperty('--ox', x + 'px')
  m.style.setProperty('--oy', y - (phone() ? 30 : 60) + 'px')
  body.classList.toggle('close', on)
  await wait(520)
}
async function sprout(list: F[], first = 900) {
  await closeUp(true)
  knob.classList.add('strain')
  await wait(first)
  for (const [i, f] of list.entries()) {
    crack(i)
    grow(f)
    plop(i)
    bump(knob, 'hit')
    noodles.kick(8)
    await wait(i < 2 ? 420 : 230)
  }
  knob.classList.remove('strain')
  bump(box, 'wave')
  await wait(900)
  await closeUp(false)
}

// ---------------------------------------------------------------- noodles
/** Spaghetti never comes alone: a few strands stick together, each of a different length. */
export function hangNoodles(n: number) {
  // Where something is written they stay short.
  const words = ['#apps', '#shop'].map((q) => $(q).getBoundingClientRect())
  for (let i = 0; i < n; i++) {
    const x = (n === 1 ? (Math.random() < 0.5 ? 0.02 : 0.76) + Math.random() * 0.22 : (i + 0.5) / n) * innerWidth + (Math.random() - 0.5) * 30
    const side = Math.abs(x / innerWidth - 0.5) * 2
    // The counter stays readable.
    if (side < (phone() ? 0.5 : 0.24)) continue
    const free = !words.some((r) => x > r.left - 20 && x < r.right + 20)
    const reach = phone() && x > innerWidth / 2 ? 0.15 + Math.random() * 0.04 : free || phone() ? (phone() ? 0.07 : 0.09) + side * (phone() ? 0.08 : 0.13) + Math.random() ** 2 * 0.24 : 0.19 + Math.random() * 0.05
    const strands = n === 1 ? 1 : 2 + rnd(phone() ? 2 : 4)
    for (let k = 0; k < strands; k++) noodles.hang(x + (k - strands / 2) * 6 + (Math.random() - 0.5) * 7, reach * (0.7 + Math.random() * 0.45))
  }
}
async function lessonInPasta() {
  hush(true)
  game.say('nudel0')
  const bar = add(`<div class="lesson"><p>${tr('Lerne Nudeln …', 'Learning noodles …')}</p><i></i><b>0${tr(' ', '')}%</b></div>`)
  await during(2300, (p) => {
    const v = p < 0.7 ? p * 1.3 : 0.91 + (p - 0.7) * 0.27
    $('i', bar).style.setProperty('--p', String(v))
    $('b', bar).textContent = Math.round(v * 100) + tr(' %', '%')
  })
  $('b', bar).textContent = 'al dente'
  await wait(500)
  bar.remove()
  // One single noodle. Silence. Then all of them.
  const [x, y] = middle(knob)
  noodles.hang(x, (y - 20) / innerHeight, 8)
  await wait(900)
  sfx('splat')
  bump(knob, 'hit')
  await wait(900)
  const c = add('<canvas class="flood"></canvas>') as unknown as HTMLCanvasElement
  c.width = innerWidth
  c.height = innerHeight
  const g = c.getContext('2d')!
  const pics = [load('/cut/tangle-a.webp'), load('/cut/tangle-b.webp')]
  const fork = add(cut('fork', 'fork'))
  sfx('noodles')
  body.classList.add('rumble')
  const s = Math.max(260, innerWidth * 0.24)
  let done = 0
  await during(1900, (p) => {
    const want = p * (phone() ? 70 : 130)
    for (; done < want; done++) {
      const k = s * (0.8 + Math.random() * 0.5)
      g.save()
      g.translate(Math.random() * c.width, c.height * (1.04 - p * 1.12) + (Math.random() - 0.3) * s * 0.7)
      g.rotate(Math.random() * 7)
      g.shadowColor = '#5b32063a'
      g.shadowBlur = 14
      g.drawImage(pics[rnd(2)], -k / 2, -k / 2, k, k)
      g.restore()
    }
  })
  body.classList.remove('rumble')
  await wait(500)
  fork.classList.add('in')
  await wait(620)
  boom()
  c.classList.add('wound')
  void sfx('whale', 0.25)
  await wait(1250)
  c.remove()
  fork.classList.add('out')
  await wait(500)
  fork.remove()
  noodles.cutAll()
  hangNoodles(phone() ? 12 : 26)
  sfx('crowd', 0.9)
}

// ---------------------------------------------------------------- the others
async function brainFalls() {
  const m = $('.mouth')
  const [x, y] = middle(m)
  m.dataset.m = '2'
  sfx('pop')
  const s = phone() ? 70 : 110
  toss()
  pile.drop(load('/cut/brain.webp'), new DOMRect(x - s / 2, y - s / 2, s, s), { raw: true, size: s, keep: true, x: innerWidth * (phone() ? 0.5 : 0.68), y: innerHeight - s * 0.62, info: { wish: tr('Dein Hirn', 'Your brain'), reply: tr('Es wurde nicht mehr gebraucht. Es ist noch warm.', 'You were not using it. It is still warm.'), era: 'brain' } })
  await wait(850)
  m.dataset.m = '3'
  await wait(500)
}
/** Nobody types any more. The mouth eats the text field. */
async function eatField() {
  const f = $('#field')
  await tongue(f)
  f.getAnimations().forEach((a) => a.cancel())
  body.classList.add('u-zwei')
  game.say('feld')
  await wait(900)
}
async function filter() {
  hush(true)
  sfx('scan')
  const e = add('<div class="scan"><p></p></div>')
  const steps = tr(['Haut glätten', 'Poren entfernen', 'Verläufe hinzufügen', 'Lesbarkeit entfernen'], ['Smoothing skin', 'Removing pores', 'Adding gradients', 'Removing legibility'])
  for (const [i, t] of steps.entries()) {
    $('p', e).textContent = t
    if (i === 2) body.classList.add('filtered')
    await wait(i === 3 ? 1100 : 620)
  }
  body.classList.remove('filtered')
  sfx('pop')
  $('p', e).textContent = tr('Rückgängig gemacht', 'Undone')
  await wait(900)
  e.remove()
}
async function yesOrYes() {
  game.say('auto0')
  const d = add(`<div class="ask2"><p>${tr('Soll ab jetzt der Finger drücken?', 'Should the finger take over?')}</p>${`<b>${tr('Ja', 'Yes')}</b>`.repeat(2)}</div>`)
  await wait(2600)
  const arm = add(cut('arm', 'arm')) as HTMLImageElement
  const target = $('b:last-child', d)
  const [x, y] = middle(target)
  arm.style.left = x + 'px'
  arm.style.setProperty('--to', y + 'px')
  body.classList.add('rumble')
  await wait(60)
  arm.classList.add('up')
  await wait(1100)
  body.classList.remove('rumble')
  target.classList.add('pressed')
  thud()
  await wait(260)
  d.classList.add('fall')
  sfx('pop')
  await wait(420)
  arm.classList.remove('up')
  await wait(600)
  d.remove()
  arm.remove()
}
async function theShrimp() {
  hush(true)
  body.classList.add('alarm')
  siren(3)
  game.say('garnele0')
  const band = add(`<div class="band"><p>${tr('Achtung, Garnele + + + ', 'Caution, shrimp + + + ').repeat(12)}</p></div>`)
  await wait(2700)
  body.classList.remove('alarm')
  sfx('whale')
  const s = add(cut('shrimp', 'whale'))
  body.classList.add('rumble')
  for (let i = 0; i < 12; i++) void wait(500 + i * 220).then(() => rain('shrimp', 1))
  await wait(3300)
  body.classList.remove('rumble')
  s.remove()
  band.remove()
  void music('/music/amen.mp3', 0.5)
  const j = add(`<div class="heaven"><i></i>${cut('jesus')}</div>`)
  await wait(2900)
  j.classList.add('off')
  await wait(500)
  j.remove()
  sfx('crowd', 0.8)
}
/** Drops cutouts from the sky onto the pile. */
export function rain(what: string, n: number, size = phone() ? 90 : 150) {
  for (let i = 0; i < n; i++) {
    const s = size * (0.7 + Math.random() * 0.6)
    pile.drop(load(`/cut/${what}.webp`), new DOMRect(Math.random() * innerWidth, -s * 1.5, s, s), { raw: true, size: s, info: what === 'eye' ? { wish: tr('Ein Leser', 'A reader'), reply: tr('Er hat alles gesehen. Es hat ihm gefallen.', 'It has seen everything. It has no lids.'), era: 'augen' } : what === 'shrimp' ? { wish: tr('Eine Garnele', 'A shrimp'), reply: tr('Sie ist einfach da. Frag nicht.', 'It is simply here now.'), era: 'garnele' } : undefined })
  }
}
async function verySad() {
  hush(true)
  sfx('sad', 0.9)
  const e = add(`<div class="sorrow"><div class="rain">${Array.from({ length: 46 }, () => `<i style="left:${rnd(100)}%;--d:-${rnd(900)}ms;--h:${40 + rnd(60)}px"></i>`).join('')}</div>${cut('up-wein')}<p></p><div class="sea"></div></div>`)
  const p = $('p', e)
  for (const t of tr(['Er hat es ganz allein gebaut.', 'Heute wird er 41.', 'Niemand hat gratuliert.'], ['He made it with his own hands.', 'He turns 41 today.', 'Nobody has said a word.'])) {
    p.textContent = t
    bump(p, 'in')
    await wait(1850)
  }
  e.classList.add('flood')
  await wait(1200)
  hush(false)
  e.classList.add('off')
  await wait(350)
  e.remove()
}
async function replaceAll() {
  hush(true)
  game.say('bots0')
  await wait(1800)
  sfx('glitch')
  await swapFaces()
  await wait(700)
}

/** The machine eats everything it has made so far. Then it makes more of it. */
async function feast() {
  const m = $('.mouth')
  m.classList.add('gorge')
  m.dataset.m = '2'
  await wait(420)
  const [x, y] = middle(m)
  body.classList.add('rumble')
  slurp()
  pile.suck(x, y)
  for (let i = 0; i < 9; i++) {
    m.dataset.m = i % 2 ? '1' : '2'
    if (i % 3 === 2) slurp()
    await wait(210)
  }
  body.classList.remove('rumble')
  m.dataset.m = '0'
  await wait(700)
  m.dataset.m = '2'
  burp()
  void wait(180).then(burp)
  m.classList.remove('gorge')
  await wait(800)
  m.dataset.m = '0'
}
/** New readers. They look at everything. */
async function readers() {
  hush(true)
  await wait(300)
  await swapFaces('/cut/eye.webp')
  for (let i = 0; i < 16; i++) {
    rain('eye', 1, phone() ? 54 : 92)
    pop()
    await wait(110)
  }
  await wait(900)
}
/** What happens before the poster, and what stays afterwards. */
const before: Record<string, () => Promise<void>> = {
  ...stagings,
  finger1: () => sprout(two),
  schnell: brainFalls,
  finger2: () => sprout(three, 350),
  zwei: eatField,
  nudel: lessonInPasta,
  finger3: async () => {
    await closeUp(true)
    knob.classList.add('strain')
    await wait(600)
    const old = [...box.children]
    old.forEach((f) => f.remove())
    for (const [i, f] of seven.entries()) {
      grow(f)
      plop(i)
      bump(knob, 'hit')
      await wait(190)
    }
    knob.classList.remove('strain')
    bump(box, 'wave')
    await wait(1100)
    await closeUp(false)
  },
  auto: yesOrYes,
  kram: filter,
  garnele: theShrimp,
  wein: verySad,
  bots: replaceAll,
  futter: feast,
  leser: readers,
}
const seals: Record<string, string> = tr({ kram: '100 %<br>echt', garnele: 'Jetzt mit<br>Garnele', wein: 'Zu<br>Tränen', vier: 'Gratis<br>teurer', tick: 'Mit<br>Bewegung', bots: 'Bekannt<br>aus KI' }, { kram: '100%<br>real', garnele: 'Now with<br>shrimp', wein: 'Tears<br>included', vier: 'Buy 4<br>pay 5', tick: 'It<br>moves', bots: 'As seen<br>by AI' })
const after: Record<string, () => void> = {
  buch: () => (openApp('buch'), void music('/music/herz.mp3', 0.1)),
  kram: () => openApp('kram'),
  tick: () => openApp('tick'),
  garnele: () => {
    rain('shrimp', phone() ? 5 : 9)
    void music('/music/brainrot.mp3', 0.09)
    for (let i = 0; i < (phone() ? 4 : 8); i++) $('#deko').append(html(`<img class="swimmer" alt="" src="/cut/shrimp.webp" style="top:${10 + rnd(70)}%;--w:${14 + rnd(16)}s;--d:-${rnd(25)}s;--z:${70 + rnd(phone() ? 60 : 150)}px">`))
  },
  bots: () => void speak('bots', false),
}
/** Puts an upgrade in place without the show. */
export function install(u: Up) {
  if (u.id === 'finger1') two.forEach(grow)
  if (u.id === 'finger2') three.forEach(grow)
  if (u.id === 'finger3') (box.replaceChildren(), seven.forEach(grow))
  if (u.id === 'nudel') hangNoodles(phone() ? 12 : 26)
  body.classList.add('u-' + u.id)
  $('#ground').style.background = u.ground
  $('meta[name=theme-color]').setAttribute('content', u.ground)
  after[u.id]?.()
}
export async function perform(u: Up, from: Element) {
  if (known(u)) {
    stamp(u, from)
    boom()
    if (u.area === 'bild') install(u)
    return
  }
  ever.seen.push('o:' + u.id)
  game.paused = game.busy = true
  body.classList.add('showing')
  const at = from.getBoundingClientRect()
  const spot = add(`<i style="position:fixed;left:${at.left + at.width / 2}px;top:${at.top + at.height / 2}px"></i>`)
  try {
    await poster(u, spot)
    await before[u.id]?.()
  } finally {
    stage.textContent = ''
    strike()
    body.classList.remove('showing', 'rumble', 'alarm', 'close')
    body.classList.add('u-' + u.id)
    if (u.id !== 'ruhe') hush(false)
    after[u.id]?.()
    if (seals[u.id]) $('#deko').append(html(`<b class="seal s-${u.id}"><span>${seals[u.id]}</span></b>`))
    game.paused = game.busy = false
  }
}
