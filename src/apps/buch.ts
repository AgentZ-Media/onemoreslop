// What only the blue one has: friends, groups, the marketplace, birthdays, games and chain letters.
import { boom, heart, nope, plop, pop, ready, sfx, tap } from '../audio'
import { comment } from '../comment'
import { $, any, bump, decided, ever, fmt, game, gift, has, html, next, rnd, save, wait } from '../kit'
import { tr } from '../lang'
import { nobody } from '../people'
import { icon } from './icons'
import { inboxPage, whisper } from './mailbox'
import { faceOf, share } from './menus'
import { me, photo, profile, saved, write } from './profile'
import { recent } from './recent'
import { ask, cover, found, frame, kept, line, note, nudge, push, times } from './shell'
import { settings } from './settings'
import { ringsInto } from './story'
import { card, everyone, gone, says, type Id } from './who'

const app = 'buch'
const at = (e: Event, q: string) => (e.target as Element).closest<HTMLElement>(q)

// ---------------------------------------------------------------- friends
type Wish = { id: string; name: string; face: string; sub: string; yes: string; no: string }
const wishes = (): Wish[] => {
  const all: (Wish | false)[] = [
    { id: 'mama2', name: tr('Mama (2. Konto)', 'Mama (2nd account)'), face: '/scene/who-mama.webp', sub: tr('1 gemeinsame Freundin: Mama', '1 mutual friend: Mama'), yes: tr('Sie hat das Passwort vom 1. vergessen. Und jetzt auch das vom 2.', 'She forgot the password for the 1st one. And now for the 2nd.'), no: tr('Sie fragt, ob du schon geschlafen hast.', 'She is asking whether you slept.') },
    { id: 'gas', name: tr('Der Mann vom Gas', 'The man from the gas board'), face: '/crowd/a11.webp', sub: tr('Kennt deinen Zählerstand', 'Knows your meter reading'), yes: tr('Er hat ein Foto von deiner Heizung geliked.', 'He liked a photo of your boiler.'), no: tr('Er kommt trotzdem, zwischen 8 und 17 Uhr.', 'He is coming anyway, between 8 and 5.') },
    { id: 'zukunft', name: tr('Du, in 20 Jahren', 'You, in 20 years'), face: '/crowd/b6.webp', sub: tr('0 gemeinsame Freunde. Frag nicht.', '0 mutual friends. Do not ask.'), yes: tr('Er schreibt: „Hör auf zu klicken.“ Dann: „Ach, egal.“', 'They write: “Stop clicking.” Then: “Oh, never mind.”'), no: tr('Er hat gewusst, dass du das sagst.', 'They knew you would say that.') },
    has('garnele') && { id: 'garnele', name: tr('Garnele', 'Shrimp'), face: '/cut/shrimp.webp', sub: tr('412 gemeinsame Bilder', '412 mutual pictures'), yes: '🦐', no: tr('Sie hat dich trotzdem hinzugefügt. Sie sind viele.', 'It added you anyway. There are many of them.') },
    has('finger3') && { id: 'mittel', name: tr('Mittelfinger', 'Middle finger'), face: '/cut/finger-a.webp', sub: tr('Meint es nicht so', 'Does not mean it like that'), yes: tr('Er grüßt. Auf seine Art.', 'He says hello. In his own way.'), no: tr('Er grüßt trotzdem.', 'He says hello anyway.') },
    { id: 'zahn', name: tr('Deine Zahnärztin', 'Your dentist'), face: '/faces/3.webp', sub: tr('Wartet seit 2022', 'Waiting since 2022'), yes: tr('Sie hat dir 1 Termin geschickt. Und 1 Blick.', 'She sent you 1 appointment. And 1 look.'), no: tr('Der Zahn hat es mitbekommen.', 'The tooth heard that.') },
  ]
  return all.filter((x) => !!x).filter((w) => !kept().set['req-' + w.id])
}
export const asking = () => wishes().length
export function friends(flat = true) {
  push(app, 'friends', tr('Freunde', 'Friends'), (b) => {
    const list = wishes()
    const born = everyone().filter((w) => !gone(w) && !['kai', 'user'].includes(w))
    const today = has('bots') ? ['Dr. Dr. Dr. Klaus', 'Mia 8841', 'Alex 100% echt'] : [born[7], born[15]].filter(Boolean)
    b.innerHTML = `<h5>${tr('Freundschaftsanfragen', 'Friend requests')} <u>${list.length || ''}</u></h5><div class="ap-reqs">${list.map((w) => `<div data-req="${w.id}"><img class="face" alt="" src="${w.face}"><span><b>${w.name}</b><small>${w.sub}</small></span><div><button class="ap-main-btn" data-y>${tr('Bestätigen', 'Confirm')}</button><button data-n>${tr('Löschen', 'Delete')}</button></div></div>`).join('') || `<p class="ap-lead">${tr('Niemand fragt gerade. Auch schön.', 'Nobody is asking right now. That is nice, too.')}</p>`}</div>
      <h5>${tr('Heute Geburtstag', 'Birthdays today')}</h5><div class="ap-list ap-people">${today.map((w) => `<div class="ap-dev">${faceOf(w)}<span>${card(w).name}<small>${card(w).kind === 'bot' ? tr('Wird 0. Wie gestern.', 'Turns 0. Like yesterday.') : tr('Wird älter. Von allein.', 'Getting older. All by themselves.')}</small></span><button data-gratulate="${w}">${icon.cake}</button></div>`).join('')}</div>
      <h5>${tr('Alle Freunde', 'All friends')} <u>${born.length}</u></h5><div class="ap-list ap-people">${everyone().filter((w) => w !== 'kai').slice(0, 24).map((w) => `<button data-who="${w}" class="${gone(w) ? 'ap-out-there' : ''}">${faceOf(w)}<span>${card(w).name}<small>${gone(w) ? tr('Draußen', 'Outside') : tr('Online', 'Online')}</small></span></button>`).join('')}</div>`
    b.onclick = async (e) => {
      const w = at(e, '[data-who]')
      if (w) return tap(), profile(app, w.dataset.who!)
      const g = at(e, '[data-gratulate]')
      if (g) return void congratulate(g.dataset.gratulate!, g)
      const r = at(e, '[data-req]')
      const b1 = at(e, '[data-y], [data-n]')
      if (!r) return
      const x = list.find((q) => q.id === r.dataset.req)!
      if (!b1) return tap(), nudge(r), note(app, x.sub)
      const yes = 'y' in b1.dataset
      kept().set['req-' + x.id] = yes ? 1 : 2
      found(`req-${x.id}`, b1)
      if (yes) plop(4)
      else nope()
      r.lastElementChild!.replaceWith(html(`<p>${yes ? x.yes : x.no}</p>`))
      save()
    }
  }, { flat })
}
async function congratulate(id: Id, b: HTMLElement) {
  if (b.classList.contains('on')) return
  const k = await ask(app, tr('Was möchtest du schreiben?', 'What would you like to write?'), '', [tr('Alles Gute!', 'Happy birthday!'), tr('Alles Gute (von Kai)', 'Happy birthday (by Kai)'), tr('Glüxxqwunscj', 'Hxppy Brrthdaj')])
  if (k < 0) return
  b.classList.add('on')
  found('birthday-' + k, b)
  heart()
  const small = b.parentElement!.querySelector('small')!
  small.textContent = tr('Schreibt …', 'Typing…')
  await wait(1500)
  small.textContent = [tr('„Danke! Du bist die Einzige. Oder der. Danke!“', '“Thank you! You are the only one. Honestly.”'), tr('„Danke, Kai. Schön, dass du dran denkst.“', '“Thank you, Kai. So sweet that you remembered.”'), tr('„Das kommt von Herzen. Das sehe ich.“', '“That came from the heart. I can tell.”')][k]
  pop()
  void id
}

