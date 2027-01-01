// Stories: full window, bars on top, press left or right, hold to stop. The stickers on them can be used.
import { heart, plop, pop, ready, tap } from '../audio'
import type { App } from '../comment'
import { $, bump, esc, html, rnd, save, speed, wait } from '../kit'
import { tr } from '../lang'
import { icon } from './icons'
import { sendTo, toProfile, whisper } from './mailbox'
import { faceOf, love, share } from './menus'
import { recent } from './recent'
import { cover, found, kept, loop, note } from './shell'
import { storyNames, storyOf, tray, type Shot, type Sticker } from './stories-list'
import { card, isFolk, type Id } from './who'

const seconds = 6
/** Your own story is the picture you shared last, or simply the last one that was made. */
const own = (): Shot[] => {
  const src = kept().at.story ?? recent()[0]?.src
  return src ? [{ src, ago: '0', text: '' }] : []
}
export const nameOf = (id: Id) => (id === 'me' ? tr('Deine Story', 'Your story') : storyNames[id]?.[0] ?? card(id).name)
const faceIn = (id: Id) => (storyNames[id] ? `<img class="face" alt="" src="${storyNames[id][1]}">` : faceOf(id))
const shots = (id: Id) => (id === 'me' ? own() : storyOf(id))
const seenStory = (id: Id) => kept().seen.includes(id)

