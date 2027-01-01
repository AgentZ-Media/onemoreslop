import { crack, drum, plop, thud } from '../audio'
import { tr } from '../lang'
import { back, clamp, far, micro } from './stage'

const shape: [number, number][] = [[-0.5, -0.36], [-0.12, -0.5], [0.06, -0.24], [0.5, -0.3], [0.32, 0.12], [0.44, 0.5], [-0.1, 0.36], [-0.44, 0.46], [-0.26, 0.04]]
/** The piece never fits. The picture is what hangs the wrong way. */
export default micro({
  id: 'puzzle',
  ask: tr('Passt!', 'It fits!'),
  hint: tr('Teil ins Loch ziehen. Irgendwas hängt hier falsch', 'Drag the piece into the hole. Something is hanging wrong'),
  secs: 9,
  pics: ['/pic/k-8.webp', '/img/familie.webp', '/pic/4-5.webp', '/pic/augen-teddy.webp'],
  late: tr('Das Teil gehört zu einem anderen Spiel. Teil 2 kostet extra.', 'The piece belongs to a different game. Part 2 is sold separately.'),
  start(g) {
    const u = g.u
    const pic = ['/img/familie.webp', '/pic/k-8.webp', '/pic/4-5.webp', '/pic/augen-teddy.webp'][g.level % 4]
    const S = Math.min(u * 62, g.h * 0.56)
    const at = g.portrait ? { x: g.w / 2, y: g.h * 0.37 } : { x: g.w * 0.34, y: g.h * 0.49 }
    const start = g.portrait ? { x: g.w * 0.62, y: g.h * 0.76 } : { x: g.w * 0.78, y: g.h * 0.56 }
    const part = { ...start }
    // Quarter turns until the picture hangs the way the piece lies.
    let turns = 1 + Math.floor(Math.random() * 3)
    let angle = (turns * Math.PI) / 2
    let spin = 0
    let held = false
    let moved = 0
    let fits = 0
    let tries = 0
    let swing = 0
    const size = S * 0.42
    const hole = (a: number) => ({ x: at.x + Math.cos(a + 0.9) * S * 0.18, y: at.y + Math.sin(a + 0.9) * S * 0.18 })
    const path = (s: number) => {
      g.c.beginPath()
      for (const [i, [x, y]] of shape.entries()) i ? g.c.lineTo(x * s, y * s) : g.c.moveTo(x * s, y * s)
      g.c.closePath()
    }
    return {
      step(dt) {
        const to = (turns * Math.PI) / 2
        spin += (to - angle) * 190 * dt
        spin *= Math.exp(-dt * 13)
        angle += spin * dt
        swing *= Math.exp(-dt * 3)
        if (fits) return void (fits += dt)
        const h = hole(to)
        if (g.hand.tap) {
          moved = 0
          if (far(g.hand.x, g.hand.y, part.x, part.y) < size * 0.62) (held = true, g.play(() => plop(3)))
          else if (Math.abs(g.hand.x - at.x) < S * 0.56 && Math.abs(g.hand.y - at.y) < S * 0.56) {
            turns--
            g.shake(0.7)
            g.play(() => (thud(), drum(turns & 3)))
          }
        }
        if (held) (part.x += g.hand.dx, part.y += g.hand.dy, (moved += Math.abs(g.hand.dx) + Math.abs(g.hand.dy)))
        const near = far(part.x, part.y, h.x, h.y) < size * 0.3
        if (near && held && turns % 4 === 0 && Math.abs(angle - to) < 0.12) {
          fits = 0.01
          held = false
          part.x = h.x
          part.y = h.y
          g.freeze(110)
          g.shake(2)
          g.play(() => (crack(0), thud()))
          g.burst(h.x, h.y, 26, { v: 80 })
          g.win(tr('Es passt. Es war das Bild.', 'It fits. It was the picture all along.'))
          return
        }
        if (near && g.hand.up && held) {
          tries++
          swing = 1
          g.shake(1.6)
          g.play(() => crack(tries))
          g.say([tr('Fast.', 'Nearly.'), tr('Fester!', 'Harder!'), tr('Das Teil ist richtig.', 'The piece is right.')][Math.min(2, tries - 1)], part.x, part.y - u * 14, { size: 6 })
        }
        if (g.hand.up) held = false
        if (!held) {
          part.x += (start.x - part.x) * Math.min(1, dt * 9)
          part.y += (start.y - part.y) * Math.min(1, dt * 9)
        }
      },
      draw() {
        const c = g.c
        g.room('#e6dcc6', '#b98d5f', g.h * 0.86)
        c.fillStyle = '#ded2b8'
        for (let x = 0; x < g.w; x += u * 14) c.fillRect(x, 0, u * 7, g.h * 0.86)
        c.save()
        c.translate(at.x, at.y)
        c.rotate(angle + Math.sin(g.t * 16) * swing * 0.16)
        g.box(-S * 0.55, -S * 0.55, S * 1.1, S * 1.1, '#5d3a22', u * 1.4)
        g.box(-S * 0.51, -S * 0.51, S * 1.02, S * 1.02, '#fffdf6', u * 0.6, false)
        g.put(pic, 0, 0, S * 0.96)
        // The nail and the wire tell which side is up.
        c.translate(Math.cos(0.9) * S * 0.18, Math.sin(0.9) * S * 0.18)
        path(size * 1.04)
        c.fillStyle = '#17131a'
        c.fill()
        c.restore()
        const wait = g.t > 2.6 && !g.over && turns % 4 !== 0
        if (wait) {
          const p = back(clamp((g.t - 2.6) * 3)) * (1 + Math.sin(g.t * 8) * 0.05)
          c.save()
          c.translate(at.x + S * 0.5, at.y - S * 0.5)
          c.scale(p, p)
          c.fillStyle = '#ffd400'
          c.beginPath()
          c.arc(0, 0, u * 7, 0, 7)
          c.fill()
          c.strokeStyle = '#17131a'
          c.lineWidth = u * 1.3
          c.beginPath()
          c.arc(0, 0, u * 3.6, 0.4, 5.2)
          c.stroke()
          c.fillStyle = '#17131a'
          c.beginPath()
          c.moveTo(u * 0.2, -u * 5)
          c.lineTo(u * 4.6, -u * 3.6)
          c.lineTo(u * 1, -u * 0.8)
          c.fill()
          c.restore()
        }
        // The piece shows its bit of the picture, upright.
        c.save()
        c.translate(part.x, part.y)
        const p = held ? 1.08 : fits ? 1 + Math.max(0, 0.2 - fits) : 1
        c.scale(p, p)
        c.fillStyle = '#17131a33'
        c.save()
        c.translate(u, u * (held ? 3 : 1.4))
        path(size)
        c.fill()
        c.restore()
        c.save()
        path(size)
        c.clip()
        g.put(pic, -Math.cos(0.9) * S * 0.18, -Math.sin(0.9) * S * 0.18, S * 0.96)
        c.restore()
        path(size)
        c.strokeStyle = fits ? '#ffd400' : '#fffdf6'
        c.lineWidth = u * 1.2
        c.lineJoin = 'round'
        c.stroke()
        c.restore()
      },
      bot() {
        if (turns % 4) return [at.x - S * 0.4, at.y - S * 0.4, Math.floor(g.t * 5) % 2 === 0]
        const h = hole((turns * Math.PI) / 2)
        if (held) return [g.hand.x + h.x - part.x, g.hand.y + h.y - part.y, true]
        return [part.x, part.y, far(g.hand.x, g.hand.y, part.x, part.y) < u * 6 && !g.hand.down]
      },
    }
  },
})