// ---------------------------------------------------------------- groups
type Post = { by: Id; text: string; pic?: string; says?: string[] }
type Group = { id: string; name: string; pic: string; size: () => number; rule: string; join: string; leave: string; posts: () => Post[] }
const groups = (): Group[] => [
  {
    id: 'karpfen', name: tr('Karpfen-Freunde Baggersee', 'Carp Friends of Little Puddle'), pic: '/scene/story-horst-stuhl.webp', size: () => (decided('horst') === 'garnele' ? 3 : 41),
    rule: tr('Regel 1: Leise. Regel 2: siehe Regel 1.', 'Rule 1: quiet. Rule 2: see rule 1.'), join: tr('Alle 41 haben genickt.', 'All 41 of them nodded.'), leave: tr('Du bist gegangen. Man hört noch das Wasser.', 'You left. You can still hear the water.'),
    posts: () => decided('horst') === 'garnele' ? [
      { by: 'horst', text: tr('Die Gruppe heißt jetzt „Garnelen-Freunde“. Ich war das nicht.', 'This group is now called “Shrimp Friends”. That was not me.'), pic: '/pic/4-0.webp', says: tr(['inge|Können wir das zurückändern?', '>horst|Ich finde den Knopf nicht.'], ['inge|Can we change it back?', '>horst|I cannot find the button.']) },
      { by: 'horst', text: tr('Ich nehme meinen Stuhl dann mit.', 'I will take my chair with me then.'), pic: '/scene/story-horst-stuhl.webp' },
    ] : [
      { by: 'horst', text: tr('Heute 6 Stunden. 0 Fische. Guter Tag.', '6 hours today. 0 fish. Good day.'), pic: '/scene/story-horst-see.webp', says: tr(['alois|Neid.', 'jochen|Und das Wasser?', '>horst|War da.'], ['alois|Jealous.', 'jochen|How was the water?', '>horst|Present.']) },
      { by: 'horst', text: decided('horst') === 'karpfen' ? tr('Danke, dass das hier Karpfen bleibt. Mehr schreib ich nicht, sonst wird es kitschig.', 'Thank you for keeping this about carp. I will stop here before it gets soppy.') : tr('Wer hat den zweiten Stuhl gesehen? Ach, da.', 'Has anybody seen the second chair? Oh, there.'), pic: '/scene/story-horst-karpfen.webp', says: tr(['baerbel|Ihr habt dieselben Augen.'], ['baerbel|You two have the same eyes.']) },
      { by: 'uwe', text: tr('Darf man hier auch über Hechte reden?', 'Is it ok to talk about pike in here?'), says: tr(['horst|Nein.', '>uwe|Ok.'], ['horst|No.', '>uwe|Ok.']) },
    ],
  },
  {
    id: 'nett', name: tr('Nett hier in Baggersee', 'Nice Here in Little Puddle'), pic: '/scene/story-rita-teich.webp', size: () => 1204,
    rule: tr('Bitte nur Nettes. Beschwerden dienstags.', 'Nice things only. Complaints on Tuesdays.'), join: tr('Willkommen! Sie sind jetzt für den Laubdienst eingeteilt.', 'Welcome! You are now on the leaf-raking rota.'), leave: tr('Der Laubdienst gilt trotzdem.', 'The leaf-raking still applies.'),
    posts: () => [
      { by: 'rita', text: decided('rita') === 'leer' ? tr('Zum Teich: Er ist jetzt im Keller eines Daumens. Wir sind im Gespräch.', 'About the pond: it is now in a thumb’s cellar. Talks are ongoing.') : tr('Der Teich ist da. Bitte nicht mehr anrufen.', 'The pond is there. Please stop calling.'), pic: '/scene/story-rita-teich.webp', says: tr(['christel|Die Ente guckt mich an.', '>rita|Sie ist im Dienst.'], ['christel|The duck is looking at me.', '>rita|She is on duty.']) },
      { by: 'dieter', text: tr('Hat jemand meine Waschmaschine gesehen? Sie war gerade noch laut.', 'Has anybody seen my washing machine? It was loud a minute ago.'), says: tr(['ralf|Die ging heute raus. In 3 Paketen.'], ['ralf|That went out today. In 3 parcels.']) },
      { by: 'rita', text: decided('strom') === 'weiter' ? tr('Zu Weihnachten war es bei uns sehr dunkel und sehr gemütlich. Vor allem dunkel.', 'Christmas was very dark and very cosy here. Mostly dark.') : tr('Heute Einweihung der Steckdose! Bitte nichts einstecken.', 'Grand opening of the socket today! Please do not plug anything in.'), pic: '/scene/story-rita-band.webp' },
      { by: 'christel', text: tr('Zucchini vor der Tür. Vor IHRER Tür.', 'Zucchini on the doorstep. YOUR doorstep.'), pic: '/web/h3.webp' },
    ],
  },
  {
    id: 'hand', name: tr('Echte Hände e. V.', 'Real Hands Society'), pic: '/img/hand1.webp', size: () => 3 + (kept().set['in-hand'] ?? 0),
    rule: tr('Aufnahme nur mit Handabdruck. Mehl geht auch.', 'Members need a handprint. Flour will do.'), join: tr('Björn hat dir 1 Finger gereicht. Er hat nur 9,5.', 'Björn offered you 1 finger. He only has 9.5.'), leave: tr('Silke streicht dich aus dem Protokoll. Von Hand.', 'Silke is crossing you out of the minutes. By hand.'),
    posts: () => [
      { by: 'silke', text: tr('Protokoll vom Freitag: 3 anwesend, 1 Kuchen, 0 KI. Der Kuchen war schief. Applaus.', 'Minutes from Friday: 3 present, 1 cake, 0 AI. The cake was crooked. Applause.'), says: tr(['bjoern|Ich habe geweint.', '>silke|Das war der Kuchen.'], ['bjoern|I cried.', '>silke|That was the cake.']) },
      { by: 'torben', text: tr('AI Slop.', 'AI slop.'), says: tr(['silke|Torben, das ist unser eigenes Vereinsfoto.'], ['silke|Torben, that is our own club photo.']) },
      { by: 'bjoern', text: tr('Stuhl Nr. 4. Er wackelt nur, wenn man sitzt.', 'Chair no. 4. It only wobbles if you sit on it.'), pic: '/web/h7.webp' },
    ],
  },
  {
    id: 'echt', name: tr('100 % echte Menschen (ohne KI)', '100% real people (no AI)'), pic: '/img/bot.webp', size: () => 40_000,
    rule: tr('Regel 1: Sei ein Mensch. Regel 2: [REGEL 2]', 'Rule 1: be human. Rule 2: [RULE 2]'), join: tr('40.000 Mitglieder begrüßen dich gleichzeitig.', '40,000 members are greeting you at once.'), leave: tr('Du hast die Gruppe verlassen. Sie ist jetzt zu 100 % echt.', 'You left the group. It is now 100% real.'),
    posts: () => ['Alex 100% echt', 'Sofia [NACHNAME]', 'Mensch Nr. 4'].map((by, i) => ({ by, text: tr(['Ich bin auch einer!', 'Als Mensch atme ich gern. Und ihr?', 'Wer hat heute schon geblinzelt? Ich 4-mal.'], ['I am one, too!', 'As a human I enjoy breathing. You?', 'Who has blinked today? I did, 4 times.'])[i], pic: `/scene/story-bot-${i + 1}.webp` })),
  },
]
export function groupList(flat = true) {
  push(app, 'groups', tr('Gruppen', 'Groups'), (b) => {
    b.innerHTML = `<div class="ap-cards">${groups().map((g) => `<button data-g="${g.id}"><img alt="" src="${g.pic}"><span><b>${g.name}</b><small>${fmt(g.size())} ${tr('Mitglieder', 'members')}</small></span></button>`).join('')}</div><button class="ap-foot" data-new>${tr('Eigene Gruppe gründen', 'Start your own group')}</button>`
    b.onclick = async (e) => {
      const g = at(e, '[data-g]')
      if (g) return tap(), group(g.dataset.g!)
      const n = at(e, '[data-new]')
      if (!n) return
      tap()
      found('newgroup', n)
      n.textContent = tr('Gegründet: „Du“. 1 Mitglied. Es ist ruhig hier.', 'Founded: “You”. 1 member. It is quiet in here.')
      await wait(2600)
      n.textContent = tr('Kai ist beigetreten.', 'Kai has joined.')
      plop(2)
    }
  }, { flat })
}
function group(id: string) {
  const g = groups().find((x) => x.id === id)!
  push(app, 'group:' + id, g.name, (b) => {
    const inIt = () => !!kept().set['in-' + id]
    b.innerHTML = `<button class="ap-cover"><img alt="" src="${g.pic}"></button><div class="ap-gtop"><h3>${g.name}</h3><button data-size>${fmt(g.size())} ${tr('Mitglieder', 'members')}</button><div class="ap-btns"><button class="ap-main-btn${inIt() ? ' on' : ''}" data-join></button><button data-write>${icon.talk}${tr('Schreiben', 'Post')}</button><button data-rule>${icon.why}</button></div></div><div class="ap-posts"></div>`
    const join = $('[data-join]', b)
    const label = () => (join.textContent = inIt() ? tr('Beigetreten', 'Joined') : tr('Beitreten', 'Join'))
    label()
    const box = $('.ap-posts', b)
    box.append(...g.posts().map((p) => card2(p)))
    b.onclick = async (e) => {
      if (at(e, '[data-join]')) {
        kept().set['in-' + id] = inIt() ? 0 : 1
        found('join-' + id, join)
        join.classList.toggle('on', inIt())
        label()
        if (inIt()) plop(4)
        else nope()
        return note(app, inIt() ? g.join : g.leave, 2400)
      }
      if (at(e, '[data-rule]')) return tap(), found('rule-' + id, at(e, '[data-rule]')), note(app, g.rule, 2600)
      const s = at(e, '[data-size]')
      if (s) return tap(), found('size-' + id, s), note(app, id === 'echt' ? tr('Alle 40.000 sind gerade online. Alle auf demselben Stuhl.', 'All 40,000 are online right now. All in the same chair.') : tr(`${fmt(g.size())}, davon wach: 2.`, `${fmt(g.size())}, of which awake: 2.`))
      if (at(e, '.ap-cover')) return tap(), photo(app, g.pic, g.posts()[0].by)
      if (at(e, '[data-write]')) {
        tap()
        compose((text) => {
          const mine = card2({ by: 'me', text })
          box.prepend(mine)
          b.scrollTop = 0
          found('grouppost', mine)
          void wait(2200).then(() => $('.ap-said', mine).append(comment(app, id === 'echt' ? { name: 'Klaus', face: '/img/bot.webp', text: tr('Das klingt sehr menschlich! 👍', 'That sounds very human! 👍') } : says(id === 'karpfen' ? tr('horst|Psst.', 'horst|Shh.') : id === 'nett' ? 'rita|' + tr('Danke, ich leite das an den Teich weiter.', 'Thank you, I am forwarding this to the pond.') : 'torben|' + tr('AI Slop. Oh. Nein. Entschuldigung.', 'AI slop. Oh. No. Sorry.')), { n: 1 })))
        })
      }
    }
  })
}
/** A post inside a page. */
function card2(p: Post) {
  const c = p.by === 'me' ? { name: kept().at.name ?? tr('Du', 'You') } : card(p.by)
  const el = html(`<div class="ap-post ap-inline"><button class="ap-byline">${p.by === 'me' ? `<img class="face ap-myface" alt="" src="${kept().at.face ?? nobody}">` : faceOf(p.by)}<b>${c.name}</b></button><p class="ap-cap"></p>${p.pic ? `<img class="ap-big-pic" alt="" src="${p.pic}">` : ''}<div class="ap-acts"><button data-a="like" aria-label="${tr('Gefällt mir', 'Like')}">${icon.thumb}</button><button data-a="talk" aria-label="${tr('Kommentieren', 'Comment')}">${icon.talk}</button><button data-a="send" aria-label="${tr('Teilen', 'Share')}">${icon.share}</button></div><div class="ap-said"></div></div>`)
  $('.ap-cap', el).textContent = p.text
  $('.ap-said', el).append(...(p.says ?? []).map((l) => comment(app, says(l))))
  el.onclick = (e) => {
    if (at(e, '.ap-byline')) return tap(), profile(app, p.by)
    if (at(e, '.ap-big-pic')) return tap(), photo(app, p.pic!, p.by)
    const a = at(e, '[data-a]')
    if (!a) return
    if (a.dataset.a === 'like') return a.classList.toggle('on') ? pop() : tap()
    if (a.dataset.a === 'talk') return tap(), write(app, $('.ap-said', el), p.by)
    share(app, { src: p.pic ?? '/img/cat.webp', by: p.by })
  }
  return el
}

