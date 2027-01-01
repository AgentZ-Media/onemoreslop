import { plop, sfx, slurp } from '../audio'
import { tr } from '../lang'
import { clamp, far, micro } from './stage'

/** One long wet noodle, one nostril, one cold. */
export default micro({
  id: 'nudel',
  ask: tr('In die Nase!', 'Up the nose!'),
  hint: tr('Nudel ins markierte Nasenloch fädeln', 'Thread the noodle into the marked nostril'),
  secs: 8.5,
  pics: ['nose', 'ball'],
  late: tr('Die Nudel ist kalt. Die Nase auch.', 'The noodle went cold. So did the nose.'),
  start(g) {
    const u = g.u
    const n = 12
    const seg = u * 2.7
    const size = Math.min(u * 64, g.h * 0.5)
    const nose = { x: g.w / 2, y: size * 0.46 + u * 9 }
    const p = Array.from({ length: n }, (_, i) => ({ x: g.w * 0.5, y: g.h * 1.02 - i * seg, vx: 0, vy: 0 }))
    const side = Math.random() < 0.5 ? -1 : 1
    const achoo = [2.9, 6.1 - g.hard]
    let blow = 0
    let blown = 0
    let itch = 0
    let inn = 0
    const mouth = () => ({ x: nose.x + side * size * 0.158, y: nose.y + size * 0.4 })
    return {
      step(dt) {
        nose.x = g.w / 2 + Math.sin(g.t * 1.6) * u * (3 + g.hard * 17)
        blow = Math.max(0, blow - dt * 1.7)
        const next = achoo[blown]
        itch = next ? clamp(1 - (next - g.t) / 0.95) : 0
        if (next && g.t > next && !g.over) {
          blown++
          blow = 1
          g.shake(2.4)
          g.play(() => void sfx('sneeze', 0.7))
          g.burst(nose.x, nose.y + size * 0.42, 34, { color: ['#e8f6d8', '#fffdf6', '#d3ecc0'], round: true, v: 120, up: -70 })
          g.say(tr('HATSCHI!', 'ACHOO!'), nose.x, nose.y - size * 0.1, { size: 9 })
        }
        const m = mouth()
        if (inn) {
          inn += dt
          for (const q of p) (q.x += (m.x - q.x) * Math.min(1, dt * 9), q.y -= u * 190 * dt)
          return
        }
        const hx = g.hand.seen ? g.hand.x : g.w / 2
        const hy = g.hand.seen ? g.hand.y : g.h * 1.02
        p[0].x += (hx - p[0].x) * Math.min(1, dt * 26)
        p[0].y += (Math.max(hy, nose.y + size * 0.42 + seg * 3) - p[0].y) * Math.min(1, dt * 26)
        for (let i = 1; i < n; i++) {
          const a = p[i - 1]
          const q = p[i]
          const k = 520 - i * 17
          q.vx += (a.x - q.x) * k * dt * 0.55 + Math.sin(g.t * 5 + i * 0.5) * u * 9 * dt * i
          q.vy += (a.y - seg - q.y) * k * dt
          if (blow > 0.3) (q.vy += u * 900 * dt * blow, q.vx += Math.sin(i + g.t * 30) * u * 500 * dt)
          const f = Math.exp(-dt * 13)
          q.vx *= f
          q.vy *= f
          q.x += q.vx * dt
          q.y += q.vy * dt
          const d = far(q.x, q.y, a.x, a.y) || 1
          if (d > seg * 1.25) (q.x = a.x + ((q.x - a.x) / d) * seg * 1.25, q.y = a.y + ((q.y - a.y) / d) * seg * 1.25)
        }
        const tip = p[n - 1]
        if (!g.over && blow < 0.3 && far(tip.x, tip.y, m.x, m.y) < u * (7 - g.hard * 1.4)) {
          inn = 0.01
          g.freeze(80)
          g.shake(1.4)
          g.play(() => (slurp(), plop(4)))
          g.win(tr('Drin. Kommt am Dienstag wieder raus.', 'It is in. Expect it back on Tuesday.'))
        }
      },
      draw() {
        const c = g.c
        g.room('#f2c14e', '#f2c14e', g.h)
        c.fillStyle = '#eab53b'
        c.beginPath()
        c.arc(nose.x, nose.y, size * 0.86, 0, 7)
        c.fill()
        const m = mouth()
        const f = itch * 0.1 + (blow > 0.6 ? 0.2 : 0)
        g.put('nose', nose.x, nose.y, size, { sx: 1 + f + (inn ? Math.sin(inn * 26) * 0.05 : 0), sy: 1 - f * 0.4, r: Math.sin(g.t * 30) * itch * 0.05 })
        if (itch > 0.05 && !g.over) g.write(tr('Ha', 'Ah') + '…'.repeat(1 + Math.floor(itch * 3)), nose.x + size * 0.5, nose.y - size * 0.3, u * 7, { fat: true })
        if (!inn && !g.over) {
          c.strokeStyle = '#17131a'
          c.lineWidth = u * 0.9
          c.setLineDash([u * 2.4, u * 1.8])
          c.lineDashOffset = -g.t * u * 12
          c.beginPath()
          c.arc(m.x, m.y, u * 6.4, 0, 7)
          c.stroke()
          c.setLineDash([])
        }
        c.lineCap = c.lineJoin = 'round'
        c.save()
        if (inn) {
          c.beginPath()
          c.rect(0, m.y - u, g.w, g.h)
          c.clip()
        }
        for (const [w, color] of [[u * 4.6, '#b9791a'], [u * 3.5, '#ffd873'], [u * 1.1, '#fff0bd']] as const) {
          c.strokeStyle = color
          c.lineWidth = w
          c.beginPath()
          const o = w < u * 2 ? -u * 0.7 : 0
          c.moveTo(p[0].x + o, p[0].y + seg * 9 + (inn ? -inn * u * 60 : 0))
          for (let i = 0; i < n - 1; i++) c.quadraticCurveTo(p[i].x + o, p[i].y, (p[i].x + p[i + 1].x) / 2 + o, (p[i].y + p[i + 1].y) / 2)
          c.lineTo(p[n - 1].x + o, p[n - 1].y)
          c.stroke()
        }
        c.restore()
      },
      bot() {
        const m = mouth()
        const tip = p[n - 1]
        if (itch > 0.2 || blow > 0.15) return [g.w / 2, g.h * 0.88]
        return [g.hand.x + (m.x - tip.x) * 0.5, g.hand.y + clamp(m.y - tip.y, -u * 6, u * 6) * (Math.abs(m.x - tip.x) < u * 4 ? 0.7 : 0.05), true]
      },
    }
  },
})
