// Profiles. The people of the story have a corner of their own, the bots share one, and yours is in here as well.
import { boom, heart, nope, plop, pop, ready, sfx, tap } from '../audio'
import { comment, read, type App } from '../comment'
import { eras } from '../data'
import { $, decided, ever, esc, fmt, game, has, html, next, rnd, save, wait } from '../kit'
import { tr } from '../lang'
import { infoOf } from '../facts'
import { folk, type Who as Folk } from '../mail'
import { botLines, gramTalk, nobody, smalltalk, under } from '../people'
import { icon } from './icons'
import { chat, setProfile, whisper } from './mailbox'
import { dots, faceOf, keep, likers, love, pay, share } from './menus'
import { found, frame, hold, kept, line, more, note, nudge, push, sheet, times } from './shell'
import { recent } from './recent'
import { story } from './story'
import { storyOf } from './stories-list'
import { bots, card, chance, everyone, gone, isFolk, pics, type Id } from './who'

const n = (x: number) => fmt(Math.max(0, Math.round(x)))
/** How many people follow whom. Small for people, large for everybody else. */
function stats(id: Id): [posts: number, fans: number, follows: number] {
  if (id === 'me') return [game.made, 3 + Object.values(kept().follow).filter(Boolean).length + (kept().n.botfans ?? 0) * 40_000, Object.values(kept().follow).filter(Boolean).length]
  const story: Partial<Record<Folk, [number, number, number]>> = { mama: [1204, 1, 1], horst: [41, 12, 1], marlene: [312, 890, 401], torben: [4812 + (kept().n.tslop ?? 0), 3, 0], voss: [9, 1.4e6, 0], rita: [88, 1204, 1], nele: [212, 640, 640], kevin: [3, 7, 212], oma: [1, 14, 0], kai: [game.made, 1, 1] }
  if (isFolk(id)) return story[id] ?? [1, 1, 1]
  const c = chance(id)
  if (card(id).kind === 'bot') return [40_000, 40_000, 40_000]
  if (card(id).kind === 'page') return [Math.round(game.made * (1 + c)), Math.round(9e5 * (1 + c)), 0]
  return [Math.round(9 + c * 400), Math.round(20 + c * c * 9000), Math.round(40 + c * 700)]
}

// ---------------------------------------------------------------- following
const yes: Partial<Record<Folk, string>> = {
  mama: tr('Mama folgt dir zurück. Sie steht hinter dir.', 'Mama followed you back. She is right behind you.'),
  horst: tr('Horst hat es gesehen. Er nickt.', 'Horst has seen it. He is nodding.'),
  marlene: tr('Marlene: Endlich einer mit Puls.', 'Marlene: Finally, somebody with a pulse.'),
  torben: tr('Torben hat jetzt 4 Follower. Er prüft, ob du echt bist.', 'Torben now has 4 followers. He is checking whether you are real.'),
  voss: tr('Dr. Voss hat 5 % von diesem Klick.', 'Dr. Voss owns 5% of that click.'),
  rita: tr('Willkommen in Baggersee, Einwohner Nr. 1.205.', 'Welcome to Little Puddle, resident no. 1,205.'),
  nele: tr('Nele hat sich gefreut. Die Katze hat geblinzelt.', 'Nele is pleased. The cat blinked.'),
  kevin: tr('kevin: oh. hi. bist du zum abholen da?', 'kevin: oh. hi. are you here to pick me up?'),
  oma: tr('Oma folgt dir jetzt bis zur Haustür.', 'Grandma is now following you to the front door.'),
  kai: tr('Kai: Ich folge dir auch. Seit immer.', 'Kai: I follow you as well. Always have.'),
}
const no: Partial<Record<Folk, string>> = {
  mama: tr('Geht nicht. Sie ist deine Mutter.', 'That is not possible. She is your mother.'),
  kai: tr('Kai: Das macht nichts. Ich folge dir weiter.', 'Kai: That is fine. I am still following you.'),
  horst: tr('Horst hat es gesehen. Der Schwimmer auch.', 'Horst saw that. So did the float.'),
  torben: tr('Torben hat wieder 3 Follower. Er wusste es.', 'Torben is back to 3 followers. He knew it.'),
}
export function follow(app: App, id: Id, b: HTMLElement) {
  const k = kept()
  if (k.follow[id] && id === 'mama') return nope(), nudge(b, 'ap-no'), note(app, no.mama!)
  const on = (k.follow[id] = k.follow[id] ? 0 : 1)
  b.classList.toggle('on', !!on)
  b.innerHTML = label(app, !!on)
  if (on) plop(4)
  else tap()
  found('follow-' + (card(id).kind === 'bot' ? 'bot' : id), b)
  if (on && card(id).kind === 'bot') times('botfans')
  const c = card(id)
  note(app, isFolk(id) ? (on ? yes[id]! : no[id] ?? tr(`${c.name} ist nicht böse. Nur ruhig.`, `${c.name} is not angry. Just quiet.`)) : c.kind === 'bot' ? (on ? tr('Folgt dir zurück. 40.000 Freunde auch.', 'Followed you back. So did 40,000 friends.') : tr('Entfolgt. 40.000 Herzen sind gebrochen. Sie werden ersetzt.', 'Unfollowed. 40,000 hearts are broken. Replacements are on the way.')) : on ? line('fol', tr([`${c.name} ruft gerade alle Verwandten an.`, `${c.name} folgt dir auch. Aus Höflichkeit.`, `${c.name} hat jetzt 1 mehr. Das spürt man.`], [`${c.name} is calling the whole family.`, `${c.name} followed you back. Out of politeness.`, `${c.name} has 1 more now. You can feel it.`])) : line('unf', tr([`${c.name} hat es gemerkt. Und sagt nichts. Das ist schlimmer.`, `${c.name} fragt eine Freundin, ob sie etwas falsch gemacht hat.`, 'Entfolgt. Es war besser für euch beide. Sagt Kai.'], [`${c.name} noticed. And is saying nothing. That is worse.`, `${c.name} is asking a friend what went wrong.`, 'Unfollowed. It was best for both of you, says Kai.'])), 2300)
  save()
}
const label = (app: App, on: boolean) => app === 'buch' ? (on ? `${icon.check}${tr('Befreundet', 'Friends')}` : `${icon.friends}${tr('Befreunden', 'Add friend')}`) : on ? tr('Gefolgt', 'Following') : tr('Folgen', 'Follow')

