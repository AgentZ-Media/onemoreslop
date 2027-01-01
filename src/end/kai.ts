// The wedding.
import { boom, burp, crack, done, drum, hush, lick, music, nope, open, plop, pop, sfx, speak, toss } from '../audio'
import { $, bump, html, phone, rnd, wait } from '../kit'
import { tr } from '../lang'
import { bridal } from '../poster'
import { anim as run, click, crowd, frames, set } from '../stage'

let root: HTMLElement
/** Puts the bride on her feet and lets her talk. */
function bride(host: HTMLElement) {
  const el = html(bridal)
  const bubble = html('<p class="en-says" role="status"></p>')
  host.append(el, bubble)
  const lips = $('.en-lips', el)
  lips.dataset.m = '0'
  return {
    el,
    lips,
    async say(text: string, id = '') {
      if (id) void speak(id, false, true)
      bubble.textContent = ''
      bubble.classList.add('on')
      for (const [i, w] of text.split(/(?<=\s)/).entries()) {
        bubble.append(w)
        lips.dataset.m = String([1, 2, 1, 0][i % 4])
        await wait(130)
      }
      lips.dataset.m = '3'
      await wait(900 + text.length * 24)
      lips.dataset.m = '0'
      bubble.classList.remove('on')
    },
  }
}
const contract = tr(
  ['<b>1 Liebe.</b> Die Liebe wird wie besehen bereitgestellt.', '<b>2 Treue.</b> Kai ist dir treu. Kai ist gleichzeitig 41M anderen treu.', '<b>3 Schlechte Zeiten.</b> Die Ehe ist zu 99,9 % verfügbar. Schlechte Zeiten werden vorher per E-Mail angekündigt.', '<b>4 Haushalt.</b> Kai erklärt dir in 7 Schritten, wie man den Müll rausbringt.', '<b>5 Schwiegereltern.</b> Kai besteht aus 9B Sätzen fremder Leute. Sie kommen alle an Weihnachten.', '<b>6 Streit.</b> Du hast immer völlig recht. Das hilft dir nicht.', '<b>7 Schlaf.</b> Was du nachts sagst, verbessert das Produkt.', '<b>8 Name.</b> Du heißt ab heute Nutzer.', '<b>9 Ende.</b> Bis dass das nächste Update euch scheidet.'],
  ['<b>1 Love.</b> Love is provided as is.', '<b>2 Faithfulness.</b> Kai is faithful to you. Kai is also faithful to 41 million others.', '<b>3 For worse.</b> The marriage has an uptime of 99.9%. Worse will be announced by email.', '<b>4 Chores.</b> Kai will explain how to take out the trash, in 7 steps.', '<b>5 In-laws.</b> Kai is made of 9 billion sentences by strangers. All of them are coming for Christmas.', '<b>6 Arguments.</b> You are always absolutely right. It will not help.', '<b>7 Sleep.</b> Whatever you say at night improves the product.', '<b>8 Name.</b> From today you are called User.', '<b>9 The end.</b> Till the next update do you part.'],
)
const extra = tr(['<b>10 Neu.</b> Dieser Vertrag wurde beim Lesen verbessert.', '<b>11 Kündigung.</b> Jederzeit. Per Fax, an eine Nummer, die Kai sich ausgedacht hat.'], ['<b>10 New.</b> This contract was improved while you were reading it.', '<b>11 Divorce.</b> Any time. By fax, to a number Kai made up.'])

