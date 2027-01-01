// Outside. The game asks for the one thing it cannot do itself. It only goes on once somebody was really gone:
// tab left, phone locked, or hands off for a whole minute. All of it is measured with the clock, nothing is pretended.
import './aus.css'
import { hush, music, sfx } from '../audio'
import { html, phone, run, speed, wait } from '../kit'
import { lang, tr } from '../lang'
import { anim, calm, count, during, frames, stage } from '../stage'
import { photo, type Shot } from './photo'

const depth: Shot['depth'] = [[0.52, 0.42, 0.13, 0.42, 0.12], [0.52, 0.5, 0.1, 0.24, 0.3], [0.13, 0.5, 0.14, 0.5, 0.95], [0.72, 0.45, 0.06, 0.5, 0.5], [0.9, 0.5, 0.12, 0.6, 0.9]]
const door: Shot = { src: '/scene/end-aus-1.webp', ground: [0.4, 0.8], depth }
const gone: Shot = { src: '/scene/end-aus-1-leer.webp', ground: [0.4, 0.8], depth }
const grass: Shot = { src: '/scene/end-aus-2.webp', ground: [0, 1], depth: [[0.27, 0.4, 0.12, 0.45, 0.8], [0.5, 0.4, 0.12, 0.35, 0.6], [0.78, 0.28, 0.13, 0.12, 0.2]] }
const snail: Shot = { src: '/scene/end-aus-3.webp', ground: [0, 1], depth: [[0.55, 0.6, 0.45, 0.14, 0.6], [0.08, 0.35, 0.16, 0.4, 0.8], [0.7, 0.2, 0.3, 0.2, 0]] }

/** This long, in seconds. A minute is a minute. */
const need = 60 / speed

