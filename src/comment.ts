// One comment, drawn the way each of the three platforms draws it.
// The feeds, the comments that fall out of them and the big cards all use this one, only in other sizes.
import { heart, pop, ready, sfx, tap } from './audio'
import { bump, fmt, game, gift, has, html, icon, next, rnd, wait } from './kit'
import { tr } from './lang'
import { chips, nobody, people, stars, thanks, type Who } from './people'

export type App = 'buch' | 'kram' | 'tick'
export type Voice = { name: string; face: string; text: string; who?: Who; badge?: string; truth?: string; reply?: boolean }
type Look = { n?: number; ago?: string; pin?: boolean; author?: boolean }

const solid = (d: string) => `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`
export const sign = {
  thumb: solid('M2 21h4V10H2zM22 11a2 2 0 0 0-2-2h-6.200l1-4.700c.1-.7-.1-1.300-.5-1.700L13.200 1.600 7.600 7.700C7.200 8.100 7 8.600 7 9.100V19a2 2 0 0 0 2 2h8.300a2 2 0 0 0 1.800-1.200l2.700-6.500c.1-.2.2-.5.2-.8z'),
  pin: solid('M15 2l7 7-1.500 1.500-1.200-.3-4.300 4.300.2 3.800L13.500 20l-4.300-4.300L3 22l-1-1 6.300-6.200L4 10.500 5.700 8.800l3.800.2 4.300-4.300-.3-1.200z'),
  gem: solid('M6 3h12l4 6-10 12L2 9z'),
}
const word = {
  like: tr('Gefällt mir', 'Like'),
  down: tr('Gefällt mir nicht', 'Dislike'),
  reply: tr('Antworten', 'Reply'),
  author: { buch: tr('Autor', 'Author'), kram: tr('Autor', 'Author'), tick: tr('Ersteller', 'Creator') },
  pinned: tr('Angepinnt', 'Pinned'),
  see: tr('Übersetzung anzeigen', 'See translation'),
  now: tr('Gerade eben', 'Just now'),
}
export const face = (src: string) => `<img class="face" alt="" src="${src}">`
/** "who|text|truth", a leading ">" answers the comment before. */
export function read(line: string): Voice & { who: Who } {
  const [w, text, truth] = line.split('|')
  const who = w.replace('>', '') as Who
  const p = people[who] as readonly string[]
  return { who, name: p[0], face: p[1], badge: p[2], text, truth, reply: w.startsWith('>') }
}
/** The small coloured circles under a post: thumb, heart and whatever else people felt. */
export const pile = (mood = 0) => `<i class="fd-t">${sign.thumb}</i>${mood > 1 ? `<i class="fd-h">${icon.heart}</i>` : ''}${mood > 9 ? `<i>${['😮', '😆', '😢'][mood % 3]}</i>` : ''}`

