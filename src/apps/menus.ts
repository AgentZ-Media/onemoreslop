// What comes up from below: sharing, the three dots, who liked it, reactions, reporting. The same in every app, only the colours change.
import { heart, nope, plop, pop, sfx, tap } from '../audio'
import type { App } from '../comment'
import { $, fmt, game, gift, has, html, rnd, wait } from '../kit'
import { tr } from '../lang'
import { shareUrl } from '../share'
import { sendTo, toProfile } from './mailbox'
import { icon } from './icons'
import { ask, found, frame, kept, line, note, nudge, sheet, times } from './shell'
import { bots, card, everyone, gone, type Id } from './who'

export type Thing = { src: string; by: Id; el?: HTMLElement }
export const faceOf = (id: Id) => {
  const c = card(id)
  return `<img class="face" alt="" src="${c.face}"${c.or ? ` data-or="${c.or}"` : ''}>`
}

// ---------------------------------------------------------------- sharing
export function share(app: App, x: Thing) {
  tap()
  const s = sheet(app, tr('Teilen', 'Share'), `<div class="ap-row-x ap-to">${(['mama', 'horst', 'oma', 'torben', 'nele', 'kai', 'marlene', 'kevin', 'rita', 'voss'] as Id[]).map((w) => `<button data-to="${w}">${faceOf(w)}<small>${card(w).name}</small></button>`).join('')}</div>
    <div class="ap-row-x ap-ways">${([['story', icon.plus, tr('In deine Story', 'Your story')], ['link', icon.link, tr('Link kopieren', 'Copy link')], ['print', icon.print, tr('Ausdrucken', 'Print')], ['all', icon.groups, tr('An alle', 'Everyone')], ['save', icon.save, tr('Speichern', 'Save')], ['back', icon.share, tr('Zurückteilen', 'Un-share')]] as const).map(([k, i, t]) => `<button data-way="${k}"><i>${i}</i><small>${t}</small></button>`).join('')}</div>`)
  s.el.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-to], [data-way]')
    if (!b) return
    if (b.dataset.to) {
      if (b.classList.contains('on')) return nudge(b), note(app, tr('Schon geschickt. 2-mal wäre aufdringlich. 3-mal wäre Mama.', 'Already sent. Twice would be pushy. 3 times would be Mama.'))
      b.classList.add('on')
      b.querySelector('small')!.textContent = tr('Gesendet', 'Sent')
      plop(3)
      found('to-' + b.dataset.to, b)
      return sendTo(b.dataset.to, x.src)
    }
    tap()
    found('way-' + b.dataset.way, b)
    const label = b.querySelector('small')!
    switch (b.dataset.way) {
      case 'story':
        kept().at.story = x.src
        label.textContent = tr('Ist drin', 'Added')
        return note(app, tr('In deiner Story. Mama hat sie schon gesehen.', 'It is in your story. Mama has seen it already.'))
      case 'link':
        void navigator.clipboard?.writeText(shareUrl('page', '')).catch(() => {})
        label.textContent = tr('Kopiert', 'Copied')
        return note(app, line('link', tr(['Kopiert. Der Link ist jetzt auch traurig.', 'Kopiert. 3 andere haben ihn auch.', 'Noch mal kopiert. Er wird davon nicht wärmer.'], ['Copied. The link misses you.', 'Copied. 3 other people have it as well.', 'Copied again. It does not get any warmer.'])))
      case 'print': {
        const page = html(`<div class="ap-paper"><img alt="" src="${x.src}"></div>`)
        frame(app).win.append(page)
        void sfx('scan', 0.5)
        await wait(2600)
        page.remove()
        return note(app, tr('Renate hat es schon am Kühlschrank.', 'Renate already has it on her fridge.'))
      }
      case 'all': {
        const n = Math.max(1, Math.floor(game.online))
        label.textContent = tr('Verschickt', 'Delivered')
        return note(app, tr(`Verschickt an ${fmt(n)} Menschen. Geöffnet: 1. Es war Mama.`, `Sent to ${fmt(n)} people. Opened by: 1. It was Mama.`), 3200)
      }
      case 'save': return keep(app, x.src), void (label.textContent = kept().saved.includes(x.src) ? tr('Gespeichert', 'Saved') : tr('Speichern', 'Save'))
      default:
        s.close()
        nudge(x.el, 'ap-shy')
        return note(app, tr('Zurückgeteilt. Niemand hat es je gesehen. Vor allem du nicht.', 'Un-shared. Nobody has ever seen it. Especially not you.'))
    }
  })
}
/** Puts a picture into the collection, or takes it out again. */
export function keep(app: App, src: string) {
  const list = kept().saved
  const i = list.indexOf(src)
  if (i >= 0) list.splice(i, 1)
  else list.unshift(src)
  list.length = Math.min(list.length, 60)
  note(app, i >= 0 ? tr('Nicht mehr gespeichert. Es merkt sich dich aber.', 'No longer saved. It remembers you, though.') : line('save', tr(['Gespeichert. Du wirst nie wieder hineinsehen.', 'Gespeichert, zu den anderen, die du nie ansiehst.', 'Gespeichert unter „Irgendwann“.'], ['Saved. You will never look at it again.', 'Saved, next to all the others you never open.', 'Saved to “Someday”.'])))
  return i < 0
}

