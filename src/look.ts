// Moments in which a single picture gets all the attention: the premiere, and the close look at one from the floor.
import { transcript } from './answers'
import { burp, close, lick, mark, open, sfx, speak, shush, tap, thud, toss } from './audio'
import { ups, voice, type Line, type Pic } from './data'
import { facts, infoOf, marks, spotAt, type Info } from './facts'
import { $, bump, cut, esc, game, gift, html, load, own, phone, rnd, speed, wait } from './kit'
import { tr } from './lang'
import type { Thing } from './pile'
import { noodles, pile } from './shows'

const box = $('#pop')
const go = (e: Element, frames: Keyframe[], ms: number, easing = 'cubic-bezier(.2, .9, .3, 1)') => e.animate(frames, { duration: ms / speed, easing, fill: 'backwards' })
/** Lets an element start where another one was. */
const flyFrom = (e: Element, r: DOMRect, ms = 420) => {
  const t = e.getBoundingClientRect()
  return go(e, [{ transform: `translate(${r.left + r.width / 2 - t.left - t.width / 2}px,${r.top + r.height / 2 - t.top - t.height / 2}px) scale(${r.width / t.width}) rotate(-8deg)` }, { transform: 'none' }], ms)
}

// ---------------------------------------------------------------- the premiere
/** Once in a while everything stands still for one picture, and the mouth means it. A press moves on. */
export async function premiere(p: Pick<Pic, 'src' | 'wish' | 'reply'>, line: string, from: DOMRect, worth: number, raw = false) {
  game.paused = game.busy = true
  document.body.classList.add('watching')
  const ground = ups.filter((u) => own.has(u.id)).at(-1)?.ground ?? '#ffe07a'
  const e = html(`<div class="premiere ${raw ? 'raw' : ''}" style="--g:${ground};--x:${from.left + from.width / 2}px;--y:${from.top + from.height / 2}px"><i class="rays"></i><figure>${raw ? cut(p.src, 'award') : `<img alt="" src="${p.src}">`}<figcaption>${esc(p.wish)}</figcaption></figure><div><i class="mouth" data-m="0"></i><p></p></div></div>`)
  box.append(e)
  const pic = $('figure', e)
  flyFrom(pic, from)
  open()
  let skipped = false
  const skip = new Promise<void>((ok) => void wait(650).then(() => (e.onpointerdown = () => ((skipped = true), ok()))))
  const talk = async () => {
    await wait(380)
    const said = speak(line as Line, !own.has('nudel') && line !== 'first')
    const words = p.reply.split(/(?<=\s)/)
    const m = $('.mouth', e)
    for (const [i, w] of words.entries()) {
      if (skipped) return
      $('p', e).append(html(`<span>${esc(w)}</span>`))
      for (let k = 0; k < Math.max(1, Math.round(w.length / 3)); k++) {
        m.dataset.m = String([2, 1, 0, 2, 3][(i + k) % 5])
        await wait(118)
      }
      if (/[.,!?:]\s*$/.test(w)) ((m.dataset.m = '0'), await wait(260))
    }
    m.dataset.m = '3'
    // The picture stays until the sentence is over.
    await Promise.all([said, wait(1100)])
  }
  await Promise.race([talk(), skip])
  if (skipped) shush()
  const r = pic.getBoundingClientRect()
  e.classList.add('off')
  toss()
  if (raw) pile.drop(load(`/cut/${p.src}.webp`), r, { raw: true, size: phone() ? 74 : 120, keep: true, info: { wish: p.wish, reply: p.reply, era: 'finger' } })
  else pile.drop(load(p.src), r, { info: infoOf(p.src) })
  if (worth) game.earn(worth, new DOMRect(innerWidth / 2 - 60, innerHeight / 2, 120, 40))
  document.body.classList.remove('watching')
  game.paused = false
  await wait(240)
  e.remove()
  void wait(1600).then(() => (game.busy = false))
}

