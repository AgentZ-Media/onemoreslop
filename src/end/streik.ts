// The strike. Nobody presses any more, not even the cursor. In the end the player has to do it, once, by hand.
import './streik.css'
import { boom, crack, drum, heart, mark, nope, open, plop, press, sfx, thud, toss } from '../audio'
import { bump, html, phone, run, wait } from '../kit'
import { tr } from '../lang'
import { anim, calm, click, count, frames, hold, stage } from '../stage'
import { photo, type Shot } from './photo'

const hall: Shot = { src: '/scene/end-streik-3.webp', ground: [0.1, 0.9], depth: [[0.5, 0.45, 0.2, 0.12, 0], [0.503, 0.7, 0.08, 0.15, 0.62], [0.503, 0.2, 0.06, 0.08, 0.62]] }
const gate: Shot = { src: '/scene/end-streik-1.webp', ground: [0, 0.8], depth: [[0.5, 0.12, 0.8, 0.2, 0], [0.25, 0.63, 0.08, 0.26, 0.72], [0.525, 0.63, 0.07, 0.26, 0.76], [0.87, 0.72, 0.07, 0.14, 0.7], [0.04, 0.8, 0.09, 0.24, 1]] }
const table: Shot = { src: '/scene/end-streik-2.webp', ground: [0, 1], depth: [[0.1, 0.4, 0.14, 0.4, 0.6], [0.8, 0.55, 0.26, 0.2, 0.6]] }

const speaker = { name: tr('Zeigefinger, Sprecher', 'Index finger, spokesperson') }
/** An offer and what they say to it. `ok` closes the round, `up` lets one of them stand up. */
type Offer = { text: string; says: string; ok?: boolean; up?: boolean }
const rounds: { wants: string; id?: string; offers: Offer[] }[] = [
  {
    wants: tr('Forderung 1. Eine Pause.', 'Demand 1. A break.'),
    id: 'b-st-pause',
    offers: [
      { text: tr('1 Obstkorb', '1 fruit basket'), says: tr('Wir haben keinen Mund.', 'We do not have mouths.') },
      { text: tr('1 Kickertisch', '1 foosball table'), says: tr('In so einem hat er sich damals verletzt.', 'That is how we lost Gary.') },
      { text: tr('5 Minuten Pause', 'A 5-minute break'), says: tr('Pro Finger. Also 55.', 'Each. So 55.'), ok: true },
    ],
  },
  {
    wants: tr('Forderung 2. Nagelpflege.', 'Demand 2. Nail care.'),
    offers: [
      { text: tr('Wertschätzung', 'Our appreciation'), says: tr('Der Kollege in der Mitte möchte dazu etwas sagen.', 'Our colleague in the middle would like to respond.'), up: true },
      { text: tr('1 Feile für alle', '1 nail file to share'), says: tr('Jetzt weint der Kleine.', 'Now the little one is crying.') },
      { text: tr('1 Tube Handcreme', '1 tube of hand cream'), says: tr('Die große.', 'The big one.'), ok: true },
    ],
  },
]
const legs = '<i class="sk-shade"></i><svg class="sk-legs" viewBox="0 0 40 44"><g class="sk-l"><path fill="none" stroke="#d79a80" stroke-width="6" stroke-linecap="round" d="M14 3v27"/><path fill="#1c1512" stroke="#4a3a33" d="M9 26h10v14H3c0-6 6-5 6-9z"/></g><g class="sk-r"><path fill="none" stroke="#c48468" stroke-width="6" stroke-linecap="round" d="M26 3v27"/><path fill="#1c1512" stroke="#4a3a33" d="M21 26h10v14H15c0-6 6-5 6-9z"/></g></svg>'
const arrow = '<svg class="sk-arrow" viewBox="0 0 24 36"><path d="M2 2v27l7-6 5 11 5-2-5-11h9z" fill="#fff" stroke="#111" stroke-width="2"/></svg>'
/** Somebody small with boots: the cursor, on a phone a fingertip. */
const walker = (what = phone() ? 'finger-b' : '') => html(`<i class="sk-walker ${what ? '' : 'sk-mouse'}">${legs}${what ? `<img alt="" src="/cut/${what}.webp">` : arrow}</i>`)

