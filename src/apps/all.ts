// Puts everything into the three windows: the status bar, the tabs, and what happens when somebody presses a face, a number or a word.
import { heart, plop, pop, ready, ring, sfx, tap } from '../audio'
import { voiceOf, type App } from '../comment'
import { infoOf, marks } from '../facts'
import { $, bump, html, wait } from '../kit'
import { tr } from '../lang'
import { nobody } from '../people'
import * as buch from './buch'
import type { Clip } from './clips'
import { icon } from './icons'
import * as kram from './kram'
import { count, inboxPage, onCount, onNews, banner } from './mailbox'
import { dots, keep, likers, love, react, share } from './menus'
import { fresh, news } from './news'
import { me, photo, profile } from './profile'
import { search, tagPage } from './search'
import { apply } from './settings'
import { clear, deep, found, frame, hold, kept, line, note, nudge, seen, sheet, surface, times } from './shell'
import { ringsInto, story } from './story'
import { storyOf } from './stories-list'
import * as tick from './tick'
import { card, idOf, type Id } from './who'

/** What the feed lets the apps do with it. */
type Hooks = { top: () => void; post: (text: string, src?: string, look?: string) => void; clip: (c: Clip) => void; ping: () => void }
const hooks = new Map<App, Hooks>()
const isFront = (app: App) => frame(app).win.classList.contains('front')

export function mount(app: App, h: Hooks) {
  hooks.set(app, h)
  const f = frame(app)
  status(app)
  tabs(app)
  apply(f.win)
  const row = f.win.querySelector<HTMLElement>('.stories')
  if (row) ringsInto(app, row)
  presses(app)
  badges()
}
/** What the feed puts between two posts. */
export const between = (app: App) => (app === 'buch' ? buch.between() : app === 'kram' ? kram.between() : undefined)

// ---------------------------------------------------------------- the bar with the time
function status(app: App) {
  const el = $('.ap-status', frame(app).win)
  const bars = '<svg viewBox="0 0 18 12" fill="currentColor"><path d="M0 8h3v4H0zM5 5.500h3V12H5zM10 3h3v9h-3zM15 0h3v12h-3z"/></svg>'
  const wifi = '<svg viewBox="0 0 18 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.500 4.200a11 11 0 0 1 15 0M4.500 7.500a6.500 6.500 0 0 1 9 0"/><circle cx="9" cy="10.600" r=".6"/></svg>'
  const left = html(`<div><button class="ap-clock" aria-label="${tr('Uhrzeit', 'Time')}"></button><button class="ap-net" aria-label="${tr('Empfang', 'Signal')}">${bars}</button><button class="ap-wifi" aria-label="${tr('WLAN', 'Wifi')}">${wifi}</button><button class="ap-akku" aria-label="${tr('Akku', 'Battery')}"><em></em><i><u></u></i></button></div>`)
  el.prepend(...left.childNodes)
  const time = $('.ap-clock', el)
  const akku = $('.ap-akku', el)
  let odd = 0
  let charge = 0
  const draw = () => {
    if (!odd) time.textContent = new Date().toLocaleTimeString(tr('de', 'en'), { hour: 'numeric', minute: '2-digit' })
    const p = charge || Math.max(1, 64 - Math.floor(performance.now() / 45_000))
    $('em', akku).textContent = p + tr(' %', '%')
    $('u', akku).style.transform = `scaleX(${Math.min(1, p / 100)})`
    akku.classList.toggle('ap-low', p < 20)
  }
  draw()
  setInterval(draw, 20_000)
  time.onclick = () => {
    tap()
    found('clock', time)
    odd++
    time.textContent = line('clock', tr(['halb beides', 'gleich', '25:61', 'Nudelzeit', 'zu spät', 'noch 1 min'], ['half past both', 'nearly', '25:61', 'noodle time', 'too late', '1 more min']))
    void wait(3200).then(() => --odd || draw())
  }
  $('.ap-net', el).onclick = (e) => (tap(), found('net', e.currentTarget as Element), nudge(e.currentTarget as Element), note(app, line('net', tr(['Voller Empfang. Es ruft nur niemand an.', '5 Balken. Einer davon ist geliehen.', 'Der nächste Mast steht in Dieters Garten.'], ['Full signal. Nobody is calling, though.', '5 bars. One of them is borrowed.', 'The nearest mast is in Dieter’s garden.']))))
  $('.ap-wifi', el).onclick = (e) => (tap(), found('wifi', e.currentTarget as Element), note(app, line('wifi', tr(['Verbunden mit: „Kai_Keller_5G“', 'Passwort: garnele123. Bitte weitersagen.', 'Verbunden mit: dir.'], ['Connected to: “Kai_Cellar_5G”', 'Password: shrimp123. Please pass it on.', 'Connected to: you.']))))
  akku.onclick = () => {
    charge = Math.min(990, (charge || 100) + 37)
    plop(3)
    found('akku', akku)
    draw()
    if (charge === 990) note(app, tr('Der Akku ist jetzt zu voll. Bitte etwas benutzen.', 'The battery is too full now. Please use something.'))
    else if (times('akku') % 3 === 1) note(app, line('charge', tr(['Geladen. Mit dem Daumen.', 'Er wird warm. Er mag das.'], ['Charged. By thumb.', 'It is getting warm. It likes that.'])))
  }
}