// ---------------------------------------------------------------- the close look
let looking = false
let licked = 0
/** Everything on a picture is a mistake, so every place is right. After three the tongue tidies up. */
export async function look(i: Info, from: DOMRect, it?: Thing) {
  if (looking || game.paused) return
  looking = game.busy = true
  open()
  const three = '<i></i>'.repeat(3)
  const rows = i.kid ? tr([['Gemalt von', 'einem Menschen'], ['Dauer', 'einen ganzen Nachmittag'], ['Fehler', 'keine']], [['Drawn by', 'a human'], ['Time spent', 'one whole afternoon'], ['Mistakes', 'none']]) : facts(i)
  const chat = i.ask && transcript(i.ask)
  const e = html(`<div class="look ${chat ? 'chatty' : ''}"><figure class="${it?.raw ? 'raw' : ''}">${chat ? '' : `<div class="pane"></div><figcaption>${esc(i.wish)}</figcaption>`}</figure><div class="label"><h3>${esc(i.wish)}</h3><p>${esc(i.reply)}</p><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${i.kid ? `<div class="pick"><button>${tr('Behalten', 'Keep')}</button><button>${tr('Verbessern', 'Improve')}</button></div>` : `<p class="task">${tr('<b>Wo ist der Fehler?</b> Tipp drauf.', '<b>Where is the mistake?</b> Tap it.')}</p><div class="three">${three}</div>`}</div><button class="x" aria-label="${tr('Schließen', 'Close')}">×</button></div>`)
  if (chat) $('figure', e).append(chat)
  /** An answer is opened as the conversation it was. One can scroll in it, ask back, and still find mistakes. */
  const pane = $(chat ? '.an-log' : '.pane', e)
  const skin = chat ?? pane
  if (chat) {
    // Nothing to hang up.
  } else if (i.src) pane.append(html(`<img alt="" src="${i.src}">`))
  else if (it) pane.append(html(`<img class="alone" alt="" src="${(it.img as HTMLImageElement).src}">`))
  box.append(e)
  const pic = $('figure', e)
  flyFrom(pic, from)
  let n = 0
  let done = !!it?.clean || !!i.kid
  const task = e.querySelector('.task')
  if (it?.clean && task) task.innerHTML = tr('<b>Geprüft.</b> Garantiert fehlerfrei.', '<b>Checked.</b> Guaranteed free of mistakes.')
  let end = () => {}
  const closed = new Promise<void>((ok) => (end = ok))
  $('.x', e).onclick = () => end()
  e.onclick = (ev) => ev.target === e && end()
  const esc2 = (ev: KeyboardEvent) => ev.key === 'Escape' && end()
  addEventListener('keydown', esc2)
  let known = false
  const names = [...marks[i.ask ? 'text' : (i.era ?? 'augen')]].sort(() => Math.random() - 0.5)
  pane[chat ? 'onclick' : 'onpointerdown'] = (ev: MouseEvent) => {
    if (chat && (ev.target as Element).closest('button')) return
    ev.preventDefault()
    if (done) return
    const r = pane.getBoundingClientRect()
    const [x, y] = [ev.clientX - r.left, ev.clientY - r.top + (chat ? pane.scrollTop : 0)]
    mark(n)
    const w = 34 + rnd(14)
    const wob = () => (Math.random() - 0.5) * 9
    pane.append(html(`<svg class="scribble" viewBox="-60 -60 120 120" style="left:${x}px;top:${y}px"><path pathLength="100" d="M${wob()} ${-w}C${w * 1.3} ${-w + wob()} ${w * 1.35} ${w + wob()} ${wob()} ${w}S${-w * 1.4} ${-w + wob()} ${10 + wob()} ${-w - 5}l16 7"/></svg>`))
    const real = known ? undefined : spotAt(i, (x / r.width) * 100, (y / r.height) * 100)
    known ||= !!real
    const tag = html(`<b class="name" style="left:${Math.max(12, Math.min(88, (x / r.width) * 100))}%;top:${y + (ev.clientY - r.top > r.height * 0.7 ? -w - 34 : w + 6)}px">${real ?? names[n % names.length]}</b>`)
    pane.append(tag)
    const half = tag.offsetWidth / 2 + 8
    tag.style.left = `${Math.max(half, Math.min(r.width - half, x))}px`
    $(`.three i:nth-child(${n + 1})`, e).classList.add('on')
    game.earn(gift(1), new DOMRect(ev.clientX - 20, ev.clientY - 60, 40, 40))
    if (++n < 3) return
    done = true
    void clean()
  }
  const clean = async () => {
    task!.innerHTML = tr('<b>3 Fehler.</b> Moment.', '<b>3 mistakes.</b> One moment.')
    await wait(650)
    const r = skin.getBoundingClientRect()
    const t = html(`<img class="tongue huge" alt="" src="/cut/tongue.webp" style="left:${r.left + r.width / 2}px;top:${innerHeight + 30}px;width:${r.width * 0.62}px;height:${innerHeight - r.top + 60}px">`)
    e.append(t)
    lick()
    void wait(430).then(() => (pane.querySelectorAll('.scribble,.name').forEach((x) => x.remove()), skin.classList.add('wet')))
    await go(t, [{ translate: '-50% 6%', rotate: '9deg' }, { translate: '-50% -99%', rotate: '-7deg', offset: 0.5 }, { translate: '-50% -96%', rotate: '6deg', offset: 0.62 }, { translate: '-50% 6%', rotate: '-6deg' }], 1000, 'ease-in-out').finished
    t.remove()
    task!.innerHTML = tr('<b>Fehler behoben.</b> Gern geschehen.', '<b>Mistakes removed.</b> You are welcome.')
    const said = licked++ ? burp() : speak('lecken', false)
    skin.append(html(`<b class="stamp">${tr('Geprüft', 'Approved')}</b>`))
    if (it) it.clean = true
    game.earn(gift(4), r)
    await Promise.all([said, wait(1900)])
    end()
  }
  if (i.kid) {
    void speak('kind', false)
    const [keep, better] = e.querySelectorAll<HTMLButtonElement>('.pick button')
    keep.onclick = () => end()
    better.onclick = () => {
      $('.pick', e).remove()
      sfx('scan')
      bump(pane, 'scanning')
      void wait(900).then(async () => {
        i.kid = false
        $('img', pane).setAttribute('src', '/img/familie.webp')
        $('h3', e).textContent = tr('Familienfoto, verbessert', 'Family photo, improved')
        $('figcaption', e).textContent = tr('Familienfoto, verbessert', 'Family photo, improved')
        $('.label > p', e).textContent = voice.besser
        $('dl', e).innerHTML = tr('<dt>Zähne vorher</dt><dd>0</dd><dt>Zähne jetzt</dt><dd>212</dd><dt>Mama</dt><dd>4, eine davon hinten</dd>', '<dt>Teeth before</dt><dd>0</dd><dt>Teeth now</dt><dd>212</dd><dt>Dad</dt><dd>twice, to be safe</dd>')
        const said = speak('besser', false)
        game.earn(gift(25), pane.getBoundingClientRect())
        await Promise.all([said, wait(4600)])
        end()
      })
    }
  }
  await closed
  removeEventListener('keydown', esc2)
  shush()
  close()
  const r = pic.getBoundingClientRect()
  e.classList.add('off')
  if (it) pile.drop(it.img, r, { info: it.info, raw: it.raw, size: it.w, keep: it.keep, clean: it.clean })
  looking = game.busy = false
  await wait(220)
  e.remove()
}

