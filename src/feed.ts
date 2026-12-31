// The three platforms. They quote the real ones as exactly as possible, everything else on the page is ours.
// Everything that was posted stays: whoever wants to can scroll back, read, like and answer. Nobody has to.
import { heart, pop, tap } from './audio'
import { fall } from './chats'
import { comment, face, offer, pile, read, topic, type App } from './comment'
import { eras } from './data'
import { $, any, bump, fmt, game, gift, has, html, icon, next, phone, rnd, speed, wait } from './kit'
import { tr } from './lang'
import { logos } from './logos'
import { anyCaption, begs, botLines, botNames, captions, clips, crowd, gramTalk, nobody, pages, people, real, rest, sadTalk, saga, smalltalk, stories, toTorben, under, type Who } from './people'

export type Shot = { src: string; wish: string }
export const names: Record<App, string> = { buch: tr('Gesichtsbuch', 'Bookface'), kram: tr('Instakram', 'Instaglam'), tick: tr('TickTot', 'TickRot') }
const box = $('#wins')
const dock = $('#dock')
/** A platform. `auto` is when we last scrolled it ourselves, `touched` when somebody else did. */
type Feed = { app: App; win: HTMLElement; list: HTMLElement; pill: HTMLElement; auto: number; touched: number; away: boolean; sheet?: () => void }
const feeds = new Map<App, Feed>()
let front: App | undefined
let chosen = 0
const most = () => (phone() ? 24 : 40)
const over = () => !!game.last || game.act > 1
const now = () => performance.now()
const like = tr('Gefällt mir', 'Like')
const ago = () => any(tr(['1 Std.', '2 Std.', '3 Std.', '5 Std.', '9 Std.', '1 T.'], ['1h', '2h', '3h', '5h', '9h', '1d']))
const up = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 12l7-7 7 7"/></svg>'

