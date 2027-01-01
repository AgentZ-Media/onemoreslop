import { crack, plop, sfx } from '../audio'
import { tr } from '../lang'
import { between, clamp, far, micro } from './stage'

/** A carp in a tweed jacket. Nobody can hold it, but you can keep it in the air. */
export default micro({
  id: 'karpfen',
  ask: tr('Festhalten!', 'Hold him!'),
  hint: tr('Hand unter den Karpfen, immer wieder', 'Keep a hand under the carp, again and again'),
  secs: 7,
  survive: true,
  pics: ['sp-karpfen', 'up-finger1', '/scene/who-horst.webp'],
  start(g) {
    const u = g.u
    const water = g.h - u * 17
    const fish = Array.from({ length: g.level > 5 ? 2 : 1 }, (_, i) => ({ x: g.w * (0.5 + i * 0.14), y: water + u * 8, vx: between(-10, 10) * u, vy: -u * (128 + i * 18), r: 0, vr: 1.4, wait: 0, sq: 0 }))
    const G = u * (118 + g.hard * 40)
    let wave = 0
    let kept = 0
    g.burst(g.w / 2, water, 20, { color: '#dff3fb', round: true })
    g.play(() => void sfx('splat', 0.4))
    return {
      step(dt) {
        wave += dt
        for (const f of fish) {
          f.wait -= dt
          f.vy += G * dt
          f.x += f.vx * dt
          f.y += f.vy * dt
          f.r += f.vr * dt
          f.sq *= Math.exp(-dt * 9)
          if (f.x < u * 14 || f.x > g.w - u * 14) (f.vx = Math.abs(f.vx) * (f.x < g.w / 2 ? 1 : -1), (f.x = clamp(f.x, u * 14, g.w - u * 14)))
          if (f.y < u * 12 && f.vy < 0) f.vy *= 0.3
          const h = g.hand
          const near = far(h.x, h.y, f.x, f.y) < u * 21 && (h.down || !h.touch) && h.seen
          if (near && f.wait < 0 && f.vy > -u * 25 && !g.over) {
            // It slips out of the hand, away from where it was touched.
            f.vy = -u * between(82, 96)
            f.vx = clamp((f.x - h.x) * 3.2 + between(-26, 26) * u * (1 + g.hard), -70 * u, 70 * u)
            f.vr = f.vx / u / 22 + between(-2, 2)
            f.wait = 0.2
            f.sq = 1
            kept++
            g.shake(0.9)
            g.freeze(45)
            g.burst(h.x, h.y - u * 4, 10, { color: '#dff3fb', round: true, v: 50 })
            g.play(() => (plop(kept % 7), crack(kept)))
            if (kept % 2) g.say(['Glitsch.', 'Flutsch.', 'Ups.', 'He!'].map((x, i) => tr(x, ['Slip.', 'Squelch.', 'Oops.', 'Hey!'][i]))[kept % 4], f.x, f.y - u * 20)
          }
          if (f.y > water + u * 9 && f.vy > 0 && !g.over) {
            g.burst(f.x, water, 36, { color: '#dff3fb', round: true, v: 90, up: 60 })
            g.shake(2)
            g.play(() => void sfx('splat', 0.7))
            g.lose(tr('Er ist weg. Das Spiel heißt jetzt „Freilassen“.', 'He got away. The game is called “Set Him Free” now.'))
          }
        }
        if (g.left < 0.1 && !g.over) g.note = tr('Er hat aufgegeben. Er wollte nur mal gehalten werden.', 'He gave up. He only ever wanted to be held.')
      },
      draw() {
        g.room('#bfe3ea', '#2f7f96', water)
        const c = g.c
        c.fillStyle = '#8fbf8a'
        c.beginPath()
        c.ellipse(g.w * 0.2, water, g.w * 0.42, u * 17, 0, Math.PI, 0)
        c.ellipse(g.w * 0.85, water, g.w * 0.36, u * 23, 0, Math.PI, 0)
        c.fill()
        g.put('/scene/who-horst.webp', g.w - u * 13, water - u * 9, u * 18, { r: 0.05 })
        for (const f of fish) if (f.y < water + u * 30) g.put('sp-karpfen', f.x, f.y, u * 42, { r: f.r * 0.5, sx: 1 + f.sq * 0.22, sy: 1 - f.sq * 0.2 })
        c.fillStyle = '#2f7f96'
        c.beginPath()
        c.moveTo(-u * 6, g.h + u * 6)
        for (let x = -u * 6; x <= g.w + u * 6; x += u * 3) c.lineTo(x, water + u * 2.5 + Math.sin(x / u / 5 + wave * 4) * u * 1.1)
        c.lineTo(g.w + u * 6, g.h + u * 6)
        c.fill()
        if (g.hand.seen) g.put('up-finger1', g.hand.x, g.hand.y + u * 11, u * 34, { r: clamp(g.hand.vx / u / 500, -0.4, 0.4) })
      },
      bot() {
        const f = [...fish].sort((a, b) => b.y - a.y)[0]
        return [f.x + f.vx * 0.08, Math.min(f.y + u * 8, water), true]
      },
    }
  },
})