/** The row of rings at the top of a feed. */
export function ringsInto(app: App, el: HTMLElement) {
  const draw = () => {
    const keep = el.querySelector('.ka-story')
    el.innerHTML = `<button data-story="me"><span class="ap-ringed ap-none">${faceOf('me')}<i>+</i></span><small>${tr('Deine Story', 'Your story')}</small></button>${tray(app).map((id) => `<button data-story="${id}"><span class="ap-ringed${seenStory(id) ? ' ap-dull' : ''}">${faceIn(id)}</span><small>${nameOf(id)}</small></button>`).join('')}`
    if (keep) el.children[0].after(keep)
  }
  draw()
  el.classList.add('ap-row-x')
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-story], .ka-story')
    if (!b) return
    e.stopPropagation()
    const id = b.dataset.story ?? 'kai'
    if (!shots(id).length) return tap(), note(app, tr('Erst ein Bild machen. Der rote Knopf hilft.', 'Make a picture first. The red button helps.'))
    const all = tray(app)
    story(app, id, 0, id === 'me' ? [id] : all.slice(all.indexOf(id)), draw)
  }, true)
  return draw
}
/** Plays the stories of one person, then those of the next ones. */
export function story(app: App, id: Id, start = 0, line: Id[] = [id], done?: () => void) {
  tap()
  let who = 0
  let i = start
  let t = 0
  let held = false
  /** Somebody is busy with a sticker or writing. */
  let busy = false
  const el = html(`<section class="ap-story"><img class="ap-back-pic" alt=""><img class="ap-shot-pic" alt=""><div class="ap-bars"></div><div class="ap-st-top"><button class="ap-st-who"></button><button class="ap-st-x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></div><p class="ap-st-text"></p><div class="ap-st-sticker"></div><button class="ap-st-prev" aria-label="${tr('Zurück', 'Back')}"></button><button class="ap-st-next" aria-label="${tr('Weiter', 'Next')}"></button><form class="ap-st-foot"><input maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="${tr('Antworten', 'Reply')}"><button type="button" data-q="❤️">❤️</button><button type="button" data-q="😂">😂</button><button type="button" data-q="🦐">🦐</button><button type="button" class="ap-st-send" aria-label="${tr('Teilen', 'Share')}">${icon.plane}</button></form></section>`)
  const close = cover(app, el, () => {
    done?.()
    save()
  })
  const bars = $('.ap-bars', el)
  const show = () => {
    const l = shots(line[who])
    const s = l[i]
    if (!s) return close()
    t = 0
    busy = false
    const me = line[who] === 'me'
    bars.innerHTML = l.map((_, k) => `<i${k < i ? ' class="on"' : ''}><u></u></i>`).join('')
    const pic = $<HTMLImageElement>('.ap-shot-pic', el)
    for (const p of [pic, $<HTMLImageElement>('.ap-back-pic', el)]) (p.classList.remove('ap-gone'), (p.src = s.src))
    pic.classList.toggle('ap-fit', !/story|clip/.test(s.src))
    bump(pic, 'ap-in')
    $('.ap-st-who', el).innerHTML = `${faceIn(line[who])}<b>${nameOf(line[who])}</b><time>${s.ago === '0' ? tr('jetzt', 'now') : tr(`${s.ago} Std.`, `${s.ago}h`)}</time>`
    $('.ap-st-text', el).textContent = s.text
    $('.ap-st-sticker', el).replaceChildren(...(s.sticker ? [sticker(s.sticker, (on) => (busy = on), line[who])] : me ? [viewers()] : []))
    $<HTMLInputElement>('input', el).placeholder = me ? tr('Du kannst dir selbst schreiben …', 'You can write to yourself…') : tr(`${nameOf(line[who])} antworten …`, `Reply to ${nameOf(line[who])}…`)
    if (!me && !kept().seen.includes(line[who]) && i === l.length - 1) kept().seen.push(line[who])
    found('story-' + line[who], $('.ap-st-who', el))
  }
  const step = (by: number) => {
    i += by
    if (i >= shots(line[who]).length) {
      if (++who >= line.length) return close()
      i = 0
      bump(el, 'ap-turn')
    } else if (i < 0) i = who > 0 ? Math.max(0, shots(line[--who]).length - 1) : 0
    show()
  }
  loop(app, el, (_, dt) => {
    if (held || busy) return
    t += (dt * speed) / seconds
    const u = bars.children[i]?.firstElementChild as HTMLElement | undefined
    if (u) u.style.transform = `scaleX(${Math.min(1, t)})`
    if (t >= 1) step(1)
  })
  // Holding stops it. Only a short press turns the page.
  let since = 0
  for (const [q, by] of [['.ap-st-prev', -1], ['.ap-st-next', 1]] as const) {
    const b = $(q, el)
    const up = () => ((held = false), el.classList.remove('ap-held'))
    b.onpointerdown = () => ((since = performance.now()), (held = true), el.classList.add('ap-held'))
    b.onpointercancel = b.onpointerleave = up
    b.onclick = (e) => {
      up()
      if (e.detail && performance.now() - since > 260) return found('held', el)
      tap()
      step(by)
    }
  }
  $('.ap-st-x', el).onclick = () => (tap(), close())
  $('.ap-st-who', el).onclick = () => {
    const id = line[who]
    tap()
    close()
    if (storyNames[id]) return note(app, id === 'bot' ? tr('Dieses Profil wird gerade 40.000-mal angesehen. Von sich.', 'This profile is being viewed 40,000 times. By itself.') : tr('Die Finger haben kein Profil. Sie haben eine Hand.', 'The fingers have no profile. They have a hand.'))
    toProfile(app, id)
  }
  const input = $<HTMLInputElement>('input', el)
  input.onfocus = () => (busy = true)
  input.onblur = () => (busy = false)
  const answer = (text: string) => {
    found('storyreply', input)
    pop()
    const id = line[who]
    note(app, id === 'me' ? tr('Gesendet. Du hast es schon gelesen.', 'Sent. You have read it already.') : tr('Gesendet.', 'Sent.'), 900)
    if (isFolk(id)) void wait(4500 + rnd(3000)).then(() => whisper(id, back(id, text)))
  }
  $('form', el).onsubmit = (e) => {
    e.preventDefault()
    if (!input.value.trim()) return
    answer(input.value.trim())
    input.value = ''
    input.blur()
  }
  el.querySelectorAll<HTMLElement>('[data-q]').forEach((b) => (b.onclick = () => {
    heart()
    const r = b.getBoundingClientRect()
    for (let k = 0; k < 5; k++) setTimeout(() => love(app, r.left + rnd(50) - 25, r.top - 40 - k * 34, b.dataset.q), k * 70)
    answer(b.dataset.q!)
  }))
  $('.ap-st-send', el).onclick = () => {
    busy = true
    share(app, { src: shots(line[who])[i].src, by: line[who] })
    void wait(4000).then(() => (busy = false))
  }
  el.addEventListener('keydown', (e) => {
    if (e.target === input) return
    if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
  })
  show()
  $('.ap-st-next', el).focus({ preventScroll: true })
}
const back = (who: Id, text: string) =>
  ({
    mama: tr('Du hast auf mein Knie geantwortet. Schön.', 'You replied to my knee. Lovely.'),
    horst: tr('Wer hat das Foto gesehen? Alle?', 'Who saw that photo? Everybody?'),
    torben: tr('Meine Story war kein Gesprächsangebot.', 'My story was not an invitation to talk.'),
    kai: tr('Du hast 6 Sekunden hingesehen. Ich habe sie eingerahmt.', 'You looked for 6 seconds. I had them framed.'),
    kevin: tr('oh du hast das gesehen. ok. hi', 'oh you saw that. ok. hi'),
    voss: tr('Deine Antwort hat 3 % Wachstum ausgelöst. Bei mir.', 'Your reply triggered 3% growth. For me.'),
  })[who as string] ?? tr(`„${text}“ ist angekommen. Danke!`, `“${text}” has arrived. Thank you!`)