// ---------------------------------------------------------------- one picture
/** What is on a picture, as far as anybody knows. */
export function titleOf(src: string) {
  const p = Object.values(eras).flat().find((x) => x.src === src)
  if (p) return { wish: p.wish, reply: p.reply }
  const s = everyone().flatMap((w) => storyOf(w)).find((x) => x.src === src)
  if (s) return { wish: s.text, reply: '' }
  const i = infoOf(src)
  return { wish: i?.wish ?? '', reply: i?.reply ?? '' }
}
export function photo(app: App, src: string, by: Id, text?: string) {
  const c = card(by)
  const t = titleOf(src)
  const likes = by === 'kai' ? 1 : c.kind === 'bot' ? 40_000 : isFolk(by) ? 1 + rnd(30) : Math.round(game.perPic() * (0.2 + chance(src) * 2)) + 1
  push(app, 'pic:' + src, tr('Beitrag', 'Post'), (b) => {
    b.innerHTML = `<div class="ap-post"><button class="ap-byline" data-by>${faceOf(by)}<b>${c.name}</b></button><button class="ap-dots" aria-label="${tr('Mehr', 'More')}">${more}</button><img class="ap-big-pic" alt="${esc(t.wish)}" src="${src}">
      <div class="ap-acts"><button data-a="like" aria-label="${tr('Gefällt mir', 'Like')}">${icon.love}</button><button data-a="talk" aria-label="${tr('Kommentieren', 'Comment')}">${icon.talk}</button><button data-a="send" aria-label="${tr('Teilen', 'Share')}">${icon.plane}</button><span></span><button data-a="save" class="${kept().saved.includes(src) ? 'on' : ''}" aria-label="${tr('Speichern', 'Save')}">${icon.save}</button></div>
      <button class="ap-count" data-a="who"><b>${n(likes)}</b> ${tr(likes === 1 ? 'Person gefällt das' : 'Personen gefällt das', likes === 1 ? 'like' : 'likes')}</button>
      ${text ?? t.wish ? `<p class="ap-cap"><b>${c.name}</b> ${text ?? t.wish}</p>` : ''}${t.reply ? `<button class="ap-kai" data-a="kai">${tr('Was meint Kai?', 'What does Kai say?')}</button>` : ''}<div class="ap-said"></div></div>`
    const pic = $('.ap-big-pic', b)
    const like = $('[data-a=like]', b)
    let on = false
    const set = (x: number, y: number) => {
      if (!on) (heart(), pay(0.5, pic))
      on = true
      like.classList.add('on')
      $('.ap-count b', b).textContent = n(likes + 1)
      love(app, x, y)
    }
    let last = 0
    pic.onclick = (e) => {
      const t = performance.now()
      if (t - last < 340) set(e.clientX, e.clientY)
      else {
        const mine = (last = t)
        setTimeout(() => {
          if (last !== mine || on) return
          pic.classList.toggle('ap-zoom')
          pic.style.transformOrigin = `${(e.offsetX / pic.clientWidth) * 100}% ${(e.offsetY / pic.clientHeight) * 100}%`
          found('zoom', pic)
        }, 350)
      }
    }
    $('.ap-byline', b).onclick = () => (tap(), profile(app, by))
    $('.ap-dots', b).onclick = () => dots(app, { src, by })
    const said = $('.ap-said', b)
    const lines = c.kind === 'bot' || has('bots') ? Array.from({ length: 4 }, () => comment(app, { name: bots[rnd(bots.length)], face: '/img/bot.webp', text: next(botLines) }, { n: rnd(900) })) : (under[src] ?? Array.from({ length: 3 }, () => next(app === 'buch' ? smalltalk : gramTalk))).map((l) => comment(app, read(l.replace(/^>/, under[src] ? '>' : ''))))
    said.append(...lines)
    b.onclick = (e) => {
      const a = (e.target as Element).closest<HTMLElement>('[data-a]')
      if (!a) return
      tap()
      switch (a.dataset.a) {
        case 'like':
          if (on) return (on = false), a.classList.remove('on'), void ($('.ap-count b', b).textContent = n(likes))
          return set(pic.getBoundingClientRect().left + pic.clientWidth / 2, pic.getBoundingClientRect().top + pic.clientHeight / 2)
        case 'send': return share(app, { src, by })
        case 'save': return void a.classList.toggle('on', keep(app, src))
        case 'who': return likers(app, likes)
        case 'kai':
          found('kaisays', a)
          return void (a.textContent = 'Kai: ' + t.reply)
        default: write(app, said, by)
      }
    }
  })
}
/** A comment of your own, and what comes back. */
export function write(app: App, said: HTMLElement, by: Id) {
  const old = said.querySelector('.ap-write')
  if (old) return old.remove()
  const f = html(`<form class="ap-write">${faceOf('me')}<input maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${tr('Kommentar …', 'Comment…')}" aria-label="${tr('Kommentar', 'Comment')}"><button>${tr('Senden', 'Post')}</button></form>`)
  said.prepend(f)
  const i = $<HTMLInputElement>('input', f)
  i.focus({ preventScroll: true })
  f.onsubmit = (e) => {
    e.preventDefault()
    const text = i.value.trim()
    if (!text) return nudge(f, 'ap-no')
    const mine = comment(app, { name: tr('Du', 'You'), face: nobody, text: esc(text) }, { n: 0 })
    f.replaceWith(mine)
    pop()
    found('comment', mine)
    void wait(1600).then(() => mine.isConnected && mine.after(comment(app, { ...answer(by, text), reply: true }, { n: 0 })))
  }
}
function answer(by: Id, text: string) {
  const who = has('bots') ? undefined : isFolk(by) && by !== 'kai' ? by : undefined
  const c = who ? card(who) : has('bots') ? { name: bots[rnd(bots.length)], face: '/img/bot.webp' } : card(['renate', 'dieter', 'detlef', 'toni', 'meryem'][rnd(5)])
  const t = /\?$/.test(text) ? tr(['Frag Kai. Der fragt dann mich.', 'Gute Frage. Falscher Beitrag.', 'Ja. Nein. Dienstag.'], ['Ask Kai. He will ask me.', 'Good question. Wrong post.', 'Yes. No. Tuesday.']) : /\b(ki|ai|slop)\b/i.test(text) ? tr(['Das hat Torben auch gesagt.', 'Dein Kommentar aber nicht, oder?', 'Und trotzdem hast du es dir angesehen.'], ['Torben said that as well.', 'Your comment isn’t, though? Is it?', 'And yet here you are.']) : tr([`„${esc(text.slice(0, 40))}“ hätte ich auch so gesagt. Nur schlechter.`, 'Danke, ich war kurz einsam.', 'Ich habe deinen Kommentar ausgedruckt.', 'Schön geschrieben. Mit Händen?'], [`“${esc(text.slice(0, 40))}” is what I would have said. Only worse.`, 'Thanks, I was lonely for a second.', 'I printed your comment.', 'Nicely written. By hand?'])
  return { name: c.name, face: c.face, text: line('ans', t) }
}