// ---------------------------------------------------------------- the three dots
export function dots(app: App, x: Thing) {
  tap()
  const c = card(x.by)
  const s = sheet(app, '', `<div class="ap-list">${([
    ['why', icon.why, tr('Warum sehe ich das?', 'Why am I seeing this?')],
    ['less', icon.eyeoff, tr('Weniger davon anzeigen', 'Show less of this')],
    ['hide', icon.close, tr('Beitrag verbergen', 'Hide post')],
    ['bell', icon.bell, kept().set.bell ? tr('Glocke abstellen', 'Turn off the bell') : tr('Bei jedem Beitrag klingeln', 'Ring for every post')],
    ['who', icon.friends, tr(`Zum Profil von ${c.name}`, `View ${c.name}’s profile`)],
    ['report', icon.flag, tr('Melden', 'Report')],
  ] as const).map(([k, i, t]) => `<button data-k="${k}"${k === 'report' ? ' class="ap-bad"' : ''}>${i}<span>${t}</span></button>`).join('')}</div>`)
  s.el.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-k]')
    if (!b) return
    tap()
    found('dots-' + b.dataset.k, b)
    s.close()
    switch (b.dataset.k) {
      case 'why': return void (await ask(app, tr('Warum du das siehst', 'Why you are seeing this'), line('why', tr([
        'Du hast 1-mal kurz nicht weggesehen.', 'Menschen in deiner Nähe haben Augen.', 'Du hast 2019 „Hund“ gesagt. Das Telefon lag daneben.', 'Der Werbekunde hat 0,002 Likes dafür bezahlt. Sei stolz.', 'Wir wissen es auch nicht. Es hat sich selbst eingestellt.'],
        ['You once failed to look away for a moment.', 'People near you have eyes.', 'You said “dog” in 2019. Your phone was in the room.', 'An advertiser paid 0.002 likes for this. Be proud.', 'We do not know either. It hired itself.'])), [tr('Verstehe', 'I see'), tr('Verstehe nicht', 'I do not see')]))
      case 'less': return note(app, tr('Verstanden. Du bekommst jetzt mehr davon, aber kleiner.', 'Got it. You will now see more of this, but smaller.'))
      case 'bell':
        kept().set.bell = kept().set.bell ? 0 : 1
        return kept().set.bell ? (void sfx('pop'), note(app, tr('Es klingelt ab jetzt. Kai macht das mit dem Mund. Er hat keinen.', 'It will ring from now on. Kai does it with his mouth. He has none.'))) : note(app, tr('Glocke abgestellt. Sie steht jetzt im Keller.', 'Bell turned off. It lives in the cellar now.'))
      case 'who': return toProfile(app, x.by)
      case 'report': return void report(app, x)
      default: {
        if (!x.el) return note(app, tr('Verborgen. Du siehst es nur noch von hier aus.', 'Hidden. You can only see it from here now.'))
        const el = x.el
        const gap = html(`<div class="ap-hidden"><span>${tr('Beitrag verborgen. Er sieht dich weiterhin.', 'Post hidden. It can still see you.')}</span><button>${tr('Rückgängig', 'Undo')}</button></div>`)
        gap.querySelector('button')!.onclick = () => (pop(), el.classList.remove('ap-veiled'), gap.remove())
        el.classList.add('ap-veiled')
        el.prepend(gap)
      }
    }
  })
}
export async function report(app: App, x: Thing) {
  const why = tr(['Zu viele Finger', 'Zu wenige Finger', 'Es sieht mich an', 'Es gefällt mir und das ist mir peinlich', 'Das bin ich'], ['Too many fingers', 'Too few fingers', 'It is looking at me', 'I like it and I am ashamed', 'That is me'])
  const s = sheet(app, tr('Was stimmt nicht damit?', 'What is wrong with it?'), `<div class="ap-list">${why.map((w) => `<button><span>${w}</span></button>`).join('')}</div>`)
  s.el.querySelectorAll<HTMLElement>('.ap-list button').forEach((b, i) => (b.onclick = async () => {
    tap()
    s.close()
    found('report-' + i, b)
    const who = await ask(app, tr('Wen möchtest du melden?', 'Who would you like to report?'), '', [card(x.by).name, 'Kai', tr('Mich', 'Myself')])
    if (who < 0) return
    await ask(app, who === 2 ? tr('Danke für deine Ehrlichkeit.', 'Thank you for your honesty.') : tr('Danke. Wir haben dich gemeldet.', 'Thank you. We have reported you.'), who === 1 ? tr('Kai hat die Meldung geprüft. Kai darf bleiben.', 'Kai has reviewed your report. Kai may stay.') : who === 2 ? tr('Du bekommst 3 Tage Garnelen.', 'You get 3 days of shrimp.') : tr('Deine Meldung wurde von deiner Meldung geprüft.', 'Your report has been reviewed by your report.'), ['Ok'])
    times('reported')
  }))
}

