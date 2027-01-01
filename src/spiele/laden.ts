import { boom, crack, drum, plop } from '../audio'
import { tr } from '../lang'
import { micro } from './stage'

const steps = tr(['Lade Boden', 'Lade den anderen Boden', 'Zähle Bäume', 'Frage die Bäume', 'Suche die Wüste', 'Fast', 'Wirklich fast'], ['Loading floor', 'Loading the other floor', 'Counting trees', 'Asking the trees', 'Looking for the desert', 'Nearly', 'Honestly, nearly'])
/** A loading bar for people who like to help. */
export default micro({
  id: 'laden',
  ask: tr('Schieb an!', 'Push it!'),
  hint: tr('Balken nach rechts schieben, immer wieder', 'Push the bar to the right, again and again'),
  secs: 7,
  pics: ['kai', 'up-finger1'],
  late: tr('99 %. Der Rest kommt per Post.', '99%. The rest will arrive by post.'),
  start(g) {
    const u = g.u
    const bw = Math.min(g.w * 0.84, u * 128)
    const bh = u * 21
    const bx = (g.w - bw) / 2
    const by = g.h * 0.47
    let p = 0.03
    let heat = 0
    let stuck = 0
    const need = 3 + Math.floor(g.hard * 4)
    let burst = 0
    let step = 0
    let push = 0
    return {
      step(dt) {
        heat *= Math.exp(-dt * 5)
        push *= Math.exp(-dt * 9)
        if (burst) return void (burst += dt)
        const f = g.hand
        const on = f.down && Math.abs(f.y - by) < bh * 1.5
        if (p < 0.99) {
          if (on && f.dx > 0) {
            const k = (0.62 - p * 0.24) / (1 + g.hard * 0.7)
            p = Math.min(0.99, p + (f.dx / (u * 100)) * k)
            heat = Math.min(1, heat + (f.dx / u) * 0.02)
            push = 1
          } else p = Math.max(0.03, p - dt * (0.05 + g.hard * 0.07))
          const s = Math.floor(p * 14)
          if (s !== step) (s > step && g.play(() => drum(s)), (step = s))
          if (p >= 0.99) (g.shake(2.4), g.play(() => crack(2)), g.say(tr('Klemmt.', 'Stuck.'), bx + bw * 0.8, by - bh * 1.3, { size: 8 }))
        } else if (f.tap && Math.abs(f.y - by) < bh * 1.9) {
          stuck++
          heat = 1
          g.freeze(45)
          g.shake(1.4 + stuck * 0.6)
          g.play(() => plop(stuck + 1))
          g.burst(bx + bw, by, 10, { v: 70 })
          if (stuck >= need) {
            burst = 0.001
            g.shake(4)
            g.play(boom)
            g.burst(bx + bw, by, 50, { v: 150, color: ['#f0341a', '#ffd400', '#fffdf6'] })
            g.win(tr('104 %. Das Spiel hat jetzt mehr, als es wollte.', '104%. The game now has more than it asked for.'))
          }
        }
      },
      draw() {
        const c = g.c
        g.room('#efe2c4', '#dcb878', g.h * 0.7)
        c.fillStyle = '#e4c68c'
        c.beginPath()
        c.ellipse(g.w * 0.25, g.h * 0.71, g.w * 0.4, u * 7, 0, Math.PI, 0)
        c.ellipse(g.w * 0.8, g.h * 0.71, g.w * 0.34, u * 10, 0, Math.PI, 0)
        c.fill()
        const j = (Math.random() - 0.5) * heat * u * 1.5
        const lean = p >= 0.99 ? Math.sin(g.t * 34) * 0.4 : 0
        // The frame
        g.box(bx - u * 2, by - bh / 2 - u * 2 + j, bw + u * 4, bh + u * 4, '#17131a', bh * 0.4)
        g.box(bx, by - bh / 2 + j, bw, bh, '#fffdf6', bh * 0.32, false)
        const w = burst ? bw * (1.04 + burst * 2.4) : Math.max(bh * 0.7, bw * p)
        c.save()
        if (!burst) (c.beginPath(), c.roundRect(bx, by - bh / 2 + j, bw, bh, bh * 0.32), c.clip())
        c.fillStyle = '#f0341a'
        c.beginPath()
        c.roundRect(bx, by - bh / 2 + j + lean * u, w, bh, bh * 0.32)
        c.fill()
        c.fillStyle = '#ffffff30'
        for (let x = ((g.t * u * 22) % (u * 12)) - u * 12; x < w; x += u * 12) (c.beginPath(), c.moveTo(bx + x, by + bh / 2), c.lineTo(bx + x + u * 5, by + bh / 2), c.lineTo(bx + x + u * 12, by - bh / 2), c.lineTo(bx + x + u * 7, by - bh / 2), c.fill())
        c.restore()
        const e = Math.min(bx + w, g.w + u * 30)
        g.put('kai', e - u * 13 - push * u * 1.5, by + u * 4 + j, u * 34, { r: 0.24 + push * 0.12 + lean * 0.1, sx: 1 - push * 0.06 })
        g.write(`${burst ? 104 : Math.floor(p * 100)}${tr(' %', '%')}`, g.w / 2, by - bh * 1.42, u * 17, { fat: true })
        g.write((p >= 0.99 && !burst ? tr('Draufhauen!', 'Hit it!') : burst ? tr('Zu viel geladen', 'Loaded too much') : steps[Math.min(6, Math.floor(p * 7))] + '…'), g.w / 2, by + bh * 1.35, u * 6.4, { w: g.w * 0.9 })
      },
      bot() {
        if (p >= 0.99) return [bx + bw * 0.8, by, Math.floor(g.t * 14) % 2 === 0]
        const x = g.hand.x
        const back = !g.hand.down
        // A long push, lift, back to the left.
        if (back) return x > g.w * 0.3 ? [g.w * 0.22, by] : [g.w * 0.22, by, true]
        return x > g.w * 0.86 ? [x, by, false] : [g.w * 0.92, by, true]
      },
    }
  },
})