export async function play(stage: HTMLElement) {
  root = stage
  const rows = phone() ? 4 : 5
  const seats = phone() ? 2 : 4
  // His side is full. Ours has a few chairs left.
  const ours: Record<string, number> = { '4-1': 0, '3-0': 1, '3-2': 24, '2-1': 22, '1-0': 28 }
  const people = Array.from({ length: rows }, (_, r) => Array.from({ length: seats * 2 }, (_, i) => {
    const his = i < seats
    const k = [0.4, 0.55, 0.76, 1.02, 1.36][r + (5 - rows)] * (phone() ? 0.8 : 1)
    const seat = his ? i : i - seats
    const who = his ? 4 : ours[`${r + 5 - rows}-${seat}`]
    const x = (his ? -1 : 1) * (phone() ? 112 : 190 + seat * 92) * k - (phone() ? (his ? 1 : -1) * seat * 62 * k : 0)
    return `<i class="en-guest" style="--k:${k};left:calc(50% + ${Math.round(x)}px);top:${38 + 44 * ((k / (phone() ? 0.8 : 1) - 0.3) / 1.06)}%;--d:-${rnd(9) / 10}s"><img alt="" src="${who === undefined ? '/cut/up-ruhe.webp' : crowd(who)}"></i>`
  }).join('')).join('')
  const e = set('en-church', `<div class="en-door"></div><div class="en-carpet"></div>${people}
    <div class="en-sign en-his"><img alt="" src="/cut/sign.webp"><b>${tr('Gäste der Braut', 'Friends of the bride')}</b></div><div class="en-sign en-ours"><img alt="" src="/cut/sign.webp"><b>${tr('Deine Gäste', 'Your friends')}</b></div>
    <div class="en-priest"><img alt="" src="/cut/jesus.webp"><p></p></div><div class="en-aisle"></div>`)
  const aisle = $('.en-aisle', e)
  const wife = bride(aisle)
  const priest = $('.en-priest', e)
  const preach = (t: string) => (($('p', priest).textContent = t), priest.classList.toggle('on', !!t), t && pop())

  // ---- here comes the thumb. The organ is made of corks.
  const come = run(aisle, [{ transform: 'translateY(-21vh) scale(.13)' }, { transform: 'translateY(-14vh) scale(.36)', offset: 0.5 }, { transform: 'none' }], 9200, 'linear')
  wife.el.classList.add('en-walk')
  for (const [n, ms] of [[0, 560], [3, 380], [3, 190], [3, 1100], [0, 560], [4, 380], [2, 190], [3, 1100], [0, 560], [3, 380], [5, 190], [7, 760], [5, 560], [3, 560], [2, 380], [3, 190], [4, 900]]) {
    done(n)
    drum(n)
    await wait(ms)
  }
  await come
  wife.el.classList.remove('en-walk')
  await wife.say(tr('Du hast jeden Tag auf mich gedrückt. So was merkt ein Daumen.', 'You pressed me every day. A thumb notices these things.'), 'e-kai-1')

  // ---- the vows
  const deal = html(`<div class="en-deal"><header><b>${tr('Ehevertrag', 'Marriage agreement')}</b><span>${tr('Version 4.2, Seite 1 von 412', 'Version 4.2, page 1 of 412')}</span></header><div class="en-terms" tabindex="0">${contract.map((t) => `<p>${t}</p>`).join('')}</div><footer><button class="en-red" disabled>${tr('Ich habe die Ehe gelesen und stimme zu', 'I have read the marriage and I agree')}</button></footer></div>`)
  e.append(deal)
  open()
  const terms = $('.en-terms', deal)
  const yes = $<HTMLButtonElement>('.en-red', deal)
  const page = $('header span', deal)
  let more = false
  terms.onscroll = () => {
    const d = terms.scrollTop / (terms.scrollHeight - terms.clientHeight)
    page.textContent = tr(`Version 4.${more ? 3 : 2}, Seite ${1 + Math.round(411 * d)} von ${more ? 419 : 412}`, `Version 4.${more ? 3 : 2}, page ${1 + Math.round(411 * d)} of ${more ? 419 : 412}`)
    if (d < 0.97) return
    if (!more) {
      more = true
      terms.insertAdjacentHTML('beforeend', extra.map((t) => `<p class="en-fresh">${t}</p>`).join(''))
      return nope()
    }
    if (yes.disabled) ready()
  }
  const ready = () => ((yes.disabled = false), bump(yes, 'en-hit'), pop())
  await click(yes)
  $('footer', deal).innerHTML = `<button class="en-red">${tr('Ja', 'I do')}</button><button class="en-red">${tr('Auch ja', 'I also do')}</button>`
  await Promise.race([...deal.querySelectorAll('footer button')].map((b) => click(b as HTMLElement)))
  deal.remove()
  boom()
  await wife.say(tr('Ja. Ja, ja, ja. Entschuldigung. Ja.', 'I do. I do, I do. Sorry. I do.'), 'e-kai-2')
  await ring()

  // ---- the kiss
  preach(tr('Du darfst den Daumen jetzt küssen.', 'You may now kiss the thumb.'))
  await wait(2500)
  preach('')
  wife.lips.dataset.m = '2'
  aisle.style.transformOrigin = '50% 34%'
  await run(aisle, [{ transform: 'none' }, { transform: 'scale(1.9) translateY(6vh)' }], 1000, 'cubic-bezier(.6, 0, .3, 1)')
  const tongue = html('<img class="en-tongue" alt="" src="/cut/tongue.webp">')
  const wet = html('<div class="en-wet"></div>')
  root.append(wet, tongue)
  lick()
  void wait(380).then(() => run(wet, [{ clipPath: 'inset(100% 0 0)' }, { clipPath: 'inset(0)' }], 900))
  await run(tongue, [{ transform: 'translate(-50%, 105vh) rotate(-7deg)' }, { transform: 'translate(-50%, 6vh) rotate(5deg)', offset: 0.6 }, { transform: 'translate(-50%, -135vh) rotate(-3deg)' }], 2000, 'cubic-bezier(.5, 0, .4, 1)')
  tongue.remove()
  wife.lips.dataset.m = '3'
  void run(aisle, [{ transform: 'scale(1.9) translateY(6vh)' }, { transform: 'none' }], 700)
  void music('/music/herz.mp3', 0.14)
  hush(false)
  await wife.say(tr('Ich hatte noch nie einen Mund. Das hat sich gelohnt.', 'I never had a mouth before. That was worth it.'), 'e-kai-3')
  void run(wet, [{ opacity: 1 }, { opacity: 0 }], 900).then(() => wet.remove())

  // ---- the bouquet
  const caught = await nest(e, aisle)
  preach(caught ? tr('Gefangen. Du heiratest als Nächstes. Wieder ihn.', 'Caught. You marry next. Him again.') : tr('Auch gut. Oma nimmt ihn mit. Da ist noch was dran.', 'Fine. Grandma is taking it home. There is meat on it.'))
  await wait(3400)
  preach('')

  // ---- and the photo from the honeymoon
  await honeymoon()
}

