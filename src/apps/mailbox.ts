// Messages. The people of the story live in mail.ts, a few strangers live here. Both look the same from outside.
import { heart, nope, plop, pop, ring, shush, speak, tap } from '../audio'
import type { App } from '../comment'
import { $, bump, decided, esc, game, gift, html, phone, rnd, rule, save, speed, wait } from '../kit'
import { icon } from './icons'
import { tr } from '../lang'
import { answer, folk, inbox, met, onMail, unread, type Chat, type Msg, type Who as Folk } from '../mail'
import { hello, reply, strangers, type Stranger } from './lines'
import { recent } from './recent'
import { cover, found, frame, hold, kept, line, note, push, seen, type Frame, times } from './shell'
import { mine as breaths, voiceOf, voices } from './voices'
import { card, isFolk, type Id } from './who'

const mic = '🎤 '
const clock = () => new Date().toLocaleTimeString(tr('de', 'en'), { hour: '2-digit', minute: '2-digit' })
const all: Folk[] = ['mama', 'horst', 'torben', 'nele', 'oma', 'kai', 'marlene', 'kevin', 'rita', 'voss']
const open = () => strangers().filter((s) => s.id !== 'general' || game.made > 40 || kept().talk.general)
const waiting = () => open().filter((s) => !kept().talk[s.id] && s.id !== 'support')
/** Everything nobody has read yet. */
export const count = () => unread() + waiting().length
/** Called whenever the number of unread messages may have changed. */
const ears: (() => void)[] = []
export const onCount = (f: () => void) => void ears.push(f)
const recount = () => ears.forEach((f) => f())

const chatOf = (who: Folk): Chat => {
  let c = inbox().find((x) => x.who === who)
  if (!c) inbox().push((c = { who, msgs: [], unread: 0 }))
  return c
}
const heads = (id: Id) => {
  const c = card(id)
  return `<img class="face" alt="" src="${c.face}"${c.or ? ` data-or="${c.or}"` : ''}>`
}
type View = { app: App; key: string; add: (m: Msg) => void; ask: () => void; dots: (on: boolean) => void }
const views = new Set<View>()
const watching = (key: string) => [...views].filter((v) => v.key === key && frame(v.app).pages.at(-1)?.id === 'chat:' + key)

// ---------------------------------------------------------------- the list
export const titles: Record<App, string> = { buch: 'Chats', kram: tr('Nachrichten', 'Messages'), tick: tr('Postfach', 'Inbox') }
export function inboxInto(app: App, body: HTMLElement) {
  const draw = () => {
    const list = inbox()
    const known = all.filter(met)
    const rest = known.filter((w) => !list.some((c) => c.who === w))
    const last = (m?: Msg) => (m ? `${m.me ? tr('Du: ', 'You: ') : ''}${m.pic ? tr('Bild gesendet', 'Sent a picture') : esc(m.text)}` : '')
    const row = (key: string, face: string, name: string, text: string, news: number, when: string) =>
      `<button class="ap-row${news ? ' ap-new' : ''}" data-chat="${key}"><span class="ap-on">${face}</span><span><b>${name}</b><small>${text}</small></span><em>${when}</em>${news ? `<u>${news}</u>` : ''}</button>`
    body.innerHTML = `<div class="ap-row-x ap-here">${known.slice(0, 7).map((w) => `<button data-chat="${w}"><span class="ap-on ap-green">${heads(w)}</span><small>${card(w).name}</small></button>`).join('')}</div>
      ${list.map((c) => row(c.who, heads(c.who), card(c.who).name, c.ask ? tr('Wartet auf deine Antwort', 'Waiting for your answer') : last(c.msgs.at(-1)) || folk[c.who].role, c.unread, c.unread ? tr('jetzt', 'now') : '')).join('')}
      ${open().map((s) => row(s.id, `<img class="face" alt="" src="${s.face}">`, s.name, last(kept().talk[s.id]?.at(-1)) || s.nodes.start.say.at(-1)!, waiting().includes(s) ? s.nodes.start.say.length : 0, '')).join('')}
      <h5>${tr('Du könntest auch mal schreiben', 'You could also write to')}</h5>
      ${rest.map((w) => row(w, heads(w), card(w).name, folk[w].role, 0, '')).join('')}
      <button class="ap-foot" data-end>${tr('Ende-zu-Ende verschlüsselt. Kai liest nur die Mitte.', 'End-to-end encrypted. Kai only reads the middle.')}</button>`
  }
  draw()
  body.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-chat], [data-end]')
    if (!b) return
    tap()
    if (b.dataset.chat) return chat(app, b.dataset.chat)
    found('crypt', b)
    b.textContent = line('crypt', tr(['Die Mitte war sehr schön. K.', 'Jetzt ist auch die Mitte verschlüsselt. Kai hat den Schlüssel.', 'Ende-zu-Ende verschlüsselt. Welches Ende, ist noch offen.'], ['The middle was lovely. K.', 'The middle is encrypted now, too. Kai has the key.', 'End-to-end encrypted. Which end is still being discussed.']))
  }
  ears.push(() => body.isConnected && draw())
}
export const inboxPage = (app: App) => push(app, 'inbox', titles[app], (b) => inboxInto(app, b))

