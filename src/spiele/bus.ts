import { crack, drum, sfx, thud } from '../audio'
import { tr } from '../lang'
import { back, between, clamp, micro } from './stage'

/** The bus has legs, no brakes, and has to sit down exactly in its bay. */
export default micro({
  id: 'bus',
  ask: tr('Einparken!', 'Park it!'),
  hint: tr('Halten: er läuft. Loslassen: er setzt sich', 'Hold to walk. Let go to sit down'),
  secs: 7.5,
  pics: ['eye', 'sp-diva', 'sp-bein1', 'sp-bein2', 'sp-bein3', 'sp-bein4', 'sp-bein5', 'sp-bein6', '/crowd/a8.webp', '/crowd/a3.webp', '/crowd/a10.webp', '/crowd/b2.webp'],
  late: tr('Der Bus kam nie an. 2\u00a0Fahrgäste haben geheiratet.', 'The bus is still running. To another depot.'),
  start(g) {
    const u = g.u
    const bw = Math.min(g.w * (g.portrait ? 0.44 : 0.36), u * 66)
    const bh = bw * 0.46
    const road = g.h * (g.portrait ? 0.68 : 0.74)
    const lot = bw * (1.5 - g.hard * 0.28)
    const from = g.w - lot - u * 5 - between(0, Math.max(0, g.w * 0.16 - u * 6))
    let x = -bw * 0.42
    let v = 0
    let walk = 0
    let sit = 0
    let still = 0
    let hit = 0
    let step = 0
    const top = u * (66 + g.hard * 30) * (g.portrait ? 0.62 : 1)
    const brake = u * 105
    const inside = () => x > from - u && x + bw < from + lot + u
    return {
      step(dt) {
        const go = g.hand.down && !g.over
        v = go ? Math.min(top, v + u * 120 * dt) : Math.max(0, v - brake * dt)
        if (hit) v = 0
        x += v * dt
        walk += (v / u) * dt * 0.17
        if (Math.floor(walk * 2) !== step) (step = Math.floor(walk * 2), g.play(() => drum(step)))
        sit += ((v < u * 2 && x > 0 ? 1 : 0) - sit) * Math.min(1, dt * 12)
        still = v === 0 && x > 0 ? still + dt : 0
        if (x + bw > from + lot + u * 1.5 && !g.over) {
          hit = 1
          g.shake(3.4)
          g.freeze(110)
          g.play(() => void sfx('crash', 0.6))
          g.burst(x + bw, road - bh * 0.5, 26, { v: 95 })
          g.lose(tr('Der Bus hat jetzt eine Garnele im Kühler. Sie zahlt nicht.', 'There is a shrimp in the radiator now. She has no ticket.'))
        }
        if (still > 0.28 && inside() && !g.over) {
          g.play(thud)
          g.shake(1.4)
          g.burst(x + bw / 2, road, 16, { color: '#fffdf6', round: true, g: 20 })
          g.say(tr('Pfffff.', 'Pshhhh.'), x + bw / 2, road - bh * 1.5)
          g.win(tr('Er sitzt. Im Halteverbot, aber er sitzt.', 'It is parked. On somebody’s lawn, but parked.'))
        } else if (still > 0.28 && still < 0.3 + dt && x > 0) g.play(() => crack(1))
      },
      draw() {
        const c = g.c
        g.room('#f7c9b4', '#5c5a66', road - u * 5)
        c.fillStyle = '#eab39a'
        for (let i = 0; i < 6; i++) c.fillRect(i * g.w * 0.19 + u * 3, road - u * (34 + ((i * 37) % 26)), g.w * 0.13, u * (29 + ((i * 37) % 26)))
        c.fillStyle = '#d8d3cc'
        c.fillRect(-u * 6, road - u * 5, g.w + u * 12, u * 2.4)
        // The bay
        c.strokeStyle = '#fffdf6'
        c.lineWidth = u * 1.6
        c.beginPath()
        c.moveTo(from, road + u)
        c.lineTo(from - u * 3, road + u * 15)
        c.lineTo(from + lot + u * 3, road + u * 15)
        c.lineTo(from + lot, road + u)
        c.stroke()
        c.save()
        c.translate(from + lot / 2, road + u * 9)
        c.scale(1, 0.55)
        g.write('P', 0, 0, u * 15, { color: '#fffdf6', fat: true })
        c.restore()
        // Somebody is standing behind the bay.
        const flung = g.over && !g.won
        g.put('sp-diva', from + lot + u * 7 + (flung ? (1 - Math.max(0, 1 - g.t * 0.001)) : 0), road - u * 11 - (flung ? 0 : Math.abs(Math.sin(g.t * 5)) * u), u * 24, { flip: true, r: flung ? 0.9 : 0 })
        // Legs first, the bus sits on top of them.
        const lift = bh * 0.52 * (1 - sit * 0.82)
        const y = road - lift - bh + Math.abs(Math.sin(walk * Math.PI * 2)) * -u * 1.4 * clamp(v / u / 20)
        g.shade(x + bw / 2, road + u * 1.5, bw * 1.05)
        for (let i = 0; i < 6; i++) {
          const a = Math.sin(walk * Math.PI * 2 + i * 2.1) * 0.62 * clamp(v / u / 16)
          g.put(`sp-bein${i + 1}`, x + bw * (0.12 + i * 0.152), y + bh * 0.82, bh * 0.92, { ay: 0.06, r: a + (sit > 0.4 ? (i % 2 ? -1.1 : 1.1) * sit : 0), flip: i % 2 === 0 })
        }
        c.save()
        c.translate(x + bw / 2, y + bh)
        c.rotate(clamp(v / u / 500, 0, 0.09) - (g.over && !g.won ? 0.12 : 0))
        c.scale(1 + sit * 0.04, 1 - sit * 0.05)
        const L = -bw / 2
        const T = -bh
        g.box(L - u * 0.8, T - u * 0.8, bw + u * 1.6, bh + u * 1.6, '#fffdf6', u * 5)
        g.box(L, T, bw, bh, '#ffc21a', u * 4.4, false)
        c.fillStyle = '#d2432a'
        c.fillRect(L, T + bh * 0.62, bw, bh * 0.1)
        for (const [i, p] of ['a8', 'a3', 'a10', 'b2'].entries()) {
          const wx = L + bw * (0.05 + i * 0.188)
          const s = bw * 0.158
          const n = Math.sin(walk * 6 + i) * u * 0.5 * clamp(v / u / 20)
          c.save()
          c.beginPath()
          c.roundRect(wx, T + bh * 0.13, s, bh * 0.42, u * 1.2)
          c.clip()
          g.put(`/crowd/${p}.webp`, wx + s / 2, T + bh * 0.34 + n, s * 1.25)
          c.restore()
          c.strokeStyle = '#17131a'
          c.lineWidth = u * 0.6
          c.beginPath()
          c.roundRect(wx, T + bh * 0.13, s, bh * 0.42, u * 1.2)
          c.stroke()
        }
        const e = Math.sin(g.t * 1.7) * 0.03
        g.put('eye', L + bw * 0.865, T + bh * (0.3 + e), bh * 0.36, { r: walk })
        g.put('mouth', L + bw * 0.9, T + bh * 0.76, bh * (g.over && !g.won ? 0.62 : 0.36), { crop: g.over && !g.won ? [0, 0.5, 0.5, 0.5] : v > u * 5 ? [0.5, 0, 0.5, 0.5] : [0, 0, 0.5, 0.5] })
        g.write(tr('9 NACH HAUSE', '9 HOME'), L + bw * 0.4, T + bh * 0.85, bh * 0.13, { color: '#17131a', weight: 900 })
        c.restore()
        if (!g.over && x > 0 && still > 0.3 && !inside()) g.write(tr('zu kurz', 'too short'), x + bw / 2, y - u * 6, u * 5 * back(clamp(still * 4)), { edge: '#fffdf6' })
      },
      bot() {
        const stop = (v * v) / (2 * brake)
        return [g.w / 2, g.h * 0.5, x + stop < from + (lot - bw) * 0.5]
      },
    }
  },
})
