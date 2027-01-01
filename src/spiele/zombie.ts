import { boom, heart, plop } from '../audio'
import { tr } from '../lang'
import { back, between, clamp, far, micro } from './stage'

const who = ['sp-horst', 'sp-nonne', 'sp-zahnarzt', 'sp-oma', 'sp-katze', 'sp-muskel', 'sp-taube']
const hello = tr(['Mahlzeit!', 'Moin!', 'Schönen Feierabend!', 'Auch hier?', 'Grüß Gott!', 'Tach!'], ['Morning!', 'How are the kids?', 'Lovely weather!', 'After you!', 'You alright?', 'Happy Friday!'])
const names = ['Uwe', 'Gabi', 'Ingo', 'Petra', 'Olaf', 'Heike', 'Bernd', 'Ute']
/** They come closer because nobody has said hello yet. */
export default micro({
  id: 'zombie',
  ask: tr('Grüß sie!', 'Say hello!'),
  hint: tr('Jeden Zombie antippen, bevor er vor dir steht', 'Tap every zombie before it reaches you'),
  secs: 7.5,
  pics: who,
  start(g) {
    const u = g.u
    const n = Math.min(9, 4 + Math.ceil(g.level * 0.6))
    const all = Array.from({ length: n }, (_, i) => ({
      img: who[(i + g.level) % who.length], name: names[(i * 3 + g.level) % names.length], x: g.w * (0.16 + 0.68 * ((i * 0.38 + 0.15) % 1)), at: 0.1 + (i * 4.6) / n, z: 0, hi: 0, r: between(-0.2, 0.2), text: hello[(i + g.level) % hello.length],
    }))
    const speed = 0.36 + g.hard * 0.2
    const y = (z: number) => g.h * 0.34 + z * z * g.h * 0.3
    const size = (z: number) => u * (27 + z * z * 60)
    let greeted = 0
    let greedy = 0
    return {
      step(dt) {
        greedy = Math.max(0, greedy - dt * 5)
        for (const a of all) {
          if (a.hi) {
            a.hi += dt
            continue
          }
          if (g.t < a.at || g.over) continue
          a.z += dt * speed
          if (a.z >= 1) {
            g.shake(3)
            g.play(boom)
            g.say(tr('Unhöflich.', 'How rude.'), a.x, y(1) - u * 20, { size: 8 })
            g.lose(tr(`${a.name} hat sich beschwert. Schriftlich. Mit Blut.`, `${a.name} has filed a complaint. In blood.`))
          }
        }
        if (g.hand.tap) {
          greedy = 1
          const a = all.filter((q) => !q.hi && q.z > 0.02 && far(g.hand.x, g.hand.y, q.x, y(q.z)) < size(q.z) * 0.56 + u * 3).sort((p, q) => q.z - p.z)[0]
          if (a) {
            a.hi = 0.001
            greeted++
            g.freeze(40)
            g.shake(0.7)
            g.play(() => (plop(greeted), heart()))
            g.say(a.text, a.x, y(a.z) - size(a.z) * 0.5, { size: 6 })
            g.burst(a.x, y(a.z), 9, { img: 'pout', size: 1.8, g: -20, up: 30 })
            if (greeted === n) g.win(tr('Alle sind gegangen. Sie müssen morgen früh raus.', 'They all went home. They have an early start tomorrow.'))
          }
        }
      },
      draw() {
        const c = g.c
        g.room('#d9cfe6', '#8d9a86', g.h * 0.42)
        c.fillStyle = '#fffdf6'
        c.beginPath()
        c.arc(g.w * 0.8, g.h * 0.17, u * 9, 0, 7)
        c.fill()
        for (let i = 0; i < 7; i++) {
          const x = g.w * (0.04 + i * 0.155)
          g.box(x, g.h * 0.42 - u * (8 + (i % 3) * 3), u * 9, u * (9 + (i % 3) * 3), '#a7a3b4', u * 3, false)
        }
        for (const a of [...all].sort((p, q) => p.z - q.z)) {
          if (!a.z || a.hi > 0.9) continue
          const s = size(a.z)
          const sway = Math.sin(g.t * 4 + a.at * 9) * 0.1
          const p = clamp(a.hi / 0.9)
          const X = a.x + p * p * (a.x > g.w / 2 ? 1 : -1) * g.w * 0.6
          const Y = y(a.z) + Math.abs(Math.sin(g.t * 4 + a.at * 9)) * -s * 0.04 - Math.sin(p * 9) * u * 3
          g.shade(X, Y + s * 0.5, s * 0.8)
          g.put(a.img, X, Y, s * (a.hi ? 1 + Math.max(0, 0.18 - a.hi) : 1), { r: a.hi ? sway * 2 : sway + a.r, tint: a.hi ? undefined : '#9fd68b', flip: a.x > g.w / 2 })
          // The lanyard
          const bw = s * 0.4
          c.save()
          c.translate(X, Y + s * 0.14)
          c.rotate(sway * 1.4)
          c.strokeStyle = '#d2432a'
          c.lineWidth = s * 0.018
          c.beginPath()
          c.moveTo(-bw * 0.3, -s * 0.22)
          c.lineTo(0, -s * 0.03)
          c.lineTo(bw * 0.3, -s * 0.22)
          c.stroke()
          g.box(-bw / 2, -s * 0.03, bw, bw * 0.5, '#fffdf6', bw * 0.07)
          g.write(a.name, 0, bw * 0.19, bw * 0.24)
          c.restore()
        }
        // A greeting hand
        if (greedy > 0) g.put('up-finger1', g.w / 2, g.h + u * 8 - back(clamp(greedy)) * u * 14, u * 30, { r: Math.sin(g.t * 30) * 0.25 })
      },
      bot() {
        const a = all.filter((q) => !q.hi && q.z > 0.12).sort((p, q) => q.z - p.z)[0]
        return a ? [a.x, y(a.z), Math.floor(g.t * 9) % 2 === 0] : [g.w / 2, g.h * 0.6]
      },
    }
  },
})
