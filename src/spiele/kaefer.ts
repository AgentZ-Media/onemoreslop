import { crack, plop, thud } from '../audio'
import { tr } from '../lang'
import { back, between, clamp, far, micro } from './stage'

const jobs = tr(['Käfer', 'Senior-Käfer', 'Teamkäfer', 'Bereichskäfer', 'Käfer, Vorstand'], ['Bug', 'Senior Bug', 'Team Bug', 'Head of Bugs', 'Chief Bug Officer'])
/** Bugs are not squashed here. They get a chair. */
export default micro({
  id: 'kaefer',
  ask: tr('Befördern!', 'Promote it!'),
  hint: tr('Käfer auf den Chefsessel ziehen. Antippen tötet', 'Drag the bug onto the boss chair. A tap kills'),
  secs: 8,
  pics: ['eye', 'ear', 'nose', 'finger-b', 'up-ruhe'],
  late: tr('Der Käfer hat gekündigt. Er arbeitet jetzt bei der Konkurrenz. Als Funktion.', 'The bug has resigned. It is a feature somewhere else now.'),
  start(g) {
    const u = g.u
    const n = g.level < 3 ? 1 : g.level < 7 ? 2 : 3
    const R = u * 10
    const chair = { x: g.portrait ? g.w * 0.5 : g.w - u * 27, y: g.portrait ? g.h * 0.72 : g.h * 0.56 }
    const bugs = Array.from({ length: n }, (_, i) => ({ img: ['eye', 'nose', 'ear'][(i + g.level) % 3], x: g.w * (0.22 + i * 0.12), y: g.h * (0.32 + i * 0.13), a: between(0, 6), walk: 0, seat: 0, dead: 0, pause: 0 }))
    let held: (typeof bugs)[0] | undefined
    let moved = 0
    let kicked = 0
    const speed = u * (46 + g.hard * 40)
    return {
      step(dt) {
        const f = g.hand
        kicked = Math.max(0, kicked - dt * 3)
        // A finger that is already down may also catch one that runs into it.
        if (f.tap || (f.down && !held)) {
          held = bugs.filter((b) => !b.seat && !b.dead).sort((a, b) => far(a.x, a.y, f.x, f.y) - far(b.x, b.y, f.x, f.y))[0]
          if (held && far(held.x, held.y, f.x, f.y) > R * (f.tap ? 1.9 : 1)) held = undefined
          moved = 0
          if (held) g.play(() => plop(5))
        }
        if (held) {
          moved += Math.hypot(f.dx, f.dy)
          held.x += (f.x - held.x) * Math.min(1, dt * 24) + Math.sin(g.t * 31) * u * 0.5
          held.y += (f.y - held.y) * Math.min(1, dt * 24)
          held.walk += dt * 5
          if (!f.down) {
            const b = held
            held = undefined
            if (far(b.x, b.y, chair.x, chair.y) < u * 25) {
              b.seat = 0.001
              kicked = 1
              g.freeze(70)
              g.shake(1.2)
              g.play(thud)
              g.burst(chair.x, chair.y - u * 12, 20, { v: 80 })
              const k = bugs.filter((q) => q.seat).length
              g.say(jobs[Math.min(4, Math.floor(((k + 1) * 4) / (n + 1)) + (k === n ? 1 : 0))], chair.x, chair.y - u * 34, { size: 6.5 })
              if (k === n) g.win(tr('Der Käfer verdient jetzt mehr als du.', 'The bug earns more than you now.'))
            } else if (f.held < 0.2 && moved < u * 3 && !g.over) {
              b.dead = 1
              g.freeze(120)
              g.shake(3)
              g.play(() => crack(0))
              g.burst(b.x, b.y, 30, { color: ['#7a9a2e', '#c4d86a'], round: true, v: 90 })
              g.lose(tr('Es war der wichtigste Käfer. Ohne ihn läuft nichts mehr.', 'That was the important one. Nothing runs without it.'))
            } else b.a = Math.atan2(b.y - f.y, b.x - f.x) + between(-1, 1)
          }
        }
        for (const b of bugs) {
          if (b.seat) b.seat += dt
          if (b.seat || b.dead || b === held) continue
          b.pause -= dt
          if (b.pause < -between(0.7, 2)) b.pause = between(0.15, 0.45)
          if (b.pause > 0) continue
          b.a += Math.sin(g.t * 3 + b.x) * dt * 3
          b.x += Math.cos(b.a) * speed * dt
          b.y += Math.sin(b.a) * speed * dt
          b.walk += dt * 3
          const top = u * 26
          const low = g.portrait ? g.h * 0.58 : g.h - u * 24
          const right = g.portrait ? g.w - R : g.w * 0.62
          if (b.x < R * 1.3 || b.x > right) (b.a = Math.PI - b.a, (b.x = clamp(b.x, R * 1.3, right)))
          if (b.y < top || b.y > low) (b.a = -b.a, (b.y = clamp(b.y, top, low)))
        }
      },
      draw() {
        const c = g.c
        g.room('#e8e0d0', '#e8e0d0', g.h)
        c.strokeStyle = '#d6ccb7'
        c.lineWidth = u * 0.5
        for (let x = u * 8; x < g.w; x += u * 16) (c.beginPath(), c.moveTo(x, 0), c.lineTo(x, g.h), c.stroke())
        for (let y = u * 8; y < g.h; y += u * 16) (c.beginPath(), c.moveTo(0, y), c.lineTo(g.w, y), c.stroke())
        c.fillStyle = '#d2432a'
        c.beginPath()
        c.ellipse(chair.x, chair.y + u * 22, u * 26, u * 7, 0, 0, 7)
        c.fill()
        g.put('up-ruhe', chair.x, chair.y, u * 52, { sy: 1 - Math.sin(kicked * 9) * 0.05 * kicked })
        g.write(tr('CHEF', 'BOSS'), chair.x, chair.y + u * 30, u * 6, { edge: '#fffdf6' })
        if (held) (c.strokeStyle = '#f0341a', (c.lineWidth = u), c.setLineDash([u * 3, u * 2]), c.beginPath(), c.arc(chair.x, chair.y, u * 25, 0, 7), c.stroke(), c.setLineDash([]))
        let seat = 0
        for (const b of bugs) {
          const sat = b.seat ? seat++ : 0
          const x = b.seat ? chair.x - u * 1 + sat * u * 2 : b.x
          const y = b.seat ? chair.y - u * (9 + sat * 13) : b.y
          c.save()
          c.translate(x, y)
          if (b.dead) c.scale(1.5, 0.35)
          c.rotate(b.seat ? 0 : b.a + Math.PI / 2)
          for (const s of [-1, 1])
            for (const i of [-1, 0, 1]) {
              const w = Math.sin(b.walk * 14 + i * 2 + s) * 0.4
              g.put('finger-b', s * R * 0.42, i * R * 0.42, R * 1.35, { ay: 1, r: s * (1.35 + i * 0.42 + w) })
            }
          if (!b.seat) c.rotate(-b.a - Math.PI / 2)
          c.fillStyle = '#fffdf6'
          g.put(b.img, 0, 0, R * 1.9 * (b.seat ? back(clamp(b.seat * 6)) : 1), { r: b.seat ? 0 : Math.sin(b.walk * 14) * 0.08 })
          if (b.seat) {
            // A tie. He is management now.
            c.fillStyle = '#d2432a'
            c.beginPath()
            c.moveTo(-u * 1.6, R * 0.8)
            c.lineTo(u * 1.6, R * 0.8)
            c.lineTo(u * 1, R * 1.05)
            c.lineTo(u * 2.4, R * 1.9)
            c.lineTo(0, R * 2.25)
            c.lineTo(-u * 2.4, R * 1.9)
            c.lineTo(-u * 1, R * 1.05)
            c.fill()
          }
          c.restore()
          if (!b.seat && !b.dead && b !== held) (g.shade(x, y + R * 1.2, R * 2, 0.12))
        }
      },
      bot() {
        if (held) return [chair.x, chair.y, far(held.x, held.y, chair.x, chair.y) > u * 8]
        const b = bugs.find((q) => !q.seat)
        return b ? [b.x, b.y, far(g.hand.x, g.hand.y, b.x, b.y) < R] : [chair.x, chair.y]
      },
    }
  },
})