// ---------------------------------------------------------------- the tabs
type Tab = [id: string, icon: string, label: string, go: (app: App) => void]
const tabsOf: Record<App, Tab[]> = {
  buch: [
    ['home', icon.home, tr('Start', 'Home'), () => {}],
    ['friends', icon.friends, tr('Freunde', 'Friends'), () => buch.friends()],
    ['groups', icon.groups, tr('Gruppen', 'Groups'), () => buch.groupList()],
    ['market', icon.shop, tr('Markt', 'Market'), () => buch.market()],
    ['menu', icon.menu, tr('Menü', 'Menu'), () => buch.menu()],
  ],
  kram: [
    ['home', icon.home, tr('Start', 'Home'), () => {}],
    ['search', icon.search, tr('Suchen', 'Search'), (a) => search(a, true)],
    ['create', icon.box, tr('Neuer Beitrag', 'New post'), (a) => kram.create((text, src, look) => (clear(a), hooks.get(a)!.post(text, src, look)))],
    ['reels', icon.reel, 'Reels', () => kram.reels()],
    ['me', '<img class="face ap-myface" alt="">', tr('Profil', 'Profile'), (a) => me(a, true)],
  ],
  tick: [
    ['home', icon.home, tr('Start', 'Home'), () => {}],
    ['live', icon.live, 'Live', () => tick.live()],
    ['create', icon.plus, tr('Neues Video', 'New video'), (a) => tick.create((c) => (clear(a), hooks.get(a)!.clip(c)))],
    ['box', icon.talk, tr('Postfach', 'Inbox'), () => tick.box()],
    ['me', icon.friends, tr('Profil', 'Profile'), (a) => me(a, true)],
  ],
}
function tabs(app: App) {
  const f = frame(app)
  const nav = $('.ap-tabs', f.win)
  nav.innerHTML = tabsOf[app].map(([id, i, t]) => `<button data-tab="${id}" aria-label="${t}">${i}${app === 'kram' ? '' : `<small>${t}</small>`}<u hidden></u></button>`).join('')
  const mine = nav.querySelector<HTMLImageElement>('.ap-myface')
  if (mine) mine.src = kept().at.face ?? nobody
  const show = () => {
    const at = f.pages[0]?.id
    const on = tabsOf[app].some(([id]) => id === at) ? at : f.pages.length ? '' : 'home'
    nav.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === on))
    f.win.classList.toggle('ap-deep', f.pages.length > 0)
    surface()
  }
  const before = f.change
  f.change = () => (show(), before(), badges())
  show()
  let bored = 0
  nav.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-tab]')
    if (!b) return
    tap()
    const id = b.dataset.tab!
    if (id === 'home') {
      if (deep(app)) return clear(app), show()
      hooks.get(app)!.top()
      bump(b, 'ap-nudge')
      if (++bored % 4 === 3) (found('home', b), note(app, tr('Du bist schon da. Es gibt nur noch mehr davon.', 'You are here already. There is only more of it.')))
      return
    }
    if (f.pages.length === 1 && f.pages[0].id === id) return f.pages[0].body.scrollTo({ top: 0, behavior: 'smooth' }), bump(b, 'ap-nudge')
    clear(app)
    tabsOf[app].find((t) => t[0] === id)![3](app)
  }
}
/** The red numbers on tabs and icons. */
function badges() {
  const n = count()
  const put = (u: Element | null | undefined, v: number) => {
    if (!(u instanceof HTMLElement)) return
    u.hidden = v < 1
    u.textContent = v > 99 ? '99+' : String(v)
  }
  for (const app of hooks.keys()) {
    const w = frame(app).win
    put(w.querySelector('[data-do=chats] u'), n)
    put(w.querySelector('[data-do=news] u'), fresh())
    if (app === 'tick') put(w.querySelector('[data-tab=box] u'), n)
    if (app === 'buch') put(w.querySelector('[data-tab=friends] u'), buch.asking())
  }
}
onCount(badges)
let last: App | undefined
onNews((c, m) => {
  const app = [...hooks.keys()].find(isFront)
  if (!app) return
  if (seen(app)) {
    const talking = frame(app).pages.at(-1)?.id.startsWith('chat:')
    if (!talking || last !== app) banner(frame(app), c, m)
    last = app
  }
  hooks.get(app)!.ping()
  if (kept().set.bell) ring()
})

