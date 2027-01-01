import { burp, crack, slurp, toss } from '../audio'
import { tr } from '../lang'
import { back, clamp, far, micro } from './stage'

const forms = tr(['Anlage KAP', 'Anlage N', 'Anlage Oma', 'Beleg: Wurst', 'Formular 27b'], ['Form 1099', 'Schedule C', 'Receipt: ham', 'Form W-2', 'Form 27B/6'])
type Sheet = { x: number; y: number; r: number; x0: number; y0: number; x1: number; y1: number; t: number; text: string; dead?: boolean }
/** It is made of forms and wants more of them. */
export default micro({
  id: 'drache',
  ask: tr('Füttern!', 'Feed it!'),
  hint: tr('Formulare ins offene Maul werfen: einfach hintippen', 'Tap the open mouth to throw forms into it'),
  secs: 8,
  pics: ['eye', 'pencil', 'fork'],
  late: tr('Der Drache ist verhungert. Er war absetzbar.', 'The dragon starved. It was tax deductible.'),
  start(g) {
    const u = g.u
    const need = g.level < 2 ? 2 : g.level < 6 ? 3 : 4
    const S = Math.min(u * 42, g.h * 0.4)
    const d = { x: g.w / 2, y: g.h * 0.4, open: 0, chew: 0 }
    const air: Sheet[] = []
    let ate = 0
    let hot = 0
    const speed = 1 + g.hard * 0.9
    const wide = () => Math.sin(g.t * 2.7 * speed - 0.6) > -0.25
    const jaw = () => ({ x: d.x, y: d.y + S * 0.26 })
    const paper = (x: number, y: number, r: number, text: string, s = 1) => {
      const c = g.c
      c.save()
      c.translate(x, y)
      c.rotate(r)
      c.scale(s, s)
      const w = u * 17
      const h = u * 22
      g.box(-w / 2, -h / 2, w, h, '#fffdf6', u * 0.5)
      c.fillStyle = '#7fae8c'
      c.fillRect(-w / 2, -h / 2, w, u * 4.4)
      g.write(text, 0, -h / 2 + u * 2.3, u * 2.5, { w: w * 0.9 })
      c.fillStyle = '#c9d8cb'
      for (let i = 0; i < 5; i++) c.fillRect(-w * 0.4, -h * 0.2 + i * u * 2.9, w * (i % 2 ? 0.8 : 0.6), u * 1.3)
      c.restore()
    }
    return {
      step(dt) {
        d.x = g.w / 2 + Math.sin(g.t * 1.25 * speed) * (g.w * 0.5 - S * 0.72) * 0.9
        d.y = g.h * 0.4 + Math.sin(g.t * 2.1) * u * 4
        d.chew = Math.max(0, d.chew - dt * 2.4)
        hot = Math.max(0, hot - dt)
        d.open += ((d.chew ? 0 : wide() ? 1 : 0) - d.open) * Math.min(1, dt * 16)
        if (g.hand.tap && air.filter((a) => !a.dead).length < 2) {
          air.push({ x: g.w / 2, y: g.h - u * 20, x0: g.w / 2, y0: g.h - u * 20, x1: g.hand.x, y1: g.hand.y, r: 0, t: 0, text: forms[(ate + air.length) % forms.length] })
          g.play(toss)
        }
        for (const a of air) {
          a.t += dt * (a.dead ? 1 : 3.1)
          if (a.dead) {
            a.y += a.t * u * 130 * dt
            a.x += Math.sin(a.t * 7) * u * 30 * dt
            a.r += dt * 2
            continue
          }
          a.x = a.x0 + (a.x1 - a.x0) * a.t
          a.y = a.y0 + (a.y1 - a.y0) * a.t - Math.sin(a.t * Math.PI) * u * 14
          a.r += dt * 11
          if (a.t < 1) continue
          const j = jaw()
          if (far(a.x, a.y, j.x, j.y) < S * 0.36 && d.open > 0.5 && !g.over) {
            ate++
            a.t = 9
            d.chew = 0.6
            g.freeze(55)
            g.shake(1.5)
            g.play(ate === need ? burp : slurp)
            g.burst(j.x, j.y, 18, { color: ['#fffdf6', '#c9d8cb', '#7fae8c'], v: 80 })
            if (ate === need) (g.say(tr('Rülps. Stattgegeben.', 'Burp. Approved.'), j.x, d.y - S * 0.5, { size: 7 }), g.win(tr('Er hat dir 4 € erstattet. In Knochen.', 'You got a $4 refund. In bones.')))
          } else {
            a.dead = true
            a.t = 0
            hot = 0.4
            g.play(() => crack(1))
          }
        }
        for (let i = air.length; i--; ) if (air[i].t > 8 || air[i].y > g.h * 1.2) air.splice(i, 1)
      },
      draw() {
        const c = g.c
        g.room('#51405e', '#3a2d45', g.h * 0.74)
        c.fillStyle = '#5d4a6b'
        for (let y = 0; y < g.h * 0.74; y += u * 13) for (let x = (y / u / 13) % 2 ? -u * 11 : 0; x < g.w; x += u * 22) (c.beginPath(), c.roundRect(x + u * 0.7, y + u * 0.7, u * 20.6, u * 11.6, u), c.fill())
        // Neck and body: a wobbling pile of files
        const j = jaw()
        for (let i = 15; i > 0; i--) {
          const k = i / 15
          const x = d.x + (g.w * 0.5 - d.x) * k * k + Math.sin(g.t * 3 + i * 0.7) * u * 4 * (1 - k)
          const y = d.y + S * 0.3 + (g.h * 0.86 - d.y - S * 0.3) * k
          paper(x, y, Math.sin(i * 2.3 + g.t * 1.4) * 0.5, forms[i % forms.length], (0.9 + k * 1.3) * (S / u / 42))
        }
        // Head
        c.save()
        c.translate(d.x, d.y)
        c.rotate(Math.sin(g.t * 2.6) * 0.07)
        for (const i of [-1, 1]) g.put('fork', i * S * 0.36, -S * 0.42, S * 0.66, { r: i * 0.5 + Math.PI, crop: [0, 0, 1, 0.42] })
        for (let i = 0; i < 9; i++) paper(Math.cos((i / 9) * 6.28) * S * 0.36, Math.sin((i / 9) * 6.28) * S * 0.3, (i / 9) * 6.28, '', (S / u / 42) * 0.86)
        g.box(-S * 0.44, -S * 0.42, S * 0.88, S * 0.8, '#fffdf6', S * 0.16)
        for (const i of [-1, 1]) g.put('eye', i * S * 0.22, -S * 0.2, S * 0.3 * (hot ? 1.15 : 1), { r: Math.atan2(g.hand.y - d.y, g.hand.x - d.x) })
        c.strokeStyle = '#17131a'
        c.lineWidth = u * 1.8
        c.lineCap = 'round'
        for (const i of [-1, 1]) (c.beginPath(), c.moveTo(i * S * 0.4, -S * 0.42), c.lineTo(i * S * 0.1, -S * 0.32), c.stroke())
        c.restore()
        const chew = d.chew ? Math.abs(Math.sin(g.t * 26)) * 0.12 : 0
        g.put('mouth', j.x, j.y, S * (0.42 + d.open * 0.38), { crop: d.open > 0.5 ? [0, 0.5, 0.5, 0.5] : [0.5, 0.5, 0.5, 0.5], sy: 1 - chew })
        for (const a of air) if (a.t < 8) paper(a.x, a.y, a.r, a.text, a.dead ? 0.7 : 1 - a.t * 0.4)
        // What is still in your hand
        for (let i = 0; i < need - ate; i++) paper(g.w / 2 + (i - (need - ate - 1) / 2) * u * 9, g.h - u * 19 + back(clamp(1 - d.chew)) * u, (i - 1) * 0.16, forms[(ate + i) % forms.length], 0.95)
        if (g.hand.seen && !g.over) (c.strokeStyle = '#ffd400', (c.lineWidth = u * 0.8), c.beginPath(), c.arc(g.hand.x, g.hand.y, u * 4, 0, 7), c.stroke())
      },
      bot() {
        // Where the mouth will be when the paper arrives.
        const t = g.t + 0.33
        const x = g.w / 2 + Math.sin(t * 1.25 * speed) * (g.w * 0.5 - S * 0.72) * 0.9
        const y = g.h * 0.4 + Math.sin(t * 2.1) * u * 4 + S * 0.26
        const good = Math.sin(t * 2.7 * speed - 0.6) > -0.1 && Math.sin((t - 0.12) * 2.7 * speed - 0.6) > -0.1 && !d.chew && !air.length
        return [x, y, good && !g.hand.down]
      },
    }
  },
})
