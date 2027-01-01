import { heart, sfx, tap } from '../audio'
import { tr } from '../lang'
import { back, between, clamp, far, micro } from './stage'

/** Every aunt in the world, all at once. */
export default micro({
  id: 'kuss',
  ask: tr('Weich aus!', 'Dodge!'),
  hint: tr('Der Mops folgt dir. Die Tanten auch', 'The pug follows you. So do the aunts'),
  secs: 7,
  survive: true,
  pics: ['pug', 'pout'],
  start(g) {
    const u = g.u
    const pug = { x: g.w / 2, y: g.h * 0.56, tilt: 0 }
    const lips: { x: number; y: number; vx: number; vy: number; s: number; t: number; near: boolean }[] = []
    let next = 0.55
    let kissed = 0
    const R = u * 8.5
    return {
      step(dt) {
        const lift = g.hand.touch ? u * 13 : 0
        if (!g.over && g.hand.seen) {
          const k = Math.min(1, dt * 15)
          const dx = clamp(g.hand.x, u * 9, g.w - u * 9) - pug.x
          pug.x += dx * k
          pug.y += (clamp(g.hand.y - lift, u * 14, g.h - u * 18) - pug.y) * k
          pug.tilt += (clamp(dx / u / 26, -0.5, 0.5) - pug.tilt) * k
        }
        if (kissed) kissed += dt
        next -= dt
        if (next < 0 && !g.over) {
          next = between(0.42, 0.58) - g.hard * 0.18
          const a = between(0, Math.PI * 2)
          const d = Math.hypot(g.w, g.h) * 0.5 + u * 14
          const x = g.w / 2 + Math.cos(a) * d
          const y = g.h / 2 + Math.sin(a) * d
          const to = Math.atan2(pug.y + between(-14, 14) * u - y, pug.x + between(-14, 14) * u - x)
          const v = u * (62 + g.hard * 34) * (g.portrait ? 0.86 : 1)
          lips.push({ x, y, vx: Math.cos(to) * v, vy: Math.sin(to) * v, s: u * between(15, 22), t: 0, near: false })
          g.play(tap)
        }
        for (const l of lips) {
          l.t += dt
          l.x += l.vx * dt
          l.y += l.vy * dt
          const d = far(l.x, l.y, pug.x, pug.y)
          if (d < R + l.s * 0.62 && !l.near && l.t > 0.4) l.near = true
          if (d < R + l.s * 0.27 && !g.over) {
            kissed = 0.001
            g.freeze(150)
            g.shake(2.6)
            g.play(() => (heart(), void sfx('splat', 0.4)))
            g.say(tr('SCHMATZ!', 'MWAH!'), pug.x, pug.y - u * 18, { size: 10, color: '#ff3f86', ink: '#fff' })
            g.burst(pug.x, pug.y, 20, { img: 'pout', size: 2, g: 0 })
            g.lose(tr('Du bist aber groß geworden. Sagt Tante Inge. 14 Mal.', 'My, how you have grown. Says Aunt Carol. 14 times.'))
          }
        }
        for (let i = lips.length; i--; ) if (lips[i].t > 5) lips.splice(i, 1)
        if (g.left < 0.1 && !g.over) g.note = tr('Kein Kuss. An Weihnachten versuchen sie es wieder.', 'Not a single kiss. They will try again at Christmas.')
      },
      draw() {
        const c = g.c
        g.room('#9fd3ea', '#9fd3ea', g.h)
        c.fillStyle = '#c4e6f3'
        for (let i = 0; i < 6; i++) {
          const x = (((i * 0.23 - g.t * 0.06) % 1.3) + 1.3) % 1.3 * g.w - u * 14
          const y = g.h * (0.12 + ((i * 0.37) % 0.8))
          for (const k of [-1, 0, 1]) (c.beginPath(), c.arc(x + k * u * 9, y, u * (k ? 6.5 : 10), 0, 7), c.fill())
        }
        if (kissed) for (const [i, a] of [[-0.3, -0.2], [0.35, 0.1], [0, 0.4]].entries()) if (kissed > i * 0.12) g.put('pout', pug.x + a[0] * u * 22, pug.y + a[1] * u * 20, u * 8, { r: i - 1 })
        g.put('pug', pug.x, pug.y + Math.sin(g.t * 9) * u, u * 28, { r: pug.tilt + (kissed ? kissed * 3 : 0), sy: 1 + Math.sin(g.t * 18) * 0.03 })
        if (kissed) g.put('pout', pug.x + u, pug.y - u * 3, u * 9, { r: 0.3 })
        for (const l of lips) {
          const d = clamp(1 - far(l.x, l.y, pug.x, pug.y) / (u * 60))
          g.put('pout', l.x, l.y, l.s * 0.8 * back(clamp(l.t * 5)) * (1 + Math.sin(l.t * 12) * 0.06), { r: Math.atan2(l.vy, l.vx) - Math.PI / 2, sx: 1 - d * 0.2, sy: 1 + d * 0.25 })
        }
      },
      bot() {
        // Look at nine places around the pug and take the calmest one.
        let best: [number, number] = [pug.x, pug.y]
        let low = 1e9
        for (let k = 0; k < 17; k++) {
          const a = (k * Math.PI) / 8
          const r = k ? u * 20 : 0
          const x = clamp(pug.x + Math.cos(a) * r, u * 12, g.w - u * 12)
          const y = clamp(pug.y + Math.sin(a) * r, u * 17, g.h - u * 21)
          let risk = far(x, y, g.w / 2, g.h / 2) / u / 90
          for (const l of lips)
            for (const t of [0, 0.15, 0.3, 0.45, 0.6]) {
              const d = far(l.x + l.vx * t, l.y + l.vy * t, x, y) / u
              if (d < 26) risk += (26 - d) ** 2 * (1 - t)
            }
          if (risk < low) (low = risk, best = [x, y])
        }
        return [best[0], best[1] + (g.hand.touch ? u * 13 : 0), true]
      },
    }
  },
})
