// What can be done on such a page. All of it works. None of it helps.
import { nope, plop, tap } from './audio'
import { bump, esc, html, phone, rnd, wait } from './kit'
import { tr } from './lang'
import { homepage, type Home, type Site } from './sites'

/** Somebody has gone through with something. `at` is where. */
type Used = (kind: string, at: DOMRect) => void

/** Cookie banner, chat, newsletter: whatever every page has. */
export function extras(el: HTMLElement, s: Site, used: Used, letter = false) {
  if (s.blank || el.querySelector('.wa-cookie')) return
  const cookie = html(`<div class="wa-cookie"><p>${tr('Wir verwenden Cookies. Welche, wissen wir auch nicht.', 'We use cookies. We don’t know which ones either.')}</p><button>${tr('Ja', 'Yes')}</button><button>${tr('Auch ja', 'Also yes')}</button></div>`)
  const more = tr(
    ['Danke. Das war der 1. von 3.', 'Dieser Hinweis verwendet ebenfalls Cookies.', 'Fast geschafft. Es gibt keinen Fortschritt.'],
    ['Thank you. That was number 1 of 3.', 'This notice also uses cookies.', 'Nearly there. There is no progress.'],
  )
  let k = 0
  cookie.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    tap()
    if (k === more.length) {
      used('cookie', b.getBoundingClientRect())
      cookie.remove()
      if (letter) void wait(1600).then(() => mail(el, used))
      return
    }
    cookie.firstElementChild!.textContent = more[k++]
    cookie.classList.toggle('wa-nudge')
  })
  const chat = html(`<div class="wa-chat"><div hidden><p>${tr(`Hallo! Ich bin der Assistent von ${esc(s.name)}. Ich weiß nichts, aber sofort.`, `Hi! I’m the ${esc(s.name)} assistant. I know nothing, instantly.`)}</p><button>${tr('Mensch sprechen', 'Talk to a human')}</button></div><button aria-label="Chat"><b>1</b></button></div>`)
  const [box, bubble] = [chat.children[0] as HTMLElement, chat.children[1] as HTMLElement]
  bubble.onclick = () => {
    box.hidden = !box.hidden
    bubble.innerHTML = box.hidden ? '' : '<i></i>'
    plop(3)
  }
  const human = box.querySelector('button')!
  const lines = tr(
    ['Gern. Ich verbinde Sie mit einem Menschen.', 'Hallo, hier ist ein Mensch. Ich bin auch der Assistent.', 'Der letzte Mensch hat um 17 Uhr Feierabend gemacht. 2025.'],
    ['Of course. Connecting you to a human.', 'Hello, this is a human. I am also the assistant.', 'The last human clocked off at 5 p.m. In 2025.'],
  )
  let j = 0
  human.onclick = () => {
    human.before(html(`<p>${lines[j++]}</p>`))
    plop(j)
    if (j < lines.length) return
    used('chat', human.getBoundingClientRect())
    human.remove()
  }
  el.append(cookie, chat)
}
/** The newsletter. No is an answer that leads to yes. */
function mail(el: HTMLElement, used: Used) {
  if (!el.isConnected || el.querySelector('.wa-mail')) return
  const box = html(`<div class="wa-mail"><form><h5>${tr('Nur noch 1 Sache', 'Just 1 more thing')}</h5><p>${tr('Unser Newsletter. Er kommt 365-mal im Jahr und handelt vom Newsletter.', 'Our newsletter. It comes 365 times a year and is about the newsletter.')}</p><input autocomplete="off" maxlength="60" placeholder="${tr('Ihre E-Mail', 'Your email')}" aria-label="${tr('Ihre E-Mail', 'Your email')}"><button>${tr('Ja, gern', 'Yes, please')}</button><button type="button" class="wa-no">${tr('Nein, ich mag keine Vorteile', 'No, I hate benefits')}</button></form></div>`)
  const [title, text, , yes, no] = [...box.firstElementChild!.children] as HTMLElement[]
  const asks = tr([['Wirklich nicht?', 'Nein, wirklich'], ['Er hat Gefühle.', 'Nein, trotzdem'], ['Letzte Chance.', 'Nein!']], [['Really not?', 'No, really'], ['It has feelings.', 'No, still'], ['Last chance.', 'No!']])
  let n = 0
  const end = () => {
    title.textContent = tr('Willkommen!', 'Welcome!')
    text.textContent = tr('Brief 1 von 365 ist unterwegs. Wir hatten Ihre Adresse schon.', 'Letter 1 of 365 is on its way. We already had your address.')
    box.querySelector('input')!.remove()
    no.remove()
    yes.textContent = tr('Danke. Glaube ich', 'Thanks. I think')
    yes.onclick = (e) => (e.preventDefault(), tap(), used('mail', yes.getBoundingClientRect()), box.remove())
  }
  box.querySelector('form')!.onsubmit = (e) => (e.preventDefault(), plop(5), end())
  no.onclick = () => {
    nope()
    if (n === asks.length) return end()
    title.textContent = asks[n][0]
    no.textContent = asks[n++][1]
    bump(box, 'wa-shy')
  }
  el.append(box)
}
/** Every button does something. */
export function wire(el: HTMLElement, s: Site, used: Used, alive: () => boolean) {
  const answers = tr(['Wird gestartet …', 'Sie sind auf der Warteliste', 'Platz 1 von 1', 'Bitte warten. Auf nichts.'], ['Starting …', 'You’re on the waitlist', 'Position 1 of 1', 'Please hold. For nothing.'])
  let k = 0
  const to = (n: string) => el.querySelector(n === '0' ? '.wa-page ul' : `[data-at="${n}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const link = t.closest<HTMLElement>('[data-go]')
    if (!alive()) return
    if (link) return (tap(), to(link.dataset.go!))
    const b = t.closest('button')
    if (!b) return
    if (b.dataset.plan) {
      plop(2)
      if (b.dataset.plan === '2') return to('3')
      b.textContent = tr('Gehört Ihnen', 'It is yours')
      b.closest('div')!.classList.add('wa-mine2')
    } else if (b.matches('.wa-go, nav button')) {
      tap()
      const n = (k = Math.min(k + 1, answers.length)) - 1
      el.querySelector('.wa-go')!.textContent = s.blank ? tr('Auch ja', 'Also yes') : answers[n]
    } else if (b.matches('.wa-more')) {
      plop(rnd(6))
      el.querySelector('figure')?.classList.toggle('wa-spin')
    }
  })
  el.addEventListener('keydown', (e) => {
    const go = (e.target as HTMLElement).dataset.go
    if (go && e.key === 'Enter' && alive()) to(go)
  })
  const form = el.querySelector<HTMLFormElement>('.wa-form form')
  if (!form) return
  let sent = 0
  form.onsubmit = (e) => {
    e.preventDefault()
    const name = (form.elements.namedItem('n') as HTMLInputElement).value.trim() || tr('Mensch', 'human')
    const lines = tr(
      [`Danke, ${name}. Ihre Anfrage wurde von einer anderen Website gelesen.`, 'Ihr persönlicher Preis: auf Anfrage.', 'Sie haben den Preis erneut angefragt. Er ist dadurch gestiegen.'],
      [`Thank you, ${name}. Your request was read by another website.`, 'Your personal price: on request.', 'You asked for the price again. That made it go up.'],
    )
    const p = html('<p class="wa-reply"></p>')
    p.textContent = lines[sent++]
    form.after(p)
    plop(sent + 2)
    const b = form.querySelector('button')!
    if (sent === 1) used('form', b.getBoundingClientRect())
    b.textContent = tr('Noch mal anfragen', 'Ask again')
    if (sent === lines.length) form.remove()
  }
}

const squeak = tr(
  ['Blub.', 'Finger weg, der ist noch heiß.', 'Tuuut.', 'Nehmen Sie eine. Nehmen Sie 2.', 'Hannelore sagt danke.', 'Wuff.', 'Glas 41 klappert.', 'Es knarzt.', 'Mohrle schläft. Bitte leiser klicken.'],
  ['Blub.', 'Hands off, it’s still hot.', 'Toot.', 'Take 1. Take 2.', 'Hannelore says thank you.', 'Woof.', 'Jar 41 is rattling.', 'It creaks.', 'Mohrle is asleep. Please click more quietly.'],
)
/** A page made by a person, open and working. */
export function lively(h: Home) {
  const { el, tick } = homepage(h)
  const n = Number(h.id[1])
  el.querySelector<HTMLElement>('.wa-foto')!.onclick = (e) => {
    const f = e.currentTarget as HTMLElement
    f.querySelector('.wa-squeak')?.remove()
    f.append(html(`<span class="wa-squeak">${squeak[n]}</span>`))
    plop(n)
  }
  const notes = tr(['War hier. Schöne Seite.', 'War noch mal hier.', 'Bin immer noch hier. Hier ist es ruhig.'], ['Was here. Lovely page.', 'Came back.', 'Still here. It’s quiet here.'])
  let k = 0
  const sign = el.querySelector<HTMLElement>('.wa-sign')
  if (sign)
    sign.onclick = () => {
      const p = html(`<p class="wa-mine"><b>${tr('Sie, eben:', 'You, just now:')}</b>${notes[k++]}</p>`)
      sign.before(p)
      tap()
      if (k === notes.length) sign.remove()
      const doc = el.querySelector('.wa-doc')!
      doc.scrollBy({ top: Math.max(0, p.getBoundingClientRect().bottom - doc.getBoundingClientRect().bottom + 70), behavior: 'smooth' })
    }
  const midi = el.querySelector<HTMLElement>('.wa-midi')
  if (midi)
    midi.onclick = async () => {
      // Every voice the choir has, one after the other.
      for (const t of [3, 5, 7, 8, 7, 5, 3, 3]) {
        plop(t)
        await wait(210)
      }
    }
  return { el, tick }
}
/** The pictures lying around in the first area listen to the whole document and would take a click meant for a website. */
export const mine = (el: HTMLElement) => ['pointerdown', 'click'].forEach((n) => el.addEventListener(n, (e) => e.stopPropagation()))
/** Around a page: close it, and look at it with nothing else on the screen. */
export function frame(el: HTMLElement, home: HTMLElement, shut: () => void) {
  const box = html(`<div class="wa-open"></div>`)
  mine(box)
  const bar = html(`<div class="wa-tools"><button class="wa-wide" aria-label="${tr('Vollbild', 'Full screen')}"><i></i></button><button class="wa-x" aria-label="${tr('Schließen', 'Close')}"><i></i></button></div>`)
  const [wide, x] = [...bar.children] as HTMLButtonElement[]
  el.querySelector('.wa-title .wa-x')?.remove()
  ;(el.querySelector('.wa-title') ?? el).append(bar)
  box.append(el)
  const full = (on: boolean) => {
    box.classList.toggle('wa-full', on)
    ;(on ? document.body : home).append(box)
  }
  wide.onclick = () => (plop(4), full(!box.classList.contains('wa-full')))
  x.onclick = shut
  box.onclick = (e) => e.target === box && shut()
  full(phone())
  return box
}