/** Who has watched your story. It is always the same ones. */
function viewers() {
  const b = html(`<button class="ap-views">${faceOf('mama')}${faceOf('kai')}<span>${tr('Gesehen von 3', 'Seen by 3')}</span></button>`)
  b.onclick = () => {
    tap()
    found('viewers', b)
    b.querySelector('span')!.textContent = tr('Mama, Mama (2. Konto) und Kai (40-mal)', 'Mama, Mama (2nd account) and Kai (40 times)')
    if (own()[0]) sendTo('mama', own()[0].src)
  }
  return b
}

// ---------------------------------------------------------------- stickers
function sticker(s: Sticker, hold: (on: boolean) => void, who: Id) {
  const el = html(`<div class="ap-stk ap-stk-${s.kind}"></div>`)
  const say = (k: number) => {
    const text = s.back[Math.min(k, s.back.length - 1)]
    hold(true)
    el.querySelector('.ap-stk-back')?.remove()
    el.append(html(`<p class="ap-stk-back">${text}</p>`))
    pop()
    found(`sticker-${who}-${s.kind}`, el)
    void wait(1500 + text.length * 45).then(() => el.isConnected && hold(false))
  }
  if (s.kind === 'push') {
    el.innerHTML = `<button>${s.label}</button>`
    $('button', el).onclick = () => (tap(), say(0))
  } else if (s.kind === 'ask') {
    el.innerHTML = `<b>${s.ask}</b><form><input maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="${s.hint}" aria-label="${s.ask}"><button>${tr('Senden', 'Send')}</button></form>`
    const i = $<HTMLInputElement>('input', el)
    i.onfocus = () => hold(true)
    i.onblur = () => !el.querySelector('.ap-stk-back') && hold(false)
    $('form', el).onsubmit = (e) => {
      e.preventDefault()
      if (!i.value.trim()) return bump(el, 'ap-no')
      $('form', el).replaceWith(html(`<em>${tr('„', '“')}${esc(i.value.trim())}${tr('“', '”')}</em>`))
      void wait(700).then(() => say(0))
    }
  } else if (s.kind === 'slide') {
    el.innerHTML = `<b>${s.ask}</b><div class="ap-rail"><i></i><span>${s.emoji}</span></div>`
    const rail = $('.ap-rail', el)
    const put = (x: number) => rail.style.setProperty('--v', String(x))
    put(30)
    let on = false
    const move = (e: PointerEvent) => {
      if (!on) return
      const r = rail.getBoundingClientRect()
      put(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)))
    }
    rail.onpointerdown = (e) => ((on = true), hold(true), rail.setPointerCapture(e.pointerId), move(e))
    rail.onpointermove = move
    rail.onpointerup = rail.onpointercancel = () => {
      if (!on) return
      on = false
      // Some questions only have one answer.
      if (s.to !== undefined) (rail.classList.add('ap-ease'), put(s.to))
      plop(3)
      say(0)
    }
  } else {
    el.innerHTML = `<b>${s.ask}</b><div class="ap-opt">${s.options.map((o) => `<button><span>${o}</span></button>`).join('')}</div>`
    const all = [...el.querySelectorAll<HTMLElement>('.ap-opt button')]
    all.forEach((b, i) => (b.onclick = () => {
      if (el.classList.contains('ap-done')) return bump(el, 'ap-no')
      el.classList.add('ap-done')
      all.forEach((x, k) => {
        if (s.kind === 'quiz') return x.classList.add(k === s.right ? 'ap-yes' : 'ap-wrong')
        const v = s.share?.[k] ?? 50
        x.style.setProperty('--v', v + '%')
        x.append(html(`<em>${v}${tr(' %', '%')}</em>`))
      })
      b.classList.add('on')
      if (s.kind === 'quiz' && i === s.right) ready()
      else tap()
      say(i)
    }))
  }
  return el
}