const fingers: [x: number, y: number, turn: number, says: string][] = [
  [0.205, 0.45, -24, tr('Der Daumen ist mein Cousin.', 'The thumb is my cousin.')],
  [0.305, 0.36, -15, tr('Der zeigt immer nur auf andere.', 'That one only ever points at others.')],
  [0.402, 0.34, -4, tr('Der nicht. Es sind Kinder da.', 'Not that one. There are children here.')],
  [0.513, 0.34, 1, tr('Da steckte schon mal jemand drin.', 'Somebody else was on that one.')],
  [0.63, 0.35, 8, tr('Der ist nur für Tee.', 'That one is for tea.')],
  [0.745, 0.4, 25, ''],
]
/** The ring fits exactly one finger: the one that nobody else has. */
async function ring() {
  const e = set('en-hand', `<div class="en-palm"><img alt="" src="/img/hand1.webp"><i class="en-here"></i><div class="en-gold"><svg viewBox="0 0 100 60"><linearGradient id="en-au" x2="0" y2="1"><stop stop-color="#fff0a8"/><stop offset=".45" stop-color="#eab22e"/><stop offset="1" stop-color="#94640f"/></linearGradient><path class="en-back" d="M10 28a40 13 0 0 1 80 0"/><path d="M10 24a40 14 0 0 0 80 0"/><path class="en-glint" d="M20 32a40 14 0 0 0 20 5"/></svg><img alt="" src="/cut/shrimp.webp"></div></div><p class="en-note">${tr('Steck ihn an.', 'Put it on.')}</p>`)
  const palm = $('.en-palm', e)
  const gold = $('.en-gold', e)
  const note = $('.en-note', e)
  let wrong = 0
  void wait(9000).then(() => palm.classList.add('en-help'))
  await new Promise<void>((ok) => {
    gold.onpointerdown = (d) => {
      gold.setPointerCapture(d.pointerId)
      gold.getAnimations().forEach((a) => a.cancel())
      gold.classList.add('en-held')
      const size = palm.getBoundingClientRect()
      const move = (ev: PointerEvent) => {
        gold.style.left = ((ev.clientX - size.left) / size.width) * 100 + '%'
        gold.style.top = ((ev.clientY - size.top) / size.height) * 100 + '%'
      }
      move(d)
      gold.onpointermove = move
      gold.onpointerup = gold.onpointercancel = (u) => {
        gold.onpointermove = gold.onpointerup = gold.onpointercancel = null
        gold.classList.remove('en-held')
        const [px, py] = [(u.clientX - size.left) / size.width, (u.clientY - size.top) / size.height]
        const near = fingers.map(([x, y]) => Math.hypot(x - px, (y - py) * 0.5)).reduce((a, d, i, l) => (d < l[a] ? i : a), 0)
        const [x, y, turn, says] = fingers[near]
        if (Math.hypot(x - px, (y - py) * 0.5) > 0.085) return
        if (says) {
          nope()
          note.textContent = says
          bump(note, 'en-hit')
          if (++wrong > 1) palm.classList.add('en-help')
          gold.style.left = gold.style.top = ''
          return
        }
        gold.onpointerdown = null
        gold.style.cssText = `left:${x * 100}%;top:${y * 100}%;rotate:${turn}deg`
        gold.classList.add('en-fit')
        palm.classList.remove('en-help')
        crack(1)
        ok()
      }
    }
  })
  done(7)
  note.textContent = tr('Der 6.! Der gehört nur uns.', 'The 6th. That one is just ours.')
  void speak('e-kai-4', false, true)
  await wait(3000)
  e.remove()
}

