import { heart, plop, toss } from '../audio'
import { tr } from '../lang'
import { between, clamp, micro } from './stage'

const lines = tr(
  ['KI-Schrott.', 'Das ist keine Kunst.', '6 Finger. Lächerlich.', 'Früher war das handgemacht.', 'Ich sag nur: Strom.', 'Habe das gemeldet.', 'Mein Neffe malt besser.', 'KI-Schrott. Teil 2.', 'Lies mal ein Buch.', 'Bin raus.', 'Bin wieder da.', 'Wer braucht das?'],
  ['AI slop.', 'This is not art.', '6 fingers. Pathetic.', 'People used to paint.', '2 words: electricity.', 'Reported.', 'My nephew draws better.', 'AI slop. Part 2.', 'Read a book.', 'I am leaving.', 'I am back.', 'Who asked for this?'],
)
/** Torben has opinions. Underneath is something nice. */
export default micro({
  id: 'torben',
  ask: tr('Wisch ihn weg!', 'Swipe him off!'),
  hint: tr('Kommentare aus dem Bild werfen', 'Throw the comments off the screen'),
  secs: 8,
  pics: ['/img/torben.webp', '/img/cat.webp'],
  late: tr('Torben hat jetzt einen eigenen Kanal. Er heißt „Kai-Schrott“.', 'Torben has his own channel now. It is about you.'),
  start(g) {
    const u = g.u
    const w = Math.min(u * 74, g.w * 0.8)
    const h = u * 23
    const n = Math.min(12, 5 + Math.ceil(g.level * 0.7))
    const cards = Array.from({ length: n }, (_, i) => ({ text: lines[(i * 5 + g.level) % lines.length], x: g.w / 2 + between(-0.14, 0.14) * g.w, y: g.h * 0.47 + between(-0.18, 0.2) * g.h, r: between(-0.22, 0.22), vx: 0, vy: 0, at: i * 0.05, gone: false, free: false }))
    let held: (typeof cards)[0] | undefined
    const left = () => cards.filter((k) => !k.gone)
    return {
      step(dt) {
        const f = g.hand
        if (f.tap) {
          const list = left().reverse()
          held = list.find((k) => {
            const c = Math.cos(-k.r)
            const s = Math.sin(-k.r)
            const x = f.x - k.x
            const y = f.y - k.y
            return Math.abs(x * c - y * s) < w / 2 && Math.abs(x * s + y * c) < h / 2
          })
          if (held) {
            // Whatever is picked up lies on top.
            cards.splice(cards.indexOf(held), 1)
            cards.push(held)
            held.free = false
          }
        }
        if (held) {
          held.x += f.dx
          held.y += f.dy
          held.r += clamp(f.dx / u, -8, 8) * 0.004
          held.vx = f.vx
          held.vy = f.vy
          if (!f.down) {
            const v = Math.hypot(held.vx, held.vy)
            held.free = true
            if (v > u * 40) (g.play(toss), g.shake(0.5), (held.vx *= Math.max(1, (u * 170) / v)), (held.vy *= Math.max(1, (u * 170) / v)))
            held = undefined
          }
        }
        for (const k of cards) {
          if (k.gone || !k.free) continue
          k.x += k.vx * dt
          k.y += k.vy * dt
          k.r += (k.vx / u) * dt * 0.012
          const stop = Math.exp(-dt * (Math.hypot(k.vx, k.vy) > u * 90 ? 0.6 : 4))
          k.vx *= stop
          k.vy *= stop
          if (k.x < -w * 0.35 || k.x > g.w + w * 0.35 || k.y < -h * 0.7 || k.y > g.h + h * 0.4) {
            k.gone = true
            g.play(() => plop(n - left().length))
            g.burst(clamp(k.x, 0, g.w), clamp(k.y, 0, g.h), 9, { v: 70 })
            if (!left().length && !g.over) {
              g.play(heart)
              g.freeze(50)
              g.burst(g.w / 2, g.h * 0.5, 20, { img: 'pout', size: 2, g: -20 })
              g.win(tr('Darunter war eine Katze. Sie hat alles gelesen.', 'There was a cat underneath. She has read all of it.'))
            }
          }
        }
      },
      draw() {
        const c = g.c
        g.room('#cfd9ec', '#cfd9ec', g.h)
        const s = Math.min(u * 64, g.h * 0.62)
        g.box(g.w / 2 - s / 2 - u * 2, g.h * 0.47 - s / 2 - u * 2, s + u * 4, s + u * 4, '#fffdf6', u * 3)
        c.save()
        c.beginPath()
        c.roundRect(g.w / 2 - s / 2, g.h * 0.47 - s / 2, s, s, u * 2)
        c.clip()
        g.put('/img/cat.webp', g.w / 2, g.h * 0.47, s * (g.won ? 1.1 : 1))
        c.restore()
        for (const k of cards) {
          if (k.gone || g.t < k.at) continue
          c.save()
          c.translate(k.x, k.y)
          c.rotate(k.r)
          const up = k === held ? 1.05 : 1
          c.scale(up, up)
          g.box(-w / 2, -h / 2, w, h, '#fffdf6', u * 3)
          c.save()
          c.beginPath()
          c.arc(-w / 2 + h * 0.5, 0, h * 0.36, 0, 7)
          c.clip()
          g.put('/img/torben.webp', -w / 2 + h * 0.5, 0, h * 0.8)
          c.restore()
          g.write('Torben', -w / 2 + h, -h * 0.2, u * 4.4, { left: true, color: '#5b5361' })
          g.write(k.text, -w / 2 + h, h * 0.13, u * 6, { left: true, w: w - h * 1.25 })
          c.restore()
        }
        g.write(String(left().length), u * 11, u * 19, u * 12, { fat: true })
      },
      bot() {
        const k = held ?? left().at(-1)
        if (!k) return [g.w / 2, g.h / 2]
        if (!held) return [k.x, k.y, !g.hand.down && Math.abs(g.hand.x - k.x) < u * 5 && Math.abs(g.hand.y - k.y) < u * 5]
        const to = k.x > g.w / 2 ? g.w * 0.99 : g.w * 0.01
        return [to, k.y, Math.abs(k.vx) < u * 130 && Math.abs(g.hand.x - to) > u * 9]
      },
    }
  },
})