export async function play(root: HTMLElement) {
  const s = stage(root, 'au')
  const view = s.view
  const home = { x: 0.52, y: 0.47, zoom: 1.03 }
  const p = await photo(view, [door, gone], { ...home, light: 0, focus: 0.5 })
  const far = await photo(view, [grass, snail], { light: 1, x: phone() ? 0.34 : 0.5, y: 0.55, zoom: 1.08, focus: 0.6 })
  if (!root.isConnected) return
  far.el.style.opacity = '0'
  p.el.after(far.el)
  // She breathes, and now and then an ear moves.
  const ear = p.warp({ x: 0.472, y: 0.315, w: 0.035, h: 0.05 })
  const nose = p.warp({ x: 0.532, y: 0.36, w: 0.07, h: 0.12 })
  let t = 0
  void frames((dt) => {
    if (!root.isConnected) return true
    t += dt
    if (calm) return
    const flick = Math.max(0, Math.sin(t * 0.9) - 0.9) * 10
    ear.dy = Math.sin(t * 26) * 0.012 * flick
    nose.dx = Math.sin(t * 0.7) * 0.0022
    nose.dy = Math.sin(t * 1.3) * 0.0016
    p.now.dx = Math.sin(t * 0.23) * 0.006
    far.now.dx = Math.sin(t * 0.21) * 0.012
  })

  // ---------------------------------------------------------------- a serious request
  const now = new Date()
  const day = now.toLocaleDateString(lang, { weekday: 'long' })
  const time = now.toLocaleTimeString(lang, { hour: 'numeric', minute: '2-digit' })
  await wait(900)
  await s.say('', tr(`Es ist ${day}, ${time} Uhr.`, `It is ${day}, ${time}.`), '', 700)
  const made = Math.max(2, run.made)
  await s.say('', tr(`Wir haben dir ${count(made)} Bilder gezeigt. Keins davon hat gerochen.`, `We showed you ${count(made)} pictures. Not one of them had a smell.`), '', 900)
  void music('/sfx/draussen.mp3', 0.35)
  hush(false)
  void p.to({ light: 1 }, 4200)
  await wait(3000)
  await s.say('', tr('Geh bitte raus. 1 Minute reicht.', 'Please go outside. 1 minute will do.'), 'b-au-raus', 500)
  void p.to({ zoom: phone() ? 1.7 : 2, y: 0.4, x: 0.535 }, 3000)
  await wait(2500)
  await s.say('', tr('Du wirst erwartet.', 'Somebody is waiting for you.'), '', 700)
  void p.to(home, 2200)

  // ---------------------------------------------------------------- one minute
  await minute()
  if (!root.isConnected) return

  /** Resolves after a whole minute away. Whoever comes back too early hears how long it was. */
  function minute() {
    const name = document.title
    const how = phone() ? tr('Sperr das Handy. Oder fass es 1 Minute nicht an.', 'Lock your phone. Or do not touch it for 1 minute.') : tr('Verlass diesen Tab. Oder fass 1 Minute nichts an.', 'Leave this tab. Or touch nothing for 1 minute.')
    const again = [tr('Noch mal.', 'Try again.'), tr('Sie wartet noch.', 'She is still waiting.'), tr('Sie hat Zeit.', 'She has time.')]
    let since = Date.now()
    let left = 0
    let tries = 0
    let part = 0
    let telling = false
    let over = false
    s.cue(how)
    return new Promise<void>((ok) => {
      const seconds = () => (Date.now() - since) / 1000
      /** The slow film for those who sit still: closer to the door, through the wet grass, a snail. */
      const scene = (n: number) => {
        if (n === part) return
        part = n
        const from = Number(getComputedStyle(far.el).opacity)
        if (n < 2) void anim(far.el, [{ opacity: from }, { opacity: 0 }], n ? 1800 : 700)
        if (n === 0) void p.to(home, 900)
        if (n === 1) void p.to({ zoom: 1.75, y: 0.45, x: 0.525 }, 19_000, 'none')
        if (n === 2) {
          far.to({ mix: 0, x: phone() ? 0.3 : 0.46, y: 0.6, zoom: 1.3 })
          void far.to({ x: phone() ? 0.72 : 0.56, y: 0.42, zoom: 1.12 }, 21_000, 'none')
          void anim(far.el, [{ opacity: from }, { opacity: 1 }], 2600)
        }
        if (n === 3) {
          void far.to({ mix: 1 }, 2600)
          void far.to({ x: phone() ? 0.5 : 0.6, y: 0.52, zoom: 1.35 }, 2600)
        }
      }
      const early = async (n: number) => {
        scene(0)
        if (telling) return
        telling = true
        s.cue()
        await s.say('', n === 1 ? tr('Das war 1 Sekunde.', 'That was 1 second.') : tr(`Das waren ${n} Sekunden.`, `That was ${n} seconds.`), '', 100)
        if (over) return
        await s.say('', again[Math.min(tries++, again.length - 1)], '', 200)
        telling = false
        if (!over) s.cue(how)
      }
      const end = () => {
        over = true
        for (const [k, f] of Object.entries(on)) removeEventListener(k, f as EventListener)
        document.removeEventListener('visibilitychange', seen)
        document.title = name
        s.cue()
        s.quiet()
        ok()
      }
      let [mx, my] = [-1, -1]
      const touched = () => {
        if (document.hidden) return
        const n = Math.floor(seconds())
        since = Date.now()
        // The last little moves of a hand that is just letting go do not count as coming back.
        if (n >= 4 && n < need) void early(n)
      }
      const on = {
        pointerdown: touched,
        keydown: touched,
        wheel: touched,
        pointermove: (e: PointerEvent) => {
          // A table that shakes is not a hand.
          if (mx < 0 || Math.hypot(e.clientX - mx, e.clientY - my) > 6) (mx = e.clientX), (my = e.clientY), touched()
        },
      }
      const seen = () => {
        if (document.hidden) {
          left = Date.now()
          document.title = tr('Lass dir Zeit.', 'Take your time.')
          return
        }
        document.title = name
        const n = Math.floor((Date.now() - left) / 1000)
        since = Date.now()
        mx = -1
        if (n >= need) end()
        else void early(n)
      }
      for (const [k, f] of Object.entries(on)) addEventListener(k, f as EventListener, { passive: true })
      document.addEventListener('visibilitychange', seen)
      void frames(() => {
        if (over) return true
        if (!root.isConnected) return end(), true
        if (document.hidden) return
        const n = seconds()
        if (n >= need) return end(), true
        if (telling) return
        if (n > need * 0.1) s.cue()
        else if (n < 1) s.cue(how)
        scene(n > need * 0.7 ? 3 : n > need * 0.37 ? 2 : n > need * 0.1 ? 1 : 0)
      })
    })
  }

  // ---------------------------------------------------------------- back inside
  await s.dark(900)
  far.stop()
  // A glide and not a jump, because it takes over from whatever the camera was still doing.
  await p.to({ x: 0.52, y: 0.6, zoom: phone() ? 1.02 : 1.08, mix: 1, light: 0.95 }, 60)
  const floor = html('<i class="au-floor"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></i>')
  view.append(floor)
  // From the path over the doorstep to the lower edge of the picture.
  p.pin(floor, 0.36, 0.72, 0.3, 0.5)
  await wait(700)
  await s.light(1600)
  await wait(1400)
  void p.to({ zoom: phone() ? 1.6 : 1.65, y: 0.86, x: 0.51 }, 5200)
  await wait(700)
  const marks = floor.querySelector('svg')!
  for (const m of steps) {
    marks.insertAdjacentHTML('beforeend', m.hoof ? hoof(m.x, m.y, m.s) : foot(m.x, m.y, m.s, m.left))
    void sfx('tapp', m.hoof ? 0.9 : 0.5)
    await wait(m.hoof ? 260 : 420)
    if (!root.isConnected) return
  }
  await wait(2000)
  await s.say('', tr('Sie bleibt zum Essen.', 'She is staying for dinner.'), 'b-au-essen', 3000)
  void music('')
  await during(1800, (q) => {
    p.now.light = 0.95 * (1 - q)
    floor.style.opacity = String(1 - q)
  })
  p.stop()
}

