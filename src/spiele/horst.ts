import { boom, close, sfx } from '../audio'
import { tr } from '../lang'
import { back, between, clamp, far, micro } from './stage'

/** Horst sleeps. Around him mouths open. */
export default micro({
  id: 'horst',
  ask: tr('Psssst!', 'Shhhh!'),
  hint: tr('Jeden Mund zuhalten, bevor er schreit', 'Shut every mouth before it screams'),
  secs: 7.5,
  survive: true,
  pics: ['sp-schlaf', 'sp-horst', 'finger-a'],
  start(g) {
    const u = g.u
    const mouths: { x: number; y: number; t: number; shut: number; r: number }[] = []
    let next = 0.5
    let woke = 0
    const life = 1.75 - g.hard * 0.65
    const bed = g.h * 0.93
    const size = u * 25
    let count = 0
    return {
      step(dt) {
        if (woke) woke += dt
        next -= dt
        if (next < 0 && !g.over && g.left > 0.9) {
          next = between(0.62, 0.86) - g.hard * 0.26
          for (let k = 0; k < 24; k++) {
            const x = between(u * 15, g.w - u * 15)
            const y = between(u * 26, g.portrait ? g.h * 0.55 : g.h * 0.72)
            // Not on his face, not on top of each other
            if ((Math.abs(x - g.w / 2) < u * 36 && y > bed - u * 74) || mouths.some((m) => far(m.x, m.y, x, y) < size * 1.05)) continue
            mouths.push({ x, y, t: 0, shut: 0, r: between(-0.3, 0.3) })
            break
          }
        }
        for (const m of mouths) {
          if (m.shut) m.shut += dt
          else if (!g.over && (m.t += dt) > life) {
            woke = 0.001
            m.t = life
            g.shake(4)
            g.freeze(140)
            g.play(() => (boom(), void sfx('crowd', 0.4)))
            g.say('AAAAAAH!', m.x, m.y - size * 0.6, { size: 9 })
            g.lose(tr('Horst ist wach. Er erzählt jetzt vom Karpfen.', 'Horst is awake. He is telling the story about the carp.'))
          }
        }
        for (let i = mouths.length; i--; ) if (mouths[i].shut > 0.5) mouths.splice(i, 1)
        if (g.hand.tap) {
          const m = mouths.filter((q) => !q.shut && far(q.x, q.y, g.hand.x, g.hand.y) < size * 0.62).sort((a, b) => b.t - a.t)[0]
          if (m) {
            m.shut = 0.001
            count++
            g.freeze(25)
            g.shake(0.5)
            g.play(close)
            if (count % 3 === 1) g.say(tr('Pst.', 'Shh.'), m.x, m.y - size * 0.55, { size: 6 })
          }
        }
        if (g.left < 0.1 && !g.over) g.note = tr('Er schläft. Seit 1998.', 'He is asleep. Has been since 1998.')
      },
      draw() {
        const c = g.c
        g.room('#34466b', '#2a3857', g.h * 0.82)
        c.fillStyle = '#ffe9b0'
        c.beginPath()
        c.arc(g.w * 0.84, g.h * 0.2, u * 8, 0, 7)
        c.fill()
        c.fillStyle = '#34466b'
        c.beginPath()
        c.arc(g.w * 0.84 - u * 4, g.h * 0.2 - u * 2, u * 7.4, 0, 7)
        c.fill()
        const breath = Math.sin(g.t * 2.2)
        if (woke) g.put('sp-horst', g.w / 2, bed - u * 34 - Math.min(1, woke * 3) * u * 14, u * 66 * back(clamp(woke * 5)), { r: Math.sin(woke * 30) * 0.05 })
        else {
          // Pillow, Horst, blanket
          g.box(g.w / 2 - u * 42, bed - u * 40, u * 84, u * 36, '#dfe6f2', u * 13)
          g.put('sp-schlaf', g.w / 2, bed + u * 4 - breath * u * 0.8, u * 74, { sy: 1 + breath * 0.014, r: -0.05, ay: 0.72 })
          g.write('z'.repeat(1 + (Math.floor(g.t * 1.4) % 3)), g.w / 2 + u * 27, bed - u * (45 + (g.t % 0.7) * 6), u * 9, { color: '#fffdf6', fat: true })
        }
        g.box(g.w / 2 - u * 52, bed - u * 6 - breath * u, u * 104, u * 30, '#d2432a', u * 8)
        c.fillStyle = '#e9654c'
        for (let i = 0; i < 6; i++) c.fillRect(g.w / 2 - u * 46 + i * u * 17, bed - u * 4 - breath * u, u * 7, u * 30)
        for (const m of mouths) {
          const p = m.t / life
          const s = size * back(clamp(m.t * 7)) * (0.72 + p * 0.42) * (m.shut ? 0.8 : 1)
          const j = p > 0.66 && !m.shut ? (p - 0.66) * u * 9 : 0
          g.put('mouth', m.x + between(-j, j), m.y + between(-j, j), s, { r: m.r, crop: m.shut || p < 0.3 ? [0, 0, 0.5, 0.5] : p < 0.66 ? [0.5, 0, 0.5, 0.5] : [0, 0.5, 0.5, 0.5], a: m.shut ? 1 - (m.shut - 0.3) * 5 : 1 })
          if (m.shut) g.put('finger-a', m.x, m.y - size * 0.34 + Math.max(0, 0.1 - m.shut) * u * 130, size * 1.15, { ay: 0, a: 1 - (m.shut - 0.3) * 5 })
          else {
            c.strokeStyle = p > 0.66 ? '#ff6a55' : '#fffdf6'
            c.lineWidth = u * 0.9
            c.beginPath()
            c.arc(m.x, m.y, size * 0.6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p))
            c.stroke()
          }
        }
      },
      bot() {
        const m = mouths.filter((q) => !q.shut).sort((a, b) => b.t - a.t)[0]
        return m ? [m.x, m.y, far(m.x, m.y, g.hand.x, g.hand.y) < u * 6 && !g.hand.down] : [g.w / 2, g.h * 0.4]
      },
    }
  },
})