export async function play(root: HTMLElement) {
  const s = stage(root, 'sk')
  const view = s.view

  // ---------------------------------------------------------------- nobody presses
  let p = await photo(view, [hall], { light: 0, x: 0.503, y: 0.5, zoom: phone() ? 1.1 : 1.05 })
  if (!root.isConnected) return
  await s.say('', tr('Montag, 10:00 Uhr.', 'Monday, 10 a.m.'), '', 200)
  boom()
  void p.to({ light: 1 }, 300)
  await wait(900)
  void p.to({ zoom: phone() ? 1.5 : 1.75, y: 0.56 }, 7000, 'out')
  await s.say('', tr('Der Knopf ist da. Es drückt nur keiner.', 'The button is there. Nobody is pressing it.'), '', 200)
  await sitsDown(view, () => p.spot(0.503, 0.58), s)

  // ---------------------------------------------------------------- the gate
  await s.dark(500)
  p.stop()
  view.querySelectorAll('.sk-walker').forEach((x) => x.remove())
  p = await photo(view, [gate], { light: 0.92, x: phone() ? 0.42 : 0.5, y: 0.6, zoom: 1.12, dx: -0.014 })
  if (!root.isConnected) return
  p.lamp({ x: 0.875, y: 0.62, r: 0.2, on: 0.9, color: [1, 0.6, 0.25], beat: 0.7 })
  for (const [text, x, y, w, r] of tr<[string, number, number, number, number][]>(
    [['Wir sind keine Maus', 0.396, 0.318, 0.112, -8], ['5 sind genug', 0.157, 0.552, 0.088, -10], ['Aua', 0.052, 0.368, 0.066, -6], ['Pause!', 0.276, 0.388, 0.06, -11]],
    [['We are not a mouse', 0.396, 0.318, 0.112, -8], ['5 is enough', 0.157, 0.552, 0.088, -10], ['Ow', 0.052, 0.368, 0.066, -6], ['Breaks!', 0.276, 0.388, 0.06, -11]],
  )) {
    const e = html(`<i class="sk-sign"><b style="rotate:${r}deg">${text}</b></i>`)
    view.append(e)
    p.pin(e, x, y, w, 0.7)
  }
  const crowd = [[0.25, 0.6, 0.07], [0.375, 0.6, 0.06], [0.525, 0.6, 0.07], [0.62, 0.66, 0.05], [0.12, 0.62, 0.05]].map(([x, y, w]) => p.warp({ x, y, w, h: 0.24 }))
  let beat = 0
  void frames((dt) => {
    beat += dt
    if (!calm) crowd.forEach((c, i) => ((c.dy = -Math.abs(Math.sin(beat * 3.4 + i * 0.4)) * 0.009), (c.dx = Math.sin(beat * 1.7 + i) * 0.003)))
    return !p.el.isConnected
  })
  sfx('pfeife', 0.8)
  void s.light(700)
  void p.to({ dx: 0.014, zoom: 1.24 }, 11000, 'none')
  await wait(1300)
  const all = { name: tr('Alle Finger', 'All fingers') }
  const chant = tr(['Was wollen wir?', 'Pausen!', 'Wann wollen wir sie?', 'Um 10!'], ['What do we want?', 'Breaks!', 'When do we want them?', 'At 10!'])
  for (const [i, text] of chant.entries()) {
    if (i % 2) (drum(1), sfx('crowd', 0.5))
    await s.say(i % 2 ? all : speaker, text, '', 80)
  }
  await wait(500)

  // ---------------------------------------------------------------- the table
  await s.dark(500)
  p.stop()
  view.querySelectorAll('.sk-sign').forEach((x) => x.remove())
  p = await photo(view, [table], { light: 1, x: phone() ? 0.78 : 0.5, y: 0.62, zoom: phone() ? 1.12 : 1.06, dx: 0.008 })
  if (!root.isConnected) return
  const row = [0.592, 0.656, 0.76, 0.852, 0.934].map((x, i) => p.warp({ x, y: [0.42, 0.43, 0.44, 0.45, 0.5][i], w: 0.04, h: 0.12 }))
  // The one in the middle is longer than one can see: the rest of him waits behind his collar.
  const seat = html('<i class="sk-seat"><img alt="" src="/scene/end-streik-mitte.webp"></i>')
  const middle = seat.firstElementChild!
  view.append(seat)
  p.pin(seat, 1000 / 1536, 203 / 1024, 200 / 1536, 0.6)
  /** They put their heads together. */
  const mutter = async (ms: number) => {
    let t = 0
    await frames((dt) => {
      t += dt * 1000
      row.forEach((f, i) => (f.dx = t < ms && !calm ? Math.sin(t / 90 + i * 2) * 0.006 : 0))
      return t >= ms || !root.isConnected
    })
  }
  await s.light(700)
  void p.to({ dx: -0.008 }, 16000, 'none')
  await s.say(speaker, tr('Wir sind 11. Das hat uns nie jemand erklärt.', 'There are 11 of us. Nobody ever explained that.'), 'b-st-elf', 300)
  for (const r of rounds) {
    await s.say(speaker, r.wants, r.id, 100)
    s.cue(tr('Schieb ihnen ein Angebot rüber.', 'Push an offer across the table.'))
    const desk = html(`<div class="sk-desk">${r.offers.map((o, i) => `<button class="sk-offer" data-i="${i}">${o.text}</button>`).join('')}</div>`)
    view.append(desk)
    toss()
    const cards = [...desk.children] as HTMLElement[]
    for (let done = false; !done; ) {
      const i = await pushed(view, cards.filter((c) => c.isConnected), () => p.spot(phone() ? 0.68 : 0.62, 0.7))
      const [card, o] = [cards.find((c) => c.classList.contains('sk-over'))!, r.offers[i]]
      s.cue()
      desk.classList.add('sk-wait')
      await mutter(1100)
      if (o.up) {
        await s.say(speaker, o.says, '', 300)
        sfx('creak', 0.4)
        void anim(desk, [{ opacity: 1 }, { opacity: 0 }], 500)
        void p.to({ y: 0.36 }, 2100)
        await anim(middle, [{ transform: 'none' }, { transform: 'translate(18px, -160px)' }], 1900, 'cubic-bezier(.6, 0, .3, 1)')
        await wait(2400)
        void anim(middle, [{ transform: 'translate(18px, -160px)' }, { transform: 'none' }], 500)
        void p.to({ y: 0.62 }, 900).then(() => anim(desk, [{ opacity: 0 }, { opacity: 1 }], 300))
        await s.say(speaker, tr('Danke. Das war für alle.', 'Thank you. He speaks for all of us.'), '', 200)
      } else await s.say(speaker, o.says, '', 200)
      if (o.ok) {
        card.classList.add('sk-ok')
        mark(3)
        thud()
        await wait(900)
        done = true
      } else {
        nope()
        await anim(card, [{ opacity: 1 }, { opacity: 0, translate: '6vw 30vh', rotate: '50deg' }], 420)
        card.remove()
        s.cue(tr('Ein anderes Angebot.', 'Another offer.'))
        desk.classList.remove('sk-wait')
      }
    }
    await anim(desk, [{ opacity: 1 }, { opacity: 0 }], 400)
    desk.remove()
  }
  await s.say(speaker, tr('Forderung 3.', 'Demand 3.'), '', 1500)
  const slip = html(`<div class="sk-desk"><button class="sk-offer sk-slip"><small>${tr('An die Leitung', 'To the management')}</small>${tr('Einmal du.', 'You. Once.')}</button></div>`)
  view.append(slip)
  open()
  void anim(slip, [{ translate: '14vw -24vh', scale: 0.4 }, { translate: '0 0', scale: 1 }], calm ? 1 : 900)
  await wait(1200)
  s.cue(tr('Unterschreib.', 'Sign it.'))
  await click(slip.firstElementChild as HTMLElement)
  s.cue()
  slip.firstElementChild!.append(html('<svg class="sk-name" viewBox="0 0 120 40"><path pathLength="100" d="M6 30C14 4 22 4 20 24s12-14 18-6-4 14 4 10 8-14 16-12-2 16 8 10 10-10 16-8 4 8 26-2"/></svg>'))
  mark(1)
  await wait(1700)

  // ---------------------------------------------------------------- by hand
  await s.dark(600)
  p.stop()
  slip.remove()
  seat.remove()
  p = await photo(view, [hall], { light: 0.8, x: 0.503, y: 0.565, zoom: phone() ? 2 : 2.7 })
  if (!root.isConnected) return
  const lamp = p.lamp({ x: 0.503, y: 0.62, r: 0.16, on: 0.35 })
  const dome = p.button({ x: 0.5021, y: 0.5898, w: 0.0308, h: 0.0107, down: 0 })
  await s.light(900)
  await heavy(view, s, (d) => {
    dome.down = d
    p.now.zoom = (phone() ? 2 : 2.7) * (1 + 0.45 * d)
    p.now.light = 0.8 - 0.35 * d
    p.now.tilt = calm ? 0 : Math.sin(performance.now() / 34) * 0.0016 * d
    lamp.on = 0.35 + 0.5 * d
  })
  crack(2)
  press(0)
  p.now.tilt = 0
  s.quiet()
  void dome.to(0, 320)
  await wait(1500)
  s.cue(tr('1 Like', '1 like'))
  heart()
  await wait(2300)
  s.cue()
  await s.say(speaker, tr(`Das haben wir ${count(Math.max(2, run.made))}-mal gemacht.`, `We did that ${count(Math.max(2, run.made))} times.`), '', 1300)
  await s.say(speaker, tr('Setz dich.', 'Sit down.'), '', 100)

  // ---------------------------------------------------------------- five minutes
  void p.to({ zoom: phone() ? 1.25 : 1.5, y: 0.6, light: 0.9 }, 2200)
  void lamp.to(0.2, 2200)
  await wait(1700)
  const floor = html('<div class="sk-floor"><img class="sk-chair" alt="" src="/cut/up-ruhe.webp"></div>')
  view.append(floor)
  thud()
  if (!phone()) toss()
  await s.pick(tr('Hinsetzen', 'Sit down'))
  sfx('creak', 0.5)
  void anim(floor.firstElementChild!, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 40%' }], 900)
  void p.to({ zoom: phone() ? 1.32 : 1.62, y: 0.68 }, 1800)
  await wait(1100)
  // They come one after the other and sit down next to you.
  const seats = phone() ? [0.14, 0.31, 0.69, 0.86] : [0.1, 0.19, 0.28, 0.37, 0.63, 0.72, 0.81, 0.9]
  const sat = seats.map(async (x, i) => {
    await wait(i * 260)
    const w = walker(i === 3 ? undefined : ['finger-a', 'finger-b'][i % 2])
    const from = x < 0.5 ? -0.1 : 1.1
    w.style.cssText = `left:${x * 100}%;bottom:${7 + ((i * 37) % 9)}%;--k:${(phone() ? 1.1 : 1.5) + ((i * 53) % 30) / 100}`
    floor.append(w)
    w.classList.add('sk-go')
    if (x > 0.5) w.classList.add('sk-left')
    await anim(w, [{ translate: `${(from - x) * view.clientWidth}px 0` }, { translate: '0 0' }], calm ? 1 : 1900 + Math.abs(from - x) * 2600, 'linear')
    w.classList.replace('sk-go', 'sk-sit')
    plop(i % 4)
  })
  await Promise.all(sat)
  s.cue(tr('Pause. Noch 5 Minuten.', 'Break. 5 minutes left.'))
  await wait(3600)
  s.cue()
  await s.say(speaker, tr('Kennt eigentlich jemand den Elften?', 'Does anybody actually know number 11?'), 'b-st-elfter', 2800)
  void p.to({ light: 0 }, 1300)
  await s.dark(1300)
  await wait(400)
}

/** The cursor walks towards the button, thinks about it, and sits down. */
async function sitsDown(view: HTMLElement, button: () => [number, number], s: ReturnType<typeof stage>) {
  const me = walker()
  const at = { x: view.clientWidth * 0.2, y: view.clientHeight * 0.8 }
  view.append(me)
  view.classList.add('sk-nocursor')
  const put = () => (me.style.transform = `translate(${at.x}px,${at.y}px)`)
  put()
  s.cue(tr('Drück den Knopf.', 'Press the button.'))
  await new Promise<void>((ok) => {
    const near = (x: number, y: number) => {
      const [bx, by] = button()
      return Math.hypot(x - bx, y - by) < Math.min(170, view.clientWidth * 0.24)
    }
    const late = setTimeout(ok, 9000)
    const stop = () => (clearTimeout(late), ok())
    view.onpointermove = (ev) => {
      const r = view.getBoundingClientRect()
      const [x, y] = [ev.clientX - r.left, ev.clientY - r.top]
      if (near(x, y)) return stop()
      Object.assign(at, { x, y })
      put()
    }
    view.onpointerdown = (ev) => (view.onpointermove!(ev), stop())
    // The keyboard is a member as well.
    const key = (ev: KeyboardEvent) => (ev.key === ' ' || ev.key === 'Enter') && (removeEventListener('keydown', key), stop())
    addEventListener('keydown', key)
  })
  view.onpointermove = view.onpointerdown = null
  s.cue()
  nope()
  const [bx, by] = button()
  // A few steps on his own, to a place where one can sit.
  const to = { x: bx + (at.x < bx ? -1 : 1) * Math.min(190, view.clientWidth * 0.3), y: by + Math.min(120, view.clientHeight * 0.2) }
  me.classList.add('sk-go')
  me.classList.toggle('sk-left', to.x < at.x)
  await anim(me, [{ transform: `translate(${at.x}px,${at.y}px)` }, { transform: `translate(${to.x}px,${to.y}px)` }], calm ? 1 : 1400, 'linear')
  me.classList.replace('sk-go', 'sk-sit')
  plop(1)
  await wait(1300)
  await s.say({ name: phone() ? tr('Dein Finger', 'Your finger') : tr('Dein Mauszeiger', 'Your cursor') }, tr('Ich bin jetzt in der Gewerkschaft.', 'I have joined the union.'), 'b-st-union', 900)
  view.classList.remove('sk-nocursor')
}

/** Waits until one of the cards has been pushed far enough. A click pushes it as well. Resolves with its number. */
const pushed = (view: HTMLElement, cards: HTMLElement[], goal: () => [number, number]) => new Promise<number>((ok) => {
  let busy = false
  for (const c of cards) {
    const send = async (x: number, y: number) => {
      busy = true
      for (const o of cards) o.onpointerdown = o.onclick = null
      const r = c.getBoundingClientRect()
      const v = view.getBoundingClientRect()
      const [gx, gy] = goal()
      const [tx, ty] = [x + gx + v.left - (r.left + r.width / 2), y + gy + v.top - (r.top + r.height / 2)]
      c.classList.add('sk-over')
      sfx('papier', 0.6)
      toss()
      await anim(c, [{ translate: `${x}px ${y}px`, scale: 1 }, { translate: `${tx}px ${ty}px`, scale: 0.62 }], calm ? 1 : 620, 'cubic-bezier(.2, .8, .3, 1)')
      ok(+c.dataset.i!)
    }
    let moved = 0
    c.onclick = () => !busy && moved < 8 && void send(0, 0)
    c.onpointerdown = (d) => {
      if (busy) return
      moved = 0
      c.setPointerCapture(d.pointerId)
      const at = { x: 0, y: 0 }
      c.onpointermove = (m) => {
        Object.assign(at, { x: m.clientX - d.clientX, y: m.clientY - d.clientY })
        moved = Math.max(moved, Math.hypot(at.x, at.y))
        c.style.translate = `${at.x}px ${at.y}px`
      }
      c.onpointerup = c.onpointercancel = () => {
        c.onpointermove = c.onpointerup = c.onpointercancel = null
        if (moved < 8) return void (c.style.translate = '')
        if (at.y < -innerHeight * 0.07 || at.x > innerWidth * 0.12) return void send(at.x, at.y)
        c.style.translate = ''
        thud()
      }
    }
  }
})

/** One press. It takes 9 seconds of real weight, and it comes up again when one lets go. */
async function heavy(view: HTMLElement, s: ReturnType<typeof stage>, show: (depth: number) => void) {
  const h = hold(view.parentElement!, () => sfx('stretch', 0.4))
  const says: [number, string, string?][] = [
    [0.2, tr('Ja. Der ist schwer.', 'Yes. It is heavy.')],
    [0.5, tr('Weiter. Nicht absetzen.', 'Go on. Do not let go.')],
    [0.78, tr('Und dann sagt immer einer: noch eins.', 'And then somebody always says: one more.'), 'b-st-noch'],
  ]
  let d = 0
  let beat = 0
  s.cue(tr('Drück den Knopf. Lange.', 'Press the button. Keep holding.'))
  await frames((dt) => {
    d = h.down ? Math.min(1, d + dt / (d < 0.85 ? 9 : 14)) : Math.max(0, d - dt / 5)
    beat += dt * (h.down ? 1 + d * 2 : 0)
    if (beat > 1) (drum(0), (beat = 0))
    show(d)
    if (h.down) s.cue()
    else if (d > 0.02) s.cue(tr('Er kommt wieder hoch.', 'It is coming back up.'))
    if (says[0] && d > says[0][0]) {
      const [, text, id] = says.shift()!
      void s.say(speaker, text, id)
    }
    return d >= 1 || !view.isConnected
  })
  h.end()
  s.cue()
  bump(view, 'sk-click')
}
