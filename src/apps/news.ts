// Notifications. Each one leads somewhere or changes when it is pressed.
import { nope, plop, ready, tap } from '../audio'
import type { App } from '../comment'
import { decided, fmt, game, has, wait } from '../kit'
import { tr } from '../lang'
import { chat } from './mailbox'
import { faceOf } from './menus'
import { me, photo, profile } from './profile'
import { recent } from './recent'
import { search } from './search'
import { settings } from './settings'
import { ask, found, kept, note, push, times } from './shell'
import { story } from './story'
import type { Id } from './who'

type News = { id: string; who?: Id; pic?: string; text: string; when: string; act: (app: App) => string | void | Promise<string | void> }
const list = (): News[] => {
  const all: (News | false)[] = [
    !!kept().n.reported && { id: 'judge', who: 'kai', text: tr('Deine Meldung gegen dich wurde geprüft.', 'Your report against yourself has been reviewed.'), when: tr('Jetzt', 'Now'), act: () => tr('Ergebnis: Du darfst bleiben. Bitte weniger blinzeln.', 'Outcome: you may stay. Please blink less.') },
    { id: 'likes', who: 'kai', text: tr(`<b>Kai</b> und ${fmt(Math.max(2, game.perPic()))} andere mögen dein Bild. 1 davon ist Kai.`, `<b>Kai</b> and ${fmt(Math.max(2, game.perPic()))} others like your picture. 1 of them is Kai.`), when: tr('Jetzt', 'Now'), act: (a) => (recent()[0] ? photo(a, recent()[0].src, 'me') : tr('Es ist schon wieder weg.', 'It is gone already.')) },
    { id: 'poke', who: 'mama', text: tr('<b>Mama</b> hat dich angestupst. 3-mal. Versehentlich.', '<b>Mama</b> poked you. 3 times. By accident.'), when: tr('2 Min.', '2m'), act: (a) => profile(a, 'mama') },
    has('bots') && { id: 'gate', pic: '/img/bot.webp', text: tr('<b>40.000 echte Menschen</b> möchten dich kennenlernen. Alle heißen Klaus.', '<b>40,000 real people</b> would like to meet you. They are all called Klaus.'), when: tr('2 Min.', '2m'), act: (a) => profile(a, 'Dr. Dr. Dr. Klaus') },
    { id: 'fridge', pic: '/cut/up-kram.webp', text: tr('Neue Anmeldung: <b>Kühlschrank</b>, Küche. Warst du das?', 'New login: <b>fridge</b>, kitchen. Was that you?'), when: tr('8 Min.', '8m'), act: async (a) => ((await ask(a, tr('Neue Anmeldung', 'New login'), tr('Ein Kühlschrank hat sich mit deinem Konto angemeldet.', 'A fridge has signed in to your account.'), [tr('Das war ich', 'That was me'), tr('Das war der Kühlschrank', 'That was the fridge')])) === 0 ? tr('Dann bitte die Tür zumachen.', 'Then please close the door.') : tr('Er bleibt angemeldet. Er hat ein gutes Passwort.', 'It stays signed in. It has a good password.')) },
    { id: 'tagged', who: 'renate', text: tr('<b>Renate K.</b> hat dich auf 14 Fotos markiert. Du bist auf 0 davon.', '<b>Renate K.</b> tagged you in 14 photos. You are in 0 of them.'), when: tr('1 Std.', '1h'), act: (a) => profile(a, 'renate') },
    has('garnele') && { id: 'shrimp', pic: '/cut/shrimp.webp', text: tr('Eine <b>Garnele</b> hat dein Profil angesehen. Lange.', 'A <b>shrimp</b> has viewed your profile. For quite a while.'), when: tr('1 Std.', '1h'), act: (a) => chat(a, 'garnele') },
    { id: 'memory', pic: '/scene/film-stift.webp', text: tr('Deine Erinnerung von <b>damals</b>: 3 Bilder, von Hand.', 'Your memory from <b>back then</b>: 3 pictures, by hand.'), when: tr('Heute', 'Today'), act: (a) => (me(a), tr('Ganz unten.', 'Right at the bottom.')) },
    decided('horst') === 'karpfen' && { id: 'chair', who: 'horst', text: tr('<b>Horst</b> hat dir einen Stuhl freigehalten.', '<b>Horst</b> has kept a chair for you.'), when: tr('Heute', 'Today'), act: (a) => profile(a, 'horst') },
    { id: 'storykai', who: 'kai', text: tr('<b>Kai</b> hat eine neue Story. Du kommst darin vor.', '<b>Kai</b> has a new story. You are in it.'), when: tr('Heute', 'Today'), act: (a) => story(a, 'kai', 4) },
    { id: 'survey', pic: '/cut/up-leser.webp', text: tr('Wie zufrieden bist du mit dieser Benachrichtigung?', 'How satisfied are you with this notification?'), when: tr('Heute', 'Today'), act: async (a) => ((await ask(a, tr('Wie zufrieden bist du?', 'How satisfied are you?'), '', [tr('Sehr', 'Very'), tr('Sehr sehr', 'Very very'), tr('Hilfe', 'Help')])) === 2 ? tr('Danke. Hilfe wird als „sehr“ gezählt.', 'Thank you. “Help” counts as “very”.') : tr('Danke. Du bekommst jetzt mehr davon.', 'Thank you. You will now get more of these.')) },
    { id: 'dial', who: 'dieter', text: tr('<b>Dieter Dieter</b> hat dich versehentlich angerufen, eingeladen und verkauft.', '<b>Dieter Dieter</b> accidentally called you, invited you and sold you.'), when: tr('Gestern', 'Yesterday'), act: (a) => chat(a, 'dieter') },
    { id: 'privacy', who: 'kai', text: tr('Wir haben unsere Datenschutzregeln geändert. Es sind jetzt <b>deine Daten, aber bei uns</b>.', 'We have updated our privacy policy. It is now <b>your data, but at our place</b>.'), when: tr('Gestern', 'Yesterday'), act: (a) => settings(a) },
    { id: 'look', pic: '/img/fenster.webp', text: tr('Jemand hat nach <b>„mensch“</b> gesucht. Du bist auf Platz 4.', 'Somebody searched for <b>“human”</b>. You came 4th.'), when: tr('Gestern', 'Yesterday'), act: (a) => search(a, false, tr('mensch', 'human')) },
  ]
  return all.filter((x) => !!x)
}
export const fresh = () => list().filter((x) => !kept().set['news-' + x.id]).length
export function news(app: App, flat = false) {
  push(app, 'news', app === 'tick' ? tr('Aktivitäten', 'Activity') : tr('Benachrichtigungen', 'Notifications'), (b) => {
    const items = list()
    b.innerHTML = `<button class="ap-all">${tr('Alle als gelesen markieren', 'Mark all as read')}</button><div class="ap-news">${items.map((x, i) => `<button data-i="${i}" class="${kept().set['news-' + x.id] ? '' : 'ap-new'}">${x.who ? faceOf(x.who) : `<img class="face" alt="" src="${x.pic}">`}<span>${x.text}<small>${x.when}</small></span></button>`).join('')}</div>`
    b.onclick = async (e) => {
      const all = (e.target as Element).closest('.ap-all')
      if (all) {
        tap()
        found('allread', all)
        b.querySelectorAll('.ap-new').forEach((x, i) => setTimeout(() => (x.classList.remove('ap-new'), plop(i)), i * 60))
        await wait(1500 + items.length * 60)
        // It does not stay like that for long.
        const last = b.querySelector('.ap-news button:last-child')
        if (last && times('readall') < 4) (last.classList.add('ap-new'), nope(), note(app, tr('Fast. Eine ist wieder ungelesen geworden.', 'Nearly. One of them has become unread again.')))
        return
      }
      const x = (e.target as Element).closest<HTMLElement>('[data-i]')
      if (!x) return
      tap()
      const item = items[+x.dataset.i!]
      x.classList.remove('ap-new')
      kept().set['news-' + item.id] = 1
      found('news-' + item.id, x)
      const text = await item.act(app)
      if (typeof text === 'string') (ready(), (x.querySelector('span')!.innerHTML = `${text}<small>${tr('Gerade eben', 'Just now')}</small>`))
    }
  }, { flat })
}
