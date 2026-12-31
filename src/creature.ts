// Kai with a body: a giant thumb wearing the parts we met.
import './creature.css'
import { burp, crack, heart, plop, pop, slurp, speak, tap } from './audio'
import { bump, html, icon, load, rnd, speed, wait } from './kit'

export type Mood = 'idle' | 'happy' | 'think' | 'work' | 'sad' | 'love'
export interface Creature {
  el: HTMLElement
  /** Speech bubble plus moving mouth. `line` is a voice file in /say/, if there is one. Resolves when the sentence is over. */
  say(text: string, hold?: number, line?: string): Promise<void>
  mood(m: Mood): void
  /** Look at a point of the page. */
  look(x: number, y: number): void
}
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const rest: Record<Mood, number> = { idle: 0, happy: 3, think: 0, work: 0, sad: 0, love: 0 }
const pointer = { x: 0, y: 0, at: -1e9 }
addEventListener('pointermove', (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY, at: performance.now() }), { passive: true })
addEventListener('pointerdown', (e) => Object.assign(pointer, { x: e.clientX, y: e.clientY, at: performance.now() }), { passive: true, capture: true })

/** Kai fills the height of the host element. */
export function creature(host: HTMLElement): Creature {
  for (const f of ['kai', 'eye', 'nose', 'ear', 'mouth', 'tongue', 'pout', 'finger-a', 'finger-b']) load(`/cut/${f}.webp`)
  const arm = '<div class="cx-arm"><i class="cx-skin cx-fore"></i><i class="cx-skin cx-hand"></i></div>'
  const eye = (n: number) => `<i class="cx-eye cx-e${n}"><i class="cx-ball"><i class="cx-lid"></i><i class="cx-lid cx-low"></i></i></i>`
  const el = html(`<div class="cx" data-mood="idle"><i class="cx-floor"></i><div class="cx-all"><i class="cx-skin cx-foot"></i><i class="cx-skin cx-foot cx-r"></i><div class="cx-body"><div class="cx-breath">
    <i class="cx-ear"></i><i class="cx-ear cx-r"></i><div class="cx-side">${arm}</div><div class="cx-side cx-r">${arm}</div><i class="cx-skin cx-trunk"></i><i class="cx-cheek"></i><i class="cx-cheek cx-r"></i>
    ${eye(1)}${eye(2)}<i class="cx-brow cx-b1"></i><i class="cx-brow cx-b2"></i><i class="cx-mouth" data-m="0"></i><i class="cx-tongue"></i><i class="cx-nose"></i>
    <i class="cx-sweat"></i><i class="cx-sweat cx-r"></i><i class="cx-tear"></i><i class="cx-tear cx-r"></i></div></div></div></div>`)
  host.append(el)
  const $ = (q: string) => el.querySelector<HTMLElement>(q)!
  const [all, body, mouth, nose] = ['.cx-all', '.cx-body', '.cx-mouth', '.cx-nose'].map($)
  const eyes = [...el.querySelectorAll<HTMLElement>('.cx-eye')]
  let now: Mood = 'idle'
  let talking = false
  const face = (m = rest[now]) => (mouth.dataset.m = String(m))

  // ---------------------------------------------------------------- eyes. Each one looks for itself, so he squints at his own nose.
  let spot = { x: 0, y: 0, until: 0 }
  let glance = { x: 0, y: 0, until: 0 }
  let blink = performance.now() + 1500
  const shut = async (e: HTMLElement, ms: number) => {
    e.classList.add('cx-shut')
    await wait(ms)
    e.classList.remove('cx-shut')
  }
  const beat = setInterval(() => {
    if (!el.isConnected) return clearInterval(beat)
    const t = performance.now()
    if (document.hidden || !el.offsetWidth) return
    const r = el.getBoundingClientRect()
    let to = spot
    if (t > spot.until) {
      to = { ...pointer, until: 0 }
      if (t - pointer.at > 3500) {
        // Nothing moves. He looks at you, then somewhere else, then at you.
        if (t > glance.until) glance = rnd(3) ? { x: innerWidth / 2, y: innerHeight * 0.55, until: t + 900 + rnd(1800) } : { x: rnd(innerWidth), y: rnd(innerHeight), until: t + 500 + rnd(900) }
        to = glance
      }
      if (now === 'think') to = { x: r.right + r.height, y: r.top - r.height, until: 0 }
    }
    for (const e of eyes) {
      const b = e.getBoundingClientRect()
      const [x, y] = [to.x - b.left - b.width / 2, to.y - b.top - b.height / 2]
      const d = Math.hypot(x, y) + r.height * 0.14
      e.style.setProperty('--lx', (x / d).toFixed(2))
      e.style.setProperty('--ly', (y / d).toFixed(2))
    }
    if (t > blink) {
      blink = t + 1600 + rnd(3600)
      void shut(eyes[0], 130)
      // Now and then the second eye is late.
      void wait(rnd(4) ? 0 : 190).then(() => shut(eyes[1], 130))
    }
    if (now === 'love' && !rnd(9)) hearts(1)
  }, 90)
  function hearts(n: number) {
    for (let i = 0; i < n; i++) {
      const h = html(`<i class="cx-heart" style="left:${24 + rnd(48)}%;top:${10 + rnd(30)}%;--x:${rnd(80) - 40}px;--r:${rnd(60) - 30}deg">${icon.heart}</i>`)
      el.append(h)
      setTimeout(() => h.remove(), 1600)
    }
  }

  // ---------------------------------------------------------------- hands off
  const play = (e: Element, frames: Keyframe[], ms: number, n = 6) => !calm.matches && e.animate(frames, { duration: ms, easing: `steps(${n})` })
  let poked = 0
  el.addEventListener('pointerdown', (e) => {
    const r = el.getBoundingClientRect()
    const [x, y] = [(e.clientX - r.left) / r.height, (e.clientY - r.top) / r.height]
    if (x < 0.13 && (y < 0.42 || y > 0.76)) return
    if (x > 0.75 && (y < 0.42 || y > 0.76)) return
    const on = eyes.find((o) => {
      const b = o.getBoundingClientRect()
      return Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < b.width / 2
    })
    poked++
    if (on) {
      plop(3)
      void shut(on, 900)
      play(on, [{ scale: 1 }, { scale: 0.8, offset: 0.2 }, { scale: 1.12, offset: 0.6 }, { scale: 1 }], 500)
      play(body, [{ rotate: '0deg' }, { rotate: x < 0.45 ? '5deg' : '-5deg' }, { rotate: '0deg' }], 420)
      if (!talking) (face(1), void wait(700).then(() => talking || face()))
    } else if (y < 0.38 && x > 0.36 && x < 0.52) {
      // The nose stays where it was pulled to for a moment.
      slurp()
      play(nose, [{ scale: '1 1', rotate: '0deg' }, { scale: '.8 1.7', rotate: '6deg', offset: 0.35 }, { scale: '1.3 .7', offset: 0.6 }, { scale: '.94 1.1', offset: 0.8 }, { scale: '1 1', rotate: '0deg' }], 620, 9)
    } else if (y < 0.36) {
      crack(poked)
      for (const o of el.querySelectorAll('.cx-ear')) play(o, [{ scale: 1 }, { scale: 1.3 }, { scale: 0.9 }, { scale: 1.2 }, { scale: 1 }], 520, 8)
    } else if (y < 0.55) {
      burp()
      if (!talking) (face(2), void wait(480).then(() => talking || face()))
      play(body, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.07,.92)' }, { transform: 'scale(1,1)' }], 420)
    } else if (y > 0.88) {
      tap()
      for (const [i, o] of [...el.querySelectorAll('.cx-foot')].entries()) play(o, [{ translate: '0 0' }, { translate: `0 ${i ? -5 : -9}%` }, { translate: '0 0' }, { translate: `0 ${i ? -9 : -4}%` }, { translate: '0 0' }], 520, 8)
    } else {
      // The belly. He giggles with everything he has.
      pop()
      if (poked % 3 === 0) heart()
      if (!talking) (face(3), void wait(800).then(() => talking || face()))
      for (const o of eyes) void shut(o, 620)
      play(all, [{ scale: '1 1' }, { scale: '1.12 .84', offset: 0.15 }, { scale: '.94 1.08', offset: 0.35 }, { scale: '1.07 .93', offset: 0.55 }, { scale: '.98 1.03', offset: 0.75 }, { scale: '1 1' }], 760, 11)
    }
  })

  // ---------------------------------------------------------------- paper bubble
  let turn = 0
  let bubble: HTMLElement | undefined
  /** An oval cut with a few straight snips, with its tail towards the mouth. */
  function snip(w: number, h: number, tx: number, ty: number, seed: number) {
    const n = 15
    const dir = Math.atan2((ty - h / 2) / h, (tx - w / 2) / w)
    const at = Math.round((dir / Math.PI / 2) * n + n) % n
    const pts: string[] = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const wob = Math.sin(i * 12.9 + seed) * 3.4
      const p = [w / 2 + Math.sign(c) * Math.abs(c) ** 0.42 * (w / 2 + wob), h / 2 + Math.sign(s) * Math.abs(s) ** 0.42 * (h / 2 + wob)]
      if (i === at) {
        // The tail grows out of the edge that is nearest to the mouth.
        const [ex, ey] = [Math.max(16, Math.min(w - 16, tx)), Math.max(14, Math.min(h - 14, ty))]
        const side = tx < 0 || tx > w
        const [bx, by] = side ? [tx < 0 ? 3 : w - 3, ey] : [ex, ty < 0 ? 3 : h - 3]
        const k = side ? (tx > w ? 1 : -1) : ty > h ? 1 : -1
        const [ox, oy] = side ? [0, -9 * k] : [9 * k, 0]
        pts.push(`${bx - -ox} ${by + oy}`, `${tx} ${ty}`, `${bx - ox} ${by - oy}`)
      } else pts.push(p.map((v) => v.toFixed(1)).join(' '))
    }
    return `M${pts.join('L')}Z`
  }
  function place(b: HTMLElement, seed: number) {
    const k = $('.cx-trunk').getBoundingClientRect()
    const m = mouth.getBoundingClientRect()
    const [w, h] = [b.offsetWidth, b.offsetHeight]
    const [mx, my] = [m.left + m.width / 2, m.top + m.height / 2]
    // The trunk is less than half of the picture it was cut from.
    const [l, r] = [k.left + k.width * 0.16, k.left + k.width * 0.84]
    const [free, left] = [innerWidth - r, l]
    let x = mx - w / 2
    let y = k.top - h - 14
    if (Math.max(free, left) > w + 24) {
      x = free >= left || free > w + 40 ? r + 10 : l - w - 10
      y = my - h * 0.72
    } else if (y < 40) y = my + m.height * 0.42 // on his belly
    x = Math.max(10, Math.min(innerWidth - w - 10, x))
    y = Math.max(40, Math.min(innerHeight - h - 56, y))
    // The tail points at the mouth but is never longer than a finger.
    let [tx, ty] = [mx - x, my - y]
    const [ex, ey] = [Math.max(16, Math.min(w - 16, tx)), Math.max(14, Math.min(h - 14, ty))]
    const d = Math.hypot(tx - ex, ty - ey)
    const reach = Math.min(d - m.width * 0.3, 46)
    ;[tx, ty] = d > 1 ? [ex + ((tx - ex) / d) * Math.max(12, reach), ey + ((ty - ey) / d) * Math.max(12, reach)] : [ex, h + 12]
    b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
    b.querySelector('path')!.setAttribute('d', snip(w, h, tx, ty, seed))
  }
  const drop = (b = bubble) => {
    if (!b) return
    b.classList.add('cx-off')
    setTimeout(() => b.remove(), 160)
    if (b === bubble) bubble = undefined
  }
  async function say(text: string, hold = 700 + text.length * 22, line?: string) {
    const mine = ++turn
    drop()
    if (line) void speak(line, false)
    const h = el.offsetHeight
    const b = html('<div class="cx-say" role="status"><svg aria-hidden="true"><path/></svg><p></p></div>')
    b.style.fontSize = Math.max(15, Math.min(29, 12 + h * 0.032)) + 'px'
    b.style.maxWidth = Math.min(innerWidth - 20, Math.max(230, h * 0.72)) + 'px'
    const words = text.split(/(?<=\s)/).map((w) => {
      const s = document.createElement('span')
      s.textContent = w
      return s
    })
    b.lastElementChild!.append(...words)
    document.body.append(b)
    bubble = b
    talking = true
    el.classList.add('cx-talk')
    // The paper is cut anew every few frames, as in a film made by hand.
    let seed = rnd(9)
    place(b, seed)
    const film = setInterval(() => (el.isConnected ? place(b, calm.matches ? seed : ++seed % 3 + 1) : (b.remove(), clearInterval(film))), 170)
    for (const [i, w] of words.entries()) {
      if (mine !== turn) break
      w.classList.add('cx-on')
      face([1, 2, 1, 3][i % 4])
      play(body, [{ scale: '1 1' }, { scale: '1.012 .985' }, { scale: '1 1' }], 140, 3)
      const ms = 70 + (w.textContent ?? '').length * (line ? 52 : 34) + (/[.?!:]\s?$/.test(w.textContent ?? '') ? 260 : 0)
      await wait(ms * 0.6)
      if (mine === turn) face(i % 3 === 2 ? 0 : 1)
      await wait(ms * 0.4)
    }
    if (mine === turn) {
      talking = false
      el.classList.remove('cx-talk')
      face()
      await wait(hold)
    }
    clearInterval(film)
    drop(b)
  }
  return {
    el,
    say,
    mood(m) {
      if (m === now) return
      now = m
      el.dataset.mood = m
      if (!talking) face()
      if (m === 'love') hearts(4)
      bump(el, 'cx-new')
    },
    look(x, y) {
      spot = { x, y, until: performance.now() + 2600 / speed }
    },
  }
}