// ---------------------------------------------------------------- one conversation
const words: Record<string, string> = { '🦐': tr('garnele', 'shrimp'), '❤️': '❤', '👍': tr('super', 'great'), '🔥': '…', '😂': '…', '🙏': '…', '🥀': '…', '🐟': tr('karpfen', 'carp') }
const only = (s: string) => /^[\p{Extended_Pictographic}\uFE0F\s]+$/u.test(s)
export function chat(app: App, key: string) {
  const story = isFolk(key)
  const other: Stranger | undefined = story ? undefined : strangers().find((s) => s.id === key)
  if (!story && !other) return
  const name = other?.name ?? card(key).name
  push(app, 'chat:' + key, `<button class="ap-who">${other ? `<img class="face" alt="" src="${other.face}">` : heads(key)}<span>${name}<small>${story ? tr('Gerade aktiv', 'Active now') : tr('Antwortet meistens', 'Usually replies')}</small></span></button>`, (body, page) => {
    body.classList.add('ap-chat', 'ap-chat-' + app)
    body.innerHTML = `<div class="ap-talk"></div><div class="ap-opts"></div><form class="ap-say"><button type="button" class="ap-pic" aria-label="${tr('Letztes Bild schicken', 'Send the latest picture')}">${icon.photo}</button><button type="button" class="ap-mic" aria-label="${tr('Sprachnachricht', 'Voice message')}">${icon.mic}</button><input aria-label="${tr('Nachricht', 'Message')}" placeholder="${tr('Nachricht …', 'Message…')}" maxlength="400" enterkeyhint="send" autocomplete="off"><button type="button" class="ap-smile" aria-label="Emoji">${icon.smile}</button><button type="button" class="ap-go" aria-label="${tr('Senden', 'Send')}">${app === 'kram' ? '❤️' : '👍'}</button></form>`
    const talk = $('.ap-talk', body)
    const opts = $('.ap-opts', body)
    const input = $<HTMLInputElement>('input', body)
    const go = $('.ap-go', body)
    const history = (): Msg[] => (story ? chatOf(key).msgs : (kept().talk[key] ??= []))
    const add = (m: Msg, quiet = false) => {
      talk.querySelector('.ap-dots')?.remove()
      talk.querySelector('.ap-seen')?.remove()
      talk.append(bubble(m))
      if (m.me) talk.append(html(`<small class="ap-seen">${tr('Zugestellt', 'Delivered')}</small>`))
      while (talk.children.length > 70) talk.firstElementChild!.remove()
      talk.scrollTop = 1e6
      if (!quiet) pop()
    }
    /** Small talk is kept with the conversation, but it is nobody's news. */
    const keep = (m: Msg) => {
      const h = history()
      h.push(m)
      if (h.length > 60) h.splice(0, h.length - 60)
      save()
      add(m)
    }
    const dots = (on: boolean) => {
      talk.querySelector('.ap-dots')?.remove()
      if (!on) return
      const s = talk.querySelector('.ap-seen')
      if (s) s.textContent = tr(`Gesehen ${clock()}`, `Seen ${clock()}`)
      talk.append(html(`<div class="ap-dots"><i></i><i></i><i></i></div>`))
      talk.scrollTop = 1e6
    }
    let turn = 0
    const theySay = async (list: Msg[]) => {
      const mine = ++turn
      for (const m of list) {
        await wait(500 + rnd(500))
        if (mine !== turn || !body.isConnected) return keepQuiet(list.slice(list.indexOf(m)))
        dots(true)
        await wait(Math.min(2600, 500 + m.text.length * 26) * (key === 'mama' || key === 'oma' ? 1.5 : 1))
        if (!body.isConnected) return keepQuiet(list.slice(list.indexOf(m)))
        keep(m)
      }
    }
    /** Whoever has left the room still gets the message. */
    const keepQuiet = (list: Msg[]) => (history().push(...list), save())
    const node = (id: string) => other!.nodes[id]
    const choices = () => {
      opts.replaceChildren()
      if (story) {
        const q = chatOf(key).ask
        if (!q) return
        for (const o of q.options) {
          const b = html(`<button>${esc(o.text)}${rule('meinung') && o.leads ? `<small>${esc(o.leads)}</small>` : ''}</button>`)
          b.onclick = () => {
            tap()
            found('answer', b)
            opts.replaceChildren()
            const back = !!o.reply
            // The same question may also wait as a note on the page.
            document.querySelector<HTMLElement>('.bt-asks .bt-x')?.click()
            answer(key, o.id)
            if (back) void wait(300).then(() => dots(true))
          }
          opts.append(b)
        }
      } else
        for (const [label, to] of node(kept().at[key] ?? 'start').go ?? []) {
          const n = node(to)
          const cost = n.pay && n.pay > 0 ? gift(n.pay) : 0
          const b = html(`<button>${label}${cost ? ` ${icon.heart}${cost.toLocaleString(tr('de', 'en'))}` : ''}</button>`)
          b.onclick = async () => {
            if (cost > game.likes) return nope(), note(app, tr('So viele Likes hast du nicht. Er auch nicht.', 'You do not have that many likes. Neither does he.'))
            tap()
            found(`${key}:${to}`, b)
            opts.replaceChildren()
            keep({ me: true, text: label })
            kept().at[key] = to
            if (cost) game.likes -= cost
            await theySay(n.say.map((text) => ({ text })))
            if (n.pay && n.pay < 0) game.earn(gift(-n.pay), talk.lastElementChild!.getBoundingClientRect())
            if (body.isConnected) choices()
          }
          opts.append(b)
        }
      talk.scrollTop = 1e6
    }
    const send = (text: string, m: Msg = { me: true, text }) => {
      keep(m)
      if (m.pic) found('sendpic', input)
      else found('write', input)
      input.value = ''
      type()
      if (story) return void theySay([{ text: m.pic ? thanks(key) : reply(key, text.replace(/\p{Extended_Pictographic}\uFE0F?/gu, (x) => ' ' + (words[x] ?? '…'))) }])
      const n = node(kept().at[key] ?? 'start')
      void theySay([{ text: n.go ? line('stay', tr(['(Bitte eine der Antworten benutzen. Danke.)', '(Das steht hier nicht zur Auswahl.)', '(Schön geschrieben. Leider eine Umfrage.)'], ['(Please use one of the answers. Thank you.)', '(That is not one of the options.)', '(Beautifully put. Sadly, this is a survey.)'])) : line('over', tr(['👍', 'Wir haben doch schon alles gesagt.', '(gelesen)'], ['👍', 'I think we have said it all.', '(read)'])) }])
    }
    const type = () => {
      go.innerHTML = input.value.trim() ? icon.plane : app === 'kram' ? '❤️' : '👍'
      body.classList.toggle('ap-typed', !!input.value.trim())
    }
    input.oninput = type
    $('form', body).onsubmit = (e) => (e.preventDefault(), input.value.trim() && send(input.value.trim()))
    // The thumb grows for as long as it is held. Everybody has tried that once.
    let size = 0
    let growing = 0
    const stop = () => {
      clearInterval(growing)
      if (!size) return
      const n = size
      size = 0
      go.style.scale = ''
      if (n > 24) (plop(5), found('thumb', go), note(app, tr('Er ist geplatzt.', 'It burst.')))
      send((app === 'kram' ? '❤️' : '👍').repeat(n > 24 ? 9 : Math.max(1, Math.round(n / 4))))
    }
    go.onpointerdown = (e) => {
      e.preventDefault()
      if (input.value.trim()) return send(input.value.trim())
      size = 1
      clearInterval(growing)
      growing = window.setInterval(() => (size++, (go.style.scale = String(1 + size * 0.14)), size > 24 && stop()), 70)
    }
    go.onpointerup = go.onpointercancel = go.onpointerleave = stop
    go.onclick = (e) => e.detail === 0 && send(input.value.trim() || (app === 'kram' ? '❤️' : '👍'))
    page.off.push(() => clearInterval(growing))
    $('.ap-smile', body).onclick = () => {
      tap()
      const old = body.querySelector('.ap-emoji')
      if (old) return old.remove()
      const bar = html(`<div class="ap-emoji">${Object.keys(words).map((x) => `<button>${x}</button>`).join('')}</div>`)
      bar.querySelectorAll('button').forEach((b) => (b.onclick = () => (found('emoji' + b.textContent, b), send(b.textContent!))))
      $('.ap-say', body).before(bar)
    }
    $('.ap-pic', body).onclick = () => {
      const p = recent()[0]
      if (!p) return nope(), note(app, tr('Du hast noch kein Bild. Der rote Knopf hilft.', 'You have no picture yet. The red button helps.'))
      send('', { me: true, text: '', pic: p.src })
    }
    $('.ap-mic', body).onclick = async (e) => {
      const b = e.currentTarget as HTMLElement
      if (b.classList.contains('on')) return
      tap()
      b.classList.add('on')
      input.placeholder = tr('Nimmt auf … sag was', 'Recording… say something')
      await wait(1900)
      if (!body.isConnected) return
      b.classList.remove('on')
      input.placeholder = tr('Nachricht …', 'Message…')
      found('mic', b)
      keep({ me: true, text: mic + line('breath', breaths) })
      if (story) void theySay([{ text: mic + line('v-' + key, voices[key])[1] }])
      else void theySay([{ text: tr('(Kann gerade nicht hören.)', '(Cannot listen right now.)') }])
    }
    talk.onclick = (e) => {
      const b = (e.target as Element).closest<HTMLElement>('.ap-bub')
      if (!b) return
      const play = (e.target as Element).closest<HTMLElement>('.ap-play')
      if (play) return void listen(play)
      tap()
      const old = b.querySelector('time')
      if (old) old.remove()
      else b.append(html(`<time>${b.classList.contains('me') ? tr(`Gesendet ${clock()}. Gelesen: 2-mal.`, `Sent ${clock()}. Read twice.`) : tr(`Geschrieben ${clock()}. Vorher 4 Minuten gelöscht.`, `Written ${clock()}. Deleted for 4 minutes before that.`)}</time>`))
      found('bubbletime', b)
    }
    talk.ondblclick = (e) => mark((e.target as Element).closest<HTMLElement>('.ap-bub'), '❤️')
    hold(talk, '.ap-bub', (b) => {
      talk.querySelector('.ap-bar')?.remove()
      const bar = html(`<div class="ap-bar">${['❤️', '😂', '😮', '😢', '🦐', '👎'].map((x) => `<button>${x}</button>`).join('')}</div>`)
      bar.querySelectorAll('button').forEach((x) => (x.onclick = (ev) => (ev.stopPropagation(), bar.remove(), mark(b, x.textContent!))))
      b.append(bar)
      plop(4)
    })
    const mark = (b: HTMLElement | null, x: string) => {
      if (!b) return
      b.querySelector('.ap-mark')?.remove()
      b.append(html(`<i class="ap-mark">${x}</i>`))
      heart()
      found('mark', b)
      if (story && !b.classList.contains('me') && times('marked') % 3 === 1) void theySay([{ text: key === 'torben' ? tr('Nimm das da weg.', 'Take that off.') : key === 'kai' ? tr('Das klebt jetzt an mir. Danke.', 'That is stuck to me now. Thank you.') : key === 'mama' ? tr('Da ist was auf meiner Nachricht.', 'There is something on my message.') : tr('Was heißt das jetzt?', 'What does that mean now?') }])
    }
    const v: View = { app, key, add, ask: choices, dots }
    views.add(v)
    page.off.push(() => (views.delete(v), shush()))

    // What has been said before, and whoever has never written says hello.
    const before = history()
    before.slice(-40).forEach((m) => add(m, true))
    if (story) {
      const c = chatOf(key)
      c.unread = 0
      if (!before.length) void theySay([{ text: hello(key) }])
      choices()
    } else if (!before.length) void theySay(node('start').say.map((text) => ({ text }))).then(() => body.isConnected && choices())
    else choices()
    save()
    recount()
    if (!phone()) setTimeout(() => body.isConnected && input.focus({ preventScroll: true }), 260)
  }, {
    cls: 'ap-room',
    right: (() => {
      const b = html(`<button class="ap-call" aria-label="${tr('Anrufen', 'Call')}">${icon.phone}</button>`)
      b.onclick = () => (tap(), story ? call(app, key) : note(app, tr('Diese Nummer gibt es nur als Text.', 'This number only exists as text.')))
      return b
    })(),
  })
  const who = $('.ap-who', frame(app).win)
  if (who) who.onclick = () => (tap(), story ? toProfile(app, key) : note(app, tr('Dieses Profil ist noch im Koffer.', 'This profile is still in the suitcase.')))
}
/** Filled in by profile.ts, so that neither has to know the other. */
export let toProfile: (app: App, id: Id) => void = () => {}
export const setProfile = (f: typeof toProfile) => void (toProfile = f)

