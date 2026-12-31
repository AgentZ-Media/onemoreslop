// Four ways it can end. Each one gets the whole screen, something to do with your hands and its own last picture (poster.ts).
import './ends.css'
import type { EndId, Sum } from './act2'
import { boom, burp, crack, done, drum, heart, hush, lick, mark, music, nope, open, plop, pop, press, sfx, siren, speak, tap, thud, toss } from './audio'
import { clear } from './chats'
import { creature } from './creature'
import { $, any, bump, everybody, finish, game, html, icon, load, phone, rnd, speed, wait } from './kit'
import { lang, tr } from './lang'
import { bridal, everything, fingerprint, me, numbers, screen, waver, type Art } from './poster'

const root = html('<div id="en"></div>')
// A mouse that grabs the shrimp on the ring would otherwise drag a picture file around, and the ring drops halfway.
root.ondragstart = () => false
const run = (e: Element, k: Keyframe[], ms: number, easing = 'cubic-bezier(.3, 0, .2, 1)') => e.animate(k, { duration: ms / speed, easing, fill: 'forwards' }).finished
const click = (b: HTMLElement) => new Promise<void>((ok) => (b.onclick = () => (tap(), ok())))
const line = (id: string) => void speak(id, false)
/** Calls back on every frame until the callback says so. */
const frames = (step: (dt: number) => boolean | void) => new Promise<void>((ok) => {
  let last = performance.now()
  const f = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000) * speed
    last = now
    if (step(dt)) ok()
    else requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
/** Clears the stage for the next picture. */
function set(cls: string, inner: string) {
  const e = html(`<div class="en-set ${cls}">${inner}</div>`)
  root.append(e)
  return e
}
/** One sentence, alone, in the middle of everything. */
async function title(text: string, ms: number, cls = '') {
  const p = html(`<p class="en-title ${cls}">${text}</p>`)
  root.append(p)
  await wait(ms)
  p.classList.add('off')
  await wait(500)
  p.remove()
}
const count = (n: number) => Math.round(n).toLocaleString(lang)
const folk = (n: number) => `/folk/${n}.webp`

export async function finale(id: EndId, sum: Sum) {
  game.paused = game.busy = true
  game.last ||= 1 // Nothing is saved from here on.
  clear()
  hush(true)
  root.className = 'en-' + id
  root.replaceChildren()
  document.body.append(root)
  document.body.classList.add('en-on')
  const art = await { viel, kai, gut, weg }[id]()
  finish(id)
  await screen(root, id, sum, art)
}

// ================================================================ viel: everything, at once
async function viel(): Promise<Art> {
  const first = ['/img/cat', '/pic/1-4', '/web/h0', '/pic/3-6', '/pic/4-9', '/img/torben', '/pic/4-1', '/pic/3-1'].map((f) => f + '.webp')
  const todo = [...first, ...everything().filter((f) => !first.includes(f)).sort(() => Math.random() - 0.5)]
  const all = todo.length
  todo.forEach(load)
  const words = tr(['eine Katze', 'ein Hund', 'Horst', 'Nudeln', 'der Eiffelturm', 'Torben', 'eine Torte', 'Montag', 'das Meer', 'Steuern'], ['a cat', 'a dog', 'Horst', 'noodles', 'the Eiffel Tower', 'Torben', 'a cake', 'Monday', 'the sea', 'taxes'])
  const e = set('en-mill', `<div class="en-host"></div><p class="en-wish"></p><div class="en-mix"><canvas width="320" height="320"></canvas></div><p class="en-meter"><b>0</b> ${tr('Bilder drin', 'pictures in it')}<span></span></p><button class="en-red"></button>`)
  const kai = creature($('.en-host', e))
  kai.mood('happy')
  const N = 320
  const canvas = $('canvas', e) as unknown as HTMLCanvasElement
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  const box = document.createElement('canvas')
  box.width = box.height = N
  const b = box.getContext('2d', { willReadFrequently: true })!
  // A real average, not an effect: every picture is added up, pixel by pixel.
  const total = new Float32Array(N * N * 3)
  let n = 0
  const mix = (img: HTMLImageElement) => {
    if (!img.naturalWidth) return
    const s = Math.min(img.naturalWidth, img.naturalHeight)
    b.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, N, N)
    const d = b.getImageData(0, 0, N, N).data
    for (let i = 0, k = 0; i < total.length; i += 3, k += 4) ((total[i] += d[k]), (total[i + 1] += d[k + 1]), (total[i + 2] += d[k + 2]))
    n++
  }
  const beige = [214, 196, 168]
  let before = g.createImageData(N, N)
  /** f pulls every pixel towards the average of all pixels. Returns the difference to the picture before. */
  const show = (f = 0) => {
    const now = g.createImageData(N, N)
    for (let i = 0, k = 0; i < total.length; i += 3, k += 4) {
      for (let c = 0; c < 3; c++) now.data[k + c] = (total[i + c] / n) * (1 - f) + beige[c] * f
      now.data[k + 3] = 255
    }
    g.putImageData(now, 0, 0)
    return now
  }
  const change = (now: ImageData) => {
    let d = 0
    for (let k = 0; k < now.data.length; k += 16) d += Math.abs(now.data[k] - before.data[k])
    before = now
    return (d / (now.data.length / 16) / 255) * 100
  }
  const meter = $('.en-meter b', e)
  const diff = $('.en-meter span', e)
  const wish = $('.en-wish', e)
  const button = $<HTMLButtonElement>('.en-red', e)
  const plan = [1, 1, 2, 4, 8, 16, 32, all]
  const tell = (d: number) => (diff.textContent = tr('Unterschied: ', 'Difference: ') + d.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' %')
  let counted = 0
  let f = 0
  void kai.say(tr('Warum eigentlich einzeln?', 'Why one at a time?'), 1600, 'e-viel-1')
  // It goes on until three presses in a row change nothing.
  for (let step = 0, dead = 0; dead < 3; step++) {
    const size = Math.min(plan[step] ?? 0, todo.length)
    button.textContent = step < 2 || f === 1 ? tr('Noch eins', 'One more') : step < 7 ? tr(`Noch ${size}`, `${size} more`) : step === 7 ? tr('Alle', 'All of them') : tr('Alle noch mal', 'All of them again')
    await new Promise<void>((ok) => (button.onclick = () => ok()))
    button.onclick = null
    press(Math.min(1, step / 9))
    bump(button, 'en-hit')
    if (step < 8) wish.textContent = step === 7 ? tr('alles', 'everything') : words.slice(0, step + 1 + Math.max(0, step - 3)).join(', ')
    if (size) {
      const batch = todo.splice(0, size).map(load)
      const to = canvas.getBoundingClientRect()
      await Promise.all(batch.slice(0, 26).map(async (img, i) => {
        await wait(i * 45)
        const p = html(`<img class="en-fly" alt="" src="${img.src}" style="left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px">`)
        const a = Math.random() * 6.3
        const far = Math.max(innerWidth, innerHeight) * 0.75
        root.append(p)
        await run(p, [{ transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px) rotate(${rnd(80) - 40}deg) scale(.5)` }, { transform: 'none' }], 480, 'cubic-bezier(.5, 0, .3, 1)')
        if (i % 2 === 0) thud()
        mix(img)
        show()
        meter.textContent = count(++counted)
        await run(p, [{ opacity: 1 }, { opacity: 0 }], 160)
        p.remove()
      }))
      for (const [i, img] of batch.slice(26).entries()) {
        mix(img)
        meter.textContent = count(++counted)
        if (i % 5) continue
        show()
        await new Promise(requestAnimationFrame)
      }
      tell(change(show()))
    } else if (f < 1) {
      const from = f
      f = Math.min(1, f + 0.36)
      let k = 0
      await frames((dt) => {
        k = Math.min(1, k + dt * 2.4)
        show(from + (f - from) * k)
        meter.textContent = count(counted + all * k)
        return k === 1
      })
      counted += all
      tell(change(show(f)))
    } else {
      dead++
      nope()
      meter.textContent = count(++counted)
      tell(0)
      await wait(260)
    }
    if (step === 4) void kai.say(tr('Weiter. Da ist noch Platz.', 'Go on. There is still room.'), 1200)
    if (step === 7) void kai.say(tr('Das war alles. Wirklich alles.', 'That was everything. Literally everything.'), 1500, 'e-viel-2')
    if (dead === 1) kai.mood('think')
  }
  button.disabled = true
  await kai.say(tr('Es ändert sich nichts mehr. Dann ist es fertig.', 'Nothing changes any more. Then it is finished.'), 1500, 'e-viel-3')
  return museum(e, canvas, counted)
}

/** What is finished gets a frame, a guard and a critic. */
async function museum(before: HTMLElement, canvas: HTMLCanvasElement, counted: number): Promise<Art> {
  const e = set('en-hall', `<div class="en-hang"><div class="en-frame"></div></div>
    <div class="en-label"><b>Kai</b><i>${tr('Selbstporträt', 'Self-portrait')}</i><span>${tr(`${count(counted)} Bilder auf Leinwand`, `${count(counted)} pictures on canvas`)}</span><span>${tr('Bitte nicht berühren', 'Please do not touch')}</span></div>
    <img class="en-guard" alt="" src="${folk(9)}">`)
  const frame = $('.en-frame', e)
  frame.append(canvas)
  before.remove()
  boom()
  const art: Art = { canvas }
  const guard = $('.en-guard', e)
  const label = $('.en-label', e)
  await wait(1500)
  label.classList.add('on')
  mark(2)
  // Of course somebody touches it.
  let touch = () => {}
  const touched = new Promise<void>((ok) => (touch = ok))
  canvas.onpointerdown = (ev) => {
    const r = canvas.getBoundingClientRect()
    const [x, y] = [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]
    art.print = [x, y]
    canvas.onpointerdown = null
    fingerprint(canvas.getContext('2d')!, x * 320, y * 320, 26)
    siren(2)
    bump(guard, 'en-alarm')
    const last = label.lastElementChild!
    void wait(1300).then(() => (last.outerHTML = `<span><s>${last.textContent}</s></span><span class="en-new">${tr('Mit einem Fingerabdruck des Publikums', 'With a fingerprint by the audience')}</span>`, mark(4)))
    touch()
  }
  await Promise.race([touched, wait(7500)])
  await wait(art.print ? 3200 : 0)
  canvas.onpointerdown = null
  const review = html(`<div class="en-review"><small>${tr('Feuilleton', 'Arts')}</small><img alt="" src="/img/torben.webp"><p>${tr('„Hab ich als Kind auch gemacht.“', '“I did that when I was five.”')}</p><span>${tr('Torben, Kritiker', 'Torben, critic')}</span></div>`)
  e.append(review)
  open()
  await wait(3600)
  const likes = html(`<p class="en-self">${icon.heart}<b>0</b><span>${tr('Likes. Alle von derselben Adresse.', 'likes. All from the same address.')}</span></p>`)
  e.append(likes)
  const goal = everybody()
  let k = 0
  let beat = 0
  await frames((dt) => {
    k = Math.min(1, k + dt / 2.6)
    beat += dt
    $('b', likes).textContent = count(goal * k ** 4)
    if (beat > 0.22) (heart(), (beat = 0))
    return k === 1
  })
  await wait(2400)
  // Closer, until there is nothing else.
  for (const x of [review, label, likes]) void run(x, [{ opacity: 1 }, { opacity: 0 }], 500)
  const r = canvas.getBoundingClientRect()
  e.style.transformOrigin = `${r.left + r.width * 0.5}px ${r.top + r.height * 0.5}px`
  await run(e, [{ transform: 'none' }, { transform: `scale(${(Math.max(innerWidth, innerHeight) / r.width) * 1.6})` }], 2600, 'cubic-bezier(.6, 0, .4, 1)')
  root.classList.add('en-flat')
  e.remove()
  for (const t of tr(['Alles.', 'Auf einmal.', 'Es ist beige.'], ['Everything.', 'At once.', 'It is beige.'])) {
    thud()
    await title(t, t.length > 11 ? 2600 : 1100)
  }
  return art
}
// ================================================================ kai: the wedding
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
      if (id) line(id)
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
  ['<b>1 Liebe.</b> Die Liebe wird wie besehen bereitgestellt.', '<b>2 Treue.</b> Kai ist dir treu. Kai ist gleichzeitig 41 Millionen anderen treu.', '<b>3 Schlechte Zeiten.</b> Die Ehe ist zu 99,9 % verfügbar. Schlechte Zeiten werden vorher per E-Mail angekündigt.', '<b>4 Haushalt.</b> Kai erklärt dir in sieben Schritten, wie man den Müll rausbringt.', '<b>5 Schwiegereltern.</b> Kai besteht aus neun Milliarden Sätzen fremder Leute. Sie kommen alle an Weihnachten.', '<b>6 Streit.</b> Du hast immer völlig recht. Das hilft dir nicht.', '<b>7 Schlaf.</b> Was du nachts sagst, verbessert das Produkt.', '<b>8 Name.</b> Du heißt ab heute Nutzer.', '<b>9 Ende.</b> Bis dass das nächste Update euch scheidet.'],
  ['<b>1 Love.</b> Love is provided as is.', '<b>2 Faithfulness.</b> Kai is faithful to you. Kai is also faithful to 41 million others.', '<b>3 For worse.</b> The marriage has an uptime of 99.9%. Worse will be announced by email.', '<b>4 Chores.</b> Kai will explain how to take out the trash, in seven steps.', '<b>5 In-laws.</b> Kai is made of nine billion sentences by strangers. All of them are coming for Christmas.', '<b>6 Arguments.</b> You are always absolutely right. It will not help.', '<b>7 Sleep.</b> Whatever you say at night improves the product.', '<b>8 Name.</b> From today you are called User.', '<b>9 The end.</b> Till the next update do you part.'],
)
const extra = tr(['<b>10 Neu.</b> Dieser Vertrag wurde beim Lesen verbessert.', '<b>11 Kündigung.</b> Jederzeit. Per Fax, an eine Nummer, die Kai sich ausgedacht hat.'], ['<b>10 New.</b> This contract was improved while you were reading it.', '<b>11 Divorce.</b> Any time. By fax, to a number Kai made up.'])

async function kai(): Promise<Art> {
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
    return `<i class="en-guest" style="--k:${k};left:calc(50% + ${Math.round(x)}px);top:${38 + 44 * ((k / (phone() ? 0.8 : 1) - 0.3) / 1.06)}%;--d:-${rnd(9) / 10}s"><img alt="" src="${who === undefined ? '/cut/up-ruhe.webp' : folk(who)}"></i>`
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
  return { caught }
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
  note.textContent = tr('Der sechste. Der gehört nur uns.', 'The sixth. That one is just ours.')
  line('e-kai-4')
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
  line('e-kai-5')
  burp()
  await wait(4200)
  e.remove()
}
/** The machine has never been on holiday. */
const snapshot = `<img class="en-beach" alt="" src="/pic/4-10.webp">${[[8, 104, 38], [90, 106, -40], [-6, 74, 74], [108, 70, -76], [30, 112, 16], [72, 112, -14], [104, 30, -108], [-5, 34, 106]].map(([x, y, r]) => `<img class="en-reach" alt="" src="/cut/arm.webp" style="left:${x}%;top:${y}%;rotate:${r}deg">`).join('')}${bridal}`

// ================================================================ gut: the plug
async function gut(): Promise<Art> {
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
    await kai.say(tr('Komm. Zu zweit geht es leichter.', 'Come on. It is easier with two.'), 900, 'e-gut-1')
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
async function paper(): Promise<Art> {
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
  return { canvas: c }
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
    const p = html(`<i class="en-person" style="--k:${small * [1.12, 0.92, 0.76, 0.62][row]};z-index:${9 - row};bottom:${[2, 8, 13, 17][row]}vh"><img alt="" src="${folk(n)}"></i>`)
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
    pop()
    await wait(ms)
    b.remove()
  }
  await wait(2200)
  const mama = await enter(3, phone() ? 0.3 : 0.2, 0, 3600)
  tell(2)
  await wait(2400) // She looks at it for a long time.
  const like = html(`<div class="en-like"><img alt="" src="/faces/11.webp"><p><b>${tr('Mama', 'Mom')}</b> ${tr('gefällt das.', 'likes this.')}<small><i>${thumb}</i>${tr('Gerade eben', 'Just now')}</small></p></div>`)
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

// ================================================================ weg: nobody needs you
async function weg(): Promise<Art> {
  const stock = numbers(9, (i) => `/web/s${i}.webp`)
  const e = set('en-void', `<div class="en-game"><header><i></i><i></i><i></i><span>onemoreslop.com</span></header><div class="en-host"></div><div class="en-sites"></div><p class="en-got">${icon.heart}<b></b></p><button class="en-red">${tr('Ja, immer', 'Yes, always')}</button><img class="en-arrow" alt="" src="${phone() ? '/cut/finger-a.webp' : arrow}"></div><p class="en-note"></p>`)
  const win = $('.en-game', e)
  const sites = $('.en-sites', e)
  const got = $('.en-got b', e)
  const button = $<HTMLButtonElement>('.en-red', e)
  const mouse = $('.en-arrow', e)
  const note = $('.en-note', e)
  const kai = creature($('.en-host', e))
  kai.mood('work')
  let likes = 859e6
  let on = true
  const build = () => {
    likes += 1e6 * (3 + rnd(40))
    got.textContent = count(likes)
    sites.prepend(html(`<i style="--c:${any(['#5b3df5', '#8b5cf6', '#c9b79c', '#0f172a', '#d8573a'])}"><img alt="" src="${any(stock)}"></i>`))
    while (sites.children.length > 40) sites.lastElementChild!.remove()
  }
  numbers(40, () => '').forEach(build)
  // The button no longer waits for anybody.
  const self = async () => {
    while (on) {
      bump(button, 'en-auto')
      if (scale > 0.5) press(0.3)
      build()
      await wait(620)
    }
  }
  let scale = 1
  void self()
  await wait(2600)

  // ---- it steps aside, politely
  const polite = tr(['Schon erledigt.', 'Danke, passt.', 'Lass ruhig.', 'Wir melden uns.'], ['Already done.', 'All good, thanks.', 'No need.', 'We will be in touch.'])
  const spots = phone() ? [[0, -170], [-44, 50], [44, -90], [0, 0]] : [[-300, -40], [330, -150], [-120, -260], [0, 0]]
  let tries = 0
  await new Promise<void>((ok) => {
    let resting = false
    const away = () => {
      if (resting || tries >= 4) return
      resting = true
      button.style.translate = `${spots[tries][0]}px ${spots[tries][1]}px`
      button.textContent = polite[tries++]
      toss()
      void wait(900).then(() => ((resting = false), tries === 4 && ok()))
    }
    e.onpointermove = (ev) => {
      const r = button.getBoundingClientRect()
      if (Math.abs(ev.clientX - r.left - r.width / 2) < r.width / 2 + 34 && Math.abs(ev.clientY - r.top - r.height / 2) < r.height / 2 + 30) away()
      mouse.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`
    }
    e.onpointerdown = (ev) => (e.onpointermove!(ev), nope())
    // Whoever does not even try is not needed either.
    void (async () => {
      while (tries < 4) (await wait(8000), away())
    })()
  })
  e.onpointermove = e.onpointerdown = null
  await wait(500)

  // ---- your hand has a new job
  button.textContent = tr('Ja, immer', 'Yes, always')
  win.classList.add('en-hired')
  const r = button.getBoundingClientRect()
  mouse.style.transition = `transform ${900 / speed}ms cubic-bezier(.5, 0, .2, 1)`
  mouse.style.transform = `translate(${r.left + r.width * 0.62}px, ${r.top + r.height * 0.6}px)${phone() ? ' rotate(-16deg)' : ''}`
  await wait(1000)
  await kai.say(phone() ? tr('Dein Finger arbeitet jetzt hier.', 'Your finger works here now.') : tr('Dein Mauszeiger arbeitet jetzt hier.', 'Your cursor works here now.'), 1300, 'e-weg-1')

  // ---- and it gets smaller
  e.append(html(`<p class="en-one"><b>1</b> ${tr('echter Mensch online', 'real person online')}</p>`))
  const lines = tr(['Es geht auch ohne dich.', 'Es geht sogar schneller.', 'Bitte nicht warten.'], ['It works without you.', 'It is even faster.', 'Please do not wait.'])
  for (const [i, s] of [0.62, 0.36, 0.15].entries()) {
    scale = s
    win.style.setProperty('--s', String(s))
    win.classList.add('en-window')
    thud()
    await wait(1100)
    note.textContent = lines[i]
    await wait(2200)
    note.textContent = ''
  }
  const you = html(`<div class="en-you en-me en-shade">${me}</div>`)
  e.append(html('<i class="en-glow"></i>'), you)
  await wait(1600)
  line('e-weg-2')
  const go = html(`<p class="en-title en-go">${tr('Du kannst jetzt gehen.', 'You can go now.')}</p>`)
  e.append(go)
  await wait(5200)
  go.classList.add('off')
  await wait(1500)

  // ---- the last thing you do here
  you.classList.remove('en-shade')
  const last = html(`<div class="en-answer en-last"><button>${tr('Gehen', 'Leave')}</button><button>${tr('Winken', 'Wave')}</button></div>`)
  e.append(last)
  const [leave, wave] = last.querySelectorAll('button')
  const stays = await Promise.race([click(leave).then(() => false), click(wave).then(() => true), click(you).then(() => true)])
  last.remove()
  if (stays) you.classList.add('en-waves')
  else {
    you.classList.add('en-going')
    await run(you, [{ translate: '0' }, { translate: `${-innerWidth * 0.3}px` }], 4200, 'linear')
    you.classList.remove('en-going')
    await wait(1400)
    you.classList.add('en-waves')
  }
  await wait(3200)
  // Far away somebody has a light, too.
  const other = html(`<div class="en-you en-other en-shade">${waver}</div>`)
  e.append(other)
  await wait(700)
  other.classList.remove('en-shade')
  pop()
  await wait(1700)
  other.classList.add('en-waves')
  await wait(1600)
  $('.en-one', e).innerHTML = `<b>2</b> ${tr('echte Menschen online', 'real people online')}`
  bump($('.en-one', e), 'en-hit')
  heart()
  await wait(4200)
  on = false
  return {}
}
const arrow = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 36'%3E%3Cpath d='M2 2v27l7-6 5 11 5-2-5-11h9z' fill='%23fff' stroke='%23000' stroke-width='2'/%3E%3C/svg%3E"
