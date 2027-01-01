// The plug, and a pencil.
import { boom, drum, open, plop, pop, sfx, tap } from '../audio'
import { creature } from '../creature'
import { $, everybody, html, phone, rnd, speed, wait } from '../kit'
import { lang, tr } from '../lang'
import { anim as run, click, count, crowd, frames, keep, set, title } from '../stage'

let root: HTMLElement
export async function play(stage: HTMLElement) {
  root = stage
  const e = set('en-wall', `<div class="en-host"></div><svg class="en-cable"><path/></svg><div class="en-socket"><img class="en-snout" alt="" src="/cut/nose.webp"><div class="en-hole"><img alt="" src="/cut/finger-a.webp"></div><div class="en-hole"><img alt="" src="/cut/finger-b.webp"></div><button class="en-plug" aria-label="${tr('Stecker', 'Plug')}"><b>INTERNET</b></button></div><p class="en-note"></p>`)
  const kai = creature($('.en-host', e))
  const host = $('.en-host', e)
  const socket = $('.en-socket', e)
  const snout = $('.en-snout', e)
  const plug = $('.en-plug', e)
  const tips = [...e.querySelectorAll<HTMLElement>('.en-hole')]
  const cable = $('path', e)
  const note = $('.en-note', e)
  let d = 0
  let asked = false
  let helped = false
  /** d is how far the plug is out. The nose comes along for a while. */
  const draw = () => {
    const s = socket.offsetHeight
    const long = Math.min(d, s * 0.2)
    snout.style.transform = `scaleY(${1 + long / (s * 0.8)})`
    tips.forEach((t) => {
      t.style.transform = `translateY(${long * 0.98}px)`
      ;(t.firstElementChild as HTMLElement).style.transform = `translateY(${d - long}px)`
    })
    plug.style.transform = `translateY(${d}px)`
    const r = plug.getBoundingClientRect()
    const [x, y, floor] = [r.left + r.width / 2, r.bottom - 6, innerHeight * 0.93]
    if (helped) host.style.rotate = -d / 22 + 'deg'
    cable.setAttribute('d', `M${x} ${y}C${x} ${Math.max(y + 60, floor - 20)} ${x + 40} ${floor} ${x + innerWidth * 0.2} ${floor}H${innerWidth + 40}`)
  }
  draw()
  onresize = draw
  await wait(900)
  note.textContent = tr('Ziehen', 'Pull')
  await new Promise<void>((ok) => {
    let free = true
    const back = () => {
      let v = 0
      void frames((dt) => {
        v += (-d * 420 - v * 16) * dt
        d += v * dt
        draw()
        return !free || (Math.abs(d) < 0.5 && Math.abs(v) < 4)
      })
    }
    plug.onpointerdown = (ev) => {
      if (!free) return
      plug.setPointerCapture(ev.pointerId)
      const y0 = ev.clientY
      free = false
      const s = socket.offsetHeight
      let squeak = 0
      plug.onpointermove = (m) => {
        const pull = Math.max(0, m.clientY - y0)
        // Rubber, until somebody helps.
        d = helped ? pull * 0.9 : s * 0.24 * (1 - Math.exp(-pull / (s * 0.4)))
        draw()
        if (Math.floor(d / 14) !== squeak) (drum(rnd(4)), (squeak = Math.floor(d / 14)))
        if (!asked && pull > s * 0.32) {
          asked = true
          plug.onpointerup = plug.onpointercancel = plug.onpointermove = null
          free = true
          back()
          void question().then(() => (helped = true))
        }
        if (helped && d > s * 0.46) {
          plug.onpointermove = plug.onpointerup = plug.onpointercancel = plug.onpointerdown = null
          ok()
        }
      }
      plug.onpointerup = plug.onpointercancel = () => ((plug.onpointermove = null), (free = true), back())
    }
  })
  /** He asks once. Whatever the answer is, he helps. */
  async function question() {
    note.textContent = ''
    plug.classList.add('en-wait')
    kai.mood('sad')
    await wait(500)
    await kai.say(tr('War ich gut?', 'Was I good?'), 1200, 'gut')
    const a = html(`<div class="en-answer"><button>${tr('Ja.', 'Yes.')}</button><button>${tr('Geht so.', 'So-so.')}</button></div>`)
    e.append(a)
    const [yes, no] = a.querySelectorAll('button')
    const good = await Promise.race([click(yes).then(() => true), click(no).then(() => false)])
    a.remove()
    await wait(700)
    if (!good) await kai.say(tr('Danke. Das war die erste ehrliche Antwort hier.', 'Thank you. That is the first honest answer in here.'), 900)
    kai.mood('idle')
    await kai.say(tr('Komm. Zu zweit geht es leichter.', 'Come on. It is easier with 2.'), 900, 'e-gut-1')
    e.classList.add('en-both')
    kai.mood('work')
    plug.classList.remove('en-wait')
    note.textContent = tr('Noch mal ziehen', 'Pull again')
  }
  onresize = null
  plop(1)
  note.textContent = ''
  void sfx('sneeze', 1.1)
  snout.animate([{ transform: 'scaleY(1.25)' }, { transform: 'scaleY(.9)' }, { transform: 'scaleY(1.06)' }, { transform: 'none' }], { duration: 420 / speed, fill: 'forwards' })
  tips.forEach((t) => (t.style.visibility = 'hidden'))
  void run(plug, [{ transform: `translateY(${d}px)` }, { transform: `translateY(${innerHeight}px) rotate(24deg)` }], 420, 'cubic-bezier(.5, 0, 1, .7)')
  await wait(190)
  boom()
  root.classList.add('en-dark')
  e.remove()
  await wait(3000)
  sfx('splat', 0.35)
  await wait(900)
  await title(tr('Gesundheit.', 'Bless you.'), 1700, 'en-small')
  await wait(900)
  root.classList.remove('en-dark')
  return paper()
}