function thanks(who: Folk) {
  const mama = decided('mama')
  const t: Record<Folk, string[]> = {
    mama: mama === 'ja' ? tr(['Hast du das auch gemalt?? Du wirst immer besser!', 'Das kommt neben das andere.'], ['Did you paint this one as well?? You keep getting better!', 'This goes next to the other one.']) : tr(['Schön. Wer ist die Frau?', 'Das drucke ich aus.'], ['Lovely. Who is that woman?', 'I am printing this.']),
    horst: tr(['Hat das gebissen?', 'Wo ist da vorn?'], ['Did it bite?', 'Which end is the front?']),
    marlene: tr(['Der Schatten unten links ist von mir.', 'Oh. Ja. Hm. Hübsch ist nicht das Wort.'], ['The shadow at the bottom left is mine.', 'Oh. Yes. Hm. Pretty is not the word.']),
    torben: tr(['AI Slop.', 'AI Slop. Aber gut belichtet.'], ['AI slop.', 'AI slop. Well exposed, though.']),
    voss: tr(['Davon 1M Stück. Bis morgen.', 'Ich fühle nichts. Perfekt.'], ['Get me 1 million of these. By tomorrow.', 'I feel nothing. Perfect.']),
    rita: tr(['Das hängen wir ins Rathaus. Da ist noch ein Loch.', 'Ist das bei uns?'], ['We will hang that in the town hall. There is a hole there.', 'Is that here in town?']),
    nele: tr(['Oh! Da stimmt fast was!', 'Die Katze ist gegangen, als ich es aufgemacht habe.'], ['Oh! There is almost something right about it!', 'The cat left when I opened it.']),
    kevin: tr(['das hab ich heute 9.000-mal gesehen. von hinten', 'cool. es ist warm'], ['i saw that 9,000 times today. from behind', 'cool. it’s warm']),
    oma: tr(['Das bist ja du!', 'Schön. Ein Schiff.'], ['That is you!', 'Lovely. A ship.']),
    kai: tr(['Das kenne ich. Das bin ich.', 'Ich zeige es mir gleich.'], ['I know that one. That is me.', 'I will show it to myself.']),
  }
  return line('pic-' + who, t[who])
}
function bubble(m: Msg) {
  const side = m.me ? ' me' : ''
  if (m.pic) return html(`<div class="ap-bub ap-shot${side}"><img alt="" src="${m.pic}">${m.text ? `<p>${esc(m.text)}</p>` : ''}</div>`)
  if (m.text.startsWith(mic)) {
    const text = m.text.slice(mic.length)
    const v = voiceOf(text)
    return html(`<div class="ap-bub ap-voice${side}"><button class="ap-play" aria-label="${tr('Abspielen', 'Play')}" data-id="${v?.[0] ?? ''}" data-s="${v?.[2] ?? 2}">${icon.play}</button><span class="ap-wave">${Array.from({ length: 22 }, (_, i) => `<i style="height:${20 + Math.abs(Math.sin(i * 1.9 + text.length)) * 70}%"></i>`).join('')}</span><em>0:0${v?.[2] ?? 2}</em><p hidden>${esc(text)}</p></div>`)
  }
  return html(`<div class="ap-bub${side}${only(m.text) ? ' ap-big' : ''}"><span>${esc(m.text)}</span></div>`)
}
/** Plays a voice message. What was said stands under it afterwards. */
async function listen(b: HTMLElement) {
  const el = b.parentElement!
  if (el.classList.contains('on')) return shush()
  el.classList.add('on')
  found('voice', b)
  const s = Number(b.dataset.s) * 1000
  el.style.setProperty('--s', s / speed + 'ms')
  if (b.dataset.id) await Promise.all([speak(b.dataset.id, false, true), wait(s)])
  else await wait(s)
  el.classList.remove('on')
  $('p', el).hidden = false
}

