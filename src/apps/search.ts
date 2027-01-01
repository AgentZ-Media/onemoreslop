// Searching. It always finds something, because Kai makes what is missing. Only people get fewer.
import { nope, plop, tap } from '../audio'
import type { App } from '../comment'
import { $, any, esc, everybody, fmt, game, has, html, wait } from '../kit'
import { tr } from '../lang'
import { pages } from '../people'
import { icon } from './icons'
import { faceOf } from './menus'
import { photo, profile } from './profile'
import { found, kept, line, note, push, times } from './shell'
import { allPics, bots, card, everyone, gone, still, type Id } from './who'

const past = () => tr(['wie viele finger hat ein mensch', 'kann ein daumen traurig sein', 'mensch', 'garnele symptome', 'dieter waschmaschine', 'ist das ein hund oder ein berg'], ['how many fingers does a person have', 'can a thumb be sad', 'human', 'shrimp symptoms', 'dieter washing machine', 'is this a dog or a mountain'])
/** Questions that get one clear answer. */
const facts: [RegExp, () => string][] = [
  [/^(hilfe|help)/i, () => tr('Hilfe ist unterwegs. Sie hat 6 Finger.', 'Help is on its way. It has 6 fingers.')],
  [/finger/i, () => tr('Ein Mensch hat 10 Finger. Die Studie dazu wurde zurückgezogen.', 'A person has 10 fingers. The study has since been withdrawn.')],
  [/garnele|shrimp/i, () => tr('Garnele: 1 Ergebnis. Es ist alles.', 'Shrimp: 1 result. It is everything.')],
  [/kai|daumen|thumb/i, () => tr('Kai steht hinter dir. Das ist kein Suchergebnis.', 'Kai is standing behind you. This is not a search result.')],
  [/karpfen|carp/i, () => tr('Karpfen: 40 Jahre. Dein Handy: 2. Denk mal drüber nach.', 'Carp: 40 years. Your phone: 2. Think about it.')],
  [/torben/i, () => tr('Torben sucht auch nach Torben.', 'Torben is searching for Torben as well.')],
  [/wetter|weather/i, () => tr('Draußen: vorhanden.', 'Outside: available.')],
  [/liebe|love/i, () => tr('Liebe: ausverkauft. Ähnlich: Nudeln.', 'Love: sold out. Similar: noodles.')],
  [/porn|sex|nackt|naked|nude/i, () => tr('Wir haben einen Karpfen gefunden. Er ist bekleidet.', 'We found a carp. It is dressed.')],
  [/wahrheit|truth|echt|real/i, () => tr('Dazu gibt es 40.000 Meinungen, alle von heute 9:14 Uhr.', 'There are 40,000 opinions on that, all from 9.14 this morning.')],
  [/lösch|delete|kündig|exit|ausgang/i, () => tr('Der Ausgang ist da, wo du reingekommen bist. Es war ein Knopf.', 'The way out is the way you came in. It was a button.')],
  [/nudel|noodle|pasta/i, () => tr('Nudeln: noch 8 Minuten.', 'Noodles: 8 more minutes.')],
  [/^(hallo|hello|hi|hey)\b/i, () => tr('Hallo. Bisher hat hier noch nie jemand gegrüßt.', 'Hello. Nobody has ever said that in here.')],
  [/^\d+$/, () => tr('Schöne Zahl. Gehört leider schon Dr. Voss.', 'Nice number. Sadly it belongs to Dr. Voss.')],
]
export function search(app: App, flat = false, q0 = '') {
  push(app, 'search', tr('Suche', 'Search'), (b) => {
    b.innerHTML = `<form class="ap-find">${icon.search}<input type="search" maxlength="60" autocomplete="off" enterkeyhint="search" placeholder="${tr('Suchen', 'Search')}" aria-label="${tr('Suchen', 'Search')}"></form><div class="ap-hits"></div>`
    const i = $<HTMLInputElement>('input', b)
    const box = $('.ap-hits', b)
    const go = (q: string) => ((i.value = q), draw())
    const suggest = () => {
      const pics = allPics()
      box.innerHTML = `<h5>${tr('Zuletzt gesucht (nicht von dir)', 'Recent searches (not yours)')}</h5><div class="ap-list">${past().filter((p) => !kept().set['past-' + p]).map((p) => `<button data-q="${p}">${icon.search}<span>${p}</span><i data-x="${p}" role="button" aria-label="${tr('Entfernen', 'Remove')}">${icon.close}</i></button>`).join('')}</div>
        <h5>${tr('Entdecken', 'Explore')}</h5><div class="ap-grid ap-mosaic">${Array.from({ length: 12 }, (_, k) => (k % 5 === 2 ? still(k * 7 + pics.length) : pics[(k * 7) % pics.length].src)).map((s) => `<button data-pic="${s}"><img alt="" loading="lazy" src="${s}"></button>`).join('')}</div>`
    }
    const row = (id: Id, sub: string) => `<button data-who="${id}">${faceOf(id)}<span>${card(id).name}<small>${sub}</small></span></button>`
    let before = ''
    const draw = () => {
      const q = i.value.trim()
      if (!q) return (before = ''), suggest()
      const low = q.toLowerCase()
      const human = /^mens|^huma|^peop|^person/.test(low)
      if (human) {
        // Whoever looks for people finds fewer of them every time.
        const full = /^(mensch|human|people|person)/.test(low)
        const k = full && !/^(mensch|human|people|person)/.test(before) ? times('human') : (kept().n.human ?? 0)
        const left = Math.max(0, 6 - k)
        const alive = everyone().filter((w) => !gone(w) && w !== 'kai' && w !== 'user').slice(0, left)
        before = low
        box.innerHTML = `<p class="ap-lead"><b>${left ? tr(`${fmt(game.online || everybody())} Menschen`, `${fmt(game.online || everybody())} people`) : tr('0 Menschen in deiner Nähe', '0 people near you')}</b>${left ? tr(`${left} davon möchten gefunden werden.`, `${left} of them would like to be found.`) : tr('Der letzte hat das Licht ausgemacht. Meintest du: Garnele?', 'The last one turned off the lights. Did you mean: shrimp?')}</p><div class="ap-list ap-people">${alive.map((w, n) => row(w, tr(['atmet', 'atmet auch', 'war mal draußen', 'hat 10 Finger', 'blinzelt'], ['breathing', 'also breathing', 'has been outside', 'has 10 fingers', 'blinking'])[n % 5])).join('')}</div><button class="ap-main-btn ap-wide" data-again>${left ? tr('Weitersuchen', 'Keep looking') : tr('Garnele suchen', 'Search for shrimp')}</button>`
        if (full) found('human' + Math.min(k, 6), i)
        return
      }
      before = low
      const fact = facts.find(([t]) => t.test(q))?.[1]()
      const names = everyone().filter((w) => card(w).name.toLowerCase().includes(low)).slice(0, 5)
      const pg = pages.map((p, k) => [p[0], k] as const).filter(([p]) => p.toLowerCase().includes(low))
      const pics = allPics().filter((p) => p.wish.toLowerCase().includes(low)).slice(0, 6)
      const none = !names.length && !pg.length && !pics.length
      const n = Math.round(([...low].reduce((a, c) => a + c.charCodeAt(0), 0) * 40_000) / low.length)
      box.innerHTML = `${fact ? `<p class="ap-lead"><b>${fact}</b></p>` : ''}<div class="ap-list ap-people">${names.map((w) => row(w, gone(w) ? tr('Ist draußen', 'Is outside') : card(w).bio)).join('')}${pg.map(([, k]) => row('page:' + k, tr('Seite', 'Page'))).join('')}</div>${pics.length ? `<div class="ap-grid">${pics.map((p) => `<button data-pic="${p.src}"><img alt="" src="${p.src}"></button>`).join('')}</div>` : ''}
        ${none ? `<button class="ap-made" data-make><img alt="" src="${any(allPics()).src}"><span><b>${esc(q)}</b><small>${tr('Gab es noch nicht. Kai hat es gerade gemacht.', 'Did not exist. Kai has just made it.')}</small></span></button>` : ''}
        <button class="ap-foot" data-count>${tr(`${fmt(n)} Ergebnisse. ${has('bots') ? 'Alle' : 'Fast alle'} von Kai.`, `${fmt(n)} results. ${has('bots') ? 'All' : 'Nearly all'} of them by Kai.`)}</button>`
    }
    i.oninput = draw
    $('form', b).onsubmit = (e) => {
      e.preventDefault()
      if (!i.value.trim()) return nope(), note(app, line('nil', tr(['Du suchst nichts. Gefunden.', 'Nichts gesucht, nichts verloren.', 'Meintest du: noch eins?'], ['You searched for nothing. Found it.', 'Nothing searched, nothing lost.', 'Did you mean: one more?'])))
      found('searched', i)
      plop(3)
      i.blur()
    }
    box.onclick = (e) => {
      const at = (s: string) => (e.target as Element).closest<HTMLElement>(s)
      const x = at('[data-x]')
      if (x) {
        tap()
        kept().set['past-' + x.dataset.x] = 1
        found('forget', x)
        x.parentElement!.remove()
        return note(app, tr('Vergessen. Kai hat eine Kopie.', 'Forgotten. Kai has a copy.'))
      }
      const s = at('[data-q]')
      if (s) return tap(), found('pastq', s), go(s.dataset.q!)
      const p = at('[data-pic]')
      if (p) return tap(), photo(app, p.dataset.pic!, 'page:' + (p.dataset.pic!.length % 4))
      const w = at('[data-who]')
      if (w) return tap(), profile(app, w.dataset.who!)
      const again = at('[data-again]')
      if (again) {
        tap()
        if ((kept().n.human ?? 0) >= 6) return go(tr('garnele', 'shrimp'))
        before = ''
        box.innerHTML = `<div class="ap-dots ap-look"><i></i><i></i><i></i></div>`
        return void wait(900).then(draw)
      }
      const made = at('[data-make]')
      if (made) return tap(), found('made', made), photo(app, made.querySelector('img')!.getAttribute('src')!, 'kai', esc(i.value))
      const c = at('[data-count]')
      if (c) return tap(), found('pages', c), void (c.textContent = tr('Seite 2 hat noch nie jemand gesehen. Wir auch nicht.', 'Nobody has ever seen page 2. Neither have we.'))
    }
    draw()
    if (q0) go(q0)
    if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => b.isConnected && i.focus({ preventScroll: true }), 260)
  }, { flat })
}
/** A place to look a word up from anywhere. */
export const tagPage = (app: App, tag: string) => {
  push(app, 'tag:' + tag, '#' + tag, (b) => {
    const pics = allPics()
    const k = tag.length * 3
    b.append(html(`<div><p class="ap-lead"><b>#${esc(tag)}</b>${tr(`${fmt(40_000 * (tag.length + 1))} Beiträge. 1 Verfasser.`, `${fmt(40_000 * (tag.length + 1))} posts. 1 author.`)}</p><div class="ap-grid">${Array.from({ length: 9 }, (_, i) => pics[(k + i * 5) % pics.length].src).map((s) => `<button data-pic="${s}"><img alt="" src="${s}"></button>`).join('')}</div></div>`))
    b.onclick = (e) => {
      const p = (e.target as Element).closest<HTMLElement>('[data-pic]')
      if (p) (tap(), photo(app, p.dataset.pic!, bots[k % bots.length]))
    }
  })
  found('tag')
}
