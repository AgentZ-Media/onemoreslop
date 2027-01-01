import { boom, crack, plop } from '../audio'
import { tr } from '../lang'
import { back, clamp, far, micro } from './stage'

/** The ball has seen what happens to balls. */
export default micro({
  id: 'ball',
  ask: tr('Triff ihn!', 'Kick him!'),
  hint: tr('Der Ball hat Angst. Er wird aber müde', 'The ball is scared of you. But he gets tired'),
  secs: 7.5,
  pics: ['ball', 'eye', 'sp-bein5', 'sp-bein2', 'sp-karpfen'],
  late: tr('Der Ball ist umgezogen. Er hat jetzt Katzen.', 'The ball has moved away. He keeps cats now.'),
  start(g) {
    const u = g.u
    const goal = u * 27
    const need = g.level < 3 ? 1 : g.level < 7 ? 2 : 3
    const b = { x: g.w / 2, y: g.h * 0.55, vx: 0, vy: 0, walk: 0, fear: 0 }
    let tired = 0
    let hits = 0
    let fly = 0
    let kick = 0
    const R = u * 10
    const home = { x: g.w / 2, y: u * 18 }
    return {
      step(dt) {
        kick = Math.max(0, kick - dt * 4)
        if (fly) {
          fly = Math.min(1, fly + dt * 3.2)
          b.x += (home.x - b.x) * Math.min(1, dt * 12)
          b.y += (home.y - b.y) * Math.min(1, dt * 12)
          if (g.over || fly < 1) return
          fly = 0
          b.x = g.w / 2
          b.y = g.h * 0.55
          tired *= 0.4
        }
        const d = far(g.hand.x, g.hand.y, b.x, b.y) || 1
        const scare = g.hand.seen && (!g.hand.touch || g.hand.down || g.hand.held < 9) ? clamp(1 - d / (u * 44)) : 0
        b.fear += (scare - b.fear) * Math.min(1, dt * 8)
        tired = clamp(tired + dt * (0.09 + scare * 0.24))
        const top = u * (125 + g.hard * 45) * (1 - tired * 0.72)
        let ax = ((b.x - g.hand.x) / d) * scare * 900 * u
        let ay = ((b.y - g.hand.y) / d) * scare * 900 * u
        // Away from the walls, and never quite still.
        const m = u * 17
        ax += (clamp(m - b.x, 0, m) - clamp(b.x - g.w + m, 0, m)) * 60 + Math.sin(g.t * 2.7) * u * 60
        ay += (clamp(m + goal - b.y, 0, m) - clamp(b.y - g.h + m + u * 8, 0, m)) * 60 + Math.cos(g.t * 2.1) * u * 50
        b.vx = (b.vx + ax * dt) * Math.exp(-dt * 3)
        b.vy = (b.vy + ay * dt) * Math.exp(-dt * 3)
        const v = Math.hypot(b.vx, b.vy)
        if (v > top) (b.vx *= top / v, b.vy *= top / v)
        b.x = clamp(b.x + b.vx * dt, R, g.w - R)
        b.y = clamp(b.y + b.vy * dt, goal + R, g.h - u * 20)
        b.walk += (v / u) * dt * 0.16
        if (g.hand.tap) {
          kick = 1
          if (far(g.hand.x, g.hand.y, b.x, b.y) < R * 1.35) {
            hits++
            fly = 0.01
            g.freeze(90)
            g.shake(2.2)
            g.burst(b.x, b.y, 22, { color: ['#8a3a1c', '#d2432a', '#fffdf6'], v: 90 })
            g.play(() => (boom(), crack(hits)))
            g.say(hits < need ? `${hits}:0` : tr('TOR!', 'GOAL!'), home.x, home.y + u * 16, { size: 9 })
            if (hits >= need) g.win(tr('Tor. Der Ball hat Anzeige erstattet.', 'Goal. The ball is pressing charges.'))
          } else g.play(() => plop(0))
        }
      },
      draw() {
        const c = g.c
        g.room('#79b86a', '#79b86a', g.h)
        c.fillStyle = '#6fae60'
        const s = u * 20
        for (let y = 0; y < g.h; y += s * 2) c.fillRect(-u * 6, y, g.w + u * 12, s)
        c.strokeStyle = '#fffdf6'
        c.lineWidth = u * 1.1
        c.strokeRect(u * 4, goal - u * 3, g.w - u * 8, g.h)
        c.beginPath()
        c.arc(g.w / 2, g.h * 0.62, u * 18, 0, 7)
        c.stroke()
        const gw = u * 44
        c.fillStyle = '#5c9a4f'
        c.fillRect(home.x - gw / 2, u * 12, gw, u * 13)
        c.lineWidth = u * 0.35
        c.beginPath()
        const jig = fly ? Math.sin(g.t * 40) * u : 0
        for (let i = 1; i < 11; i++) (c.moveTo(home.x - gw / 2 + (gw * i) / 11, u * 12), c.lineTo(home.x - gw / 2 + (gw * i) / 11 + jig, u * 25))
        for (let i = 1; i < 4; i++) (c.moveTo(home.x - gw / 2, u * (12 + i * 3.3)), c.lineTo(home.x + gw / 2, u * (12 + i * 3.3) + jig))
        c.stroke()
        c.lineWidth = u * 1.8
        c.strokeRect(home.x - gw / 2, u * 12, gw, u * 13)
        const run = clamp(Math.hypot(b.vx, b.vy) / u / 40)
        const hop = Math.abs(Math.sin(b.walk * 6)) * u * 2.4 * run
        if (!fly) {
          g.shade(b.x, b.y + R * 1.5, R * 2.2)
          for (const i of [0, 1]) g.put(i ? 'sp-bein2' : 'sp-bein5', b.x + (i ? R * 0.4 : -R * 0.4), b.y + R * 0.5 - hop, R * 1.35, { ay: 0.05, r: Math.sin(b.walk * 6 + i * 3.14) * 0.7 * run, flip: b.vx < 0 })
        }
        const S = fly ? 1 - fly * 0.35 : 1
        g.put('ball', b.x, b.y - hop, R * 2.3 * S, { r: fly ? fly * 14 : clamp(b.vx / u / 400, -0.35, 0.35) })
        const e = R * (0.62 + b.fear * 0.42) * S
        for (const i of [-1, 1]) g.put('eye', b.x + i * R * 0.44 * S, b.y - hop - R * 0.28, e, { r: Math.atan2(g.hand.y - b.y, g.hand.x - b.x) })
        g.put('mouth', b.x, b.y - hop + R * 0.5, R * (0.6 + b.fear * 0.5) * S, { crop: b.fear > 0.3 ? [0, 0.5, 0.5, 0.5] : [0, 0, 0.5, 0.5] })
        if (tired > 0.55 && !fly) for (let i = 0; i < 3; i++) (c.fillStyle = '#d6f1ff', c.beginPath(), c.arc(b.x + (i - 1) * R, b.y - R * (1.2 + ((g.t * 1.4 + i * 0.3) % 0.7)), u * 1.1, 0, 7), c.fill())
        if (kick > 0) g.put('sp-bein5', g.hand.x, g.hand.y, u * 24, { r: 0.8 - back(clamp(1 - kick)) * 1.6, ay: 0.2 })
        if (need > 1) g.write(`${hits}:0`, u * 13, u * 18, u * 8, { edge: '#fffdf6' })
      },
      bot() {
        const near = far(g.hand.x, g.hand.y, b.x, b.y) < R
        return [b.x + b.vx * 0.05, b.y + b.vy * 0.05, near && !fly && !g.hand.down]
      },
    }
  },
})