// ---------------------------------------------------------------- writing something
export function compose(done: (text: string, src?: string) => void, hint = tr('Was machst du gerade?', 'What’s on your mind?')) {
  const pics = recent()
  let src: string | undefined
  const el = html(`<div class="ap-veil"><form class="ap-sheet ap-compose"><h4>${tr('Beitrag erstellen', 'Create post')}</h4><textarea rows="4" maxlength="280" placeholder="${hint}" aria-label="${hint}"></textarea><div class="ap-row-x ap-picks">${pics.map((p) => `<button type="button" data-src="${p.src}"><img alt="${p.wish}" src="${p.src}"></button>`).join('')}</div><div class="ap-btns"><button type="button" data-k="mood">${icon.smile}${tr('Gefühl', 'Feeling')}</button><button type="button" data-k="kai">${tr('Kai schreibt', 'Let Kai write')}</button><button class="ap-main-btn">${tr('Posten', 'Post')}</button></div></form></div>`)
  const close = cover(app, el)
  const t = $<HTMLTextAreaElement>('textarea', el)
  setTimeout(() => t.focus({ preventScroll: true }), 200)
  el.onclick = (e) => {
    if (e.target === el) return close()
    const s = at(e, '[data-src]')
    if (s) {
      tap()
      src = src === s.dataset.src ? undefined : s.dataset.src
      el.querySelectorAll<HTMLElement>('[data-src]').forEach((x) => x.classList.toggle('on', x.dataset.src === src))
    }
    const k = at(e, '[data-k]')?.dataset.k
    if (!k) return
    found('compose-' + k, at(e, '[data-k]'))
    tap()
    if (k === 'kai') t.value = line('kaiwrite', tr(['Heute ist ein Tag. Teile, wenn du auch einen hast.', 'Ich fühle [GEFÜHL] und dafür bin ich dankbar.', 'Nur 1 % werden das lesen. Hallo, Mama.'], ['Today is a day. Share if you have one, too.', 'I am feeling [FEELING] and I am grateful for it.', 'Only 1% will read this. Hello, Mama.']))
    else t.value = (t.value + ' ' + line('mood', tr(['— fühlt sich nudelig', '— fühlt sich beobachtet', '— fühlt sich nach 1 mehr'], ['— feeling noodly', '— feeling watched', '— feeling like 1 more'])).replace('— ', '(') + ')').trim()
  }
  $('form', el).onsubmit = (e) => {
    e.preventDefault()
    if (!t.value.trim() && !src) return nudge(t, 'ap-no')
    close()
    done(t.value.trim(), src)
  }
}