const voices = new WeakMap<Element, Voice>()
export const voiceOf = (el: Element) => voices.get(el)
export function comment(app: App, v: Voice, { n = Math.random() < 0.5 ? 0 : 1 + rnd(9), ago = word.now, pin, author }: Look = {}) {
  const badge = author ? word.author[app] : v.badge
  const mark = badge && (app === 'buch' || author) ? `<i class="fd-b">${v.who === 'renate' ? sign.gem : ''}${badge}</i>` : ''
  const pinned = pin ? `<i class="fd-p">${sign.pin}${word.pinned}</i>` : ''
  const like = (inner: string) => `<button class="fd-like" aria-label="${word.like}" aria-pressed="false">${inner}</button>`
  const time = `<time>${ago}</time>`
  const more = `<button class="fd-re">${word.reply}</button>`
  const see = v.truth ? `<button class="fd-see">${word.see}</button>` : ''
  const el = html(
    app === 'buch'
      ? `<div>${face(v.face)}<div>${pinned}<p><b>${v.name}</b>${mark}<span>${v.text}</span><u>${pile(n)}<em></em></u></p><small>${like(word.like)}${more}${time}</small></div></div>`
      : `<div>${face(v.face)}<div>${pinned}<p><b>${v.name}</b>${app === 'kram' ? time : ''}${mark}<span>${v.text}</span></p><small>${app === 'tick' ? time : ''}${more}${see}</small></div><aside>${like(`${icon.love}<em></em>`)}${app === 'tick' ? `<button class="fd-down" aria-label="${word.down}">${icon.thumb}</button>` : ''}</aside></div>`,
  )
  el.className = `fd-c fd-${app} fd-${v.who ? 'by-' + v.who : 'nobody'}${v.reply ? ' reply' : ''}`
  el.dataset.n = String(n)
  voices.set(el, v)
  count(el)
  el.onclick = (e) => {
    e.stopPropagation()
    const t = e.target as Element
    if (t.closest('.fd-re')) return suggest(app, el, v)
    const s = t.closest<HTMLElement>('.fd-see')
    if (s) {
      tap()
      el.querySelector('p span')!.textContent = v.truth!
      return s.remove()
    }
    const down = t.closest('.fd-down')
    if (down) return tap(), down.classList.toggle('on')
    if (!t.closest('.fd-chips')) toggle(app, el, v)
  }
  return el
}
function count(el: HTMLElement) {
  const n = Number(el.dataset.n)
  el.classList.toggle('fd-none', !n)
  el.querySelector('em')!.textContent = n ? fmt(n) : ''
}
/** A like is a like: it can be taken back, and only the first one earns something. */
export function toggle(app: App, el: HTMLElement, v: Voice) {
  const on = el.classList.toggle('loved')
  el.querySelector('.fd-like')!.setAttribute('aria-pressed', String(on))
  el.dataset.n = String(Number(el.dataset.n) + (on ? 1 : -1))
  count(el)
  if (!on) return tap()
  if (app === 'buch') pop()
  else heart()
  if (el.dataset.paid) return
  el.dataset.paid = '1'
  game.earn(gift(0.5), el.getBoundingClientRect())
  const said = el.closest('.said')
  const answers = v.who && thanks[v.who]
  if (said && answers && Math.random() < 0.6) void wait(1400 + rnd(900)).then(() => el.isConnected && answer(app, el, { ...v, text: next(answers), truth: undefined }))
}
function answer(app: App, to: HTMLElement, v: Voice) {
  const el = comment(app, { ...v, reply: true }, { n: 0 })
  to.after(el)
  pop()
  return el
}
/** Nobody has to write anything any more. */
function suggest(app: App, el: HTMLElement, v: Voice) {
  tap()
  const open = el.querySelector('.fd-chips')
  if (open) return open.remove()
  const row = offer((text, back) => {
    row.remove()
    const mine = answer(app, el, { name: tr('Du', 'You'), face: nobody, text })
    void wait(1700).then(() => mine.isConnected && answer(app, mine, { ...v, truth: undefined, text: v.who === 'torben' ? tr('AI Slop.', 'AI slop.') : back }))
  })
  el.children[1].append(row)
  row.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
export function offer(done: (text: string, back: string) => void) {
  const row = html(`<div class="fd-chips">${chips.map((c) => `<button>${c[0]}</button>`).join('')}</div>`)
  row.querySelectorAll('button').forEach((b, i) => (b.onclick = () => done(chips[i][0], next(chips[i][1]))))
  return row
}

/** "Mama gefällt das." The oldest and best line of the whole platform. */
export const likedBy = (name: string) => html(`<p class="fd-liked">${sign.thumb}<span>${tr(`<b>${name}</b> gefällt das.`, `<b>${name}</b> likes this.`)}</span></p>`)

// ---------------------------------------------------------------- one comment gets the stage
type Star = (typeof stars)[number]
/** The picture everybody is talking about right now. */
export const topic = { src: '/img/cat.webp', wish: tr('Eine Katze', 'A cat') }
const told = () => (game.store.stars ??= []) as number[]
/** The newest story that fits, nobody twice in a row, Torben rarely. */
function choose(): Star {
  let seen = told()
  const open = () => stars.map((s, i) => [s, i] as const).filter(([s, i]) => !seen.includes(i) && (!s[2]?.need || has(s[2].need)))
  if (!open().length) seen = game.store.stars = [seen.at(-1)!]
  const who = (i: number) => stars[i][0].split('|')[0]
  const last = seen.slice(-5).map(who)
  const fine = open().filter(([, i]) => !last.includes(who(i)))
  const list = fine.length ? fine : open()
  // Stories from the current era first, then the ones that always work.
  const now = list.filter(([s]) => s[2]?.need === list.at(-1)![0][2]?.need)
  const [s, i] = Math.random() < 0.75 ? now[rnd(now.length)] : list[rnd(list.length)]
  seen.push(i)
  return s
}
const titles: Record<string, string> = {
  tag: tr('Kommentar des Tages', 'Comment of the day'),
  pin: tr('Angepinnter Kommentar', 'Pinned comment'),
  rose: tr('In stillem Gedenken', 'In loving memory'),
  none: tr('Hilfreichster Kommentar', 'Most helpful comment'),
}
export async function highlight(box: HTMLElement, [line, back, x = {}]: Star = choose(), custom?: Partial<Voice>) {
  const { as = 'tag', app = 'buch', re } = x
  const v: Voice = { ...read(line), ...custom }
  const worth = gift(8)
  const head =
    as === 'fan' ? tr(`${sign.gem}<b>${v.name}</b> ist jetzt Top-Fan.`, `${sign.gem}<b>${v.name}</b> is now a top fan.`) : titles[as] ? `<b>${titles[as]}</b>` : ''
  const e = html(`<section class="star fd-star fd-as-${as} fd-on-${app}">${head ? `<header><span>${head}</span><img ${as === 'rose' ? 'class="fd-rose" ' : ''}alt="" src="${as === 'rose' ? '/cut/rose.webp' : topic.src}"></header>` : ''}<div class="fd-say"></div></section>`)
  const say = e.querySelector('.fd-say')!
  const likes = as === 'still' ? 2 + rnd(5) : as === 'none' ? 0 : 60 + rnd(900)
  let big: HTMLElement
  if (as === 'like') {
    big = html(`<div class="fd-note"><span>${face(v.face)}<i class="fd-t">${sign.thumb}</i></span><div><small>${v.text}</small></div><img alt="" src="${topic.src}"></div>`)
    big.children[1].prepend(likedBy(v.name))
  } else {
    big = comment(app, v, { n: likes, ago: tr(['1 Std.', '3 Std.', '8 Min.'], ['1h', '3h', '8m'])[rnd(3)], pin: as === 'pin' && app !== 'buch' })
    if (as === 'none') big.append(html(`<small class="fd-help">${tr('Als hilfreich markiert von: niemandem', 'Marked as helpful by: nobody')}</small>`))
  }
  say.append(big)
  if (re) say.append(comment(app, { ...read(re), reply: true }, { n: as === 'none' ? 41 : 1 + rnd(9), ago: tr('1 Std.', '1h') }))
  const label = as === 'like' ? tr('Zurückstupsen', 'Poke back') : word.like
  const yes = html<HTMLButtonElement>(`<button class="fd-yes">${as === 'like' ? '👉' : app === 'buch' ? sign.thumb : icon.heart}<span>${label}</span><em>+${fmt(worth)}</em></button>`)
  e.append(yes)
  box.append(e)
  // Some of them are not a jingle.
  if (as !== 'still') ready()
  const liked = await new Promise<boolean>((ok) => {
    yes.onclick = () => ok(true)
    if (as !== 'like') big.onclick = () => ok(true)
    void wait(as === 'still' ? 11_000 : 9500).then(() => ok(false))
  })
  if (liked) {
    game.earn(worth, yes.getBoundingClientRect())
    yes.classList.add('fd-done')
    yes.disabled = true
    if (as === 'like') sfx('pop', 0.6)
    else {
      big.classList.add('loved')
      big.onclick = null
      big.dataset.n = String(likes + 1)
      count(big)
      if (app === 'buch') pop()
      else heart()
    }
    await wait(700)
    const dots = html(`<div class="fd-typing">${face(v.face)}<i></i><i></i><i></i></div>`)
    say.append(dots)
    await wait(900)
    dots.remove()
    const said = as === 'like' ? html(`<p class="fd-back">${back}</p>`) : comment(app, { ...v, text: back, reply: true, badge: undefined }, { n: 0 })
    say.append(said)
    bump(said, 'fd-in')
    pop()
    await wait(2200 + back.length * 32)
  }
  e.classList.add('off')
  await wait(280)
  e.remove()
}
