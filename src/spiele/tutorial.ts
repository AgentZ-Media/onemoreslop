import { boom, close, open, plop, sfx } from '../audio'
import { tr } from '../lang'
import { back, clamp, far, micro } from './stage'

const lessons = tr(
  ['Willkommen!\nDas ist der Boden. Er ist unten.', 'Das ist die Katze.\nSie weiß nichts davon.', 'Drücke Springen, um zu springen.\nAber noch nicht.', 'Das ist ein Fenster.\nDu liest es gerade.', 'Möchtest du das Tutorial\nüberspringen? Dann weiter.', 'Gleich geht es los.\nGleich.', 'Dieses Fenster erklärt\ndas nächste Fenster.', 'Gut gemacht!\nDu hast „Weiter“ gelernt.'],
  ['Welcome!\nThis is the ground. It is below.', 'This is the cat.\nShe has not been told.', 'Press Jump to jump.\nBut not yet.', 'This is a window.\nYou are reading it.', 'Would you like to skip\nthe tutorial? Then continue.', 'Nearly there.\nNearly.', 'This window explains\nthe next window.', 'Well done!\nYou have learned “Next”.'],
)
/** The game would be easy. It is just being explained. */
export default micro({
  id: 'tutorial',
  ask: tr('Spring!', 'Jump!'),
  hint: tr('Erst alle Fenster wegklicken, dann zum Springen tippen', 'Close all the windows first, then tap to jump'),
  secs: 8.5,
  pics: ['sp-katze', 'fork', 'nose'],
  start(g) {
    const u = g.u
    const n = Math.min(7, 3 + Math.floor(g.level / 2))
    const floor = g.h * 0.76
    const w = Math.min(u * 76, g.w * 0.86)
    const h = u * 40
    const wins = Array.from({ length: n }, (_, i) => ({
      text: lessons[(i + (i > 1 ? g.level : 0)) % lessons.length],
      x: g.w / 2 + Math.sin(i * 2.4 + g.level) * (g.w - w) * 0.36,
      y: g.h * 0.44 + Math.cos(i * 1.9 + g.level) * u * 11,
      b: ((i * 5 + g.level) % 3) - 1,
      off: 0,
    }))
    const cat = { x: g.w * 0.26, y: 0, vy: 0, r: 0 }
    const wall = g.left - 0.75
    let hit = 0
    const spot = () => cat.x + (wall - g.t) * u * 46
    const button = (q: (typeof wins)[0]) => ({ x: q.x + q.b * w * 0.27, y: q.y + h * 0.28 })
    const todo = () => wins.filter((q) => !q.off)
    return {
      step(dt) {
        for (const q of wins) if (q.off) q.off += dt
        if (hit) hit += dt
        if (cat.y > 0 || cat.vy > 0) {
          cat.vy -= u * 190 * dt
          cat.y = Math.max(0, cat.y + cat.vy * dt)
          cat.r += dt * (cat.y ? 5 : 0)
          if (!cat.y) (cat.vy = 0, (cat.r = 0), g.shake(1))
        }
        const list = todo()
        if (g.hand.tap && g.t > 0.15) {
          const q = list[list.length - 1]
          if (q) {
            const b = button(q)
            if (Math.abs(g.hand.x - b.x) < w * 0.17 && Math.abs(g.hand.y - b.y) < h * 0.16) {
              q.off = 0.001
              g.play(close)
              g.freeze(25)
              if (list.length === 1) g.say(tr('Jetzt!', 'Now!'), cat.x, floor - u * 36, { size: 8 })
              else g.play(() => setTimeout(open, 90))
            } else g.shake(0.6)
          } else if (!cat.y) {
            cat.vy = u * 112
            g.play(() => plop(6))
            g.burst(cat.x, floor, 10, { color: '#fffdf6', round: true })
          }
        }
        const x = spot()
        if (!g.over && Math.abs(x - cat.x) < u * 8 && cat.y < u * 17) {
          hit = 0.001
          g.shake(3.5)
          g.freeze(110)
          g.play(() => (boom(), void sfx('stretch', 0.6)))
          g.burst(cat.x + u * 8, floor - u * 14, 24, { color: ['#f2a24a', '#fffdf6'], v: 90 })
          g.lose(todo().length ? tr('Das Tutorial hat gewonnen. Es kam bis Seite 48.', 'The tutorial won. It made it to page 48.') : tr('Seite 1 noch mal: Der Boden ist unten.', 'Page 1 again: the ground is below.'))
        }
        if (!g.over && x < cat.x - u * 14) g.win(tr('Tutorial 1 von 48 geschafft.', 'Tutorial 1 of 48 completed.'))
      },
      draw() {
        const c = g.c
        g.room('#a9d8f0', '#7fb069', floor)
        c.fillStyle = '#fffdf6'
        for (let i = 0; i < 4; i++) {
          const x = ((i * 0.31 + 1 - ((g.t * 0.05) % 1)) % 1.2) * g.w
          for (const k of [-1, 0, 1]) (c.beginPath(), c.arc(x + k * u * 7, g.h * (0.12 + (i % 2) * 0.1), u * (k ? 5 : 7.5), 0, 7), c.fill())
        }
        c.fillStyle = '#6b9c57'
        for (let i = 0; i < 14; i++) c.fillRect((((i * 0.09 - g.t * 0.35) % 1.2) + 1.2) % 1.2 * g.w - u * 8, floor + u * (3 + (i % 3) * 5), u * 7, u * 1.6)
        // What is coming: a fork, upright
        const x = spot()
        if (x < g.w + u * 20 && x > -u * 30) (g.shade(x, floor + u, u * 16), g.put('fork', x, floor + u * 3, u * 30, { ay: 1, crop: [0, 0.4, 1, 0.6], r: Math.sin(g.t * 9) * 0.03 }))
        const run = cat.y ? 0 : Math.abs(Math.sin(g.t * 13)) * u * 3
        g.shade(cat.x, floor + u, u * 26 * (1 - clamp(cat.y / u / 70)))
        g.put('sp-katze', cat.x - (hit ? hit * u * 60 : 0), floor - u * 15 - cat.y - run, u * 34, { r: hit ? -hit * 7 : cat.y ? cat.r - 0.2 : Math.sin(g.t * 13) * 0.1 })
        for (const q of wins) {
          if (q.off > 0.25) continue
          const i = wins.indexOf(q)
          const p = back(clamp((g.t - (n - 1 - i) * 0.07 + 0.05) * 6)) * (q.off ? 1 - q.off / 0.25 : 1)
          c.save()
          c.translate(q.x, q.y)
          c.scale(p, p)
          g.box(-w / 2, -h / 2, w, h, '#fffdf6', u * 2.4)
          c.fillStyle = '#17131a'
          c.beginPath()
          c.roundRect(-w / 2, -h / 2, w, u * 7, [u * 2.4, u * 2.4, 0, 0])
          c.fill()
          g.write(`Tutorial ${n - i} ${tr('von', 'of')} 48`, 0, -h / 2 + u * 3.6, u * 3.6, { color: '#fff' })
          g.write(q.text, 0, -u * 2.4, u * 4.9, { w: w * 0.9 })
          const hot = i === todo().length - 1
          g.box(q.b * w * 0.27 - w * 0.15, h * 0.28 - h * 0.13, w * 0.3, h * 0.26, hot ? '#f0341a' : '#c9c4bd', h * 0.13, false)
          g.write(tr('Weiter', 'Next'), q.b * w * 0.27, h * 0.285, u * 5, { color: '#fff' })
          c.restore()
        }
      },
      bot() {
        const list = todo()
        const q = list[list.length - 1]
        if (q) {
          const b = button(q)
          return [b.x, b.y, far(g.hand.x, g.hand.y, b.x, b.y) < u * 4 && !g.hand.down && g.t > 0.5]
        }
        const x = spot() - cat.x
        return [g.w / 2, g.h * 0.5, x < u * 27 && x > 0 && !cat.y && !g.hand.down]
      },
    }
  },
})