// ---------------------------------------------------------------- the marketplace: everything really works
type Good = { id: string; name: string; pic: string; clicks: number; by: Id; text: string; use: () => string }
const win = () => frame(app).win
const goods = (): Good[] => [
  { id: 'hut', name: tr('Hut, kaum getragen', 'Hat, barely worn'), pic: '/web/h0.webp', clicks: 4, by: 'horst', text: tr('Passt jedem. War auf keinem Fisch.', 'Fits everybody. Has not been on a fish.'), use: () => tr('Er sitzt jetzt auf deinem Profilbild.', 'It is on your profile picture now.') },
  { id: 'wasch', name: tr('Waschmaschine', 'Washing machine'), pic: '/crowd/a6.webp', clicks: 6, by: 'dieter', text: tr('Schleudert. Das ist alles, was ich weiß.', 'It spins. That is all I know.'), use: () => (win().classList.add('ap-spin'), void wait(5200).then(() => win().classList.remove('ap-spin')), void sfx('ap-wasch', 0.5), tr('Sie läuft gerade. 1.400 Umdrehungen.', 'It is running. 1,400 revolutions.')) },
  { id: 'nebel', name: tr('1 kg Nebel', '2 pounds of fog'), pic: '/scene/story-horst-see.webp', clicks: 3, by: 'jochen', text: tr('Frisch von heute früh. Bitte kühl lagern.', 'Fresh from this morning. Keep refrigerated.'), use: () => (win().append(html('<div class="ap-fog"></div>')), void wait(9000).then(() => win().querySelector('.ap-fog')?.remove()), tr('Du siehst jetzt weniger. Das entspannt.', 'You can see less now. It is relaxing.')) },
  { id: 'zucchini', name: tr('Zucchini (geschenkt)', 'Zucchini (free)'), pic: '/web/h3.webp', clicks: 0, by: 'christel', text: tr('Nimm sie. NIMM SIE.', 'Take them. TAKE THEM.'), use: () => { const n = 3 ** Math.min(9, times('zucchini')); return tr(`Du hast jetzt ${fmt(n)} Zucchini. Christel winkt.`, `You now have ${fmt(n)} zucchini. Christel is waving.`) } },
  { id: 'fenster', name: tr('Fenster mit Aussicht (KI-frei)', 'Window with a view (AI-free)'), pic: '/img/fenster.webp', clicks: 5, by: 'detlef', text: tr('Zu viele Tauben, aber echt. Glaube ich.', 'Too many pigeons, but real. I think.'), use: () => (push(app, 'window', tr('Fenster', 'Window'), (b) => b.append(html(`<div class="ap-window"><img alt="" src="/web/h4.webp"><p>${tr('Draußen. In Echtzeit. Es passiert langsam.', 'Outside. In real time. It happens slowly.')}</p></div>`))), tr('Du kannst jetzt rausgucken.', 'You can look outside now.')) },
  { id: 'schatten', name: tr('Schatten, 1-mal benutzt', 'Shade, used once'), pic: '/scene/story-torben-setup.webp', clicks: 3, by: 'torben', text: tr('Von mir. Ich habe noch einen.', 'Mine. I have another one.'), use: () => ((kept().set.dark = 1), win().classList.add('set-dark'), tr('Es ist jetzt dunkler. Wie bei Torben.', 'It is darker now. Like at Torben’s.')) },
  { id: 'fan', name: tr('1 Follower, echt', '1 follower, real'), pic: '/crowd/b12.webp', clicks: 9, by: 'jason', text: tr('Atmet. Isst selbst. Kommt mit Körbchen.', 'Breathes. Eats by itself. Comes with a basket.'), use: () => ((kept().follow['käufer'] = 1), tr('Er folgt dir. Er fragt, wann es Essen gibt.', 'He is following you. He wants to know when dinner is.')) },
  { id: 'stille', name: tr('Stille, 0,5 l', 'Silence, 1 pint'), pic: '/web/h2.webp', clicks: 2, by: 'karl', text: tr('Selbst abgefüllt. Bitte langsam trinken.', 'Bottled at home. Please drink slowly.'), use: () => tr('…', '…') },
  ...(has('garnele') ? [{ id: 'garnele', name: tr('Garnele, gebraucht', 'Shrimp, pre-owned'), pic: '/img/x-auto-garnele.webp', clicks: 7, by: 'juergen', text: tr('Scheckheftgepflegt. Riecht nur beim Fahren.', 'Full service history. Only smells when driving.'), use: () => ((kept().set.shrimp = 1), win().classList.add('set-shrimp'), tr('Sie ist jetzt überall. Abstellen geht in den Einstellungen.', 'It is everywhere now. You can turn it off in the settings.')) }] : []),
  ...(has('bots') ? [{ id: 'mensch', name: tr('Mensch, Restposten', 'Human, last one in stock'), pic: '/folk/wave.webp', clicks: 40, by: 'renate', text: tr('Ich verkaufe mich nicht. Ich wollte nur mal winken.', 'I am not for sale. I just wanted to wave.'), use: () => tr('Renate winkt zurück. Das Geld hat sie dir wiedergegeben.', 'Renate waves back. She returned the money.') }] : []),
]
const cost = (g: Good) => gift(g.clicks) * (kept().n['haggle-' + g.id] ? 1.1 ** kept().n['haggle-' + g.id] : 1)
const tag = (g: Good) => (g.clicks ? `${icon.heart}${fmt(cost(g))}` : tr('Geschenkt', 'Free'))
export function market(flat = true) {
  push(app, 'market', tr('Marktplatz', 'Marketplace'), (b) => {
    b.innerHTML = `<p class="ap-lead">${tr('Bezahlt wird mit Likes. Alles, was du kaufst, tut auch etwas.', 'Pay with likes. Everything you buy actually does something.')}</p><div class="ap-goods">${goods().map((g) => `<button data-good="${g.id}"><img alt="" src="${g.pic}"><b>${tag(g)}</b><span>${g.name}</span>${kept().bag.includes(g.id) ? `<small>${tr('Gehört dir', 'Yours')}</small>` : ''}</button>`).join('')}</div>`
    b.onclick = (e) => {
      const g = at(e, '[data-good]')
      if (g) (tap(), good(g.dataset.good!))
    }
  }, { flat })
}
function good(id: string) {
  const g = goods().find((x) => x.id === id)
  if (!g) return
  push(app, 'good:' + id, g.name, (b) => {
    const mine = () => kept().bag.includes(id)
    b.innerHTML = `<div class="ap-good"><img class="ap-big-pic" alt="" src="${g.pic}"><h3>${g.name}</h3><b class="ap-price">${tag(g)}</b><p>${g.text}</p><button class="ap-byline">${faceOf(g.by)}<b>${card(g.by).name}</b><small>${tr('Verkauft seit 9 Jahren dasselbe', 'Has been selling the same thing for 9 years')}</small></button><div class="ap-btns"><button class="ap-main-btn" data-k="buy">${mine() ? tr('Noch mal benutzen', 'Use it again') : g.clicks ? tr('Kaufen', 'Buy') : tr('Nehmen', 'Take it')}</button><button data-k="there">${tr('Noch da?', 'Available?')}</button><button data-k="less">${tr('Letzter Preis?', 'Best price?')}</button></div><p class="ap-say-back" role="status"></p></div>`
    const say = (t: string) => (($('.ap-say-back', b).textContent = t), nudge($('.ap-say-back', b)))
    b.onclick = async (e) => {
      if (at(e, '.ap-byline')) return tap(), profile(app, g.by)
      if (at(e, '.ap-big-pic')) return tap(), photo(app, g.pic, g.by)
      const k = at(e, '[data-k]')?.dataset.k
      if (!k) return
      const btn = at(e, '[data-k]')!
      if (k === 'there') return tap(), found('there', btn), say(line('there', tr([`${card(g.by).name}: Ja.`, `${card(g.by).name}: Immer noch ja.`, `${card(g.by).name}: Ich sitze daneben.`], [`${card(g.by).name}: Yes.`, `${card(g.by).name}: Still yes.`, `${card(g.by).name}: I am sitting right next to it.`])))
      if (k === 'less') {
        tap()
        found('haggle', btn)
        if (!g.clicks) return say(tr('Christel legt noch 2 drauf.', 'Christel throws in 2 more.'))
        times('haggle-' + id)
        $('.ap-price', b).innerHTML = tag(g)
        nudge($('.ap-price', b))
        return say(line('haggle', tr(['Gut verhandelt. Es ist jetzt teurer.', 'Jetzt hat er sich beraten lassen.', 'Noch 1-mal und er behält es.'], ['Well negotiated. It costs more now.', 'They have taken advice.', 'Once more and they are keeping it.'])))
      }
      if (!mine()) {
        const c = cost(g)
        if (game.likes < c) return nope(), say(tr('Dafür reichen deine Likes nicht. Der rote Knopf hilft.', 'You do not have enough likes. The red button helps.'))
        if (id !== 'mensch') game.likes -= c
        kept().bag.push(id)
        $('.ap-main-btn', b).textContent = tr('Noch mal benutzen', 'Use it again')
        save()
      }
      ready()
      found('good-' + id, btn)
      say(g.use())
    }
  })
}

