// Room 6. Everybody against Kai. The player defends him, the minutes write themselves.
import './gericht.css'
import { boom, crack, letter, mark, music, open, plop, sfx, thud, toss } from '../audio'
import { eras } from '../data'
import { $, html, own, phone, rnd, wait } from '../kit'
import { tr } from '../lang'
import { anim, calm, frames, stage } from '../stage'
import { photo, talk, type Shot } from './photo'

const court: Shot = { src: '/scene/end-gericht-1.webp', ground: [0.1, 0.5], depth: [[0.2, 0.2, 0.2, 0.22, 0.28], [0.66, 0.45, 0.13, 0.5, 0.6], [0.65, 0.72, 0.45, 0.1, 0.72], [0.1, 0.65, 0.26, 0.5, 1], [0.93, 0.88, 0.14, 0.14, 0.9]] }
const jury: Shot = { src: '/scene/end-gericht-2.webp', ground: [0, 0.9], depth: [[0.5, 0.35, 0.7, 0.16, 0.35], [0.5, 0.6, 0.7, 0.18, 0.7]] }
const street: Shot = { src: '/scene/end-gericht-3-leer.webp', ground: [0, 1], depth: [[0.64, 0.4, 0.14, 0.42, 0.62], [0.85, 0.62, 0.07, 0.12, 0.7]] }
const crossing: Shot = { ...street, src: '/scene/end-gericht-3.webp' }

const judge = { name: tr('Richter', 'Judge') }
const you = { name: tr('Du', 'You') }

/** What the player says, and what is written down. */
type Plea = [said: string, written: string]
const first: Plea[] = tr<Plea[]>(
  [['Einspruch! Das ist kein Argument.', 'Die Verteidigung hat kein Argument.'], ['Einspruch! Er hat es gut gemeint.', 'Er hat es so gemeint.'], ['Ich beantrage Freispruch!', 'Die Verteidigung beantragt Frühstück.']],
  [['Objection! That is not an argument.', 'The defence has no argument.'], ['Objection! He meant well.', 'He meant it.'], ['I ask for an acquittal!', 'The defence asks for a kettle.']],
)
const second: Plea[] = tr<Plea[]>(
  [['Mein Mandant hat keine Ohren gestohlen.', 'Mein Mandant hat keine Ohren.'], ['Das Ohr ist ihm zugelaufen.', 'Das Ohr ist auf der Flucht.'], ['Dann soll das Ohr aussagen!', 'Das Ohr wird vereidigt.']],
  [['My client did not steal any ears.', 'My client does not have any ears.'], ['The ear followed him home.', 'The ear has left the country.'], ['Then let us hear the ear!', 'The ear is sworn in.']],
)