const pens = ['#3d3d42', '#e8412c', '#2f6fd6', '#f3b500', '#3fa34d', '#8a4b2a']
/** A white page, a pencil, no suggestions. */
async function paper() {
  const e = set('en-desk', `<h2>${tr('Mal dich.', 'Draw yourself.')}</h2><p class="en-sub">${tr('Es muss nicht gut werden.', 'It does not have to be good.')}</p><div class="en-sheet"><canvas width="900" height="900"></canvas></div><div class="en-pens">${pens.map((c, i) => `<button class="${i ? '' : 'on'}" style="--c:${c}" aria-label="${tr('Stift', 'Pencil')} ${i + 1}"></button>`).join('')}<button class="en-red" disabled>${tr('Fertig', 'Done')}</button></div><img class="en-pencil" alt="" src="/cut/pencil.webp">`)
  const c = $('canvas', e) as unknown as HTMLCanvasElement
  const g = c.getContext('2d')!
  g.fillStyle = '#fffefa'
  g.fillRect(0, 0, 900, 900)
  let color = pens[0]
  const all = [...e.querySelectorAll<HTMLElement>('.en-pens button:not(.en-red)')]
  const ready = $<HTMLButtonElement>('.en-red', e)
  const hand = $('.en-pencil', e)
  all.forEach((b, i) => (b.onclick = () => ((color = pens[i]), tap(), all.forEach((x) => x.classList.toggle('on', x === b)))))
  let from: number[] | undefined
  let ink = 0
  const at = (ev: PointerEvent) => {
    const r = c.getBoundingClientRect()
    return [((ev.clientX - r.left) / r.width) * 900, ((ev.clientY - r.top) / r.height) * 900]
  }
  // Graphite and wax: many small dabs with holes in them.
  const draw = (a: number[], b: number[]) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const thin = color === pens[0]
    g.fillStyle = color
    for (let k = 0; k <= d; k += 2.5) {
      const [x, y] = [a[0] + ((b[0] - a[0]) * k) / (d || 1), a[1] + ((b[1] - a[1]) * k) / (d || 1)]
      for (let j = 0; j < 9; j++) {
        const t = Math.random() * 7
        const r = Math.sqrt(Math.random()) * (thin ? 5.5 : 9)
        g.globalAlpha = 0.35 + Math.random() * 0.5
        g.fillRect(x + Math.cos(t) * r, y + Math.sin(t) * r, thin ? 2.4 : 3.4, thin ? 2.4 : 3.4)
      }
    }
    g.globalAlpha = 1
    ink += d
    if (ink > 250) ready.disabled = false
  }
  const follow = (ev: PointerEvent) => (hand.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)${from ? '' : ' rotate(5deg)'}`)
  c.onpointerdown = (ev) => {
    ev.preventDefault()
    c.setPointerCapture(ev.pointerId)
    from = at(ev)
    draw(from, from)
    follow(ev)
  }
  e.onpointermove = (ev) => {
    follow(ev)
    if (!from) return
    const to = at(ev)
    draw(from, to)
    from = to
  }
  c.onpointerup = c.onpointercancel = () => (from = undefined)
  await click(ready)
  c.onpointerdown = e.onpointermove = null
  await visitors(e)
  const small = document.createElement('canvas')
  small.width = small.height = 480
  small.getContext('2d')!.drawImage(c, 0, 0, 480, 480)
  keep({ drawing: small.toDataURL('image/webp', 0.85) })
}

/** One comes, looks, and likes it. Then the others hear of it. */
async function visitors(e: HTMLElement) {
  void run($('.en-pencil', e), [{ opacity: 1 }, { opacity: 0, translate: '30vw 40vh' }], 700)
  e.classList.add('en-hung')
  open()
  e.append(html(`<p class="en-count"><i></i><span class="en-slop"></span><span class="en-online"></span></p>`))
  const bar = $('.en-count i', e)
  const slop = $('.en-slop', e)
  const online = $('.en-online', e)
  const everyone = everybody()
  const tell = (n: number) => {
    const s = 100 * (1 - n / everyone)
    bar.style.width = s + '%'
    slop.textContent = 'Slop ' + s.toLocaleString(lang, { maximumFractionDigits: 1 }) + ' %'
    online.innerHTML = `<b>${count(n)}</b> ${n === 1 ? tr('echter Mensch online', 'real person online') : tr('echte Menschen online', 'real people online')}`
  }
  tell(1)
  const wide = innerWidth
  const small = phone() ? 0.74 : 1
  /** Somebody walks in from the side and stands still in front of the picture. x: -1 … 1. */
  const enter = async (n: number, x: number, row: number, ms: number) => {
    const p = html(`<i class="en-person" style="--k:${small * [1.12, 0.92, 0.76, 0.62][row]};z-index:${9 - row};bottom:${[2, 8, 13, 17][row]}vh"><img alt="" src="${crowd(n)}"></i>`)
    e.append(p)
    const to = wide / 2 + x * wide * 0.47
    p.classList.add('en-going')
    await run(p, [{ transform: `translateX(${x < 0 ? -90 : wide + 90}px)` }, { transform: `translateX(${to}px)` }], ms, 'linear')
    p.classList.remove('en-going')
    return p
  }
  const says = async (p: HTMLElement, t: string, ms = 2300) => {
    const b = html(`<b class="en-word">${t}</b>`)
    p.append(b)
    // Whoever stands at the edge still speaks inside the screen.
    const r = b.getBoundingClientRect()
    b.style.marginLeft = Math.max(0, 10 - r.left) - Math.max(0, r.right - wide + 10) + 'px'
    pop()
    await wait(ms)
    b.remove()
  }
  await wait(2200)
  const mama = await enter(3, phone() ? 0.3 : 0.2, 0, 3600)
  tell(2)
  await wait(2400) // She looks at it for a long time.
  const like = html(`<div class="en-like"><img alt="" src="/scene/who-mama.webp"><p><b>${tr('Mama', 'Mom')}</b> ${tr('gefällt das.', 'likes this.')}<small><i>${thumb}</i>${tr('Gerade eben', 'Just now')}</small></p></div>`)
  e.append(like)
  pop()
  await wait(3600)
  void says(mama, tr('Bist du das?', 'Is that you?'), 2000)
  await wait(1600)
  const oma = await enter(0, phone() ? -0.2 : -0.26, 0, 2600)
  tell(3)
  await says(oma, tr('Das kommt an den Kühlschrank.', 'That goes on the fridge.'))
  const horst = await enter(1, phone() ? -0.62 : -0.56, 1, 2300)
  tell(4)
  await says(horst, tr('Ist das ein Karpfen?', 'Is that a carp?'))
  const kid = await enter(2, phone() ? 0.74 : 0.5, 1, 1700)
  tell(5)
  await says(kid, tr('Kann ich auch.', 'I can do that too.'), 1700)
  like.classList.add('off')
  sfx('crowd', 0.9)
  const slots = phone() ? 13 : 24
  const rest = [24, 5, 17, 13, 22, 27, 9, 25, 30, 7, 6, 28, 12, 31, 10, 16, 14, 23, 11, 29, 18, 15, 20, 26].slice(0, slots)
  rest.forEach((n, i) => void wait(i * 130).then(() => enter(n, ((i * 0.618) % 1) * 1.9 - 0.95, 1 + (i % 3), 1500 + rnd(900))))
  let k = 0
  await frames((dt) => {
    k = Math.min(1, k + dt / 5.4)
    tell(k === 1 ? everyone : 5 + (everyone - 5) * k ** 5)
    return k === 1
  })
  const torben = html(`<div class="en-like en-torben"><img alt="" src="/img/torben.webp"><p><b>Torben</b> ${tr('Kein AI Slop.', 'Not AI slop.')}</p></div>`)
  e.append(torben)
  pop()
  await wait(2800)
  torben.remove()
}
/** The small blue one of old. */
const thumb = '<svg viewBox="0 0 16 16"><path fill="#5b74a8" d="M1 7h3v8H1z"/><path fill="#fff" stroke="#5b74a8" d="M5.500 7.500 8 4.500V1.500c1.800-.4 2.600 1 2.300 2.600L9.900 6.500h4c1 0 1.300 1.400.5 1.900.7.500.5 1.600-.2 1.800.5.600.2 1.500-.5 1.700.3.700-.1 1.600-1 1.600H8.500l-3-1z"/></svg>'