// ---------------------------------------------------------------- the menu
export function menu(flat = true) {
  push(app, 'menu', tr('Menü', 'Menu'), (b) => {
    const tiles = tr<[string, string, string][]>([['saved', icon.save, 'Gespeichert'], ['memory', icon.photo, 'Erinnerungen'], ['farm', icon.game, 'Garnelen-Farm'], ['chain', icon.link, 'Kettenbriefe'], ['chats', icon.talk, 'Chats'], ['set', icon.gear, 'Einstellungen']], [['saved', icon.save, 'Saved'], ['memory', icon.photo, 'Memories'], ['farm', icon.game, 'Shrimp Farm'], ['chain', icon.link, 'Chain letters'], ['chats', icon.talk, 'Chats'], ['set', icon.gear, 'Settings']])
    b.innerHTML = `<button class="ap-row ap-self" data-m="me"><img class="face ap-myface" alt="" src="${kept().at.face ?? nobody}"><span><b>${tr('Du', 'You')}</b><small>${tr('Dein Profil ansehen', 'View your profile')}</small></span></button><div class="ap-tiles">${tiles.map(([k, i, t]) => `<button data-m="${k}">${i}<span>${t}</span></button>`).join('')}</div><button class="ap-foot" data-m="legal">${tr('Impressum: Gesichtsbuch, Nase links, 2. Stock', 'Bookface, left nostril, 2nd floor')}</button><button class="ap-foot" data-m="copy">© 2004, 2005, 2006 …</button>`
    b.onclick = (e) => {
      const m = at(e, '[data-m]')
      if (!m) return
      tap()
      switch (m.dataset.m) {
        case 'me': return me(app)
        case 'saved': return saved(app)
        case 'set': return settings(app)
        case 'chats': return inboxPage(app)
        case 'farm': return farm()
        case 'chain': return chain()
        case 'memory': return memory()
        case 'legal': return found('legal', m), void sfx('sneeze', 0.6), void (m.textContent = tr('Gesundheit.', 'Bless you.'))
        default: return found('copy', m), void (m.textContent = `© ${Array.from({ length: 8 }, (_, i) => 2004 + i + times('copy') * 8).join(', ')} …`)
      }
    }
  }, { flat })
}
function memory() {
  push(app, 'memory', tr('Erinnerungen', 'Memories'), (b) => {
    const d = ever.drawings[0]
    b.innerHTML = `<p class="ap-lead"><b>${tr('Vor gar nicht langer Zeit', 'Not that long ago')}</b>${d ? tr('Du hast das hier gemacht. Mit der Hand. Niemand hat es gemerkt.', 'You made this. By hand. Nobody noticed.') : tr('Hier wäre etwas von dir. Kai hat aufgeräumt.', 'There used to be something of yours here. Kai tidied up.')}</p><button class="ap-mem"><img alt="" src="${d ?? '/img/kind.svg'}"></button><div class="ap-btns"><button data-k="again">${tr('Noch mal teilen', 'Share again')}</button><button data-k="kai">${tr('Von Kai verschönern', 'Let Kai improve it')}</button></div>`
    b.onclick = async (e) => {
      const k = at(e, '[data-k]')
      if (at(e, '.ap-mem')) return tap(), nudge(at(e, '.ap-mem')), found('mem', b)
      if (!k) return
      found('mem-' + k.dataset.k, k)
      if (k.dataset.k === 'again') return heart(), note(app, tr('Geteilt. Likes bisher: 1. Zeit bisher: genug.', 'Shared. Likes so far: 1. Time so far: enough.'), 2600)
      const i = $<HTMLImageElement>('.ap-mem img', b)
      boom()
      i.src = '/img/familie.webp'
      k.textContent = tr('Rückgängig', 'Undo')
      note(app, tr('Kai: Ich habe 212 Zähne ergänzt.', 'Kai: I added 212 teeth.'), 2400)
      k.onclick = (ev) => (ev.stopPropagation(), pop(), (i.src = d ?? '/img/kind.svg'), note(app, tr('Kai tut so, als wäre nichts.', 'Kai is acting as if nothing happened.')))
    }
  })
}
/** Forwarding it 10 times is a lot. It comes back anyway. */
export function chain() {
  push(app, 'chain', tr('Kettenbrief', 'Chain letter'), (b) => {
    const n = kept().n.chain ?? 0
    b.innerHTML = `<div class="ap-chain"><img alt="" src="/cut/rose.webp"><p>${tr('Dieser Brief ging schon 40.000-mal um die Welt. Schick ihn an 10 Freunde, sonst bekommst du 7 Jahre lang nur noch Nudeln.', 'This letter has been around the world 40,000 times. Send it to 10 friends or you will get nothing but noodles for 7 years.')}</p><p class="ap-num">${n}/10</p><div class="ap-btns"><button class="ap-main-btn" data-k="on">${tr('Weiterschicken', 'Forward')}</button><button data-k="off">${tr('Kette zerreißen', 'Break the chain')}</button></div></div>`
    const num = $('.ap-num', b)
    b.onclick = async (e) => {
      const k = at(e, '[data-k]')
      if (!k) return
      if (k.dataset.k === 'off') {
        void sfx('crash', 0.4)
        found('unchain', k)
        num.textContent = tr('7 Jahre Nudeln.', '7 years of noodles.')
        for (let i = 0; i < 14; i++) {
          const x = html(`<img class="ap-rain" alt="" src="/cut/tangle-${any(['a', 'b'])}.webp" style="left:${rnd(90)}%;animation-delay:${i * 90}ms">`)
          b.append(x)
          setTimeout(() => x.remove(), 3200)
        }
        return
      }
      const c = times('chain')
      pop()
      num.textContent = `${c}/10`
      nudge(num)
      if (c === 3) note(app, tr('Dieter hat ihn schon. Er hat ihn dir geschickt.', 'Dieter already has it. He is the one who sent it to you.'))
      if (c >= 10) {
        kept().n.chain = 0
        found('chain', k)
        num.textContent = tr('Geschafft!', 'Done!')
        await wait(1500)
        num.textContent = '0/10'
        whisper('mama', tr('Ich habe hier so einen Brief bekommen. Muss ich den weiterschicken?', 'I got this letter. Do I have to forward it?'))
      }
    }
  })
}
/** Nine puddles. Shrimps grow by themselves, patience does not. */
function farm() {
  push(app, 'farm', tr('Garnelen-Farm', 'Shrimp Farm'), (b) => {
    b.innerHTML = `<div class="ap-farm"><p><b data-n>${kept().n.farm ?? 0}</b> ${tr('Garnelen geerntet', 'shrimp harvested')}</p><div>${`<button aria-label="${tr('Pfütze', 'Puddle')}"><i></i></button>`.repeat(9)}</div><div class="ap-btns"><button data-k="water">${tr('Gießen', 'Water them')}</button><button data-k="ask">${tr('20 Freunde nerven', 'Bother 20 friends')}</button></div></div>`
    const pots = [...b.querySelectorAll<HTMLElement>('.ap-farm > div:first-of-type button')]
    const grow = (p: HTMLElement, ms: number) => {
      p.dataset.s = '1'
      void wait(ms).then(() => b.isConnected && p.dataset.s === '1' && ((p.dataset.s = '2'), pop()))
    }
    b.onclick = (e) => {
      const p = at(e, '.ap-farm > div:first-of-type button')
      if (p) {
        if (p.dataset.s === '2') {
          p.dataset.s = ''
          plop(rnd(8))
          $('[data-n]', b).textContent = fmt(times('farm'))
          found('farm', p)
          if (kept().n.farm === 9) note(app, tr('Level 2! Sie sehen dich jetzt an.', 'Level 2! They are looking at you now.'))
        } else if (p.dataset.s === '1') (nope(), nudge(p, 'ap-no'))
        else (tap(), grow(p, 2200 + rnd(4200)))
        return
      }
      const k = at(e, '[data-k]')
      if (k?.dataset.k === 'water') {
        void sfx('splat', 0.4)
        found('water', k)
        pots.forEach((x) => x.dataset.s === '1' && (x.dataset.s = '2'))
        note(app, tr('Garnelen gießen. Jetzt hast du alles gemacht.', 'Watering shrimp. Now you have done everything.'))
      } else if (k) {
        plop(1)
        found('bother', k)
        k.textContent = tr('20 Freunde: 0', '20 friends: 0')
        note(app, tr('19 haben dich entfernt. Mama hat 1 Garnele geschickt.', '19 removed you. Mama sent 1 shrimp.'), 2600)
        grow(pots.find((x) => !x.dataset.s) ?? pots[0], 600)
      }
    }
  })
}

