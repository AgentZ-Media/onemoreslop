// The ways in which people get in touch: they call, ring the bell, push a slip of paper under the door, send a voice message or a form in triplicate.
// Every form says in its first line who is there and why, and gives back the answer. Nothing means: asked again later, in writing.
import '../beats.css'
import { boom, drum, heart, nope, open, pop, ring, sfx, shush, speak, tap, thud } from '../audio'
import { creature, type Creature, type Mood } from '../creature'
import { bump, game, html, icon, phone, rule, speed, wait } from '../kit'
import { tr } from '../lang'
import { folk, type Who } from '../mail'
import { box, leave, put, veil, type Spot } from '../offers'

export type Reply = { id: string; text: string; reply?: string; leads?: string }
/** `about` is the first line, `text` is what they say, `line` is the recording of it. */
export type Ask = { who: Who; about: string; text: string; line?: string; opts: Reply[]; more?: string }

export const $ = <T extends HTMLElement>(q: string, e: ParentNode) => e.querySelector<T>(q)!
const x = `<button class="bt-x" aria-label="${tr('Später', 'Later')}" title="${tr('Später', 'Later')}">${icon.close}</button>`
const face = (who: Who) => `<img class="bt-face" alt="" src="${folk[who].face}">`
/** Where an answer leads is only shown to those who have learned to ask. */
export const buttons = (opts: Reply[]) => `<div class="bt-opts">${opts.map((o) => `<button data-id="${o.id}"><b>${o.text}</b>${rule('meinung') && o.leads ? `<small>${o.leads}</small>` : ''}</button>`).join('')}</div>`
/** Waits for one of the answers, for the way out, or until nobody has reacted for a long time. */
export const choose = (e: HTMLElement, seconds = 0) => new Promise<string | undefined>((ok) => {
  for (const b of e.querySelectorAll<HTMLButtonElement>('.bt-opts button')) b.onclick = () => (tap(), ok(b.dataset.id))
  const way = e.querySelector<HTMLButtonElement>('.bt-x')
  if (way) way.onclick = () => ok(undefined)
  if (seconds) void wait(seconds * 1000).then(() => ok(undefined))
})
const reads = (t: string) => 1100 + t.length * 46
/** Says it, or gives everybody the time to read it. */
export const says = (text: string, line?: string) => Promise.all([line ? speak(line, false, true) : undefined, wait(reads(text))])
/** Stops the page, and starts it again whatever happens in between. */
export async function alone<T>(scene: () => Promise<T>) {
  game.paused = true
  try {
    return await scene()
  } finally {
    game.paused = false
  }
}
const place = (e: HTMLElement, spots: Spot[]) => {
  box.append(e)
  put(e, phone() ? ['top', 'mid'] : spots)
}

// ---------------------------------------------------------------- the telephone
export async function call(a: Ask) {
  const f = folk[a.who]
  const e = html(`<div class="bt-call" role="dialog" aria-label="${f.name}"><div class="bt-photo"><img alt="" src="${f.face}"><span><b>${f.name}</b>${f.role}</span></div><p class="bt-about">${a.about}</p><p class="bt-words" role="status"></p><div class="bt-ring"><button class="bt-no">${tr('Später', 'Later')}</button><button class="bt-yes">${tr('Rangehen', 'Answer')}</button></div></div>`)
  place(e, ['tr', 'bl', 'tl'])
  const bell = setInterval(ring, 1500 / speed)
  ring()
  const up = await new Promise<boolean>((ok) => {
    $('.bt-yes', e).onclick = () => ok(true)
    $('.bt-no', e).onclick = () => ok(false)
    void wait(16_000).then(() => ok(false))
  })
  clearInterval(bell)
  if (!up) {
    nope()
    await leave(e)
    return
  }
  tap()
  e.classList.add('bt-on')
  $('.bt-ring', e).remove()
  const words = $('.bt-words', e)
  words.textContent = a.text
  put(e, phone() ? ['top', 'mid'] : ['tr', 'bl', 'tl'])
  await says(a.text, a.line)
  if (!a.opts.length) return void (await leave(e))
  e.append(html(buttons(a.opts)))
  put(e, phone() ? ['top', 'mid'] : ['tr', 'bl', 'tl'])
  const id = await choose(e, 45)
  $('.bt-opts', e).remove()
  const o = a.opts.find((y) => y.id === id)
  if (o?.reply) {
    words.textContent = o.reply
    bump(words, 'bt-in')
    await says(o.reply, a.line && `${a.line}-${id}`)
  }
  nope()
  await leave(e)
  return id
}