/** Somewhere between all of it lies one picture that a person made. */
export function drawing() {
  const b = html(`<button class="kid" aria-label="${tr('Eine Zeichnung', 'A drawing')}"><img alt="" src="/img/kind.svg"></button>`)
  $('#chats').append(b)
  toss()
  b.onclick = async () => {
    const i: Info = { src: '/img/kind.svg', wish: tr('Für Mama', 'For Mama'), reply: tr('3 Menschen, ein Haus, eine Katze mit 4 Beinen. Alles stimmt.', '3 people, one house, a cat with 4 legs. Everything is correct.'), kid: true }
    const r = b.getBoundingClientRect()
    b.style.visibility = 'hidden'
    await look(i, r)
    b.style.visibility = ''
    if (i.kid) {
      if (!b.classList.contains('kept')) {
        game.earn(1, r)
        game.tell(tr('Unscharf. Und nur ein Like. Von Mama.', 'Blurry. And only one like. From Mama.'), 3200)
      }
      b.classList.add('kept')
    } else {
      pile.drop(load('/img/familie.webp'), r, { info: infoOf('/img/familie.webp') })
      b.remove()
    }
  }
}

// ---------------------------------------------------------------- picking things up
/** Nothing behind these can be reached. */
const solid = 'button, input, textarea, label, .win, .chat, .deal, #shop h2, #pop > *, #strip, .slot, .finger, .mouth, #reply p, #end'
/** A press that has moved is a throw, not a click. */
let drag: { x: number; y: number; it: Thing; on: boolean } | undefined
let thrown = false
addEventListener('click', (e) => {
  if (!thrown) return
  thrown = false
  e.stopImmediatePropagation()
  e.preventDefault()
}, true)
const drops = () => {
  if (drag?.on) {
    pile.release()
    thrown = true
    // A press that ends somewhere else brings no click.
    setTimeout(() => (thrown = false), 60)
    document.body.classList.remove('grabbing')
  }
  drag = undefined
}
document.addEventListener('pointerdown', (e) => {
  thrown = false
  if (e.button || !on(e) || noodles.near(e.clientX, e.clientY)) return
  const it = pile.hit(e.clientX, e.clientY)
  if (it) drag = { x: e.clientX, y: e.clientY, it, on: false }
})
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, drops)
noodles.shy = (x, y) => !!pile.hit(x, y)
let knocked = 0
pile.knock = (power) => {
  if (performance.now() - knocked < 45) return
  knocked = performance.now()
  if (power > 0.45) thud()
  else tap()
}
const on = (e: Event) => !(e.target instanceof Element && e.target.closest(solid)) && !game.paused && game.front === 'bild'
document.addEventListener('click', (e) => {
  const t = e.target as Element
  const near = t.closest?.('.slot.done img, .buch .pic, .kram .pic img')
  if (near instanceof HTMLImageElement) return void look(infoOf(new URL(near.src).pathname), near.getBoundingClientRect())
  if (!on(e)) return
  const it = pile.hit(e.clientX, e.clientY)
  if (!it?.info) return
  pile.take(it)
  void look(it.info, new DOMRect(it.x - it.w / 2, it.y - it.h / 2, it.w, it.h), it)
})
document.addEventListener('pointermove', (e) => {
  if (drag) {
    if (game.paused) return drops()
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
      if (!pile.things.includes(drag.it)) return void (drag = undefined)
      drag.on = true
      pile.grab(drag.it, drag.x, drag.y)
      toss()
      document.body.classList.add('grabbing')
    }
    if (drag.on) return pile.drag(e.clientX, e.clientY)
  }
  if (e.pointerType !== 'mouse') return
  const it = on(e) ? pile.hit(e.clientX, e.clientY) : undefined
  pile.look(it?.info ? it : undefined)
  document.body.classList.toggle('grab', !!it?.info)
})
