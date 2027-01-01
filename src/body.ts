// The body lives here: a mouth that eats and fingers that get bored.
import { burp, crack, drum, plop, pop, slurp } from './audio'
import { $, any, bump, first, game, gift, has, html, rnd, speed, wait } from './kit'
import { tr } from './lang'
import type { Pile } from './pile'

const mouth = $('.mouth')
const layer = $('#fx')
const box = $('.fingers')
export const middle = (e: Element) => {
  const r = e.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2] as const
}
const run = (e: Element, frames: Keyframe[], ms: number, easing = 'ease-in-out') => e.animate(frames, { duration: ms / speed, easing, fill: 'forwards' })

let busy = false
/** The tongue shoots out, sticks to `prey` and brings it home. `prey` is removed or hidden by the caller. */
export async function tongue(prey: HTMLElement) {
  busy = true
  mouth.classList.add('gape')
  mouth.dataset.m = '2'
  await wait(140)
  const [x, y] = middle(mouth)
  const [px, py] = middle(prey)
  const far = Math.hypot(px - x, py - y) + 14
  const turn = Math.atan2(px - x, y - py)
  const t = html(`<img class="tongue" alt="" src="/cut/tongue.webp" style="left:${x}px;top:${y}px;height:${far}px;rotate:${turn}rad">`)
  layer.append(t)
  slurp()
  await run(t, [{ scale: '1 0' }, { scale: '1 1' }], 170, 'cubic-bezier(.2, .8, .3, 1)').finished
  bump(prey, 'stuck')
  await wait(130)
  void run(prey, [{ translate: '0 0', scale: 1 }, { translate: `${x - px}px ${y - py}px`, scale: 0.12 }], 260, 'cubic-bezier(.6, 0, .9, .6)')
  await run(t, [{ scale: '1 1' }, { scale: '1 0' }], 260, 'cubic-bezier(.6, 0, .9, .6)').finished
  t.remove()
  mouth.classList.remove('gape')
  for (const m of [0, 3, 0, 3, 0, 1, 0]) {
    mouth.dataset.m = String(m)
    bump(mouth, 'chew')
    await wait(120)
  }
  mouth.dataset.m = '2'
  burp()
  await wait(380)
  mouth.dataset.m = '0'
  busy = false
}

const meals = tr(['Hm. Von mir.', 'Ich lerne ab jetzt nur noch aus mir selbst.', 'Das war mein Lieblingsbild.', 'Schmeckt wie das letzte.', 'Nachschub, bitte.', 'Eigenes Rezept.'], ['Hm. One of mine.', 'You are what you eat. I am fine with that.', 'That was my favourite.', 'Tastes like the last one.', 'More, please.', 'Family recipe.'])
let eaten = 0
/** The machine feeds on its own pictures. It does not get better from that. */
export async function snack(pile: Pile) {
  const it = pile.some()
  if (!it || busy) return
  const p = html(`<div class="prey" style="left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px"></div>`)
  const i = document.createElement('canvas')
  i.width = i.height = 200
  i.getContext('2d')!.drawImage(it.img, 0, 0, 200, 200)
  p.append(i)
  p.style.rotate = it.turn + 'rad'
  layer.append(p)
  pile.take(it)
  await tongue(p)
  p.remove()
  game.earn(gift(3), mouth.getBoundingClientRect())
  if (!eaten++ && first('zunge')) game.say('zunge')
  else game.tell(any(meals), 1800)
}

/** A wet tongue over the lips, a yawn, a grin that lasts too long. */
async function lips() {
  if (busy || mouth.dataset.m !== '0') return
  const what = rnd(3)
  if (what === 0) {
    const r = mouth.getBoundingClientRect()
    const t = html(`<img class="tongue small" alt="" src="/cut/tongue.webp" style="left:${r.left + r.width / 2}px;top:${r.top + r.height * 0.62}px;height:${r.height * 0.62}px">`)
    mouth.dataset.m = '1'
    layer.append(t)
    await run(t, [{ rotate: '-62deg', scale: '.5 0' }, { rotate: '-52deg', scale: '1 1', offset: 0.25 }, { rotate: '52deg', scale: '1 1', offset: 0.75 }, { rotate: '62deg', scale: '.5 0' }], 900).finished
    t.remove()
  } else if (what === 1) {
    mouth.dataset.m = '2'
    await run(mouth, [{ scale: '1 1' }, { scale: '.86 1.5', offset: 0.4 }, { scale: '.86 1.55', offset: 0.7 }, { scale: '1 1' }], 1500).finished
    mouth.getAnimations().forEach((a) => a.cancel())
  } else {
    mouth.dataset.m = '3'
    await wait(1800)
  }
  mouth.dataset.m = '0'
}