export function openApp(app: App) {
  const x = `<button class="fd-x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button>`
  const inner = {
    buch: `<header><b class="g">${logos.buch()}</b><i>${icon.search}${tr('Gesichtsbuch durchsuchen', 'Search Bookface')}</i><em class="bell">${icon.bell}<u>1</u></em>${x}</header><div class="posts"></div><footer class="typing"></footer>`,
    kram: `<header><b>${names.kram}</b><em>${icon.love}</em><em>${icon.plane}</em>${x}</header><div class="stories">${(['mia', 'max', 'marie', 'deniz', 'flora', 'leon'] as Who[]).map((w) => `<span>${face(people[w][1])}<small>${people[w][0]}</small></span>`).join('')}</div><div class="posts"></div>`,
    tick: `<header><span>${tr('Folge ich', 'Following')}</span><b>${tr('Für dich', 'For You')}</b>${x}</header><div class="posts"></div>`,
  }[app]
  const win = html(`<section class="win ${app}" aria-label="${names[app]}">${inner}<button class="fd-pill" hidden>${up}${tr('Neue Beiträge', 'New posts')}</button></section>`)
  const f: Feed = { app, win, list: $('.posts', win), pill: $('.fd-pill', win), auto: 0, touched: -1e9, away: false }
  feeds.set(app, f)
  box.append(win)
  const hand = () => ((f.auto = 0), (f.touched = chosen = now()))
  for (const e of ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown']) win.addEventListener(e, hand, { passive: true })
  f.list.onscroll = () => {
    if (now() - f.auto < 900) return
    f.touched = now()
    f.away = f.list.scrollTop > 12
    if (!f.away) f.pill.hidden = true
  }
  f.pill.onclick = () => (tap(), live(f))
  $('.fd-x', win).onclick = () => (tap(), document.body.classList.remove('sheet'), screen())
  const b = html<HTMLButtonElement>(`<button class="to-${app}" aria-label="${tr(`${names[app]} öffnen`, `Open ${names[app]}`)}"><s>${logos[app]()}</s><u hidden>0</u></button>`)
  b.onclick = () => {
    tap()
    chosen = now()
    if (phone()) document.body.classList.toggle('sheet', front !== app || !document.body.classList.contains('sheet'))
    show(app)
  }
  dock.append(b)
  if (app === 'tick') reel(f)
  show(app)
}
export function show(app: App) {
  front = app
  for (const [k, f] of feeds) f.win.classList.toggle('front', k === app)
  for (const b of dock.children) b.classList.toggle('on', b.classList.contains('to-' + app))
  const u = $('u', $('.to-' + app, dock))
  u.hidden = true
  u.textContent = '0'
  screen()
}
/** Something happened over there: count up the red dot, and look at it now and then. */
function ping(app: App, n = 1) {
  if (front === app) return
  const u = $('u', $('.to-' + app, dock))
  const v = Number(u.textContent!.replace('+', '')) + n
  u.textContent = v > 99 ? '99+' : String(v)
  u.hidden = false
  bump(u)
}
let turned = 0
export function rotate() {
  const t = now()
  if (feeds.size < 2 || t - turned < 13_000 / speed || t - chosen < 30_000 / speed || document.body.classList.contains('sheet')) return
  turned = t
  const keys = [...feeds.keys()]
  show(keys[(keys.indexOf(front!) + 1) % keys.length])
}

// ---------------------------------------------------------------- reading
const reading = (f: Feed) => f.away || !!f.sheet || now() - f.touched < 8000 / speed
/** Back to the newest post, as if nobody had touched anything. */
function live(f: Feed) {
  f.sheet?.()
  f.away = false
  f.touched = -1e9
  f.pill.hidden = true
  f.list.querySelectorAll('.fd-all').forEach((s) => (s.classList.remove('fd-all'), fold(s as HTMLElement)))
  scroll(f, 0, true)
}
function scroll(f: Feed, top: number, smooth = false) {
  f.auto = now()
  f.list.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
}
/** Changes the list without moving what somebody is reading. */
function keep(f: Feed, change: () => void) {
  if (!reading(f)) return change()
  const at = ([...f.list.children] as HTMLElement[]).find((e) => e.offsetTop + e.offsetHeight > f.list.scrollTop)
  const was = at?.offsetTop ?? 0
  change()
  const moved = (at?.offsetTop ?? 0) - was
  if (!moved) return
  f.away = true
  scroll(f, f.list.scrollTop + moved)
}
function add(f: Feed, post: HTMLElement) {
  if (f.away && !f.sheet && now() - f.touched > 45_000 / speed) live(f) // They have wandered off.
  const busy = reading(f)
  if (!busy) f.list.firstElementChild?.querySelectorAll<HTMLElement>('.fd-c').forEach(fall)
  keep(f, () => f.list.prepend(post))
  if (busy) f.pill.hidden = false
  else scroll(f, 0)
  while (f.list.children.length > most() && f.list.scrollTop + f.list.clientHeight < (f.list.lastElementChild as HTMLElement).offsetTop) f.list.lastElementChild!.remove()
}
/** The comments of a post, wherever they are right now: under it, or in the sheet. */
const saids = new WeakMap<Element, HTMLElement>()
const said = (post: Element) => {
  let s = saids.get(post)
  if (!s) saids.set(post, (s = $('.said', post)))
  return s
}
const lately = (s: HTMLElement) => [...s.children].filter((c) => c.matches('.fd-c') && !c.classList.contains('fd-old')) as HTMLElement[]
/** Only the last three stay open. The older ones jump out of the window and wait behind the link. */
function fold(s: HTMLElement) {
  const list = lately(s)
  for (const [i, c] of list.entries()) {
    const hide = i < list.length - 3
    if (hide && !c.classList.contains('fd-fold') && c.offsetParent && !s.classList.contains('fd-all')) fall(c)
    c.classList.toggle('fd-fold', hide)
  }
}
function say(f: Feed, post: HTMLElement, el: HTMLElement) {
  const s = said(post)
  keep(f, () => {
    s.insertBefore(el, s.querySelector('.fd-old'))
    fold(s)
  })
  // Keeps the newest comment in view, like somebody scrolling along.
  if (!reading(f) && f.app !== 'tick' && f.list.firstElementChild === post) scroll(f, Math.max(0, el.offsetTop + el.offsetHeight - f.list.clientHeight + 10), true)
}
function speakUp(f: Feed, post: HTMLElement, line: string, n?: number) {
  const v = read(line)
  say(f, post, comment(f.app, v, { n, author: post.dataset.by === v.who }))
  if (front === f.app || !phone()) toast(f.app, comment(f.app, v))
  ping(f.app)
  if (front === f.app) pop()
}
function bot(f: Feed, post: HTMLElement) {
  const v = { name: any(botNames), face: botFace, text: next(botLines) }
  say(f, post, comment(f.app, v, { n: rnd(900) }))
  if (front === f.app) toast(f.app, comment(f.app, v))
  ping(f.app, 7)
}

/** What was written before anybody looked: small stories with their answers folded in, and small talk. */
function older(f: Feed, post: HTMLElement) {
  const s = said(post)
  if (s.querySelector('.fd-old')) return
  const bots = !!post.dataset.bots
  const add = (el: HTMLElement) => (el.classList.add('fd-old'), s.append(el))
  const talk = f.app === 'buch' ? smalltalk : gramTalk
  const single = () => {
    if (bots) return add(comment(f.app, { name: any(botNames), face: botFace, text: next(botLines) }, { n: rnd(900), ago: ago() }))
    let line = next(talk)
    while (line.startsWith('>')) line = next(talk)
    add(comment(f.app, read(line), { n: rnd(60), ago: ago() }))
  }
  for (let i = 0; i < 3; i++) {
    single()
    if (bots || i > 1) continue
    const [first, ...answers] = tale(topicOf(post))
    const root = comment(f.app, read(first), { n: 20 + rnd(300), ago: ago() })
    add(root)
    if (!answers.length) continue
    const b = html(`<button class="fd-more">${tr(answers.length > 1 ? `${answers.length} Antworten ansehen` : '1 Antwort ansehen', answers.length > 1 ? `View ${answers.length} replies` : 'View 1 reply')}</button>`)
    b.onclick = (e) => {
      e.stopPropagation()
      tap()
      b.replaceWith(...answers.map((l) => comment(f.app, read(l), { n: rnd(90), ago: ago() })))
    }
    add(b)
  }
  single()
  add(html(`<p class="fd-rest">${rest[f.app].replace('{n}', fmt(Number(post.dataset.talk) || 0))}</p>`))
}
/** The full thread. Gesichtsbuch opens it in place, the other two pull up a sheet. */
function open(f: Feed, post: HTMLElement) {
  if (f.sheet) return f.sheet()
  tap()
  f.touched = chosen = now()
  const s = said(post)
  older(f, post)
  s.classList.add('fd-all')
  if (f.app === 'buch') {
    f.away = true
    return
  }
  const e = html(`<div class="fd-veil"><section class="fd-sheet"><header><b>${f.app === 'kram' ? tr('Kommentare', 'Comments') : tr(`${fmt(Number(post.dataset.talk))} Kommentare`, `${fmt(Number(post.dataset.talk))} comments`)}</b><button aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></header><div class="fd-scroll"></div><footer>${face(nobody)}<button>${tr('Kommentar hinzufügen …', 'Add a comment…')}</button></footer></section></div>`)
  const home = document.createComment('')
  s.replaceWith(home)
  $('.fd-scroll', e).append(s)
  f.sheet = () => {
    f.sheet = undefined
    s.classList.remove('fd-all')
    home.replaceWith(s)
    fold(s)
    e.classList.add('fd-off')
    void wait(200).then(() => e.remove())
  }
  $('header button', e).onclick = () => (tap(), f.sheet?.())
  e.onclick = (ev) => ev.target === e && f.sheet?.()
  $('footer button', e).onclick = () => {
    tap()
    if ($('footer .fd-chips', e)) return $('footer .fd-chips', e).remove()
    const row = offer((text, back) => {
      row.remove()
      const mine = comment(f.app, { name: tr('Du', 'You'), face: nobody, text }, { n: 0 })
      s.prepend(mine)
      $('.fd-scroll', e).scrollTo({ top: 0, behavior: 'smooth' })
      pop()
      void wait(1700).then(() => mine.after(comment(f.app, { ...read(`>${any(crowd)}|${back}`) }, { n: 0 })))
    })
    $('footer', e).prepend(row)
  }
  f.win.append(e)
}

// ---------------------------------------------------------------- on phones comments pop over the picture
const toastEl = $('#toast')
let toastTurn = 0
function toast(app: App, el: HTMLElement) {
  if (!phone() || document.body.classList.contains('sheet')) return
  const mine = ++toastTurn
  toastEl.className = 't-' + app
  toastEl.replaceChildren(el)
  bump(toastEl, 'on')
  void wait(3200).then(() => mine === toastTurn && toastEl.classList.remove('on'))
}

// ---------------------------------------------------------------- posts
const until: Record<string, number> = { buch: 0, kram: 0 }
let posts = 0
/** A new picture is out. Each platform picks it up as soon as people are done with the last one. */
export function publish(shots: Shot[]) {
  if (over() || !shots.length) return
  Object.assign(topic, any(shots))
  if (feeds.has('buch') && now() > until.buch && !phoneIdle('buch')) void bookPost(any(shots))
  if (feeds.has('kram') && now() > until.kram && !phoneIdle('kram')) void gramPost(shots.find((s) => captions[s.src]) ?? any(shots))
}
/** On a phone only one platform talks at a time. */
const phoneIdle = (app: App) => phone() && front !== app
const eraOf = (src: string) => {
  const e = Object.entries(eras).find(([, list]) => list.some((x) => x.src === src))?.[0] ?? 'any'
  return e === 'hand' ? 'finger' : stories[e] ? e : 'any'
}
const topicOf = (post: HTMLElement) => post.dataset.era ?? 'any'
/** The next small story: half of them about the kind of picture above. */
const tale = (era: string) => next(Math.random() < 0.55 ? stories[era] : stories.any)
/** A like on a post works like everywhere: one press on, one press off. */
function likeable(b: HTMLElement, app: App, set: (on: boolean) => void) {
  let paid = false
  b.onclick = (e) => {
    e.stopPropagation()
    const on = !b.classList.contains('on')
    b.classList.toggle('on', on)
    b.setAttribute('aria-pressed', String(on))
    set(on)
    if (!on) return tap()
    if (app === 'buch') pop()
    else heart()
    if (!paid) game.earn(gift(0.5), b.getBoundingClientRect())
    paid = true
  }
}
async function bookPost(s: Shot) {
  const f = feeds.get('buch')!
  posts++
  const fast = has('bots')
  // Now and then somebody posts something that happened.
  const mine = !fast && posts % 6 === 4 ? next(real) : undefined
  const era = mine ? 'any' : eraOf(s.src)
  const lines = mine ? [...mine[3]] : fast ? [] : [...(under[s.src] ?? [])]
  if (!fast && !mine) {
    if (posts % 5 === 3) lines.push(tr('torben|AI Slop.', 'torben|AI slop.'), next(toTorben))
    else if (posts % 4 === 2 && has('finger2')) lines.push(...next(saga))
    else if (has('wein') && posts % 2) lines.push(next(sadTalk))
    else if (posts % 2) lines.push(...tale(era))
    else lines.push(next(smalltalk))
  }
  until.buch = now() + (fast ? 2600 : lines.length * 1300 + 1700) / speed
  const likes = mine ? 3 + rnd(9) : Math.max(1, Math.round(game.perPic() * (0.8 + Math.random() * 0.5)))
  const by = mine ? people[mine[1]] : next(pages)
  const talk = mine ? lines.length : Math.max(lines.length + 4, Math.ceil(likes / 3))
  const text = mine ? mine[2] : next(begs).replace('{w}', s.wish)
  const count = (n: number) => `<span>${pile(mine ? 1 : 10 + posts)}<b>${fmt(n)}</b></span>`
  const post = html(`<article data-talk="${talk}" data-era="${era}"${fast ? ' data-bots="1"' : ''}${mine ? ` data-by="${mine[1]}"` : ''}>
    <div class="by"><img class="face${mine ? '' : ' fd-page'}" alt="" src="${by[1]}"><p><b>${by[0]}</b><small>${tr('Gerade eben · Öffentlich', 'Just now · Public')}</small></p><s>···</s></div>
    <p class="text">${text}</p>
    <img class="pic" alt="" src="${mine ? mine[0] : s.src}">
    <div class="count">${count(likes)}<button>${tr(`${fmt(talk)} Kommentare`, `${fmt(talk)} comments`)}</button></div>
    <div class="acts"><button aria-pressed="false">${icon.thumb}${like}</button><button>${icon.talk}${tr('Kommentieren', 'Comment')}</button><button>${icon.share}${tr('Teilen', 'Share')}</button></div>
    <button class="fd-all-of">${tr('Weitere Kommentare ansehen', 'View more comments')}</button>
    <div class="said"></div></article>`)
  const [a, b, c] = post.querySelectorAll<HTMLElement>('.acts button')
  likeable(a, 'buch', (on) => ($('.count b', post).textContent = fmt(likes + (on ? 1 : 0))))
  b.onclick = $('.count button', post).onclick = $('.fd-all-of', post).onclick = () => open(f, post)
  c.onclick = () => {
    tap()
    c.classList.add('on')
    c.lastChild!.textContent = tr('Bei Mama', 'Sent to Mum')
  }
  add(f, post)
  $('.bell u').textContent = String(Math.min(99, posts * 3))
  if (fast) {
    for (let i = 0; i < 7; i++) {
      await wait(330)
      if (over()) return
      bot(f, post)
    }
    return
  }
  const typing = $('.typing', f.win)
  await wait(700)
  for (const l of lines) {
    const v = read(l)
    typing.innerHTML = `${face(v.face)}<b>${v.name}</b> ${tr('schreibt', 'is typing')}<i></i><i></i><i></i>`
    await wait(700)
    if (has('bots') || over()) break
    speakUp(f, post, l)
    await wait(600)
  }
  typing.textContent = ''
}
async function gramPost(s: Shot) {
  const f = feeds.get('kram')!
  const fast = has('bots')
  const mine = captions[s.src] ?? next(anyCaption)
  const v = read(mine)
  const era = eraOf(s.src)
  const lines = captions[s.src] ? [...under[s.src]] : []
  while (lines.length < 3) {
    const l = next(gramTalk)
    if (read(l).who !== v.who || l.startsWith('>')) lines.push(l)
  }
  if (Math.random() < 0.5) lines.push(...next(stories.kram))
  until.kram = now() + (fast ? 3000 : lines.length * 1300 + 2200) / speed
  const likes = Math.round(game.perPic() * (2 + Math.random()))
  const talk = Math.max(lines.length + 4, Math.ceil(likes / 9))
  const post = html(`<article data-talk="${talk}" data-era="${era}" data-by="${v.who}"${fast ? ' data-bots="1"' : ''}>
    <div class="by"><span class="ring">${face(v.face)}</span><p><b>${v.name}</b><small>${any(tr(['Bezahlte Partnerschaft', 'Malediven (Bielefeld)', 'Authentic Mindset GmbH', 'Zu Hause (Studio 4)'], ['Paid partnership', 'Maldives (Croydon)', 'Authentic Mindset Ltd.', 'At home (Studio 4)']))}</small></p><s>···</s></div>
    <div class="pic"><img alt="" src="${s.src}">${icon.heart}</div>
    <div class="acts"><button aria-label="${like}" aria-pressed="false">${icon.love}</button><button aria-label="${tr('Kommentare', 'Comments')}">${icon.talk}</button>${icon.plane}<span></span><button aria-label="${tr('Speichern', 'Save')}">${icon.save}</button></div>
    <p class="count">${tr('Gefällt', 'Liked by')} <b>${any(['mia.glow', 'max_pump', 'toast_the_dog', tr('Mama', 'Mum')])}</b> ${tr('und', 'and')} <b><u>${fmt(likes)}</u> ${tr('weiteren', 'others')}</b></p>
    <p class="text"><b>${v.name}</b> ${v.text}</p>
    <button class="fd-all-of">${tr(`Alle ${fmt(talk)} Kommentare ansehen`, `View all ${fmt(talk)} comments`)}</button>
    <div class="said"></div></article>`)
  const [a, b, c] = post.querySelectorAll<HTMLElement>('.acts button')
  likeable(a, 'kram', (on) => {
    $('.count u', post).textContent = fmt(likes + (on ? 1 : 0))
    if (on) bump(post, 'loved')
  })
  b.onclick = $('.fd-all-of', post).onclick = () => open(f, post)
  c.onclick = () => (tap(), c.classList.toggle('on'))
  add(f, post)
  if (fast) {
    for (let i = 0; i < 5; i++) {
      await wait(450)
      if (over()) return
      bot(f, post)
    }
    return
  }
  await wait(1100)
  for (const l of lines) {
    if (has('bots') || over()) return
    speakUp(f, post, l)
    await wait(1300)
  }
}

// ---------------------------------------------------------------- clips
let clipTurn = 0
let clip: HTMLElement | undefined
/** Only the clip somebody can see is moving. */
function screen() {
  const f = feeds.get('tick')
  if (!f || !clip) return
  const seen = front === 'tick' && (!phone() || document.body.classList.contains('sheet'))
  const v = $<HTMLVideoElement>('video', clip)
  if (!seen || clip.classList.contains('fd-held')) return v.pause()
  if (!v.getAttribute('src')) v.src = `/video/${clip.dataset.file}.mp4`
  void v.play().catch(() => {})
}
function reel(f: Feed) {
  let settle = 0
  const scrolled = f.list.onscroll!
  f.list.onscroll = (e) => {
    scrolled.call(f.list, e)
    clearTimeout(settle)
    settle = setTimeout(() => {
      const el = f.list.children[Math.round(f.list.scrollTop / f.list.clientHeight)] as HTMLElement
      if (el && el !== clip) void play(f, el)
    }, 90)
  }
  f.list.append(film(f))
  void play(f, f.list.firstElementChild as HTMLElement)
}
function film(f: Feed) {
  const [file, who, caption] = next(clips)
  const p = people[who]
  const n = [900, 40, 60, 210].map((k) => Math.round(game.perPic() * k * (0.7 + Math.random() * 0.6)))
  const at = '@' + p[0].toLowerCase().replace(/[^a-zäöü.]+/g, '')
  const el = html(`<article data-file="${file}" data-by="${who}" data-talk="${n[1]}" data-era="any"${has('bots') ? ' data-bots="1"' : ''}>
    <video playsinline muted loop preload="none" poster="/video/${file}.webp"></video><i class="fd-play"></i>
    <aside><span>${face(p[1])}<button aria-label="${tr('Folgen', 'Follow')}">+</button></span>${[[icon.heart, like], [icon.talk, tr('Kommentare', 'Comments')], [icon.save, tr('Merken', 'Save')], [icon.share, tr('Teilen', 'Share')]].map(([i, t], k) => `<button aria-label="${t}">${i}<small>${fmt(n[k])}</small></button>`).join('')}<i class="fd-disc">${face(p[1])}</i></aside>
    <footer><b>${at}</b><p>${caption}</p><small>♫ ${tr('Originalton', 'original sound')} – ${at.slice(1)}</small></footer><div class="said"></div></article>`)
  const [plus, a, b, c, d] = el.querySelectorAll<HTMLElement>('aside button')
  plus.onclick = (e) => (e.stopPropagation(), tap(), bump(plus, 'on'), (plus.textContent = '✓'))
  const set = (x: HTMLElement, k: number) => (on: boolean) => ($('small', x).textContent = fmt(n[k] + (on ? 1 : 0)))
  likeable(a, 'tick', set(a, 0))
  b.onclick = (e) => (e.stopPropagation(), open(f, el))
  c.onclick = (e) => (e.stopPropagation(), tap(), set(c, 2)(c.classList.toggle('on')))
  d.onclick = (e) => (e.stopPropagation(), tap(), set(d, 3)(d.classList.toggle('on')))
  el.onclick = () => {
    el.classList.toggle('fd-held')
    screen()
  }
  return el
}
async function play(f: Feed, el: HTMLElement) {
  const mine = ++clipTurn
  f.sheet?.()
  if (clip) {
    const v = $<HTMLVideoElement>('video', clip)
    v.pause()
    v.removeAttribute('src')
    v.load()
    clip.classList.remove('fd-held')
  }
  clip = el
  if (!el.nextElementSibling && !over()) f.list.append(film(f))
  while (f.list.children.length > most() && el !== f.list.firstElementChild) {
    f.list.firstElementChild!.remove()
    scroll(f, el.offsetTop)
  }
  screen()
  if (over()) return
  ping('tick', 9)
  void scrollOn(f, mine)
  if (lately(said(el)).length) return
  for (const text of clips.find((c) => c[0] === el.dataset.file)![3]) {
    await wait(1000 + rnd(900))
    if (mine !== clipTurn || over()) return
    if (has('bots')) bot(f, el)
    else {
      const line = text.includes('|') ? text : `${next(crowd)}|${text}`
      say(f, el, comment('tick', read(line), { n: rnd(2) * rnd(900), author: read(line).who === el.dataset.by }))
      if (front === 'tick') toast('tick', comment('tick', read(line)))
    }
  }
}
/** Goes on by itself after five to twenty seconds, like a thumb that has given up. A real thumb comes first. */
async function scrollOn(f: Feed, mine: number) {
  await wait(5000 + rnd(15_000))
  while (mine === clipTurn && (f.sheet || clip?.classList.contains('fd-held') || now() - f.touched < 9000 / speed)) await wait(1500)
  const to = clip?.nextElementSibling as HTMLElement | null
  if (mine === clipTurn && to && !over()) scroll(f, to.offsetTop, true)
}

/** The bots move in: every face in sight turns into the same one. Whoever scrolls back still finds people. */
export let botFace = '/img/bot.webp'
export async function swapFaces(to = botFace) {
  botFace = to
  const all = [...document.querySelectorAll<HTMLImageElement>('.win .stories .face, .win article:first-child .face')].filter((f) => f.offsetParent)
  const f = front && feeds.get(front)!.win.getBoundingClientRect()
  const seen = [...(front ? feeds.get(front)!.win.querySelectorAll<HTMLImageElement>('.face') : [])].filter((x) => {
    const r = x.getBoundingClientRect()
    return f && r.width && r.bottom > f.top && r.top < f.bottom
  })
  for (const x of new Set([...seen, ...all].slice(0, 26))) {
    x.src = to
    bump(x, 'swap')
    pop()
    await wait(90)
  }
}
