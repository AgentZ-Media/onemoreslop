// Everything, at once.
import { boom, heart, mark, nope, open, press, siren, thud } from '../audio'
import { creature } from '../creature'
import { $, any, bump, everybody, html, icon, load, rnd, wait } from '../kit'
import { lang, tr } from '../lang'
import { everything, fingerprint } from '../poster'
import { anim as run, count, crowd, frames, keep, set, title } from '../stage'

let root: HTMLElement
export async function play(stage: HTMLElement) {
  root = stage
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
async function museum(before: HTMLElement, canvas: HTMLCanvasElement, counted: number) {
  const e = set('en-hall', `<div class="en-hang"><div class="en-frame"></div></div>
    <div class="en-label"><b>Kai</b><i>${tr('Selbstporträt', 'Self-portrait')}</i><span>${tr(`${count(counted)} Bilder auf Leinwand`, `${count(counted)} pictures on canvas`)}</span><span>${tr('Bitte nicht berühren', 'Please do not touch')}</span></div>
    <img class="en-guard" alt="" src="${crowd(9)}">`)
  const frame = $('.en-frame', e)
  frame.append(canvas)
  before.remove()
  boom()
  let print: [number, number] | undefined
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
    keep({ print: (print = [x, y]) })
    canvas.onpointerdown = null
    fingerprint(canvas.getContext('2d')!, x * 320, y * 320, 26)
    siren(2)
    bump(guard, 'en-alarm')
    const last = label.lastElementChild!
    void wait(1300).then(() => (last.outerHTML = `<span><s>${last.textContent}</s></span><span class="en-new">${tr('Mit einem Fingerabdruck des Publikums', 'With a fingerprint by the audience')}</span>`, mark(4)))
    touch()
  }
  await Promise.race([touched, wait(7500)])
  await wait(print ? 3200 : 0)
  canvas.onpointerdown = null
  const review = html(`<div class="en-review"><small>${tr('Feuilleton', 'Arts')}</small><img alt="" src="/img/torben.webp"><p>${tr('„Hab ich als Kind auch gemacht.“', '“I did that when I was 5.”')}</p><span>${tr('Torben, Kritiker', 'Torben, critic')}</span></div>`)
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
}
