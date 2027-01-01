import { boom, crack, plop } from '../audio'
import { tr } from '../lang'
import { back, clamp, micro } from './stage'

/** A flower of fingers. It grows while you count. */
export default micro({
  id: 'finger',
  ask: tr('Zähl!', 'Count!'),
  hint: tr('Wie viele Finger sind es jetzt gerade?', 'How many fingers are there right now?'),
  secs: 7.5,
  pics: ['finger-a', 'finger-b', 'finger-c', 'eye'],
  late: tr('Es sind jetzt 41. Kai nennt es „Tiefgang“.', 'There are 41 now. Kai calls it “depth”.'),
  start(g) {
    const u = g.u
    let n = 5 + Math.min(5, Math.floor(g.level * 0.7)) + Math.floor(Math.random() * 3)
    const first = n
    const answers = [n - 1, n, n + 1, n + 2]
    const grow = 2.7 - g.hard * 0.8
    let next = grow
    const born = Array.from({ length: n }, (_, i) => -1 + i * 0.03)
    const at = Array.from({ length: n }, (_, i) => i / n)
    let turn = 0
    let picked = -1
    const cx = g.w / 2
    const cy = g.portrait ? g.h * 0.42 : g.h * 0.405
    const s = Math.min(u * 30, g.h * 0.235)
    const bw = Math.min(u * 21, (g.w - u * 10) / 4.4)
    const by = g.h - u * (g.portrait ? 23 : 19)
    const bx = (i: number) => cx + (i - 1.5) * bw * 1.12
    return {
      step(dt) {
        turn += dt * (0.12 + g.hard * 0.35)
        if (g.t > next && n < first + 3 && !g.over) {
          next += grow
          n++
          born.push(g.t)
          at.push(1)
          g.play(() => plop(n % 8))
          g.shake(0.8)
        }
        for (let i = 0; i < at.length; i++) at[i] += (i / n - at[i]) * Math.min(1, dt * 9)
        if (g.hand.tap)
          for (const [i, a] of answers.entries())
            if (Math.abs(g.hand.x - bx(i)) < bw / 2 && Math.abs(g.hand.y - by) < bw * 0.45) {
              picked = i
              g.freeze(60)
              if (a === n) {
                g.play(() => crack(1))
                g.burst(cx, cy, 24, { img: 'finger-a', size: 3, v: 90 })
                g.win(tr(`${n} stimmt. Kai sagt, das ist eine Hand.`, `${n} is right. Kai says that is one hand.`))
              } else {
                g.play(boom)
                g.shake(2)
                g.lose(tr(`Es sind ${n}. Kai hat aber auch ${a} gezählt.`, `It is ${n}. To be fair, Kai got ${a} as well.`))
              }
              break
            }
      },
      draw() {
        const c = g.c
        g.room('#ffe6ec', '#ffe6ec', g.h)
        c.save()
        c.translate(cx, cy)
        c.rotate(turn)
        for (let i = 0; i < n; i++) {
          const p = back(clamp((g.t - born[i]) / 0.35))
          c.save()
          c.rotate(at[i] * Math.PI * 2)
          const wag = Math.sin(g.t * 5 + i * 1.7) * 0.05
          g.put(i % 2 ? 'finger-b' : 'finger-a', 0, -s * 0.26, s * 1.02, { ay: 1, r: wag + (g.over && !g.won ? wag * 6 : 0), sy: p, sx: clamp(p, 0, 1.1) })
          c.restore()
        }
        c.restore()
        const ex = clamp((g.hand.x - cx) / g.w, -0.4, 0.4)
        c.fillStyle = '#e9a58c'
        c.beginPath()
        c.arc(cx, cy, s * 0.42, 0, 7)
        c.fill()
        g.put('eye', cx + ex * u * 5, cy, s * 0.74, { r: turn * 0.5 + ex })
        for (const [i, a] of answers.entries()) {
          const p = picked === i ? 0.9 : 1
          g.box(bx(i) - (bw / 2) * p, by - bw * 0.42 * p, bw * p, bw * 0.84 * p, picked === i ? (g.won ? '#1f8a4c' : '#c22713') : '#17131a', bw * 0.2)
          g.write(String(a), bx(i), by + bw * 0.02, bw * 0.5, { color: '#fff', fat: true })
        }
      },
      bot() {
        const i = answers.indexOf(n)
        return [bx(Math.max(0, i)), by, g.t > 1.3 && next - g.t > 0.4 && i >= 0]
      },
    }
  },
})