// ---------------------------------------------------------------- calls
function call(app: App, who: Folk) {
  const c = card(who)
  const ends: Record<Folk, string> = {
    mama: tr('Mama hat abgehoben. Man sieht ein Ohr.', 'Mama picked up. You can see an ear.'),
    horst: tr('Mailbox. Man hört Wasser. Dann legt das Wasser auf.', 'Voicemail. You hear water. Then the water hangs up.'),
    marlene: tr('Sie geht ran, aber mit dem Pinsel.', 'She picks up, but with the brush.'),
    torben: tr('Abgelehnt nach 0,4 Sekunden. Rekord.', 'Declined after 0.4 seconds. A record.'),
    voss: tr('Er ruft gerade dich an. Beide besetzt.', 'He is calling you right now. Both lines busy.'),
    rita: tr('Sie sprechen mit dem Anrufbeantworter der Ente.', 'You have reached the duck’s answering machine.'),
    nele: tr('Die Katze ist rangegangen. Sie sagt nichts dazu.', 'The cat picked up. No comment.'),
    kevin: tr('Es klingelt in Server 4.', 'It is ringing inside server 4.'),
    oma: tr('Oma telefoniert gerade. Mit dir, sagt sie.', 'Grandma is on the phone right now. With you, she says.'),
    kai: tr('Ich war schon dran. Seit gestern.', 'I was already on the line. Since yesterday.'),
  }
  const el = html(`<div class="ap-ring">${`<img class="face" alt="" src="${c.face}" data-or="${c.or ?? ''}">`}<b>${c.name}</b><p>${tr('Es klingelt …', 'Ringing…')}</p><div><button data-do="mute">${icon.mic}<small>${tr('Stumm', 'Mute')}</small></button><button data-do="loud">${icon.sound}<small>${tr('Lauter', 'Louder')}</small></button><button class="ap-red" data-do="end">${icon.phone}<small>${tr('Auflegen', 'Hang up')}</small></button></div></div>`)
  const p = $('p', el)
  let bell = window.setInterval(ring, 1600 / speed)
  ring()
  const close = cover(app, el, () => clearInterval(bell))
  void wait(who === 'kai' ? 200 : who === 'torben' ? 900 : 3400).then(() => {
    clearInterval(bell)
    bell = 0
    if (!el.isConnected) return
    p.textContent = ends[who]
    el.classList.add('ap-there')
    pop()
    found('call-' + who, p)
  })
  el.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-do]')
    if (!b) return
    tap()
    if (b.dataset.do === 'end') return close()
    b.classList.toggle('on')
    p.textContent = b.dataset.do === 'mute' ? line('mute', tr(['Jetzt hörst du dich selbst nicht mehr.', 'Alle atmen auf.'], ['Now you cannot hear yourself any more.', 'Everybody relaxes.'])) : line('loud', tr(['Jetzt klingelt es auch nebenan.', 'LAUTER GEHT NICHT.'], ['Now it is ringing next door as well.', 'THIS IS AS LOUD AS IT GETS.']))
  }
}

