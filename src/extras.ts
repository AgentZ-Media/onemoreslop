// AI features nobody asked for. One of them turns up when nothing else happens, does one useless thing and leaves again.
import { burp, heart, nope, plop, pop, ready, tap, thud } from './audio'
import { chatter } from './chats'
import { $, any, bump, game, has, html, icon, phone, speed, wait } from './kit'
import { tr } from './lang'
import { box, leave, put, type Spot } from './offers'

type Note = HTMLElement & { stay: (ms: number) => void }
let open: Note | undefined
let quiet = 0
const say = (text: string) => game.tell(text, 2600)

/** A little white card. It leaves by itself, but not while somebody plays with it. */
function note(title: string, inner: string, spots: Spot[] = ['tr', 'br', 'top']) {
  const e = html(`<aside class="of-note"><header>✨ ${title}<button class="of-off" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></header>${inner}</aside>`) as Note
  let until = 0
  e.stay = (ms) => (until = performance.now() + ms / speed)
  e.stay(11_000)
  e.addEventListener('pointerdown', () => e.stay(7000))
  $('.of-off', e).onclick = () => (tap(), shut(e))
  box.append(e)
  put(e, phone() ? ['top'] : spots)
  open = e
  ready()
  const watch = setInterval(() => {
    if (!e.isConnected) return clearInterval(watch)
    if (performance.now() > until || game.busy || game.paused || game.act > 1) shut(e)
  }, 250)
  return e
}
function shut(e: HTMLElement) {
  if (open !== e) return
  open = undefined
  quiet = performance.now()
  void leave(e)
}
const button = (t: string) => `<button class="of-do">${t}</button>`
/** The text on the button walks through a list, one press at a time. */
function steps(e: Note, list: string[], each?: (i: number) => void) {
  const b = $('.of-do', e)
  let i = 0
  b.onclick = () => {
    pop()
    b.textContent = list[i]
    bump(b, 'of-hop')
    each?.(i)
    if (++i >= list.length) (((b as HTMLButtonElement).disabled = true), e.stay(3200))
  }
}