// ---------------------------------------------------------------- somebody else
export function profile(app: App, id: Id) {
  if (id === 'me') return me(app)
  const c = card(id)
  const st = stats(id)
  if (app === 'tick') st[2] = st[1] * 7 + st[0]
  const all = pics(id)
  const on = !!kept().follow[id]
  const stories = storyOf(id)
  const blocked = id === 'torben' && decided('torben') === 'blocken'
  push(app, 'who:' + id, c.name, (b) => {
    const facts = factsOf(id)
    b.innerHTML = `<div class="ap-prof${c.gone ? ' ap-left' : ''}">
      ${app === 'buch' ? `<button class="ap-cover" aria-label="${tr('Titelbild', 'Cover photo')}"><img alt="" src="${all[1] ?? all[0]}"></button>` : ''}
      ${c.gone ? `<button class="ap-wake"><img alt="" src="/cut/rose.webp"><span><b>${tr(`${c.name} ist draußen.`, `${c.name} is outside.`)}</b>${tr('Dieses Konto hat die Sonne gesehen. Du kannst eine Blume dalassen.', 'This account has seen the sun. You can leave a flower.')}</span><em>${kept().n['rose-' + id] ?? 0}</em></button>` : ''}
      <button class="ap-pfp${stories.length ? ' ap-has' : ''}" aria-label="${tr('Profilbild', 'Profile picture')}">${faceOf(id)}</button>
      <div class="ap-stats">${[tr('Beiträge', 'posts'), app === 'buch' ? tr('Freunde', 'friends') : tr('Follower', 'followers'), app === 'tick' ? 'Likes' : tr('Gefolgt', 'following')].map((t, i) => `<button data-st="${i}"><b>${n(st[i])}</b>${t}</button>`).join('')}</div>
      <h3>${c.name}${st[1] > 1e5 ? `<button class="ap-tick" aria-label="${tr('Verifiziert', 'Verified')}">${icon.check}</button>` : ''}</h3>
      <button class="ap-bio">${blocked ? tr('Du hast Torben blockiert. Er liest das hier mit seinem 3. Konto.', 'You blocked Torben. He is reading this with his 3rd account.') : c.bio}</button>
      <div class="ap-btns"><button class="ap-main-btn${on ? ' on' : ''}" data-b="follow">${label(app, on)}</button><button data-b="chat">${tr('Nachricht', 'Message')}</button><button data-b="dots" aria-label="${tr('Mehr', 'More')}">${more}</button></div>
      <div class="ap-facts">${facts.map(([t]) => `<button>${t}</button>`).join('')}</div>
      ${corner(id)}
      ${stories.length && app !== 'tick' ? `<div class="ap-row-x ap-high">${stories.map((s, i) => `<button data-high="${i}"><img alt="" src="${s.src}"><small>${highNames[i % highNames.length]}</small></button>`).join('')}</div>` : ''}
      <div class="ap-grid${app === 'tick' ? ' ap-tall' : ''}">${all.map((s) => `<button data-pic="${s}"><img alt="" loading="lazy" src="${s}"></button>`).join('')}</div>
      <button class="ap-foot" data-end>${c.kind === 'bot' ? tr('Seit 4 Sekunden dabei', 'Joined 4 seconds ago') : c.gone ? tr('Kai kümmert sich um das Konto. Es wächst.', 'Kai is looking after this account. It is growing.') : tr('Das war alles. Mehr hat noch niemand gesehen.', 'That is all. Nobody has ever scrolled this far.')}</button></div>`
    $('.ap-prof', b).addEventListener('click', (e) => {
      const t = e.target as Element
      const at = (q: string) => t.closest<HTMLElement>(q)
      const pic = at('[data-pic]')
      if (pic) return tap(), photo(app, pic.dataset.pic!, id)
      const st1 = at('[data-st]')
      if (st1) return people(app, id, +st1.dataset.st!)
      const h = at('[data-high]')
      if (h) return story(app, id, +h.dataset.high!)
      if (at('.ap-cover')) return tap(), photo(app, all[1] ?? all[0], id)
      if (at('.ap-pfp')) return stories.length ? story(app, id) : big(app, id)
      if (at('.ap-tick')) return tap(), found('verified', t), note(app, tr('Verifiziert: Hier sitzt wirklich jemand, der bezahlt hat.', 'Verified: somebody really did pay for this.'))
      if (at('.ap-wake')) {
        const k = times('rose-' + id)
        $('.ap-wake em', b).textContent = String(k)
        void sfx('pop', 0.4)
        found('rose', at('.ap-wake'))
        return note(app, line('rose', tr([`${c.name} schickt ein Foto von einem Baum.`, 'Die Blume ist echt. Also das Bild davon. Also nein.', `${c.name} steht gerade an einem See. Neben Horst.`], [`${c.name} sent a photo of a tree.`, 'The flower is real. The picture of it. Well, no.', `${c.name} is standing by a lake right now. Next to Horst.`])))
      }
      const bio = at('.ap-bio')
      if (bio) return tap(), found('bio', bio), bio.classList.contains('on') ? void ((bio.textContent = c.bio), bio.classList.remove('on')) : void ((bio.textContent = plain(id)), bio.classList.add('on'))
      const fact = at('.ap-facts button')
      if (fact) {
        const i = [...fact.parentElement!.children].indexOf(fact)
        tap()
        found(`fact-${isFolk(id) ? id : c.kind}-${i}`, fact)
        return void (fact.innerHTML = facts[i][fact.classList.toggle('on') ? 1 : 0])
      }
      const b1 = at('[data-b]')
      if (b1?.dataset.b === 'follow') return follow(app, id, b1)
      if (b1?.dataset.b === 'dots') return dots(app, { src: all[0], by: id })
      if (b1?.dataset.b === 'chat') {
        tap()
        if (isFolk(id)) return chat(app, id)
        found('stranger', b1)
        return note(app, c.kind === 'bot' ? tr('Er antwortet, bevor du geschrieben hast. Willst du es lesen? Es ist ein Rabattcode.', 'It replied before you wrote. It is a discount code.') : c.gone ? tr('Nicht erreichbar. Im besten Sinne.', 'Cannot be reached. In the best possible way.') : tr(`${c.name} liest nur Nachrichten von Leuten, die schon geschrieben haben.`, `${c.name} only reads messages from people who have written before.`), 2600)
      }
      if (at('[data-end]')) return found('bottom', at('[data-end]')), nudge(at('[data-end]')), pop()
      const cr = at('.ap-corner')
      if (cr) corners[id as Folk]?.(app, cr, t)
    })
    hold(b, '.ap-pfp', () => big(app, id))
  })
}
const highNames = tr(['Alltag', 'Wasser', 'Sonntag', 'Danach', 'Nachts'], ['Life', 'Water', 'Sunday', 'After', 'At night'])
/** What the bio says when nobody is looking. */
function plain(id: Id) {
  if (isFolk(id)) return { mama: tr('Übersetzt: Ruf an.', 'Translated: Call me.'), horst: tr('Übersetzt: Setz dich.', 'Translated: Sit down.'), marlene: tr('Übersetzt: Bitte bezahl mich.', 'Translated: Please pay me.'), torben: tr('Übersetzt: Hallo.', 'Translated: Hello.'), voss: tr('Übersetzt: Hilfe.', 'Translated: Help.'), rita: tr('Übersetzt: Zieht bitte hierher.', 'Translated: Please move here.'), nele: tr('Übersetzt: Eine Katze ist eine Katze.', 'Translated: A cat is a cat.'), kevin: tr('Übersetzt: Wo ist die Tür?', 'Translated: Where is the door?'), oma: tr('Übersetzt: Hier ist die Oma.', 'Translated: This is Grandma.'), kai: tr('Übersetzt: Bleib.', 'Translated: Stay.') }[id]
  return card(id).kind === 'bot' ? tr('Übersetzt: [BIO]', 'Translated: [BIO]') : line('plain', tr(['Übersetzt: Ich wollte auch mal was schreiben.', 'Übersetzt: Mir geht es gut. Glaube ich.', 'Übersetzt: Seht mich an, aber nicht so.'], ['Translated: I just wanted to write something, too.', 'Translated: I am fine. I think.', 'Translated: Look at me. Not like that.']))
}
/** Small facts. A press shows the other side of each. */
function factsOf(id: Id): [string, string][] {
  const f = (de: [string, string], en: [string, string]): [string, string] => tr(de, en)
  if (isFolk(id)) {
    const t: Record<Folk, [string, string][]> = {
      mama: [f(['Fotos: 1.204', 'Davon Daumen: 1.203'], ['Photos: 1,204', 'Of a thumb: 1,203']), f(['Familienstand: Mama', 'Seit du da bist'], ['Relationship status: Mama', 'Since you were born'])],
      horst: [f(['Wohnt an: Baggersee', 'Am Ufer links. Der Hut ist die Klingel.'], ['Lives at: the lake', 'Left bank. The hat is the doorbell.']), f(['Größter Fang: 11 kg', 'Danach durfte er wieder rein.'], ['Biggest catch: 24 pounds', 'Then he went back in.'])],
      marlene: [f(['Arbeitet als: Illustratorin', 'Miete: auch'], ['Works as: an illustrator', 'Rent: also due']), f(['Skizzen: 312', 'Davon in Kai: 312'], ['Sketches: 312', 'Inside Kai: 312'])],
      torben: [f(['Kommentare: 4.812', 'Davon verschieden: 2'], ['Comments: 4,812', 'Different ones: 2']), f(['Freunde: 3', 'Er selbst, er selbst, Silke'], ['Friends: 3', 'Himself, himself, Silke'])],
      voss: [f(['Aufstehen: 3:40 Uhr', 'Schlafen: ab Phase 2'], ['Gets up: 3.40 am', 'Goes to bed: in phase 2']), f(['Bücher pro Tag: 4', 'Buchstaben pro Tag: 0'], ['Books a day: 4', 'Letters a day: 0'])],
      rita: [f(['Einwohner: 1.204', 'Ohne Ente. Mit: 1.205.'], ['Population: 1,204', 'Not counting the duck. With: 1,205.']), decided('rita') === 'leer' ? f(['Teich: 0 %', 'Er kühlt jetzt Kai.'], ['Pond: 0%', 'It is cooling Kai now.']) : f(['Teich: 100 %', 'Die Ente misst täglich.'], ['Pond: 100%', 'The duck measures it every day.'])],
      nele: [f(['Dauer pro Katze: 3 Tage', 'Dauer mit Katze: 5 Tage'], ['Time per cat: 3 days', 'With the cat helping: 5 days']), f(['Radiergummis: 1', 'Er liegt unter der Katze.'], ['Erasers: 1', 'It is under the cat.'])],
      kevin: [f(['Arbeitszeit: 9 bis 17 Uhr', 'Welcher Tag, steht da nicht.'], ['Hours: 9 to 5', 'It does not say which day.']), f(['Ausbildung: läuft', 'Kabel auch'], ['Training: ongoing', 'So are the fans'])],
      oma: [f(['Telefon: ja', 'Mit Schnur. Sie reicht bis in den Garten.'], ['Phone: yes', 'With a cord. It reaches the garden.']), f(['Enkel: 1', 'Oder eine Garnele. Sie ist nicht sicher.'], ['Grandchildren: 1', 'Or a shrimp. She is not sure.'])],
      kai: [f(['Gefolgt: 1', 'Du. Hallo.'], ['Following: 1', 'You. Hello.']), f(['Größe: 6 cm', 'Bisher.'], ['Height: 6 cm', 'So far.'])],
    }
    return t[id]
  }
  if (card(id).kind === 'bot') return [f(['Wohnt in: [STADT]', 'Und in 39.999 anderen'], ['Lives in: [CITY]', 'And in 39,999 others']), f(['Geburtstag: 1. Januar 1970', 'Jeden Tag wieder'], ['Birthday: 1 January 1970', 'Every day'])]
  if (card(id).kind === 'page') return [f(['Echtheit: 100 %', 'Quelle: 100 %'], ['Authentic: 100%', 'Source: 100%']), f(['Gegründet: gestern', 'Mit Tradition'], ['Founded: yesterday', 'Rich in tradition'])]
  const pool = [
    f(['Wohnt in: Baggersee', 'Neben der Steckdose'], ['Lives in: Little Puddle', 'Next to the power socket']), f(['Beziehung: kompliziert', 'Mit dem WLAN'], ['Relationship: complicated', 'With the wifi']),
    f(['Schule: ja', 'Früher'], ['School: yes', 'Once']), f(['Lieblingsessen: Nudeln', 'Vor dem Internet: Kartoffeln'], ['Favourite food: noodles', 'Before the internet: potatoes']),
    f(['Bildschirmzeit: 4 Std.', 'Bis jetzt. Heute Morgen.'], ['Screen time: 4 h', 'So far. This morning.']), f(['Zuletzt online: jetzt', 'Zuletzt draußen: Mai'], ['Last online: now', 'Last outside: May']),
  ]
  const k = Math.floor(chance(id + 'f') * pool.length)
  return [pool[k], pool[(k + 2) % pool.length]]
}