// ---------------------------------------------------------------- news from the story
const news: ((c: Chat, m: Msg) => void)[] = []
/** Somebody has written, and nobody is looking at that conversation. */
export const onNews = (f: (c: Chat, m: Msg) => void) => void news.push(f)
function arrive(c: Chat, m: Msg) {
  const open = watching(c.who).some((v) => seen(v.app))
  if (open) c.unread = 0
  for (const v of views) if (v.key === c.who) (v.dots(false), v.add(m), v.ask())
  if (!open && !m.me) news.forEach((f) => f(c, m))
  recount()
}
onMail(arrive)
/** Small talk: arrives in the apps, but the story does not hear about it. */
export function whisper(who: Folk, text: string) {
  const c = chatOf(who)
  const m = { text }
  c.msgs.push(m)
  c.unread++
  arrive(c, m)
  save()
}
export function sendTo(who: Id, src: string) {
  if (!isFolk(who)) return
  const m = { me: true, text: '', pic: src }
  chatOf(who).msgs.push(m)
  for (const v of views) if (v.key === who) v.add(m)
  save()
  void wait(5000 + rnd(7000)).then(() => whisper(who, thanks(who)))
}
/** Shows a message at the top of a window whose owner is busy with something else. */
export function banner(f: Frame, c: Chat, m: Msg) {
  f.win.querySelector('.ap-banner')?.remove()
  const el = html(`<button class="ap-banner">${heads(c.who)}<span><b>${card(c.who).name}</b><small>${m.pic ? tr('Hat ein Bild geschickt', 'Sent a picture') : esc(m.text)}</small></span></button>`)
  el.onclick = () => (tap(), el.remove(), chat(f.app, c.who))
  f.win.append(el)
  bump(el, 'on')
  void wait(6500).then(() => el.remove())
}