// ---------------------------------------------------------------- who liked it
export function likers(app: App, n: number) {
  tap()
  found('likers')
  const human = has('bots') ? 1 : Math.max(1, Math.round(n * Math.min(1, game.online / 8.3e9) * 0.4))
  const alive = everyone().filter((w) => !gone(w))
  const list = (people: boolean): Id[] => people ? (has('bots') ? ['renate'] : alive.slice(0, 6 + rnd(4))) : [...(has('bots') ? [] : alive.sort(() => Math.random() - 0.5).slice(0, 7)), ...bots.slice(0, has('bots') ? 14 : 3)]
  const rows = (ids: Id[]) => ids.map((id) => `<button data-who="${id}">${faceOf(id)}<span>${card(id).name}<small>${has('kram') && id === 'kai' ? tr('Hat nie aufgehört', 'Never stopped') : ''}</small></span></button>`).join('')
  const s = sheet(app, `${fmt(n)} ${tr('Reaktionen', 'reactions')}`, `<div><div class="ap-seg"><button class="on">${tr('Alle', 'All')}</button><button>${tr(`Menschen ${fmt(human)}`, `Humans ${fmt(human)}`)}</button><button>${tr('Ernst gemeint', 'Sincere')}</button></div><div class="ap-list ap-people">${rows(list(false))}</div></div>`)
  const tabs = s.el.querySelectorAll<HTMLElement>('.ap-seg button')
  const box = $('.ap-people', s.el)
  tabs.forEach((t, i) => (t.onclick = () => {
    tap()
    tabs.forEach((o) => o.classList.toggle('on', o === t))
    found('likers-' + i, t)
    box.innerHTML = i < 2 ? rows(list(i === 1)) : `<button data-who="mama">${faceOf('mama')}<span>${card('mama').name}<small>${tr('Hat es auch so gemeint', 'Meant it, too')}</small></span></button>`
  }))
  box.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-who]')
    if (b) (s.close(), toProfile(app, b.dataset.who!))
  }
}

// ---------------------------------------------------------------- holding the like button
const moods = tr(
  [['👍', 'Gefällt mir'], ['❤️', 'Love'], ['😮', 'Wow'], ['😢', 'Traurig'], ['🦐', 'Garnele'], ['😐', 'Torben'], ['🫠', 'Schmilzt']],
  [['👍', 'Like'], ['❤️', 'Love'], ['😮', 'Wow'], ['😢', 'Sad'], ['🦐', 'Shrimp'], ['😐', 'Torben'], ['🫠', 'Melting']],
)
/** A row of moods above `at`. `done` gets the chosen one. */
export function react(app: App, at: HTMLElement, done: (mood: string, name: string) => void) {
  const f = frame(app)
  f.win.querySelector('.ap-moods')?.remove()
  const el = html(`<div class="ap-moods">${moods.map(([x, t], i) => `<button aria-label="${t}" style="--i:${i}">${x}<small>${t}</small></button>`).join('')}</div>`)
  f.win.append(el)
  const [w, a] = [f.win.getBoundingClientRect(), at.getBoundingClientRect()]
  el.style.top = Math.max(30, a.top - w.top - 58) + 'px'
  plop(4)
  const off = () => (el.classList.add('ap-off'), removeEventListener('pointerdown', out, true), void setTimeout(() => el.remove(), 180))
  const out = (e: Event) => !el.contains(e.target as Node) && off()
  setTimeout(() => addEventListener('pointerdown', out, true))
  el.querySelectorAll('button').forEach((b, i) => (b.onclick = (e) => {
    e.stopPropagation()
    off()
    found('mood-' + i, b)
    if (i === 4) void sfx('splat', 0.5)
    else if (i === 5) nope()
    else heart()
    done(...(moods[i] as [string, string]))
  }))
}

// ---------------------------------------------------------------- hearts
/** The big heart after a double press. */
export function love(app: App, x: number, y: number, what = icon.heart) {
  const f = frame(app)
  const r = f.win.getBoundingClientRect()
  const e = html(`<i class="ap-love">${what}</i>`)
  e.style.left = x - r.left + 'px'
  e.style.top = y - r.top + 'px'
  e.style.rotate = rnd(50) - 25 + 'deg'
  f.win.append(e)
  setTimeout(() => e.remove(), 900)
}
export const pay = (n: number, at: Element) => game.earn(gift(n), at.getBoundingClientRect())