// ---------------------------------------------------------------- the voice message
export async function voicemail(a: Ask, seconds = 19) {
  const f = folk[a.who]
  const bars = Array.from({ length: 34 }, (_, i) => `<i style="--h:${(22 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61 + 1))).toFixed()}%"></i>`).join('')
  const e = html(`<div class="bt-voice" role="dialog" aria-label="${f.name}">${x}<header>${face(a.who)}<div><b>${f.name}</b><small>${tr('Sprachnachricht', 'Voice message')}</small></div></header><p class="bt-about">${a.about}</p><button class="bt-play" aria-label="${tr('Abspielen', 'Play')}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg><span>${bars}</span><time>0:${String(seconds).padStart(2, '0')}</time></button><p class="bt-words" role="status"></p></div>`)
  place(e, ['bl', 'tl', 'tr'])
  pop()
  const play = $<HTMLButtonElement>('.bt-play', e)
  const go = await new Promise<boolean>((ok) => {
    play.onclick = () => ok(true)
    $('.bt-x', e).onclick = () => ok(false)
    void wait(30_000).then(() => ok(false))
  })
  if (!go) return void (await leave(e))
  play.disabled = true
  const all = [...play.querySelectorAll('i')]
  const ms = reads(a.text)
  const words = $('.bt-words', e)
  const parts = a.text.split(/(?<=\s)/)
  const run = async () => {
    for (let i = 0; i < all.length; i++) {
      all[i].classList.add('bt-heard')
      $('time', e).textContent = `0:${String(Math.round((seconds * i) / all.length)).padStart(2, '0')}`
      words.textContent = parts.slice(0, Math.ceil(((i + 1) / all.length) * parts.length)).join('')
      if (!i || i === 12 || i === 24) put(e, phone() ? ['top', 'mid'] : ['bl', 'tl', 'tr'])
      await wait(ms / all.length)
    }
  }
  await Promise.all([a.line ? speak(a.line, false, true) : undefined, run()])
  e.append(html(buttons(a.opts)))
  put(e, phone() ? ['top', 'mid'] : ['bl', 'tl', 'tr'])
  const id = await choose(e, 60)
  $('.bt-opts', e).remove()
  const o = a.opts.find((y) => y.id === id)
  if (o?.reply) {
    words.textContent = o.reply
    bump(words, 'bt-in')
    await says(o.reply, a.line && `${a.line}-${id}`)
  }
  shush()
  await leave(e)
  return id
}

// ---------------------------------------------------------------- the door
/** Seen through the peephole, where everybody has a big nose. */
export const door = (a: Ask) => alone(async () => {
  const e = html(`<div class="bt-door" role="dialog"><div class="bt-hole"><img alt="" src="${folk[a.who].face}"></div><div class="bt-side">${x}<p class="bt-about">${a.about}</p><p class="bt-words" role="status"></p></div></div>`)
  let out = () => {}
  const off = veil(e, () => out())
  void sfx('b-klingel')
  ring()
  await wait(1100)
  const words = $('.bt-words', e)
  words.textContent = a.text
  bump(words, 'bt-in')
  await says(a.text, a.line)
  $('.bt-side', e).append(html(buttons(a.opts)))
  const id = await new Promise<string | undefined>((ok) => ((out = () => ok(undefined)), void choose(e).then(ok)))
  $('.bt-opts', e).remove()
  const o = a.opts.find((y) => y.id === id)
  if (o?.reply) {
    words.textContent = o.reply
    bump(words, 'bt-in')
    await says(o.reply, a.line && `${a.line}-${id}`)
  }
  $('.bt-hole', e).classList.add('bt-shut')
  thud()
  await wait(420)
  await off()
  return id
})

