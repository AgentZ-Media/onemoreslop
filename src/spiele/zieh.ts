import { boom, crack, plop, sfx } from '../audio'
import { tr } from '../lang'
import { clamp, micro } from './stage'

const stuff = [['fork', 0.3, 26], ['up-garnele', 0.48, 15], ['up-tick', 0.64, 24], ['trophy', 0.8, 24], ['sp-karpfen', 1, 34]] as const
/** Something is hanging out of the nose. It gets longer. */
export default micro({
  id: 'zieh',
  ask: tr('Zieh!', 'Pull!'),
  hint: tr('Anfassen, runterziehen, nachfassen', 'Grab, pull down, grab again'),
  secs: 7.5,
  pics: ['nose', ...stuff.map((x) => x[0])],
  late: tr('Das meiste ist noch drin. Es fühlt sich wohl.', 'Most of it is still in there. It likes it.'),
  start(g) {
    const u = g.u
    const S = Math.min(u * 58, g.h * 0.46)
    const nose = { x: g.w / 2, y: S * 0.44 + u * 11 }
    const hole = { x: nose.x - S * 0.158, y: nose.y + S * 0.38 }
    const all = Math.max(u * 170, g.h * 2.1) * (1 + g.hard * 0.5)
    let out = u * 20
    let jam = 0
    let tug = 0
    let seen = 0
    let drop = 0
    let creak = 0
    return {
      step(dt) {
        tug *= Math.exp(-dt * 9)
        if (drop) return void (drop += dt)
        const f = g.hand
        if (f.tap) (creak = 0, g.play(() => plop(1)))
        if (f.down && f.dy > 0 && f.y > hole.y - u * 12) {
          let d = f.dy
          tug = Math.min(1, tug + (d / u) * 0.06)
          // Things get stuck in the nostril and then come out all at once.
          if (jam > 0) {
            jam -= d
            d *= 0.12
            if (jam <= 0) {
              seen++
              g.freeze(70)
              g.shake(2)
              g.burst(hole.x, hole.y, 16, { color: ['#e8f6d8', '#fffdf6'], round: true, v: 80, up: -40 })
              g.play(() => (crack(seen), plop(seen + 2)))
              if (seen === stuff.length) {
                drop = 0.001
                g.shake(4)
                g.play(() => (boom(), void sfx('sneeze', 0.6)))
                g.burst(hole.x, hole.y, 46, { color: ['#e8f6d8', '#fffdf6', '#f0b429'], round: true, v: 140, up: -60 })
                g.say(tr('Ah, da ist er ja.', 'Oh, there he is.'), g.w * 0.5, g.h * 0.5, { size: 7 })
                g.win(tr('Die Nase ist jetzt frei. Sie klingt wie ein Flur.', 'The nose is clear. It has an echo now.'))
              }
            }
          }
          out = Math.min(all, out + d * 1.25)
          creak += d
          if (creak > u * 16) (creak = 0, g.play(() => crack(Math.floor(Math.random() * 3))))
          if (jam <= 0 && seen < stuff.length && out >= all * stuff[seen][1]) jam = u * (9 + g.hard * 9)
        }
      },
      draw() {
        const c = g.c
        g.room('#a7c7c0', '#8db0a8', g.h * 0.8)
        const f = drop * u * 260 * drop
        const y1 = hole.y + out + f
        // The noodle, wet and wavy, heaped up at the bottom
        const pile = g.h - u * 14
        c.lineCap = c.lineJoin = 'round'
        const from = drop ? hole.y + f : hole.y - u * 3
        for (const [w, color] of [[u * 5, '#b9791a'], [u * 3.8, '#ffd873'], [u * 1.2, '#fff0bd']] as const) {
          c.strokeStyle = color
          c.lineWidth = w
          c.beginPath()
          c.moveTo(hole.x, from)
          for (let y = from; y < Math.min(y1, pile); y += u * 3) c.lineTo(hole.x + Math.sin(y / u / 7 - out / u / 7 + g.t * 2) * u * 2.4 * clamp((y - hole.y) / (u * 20)) * (1 - tug * 0.7), y)
          const heap = clamp((y1 - pile) / u, 0, 400)
          for (let i = 0; i < heap; i += 2.4) c.lineTo(hole.x + Math.sin(i * 0.17) * u * (6 + i * 0.075), pile + Math.cos(i * 0.31) * u * (2 + i * 0.012) - i * 0.03 * u)
          c.stroke()
        }
        for (const [i, [img, at, size]] of stuff.entries()) {
          if (i > seen - 1 && !(i === seen && jam > 0)) continue
          const y = i === seen ? hole.y : hole.y + out - all * at + u * 14 + f
          const on = Math.min(y, pile - u * (size * 0.24) - i * u * 2)
          const fly = i === stuff.length - 1 && drop ? drop : 0
          g.put(img, hole.x + (y > on ? (i % 2 ? 1 : -1) * u * (12 + i * 5) : 0) + fly * u * 20, fly ? Math.min(g.h - u * 26, hole.y + u * 20 + fly * u * 60) : on, u * size, { r: Math.sin(g.t * 3 + i) * 0.12 + (y > on ? i : 0) + fly * 2, crop: i === seen && jam > 0 ? [0, 0.62, 1, 0.38] : undefined, ay: i === seen && jam > 0 ? 0 : 0.5 })
        }
        const s = jam > 0 ? 0.12 : 0
        g.put('nose', nose.x, nose.y + tug * u * 3.4, S, { sy: 1 + tug * 0.13 + s, sx: 1 + s * 1.3 - tug * 0.04, r: Math.sin(g.t * 34) * (jam > 0 ? 0.03 : 0) })
        if (jam > 0) g.write(tr('Fester!', 'Harder!'), nose.x + S * 0.52, nose.y, u * 8 * (1 + Math.sin(g.t * 20) * 0.06), { fat: true, r: 0.14 })
        g.write(`${((out / all) * 9.4).toLocaleString(tr('de', 'en'), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`, g.w - u * 16, g.h * 0.72, u * 9, { fat: true })
      },
      bot() {
        const f = g.hand
        const top = hole.y + u * 5
        const low = g.h - u * 9
        if (!f.down) return f.y > top + u * 6 ? [hole.x, top] : [hole.x, top, true]
        return f.y > low - u * 5 ? [hole.x, f.y, false] : [hole.x, low, true]
      },
    }
  },
})
