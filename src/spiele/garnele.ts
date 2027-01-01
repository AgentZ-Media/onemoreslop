import { heart, sfx, thud } from '../audio'
import { tr } from '../lang'
import { clamp, far, micro } from './stage'

/** A first date. She is very sensitive about fast movements. */
export default micro({
  id: 'garnele',
  ask: tr('Ganz langsam!', 'Slowly!'),
  hint: tr('Rose hinüberziehen, ohne sie zu erschrecken', 'Drag the rose across without scaring her'),
  secs: 8.5,
  pics: ['sp-diva', 'sp-garnele', 'rose', 'eye'],
  late: tr('Sie hat bestellt. Für 1 Person.', 'She has ordered. A table for 1.'),
  start(g) {
    const u = g.u
    const table = g.h * 0.72
    const she = { x: g.w - u * 24, y: table - u * 24 }
    const rose = { x: u * 14, y: table - u * 14 }
    let held = false
    let fear = 0
    let speed = 0
    let gone = 0
    let kiss = 0
    // One picture wide in a bit more than half the time.
    const limit = Math.max(u * 26, (g.w - u * 60) / (4.1 - g.hard * 0.7))
    return {
      step(dt) {
        if (gone) gone += dt
        if (kiss) kiss += dt
        if (g.hand.tap && far(g.hand.x, g.hand.y, rose.x, rose.y) < u * 17) (held = true, g.play(thud))
        if (!g.hand.down) held = false
        const d = held ? Math.hypot(g.hand.dx, g.hand.dy) / Math.max(dt, 0.004) : 0
        speed += (d - speed) * Math.min(1, dt * 7)
        if (held && !g.over) {
          rose.x = clamp(rose.x + g.hand.dx, u * 5, g.w - u * 5)
          rose.y = clamp(rose.y + g.hand.dy, u * 16, table - u * 4)
        }
        fear = clamp(fear + (speed > limit * 1.5 ? (speed / limit - 1.2) * 1.1 : -0.55) * dt)
        if (fear >= 1 && !g.over) {
          gone = 0.001
          g.shake(2.6)
          g.freeze(120)
          g.play(() => void sfx('sneeze', 0.6))
          g.burst(she.x, she.y, 20, { color: ['#ff8a70', '#fffdf6'] })
          g.lose(tr('Sie ist an der Decke. Kai nennt es „vertikales Date“.', 'She is on the ceiling. Kai calls it a “high-level date”.'))
        }
        if (far(rose.x, rose.y, she.x, she.y) < u * 25 && !g.over) {
          kiss = 0.001
          g.play(heart)
          g.burst(she.x - u * 8, she.y - u * 6, 14, { img: 'pout', size: 2.2, g: -30, up: 30 })
          g.say(tr('Für mich?', 'For me?'), she.x - u * 10, she.y - u * 27, { size: 6.5 })
          g.win(tr('Sie sagt, du riechst nach Zitrone. Das ist gut. Glaube ich.', 'She says you smell of lemon. That is good. I think.'))
        }
      },
      draw() {
        const c = g.c
        g.room('#8f2f3f', '#6d2030', table)
        c.fillStyle = '#ffd98a'
        for (let i = 0; i < 9; i++) (c.beginPath(), c.arc(g.w * (0.06 + i * 0.11), g.h * 0.16 + Math.sin(i * 1.4) * u * 4, u * 1.2, 0, 7), c.fill())
        const j = (fear > 0.35 ? fear : 0) * u * 1.8
        const x = she.x + (Math.random() - 0.5) * j
        const y = she.y + (Math.random() - 0.5) * j
        if (gone) g.put('sp-garnele', she.x - u * 4, Math.max(u * 22, she.y - gone * u * 190), u * 46, { r: gone * 5 })
        else g.put('sp-diva', x, y, u * 58, { flip: true, sy: 1 + Math.sin(g.t * 2.4) * 0.015 + fear * 0.12, sx: 1 - fear * 0.08, r: kiss ? -0.1 : fear * 0.12 })
        // The tablecloth
        c.fillStyle = '#fffdf6'
        c.beginPath()
        c.moveTo(-u * 6, table)
        c.lineTo(g.w + u * 6, table)
        for (let k = 12; k >= 0; k--) c.quadraticCurveTo((g.w * (k + 0.5)) / 12, table + u * (k % 2 ? 21 : 13), (g.w * k) / 12, table + u * 16)
        c.fill()
        c.fillStyle = '#e8dccb'
        c.fillRect(-u * 6, table, g.w + u * 12, u * 1.2)
        // How nervous she is
        const bw = u * 40
        const bx = she.x - bw * 0.62
        const by = table + u * 6
        g.write(tr('Nerven', 'Nerves'), bx - u * 1.5 - u * 8, by + u * 1.6, u * 4, { color: '#17131a' })
        g.box(bx, by, bw, u * 3.6, '#e8dccb', u * 1.8, false)
        g.box(bx, by, Math.max(u * 3.6, bw * fear), u * 3.6, fear > 0.6 ? '#c22713' : '#e88a1a', u * 1.8, false)
        g.put('rose', rose.x, rose.y, u * 34, { r: 0.25 + clamp(g.hand.vx / u / 300, -0.4, 0.4) * (held ? 1 : 0), ay: 0.5 })
        if (!held && !g.over && Math.sin(g.t * 6) > 0) (c.strokeStyle = '#fffdf6', (c.lineWidth = u * 0.7), c.beginPath(), c.arc(rose.x, rose.y, u * 15, 0, 7), c.stroke())
      },
      bot() {
        if (!held) return [rose.x, rose.y, far(g.hand.x, g.hand.y, rose.x, rose.y) < u * 4]
        const d = far(g.hand.x, g.hand.y, she.x, she.y)
        const k = (limit * 1.15 * 0.016) / Math.max(1, d)
        return [g.hand.x + (she.x - g.hand.x) * k, g.hand.y + (she.y + u * 6 - g.hand.y) * k, true]
      },
    }
  },
})
