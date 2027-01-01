import { heart, sfx, tap } from '../audio'
import { tr } from '../lang'
import { between, clamp, far, micro } from './stage'

/** A furniture store at night. She only comes closer when nobody looks. */
export default micro({
  id: 'lampe',
  ask: tr('Schau sie an!', 'Stare at her!'),
  hint: tr('Licht auf der Lampe halten. Sie mag das nicht', 'Keep the light on the lamp. She hates it'),
  secs: 7.5,
  pics: ['sp-lampe', 'up-ruhe', 'sign', 'pout'],
  late: tr('Ihr habt euch verpasst. Sie steht jetzt bei dir zu Hause.', 'You missed each other. She is standing in your flat now.'),
  start(g) {
    const u = g.u
    const l = { x: g.w * 0.7, y: g.h * 0.55, tx: g.w * 0.7, ty: g.h * 0.55, near: 0 }
    let love = 0
    let blind = 0
    let hop = 1.4
    const need = 2.6 + g.hard * 0.7
    const R = u * (21 - g.hard * 4)
    const tall = () => u * (36 + l.near * 74)
    const face = () => l.y - tall() * 0.3
    const x = () => (g.hand.seen ? g.hand.x : g.w * 0.3)
    const y = () => (g.hand.seen ? g.hand.y : g.h * 0.4)
    return {
      step(dt) {
        if (g.over) return void (l.near = g.won ? l.near * Math.exp(-dt * 4) : Math.min(1.4, l.near + dt * 6))
        const seen = far(x(), y(), l.x, face()) < R + tall() * 0.16
        blind = seen ? 0 : blind + dt
        if (seen) {
          love += dt
          l.near = Math.max(0, l.near - dt * 0.25)
        } else if (g.t > 0.9) l.near += dt * (0.32 + g.hard * 0.16) * (blind > 0.35 ? 1 : 0.3)
        hop -= dt
        if (hop < 0) {
          hop = between(0.9, 1.5) - g.hard * 0.35
          l.tx = clamp(l.x + between(-1, 1) * u * (48 + g.hard * 26), u * 18, g.w - u * 18)
          l.ty = g.h * between(0.44, 0.68)
          g.play(tap)
        }
        const k = 1 - Math.exp(-dt * (seen ? 3.6 : 6))
        l.x += (l.tx - l.x) * k
        l.y += (l.ty - l.y) * k
        if (l.near >= 1) {
          g.shake(5)
          g.freeze(90)
          g.play(() => void sfx('glitch', 0.6))
          g.say(tr('Hallo.', 'Hello.'), g.w / 2, g.h * 0.2, { size: 10 })
          g.lose(tr('Sie wohnt jetzt bei dir. Miete zahlt sie nicht.', 'She lives with you now. She does not pay rent.'))
        } else if (love > need) {
          g.play(heart)
          g.burst(l.x, face(), 18, { img: 'pout', size: 2.4, g: -30, up: 20 })
          g.win(tr('Sie ist rot geworden. Die Farbe gibt es nur bis Samstag.', 'She blushed. That colour is only available until Saturday.'))
        }
      },
      draw() {
        const c = g.c
        g.room('#e9c37d', '#9a6a3a', g.h * 0.7)
        c.fillStyle = '#ddb266'
        for (let i = 0; i < 9; i++) c.fillRect(i * u * 26, 0, u * 1.2, g.h * 0.7)
        for (const [i, a] of [[0.12, 0.72], [0.45, 0.66], [0.9, 0.75]].entries()) {
          g.put('up-ruhe', g.w * a[0], g.h * a[1], u * 32, { flip: i % 2 > 0 })
          g.box(g.w * a[0] + u * 6, g.h * a[1] - u * 20, u * 19, u * 10, '#ffd400', u * 0.8)
          g.write(['STÜHL', 'SITSA', 'POPÖ'][i] + '\n' + tr(['49,–', '129,–', '7,–'], ['$49', '$129', '$7'])[i], g.w * a[0] + u * 15.5, g.h * a[1] - u * 15, u * 3.7)
        }
        const s = tall()
        const shy = clamp(love / need)
        g.shade(l.x, l.y + s * 0.5, s * 0.5)
        g.put('sp-lampe', l.x, l.y, s, { r: Math.sin(g.t * 5) * 0.04 * (1 + shy * 2), tint: g.won ? '#ff9aa0' : undefined })
        // The dark, with one hole in it
        if (!g.won) {
          const d = c.createRadialGradient(x(), y(), R * 0.72, x(), y(), R * 1.35)
          d.addColorStop(0, '#120a0600')
          d.addColorStop(0.75, '#120a06d0')
          d.addColorStop(1, '#120a06ee')
          c.fillStyle = d
          c.fillRect(-u * 6, -u * 6, g.w + u * 12, g.h + u * 12)
          // Her eyes can be found in the dark.
          c.fillStyle = `rgba(255,226,150,${0.55 + Math.sin(g.t * 9) * 0.25})`
          for (const [ex, ey] of [[-0.075, -0.33], [0.075, -0.345]]) (c.beginPath(), c.ellipse(l.x + ex * s, l.y + ey * s, s * 0.032, s * 0.016, 0, 0, 7), c.fill())
          c.strokeStyle = '#ffe296'
          c.lineWidth = u * 1.6
          c.lineCap = 'round'
          c.beginPath()
          c.arc(x(), y(), R * 1.06, -Math.PI / 2, -Math.PI / 2 + shy * Math.PI * 2)
          c.stroke()
        }
      },
      bot() {
        return [l.x, face(), true]
      },
    }
  },
})