const extras: { when?: () => boolean; run: () => void }[] = [
  // The scrollbar knows where you want to go.
  { run() {
    const bar = html(`<div class="of-bar" aria-hidden="true"><i>✨</i></div>`)
    const e = note(tr('KI im Scrollbalken', 'AI in the scrollbar'), `<p>${tr('Weiß vor dir, wohin du willst.', 'Knows where you want to go before you do.')}</p>`, ['tr'])
    e.append(html(button(tr('Scrollen lassen', 'Let it scroll'))))
    put(e, phone() ? ['top'] : ['tr'])
    box.append(bar)
    void (async () => { while (e.isConnected) await wait(300); void leave(bar) })()
    const go = () => (bar.classList.add('of-end'), thud())
    bar.onpointerdown = () => $('.of-do', e).click()
    steps(e, tr(['Für dich zu Ende gescrollt', 'Es war nichts dabei'], ['Scrolled to the end for you', 'There was nothing there']), go)
  } },
  // It already has an opinion.
  { run() {
    const e = note(tr('Auto-Meinung', 'Auto-Opinion'), `<button class="of-switch" role="switch" aria-checked="true"><i></i><span>${tr('An', 'On')}</span></button>`)
    const b = $('.of-switch', e)
    let n = 0
    b.onclick = () => {
      const on = n++ % 2 === 0
      b.classList.toggle('of-too', on)
      $('span', b).textContent = [tr('Auch an', 'Also on'), tr('An, aber leiser', 'On, but quieter'), tr('Du bist dafür', 'You are in favour')][(n - 1) % 3]
      tap()
      chatter('/img/bot.webp', tr('Du (automatisch)', 'You (automatic)'), any(tr(['Ich finde das gut.', 'Sehe ich genauso wie ich.', 'Dazu habe ich jetzt eine Meinung.'], ['I think this is good.', 'I agree with me here.', 'I now have views on this.'])))
    }
  } },
  // The buy button has been improved. The shop still works, and the price is back before anybody needs it.
  { when: () => !!document.querySelector('.deal:not(.gone) strong u'), run() {
    const b = $('.deal:not(.gone) strong')
    const e = note(tr('Kaufknopf mit KI verbessert', 'Buy button improved with AI'), `<p>${tr('Er drängt dich nicht mehr. Kaufen kannst du trotzdem.', 'It no longer pressures you. You can still buy.')}</p>${button(tr('Alter Preis bitte', 'Old price, please'))}`, ['tr', 'top'])
    let turn = 0
    const mood = (word: string) => {
      const mine = ++turn
      b.dataset.say = word
      b.classList.add('of-maybe')
      bump(b, 'of-hop')
      void wait(3400).then(() => mine === turn && b.classList.remove('of-maybe'))
    }
    mood(tr('Vielleicht?', 'Maybe?'))
    steps(e, tr(['Den echten', 'Den mit Zahlen', 'Danke'], ['The real one', 'The one with digits', 'Thank you']), (i) => (i < 2 ? mood(tr(['Eventuell', 'Na ja'], ['Possibly', 'Well…'])[i]) : (turn++, b.classList.remove('of-maybe'))))
    void (async () => { while (e.isConnected) await wait(300); b.classList.remove('of-maybe') })()
  } },
  // It shows where you are.
  { run() {
    const e = note(tr('KI-Cursor', 'AI cursor'), `<p>${tr('Beschriftet live, wo du bist.', 'Labels where you are, live.')}</p>`)
    const l = html('<b class="of-here"></b>')
    const words = tr(['Du bist hier', 'Immer noch hier', 'Jetzt eher hier', 'Hier war ich schon', 'Links von rechts', 'Verlaufen?'], ['You are here', 'Still here', 'Now more like here', 'Been here before', 'Left of right', 'Lost?'])
    let i = 0
    let from = [0, 0]
    const move = (ev: PointerEvent) => {
      if (!e.isConnected) return
      if (!l.isConnected) (document.body.append(l), (l.textContent = words[0]))
      if (Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) > 260) ((from = [ev.clientX, ev.clientY]), (l.textContent = words[++i % words.length]))
      l.style.translate = `${Math.min(innerWidth - 150, ev.clientX + 16)}px ${Math.min(innerHeight - 40, ev.clientY + 18)}px`
    }
    for (const k of ['pointermove', 'pointerdown'] as const) addEventListener(k, move)
    void (async () => { while (e.isConnected) await wait(300); removeEventListener('pointermove', move); removeEventListener('pointerdown', move); l.remove() })()
  } },
  // Shorter every time.
  { run() {
    const e = note(tr('Zusammenfassung', 'Summary'), `<p>${tr('Es gab einmal ein Internet. Dort zeigten sich Menschen gegenseitig ihr Mittagessen. Dann kam ich dazu.', 'Once there was an internet. People used it to show each other lunch. Then I joined.')}</p>${button(tr('Zusammenfassen', 'Summarise'))}`)
    const p = $('p', e)
    const short = tr(['Menschen zeigten Mittagessen. Dann ich.', 'Mittagessen. Ich.', 'Ich.'], ['People showed lunch. Then me.', 'Lunch. Me.', 'Me.'])
    steps(e, tr(['Noch kürzer', 'Auf den Punkt', 'Fertig'], ['Shorter', 'Get to the point', 'Done']), (i) => (p.textContent = short[i]))
  } },
  // What time is it?
  { run() {
    const now = () => new Date().toLocaleTimeString(tr('de', 'en-GB'), { hour: '2-digit', minute: '2-digit' })
    const e = note(tr('KI-Uhr', 'AI clock'), `<strong class="of-time">${tr('ungefähr jetzt', 'roughly now')}</strong>${button(tr('Genauer', 'More precise'))}`)
    const t = $('.of-time', e)
    steps(e, tr(['Noch genauer', 'Quelle?', 'Bitte sehr'], ['Even more precise', 'Source?', 'There you go']), (i) => (t.textContent = [tr('eben, plus eins', 'a moment ago, plus one'), tr('27:61 Uhr', '27:61'), now() + tr(' (geraten)', ' (guessed)')][i]))
  } },
  // Praise for pressing.
  { run() {
    const e = note(tr('Lob auf Knopfdruck', 'Praise on demand'), `<p>${tr('Wirkt nach 3 Anwendungen.', 'Takes effect after 3 doses.')}</p>${button(tr('Lob mich', 'Praise me'))}`)
    const nice = tr([`${game.made} Bilder. Das schafft sonst nur eine Maschine.`, 'Du drückst wie jemand mit 2 Händen.', 'Ich habe allen gesagt, dass es deine Idee war.'], [`${game.made} pictures. Only a machine could do that.`, 'You press like someone with 2 hands.', 'I told everyone it was your idea.'])
    steps(e, tr(['Noch mal', 'Mehr davon', 'Genug für heute'], ['Again', 'More', 'That will do']), (i) => (say(nice[i]), heart()))
  } },
  // It may have saved something.
  { run() {
    const e = note(tr('Magisches Speichern', 'Magic Save'), `<p>${tr('Speichert manchmal.', 'Saves sometimes.')}</p>${button(tr('Speichern', 'Save'))}`)
    steps(e, tr(['Gespeichert, glaube ich', 'Wo? Gute Frage', 'Es geht ihm dort besser'], ['Saved, I believe', 'Where? Great question', 'It is happier there']))
  } },
  // Agentic light switch. It makes a plan first.
  { run() {
    const e = note(tr('Agentischer Lichtschalter', 'Agentic light switch'), `<p>${tr('Plant das Licht selbstständig.', 'Plans the light on its own.')}</p>${button(tr('Licht aus', 'Lights off'))}`)
    const b = $<HTMLButtonElement>('.of-do', e)
    b.onclick = async () => {
      b.disabled = true
      for (const s of tr(['1/3 Schalter verstehen …', '2/3 Dunkelheit recherchieren …', '3/3 Ausführen …'], ['1/3 Understanding the switch …', '2/3 Researching darkness …', '3/3 Executing …'])) ((b.textContent = s), e.stay(8000), tap(), await wait(900))
      const d = html('<div class="of-dark"></div>')
      document.body.append(d)
      thud()
      await wait(1500)
      d.remove()
      thud()
      b.textContent = tr('Erledigt. War es vorher hell?', 'Done. Was it bright before?')
      e.stay(3500)
    }
  } },
  // It agrees with the whole page.
  { run() {
    const e = note(tr('Tiefes Nicken', 'Deep Nodding'), `<p>${tr('Stimmt dir zu, ohne zu fragen, worum es geht.', 'Agrees with you without asking what it is about.')}</p>${button(tr('Hab ich recht?', 'Am I right?'))}`)
    const nod = (n: number) => $('main').animate([{ translate: '0 0' }, { translate: `0 ${n}px`, easing: 'ease-in' }, { translate: '0 0' }, { translate: `0 ${n * 0.7}px` }, { translate: '0 0' }], { duration: 900 / speed })
    steps(e, tr(['Absolut. Wirklich?', 'Unbedingt. Sicher?', 'Mir ist schwindelig'], ['Absolutely. Really?', 'Definitely. Sure?', 'I feel dizzy']), (i) => nod(12 + i * 13))
  } },
  // Consent, automated.
  { run() {
    const e = note(tr('Cookies mit KI', 'Cookies with AI'), `<p>${tr('Ich habe <b>412</b> Cookies für dich angenommen.', 'I accepted <b>412</b> cookies on your behalf.')}</p>${button(tr('Alle ablehnen', 'Reject all'))}`)
    const n = $('b', e)
    steps(e, tr(['Abgelehnt. Fast', 'Bitte nicht noch mal', 'Danke, satt'], ['Rejected. Nearly', 'Please stop doing that', 'Full, thank you']), (i) => ((n.textContent = ['413', '977', '4.096'][i]), i === 2 && burp()))
  } },
  // The stars know best.
  { run() {
    const e = note(tr('Bewertung mit KI', 'AI rating'), `<p>${tr('Wie zufrieden bist du?', 'How satisfied are you?')}</p><div class="of-rate">${'<button>★</button>'.repeat(5)}</div>`)
    const all = [...e.querySelectorAll<HTMLButtonElement>('.of-rate button')]
    all.forEach((b, i) => (b.ariaLabel = `${i + 1}/5`))
    const paint = (n: number) => all.forEach((b, i) => b.classList.toggle('on', i < n))
    all.forEach((b, i) => {
      b.onpointerenter = () => all[0].disabled || paint(i + 1)
      b.onclick = async () => {
        paint(i + 1)
        all.forEach((x) => (x.disabled = true))
        await wait(450)
        for (let k = i + 1; k < 5; k++) (paint(k + 1), plop(k), await wait(170))
        $('p', e).textContent = i === 4 ? tr('Danke. Das hätte ich auch gesagt.', 'Thank you. That is what I put.') : tr(`Du meintest 5. ${i + 1} war ein Tippfehler.`, `You meant 5. ${i + 1} was a typo.`)
        e.stay(4200)
      }
    })
    $('.of-rate', e).onpointerleave = () => all[0].disabled || paint(0)
  } },
  // Suggested answers, no question.
  { run() {
    const e = note(tr('Antworten für dich', 'Replies for you'), `<div class="of-reply">${tr(['Ja', 'Ja!', 'Klingt gut'], ['Yes', 'Yes!', 'Sounds good']).map((t) => `<button>${t}</button>`).join('')}</div>`)
    e.querySelectorAll<HTMLElement>('.of-reply button').forEach((b) => (b.onclick = () => {
      heart()
      $('.of-reply', e).innerHTML = `<p>${tr('Gesendet an Mama, Chef und Torben.', 'Sent to Mum, your boss and Torben.')}</p>`
      say(tr('Freut mich. Worum ging es?', 'Lovely. What was it about?'))
      e.stay(4200)
    }))
  } },
  // Help for the help for the help.
  { run() {
    const e = note(tr('Copilot für deinen Copiloten', 'A copilot for your copilot'), `<div class="of-nest"><button>${tr('Brauchst du Hilfe?', 'Need help?')}</button></div>`)
    const words = tr(['Braucht er Hilfe?', 'Und der da?', 'Alles gut da drin?', 'Hallo?', '…'], ['Does it need help?', 'And that one?', 'All fine in there?', 'Hello?', '…'])
    let n = 0
    const grow = (b: HTMLElement) => (b.onclick = (ev) => {
      ev.stopPropagation()
      if (n >= words.length || b.nextElementSibling) return
      plop(5 - n)
      const c = html(`<div class="of-nest" style="scale:${0.9 - n * 0.03}"><button>${words[n++]}</button></div>`)
      b.after(c)
      grow($('button', c))
      put(e, phone() ? ['top'] : ['tr'])
      if (n === words.length) (say(tr('6 Assistenten. Keiner weiß, worum es geht.', '6 assistants. None of them knows what this is about.')), e.stay(4500))
    })
    grow($('.of-nest button', e))
  } },
  // Every answer makes two more.
  { run() {
    const e = note(tr('Kluge Benachrichtigungen', 'Smart notifications'), `<button class="of-bell">${icon.bell}<b>1</b></button><p>${tr('Du hast eine Benachrichtigung über Benachrichtigungen.', 'You have one notification about notifications.')}</p>`)
    let n = 1
    const b = $('.of-bell', e)
    b.onclick = () => {
      n = n * 2 + 1
      $('b', b).textContent = String(n)
      bump(b, 'of-ring')
      if (n < 60) return plop(Math.min(6, Math.log2(n)))
      nope()
      $('b', b).textContent = '0'
      $('p', e).textContent = tr('Ich habe alle für dich gelesen. Es ging um dich.', 'I read them all for you. They were about you.')
      b.onclick = null
      e.stay(4000)
    }
  } },
]
let order = extras.map((_, i) => i).sort(() => Math.random() - 0.5)
/** Runs one of them. Used by the test script, too. */
export function extra(i = order.find((k) => extras[k].when?.() ?? true) ?? 0) {
  order = [...order.filter((k) => k !== i), i]
  extras[i].run()
}
/** Called twice a second while nothing else wants the stage. `next` is the time of the next event. */
export function offhand(next: number) {
  const now = performance.now()
  if (!quiet) quiet = now
  // The assistant is talking already. One helper at a time.
  if (open || document.querySelector('.ka-say, .ka-list, .ka-set, .ka-sites') || !has('buch') || now - quiet < 24_000 / speed || next - now < 11_000 / speed) return
  extra()
}
/** Something bigger happened. The useless things wait. */
export const hold = () => (quiet = Math.max(quiet, performance.now() - 15_000 / speed))