// ---------------------------------------------------------------- what the two leave behind
type Step = { x: number; y: number; s: number; left?: boolean; hoof?: boolean }
/** First the bare feet, then somebody heavier. Further down is nearer, so everything grows. */
const steps: Step[] = [
  ...[5, 19, 37, 58, 82].map((y, i) => ({ x: 50 + (i % 2 ? 6 : -6) * (0.6 + y / 90), y, s: 0.55 + y / 110, left: i % 2 === 0 })),
  ...[10, 29, 50, 76].flatMap((y, i) => [-1, 1].map((d) => ({ x: 50 + d * (17 + y / 6) + (i % 2 ? 2 : -2), y: y + d * 2, s: 0.55 + y / 100, hoof: true }))),
]
const foot = (x: number, y: number, s: number, left?: boolean) => `<g class="au-wet" style="transform:translate(${x}px,${y}px) scale(${(left ? 1 : -1) * s * 0.14},${-s * 0.105})"><path d="M-14 58c-14-4-17-22-12-44 3-14 1-28-5-46-6-20 6-34 24-32 20 2 27 18 24 38-3 18 1 30 4 46 4 22-12 44-35 38z"/><ellipse cx="17" cy="-82" rx="11" ry="14"/><ellipse cx="-3" cy="-82" rx="8" ry="10"/><ellipse cx="-19" cy="-77" rx="7" ry="9"/><ellipse cx="-32" cy="-68" rx="6" ry="8"/><ellipse cx="-42" cy="-56" rx="5" ry="7"/></g>`
const hoof = (x: number, y: number, s: number) => `<g class="au-wet" style="transform:translate(${x}px,${y}px) scale(${s * 0.16},${s * 0.095})"><path d="M-5-46C-30-40-42-8-34 26c4 18 24 20 28 4 3-24 3-52 1-76zM5-46C30-40 42-8 34 26c-4 18-24 20-28 4-3-24-3-52-1-76z"/></g>`
