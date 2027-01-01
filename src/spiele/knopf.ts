import { boom, crack, press, release, sfx } from '../audio'
import { tr } from '../lang'
import { back, clamp, far, micro } from './stage'

const begs = tr(
  ['Bitte.', 'Nur 1 Mal.', 'Da ist Geld drin.', 'Alle anderen haben gedrückt.', 'Ich bin sehr weich.', 'Deine Mutter hat gedrückt.', 'Du willst es doch auch.'],
  ['Please.', 'Just once.', 'There is money inside.', 'Everybody else pressed.', 'I am very soft.', 'Your mother pressed me.', 'I will not tell anyone.'],
)
/** It wants to be pressed. Later on, one word falls off the wall. */
export default micro({
  id: 'knopf',
  ask: tr('Drück nicht!', 'Don’t press!'),
  hint: tr('Was an der Wand steht, gilt', 'Whatever the wall says is the rule'),
  secs: 6.5,
  survive: false,
  pics: ['finger-a', 'finger-c'],
  start(g) {
    const u = g.u
    const cheats = g.level > 1 && Math.random() < 0.62
    const drop = cheats ? g.left * (0.34 + Math.random() * 0.22) : 99
    const b = { x: g.w / 2, y: g.h * 0.64 }
    let down = 0
    let fall = 0
    let vy = 0
    let said = 0.9
    let i = Math.floor(Math.random() * begs.length)
    let grow = 0
    const R = () => u * (20 + grow * 7)
    return {
      step(dt) {
        grow = clamp(grow + dt * 0.13)
        const real = g.t > drop + 0.35
        if (g.t > drop) {
          if (!vy) g.play(() => crack(2))
          vy += u * 260 * dt
          fall += vy * dt
        }
        said -= dt
        if (said < 0 && !g.over && !real) {
          said = 1.25
          g.say(begs[i++ % begs.length], b.x + (i % 2 ? -1 : 1) * u * 22, b.y - R() * 1.15, { size: 5.6 })
        }
        // It comes to meet you.
        if (g.hand.seen && !g.over) {
          b.x += (clamp(g.hand.x, u * 28, g.w - u * 28) - b.x) * Math.min(1, dt * 1.5)
          b.y += (clamp(g.hand.y, g.h * 0.56, g.h - u * 34) - b.y) * Math.min(1, dt * 1.2)
        }
        down += ((down > 0.5 && g.over ? 1 : 0) - down) * Math.min(1, dt * 6)
        if (g.hand.tap && far(g.hand.x, g.hand.y, b.x, b.y) < R() * 1.02) {
          down = 1
          g.freeze(100)
          g.play(() => press(1, 'flesh'))
          g.shake(real ? 1.4 : 4)
          if (real) {
            g.burst(b.x, b.y, 24, { v: 90 })
            g.win(tr('Richtig. Das „nicht“ war nur geklebt.', 'Correct. The “don’t” was only taped on.'))
          } else {
            g.play(() => (boom(), void sfx('crash', 0.5)))
            g.burst(b.x, b.y, 40, { v: 130, img: 'finger-c', size: 3.6 })
            g.lose(tr('Es war das Licht. In Belgien.', 'It was the light switch. For Belgium.'))
          }
        }
        if (g.left < 0.06 && !g.over) {
          if (cheats) g.lose(tr('Das „nicht“ lag schon auf dem Boden. Seit 3 Sekunden.', 'The “don’t” had been on the floor for 3 seconds.'))
          else (g.play(() => release('flesh')), g.win(tr('Der Knopf ist enttäuscht. Er hatte sich schön gemacht.', 'The button is disappointed. It had dressed up.')))
        }
      },
      draw() {
        const c = g.c
        const dark = g.over && !g.won && down > 0.4
        g.room(dark ? '#17131a' : '#cfe0d2', dark ? '#0d0a0f' : '#a9bfae', g.h * 0.62)
        const size = Math.min(u * 21, g.h * 0.15)
        const top = g.h * (g.portrait ? 0.2 : 0.22)
        const color = dark ? '#3b343f' : '#17131a'
        const p = back(clamp(g.t * 4))
        const [one, two] = tr(['DRÜCK', 'NICHT'], ['DON’T', 'PRESS'])
        const loose = tr(two, one)
        for (const [k, word] of [one, two].entries()) {
          const falls = word === loose
          const y = top + k * size * 0.98 + (falls ? fall : 0)
          if (y < g.h + size) g.write(word, g.w / 2 + (falls ? Math.sin(fall / u / 30) * u * 6 : 0), y, size * p, { fat: true, color: falls ? (dark ? '#5a1c12' : '#f0341a') : color, r: falls ? Math.min(0.5, fall / u / 160) : 0, w: g.w * 0.9 })
        }
        const r = R()
        const pulse = 1 + Math.sin(g.t * 7) * 0.02
        g.shade(b.x, b.y + r * 0.82, r * 2.7, 0.22)
        c.save()
        c.translate(b.x, b.y)
        c.scale(1, 0.72)
        c.fillStyle = dark ? '#2b2530' : '#efe9dd'
        c.beginPath()
        c.arc(0, r * 0.42, r * 1.24, 0, 7)
        c.fill()
        c.fillStyle = dark ? '#3a0f08' : '#a91d0a'
        c.beginPath()
        c.ellipse(0, r * 0.3, r * pulse, r * pulse, 0, 0, 7)
        c.fill()
        c.fillStyle = dark ? '#5a1c12' : '#f0341a'
        c.beginPath()
        c.ellipse(0, r * (0.28 * down - 0.02 - (1 - down) * 0.06), r * pulse, r * pulse, 0, 0, 7)
        c.fill()
        c.fillStyle = '#ffffff2e'
        c.beginPath()
        c.ellipse(-r * 0.3, r * (0.28 * down - 0.44), r * 0.42, r * 0.2, -0.4, 0, 7)
        c.fill()
        c.restore()
        g.put('mouth', b.x, b.y + r * (0.2 * down + 0.12), r * 0.62, { crop: g.t % 1.25 < 0.7 && !g.over ? (g.t * 9) % 2 < 1 ? [0.5, 0, 0.5, 0.5] : [0, 0, 0.5, 0.5] : [0.5, 0.5, 0.5, 0.5] })
      },
      bot() {
        return g.t > drop + 0.5 ? [b.x, b.y, true] : [g.w * 0.2, g.h * 0.84]
      },
    }
  },
})