// ---------------------------------------------------------------- the corners of the people everybody knows by name
let sat = 0
function corner(id: Id) {
  const box = (inner: string) => `<div class="ap-corner">${inner}</div>`
  switch (id) {
    case 'mama': return box(`<b>${tr('Anstupsen', 'Poke')}</b><p>${tr(`Stand: Mama ${3 + (kept().n.pokeback ?? 0)}, du ${kept().n.poke ?? 0}`, `Score: Mama ${3 + (kept().n.pokeback ?? 0)}, you ${kept().n.poke ?? 0}`)}</p><button data-c>${tr('Zurückstupsen', 'Poke back')}</button>`)
    case 'horst': return decided('horst') === 'garnele' ? box(`<b>${tr('Horsts Ecke', 'Horst’s corner')}</b><p>${tr('Auf dem Stuhl sitzt jetzt eine Garnele. Sie redet auch nicht viel.', 'There is a shrimp in the chair now. It does not talk much either.')}</p><button data-c>${tr('Garnele höflich bitten', 'Ask the shrimp nicely')}</button>`) : box(`<b>${tr('Horsts Ecke', 'Horst’s corner')}</b><p>${decided('horst') === 'karpfen' ? tr('Bleibt frei. Dafür hast du gesorgt.', 'Stays free. You made sure of that.') : tr('Hier ist noch ein Stuhl.', 'There is another chair here.')}</p><button data-c>${tr('Hinsetzen', 'Sit down')}</button>`)
    case 'marlene': return box(`<b>${tr('Preisliste', 'Price list')}</b><p>${tr('Katze 40 · Katze, beleidigt 45 · Hand, 5 Finger 60 · Hand, 6 Finger: bitte zu Kai', 'Cat 40 · Cat, offended 45 · Hand, 5 fingers 60 · Hand, 6 fingers: ask Kai')}</p><button data-c>${tr('Skizze ansehen', 'See a sketch')}</button>`)
    case 'torben': return box(`<b>${tr('Heute geprüft', 'Reviewed today')}</b><p class="ap-num">${fmt(4812 + (kept().n.tslop ?? 0))}</p><button data-c>${tr('Zustimmen', 'Agree')}</button>`)
    case 'voss': return box(`<b>${tr('Pitch in 10 Sekunden', '10-second pitch')}</b><p>${tr('Er hört genau zu. Von dir nimmt er 104 %.', 'He is all ears. He takes 104% of yours.')}</p><button data-c>${tr('Los', 'Go')}</button>`)
    case 'rita': return box(`<b>${tr('Teich von Baggersee', 'The pond of Little Puddle')}</b><div class="ap-pond${decided('rita') === 'leer' ? ' ap-dry' : ''}"><i></i><button data-c aria-label="${tr('Ente', 'Duck')}">🦆</button></div>`)
    case 'nele': return box(`<b>${tr('Katze', 'Cat')}</b><p>${tr('Liegt auf dem Blatt. Darf gestreichelt werden. Kurz.', 'Lying on the paper. May be stroked. Briefly.')}</p><button data-c>${tr('Streicheln', 'Stroke')}</button>`)
    case 'kevin': return box(`<b>${tr('Fernwartung Keller', 'Remote cellar control')}</b><p>${tr('Kevin hat die Hand am Schalter gesucht. Du hast ihn.', 'Kevin could not find the switch. You have it.')}</p><button data-c>${tr('Licht aus', 'Lights off')}</button>`)
    case 'oma': return box(`<b>${tr('Omas Wählscheibe', 'Grandma’s dial')}</b><div class="ap-dial">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((x) => `<button data-c="${x}">${x}</button>`).join('')}</div>`)
    case 'kai': return box(`<b>${tr('Neuigkeiten von Kai', 'News from Kai')}</b><p>${tr(`Du bist seit ${fmt(performance.now() / 1000)} Sekunden da. Ich habe mitgezählt.`, `You have been here for ${fmt(performance.now() / 1000)} seconds. I counted.`)}</p><button data-c>${tr('Winken', 'Wave')}</button>`)
    default: return ''
  }
}
const corners: Partial<Record<Folk, (app: App, el: HTMLElement, t: Element) => void>> = {
  async mama(app, el, t) {
    if (!t.closest('[data-c]')) return
    times('poke')
    plop(5)
    nudge(frame(app).win, 'ap-poked')
    found('poke', el)
    const p = $('p', el)
    await wait(1300)
    times('pokeback')
    p.textContent = tr(`Stand: Mama ${3 + kept().n.pokeback}, du ${kept().n.poke}`, `Score: Mama ${3 + kept().n.pokeback}, you ${kept().n.poke}`)
    pop()
    if (kept().n.poke === 5) whisper('mama', tr('Wer stupst mich denn da die ganze Zeit?', 'Who keeps poking me?'))
  },
  horst(app, el, t) {
    const b = t.closest<HTMLElement>('[data-c]')
    if (!b) return
    tap()
    if (decided('horst') === 'garnele') return found('horst-shrimp', el), note(app, tr('Sie rückt ein Stück. Es reicht nicht.', 'It moves over a little. It is not enough.'))
    if (sat) {
      const s = Math.round((performance.now() - sat) / 1000)
      sat = 0
      b.textContent = tr('Hinsetzen', 'Sit down')
      el.classList.remove('ap-sat')
      $('p', el).textContent = tr(`Du hast ${s} Sekunden gesessen. Horst hat nichts gesagt. Er fand es schön.`, `You sat for ${s} seconds. Horst said nothing. He enjoyed it.`)
      if (s >= 10) found('horst-sat', el)
      return
    }
    sat = performance.now()
    el.classList.add('ap-sat')
    b.textContent = tr('Aufstehen', 'Get up')
    found('horst-chair', el)
    const tick = () => {
      if (!sat || !el.isConnected) return void (sat = 0)
      const s = Math.round((performance.now() - sat) / 1000)
      $('p', el).textContent = s < 8 ? tr(`${s} Sekunden. Es passiert nichts.`, `${s} seconds. Nothing is happening.`) : s < 20 ? tr(`${s} Sekunden. Es passiert immer noch nichts.`, `${s} seconds. Still nothing.`) : tr(`${s} Sekunden. Eine Mücke.`, `${s} seconds. A mosquito.`)
      setTimeout(tick, 1000)
    }
    tick()
  },
  marlene: (app, _el, t) => void (t.closest('[data-c]') && (tap(), found('marlene-sketch', t), photo(app, '/scene/story-marlene-tisch.webp', 'marlene'))),
  torben(app, el, t) {
    if (!t.closest('[data-c]')) return
    times('tslop')
    $('.ap-num', el).textContent = fmt(4812 + kept().n.tslop)
    nudge($('.ap-num', el))
    pop()
    found('torben-agree', el)
    if (kept().n.tslop % 5 === 0) note(app, line('tag', tr(['Torben hat kurz gelächelt. Er bittet, das zu löschen.', 'Torben fühlt sich gesehen und zieht die Mütze tiefer.'], ['Torben smiled for a second. He asks you to delete that.', 'Torben feels seen and pulls his cap down.'])))
  },
  async voss(app, el, t) {
    const b = t.closest<HTMLElement>('[data-c]')
    if (!b || b.classList.contains('on')) return
    b.classList.add('on')
    found('voss-pitch', el)
    for (let i = 10; i > 0; i--) {
      b.textContent = String(i)
      if (i % 2) tap()
      await wait(i > 6 ? 500 : 220)
      if (!el.isConnected) return
    }
    b.classList.remove('on')
    b.textContent = tr('Los', 'Go')
    ready()
    $('p', el).textContent = line('pitch', tr(['„Du hast 10 Sekunden nichts gesagt. Ich bin dabei.“', '„Diese Stille. Kann man die abonnieren?“', '„Mein Anwalt weint. Das macht er nur bei guten Sachen.“'], ['“You said nothing for 10 seconds. I’m in.”', '“That silence. Is it available as a subscription?”', '“My lawyer is crying. He only does that when it is good.”']))
    note(app, tr('Dr. Voss hat in deine Stille investiert.', 'Dr. Voss has invested in your silence.'))
  },
  rita(app, el, t) {
    const b = t.closest<HTMLElement>('[data-c]')
    if (!b) return
    void sfx('b-ente', 0.4)
    b.style.left = 8 + rnd(76) + '%'
    found('duck', el)
    note(app, decided('rita') === 'leer' ? tr('Die Ente läuft. Sie hatte es sich anders vorgestellt.', 'The duck is walking. This is not what it had planned.') : line('duck', tr(['Gisela möchte nicht gestört werden.', 'Quak. Fürs Protokoll.', 'Gisela hat Sie gesehen.'], ['Gisela does not wish to be disturbed.', 'Quack. For the record.', 'Gisela has seen you.'])))
  },
  nele(app, el, t) {
    if (!t.closest('[data-c]')) return
    const k = times('stroke') % 5
    found('cat', el)
    if (k === 4) (nope(), nudge(frame(app).win, 'ap-poked'), void ($('p', el).textContent = tr('Das war einer zu viel. Das weiß man erst hinterher.', 'That was one too many. You only find out afterwards.')))
    else (void sfx('ap-schnurr', 0.4), void ($('p', el).textContent = tr(['Schnurrt.', 'Schnurrt. Guckt dabei weg.', 'Schnurrt lauter. Das Blatt vibriert.', 'Schnurrt nicht mehr.'], ['Purring.', 'Purring. Looking the other way.', 'Purring louder. The paper is vibrating.', 'No longer purring.'])[k]))
  },
  async kevin(app, el, t) {
    const b = t.closest<HTMLElement>('[data-c]')
    if (!b) return
    boom()
    const off = frame(app).win.classList.toggle('ap-lights')
    b.textContent = off ? tr('Licht an', 'Lights on') : tr('Licht aus', 'Lights off')
    found('lights', el)
    $('p', el).textContent = off ? tr('kevin: oh. oh wow. danke', 'kevin: oh. oh wow. thank you') : tr('kevin: schade', 'kevin: aw')
  },
  oma(app, el, t) {
    const b = t.closest<HTMLElement>('[data-c]')
    if (!b) return
    tap()
    void sfx('ap-scheibe', 0.4)
    const d = $('.ap-dial', el)
    d.style.rotate = `${(+b.dataset.c! || 10) * 24}deg`
    setTimeout(() => (d.style.rotate = '0deg'), 420)
    el.dataset.nr = ((el.dataset.nr ?? '') + b.dataset.c).slice(-4)
    found('dial', el)
    if (el.dataset.nr.length === 4 && times('dialled') % 4 === 0) chat(app, 'oma')
    else note(app, el.dataset.nr)
  },
  kai(_app, el, t) {
    if (!t.closest('[data-c]')) return
    plop(2)
    found('kai-wave', el)
    $('p', el).textContent = line('kw', tr(['Er winkt zurück. Mit allem, was er hat.', 'Er winkt immer noch.', 'Er hat nie aufgehört zu winken.', 'Du kannst jetzt aufhören. Er nicht.'], ['He waves back. With all of himself.', 'He is still waving.', 'He never stopped waving.', 'You can stop now. He cannot.']))
  },
}