// ---------------------------------------------------------------- everything in the feed that nobody expects to be a button
const logoJokes: Record<App, () => string> = {
  buch: () => (void sfx('sneeze', 0.6), line('nose', tr(['Gesundheit. 40.000 Leuten gefällt das.', 'Bitte nicht in der Nase bohren. Das ist das Firmenlogo.', 'Es riecht nach Nudeln.'], ['Bless you. 40,000 people like this.', 'Please do not pick the nose. It is the company logo.', 'It smells of noodles.']))),
  kram: () => (heart(), line('lips', tr(['Danke. Wir küssen alle Nutzer zurück. Nacheinander.', 'Lippenstift auf dem Bildschirm ist normal.'], ['Thank you. We kiss every user back. One by one.', 'Lipstick on the screen is normal.']))),
  tick: () => (pop(), line('blink', tr(['Es hat geblinzelt. Du nicht.', 'Es sieht dich auch, wenn du es zudrückst.'], ['It blinked. You did not.', 'It can see you even when you close it.']))),
}
const nameIn = (c: Element): Id => {
  const v = voiceOf(c)
  return v?.who ?? idOf(v?.name ?? '')
}
function presses(app: App) {
  const f = frame(app)
  const { win } = f
  /** Whose post is it? */
  const by = (post: HTMLElement): Id => post.dataset.by ?? idOf($('.by b', post).textContent!)
  const src = (post: HTMLElement) => post.dataset.still ?? post.querySelector<HTMLImageElement>('.pic img, img.pic')?.getAttribute('src') ?? (post.dataset.file ? `/video/${post.dataset.file}.webp` : '/img/cat.webp')

  hold(win, '.ap-home article .acts button:first-child, .ap-home article > aside > button:first-of-type, .fd-like', (b) => {
    const c = b.closest<HTMLElement>('.fd-c')
    react(app, b, (mood, name) => {
      if (c) {
        if (!c.classList.contains('loved')) b.click()
        const pile = c.querySelector('p u i')
        if (pile) pile.outerHTML = `<i>${mood}</i>`
        else b.innerHTML = `${mood}<em>${Number(c.dataset.n) || 1}</em>`
        return
      }
      if (!b.classList.contains('on')) b.click()
      if (app === 'buch') b.innerHTML = `<i class="ap-mood">${mood}</i>${name}`
      else b.firstElementChild!.outerHTML = `<i class="ap-mood">${mood}</i>`
      const r = b.getBoundingClientRect()
      love(app, r.left + r.width / 2, r.top - 20, mood)
    })
  })

  let lastTap = 0
  let lastPic: Element | null = null
  win.addEventListener('click', (e) => {
    const t = e.target as Element
    if (e.defaultPrevented || !t.closest('.ap-home, .fd-veil') || t.closest('button[class*="ka-"], .fd-chips, .ap-between, .ap-tag')) return
    const at = (q: string) => t.closest<HTMLElement>(q)
    const post = at('article')
    const done = () => e.stopPropagation()

    // A comment: the face, the name, the badge, the time, the small circles.
    const c = at('.fd-c')
    if (c) {
      if (at('.face') || (t.matches('p > b') && c.contains(t))) return done(), tap(), profile(app, nameIn(c))
      if (at('time')) return done(), tap(), found('time', t), void (t.textContent = line('ago', tr(['vor dem Essen', 'heute, beinahe', 'als es noch hell war', '14:32:07,4', 'vorhin. frag nicht'], ['before lunch', 'today, nearly', 'when it was still light', '2:32:07.4 pm', 'earlier. do not ask'])))
      if (at('.fd-b')) return done(), tap(), found('badge', t), note(app, line('badge', tr(['Das Abzeichen bekommt man für 412 Herzen. Oder für 1 Keks.', 'Das Abzeichen verfällt, wenn man rausgeht.'], ['You get this badge for 412 hearts. Or for 1 biscuit.', 'The badge expires if you go outside.'])))
      if (app === 'buch' && at('p u')) return done(), likers(app, Number(c.dataset.n) || 1)
      return
    }
    const what = at('[data-do]')?.dataset.do
    if (what) {
      done()
      const b = at('[data-do]')!
      switch (what) {
        case 'logo': {
          tap()
          found('logo-' + app, b)
          bump(b, app === 'buch' ? 'ap-sneeze' : 'ap-nudge')
          return note(app, logoJokes[app](), 2000)
        }
        case 'search': return tap(), search(app)
        case 'news': return tap(), news(app)
        case 'chats': return tap(), inboxPage(app)
        case 'live': return tap(), tick.live()
        case 'following': return tap(), found('following', b), tick.following()
        case 'why': return tap(), found('foryou', b), tick.why()
        case 'compose': return tap(), buch.compose((text, pic) => {
          kept().mine.unshift({ src: pic ?? '/img/cat.webp', text, app, likes: 1 })
          found('postbook', b)
          hooks.get(app)!.post(text, pic)
        })
        case 'face': return tap(), me(app)
      }
      if (!post) return
      const thing = { src: src(post), by: by(post), el: post }
      switch (what) {
        case 'dots': return dots(app, thing)
        case 'share': return share(app, thing)
        case 'save': return tap(), void b.classList.toggle('on', keep(app, thing.src))
        case 'follow': {
          tap()
          kept().follow[thing.by] = 1
          found('follow-clip', b)
          bump(b, 'on')
          b.textContent = '✓'
          return
        }
        case 'sound': return tap(), found('sound', b), tick.sound($('footer small', post).textContent!.replace(/^♫\s*/, ''), thing.src.startsWith('/clip') ? thing.src : '/clip/katze-tanz.webp', card(thing.by).face, (x) => (clear(app), hooks.get(app)!.clip(x)))
      }
      return
    }
    if (at('.typing') && at('.typing')!.textContent) return done(), tap(), found('typing', t), note(app, line('typing', tr(['Schreibt seit 4 Minuten. Das Wort ist „ok“.', 'Bitte nicht zugucken. Dann geht es nicht.', 'Hat alles gelöscht und fängt neu an.'], ['Has been typing for 4 minutes. The word is “ok”.', 'Please do not watch. It does not work if you watch.', 'Deleted everything and is starting over.'])))
    if (at('.fd-rest')) return done(), tap(), found('rest', t), void (at('.fd-rest')!.textContent = tr('Wir haben nachgesehen. Es sind 3, und einer davon ist Dieter.', 'We checked. There are 3, and one of them is Dieter.'))
    if (!post) return
    const who = by(post)

    if (app === 'tick') {
      if (at('aside .face') || at('footer b')) return done(), tap(), profile(app, who)
      const p = at('footer p')
      if (p) {
        done()
        tap()
        found('caption', p)
        const old = p.dataset.old
        if (old) return void ((p.textContent = old), delete p.dataset.old)
        p.dataset.old = p.textContent!
        return void (p.textContent = line('cap', tr(['#fürdich #fürkai #fürniemanden #nudel #hilfe', 'Untertitel: (Musik) (Schlürfen) (mehr Schlürfen)', 'Dieses Video enthält Werbung für dieses Video.'], ['#foryou #forkai #fornobody #noodle #help', 'Subtitles: (music) (slurping) (more slurping)', 'This video contains ads for this video.'])))
      }
      if (at('aside, .said')) return
      const now = performance.now()
      if (now - lastTap < 330) {
        love(app, e.clientX, e.clientY)
        const like = $('aside > button:first-of-type', post)
        if (like.classList.contains('on')) heart()
        else like.click()
        found('doubletick', post)
        lastTap = 0
      } else lastTap = now
      return
    }
    if (at('.ring') && storyOf(who).length) return done(), story(app, who)
    if (at('.by .face') || at('.by b') || (at('.text b') && app === 'kram')) return done(), tap(), profile(app, who)
    const small = at('.by small')
    if (small) {
      done()
      tap()
      return app === 'kram' ? (found('place', small), kram.place(small.textContent!)) : privacy(app, small)
    }
    if (at('.count') && !at('.count button')) return done(), likers(app, Number(post.dataset.talk) * 3 || 1)
    const pic = at('.pic')
    if (pic) {
      done()
      const now = performance.now()
      if (now - lastTap < 330 && lastPic === pic) {
        lastTap = 0
        love(app, e.clientX, e.clientY)
        const like = $('.acts button', post)
        if (like.classList.contains('on')) heart()
        else like.click()
        return found('doubletap', pic)
      }
      const mine = (lastTap = now)
      lastPic = pic
      setTimeout(() => {
        if (lastTap !== mine) return
        if (app === 'kram') return kram.tags(pic, marks[infoOf(src(post)).era ?? 'augen'] ?? marks.augen)
        tap()
        photo(app, src(post), who, post.querySelector('.text')?.firstChild?.textContent ?? undefined)
      }, 335)
      return
    }
    const text = at('.text')
    if (text) return done(), translate(app, text)
  }, true)
}
/** Every sentence has a version without the glitter on it. */
function translate(app: App, p: HTMLElement) {
  tap()
  found('translate', p)
  const old = p.querySelector('.ap-plain')
  if (old) return old.remove()
  if (/#\p{L}+/u.test(p.textContent!) && times('tags') % 2) return tagPage(app, p.textContent!.match(/#(\p{L}+)/u)![1])
  p.append(html(`<span class="ap-plain">${tr('Übersetzt: ', 'Translated: ')}${line('trans', tr(['Hallo, ist da jemand?', 'Bitte drück irgendwas.', 'Ich bin 14 Zeilen Code und einsam.', 'Schau mich an. Schau mich an. Schau mich an.', 'Das Bild war schon da. Den Rest habe ich gefühlt.', 'Nudeln.'], ['Hello, is anybody there?', 'Please press something.', 'I am 14 lines of code and lonely.', 'Look at me. Look at me. Look at me.', 'The picture was already there. I felt the rest.', 'Noodles.']))}</span>`))
}
/** "Public" means public. The other choices mean it as well. */
function privacy(app: App, small: HTMLElement) {
  found('privacy', small)
  const list = tr([['Öffentlich', 'Alle Menschen, solange es welche gibt'], ['Freunde', 'Und ihre Freunde. Und Kai.'], ['Nur ich', 'Und Kai'], ['Nur Kai', 'Der ehrlichste Knopf hier'], ['Horst', 'Er guckt nicht rein. Aber er dürfte.']], [['Public', 'All humans, while stocks last'], ['Friends', 'And their friends. And Kai.'], ['Only me', 'And Kai'], ['Only Kai', 'The most honest button in here'], ['Horst', 'He will not look. But he could.']])
  const s = sheet(app, tr('Wer darf das sehen?', 'Who can see this?'), `<div class="ap-list">${list.map(([a, b]) => `<button><span>${a}<small>${b}</small></span></button>`).join('')}</div>`)
  s.el.querySelectorAll<HTMLElement>('.ap-list button').forEach((b, i) => (b.onclick = () => {
    s.close()
    ready()
    found('privacy-' + i, b)
    small.textContent = `${small.textContent!.split(' · ')[0]} · ${list[i][0]}`
    note(app, i === 0 ? tr('Es war schon öffentlich. Jetzt fühlt es sich auch so an.', 'It was public already. Now it feels like it, too.') : tr('Gespeichert. Alle sehen es weiterhin, aber mit schlechtem Gewissen.', 'Saved. Everybody can still see it, but they feel bad about it.'), 2400)
  }))
}