// ---------------------------------------------------------------- what stands between the posts
let turn = -1
/** Every few posts the feed shows something else. Returns an element, or nothing. */
export function between(): HTMLElement | undefined {
  turn++
  const kinds = [rings, know, advert, invite, letter, advert, poll]
  return kinds[turn % kinds.length]()
}
const block = (cls: string, inner: string) => html(`<div class="ap-between ${cls}">${inner}</div>`)
function rings() {
  const e = block('ap-b-story', '<div class="ap-rings"></div>')
  ringsInto(app, e.firstElementChild as HTMLElement)
  return e
}
function know() {
  const all = has('bots') ? ['Mia 8841', 'John xx19', 'Mensch Nr. 4', 'Familie [LEER]'] : everyone().filter((w) => !gone(w) && !kept().follow[w] && w !== 'kai').sort(() => Math.random() - 0.5).slice(0, 5)
  const e = block('ap-b-know', `<h5>${tr('Personen, die du vergessen hast', 'People you may have forgotten')}</h5><div class="ap-row-x">${all.map((w) => `<div data-w="${w}"><button data-k="open">${faceOf(w)}</button><b>${card(w).name}</b><button class="ap-main-btn" data-k="add">${tr('Hinzufügen', 'Add')}</button><button class="ap-x" data-k="x" aria-label="${tr('Entfernen', 'Remove')}">${icon.close}</button></div>`).join('')}</div>`)
  e.onclick = (ev) => {
    const w = at(ev, '[data-w]')
    const k = at(ev, '[data-k]')
    if (!w || !k) return
    tap()
    if (k.dataset.k === 'open') return profile(app, w.dataset.w!)
    if (k.dataset.k === 'x') return found('unknow', w), w.remove(), note(app, tr('Entfernt. Sie erinnert sich noch an dich.', 'Removed. They still remember you.'))
    kept().follow[w.dataset.w!] = 1
    found('know', w)
    k.textContent = tr('Angefragt', 'Requested')
    void wait(1500).then(() => (k.textContent = tr('Freunde', 'Friends')))
  }
  return e
}
const ads = tr<[string, string, string, string, string, string][]>([
  ['Finger-Wächter 3000', '/img/hand3.webp', 'Zählt nachts deine Finger. Meldet sich, wenn es mehr werden.', 'Jetzt zählen', 'Ergebnis: 10. Moment. 11.', 'Werbung von Kai'],
  ['Echte Butter', '/img/fruehstueck.webp', 'Schmeckt wie das Bild.', 'Ablecken', 'Bildschirm bitte abwischen.', 'Gesponsert von Butter'],
  ['Mindset by Dr. Voss', '/img/keynote.webp', 'Werde du, nur teurer.', 'Kurs starten', 'Du bist jetzt 4 % teurer.', 'Gesponsert. Von dir.'],
  ['Kuckucksuhr „Halb beides“', '/pic/2-3.webp', 'Nie wieder wissen, wie spät es ist.', 'Uhrzeit prüfen', 'Es ist kurz vor halb beides.', 'Anzeige'],
], [
  ['Finger Guard 3000', '/img/hand3.webp', 'Counts your fingers at night. Beeps if there are more.', 'Count now', 'Result: 10. Hold on. 11.', 'Ad by Kai'],
  ['Real Butter', '/img/fruehstueck.webp', 'Tastes like the picture.', 'Lick', 'Please wipe the screen.', 'Sponsored by butter'],
  ['Mindset by Dr. Voss', '/img/keynote.webp', 'Become yourself, only more expensive.', 'Start course', 'You now cost 4% more.', 'Sponsored. By you.'],
  ['“Half Past Both” clock', '/pic/2-3.webp', 'Never know what time it is again.', 'Check the time', 'It is just before half past both.', 'Advertisement'],
])
function advert() {
  const [name, pic, text, go, back, by] = next(ads)
  const e = block('ap-b-ad', `<div class="ap-ad-top"><button data-k="by"><b>${name}</b><small>${by}</small></button><button data-k="x" aria-label="${tr('Werbung schließen', 'Close ad')}">${icon.close}</button></div><img alt="" src="${pic}"><div class="ap-ad-end"><p>${text}</p><button class="ap-main-btn" data-k="go">${go}</button></div>`)
  let away = 0
  e.onclick = (ev) => {
    const k = at(ev, '[data-k]')?.dataset.k ?? (at(ev, 'img') ? 'pic' : '')
    if (!k) return
    tap()
    found('ad-' + k + '-' + pic, e)
    if (k === 'go') return ready(), void ($('p', e).textContent = back)
    if (k === 'by') return note(app, tr('Diese Anzeige wurde für jemanden gemacht, der dir ähnlich sieht.', 'This ad was made for somebody who looks a bit like you.'), 2400)
    if (k === 'pic') return photo(app, pic, 'kai')
    // The cross moves away once. It is only polite.
    if (!away++) return bump(e, 'ap-dodge'), note(app, tr('Knapp daneben. Das passiert allen.', 'Just missed. It happens to everybody.'))
    e.innerHTML = `<p class="ap-lead">${tr('Danke. Warum möchtest du das nicht sehen?', 'Thank you. Why did you not want to see it?')}</p><div class="ap-btns"><button data-k="r">${tr('Es war Werbung', 'It was an ad')}</button><button data-k="r">${tr('Es war zu ehrlich', 'It was too honest')}</button></div>`
    e.onclick = (x) => at(x, '[data-k]') && (pop(), (e.innerHTML = `<p class="ap-lead">${tr('Verstanden. Nächstes Mal mit Musik.', 'Understood. Next time with music.')}</p>`), (e.onclick = null))
  }
  return e
}
function invite() {
  const e = block('ap-b-game', `<button data-k="who">${faceOf('dieter')}</button><p><b>Dieter Dieter</b> ${tr('hat dich zur <b>Garnelen-Farm</b> eingeladen. 41-mal.', 'invited you to <b>Shrimp Farm</b>. 41 times.')}</p><div class="ap-btns"><button class="ap-main-btn" data-k="yes">${tr('Spielen', 'Play')}</button><button data-k="no">${tr('Nicht jetzt', 'Not now')}</button></div>`)
  e.onclick = (ev) => {
    const k = at(ev, '[data-k]')?.dataset.k
    if (!k) return
    tap()
    found('invite-' + k, e)
    if (k === 'who') return profile(app, 'dieter')
    if (k === 'yes') return farm()
    $('p', e).innerHTML = tr('Dieter hat dich noch mal eingeladen. 42-mal. Er weiß nicht, wie man aufhört.', 'Dieter invited you again. 42 times. He does not know how to stop.')
  }
  return e
}
function letter() {
  const e = block('ap-b-letter', `<img alt="" src="/cut/rose.webp"><p>${tr('<b>NICHT WEGSCROLLEN!</b> Uschi hat weggescrollt. Jetzt wohnt sie auf einem Schiff.', '<b>DO NOT SCROLL PAST!</b> Uschi scrolled past. Now she lives on a ship.')}</p><button class="ap-main-btn">${tr('Lesen', 'Read')}</button>`)
  e.onclick = () => (tap(), found('letter', e), chain())
  return e
}
function poll() {
  const [q, a, back] = next(tr<[string, string[], string][]>([
    ['Ist dieser Beitrag eine Umfrage?', ['Ja', 'Nein', 'Garnele'], '100 % haben abgestimmt. Danke, Mama.'],
    ['Was war zuerst da?', ['Der Knopf', 'Der Finger', 'Noch eins'], 'Der Finger bestreitet das.'],
  ], [
    ['Is this post a poll?', ['Yes', 'No', 'Shrimp'], '100% have voted. Thank you, Mama.'],
    ['Which came first?', ['The button', 'The finger', 'One more'], 'The finger denies it.'],
  ]))
  const e = block('ap-b-poll', `<b>${q}</b>${a.map((x) => `<button><span>${x}</span></button>`).join('')}<p></p>`)
  e.querySelectorAll('button').forEach((b, i) => (b.onclick = () => {
    tap()
    found('poll-' + i, b)
    e.querySelectorAll('button').forEach((o, k) => (o.classList.toggle('on', o === b), o.style.setProperty('--v', (k === i ? 61 + i : 11 + k * 9) + '%')))
    $('p', e).textContent = back
  }))
  return e
}