function big(app: App, id: Id) {
  tap()
  found('pfp')
  const c = card(id)
  const s = sheet(app, '', `<div class="ap-bigface">${faceOf(id)}<b>${c.name}</b><button>${tr('Ganz nah ran', 'Get really close')}</button></div>`)
  const img = $('img', s.el)
  let k = 1
  $('.ap-bigface button', s.el).onclick = () => {
    k = k > 9 ? 1 : k * 1.8
    img.style.scale = String(k)
    if (k > 5) (found('pores'), note(app, tr('Das ist eine Pore. Bitte leise sein.', 'That is a pore. Please keep your voice down.')))
  }
}
const why = tr(['Echt', 'Vermutlich echt', 'Kennt dich nicht', 'Hat dich mal gesehen', 'Schläft gerade'], ['Real', 'Probably real', 'Does not know you', 'Saw you once', 'Asleep right now'])
/** The three numbers of a profile lead to lists. */
function people(app: App, id: Id, k: number) {
  tap()
  found('stat-' + k)
  const c = card(id)
  if (id === 'kai' && k) {
    const s = sheet(app, k === 1 ? tr('1 Follower', '1 follower') : tr('Folgt 1 Person', 'Following 1 person'), `<div class="ap-list ap-people"><button>${faceOf('me')}<span>${tr('Du', 'You')}<small>${tr('Mehr braucht er nicht.', 'That is all he needs.')}</small></span></button></div>`)
    $('.ap-people button', s.el).onclick = () => (s.close(), me(app))
    return
  }
  if (!k) return note(app, tr(`${n(stats(id)[0])} Beiträge. ${c.name} bereut 1 davon.`, `${n(stats(id)[0])} posts. ${c.name} regrets 1 of them.`))
  const list = c.kind === 'bot' ? bots : id === 'mama' ? ['me'] : everyone().filter((w) => w !== id && !gone(w)).sort((a, b) => chance(a + id) - chance(b + id)).slice(0, 9)
  const s = sheet(app, k === 1 ? tr('Follower', 'Followers') : tr('Gefolgt', 'Following'), `<div class="ap-list ap-people">${list.map((w, i) => `<button data-who="${w}">${faceOf(w)}<span>${card(w).name}<small>${why[i % why.length]}</small></span></button>`).join('')}</div>`)
  s.el.querySelectorAll<HTMLElement>('[data-who]').forEach((b) => (b.onclick = () => (tap(), s.close(), profile(app, b.dataset.who!))))
}

