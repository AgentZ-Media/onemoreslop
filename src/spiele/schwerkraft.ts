import { nope, plop, siren } from '../audio'
import { tr } from '../lang'
import { back, between, clamp, micro } from './stage'

const things = ['ball', 'trophy', 'brain', 'up-garnele', 'nose', 'up-schnell', 'tangle-a', 'ear']
/** Up is down, and then it is not. */
export default micro({
  id: 'schwerkraft',
  ask: tr('Fang alles!', 'Catch it all!'),
  hint: tr('Er folgt dir. Oben und unten sind nicht fertig', 'He follows you. Up and down are not finished yet'),
  secs: 8,
  survive: true,
  pics: ['sp-muskel', ...things],
  start(g) {
    const u = g.u
    let up = false
    let flip = 2.7
    let warn = 0
    const man = { x: g.w / 2, y: 1, r: 0, sq: 0 }
    const items: { x: number; y: number; vy: number; r: number; img: string; got?: number }[] = []
    let next = 0.35
    let missed = 0
    let got = 0
    const lives = g.level < 4 ? 2 : 1
    const G = g.h * (0.62 + g.hard * 0.34)
    const top = u * 25
    const floor = g.h - u * 25
    const place = () => floor + (top - floor) * (1 - man.y)
    const H = u * 38
    return {
      step(dt) {
        flip -= dt
        warn = flip < 0.6 && !g.over ? 1 : 0
        if (flip < 0 && !g.over) {
          up = !up
          flip = between(2.1, 2.9) - g.hard * 0.5
          g.shake(2)
          g.play(() => siren(1))
          g.say(up ? tr('Jetzt nach oben.', 'Up it is.') : tr('Doch nach unten.', 'Down after all.'), g.w / 2, g.h * 0.5, { size: 7 })
        }
        man.y += ((up ? 0 : 1) - man.y) * Math.min(1, dt * 9)
        man.r += ((up ? Math.PI : 0) - man.r) * Math.min(1, dt * 9)
        man.sq *= Math.exp(-dt * 8)
        const to = clamp(g.hand.seen ? g.hand.x : g.w / 2, u * 14, g.w - u * 14)
        man.x += (to - man.x) * Math.min(1, dt * 17)
        next -= dt
        if (next < 0 && !g.over && g.left > 1.1) {
          next = 1.02 - g.hard * 0.3
          const side = Math.max(u * 16, g.w * 0.16)
          items.push({ x: clamp(man.x + (man.x > g.w / 2 ? -1 : 1) * between(0.3, 1) * Math.min(g.w * 0.5, u * 66), side, g.w - side), y: g.h * 0.5, vy: (up ? 1 : -1) * g.h * 0.24, r: between(0, 6), img: things[Math.floor(Math.random() * things.length)] })
        }
        const line = place()
        for (const it of items) {
          if (it.got) {
            it.got += dt
            continue
          }
          it.vy += (up ? -G : G) * dt
          it.vy = clamp(it.vy, -g.h, g.h)
          it.y += it.vy * dt
          it.r += dt * 2
          const settled = Math.abs(man.y - (up ? 0 : 1)) < 0.2
          if (settled && Math.abs(it.x - man.x) < u * 20 && Math.abs(it.y - line) < u * 11 && !g.over) {
            it.got = 0.001
            got++
            man.sq = 1
            g.freeze(30)
            g.play(() => plop(got))
            g.burst(it.x, it.y, 9, { v: 50 })
          } else if ((it.y < u * 6 && up) || (it.y > g.h - u * 11 && !up)) {
            it.got = 9
            missed++
            g.shake(1.5)
            g.burst(it.x, it.y, 14, { color: ['#d2432a', '#8a3a1c'], round: true })
            g.play(nope)
            if (missed >= lives + 1 && !g.over) g.lose(tr('Es liegt alles am Boden. Welcher Boden, wird noch geklärt.', 'It is all on the floor. We are still working out which floor.'))
          }
        }
        for (let i = items.length; i--; ) if ((items[i].got ?? 0) > 0.4) items.splice(i, 1)
        if (g.left < 0.1 && !g.over) g.note = tr(`${got} gefangen. Newton hat gekündigt.`, `${got} caught. Newton has handed in his notice.`)
      },
      draw() {
        const c = g.c
        g.room('#ffdf9e', '#ffdf9e', g.h)
        for (const [y, on] of [[0, up], [g.h - u * 12, !up]] as const) {
          c.fillStyle = on ? '#d2432a' : '#e9c37d'
          c.fillRect(-u * 6, y - (y ? 0 : u * 6), g.w + u * 12, u * (y ? 24 : 12))
          if (on && warn) (c.fillStyle = Math.sin(g.t * 40) > 0 ? '#fffdf6' : '#d2432a', c.fillRect(-u * 6, y - (y ? 0 : u * 6), g.w + u * 12, u * (y ? 24 : 12)))
        }
        // A plain arrow, so that nobody has to guess
        c.save()
        c.translate(g.w / 2, g.h / 2)
        c.rotate(man.r)
        c.fillStyle = '#f2cb7c'
        c.beginPath()
        c.moveTo(-u * 7, -u * 17)
        c.lineTo(u * 7, -u * 17)
        c.lineTo(u * 7, u * 2)
        c.lineTo(u * 16, u * 2)
        c.lineTo(0, u * 19)
        c.lineTo(-u * 16, u * 2)
        c.lineTo(-u * 7, u * 2)
        c.fill()
        c.restore()
        for (const it of items) {
          if ((it.got ?? 0) > 1) continue
          const p = it.got ? 1 - it.got / 0.4 : 1
          g.put(it.img, it.got ? man.x + (it.x - man.x) * p : it.x, it.got ? it.y + (up ? 1 : -1) * u * 6 * (1 - p) : it.y, u * 17 * back(clamp(p)), { r: it.r })
        }
        g.put('sp-muskel', man.x, place() + (up ? -u * 2 : u * 2), H, { r: man.r + clamp(g.hand.vx / u / 900, -0.25, 0.25), sx: 1 + man.sq * 0.18, sy: 1 - man.sq * 0.16 })
        g.write(`${got}`, u * 12, g.h * 0.5, u * 11, { fat: true })
        for (let i = 0; i < lives; i++) g.put('ball', g.w - u * (9 + i * 10), g.h * 0.5, u * 9, { a: i < missed ? 0.2 : 1 })
      },
      bot() {
        const it = items.filter((q) => !q.got).sort((a, b) => (up ? a.y - b.y : b.y - a.y))[0]
        return [it ? it.x : g.w / 2, g.h * 0.5, true]
      },
    }
  },
})