// ---------------------------------------------------------------- a slip of paper
export async function slip(a: Ask) {
  const e = html(`<div class="bt-slip" role="dialog">${x}<p class="bt-about">${a.about}</p><p class="bt-words">${a.text.replace(/\n/g, '<br>')}</p><small>${folk[a.who].name}</small>${buttons(a.opts)}</div>`)
  place(e, ['bl', 'tl', 'tr'])
  open()
  const id = await choose(e, 90)
  const o = a.opts.find((y) => y.id === id)
  if (o?.reply) {
    $('.bt-opts', e).remove()
    $('.bt-about', e).textContent = tr('Der Zettel kommt noch mal zurück.', 'The slip comes back once more.')
    $('.bt-words', e).textContent = o.reply
    bump(e, 'bt-again')
    open()
    put(e, phone() ? ['top', 'mid'] : ['bl', 'tl', 'tr'])
    await wait(reads(o.reply))
  }
  await leave(e)
  return id
}

// ---------------------------------------------------------------- a letter from the authorities
export type Office = { from: string; crest: string; no: string; subject: string; stamp: string }
export const letter = (a: Ask, l: Office) => alone(async () => {
  const e = html(`<div class="bt-post"><p class="bt-about">${a.about}</p><article class="bt-letter" role="dialog">${x}<header><i>${l.crest}</i><div><b>${l.from}</b><small>${l.no}</small></div></header><h3>${l.subject}</h3><p class="bt-words">${a.text.replace(/\n/g, '<br>')}</p><p class="bt-tick">${tr('Bitte ankreuzen:', 'Please tick one:')}</p>${buttons(a.opts)}${a.more ? `<p class="bt-ps">${a.more}</p>` : ''}</article></div>`)
  let out = () => {}
  const off = veil(e, () => out())
  const id = await new Promise<string | undefined>((ok) => ((out = () => ok(undefined)), void choose(e).then(ok)))
  if (id) {
    $(`[data-id="${id}"]`, e).classList.add('bt-ticked')
    drum(2)
    await wait(520)
    $('.bt-tick', e).append(html(`<b class="bt-stamp">${l.stamp}</b>`))
    boom()
    const o = a.opts.find((y) => y.id === id)
    if (o?.reply) {
      $('.bt-about', e).textContent = o.reply
      bump($('.bt-about', e), 'bt-in')
      await wait(reads(o.reply))
    }
  }
  await off()
  return id
})

// ---------------------------------------------------------------- Kai, in person
export type Talk = { root: HTMLElement; kai: Creature; hand: HTMLElement; ask: (opts: Reply[]) => Promise<string | undefined> }
/** He stands there. What happens is up to the scene. */
export const kai = <T>(about: string, scene: (t: Talk) => Promise<T>, mood: Mood = 'idle') => alone(async () => {
  const e = html(`<div class="bt-kai" role="dialog"><p class="bt-about">${about}</p><div class="bt-stand"></div><div class="bt-hand"></div></div>`)
  const off = veil(e)
  const k = creature($('.bt-stand', e))
  k.mood(mood)
  thud()
  await wait(700)
  const hand = $('.bt-hand', e)
  try {
    return await scene({ root: e, kai: k, hand, ask: async (opts) => {
      hand.innerHTML = buttons(opts)
      bump(hand, 'bt-in')
      const id = await choose(hand)
      hand.replaceChildren()
      return id
    } })
  } finally {
    shush()
    await off()
  }
})
/** The simple case: he asks, somebody answers, he draws his own conclusions. */
export const kaiAsks = (a: Ask, mood: Mood = 'think', after: Partial<Record<string, Mood>> = {}) => kai(a.about, async (t) => {
  await Promise.all([t.kai.say(a.text, 1200, a.line), says(a.text)])
  const id = (await t.ask(a.opts))!
  const o = a.opts.find((y) => y.id === id)!
  t.kai.mood(after[id] ?? 'idle')
  if (after[id] === 'love') heart()
  if (o.reply) await Promise.all([t.kai.say(o.reply, 1400, a.line && `${a.line}-${id}`), says(o.reply)])
  return id
}, mood)