const fingers = () => [...box.children] as HTMLElement[]
/** What five to seven fingers do when nobody needs them. */
const habits: Record<string, (f: HTMLElement[]) => Promise<void>> = {
  async drum(f) {
    for (let k = 0; k < 2; k++) {
      for (const [i, e] of [...f].reverse().entries()) {
        void run(e, [{ scale: '1 1' }, { scale: '1.05 .72' }, { scale: '1 1' }], 170)
        if (i < 4) drum(i)
        await wait(85)
      }
      await wait(170)
    }
  },
  async ola(f) {
    for (let k = 0; k < 2; k++)
      for (const e of f) {
        void run(e, [{ scale: '1 1' }, { scale: '.92 1.38' }, { scale: '1 1' }], 380)
        await wait(80)
      }
  },
  async crack(f) {
    for (const [i, e] of [any(f), any(f)].entries()) {
      crack(i)
      await run(e, [{ rotate: '0deg' }, { rotate: `${rnd(2) ? 58 : -58}deg`, offset: 0.25 }, { rotate: '40deg', offset: 0.6 }, { rotate: '0deg' }], 620, 'steps(7)').finished
    }
  },
  async point(f) {
    const to = document.querySelector('.deal.can')
    if (!to) return habits.ola(f)
    const [x, y] = middle(to)
    const all = f.map((e) => {
      const r = e.getBoundingClientRect()
      const base = parseFloat(getComputedStyle(e).getPropertyValue('--t'))
      const a = Math.max(-78, Math.min(78, (Math.atan2(x - (r.left + r.width / 2), r.bottom - y) * 180) / Math.PI - base))
      return run(e, [{ rotate: '0deg' }, { rotate: a + 'deg', scale: '1 1.1', offset: 0.2 }, { rotate: a - 8 + 'deg', scale: '1 1.2', offset: 0.5 }, { rotate: a + 'deg', scale: '1 1.1', offset: 0.8 }, { rotate: '0deg' }], 1900)
    })
    await all[0]?.finished
  },
  async hide(f) {
    for (const e of f) void run(e, [{ scale: '1 1' }, { scale: '.8 0' }], 200, 'ease-in')
    pop()
    await wait(700)
    const one = any(f)
    await run(one, [{ scale: '.8 0' }, { scale: '1 .42' }], 260).finished
    await run(one, [{ rotate: '0deg', scale: '1 .42' }, { rotate: '-24deg', scale: '1 .42' }, { rotate: '24deg', scale: '1 .42' }, { rotate: '0deg', scale: '1 .42' }], 900).finished
    for (const [i, e] of f.entries()) {
      plop(i)
      void run(e, [{ scale: e === one ? '1 .42' : '.8 0' }, { scale: '.9 1.3' }, { scale: '1 1' }], 260)
      await wait(90)
    }
  },
  /** One grows far too long and touches the picture. */
  async reach(f) {
    const e = f[Math.floor(f.length / 2)]
    plop(3)
    await run(e, [{ scale: '1 1' }, { scale: '.86 2.5' }], 420, 'cubic-bezier(.3, 1.4, .5, 1)').finished
    for (let i = 0; i < 2; i++) {
      drum(i)
      bump($('#stage'), 'jolt')
      await run(e, [{ scale: '.86 2.5' }, { scale: '.9 2.3' }, { scale: '.86 2.5' }], 200).finished
    }
    await run(e, [{ scale: '.86 2.5' }, { scale: '1.1 .8', offset: 0.7 }, { scale: '1 1' }], 380).finished
  },
  async fight(f) {
    const i = rnd(f.length - 1)
    for (let k = 0; k < 3; k++) {
      drum(k)
      void run(f[i], [{ rotate: '0deg' }, { rotate: k % 2 ? '-14deg' : '26deg' }, { rotate: '0deg' }], 230)
      await run(f[i + 1], [{ rotate: '0deg' }, { rotate: k % 2 ? '-26deg' : '14deg' }, { rotate: '0deg' }], 230).finished
    }
  },
}
const order = ['drum', 'reach', 'crack', 'point', 'hide', 'fight', 'ola']
let turn = 0
let acting = false
export async function fidget(name = order[turn++ % order.length]) {
  const f = fingers()
  if (acting || f.length < 2 || game.paused) return
  acting = true
  await habits[name](f)
  f.forEach((e) => e.getAnimations().forEach((a) => a instanceof CSSAnimation || a.cancel()))
  acting = false
}
/** Every press goes through all of them. */
export function flinch() {
  if (acting) return
  for (const e of fingers()) e.animate([{ scale: '1 1' }, { scale: `1.06 ${0.8 + Math.random() * 0.1}` }, { scale: '1 1' }], { duration: 150 })
}
box.addEventListener('pointerdown', (e) => {
  const f = (e.target as Element).closest<HTMLElement>('.finger')
  if (!f) return
  crack(rnd(3))
  f.animate([{ rotate: '0deg' }, { rotate: rnd(2) ? '64deg' : '-64deg', offset: 0.2 }, { rotate: '0deg' }], { duration: 520, easing: 'steps(8)' })
})
const ouch = tr(['Finger weg.', 'Ich beiße.', 'Das war kein Knopf.', 'Hände waschen.'], ['Hands off.', 'I bite.', 'That was not a button.', 'Wash your hands.'])
mouth.addEventListener('pointerdown', () => {
  if (busy || !document.body.classList.contains('started')) return
  crack(1)
  bump(mouth, 'chew')
  game.tell(ouch[turn++ % ouch.length], 1500)
})

let nextFinger = 0
let nextMouth = 0
/** Called twice a second. Somebody is always up to something. */
export function live(now: number) {
  if (game.paused || has('bots')) return
  if (now > nextFinger) {
    if (nextFinger) void fidget()
    nextFinger = now + (4200 + rnd(3600)) / speed
  }
  if (now > nextMouth) {
    if (nextMouth) void lips()
    nextMouth = now + (6500 + rnd(5000)) / speed
  }
}
