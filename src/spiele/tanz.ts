import { boom, drum, letter } from '../audio'
import { tr } from '../lang'
import { back, clamp, micro, type Hand } from './stage'

type Dir = Exclude<Hand['dir'], ''>
const turn: Record<Dir, number> = { u: 0, r: Math.PI / 2, d: Math.PI, l: -Math.PI / 2 }
const go: Record<Dir, [number, number]> = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }
const crew = ['sp-zahnarzt', 'sp-nonne', 'sp-horst', 'sp-oma']
/** The dentist shows the steps, the cat has to follow. */
export default micro({
  id: 'tanz',
  ask: tr('Tanz!', 'Dance!'),
  hint: tr('In Pfeilrichtung wischen', 'Swipe the way the arrows point'),
  secs: 7,
  pics: ['sp-katze', ...crew],
  late: tr('Das war kein Tanz. Das war eine Wartenummer.', 'That was not a dance. That was queueing.'),
  start(g) {
    const u = g.u
    const n = Math.min(9, 4 + Math.floor(g.level * 0.6))
    const all: Dir[] = ['u', 'r', 'd', 'l']
    const steps: Dir[] = []
    while (steps.length < n) {
      const d = all[Math.floor(Math.random() * 4)]
      if (d !== steps.at(-1)) steps.push(d)
    }
    let i = 0
    let move = 0
    let last: Dir = 'u'
    let nod = 0
    let fall = 0
    let wait = 0
    const beat = () => Math.sin(g.t * 8.4)
    return {
      step(dt) {
        move *= Math.exp(-dt * 6)
        nod *= Math.exp(-dt * 7)
        wait += dt
        if (fall) fall += dt
        const d = g.hand.dir
        if (!d || g.over) return
        last = d
        move = 1
        wait = 0
        if (d === steps[i]) {
          i++
          nod = 1
          g.freeze(30)
          g.shake(0.8)
          g.play(() => (letter(4 + i * 2), drum(i)))
          g.burst(g.w / 2 + go[d][0] * u * 26, g.h * 0.6 + go[d][1] * u * 20, 12, { v: 70 })
          if (i === n) (g.say(tr('10 Punkte!', '10 points!'), g.w / 2, g.h * 0.3, { size: 9 }), g.win(tr('10 Punkte. Die Jury ist ein Pferd.', '10 points. The jury is a horse.')))
        } else {
          fall = 0.001
          g.shake(3)
          g.freeze(100)
          g.play(boom)
          g.lose(tr('Falscher Fuß. Der Boden hat sich entschuldigt.', 'Wrong foot. The floor has apologised.'))
        }
      },
      draw() {
        const c = g.c
        g.room('#ef6f51', '#c9502f', g.h * 0.68)
        const s = u * 15
        for (let y = 0; y < 3; y++) for (let x = -1; x < g.w / s + 1; x++) if ((x + y + (Math.floor(g.t * 2.1) % 2)) % 2 === 0) (c.fillStyle = '#f6b48f', c.fillRect(x * s, g.h * 0.68 + y * s, s, s))
        const b = beat()
        // The crew in the back
        const wide = Math.min(g.w * 0.4, u * 66)
        for (const [k, img] of crew.entries()) {
          const x = g.w / 2 + (k - 1.5) * wide * 0.62
          const lean = steps[Math.min(i, n - 1)]
          g.put(img, x + go[lean][0] * u * 3 * nod, g.h * 0.51 + Math.abs(b) * -u * 2.5 + go[lean][1] * u * 2 * nod, u * 27, { r: b * 0.12 + go[lean][0] * 0.2 * nod, flip: k % 2 > 0 })
        }
        const x = g.w / 2 + go[last][0] * move * u * 15
        const y = g.h * 0.67 + go[last][1] * move * u * 11 - Math.abs(b) * u * 2
        g.shade(g.w / 2, g.h * 0.87, u * 34)
        g.put('sp-katze', x, y + (fall ? u * 12 : 0), u * 44, { r: fall ? Math.min(1.5, fall * 9) : go[last][0] * move * 0.5 + b * 0.05, sy: 1 + go[last][1] * move * -0.14, sx: 1 + Math.abs(go[last][1]) * move * 0.1 })
        // The steps
        const w = Math.min(u * 15, (g.w - u * 8) / n)
        for (const [k, d] of steps.entries()) {
          const on = k === i && !g.over
          const px = g.w / 2 + (k - (n - 1) / 2) * w
          const py = u * 25
          const p = back(clamp((g.t - k * 0.05) * 6)) * (on ? 1.16 + Math.max(0, b) * 0.08 : 1)
          c.save()
          c.translate(px, py)
          c.scale(p, p)
          g.box(-w * 0.44, -w * 0.44, w * 0.88, w * 0.88, k < i ? '#17131a' : on ? '#ffd400' : '#fffdf6', w * 0.16)
          c.rotate(turn[d])
          c.fillStyle = k < i ? '#ffd400' : '#17131a'
          c.beginPath()
          c.moveTo(0, -w * 0.3)
          c.lineTo(w * 0.28, 0)
          c.lineTo(w * 0.1, 0)
          c.lineTo(w * 0.1, w * 0.28)
          c.lineTo(-w * 0.1, w * 0.28)
          c.lineTo(-w * 0.1, 0)
          c.lineTo(-w * 0.28, 0)
          c.fill()
          c.restore()
        }
      },
      bot() {
        const d = steps[Math.min(i, n - 1)]
        const cx = g.w / 2
        const cy = g.h * 0.6
        // Out in the direction, back to the middle, a short rest.
        const p = (wait * 1) % 0.62
        const out = p > 0.26
        return [cx + (out ? go[d][0] * u * 24 : 0), cy + (out ? go[d][1] * u * 24 : 0), p > 0.22 && p < 0.55, p > 0.42 ? d : '']
      },
    }
  },
})
