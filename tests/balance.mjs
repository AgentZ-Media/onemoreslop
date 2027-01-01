// Plays the whole game as arithmetic, like a fairly attentive person. Shows when things happen, run after run.
// SLOP_LANG=en node tests/balance.mjs [runs] [--idle=0.3] [--all]     --idle: share of the time in which nobody touches anything
import * as eco from '../src/eco.ts'
import { offers } from '../src/goods.ts'
import { muscleCost, muscles, skills, variants } from '../src/skills.ts'

const runs = Number(process.argv[2]) || 3
const arg = (k, d) => Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d)
const idle = arg('idle', 0.25)
const all = process.argv.includes('--all')
const e = eco.newEver()
const clock = (t) => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`
const big = (n) => n.toExponential(1).replace('e+', 'e')
let ever = 0
for (let n = 1; n <= runs; n++) {
  const r = eco.newRun(n, n > 1 ? variants[(n * 3) % variants.length].id : '')
  if (e.muscles.finger) for (const f of ['finger1', 'finger2', 'finger3']) r.own.add(f)
  if (e.muscles.keller) (r.own.add('keller'), (r.lv.karte = 5), (r.cards.bild = 5), (r.lv['p-dose'] = 2))
  r.aha = 3 * (e.muscles.kopf ?? 0)
  let s = eco.sum(r, e)
  let t = n === 1 ? 95 : 25 // the film at the beginning
  let busy = 0
  let gap = 0
  let longest = [0, '']
  let lastBuy = t
  const log = []
  const buy = (name, show) => {
    if (t - lastBuy > longest[0]) longest = [t - lastBuy, name]
    lastBuy = t
    busy = show
    log.push(`${clock(t)} ${name}`)
  }
  const step = 0.5
  const quick = (id) => (n > 1 ? 1.2 : offers.find((o) => o.id === id).big ? 8 : 3)
  let done = 0
  while (t < 40 * 3600 && !done) {
    t += step
    const front = ['spiel', 'video', 'web', 'bild'].find((a) => eco.open(r, a))
    let gain = eco.rates(r, s, front) * step
    if (busy > 0) busy -= step
    else if ((t / 60) % 1 > idle) {
      const has = (x) => r.own.has(x)
      const slots = has('wand') ? 9 : has('vier') ? 4 : has('zwei') ? 2 : 1
      // One deliberate action per area, in likes per second. The areas are written against the same numbers.
      gain += { bild: eco.worth(r, s, 'bild', slots, 2.5) / (has('schnell') ? 1.9 : 2.4), web: eco.worth(r, s, 'web', 12, 8) / 6, video: eco.worth(r, s, 'video', 30, 18) / 11, spiel: eco.worth(r, s, 'spiel', 50, 25) / 14 }[front] * step
    }
    if (s.rules.has('gold')) gain *= 1.4
    if (s.rules.has('geruecht')) gain *= 1.2
    r.likes += gain
    r.total += gain
    if (eco.learn(r, s)) {
      s = eco.sum(r, e)
    }
    // the tree: the cheapest node that is reachable
    for (;;) {
      const k = skills.filter((x) => !r.skills.has(x.id) && x.cost <= r.aha && (!x.area || eco.open(r, x.area)) && (!x.needs.length || x.needs.some((y) => r.skills.has(y)))).sort((a, b) => a.cost - b.cost || Math.random() - 0.5)[0]
      if (!k) break
      r.aha -= k.cost
      r.skills.add(k.id)
      s = eco.sum(r, e)
      busy += 4
    }
    if (busy > 0) continue
    const next = offers.filter((o) => !r.own.has(o.id) && eco.open(r, o.area) && (!o.needs || r.own.has(o.needs))).sort((a, b) => eco.price(a, s) - eco.price(b, s))
    const cheap = e.muscles.adresse ? 0.01 : 1
    const o = next[0]
    const cost = o ? eco.price(o, s) * (o.opens ? cheap : 1) : Infinity
    if (r.likes >= cost) {
      r.likes -= cost
      r.own.add(o.id)
      s = eco.sum(r, e)
      buy(o.id, quick(o.id))
      continue
    }
    // Repeatable things only as long as they do not delay the next offer by much.
    const spare = Math.max(r.likes * 0.35, 0)
    const w = eco.works.filter((x) => eco.open(r, x))
    if (eco.open(r, 'keller')) {
      const c = eco.cardCost(r, s)
      if (eco.watts(r, s) > eco.cardsAll(r)) {
        if (c < spare) {
          r.likes -= c
          r.lv.karte = eco.cardsAll(r) + 1
          const best = w.sort((a, b) => eco.unit(s, b) - eco.unit(s, a))
          for (const x of eco.works) r.cards[x] = 0
          r.cards[best[0]] = r.lv.karte
        }
      } else {
        const p = eco.power.filter((x) => eco.powerCost(r, s, x.id) < spare).sort((a, b) => eco.powerCost(r, s, a.id) / a.gives - eco.powerCost(r, s, b.id) / b.gives)[0]
        if (p) {
          r.likes -= eco.powerCost(r, s, p.id)
          r.lv['p-' + p.id] = (r.lv['p-' + p.id] ?? 0) + 1
        }
      }
    }
    for (const x of w) {
      const q = eco.qualityCost(r, s, x)
      if (q < r.likes * 0.35) {
        r.likes -= q
        r.lv['q-' + x] = (r.lv['q-' + x] ?? 0) + 1
        s = eco.sum(r, e)
      }
    }
    // Leaves when the exit is open and the next offer is far away, or later when the new model would weigh much more.
    if (r.total > eco.goal(r, s) && (n > 1 || !next.length)) done = t
    gap = Math.max(gap, t - lastBuy)
  }
  const kg = eco.weighs(r, s)
  e.kg += kg
  e.kgAll += kg
  e.ends.push('x' + n)
  ever += t
  console.log(`\nmodel ${n} ${r.variant}  ${clock(t)}  total ${big(r.total)}  +${kg} kg  aha ${r.level} (${r.skills.size}/${skills.length} nodes)  cards ${eco.cardsAll(r)}  quality ${eco.works.map((x) => r.lv['q-' + x] ?? 0)}  longest wait ${Math.round(longest[0])}s before ${longest[1]}   so far ${clock(ever)}`)
  if (n === 1 || all) console.log(log.join('\n'))
  for (;;) {
    const m = muscles.filter((x) => (e.muscles[x.id] ?? 0) < x.max && muscleCost(x, e.muscles[x.id] ?? 0) <= e.kg && (!x.ends || e.ends.length >= x.ends) && (!x.needs.length || x.needs.some((y) => e.muscles[y]))).sort((a, b) => muscleCost(a, e.muscles[a.id] ?? 0) - muscleCost(b, e.muscles[b.id] ?? 0))[0]
    if (!m) break
    e.kg -= muscleCost(m, e.muscles[m.id] ?? 0)
    e.muscles[m.id] = (e.muscles[m.id] ?? 0) + 1
  }
}