export async function play(root: HTMLElement) {
  const s = stage(root, 'gr')
  const view = s.view
  const paper = html(`<div class="gr-paper"><header><b>${tr('Protokoll', 'Minutes')}</b><span>${tr('Saal 6. Alle gegen Kai.', 'Room 6. Everybody v. Kai.')}</span></header><div class="gr-lines"></div><footer>${tr('Automatisch erstellt.', 'Written automatically.')}</footer></div>`)
  const lines = $('.gr-lines', paper)
  let n = 0
  const type = async (text: string, cls = '') => {
    const p = html(`<p class="${cls}"></p>`)
    lines.append(p)
    lines.scrollTop = 1e5
    for (const c of text) {
      p.append(c)
      if (c !== ' ') letter(n++ % 12)
      await wait(c === '.' ? 150 : 26 + rnd(24))
    }
    return p
  }
  /** Somebody who is not in the picture gets one of their own. */
  let inset: HTMLElement | undefined
  const cut = (src = '', cls = '') => {
    const old = inset
    if (old) void anim(old, [{ opacity: 1 }, { opacity: 0 }], 200).then(() => old.remove())
    inset = src ? html(`<div class="gr-cut ${cls}"><img alt="" src="${src}"></div>`) : undefined
    if (inset) (view.append(inset), void anim(inset, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], calm ? 1 : 340))
  }

  // ---------------------------------------------------------------- please rise
  const side = phone() ? 0.66 : 0.4
  const p = await photo(view, [court, jury], { light: 0, x: side, y: 0.75, zoom: 1.32 })
  if (!root.isConnected) return
  const kai = p.warp({ x: 0.66, y: 0.25, w: 0.13, h: 0.3 })
  const eyes = [0.612, 0.701].map((x) => p.warp({ x, y: 0.287, w: 0.034, h: 0.034 }))
  const mouth = p.warp({ x: 0.66, y: 0.374, w: 0.036, h: 0.032 })
  /** He has a mouth, so he uses it. */
  const say = async (text: string, id = '', rest = 350) => {
    const over = talk(root, mouth)
    await s.say('kai', text, id, 0)
    over()
    await wait(rest)
  }
  let shut = 2
  let t = 0
  void frames((dt) => {
    // He breathes, and now and then he blinks.
    t += dt
    kai.dy = calm ? 0 : Math.sin(t * 1.5) * 0.0035
    for (const e of eyes) e.squash = t > shut && t < shut + 0.13 ? 7 : 1
    if (t > shut + 0.13) shut = t + 2.2 + Math.random() * 3
    return !root.isConnected || p.now.mix === 1
  })
  await s.say('', tr('Amtsgericht Baggersee, Saal 6. Bitte erheben Sie sich.', 'Little Puddle District Court, room 6. All rise.'), 'b-gr-auf')
  sfx('creak', 0.5)
  thud()
  void p.to({ light: 1 }, 2200)
  void p.to({ y: 0.42, zoom: 1.12 }, 2300)
  await wait(1200)
  await s.say(judge, tr('Name?', 'Name?'), '', 100)
  await say('Kai.', '', 100)
  await s.say(judge, tr('Beruf?', 'Occupation?'), '', 300)
  await say(tr('Ja.', 'Yes.'), '', 200)
  view.append(paper)
  toss()
  void anim(paper, [{ translate: phone() ? '0 105%' : '-120% 0' }, { translate: '0 0' }], calm ? 1 : 520)
  if (!phone()) void p.to({ x: 0.6 }, 1400)
  await wait(500)
  await type(tr('Name: Kai. Beruf: ja.', 'Name: Kai. Occupation: yes.'))
  await wait(250)

  // ---------------------------------------------------------------- the charge
  const accuser = { name: tr('Torben, Anklage', 'Torben, prosecutor') }
  cut('/scene/who-torben.webp')
  thud()
  await wait(900)
  await s.say(accuser, 'AI Slop.', '', 1100)
  await s.say(judge, tr('Können Sie das ausführen?', 'Would you care to elaborate?'), '', 600)
  await s.say(accuser, 'AI Slop.', '', 500)
  cut()
  await type(tr('Die Anklage redet 2 Stunden.', 'The prosecution speaks for 2 hours.'))
  const false_: HTMLElement[] = []
  /** The player objects, and it is written down. */
  const plead = async (list: Plea[]) => {
    s.cue(tr('Du verteidigst ihn.', 'You are his lawyer.'))
    const i = await s.pick(...list.map((x) => x[0]))
    s.cue()
    void s.say(you, list[i][0], '', 0)
    await wait(700)
    false_.push(await type(list[i][1], 'gr-false'))
    await wait(1100)
    return i
  }
  const breakfast = (await plead(first)) === 2
  await s.pick(tr('Das habe ich nicht gesagt!', 'I never said that!'))
  await type(tr('Der Verteidiger hat nichts gesagt.', 'The defence said nothing.'))
  await wait(700)
  await s.say(judge, tr('So steht es im Protokoll.', 'It is in the minutes.'), 'b-gr-steht')
  if (breakfast) {
    cut(tr('/img/broetchen.webp', '/img/fruehstueck.webp'))
    plop(3)
    await wait(1700)
    cut()
  }

  // ---------------------------------------------------------------- the evidence. Pictures of this very run.
  const made = [eras.augen[0], own.has('finger1') ? eras.finger[1] : eras.augen[3], own.has('garnele') ? eras.garnele[1] : own.has('nudel') ? eras.nudel[1] : eras.augen[1]]
  const bags = html(`<div class="gr-bags">${made.map((x, i) => `<figure style="--r:${[-3, 2, -1][i]}deg"><img alt="${x.wish}" src="${x.src}"><figcaption>1${'abc'[i]}</figcaption></figure>`).join('')}</div>`)
  view.append(bags)
  ;[...bags.children].forEach((b, i) => {
    void anim(b, [{ translate: '0 120vh' }, { translate: '0 0' }], calm ? 1 : 420 + i * 160, 'cubic-bezier(.2, .9, .3, 1)')
    void wait(300 + i * 170).then(open)
  })
  void p.to({ light: 0.4 }, 700)
  await s.say(judge, tr('Beweisstück 1. Zeugin?', 'Exhibit 1. Witness?'))
  cut('/scene/who-marlene.webp')
  await wait(1200)
  const ring = html('<svg class="gr-ring" viewBox="0 0 100 100"><path pathLength="100" d="M52 8C84 4 97 32 92 57S62 97 38 90 2 60 9 36 30 8 60 11"/></svg>')
  bags.firstElementChild!.append(ring)
  mark(1)
  await s.say('marlene', tr('Das linke Ohr. Das ist von mir.', 'The left ear. That one is mine.'), 'b-gr-ohr', 300)
  await s.say('marlene', tr('Ich habe 3 Tage daran gezeichnet.', 'It took me 3 days to draw.'), '', 900)
  await say(tr('Es ist ein sehr gutes Ohr.', 'It is a very good ear.'), '', 500)
  cut()
  void anim(bags, [{ translate: '0 0' }, { translate: '0 -120vh' }], calm ? 1 : 600, 'cubic-bezier(.6, 0, .9, .4)').then(() => bags.remove())
  void p.to({ light: 1 }, 700)
  if ((await plead(second)) === 2) {
    cut('/cut/ear.webp', 'gr-ear')
    plop(1)
    await s.say(judge, tr('Erzählen Sie uns, was passiert ist.', 'Tell us what happened, in your own words.'), '', 2600)
    await s.say(judge, tr('Danke. Es hört nur zu.', 'Thank you. It is only listening.'))
    cut()
  }

  // ---------------------------------------------------------------- the jury
  await p.to({ light: 0 }, 500)
  p.to({ mix: 1, x: phone() ? 0.05 : 1, y: 0.45, zoom: 1.45 })
  void p.to({ light: 1.05 }, 1200)
  void p.to({ x: phone() ? 0.8 : 0.36 }, 13000, 'none')
  void s.say('', tr('Die 12 Geschworenen. Sie zeichnen alle von Hand.', 'The jury, 12 of them. They all draw by hand.'))
  await wait(1800)
  // 11 fingerprints and a horse.
  lines.replaceChildren(html(`<h3>${tr('Schuldig?', 'Guilty?')}</h3>`), html('<div class="gr-votes"></div>'))
  const votes = $('.gr-votes', lines)
  for (let i = 0; i < 12; i++) {
    await wait(i === 11 ? 1600 : [380, 300, 250, 210, 190, 170, 160, 150, 140, 140, 140][i])
    votes.append(html(i === 11 ? horse : print(i)))
    if (i === 11) mark(6)
    else (thud(), crack(i))
  }
  await wait(800)
  await s.say(judge, tr('11 Stimmen für schuldig. Und 1 Pferd.', '11 votes for guilty. And 1 horse.'), 'b-gr-pferd', 900)

  // ---------------------------------------------------------------- the verdict comes from the minutes
  await p.to({ light: 0 }, 500)
  p.to({ mix: 0, x: phone() ? 0.66 : 0.6, y: 0.4, zoom: 1.15 })
  shut = t + 1
  lines.replaceChildren(html(`<h3>${tr('Urteil', 'Verdict')}</h3>`), ...false_)
  void p.to({ light: 1 }, 900)
  await s.say(judge, tr('Das Gericht hat das Protokoll gelesen.', 'The court has read the minutes.'), '', 200)
  for (const f of false_) {
    f.classList.add('gr-read')
    mark(3)
    await wait(800)
  }
  music('')
  s.quiet()
  await wait(900)
  boom()
  if (!calm) void anim(view, [{ translate: '0 0' }, { translate: '0 9px' }, { translate: '0 -4px' }, { translate: '0 0' }], 260)
  await type(tr('Schuldig.', 'Guilty.'), 'gr-guilty')
  await wait(700)
  void p.to({ zoom: 1.9, y: 0.3, x: 0.66 }, 9000, 'both')
  await s.say(judge, tr('40.000 Stunden. Selbst zeichnen.', '40,000 hours. Of drawing it yourself.'), 'b-gr-urteil', 900)
  void anim(paper, [{ translate: '0 0' }, { translate: phone() ? '0 105%' : '-120% 0' }], calm ? 1 : 600).then(() => paper.remove())
  await say(tr('Ist das viel?', 'Is that a lot?'), 'b-gr-viel', 1000)
  await s.say('marlene', tr('So viel wie bei mir.', 'It is what I did.'), 'b-gr-mir', 1300)
  await p.to({ light: 0 }, 900)
  p.stop()
  await wait(300)
  if (root.isConnected) await paint(root, s)
}