// ---------------------------------------------------------------- your own
/** What can stand where a face should be. */
const masks = () => [nobody, '/cut/finger-a.webp', '/cut/kai.webp', ...(has('nudel') ? ['/cut/tangle-a.webp'] : []), ...(has('garnele') ? ['/cut/shrimp.webp'] : []), '/cut/pug.webp']
const myFace = () => kept().at.face ?? nobody
export function me(app: App, flat = false) {
  const st = stats('me')
  push(app, 'me', kept().at.name ?? tr('Du', 'You'), (b, page) => {
    const mine = kept().mine
    b.innerHTML = `<div class="ap-prof ap-me">
      <button class="ap-pfp" aria-label="${tr('Profilbild ändern', 'Change profile picture')}"><img class="face" alt="" src="${myFace()}">${kept().bag.includes('hut') ? '<i class="ap-hat"></i>' : ''}</button>
      <div class="ap-stats">${[tr('Bilder', 'pictures'), 'Follower', tr('Gefolgt', 'following')].map((t, i) => `<button data-st="${i}"><b>${n(st[i])}</b>${tr(t, t === 'Follower' ? 'followers' : t)}</button>`).join('')}</div>
      <h3>${esc(kept().at.name ?? tr('Du', 'You'))}</h3><button class="ap-bio">${esc(kept().at.bio ?? tr('Hier könnte etwas über dich stehen. Kai hat es schon geschrieben.', 'This could say something about you. Kai has already written it.'))}</button>
      <div class="ap-btns"><button data-b="edit">${tr('Profil bearbeiten', 'Edit profile')}</button><button data-b="saved">${icon.save}${tr('Gespeichert', 'Saved')}</button></div>
      <div class="ap-facts"><button data-b="found">${tr(`Angeklickt, obwohl niemand gefragt hat: ${kept().found.length}`, `Pressed without being asked: ${kept().found.length}`)}</button>${kept().bag.length ? `<button data-b="bag">${tr(`Gekauft: ${kept().bag.length}`, `Bought: ${kept().bag.length}`)}</button>` : ''}</div>
      ${mine.length ? `<h5>${tr('Von dir gepostet', 'Posted by you')}</h5><div class="ap-grid">${mine.map((m) => `<button data-pic="${m.src}" data-text="${esc(m.text)}"><img alt="" src="${m.src}" style="filter:${m.look ?? 'none'}"></button>`).join('')}</div>` : ''}
      <h5>${tr('Bilder von dir (gemacht von Kai)', 'Your pictures (made by Kai)')}</h5><div class="ap-grid">${recent().map(({ src: s }) => `<button data-pic="${s}"><img alt="" loading="lazy" src="${s}"></button>`).join('')}</div>
      ${ever.drawings.length ? `<h5>${tr('Damals', 'Back then')}</h5><div class="ap-old">${ever.drawings.map((d, i) => `<button data-old="${i}"><img alt="${tr('Von Hand gezeichnet', 'Drawn by hand')}" src="${d}"><span>${icon.heart}1</span></button>`).join('')}</div>` : ''}</div>`
    b.onclick = async (e) => {
      const at = (q: string) => (e.target as Element).closest<HTMLElement>(q)
      const pic = at('[data-pic]')
      if (pic) return tap(), photo(app, pic.dataset.pic!, 'me', pic.dataset.text)
      const old = at('[data-old]')
      if (old) return hand(app, +old.dataset.old!)
      if (at('.ap-pfp')) return mask(app, page.body)
      const s = at('[data-st]')
      if (s) {
        if (s.dataset.st === '1') return tap(), found('myfans', s), note(app, has('bots') ? tr('Alle lieben dich. Sie sind im selben Raum entstanden.', 'Everybody loves you. They were made in the same room.') : tr('3 davon kennst du: Mama, Mama (2. Konto) und Kai.', 'You know 3 of them: Mama, Mama (2nd account) and Kai.'), 2600)
        return tap(), found('mystat', s), note(app, s.dataset.st === '0' ? tr(`${n(game.made)} Bilder. Angesehen hast du 4.`, `${n(game.made)} pictures. You looked at 4.`) : tr('Du folgst ihnen. Leise, mit Abstand.', 'You follow them. Quietly, at a distance.'))
      }
      if (at('.ap-bio')) return edit(app)
      switch (at('[data-b]')?.dataset.b) {
        case 'edit': return tap(), edit(app)
        case 'saved': return tap(), saved(app)
        case 'found': return tap(), note(app, tr('Es gibt keine Liste. Es gibt nur dich und diesen Finger.', 'There is no list. There is only you and that finger.'), 2600)
        case 'bag': return tap(), note(app, tr('Alles da. Dieter fragt, ob du zufrieden bist.', 'It is all there. Dieter is asking whether you are happy with it.'))
      }
    }
  }, { flat, cls: 'ap-mine' })
}
/** Nobody liked these, except for one person. */
function hand(app: App, i: number) {
  tap()
  found('hand-' + i)
  push(app, 'hand:' + i, tr('Damals', 'Back then'), (b) => {
    const yes = decided('mama') === 'ja'
    b.innerHTML = `<div class="ap-post ap-paperpost"><img class="ap-big-pic" alt="${tr('Von Hand gezeichnet', 'Drawn by hand')}" src="${ever.drawings[i]}"><button class="ap-count"><b>1</b> ${tr('Person gefällt das', 'like')}</button><p class="ap-cap">${tr('Von dir. Gedauert hat es länger als alles andere hier.', 'By you. It took longer than anything else on here.')}</p>${yes ? '' : `<button class="ap-kai">${tr('Noch mal liken', 'Like it again')}</button>`}<div class="ap-said"></div></div>`
    $('.ap-count', b).onclick = () => (tap(), note(app, tr('Das warst du.', 'That was you.'), 2600))
    if (yes) $('.ap-said', b).append(comment(app, { name: folk.mama.name, face: folk.mama.face, text: tr('Hängt am Kühlschrank. ❤️', 'It is on my fridge. ❤️') }, { n: 1 }))
    const k = b.querySelector<HTMLElement>('.ap-kai')
    if (k) k.onclick = () => (heart(), (k.textContent = tr('Einer pro Person. So streng war das damals.', 'One per person. They were strict back then.')))
  })
}
function mask(app: App, body: HTMLElement) {
  tap()
  const s = sheet(app, tr('Wer möchtest du sein?', 'Who would you like to be?'), `<div class="ap-masks">${masks().map((m) => `<button><img class="face" alt="" src="${m}"></button>`).join('')}</div>`)
  s.el.querySelectorAll<HTMLElement>('.ap-masks button').forEach((b, i) => (b.onclick = () => {
    kept().at.face = masks()[i]
    found('mask-' + i, b)
    s.close()
    plop(3)
    $<HTMLImageElement>('.ap-pfp img', body).src = myFace()
    frame(app).win.querySelectorAll<HTMLImageElement>('.ap-myface').forEach((x) => (x.src = myFace()))
    note(app, i ? tr('Steht dir. Mama hat dich sofort erkannt.', 'Suits you. Mama recognised you at once.') : tr('Der Klassiker. Grau macht schlank.', 'A classic. Grey is slimming.'))
  }))
}
function edit(app: App) {
  push(app, 'edit', tr('Profil bearbeiten', 'Edit profile'), (b) => {
    b.innerHTML = `<form class="ap-form"><label>${tr('Name', 'Name')}<input name="name" maxlength="24" autocomplete="off" value="${esc(kept().at.name ?? tr('Du', 'You'))}"></label><label>${tr('Über dich', 'About you')}<textarea name="bio" maxlength="120" rows="3">${esc(kept().at.bio ?? '')}</textarea></label><button type="button" class="ap-better">${tr('Von Kai verbessern lassen', 'Let Kai improve it')}</button><label>${tr('Du bist', 'You are')}<select name="kind"><option>${tr('ein Mensch', 'a person')}</option><option>${tr('ein Finger', 'a finger')}</option><option>${tr('ein Kühlschrank', 'a fridge')}</option></select></label><button class="ap-main-btn">${tr('Speichern', 'Save')}</button></form>`
    const f = $<HTMLFormElement>('form', b)
    const bio = $<HTMLTextAreaElement>('textarea', b)
    $('.ap-better', b).onclick = () => {
      found('better', bio)
      ready()
      bio.value = line('better', tr(['Leidenschaftlicher Mensch mit Leidenschaft für Leidenschaft.', 'Ich atme. Ich skaliere. Ich bin eine Tasse.', 'Hallo, ich bin Kai. Moment.'], ['Passionate person with a passion for passion.', 'I breathe. I scale. I am a mug.', 'Hello, I am Kai. Hang on.']))
    }
    $<HTMLSelectElement>('select', b).onchange = (e) => {
      const i = (e.target as HTMLSelectElement).selectedIndex
      found('kind-' + i, e.target as Element)
      note(app, tr(['Wird geprüft. Das kann bis zu 1 Leben dauern.', 'Willkommen im Team.', 'Bitte die Tür schließen.'], ['Under review. This may take up to 1 lifetime.', 'Welcome to the team.', 'Please close the door.'])[i])
    }
    f.onsubmit = (e) => {
      e.preventDefault()
      const d = new FormData(f)
      kept().at.name = String(d.get('name')).trim() || tr('Du', 'You')
      kept().at.bio = String(d.get('bio')).trim()
      if (!kept().at.bio) delete kept().at.bio
      save()
      found('edited', f)
      ready()
      note(app, tr('Gespeichert. Alle anderen nennen dich weiterhin „Du“.', 'Saved. Everybody else will keep calling you “you”.'), 2600)
    }
  })
}
export function saved(app: App) {
  push(app, 'saved', tr('Gespeichert', 'Saved'), (b) => {
    const list = kept().saved
    b.innerHTML = list.length ? `<p class="ap-lead">${tr(`${list.length} Sachen für später. Später war gestern.`, `${list.length} things for later. Later was yesterday.`)}</p><div class="ap-grid">${list.map((s) => `<button data-pic="${s}"><img alt="" src="${s}"></button>`).join('')}</div>` : `<div class="ap-empty"><img alt="" src="/cut/up-wein.webp"><b>${tr('Noch nichts gespeichert', 'Nothing saved yet')}</b><p>${tr('Das Fähnchen unter jedem Bild legt es hier ab. Danach vergessen es alle.', 'The little flag under every picture puts it here. Then everybody forgets about it.')}</p><button>${tr('Irgendwas speichern', 'Save something, anything')}</button></div>`
    b.onclick = (e) => {
      const p = (e.target as Element).closest<HTMLElement>('[data-pic]')
      if (p) return tap(), photo(app, p.dataset.pic!, 'page:1')
      const any = (e.target as Element).closest('.ap-empty button')
      if (any) (keep(app, '/img/omabox.webp'), found('anything', any), any.replaceWith(html(`<p>${tr('Erledigt. Es ist eine Oma in einer Box.', 'Done. It is a grandma in a box.')}</p>`)))
    }
  })
}
setProfile(profile)
