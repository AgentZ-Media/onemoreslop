// Settings. The switches do exactly what they say. That is the problem.
import { boom, nope, pop, ready, sfx, tap } from '../audio'
import type { App } from '../comment'
import { $, fmt, game, html, save, wait } from '../kit'
import { tr } from '../lang'
import { chat } from './mailbox'
import { ask, found, frame, kept, line, note, nudge, push, times } from './shell'

/** Each switch is a class on the window: set-dark, set-turn and so on. */
const switches: [id: string, name: string, small: string][] = tr<[string, string, string][]>([
  ['dark', 'Dunkelmodus', 'Schont die Augen von Kai'],
  ['big', 'Große Schrift', 'Von Dieter gewünscht'],
  ['turn', 'Kopfstand', 'Für Nutzer aus Australien'],
  ['sea', 'Seegang', 'Von Kapitän Jochen gewünscht'],
  ['shrimp', 'Gesichter durch Garnelen ersetzen', 'Empfohlen'],
  ['caps', 'Alles laut', 'FÜR OMA'],
  ['mute', 'Torben stummschalten', 'Er schreibt weiter. Du siehst nur Punkte.'],
  ['blur', 'Zahlen verbergen', 'Du weißt sie sowieso'],
  ['mirror', 'Bilder von hinten ansehen', 'Da ist auch nichts'],
  ['human', 'Nur Beiträge von Menschen', 'Kann etwas dauern'],
  ['curtain', 'Privatsphäre', 'Zieht den Vorhang zu'],
], [
  ['dark', 'Dark mode', 'Easier on Kai’s eyes'],
  ['big', 'Large text', 'Requested by Dieter'],
  ['turn', 'Headstand', 'For users in Australia'],
  ['sea', 'Rough seas', 'Requested by Captain Jochen'],
  ['shrimp', 'Replace faces with shrimp', 'Recommended'],
  ['caps', 'Everything loud', 'FOR GRANDMA'],
  ['mute', 'Mute Torben', 'He keeps writing. You only see dots.'],
  ['blur', 'Hide numbers', 'You know them anyway'],
  ['mirror', 'View pictures from behind', 'Nothing there either'],
  ['human', 'Only show posts by humans', 'May take a while'],
  ['curtain', 'Privacy', 'Closes the curtain'],
])
export function apply(win: HTMLElement) {
  for (const [id] of switches) win.classList.toggle('set-' + id, !!kept().set[id])
  win.classList.toggle('set-dev', !!kept().set.dev)
}
const everywhere = () => document.querySelectorAll<HTMLElement>('.win').forEach(apply)
export function settings(app: App) {
  push(app, 'settings', tr('Einstellungen', 'Settings'), (b) => {
    const rows = tr<[string, string][]>([['pass', 'Passwort ändern'], ['devices', 'Angemeldete Geräte'], ['space', 'Speicher leeren'], ['lang', 'Sprache: Deutsch'], ['terms', 'Nutzungsbedingungen'], ['help', 'Hilfe und Support'], ['bye', 'Konto löschen']], [['pass', 'Change password'], ['devices', 'Signed-in devices'], ['space', 'Clear storage'], ['lang', 'Language: English'], ['terms', 'Terms of use'], ['help', 'Help and support'], ['bye', 'Delete account']])
    b.innerHTML = `<div class="ap-set">${switches.map(([id, t, s]) => `<button role="switch" aria-checked="${!!kept().set[id]}" data-set="${id}"><span>${t}<small>${s}</small></span><i></i></button>`).join('')}</div><div class="ap-list">${rows.map(([id, t]) => `<button data-go="${id}"${id === 'bye' ? ' class="ap-bad"' : ''}><span>${t}</span></button>`).join('')}</div><button class="ap-foot" data-ver>Version 4.0.${kept().n.ver ?? 0}</button>`
    b.onclick = async (e) => {
      const s = (e.target as Element).closest<HTMLElement>('[data-set]')
      if (s) {
        const id = s.dataset.set!
        const on = !kept().set[id]
        kept().set[id] = on && id !== 'curtain' ? 1 : 0
        s.setAttribute('aria-checked', String(on))
        found('set-' + id, s)
        if (on) pop()
        else tap()
        everywhere()
        save()
        if (id === 'human' && on) {
          const small = $('small', s)
          small.textContent = tr('Sucht …', 'Looking…')
          await wait(1700)
          small.textContent = tr('1 gefunden: Mama. Sie wollte nicht stören.', '1 found: Mama. She did not want to be a bother.')
          kept().set.human = 0
          s.setAttribute('aria-checked', 'false')
          nope()
          everywhere()
        } else if (on && id === 'shrimp') void sfx('splat', 0.4)
        else if (on && id === 'curtain') curtain(app, s)
        return
      }
      const ver = (e.target as Element).closest<HTMLElement>('[data-ver]')
      if (ver) {
        const n = times('ver')
        tap()
        ver.textContent = `Version 4.0.${n}`
        if (n % 7 === 0) {
          kept().set.dev = kept().set.dev ? 0 : 1
          everywhere()
          found('dev', ver)
          ready()
          note(app, kept().set.dev ? tr('Du bist jetzt Entwickler. Alles besteht aus Kästchen.', 'You are now a developer. Everything is made of boxes.') : tr('Du bist kein Entwickler mehr. Schlaf dich aus.', 'You are no longer a developer. Get some sleep.'), 2600)
        } else if (n % 7 > 3) note(app, tr(`Noch ${7 - (n % 7)}-mal. Wir haben nichts gesagt.`, `${7 - (n % 7)} more. You did not hear it from us.`))
        return
      }
      const g = (e.target as Element).closest<HTMLElement>('[data-go]')
      if (!g) return
      tap()
      found('go-' + g.dataset.go, g)
      switch (g.dataset.go) {
        case 'pass': return password(app)
        case 'devices': return devices(app)
        case 'terms': return terms(app)
        case 'help': return chat(app, 'support')
        case 'bye': return void goodbye(app)
        case 'lang': return blub(app)
        case 'space': {
          const span = $('span', g)
          for (let i = 0; i < 9; i++) (span.textContent = tr(`Wird geleert: ${fmt(40 * 3 ** i)} GB`, `Clearing: ${fmt(40 * 3 ** i)} GB`)), await wait(170)
          span.textContent = tr('Fertig. Es ist jetzt mehr.', 'Done. There is more now.')
        }
      }
    }
  })
}
/** Two halves of cloth that never quite meet. */
function curtain(app: App, s: HTMLElement) {
  const el = html(`<button class="ap-curtain" aria-label="${tr('Vorhang öffnen', 'Open the curtain')}"><i></i><i></i><img alt="" src="/cut/eye.webp"></button>`)
  frame(app).win.append(el)
  void sfx('ap-vorhang', 0.5)
  el.onclick = () => {
    s.setAttribute('aria-checked', 'false')
    el.classList.add('ap-off')
    setTimeout(() => el.remove(), 400)
    note(app, tr('Kai hat nur ganz kurz geguckt. Die ganze Zeit.', 'Kai only had a quick look. The whole time.'))
  }
}
function password(app: App) {
  push(app, 'pass', tr('Passwort ändern', 'Change password'), (b) => {
    b.innerHTML = `<form class="ap-form"><label>${tr('Neues Passwort', 'New password')}<input type="text" maxlength="40" autocomplete="off"></label><p class="ap-err" role="status">${tr('Bitte kein echtes eingeben.', 'Please do not enter a real one.')}</p><button class="ap-main-btn">${tr('Ändern', 'Change')}</button></form>`
    const i = $<HTMLInputElement>('input', b)
    const p = $('.ap-err', b)
    const no = tr(['Zu kurz. Bitte etwas mit Gefühl.', 'Zu lang. Kai muss es sich auch merken.', 'Dieses Passwort benutzt schon Dieter.', 'Bitte mindestens 1 Finger verwenden.', 'Sehr gut. Fast zu gut. Bist du ein Mensch?'], ['Too short. Try something with feeling.', 'Too long. Kai has to remember it, too.', 'Dieter is already using that one.', 'Please include at least 1 finger.', 'Very good. Almost too good. Are you human?'])
    let k = 0
    $('form', b).onsubmit = (e) => {
      e.preventDefault()
      if (!i.value) return nudge(i, 'ap-no')
      if (k < no.length) return nope(), nudge(i, 'ap-no'), void (p.textContent = no[k++])
      ready()
      found('password', i)
      p.textContent = tr('Geändert. Wir haben es Mama geschickt, falls du es vergisst.', 'Changed. We sent it to Mama in case you forget.')
      i.value = ''
      i.placeholder = '•••••'
    }
  })
}
function devices(app: App) {
  push(app, 'devices', tr('Angemeldete Geräte', 'Signed-in devices'), (b) => {
    const list = tr([['Dieses hier', 'Aktiv. Glauben wir.'], ['Kühlschrank', 'Küche, seit Montag'], ['Omas Telefon', 'Mit Schnur'], ['Kais Keller', '312-mal gleichzeitig'], ['Ein Gerät von morgen', 'Letzte Aktivität: morgen']], [['This one', 'Active. We think.'], ['Fridge', 'Kitchen, since Monday'], ['Grandma’s phone', 'With a cord'], ['Kai’s cellar', '312 times at once'], ['A device from tomorrow', 'Last active: tomorrow']])
    const back = tr(['Du kannst dich nicht abmelden. Du bist noch dran.', 'Abgemeldet. Die Milch ist es noch nicht.', 'Oma hat sofort wieder angerufen.', '311 übrig. 312. 313.', 'Es wird sich morgen darüber ärgern.'], ['You cannot sign out. You are still holding it.', 'Signed out. The milk is not.', 'Grandma called straight back.', '311 left. 312. 313.', 'It will be annoyed about that tomorrow.'])
    b.innerHTML = `<div class="ap-list">${list.map(([n, s], i) => `<div class="ap-dev"><span>${n}<small>${s}</small></span><button data-i="${i}">${tr('Abmelden', 'Sign out')}</button></div>`).join('')}</div>`
    b.onclick = (e) => {
      const x = (e.target as Element).closest<HTMLElement>('[data-i]')
      if (!x) return
      tap()
      found('device-' + x.dataset.i, x)
      $('small', x.parentElement!).textContent = back[+x.dataset.i!]
    }
  })
}
/** Terms that go on for as long as somebody scrolls. */
function terms(app: App) {
  push(app, 'terms', tr('Nutzungsbedingungen', 'Terms of use'), (b) => {
    const says = tr(['Du darfst alles benutzen. Alles darf auch dich benutzen.', 'Bilder gehören dem, der zuerst gedrückt hat.', 'Finger über der 10. werden getrennt berechnet.', 'Bei Regen gelten dieselben Regeln, aber nasser.', 'Garnelen haften nicht. Sie kleben.', 'Wer das hier liest, bekommt nichts. Danke trotzdem.', 'Kündigungen bitte an Dieter.', 'Mit dem Weiterscrollen stimmst du dem Weiterscrollen zu.'], ['You may use everything. Everything may also use you.', 'Pictures belong to whoever pressed first.', 'Fingers beyond the 10th are charged separately.', 'The same rules apply in the rain, only wetter.', 'Shrimp are not liable. They are sticky.', 'Whoever reads this gets nothing. Thank you, though.', 'Please send cancellations to Dieter.', 'By continuing to scroll you agree to continue scrolling.'])
    b.innerHTML = `<div class="ap-terms"></div><button class="ap-main-btn ap-stick">${tr('Gelesen und verstanden', 'Read and understood')}</button>`
    const box = $('.ap-terms', b)
    let n = 0
    const add = () => {
      for (let i = 0; i < 6; i++) box.append(html(`<p><b>§ ${++n}</b> ${says[(n - 1) % says.length]}</p>`))
    }
    add()
    add()
    b.onscroll = () => {
      if (n < 600 && b.scrollTop + b.clientHeight > b.scrollHeight - 200) add()
      if (n > 40) found('termsdeep', box)
    }
    $('.ap-stick', b).onclick = (e) => {
      tap()
      found('terms', e.currentTarget as Element)
      note(app, b.scrollTop < 60 ? tr('Das waren 0,8 Sekunden. Du bist über dem Durchschnitt.', 'That took 0.8 seconds. You are above average.') : tr(`Du hast bis § ${n} gescrollt. Weiter ist Torben auch nicht gekommen.`, `You scrolled to § ${n}. Torben did not get any further.`), 2600)
    }
  })
}
async function goodbye(app: App) {
  const go = async (t: string, s: string, a: string[]) => ask(app, t, s, a)
  if (await go(tr('Konto löschen?', 'Delete account?'), tr('Deine 3 Follower wären dann allein.', 'Your 3 followers would be all alone.'), [tr('Löschen', 'Delete'), tr('Bleiben', 'Stay')])) return
  if (await go(tr('Wirklich?', 'Really?'), tr('Kai hat gerade angefangen, dich zu mögen.', 'Kai was just starting to like you.'), [tr('Löschen', 'Delete'), tr('Also gut', 'All right then')])) return
  const k = await go(tr('Letzte Frage', 'Last question'), tr('Wo würdest du denn hingehen?', 'Where would you even go?'), [tr('Raus', 'Outside'), tr('Ich weiß nicht', 'I do not know')])
  if (k < 0) return
  found('goodbye')
  boom()
  const w = frame(app).win
  w.classList.add('ap-dark')
  await wait(1700)
  w.classList.remove('ap-dark')
  ready()
  await ask(app, tr('Willkommen zurück!', 'Welcome back!'), k ? tr('Du hast 0,4 Sekunden gefehlt. Alle haben es gemerkt. Also Mama.', 'You were gone for 0.4 seconds. Everybody noticed. Well, Mama.') : tr(`Draußen sind gerade ${fmt(Math.max(0, 8.3e9 - game.online))} andere. Es war ihnen zu voll, dich auch noch.`, `There are ${fmt(Math.max(0, 8.3e9 - game.online))} others outside right now. They said they were full.`), ['Ok'])
}
/** Every word in the window turns into what a carp would say. For a moment. */
function blub(app: App) {
  const w = frame(app).main
  const old: [Text, string][] = []
  const it = document.createTreeWalker(w, NodeFilter.SHOW_TEXT)
  while (it.nextNode()) {
    const t = it.currentNode as Text
    if (t.data.trim()) (old.push([t, t.data]), (t.data = t.data.replace(/\p{L}{2,}/gu, (x) => (x[0] === x[0].toUpperCase() ? 'Blub' : 'blub'))))
  }
  void sfx('splat', 0.4)
  note(app, tr('Sprache: Karpfen', 'Language: carp'))
  void wait(4500).then(() => {
    for (const [t, s] of old) if (t.isConnected) t.data = s
    pop()
    note(app, line('blub', tr(['Karpfen wurde eingestellt. Zu ehrlich.', 'Horst hätte es so gelassen.'], ['Carp has been discontinued. Too honest.', 'Horst would have left it like that.'])))
  })
}