/** A thumb in ink. No two are alike. */
const print = (i: number) => `<svg viewBox="0 0 40 52" style="rotate:${((i * 47) % 50) - 25}deg"><g fill="none" stroke="#4b3a8f" stroke-linecap="round">${[2, 5, 8, 11, 14, 17].map((r, k) => `<ellipse cx="20" cy="${25 + k * 0.6}" rx="${r}" ry="${r * 1.35}" stroke-width="1.7" stroke-dasharray="${8 + ((i * 7 + k * 5) % 19)} ${1 + ((i + k) % 3)}" transform="rotate(${((i + k) % 5) * 5 - 10} 20 25)"/>`).join('')}</g></svg>`
const horse = '<svg class="gr-horse" viewBox="0 0 90 66"><path fill="none" stroke="#4b3a8f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pathLength="100" d="M12 24 7 31l5 4 8-5c2 5 5 8 6 12l-2 18m4-1 3-14c8 3 17 3 25 0l3 15m5-1-2-17c4-5 5-11 3-17 7 1 10 7 9 17M65 25c-10-5-22-2-31-2-3-8-8-13-13-16l-1-6-4 6c-2 5-3 11-4 17M20 7c6 2 11 7 14 14M16 15h.5"/></svg>'

// ================================================================ the crossing
/** The stripes that are not in the bare picture, in its pixels: from the far left corner once around. One is dry already, one is for both, one for him. */
const [PW, PH] = [1536, 1024]
const stripes = [
  [[0, 812], [440, 730], [525, 756], [0, 884]],
  [[70, 985], [535, 812], [650, 838], [120, 1024]],
  [[905, 822], [1050, 850], [930, 1024], [560, 1024]],
]
type Crop = { x: number; y: number; w: number; h: number }
async function paint(root: HTMLElement, s: ReturnType<typeof stage>) {
  const view = s.view
  const [W, H] = [view.clientWidth, view.clientHeight]
  // On a wide screen one can see the whole crossing, on a phone the camera walks along.
  const wide = W / H > 1.15
  const crop = (i: number): Crop => {
    const w = wide ? PW * 0.71 : (PH * 0.62 * W) / H
    const h = (w * H) / W
    return { x: wide ? 0 : (i === 1 ? 420 : 790) - w / 2, y: PH - h, w, h }
  }
  const p = await photo(view, [street, crossing], { light: 0, x: phone() ? 0.56 : 0.55, y: 0.3, zoom: phone() ? 1.04 : 1.12 })
  if (!root.isConnected) return
  const eyes = [0.57, 0.661].map((x, i) => p.warp({ x, y: 0.231 - i * 0.011, w: 0.036, h: 0.036 }))
  const mouth = p.warp({ x: 0.632, y: 0.323, w: 0.042, h: 0.032 })
  const blink = async () => (eyes.forEach((e) => (e.squash = 7)), await wait(130), eyes.forEach((e) => (e.squash = 1)))
  const say = async (text: string, id = '', rest = 350) => {
    const over = talk(root, mouth)
    await s.say('kai', text, id, 0)
    over()
    await wait(rest)
  }
  await p.to({ light: 1 }, 1100)
  await s.say('', tr('Montag, 7:00 Uhr. Noch 40.000 Stunden.', 'Monday, 7 a.m. 40,000 hours to go.'), '', 500)
  void blink()
  await say(tr('Wo ist der Knopf?', 'Where is the button?'), '', 900)
  const now = crop(1)
  await p.to({ x: (now.x + now.w / 2) / PW, y: (now.y + now.h / 2) / PH, zoom: Math.min(PW / now.w, PH / now.h) }, 1600)

  const e = html(`<div class="gr-road"><canvas></canvas><img class="gr-hand" alt="" src="/scene/end-gericht-hand.webp"></div>`)
  const c = $('canvas', e) as unknown as HTMLCanvasElement
  const hand = $('.gr-hand', e)
  const [bare, full] = await Promise.all(['/scene/end-gericht-3-arm.webp', crossing.src].map(async (src) => {
    const i = new Image()
    i.src = src
    await i.decode().catch(() => {})
    return i
  }))
  if (!root.isConnected) return
  const k = Math.min(devicePixelRatio, 2)
  ;[c.width, c.height] = [W * k, H * k]
  const g = c.getContext('2d')!
  // The road, as big as the photograph. Paint is the photograph itself, brushed back in.
  const road = document.createElement('canvas')
  ;[road.width, road.height] = [PW, PH]
  const m = road.getContext('2d')!
  const pic = document.createElement('canvas')
  ;[pic.width, pic.height] = [PW, PH]
  if (bare.naturalWidth) m.drawImage(bare, 0, 0, PW, PH)
  const f = pic.getContext('2d')!
  if (full.naturalWidth) f.drawImage(full, 0, 0, PW, PH)
  if (bare.naturalWidth) {
    // The brush in the photograph must not be painted onto the road.
    f.beginPath()
    for (const [x, y] of [[500, 560], [760, 370], [870, 370], [870, 480], [710, 745], [674, 806], [545, 806], [520, 740]]) f.lineTo(x, y)
    f.clip()
    f.drawImage(bare, 0, 0, PW, PH)
    // It also hides the end of the second stripe. That grows on from the paint before it, with a ragged edge.
    f.beginPath()
    for (const [x, y] of [[500, 830], [536, 809], [553, 799], [566, 801], [590, 786], [612, 788], [628, 776], [647, 781], [655, 794], [651, 803], [664, 812], [655, 830]]) f.lineTo(x, y)
    f.clip()
    f.drawImage(full, 140, -52, PW, PH)
  }
  m.fillStyle = m.createPattern(pic, 'no-repeat')!
  const size = 52 // half the width of the brush
  /** Bristles: many short strokes next to each other, some of them dry. */
  const dab = (x: number, y: number, a: number) => {
    const [cos, sin] = [Math.cos(a), Math.sin(a)]
    for (let i = -10; i <= 10; i++) {
      m.globalAlpha = Math.random() < 0.12 ? 0.15 : 0.9
      const [u, v, l, b] = [-9 - Math.random() * 9, (i / 10) * size + Math.random() * 3, 20 + Math.random() * 12, size / 8]
      m.beginPath()
      for (const [q, r] of [[u, v], [u + l, v], [u + l, v + b], [u, v + b]]) m.lineTo(x + q * cos - r * sin, y + q * sin + r * cos)
      m.fill()
    }
  }
  const fill = ([a, b, c2, d]: number[][]) => {
    for (let v = 0; v <= 1; v += 0.2) for (let u = 0; u <= 1; u += 0.03) {
      const [l, r] = [[a[0] + (d[0] - a[0]) * v, a[1] + (d[1] - a[1]) * v], [b[0] + (c2[0] - b[0]) * v, b[1] + (c2[1] - b[1]) * v]]
      dab(l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u, -0.3)
    }
  }
  fill(stripes[0])
  let goal: number[][] | undefined
  view.append(e)
  const at = { x: 610, y: 820, vx: 0, vy: 0 }
  const to = { x: at.x, y: at.y, on: false }
  let aim = now
  let led = true
  let time = 0
  const inside = (q: number[][], x: number, y: number) => q.reduce((hit, [ax, ay], i) => {
    const [bx, by] = q[(i + 1) % 4]
    return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit
  }, false)
  let bare_: number[][] = []
  let all = 1
  let finished = () => {}
  void frames((dt) => {
    if (!e.isConnected) return true
    time += dt
    for (const n of ['x', 'y'] as const) now[n] += (aim[n] - now[n]) * Math.min(1, dt * 3)
    const z = W / now.w
    // He pulls a little in every direction. With reduced motion he does not tremble.
    const shake = led && to.on && !calm ? 7 : 0
    const [tx, ty] = [to.x + Math.sin(time * 9) * shake, to.y + Math.sin(time * 7.3) * shake * 1.4]
    at.vx += ((tx - at.x) * 60 - at.vx * 13) * dt
    at.vy += ((ty - at.y) * 60 - at.vy * 13) * dt
    const [ox, oy] = [at.x, at.y]
    at.x += at.vx * dt
    at.y += at.vy * dt
    if (to.on) {
      const d = Math.hypot(at.x - ox, at.y - oy)
      const a = Math.atan2(at.y - oy, at.x - ox)
      for (let i = 0; i <= d; i += 7) dab(ox + Math.cos(a) * i, oy + Math.sin(a) * i, d > 0.5 ? a : -0.3)
      bare_ = bare_.filter(([x, y]) => Math.hypot(x - at.x, y - at.y) > size * 1.05)
      if (d > 3 && Math.random() < 0.05) sfx('pinsel', 0.6)
      if (bare_.length < all * 0.14) finished()
    }
    g.setTransform(z * k, 0, 0, z * k, -now.x * z * k, -now.y * z * k)
    g.drawImage(road, 0, 0)
    if (goal) {
      g.setLineDash([12, 11])
      g.lineWidth = 3
      g.strokeStyle = '#ffffffb8'
      g.beginPath()
      for (const [x, y] of goal) g.lineTo(x, y)
      g.closePath()
      g.stroke()
    }
    // The picture of the hand is 320 wide, its bristles end at 63, 438.
    const zoom = z * (wide ? 1.3 : 1.1)
    hand.style.transform = `translate(${(at.x - now.x) * z}px,${(at.y - now.y) * z - (to.on ? 0 : 16)}px) rotate(${Math.max(-12, Math.min(12, at.vx * 0.012))}deg) scale(${zoom}) translate(-63px,-438px)`
  })
  const next = (n: number) => new Promise<void>((ok) => {
    goal = stripes[n]
    aim = crop(n)
    if (led) to.x = Math.max(aim.x + aim.w * 0.2, Math.min(aim.x + aim.w * (wide ? 0.85 : 0.55), to.x))
    bare_ = []
    for (let x = Math.max(0, aim.x); x < aim.x + aim.w; x += 18) for (let y = 600; y < PH; y += 12) if (inside(goal, x, y)) bare_.push([x, y])
    all = Math.max(1, bare_.length)
    finished = () => {
      finished = () => {}
      // What is missing at the edges dries by itself, also outside the picture.
      fill(goal!)
      goal = undefined
      ok()
    }
  })
  // ---- your hand on his
  const follow = (ev: PointerEvent) => {
    const r = e.getBoundingClientRect()
    if (led) Object.assign(to, { x: now.x + ((ev.clientX - r.left) / W) * now.w, y: now.y + ((ev.clientY - r.top) / W) * now.w })
  }
  e.onpointerdown = (ev) => {
    ev.preventDefault()
    follow(ev)
    e.setPointerCapture(ev.pointerId)
    if (led) to.on = true
  }
  e.onpointermove = follow
  e.onpointerup = e.onpointercancel = () => void (led && (to.on = false))
  const keys = (ev: KeyboardEvent) => {
    if (!e.isConnected) return removeEventListener('keydown', keys)
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]
    if (!d || !led) return
    ev.preventDefault()
    Object.assign(to, { x: Math.max(now.x, Math.min(now.x + now.w, to.x + d[0] * 34)), y: Math.max(now.y, Math.min(PH, to.y + d[1] * 20)), on: true })
  }
  addEventListener('keydown', keys)
  s.cue(tr('Führ ihm die Hand. Malt den Streifen aus.', 'Guide his hand. Fill in the stripe.'))
  await next(1)
  s.cue()
  to.on = false
  await s.say('kai', tr('Der ist krumm.', 'It is crooked.'), '', 200)
  await s.say('marlene', tr('Ja.', 'Yes.'), '', 700)
  await s.say('kai', tr('Kann ich mal allein?', 'Can I try it alone?'), '', 300)
  await s.pick(tr('Hand loslassen', 'Let go of his hand'))

  // ---- and he does it alone, slowly
  led = false
  to.on = false
  const [a, b, c2, d] = stripes[2]
  Object.assign(to, { x: (a[0] + b[0]) / 2, y: 850 })
  let over = false
  void next(2).then(() => (over = true))
  await wait(1500)
  to.on = true
  let u = 0
  await frames((dt) => {
    // Towards us along the left side, and back along the right one.
    u += dt / 2.4
    const back = u > 1
    const [v, w] = [back ? 0.76 : 0.24, Math.max(0, back ? 2 - u : u)]
    const [x0, y0, x1, y1] = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, d[0] + (c2[0] - d[0]) * v, 1010]
    Object.assign(to, { x: x0 + (x1 - x0) * w + Math.sin(u * 9) * 5, y: y0 + (y1 - y0) * w })
    return over || u >= 2 || !root.isConnected
  })
  finished()
  to.on = false
  Object.assign(to, { x: 610, y: 820 })
  await wait(900)
  Object.assign(p.now, { mix: 1, x: (now.x + now.w / 2) / PW })
  removeEventListener('keydown', keys)
  await anim(e, [{ opacity: 1 }, { opacity: 0 }], 600)
  e.remove()
  void p.to({ x: phone() ? 0.56 : 0.5, y: 0.42, zoom: 1.04 }, 3600)
  await wait(2300)
  void blink()
  await s.say('marlene', tr('Der letzte ist gut.', 'The last one is good.'), 'b-gr-letzte', 1300)
  void blink()
  await say(tr('Noch einen.', 'One more.'), '', 900)
  s.cue(tr('Noch 39.998 Stunden.', '39,998 hours to go.'))
  await wait(2300)
  s.cue()
  await p.to({ light: 0 }, 1200)
  await wait(300)
}