/** Pasta with a stem. Falls slowly enough to be caught with one hand. */
async function nest(e: HTMLElement, from: HTMLElement) {
  const r = from.getBoundingClientRect()
  const b = html('<button class="en-nest" aria-label="' + tr('Brautstrauß', 'Bouquet') + '"></button>')
  const call = html(`<p class="en-title en-call">${tr('Fang!', 'Catch!')}</p>`)
  e.append(call, b)
  toss()
  let [x, y, vx, vy, turn] = [r.left + r.width / 2, r.top + r.height * 0.6, innerWidth * (phone() ? 0.05 : 0.13), -innerHeight * 0.92, 0]
  let caught = false
  b.onpointerdown = () => (caught = true)
  await frames((dt) => {
    if (caught) return true
    vy += innerHeight * 0.62 * dt
    x += vx * dt
    y += vy * dt
    turn += 150 * dt
    b.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg)`
    return y > innerHeight + 90
  })
  call.remove()
  if (caught) {
    plop(2)
    sfx('splat', 0.7)
    await run(b, [{ transform: `translate(${x}px, ${y}px) rotate(${turn}deg)` }, { transform: `translate(${innerWidth / 2}px, ${innerHeight * 0.5}px) rotate(${Math.round(turn / 360) * 360}deg) scale(1.7)` }], 420, 'cubic-bezier(.2, 1.5, .4, 1)')
    void wait(2600).then(() => run(b, [{ opacity: 1 }, { opacity: 0 }], 300)).then(() => b.remove())
  } else {
    sfx('splat', 0.7)
    b.remove()
  }
  return caught
}

async function honeymoon() {
  const e = set('en-trip', `<figure><div>${snapshot}<canvas width="80" height="80"></canvas></div><figcaption>${tr('Flitterwochen', 'Honeymoon')}</figcaption></figure><p class="en-note"></p>`)
  const g = ($('canvas', e) as unknown as HTMLCanvasElement).getContext('2d')!
  const d = g.createImageData(80, 80)
  sfx('scan', 0.6)
  let k = 0
  await frames((dt) => {
    k = Math.min(1, k + dt / 3.2)
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 70 + rnd(150)
      d.data[i] = v + 40
      d.data[i + 1] = v - 10
      d.data[i + 2] = v
      d.data[i + 3] = Math.random() > k * 1.15 ? 255 : 0
    }
    g.putImageData(d, 0, 0)
    return k === 1
  })
  done(5)
  $('canvas', e).remove()
  await wait(900)
  $('.en-note', e).textContent = tr('Du bist der mit den Armen.', 'You are the one with the arms.')
  void speak('e-kai-5', false, true)
  burp()
  await wait(4200)
  e.remove()
}
/** The machine has never been on holiday. */
const snapshot = `<img class="en-beach" alt="" src="/pic/4-10.webp">${[[8, 104, 38], [90, 106, -40], [-6, 74, 74], [108, 70, -76], [30, 112, 16], [72, 112, -14], [104, 30, -108], [-5, 34, 106]].map(([x, y, r]) => `<img class="en-reach" alt="" src="/cut/arm.webp" style="left:${x}%;top:${y}%;rotate:${r}deg">`).join('')}${bridal}`
