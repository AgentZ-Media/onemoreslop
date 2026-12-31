// What the machine wants for it: three pricing pages, each in the fashion of its period, and credits that count strange things.
import './offers.css'
import { buy, close, heart, nope, open, plop, pop, ready, speak, tap, thud } from './audio'
import { $, bump, esc, fmt, game, gift, html, icon, phone, speed, wait } from './kit'
import { lang, tr } from './lang'

export const box = $('#pop')
const body = document.body
/** A sentence that is not in data.ts. It is spoken as soon as somebody has recorded /say/<id>.mp3. */
export function talk(id: string, text: string, hold = 3600) {
  void speak(id, false)
  game.tell(text, hold)
}

// ---------------------------------------------------------------- places
export type Spot = 'tl' | 'tr' | 'bl' | 'br' | 'top' | 'knob' | 'mid'
/** Popups live between the numbers at the top and our name at the bottom. */
const safe = () => ({ l: 10, t: phone() ? 36 : 46, r: innerWidth - 10, b: innerHeight - 58 })
const placed = new Map<HTMLElement, Spot[]>()
/** Puts a popup where it covers the least of what matters, earlier spots first, and never outside of the page. */
export function put(e: HTMLElement, spots: Spot[]) {
  placed.set(e, spots)
  const s = safe()
  const [w, h] = [e.offsetWidth, e.offsetHeight]
  const k = $('#knob button').getBoundingClientRect()
  const [cx, r, b] = [(innerWidth - w) / 2, s.r - w - (phone() ? 0 : 14), s.b - h]
  const l = s.l + (phone() ? 0 : 14)
  const at: Record<Spot, number[]> = { tl: [l, s.t], tr: [r, s.t], bl: [l, b], br: [r, b], top: [cx, s.t], mid: [cx, (s.t + s.b - h) / 2], knob: [k.right + 14, k.top + (k.height - h) / 2] }
  const matter = [...document.querySelectorAll('#knob button, .deal.can, .likes, #reply p, .ka-kai, .ka-say')].map((x) => x.getBoundingClientRect())
  let best = [0, 0]
  let least = Infinity
  for (const [i, n] of spots.entries()) {
    const x = Math.max(s.l, Math.min(s.r - w, at[n][0]))
    const y = Math.max(s.t, Math.min(s.b - h, at[n][1]))
    const over = matter.reduce((a, m) => a + Math.max(0, Math.min(x + w, m.right) - Math.max(x, m.left)) * Math.max(0, Math.min(y + h, m.bottom) - Math.max(y, m.top)), i * 900)
    if (over < least) [least, best] = [over, [x, y]]
  }
  e.style.inset = `${best[1]}px auto auto ${best[0]}px`
  e.style.translate = 'none'
}
addEventListener('resize', () => {
  for (const [e, s] of placed) if (e.isConnected) put(e, s)
    else placed.delete(e)
})
export async function leave(e: HTMLElement) {
  placed.delete(e)
  e.classList.add('off')
  await wait(280)
  e.remove()
}
/** Takes the whole page. Always closed by `leave`; Escape presses whatever `way` says. */
export function veil(content: HTMLElement, way?: () => void) {
  const v = html('<div class="of-veil"></div>')
  v.append(content)
  box.append(v)
  const main = $('main')
  main.inert = true
  const key = (e: KeyboardEvent) => e.key === 'Escape' && v.isConnected && way?.()
  addEventListener('keydown', key)
  content.tabIndex = -1
  content.focus({ preventScroll: true })
  open()
  return async () => {
    removeEventListener('keydown', key)
    main.inert = false
    close()
    await leave(v)
  }
}

// ---------------------------------------------------------------- small habits of offers
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const pc = (n: number, d = 0) => n.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d }) + tr(' %', '%')
/** The button nobody is supposed to press steps aside, three times. Then it gives up. A press always counts. */
export function shy(b: HTMLElement, ok: string) {
  let n = 0
  const away = () => {
    if (n > 2) return
    n++
    pop()
    const x = [34, -46, 22][n - 1]
    b.style.translate = n > 2 ? '0 0' : `${x}px ${n % 2 ? 12 : -10}px`
    if (n > 2) b.textContent = ok
  }
  b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && away())
}
/** One explanation for everything that has a question mark. */
const tip = html('<div class="of-tip" role="tooltip" hidden></div>')
body.append(tip)
const explain = (e: Event) => {
  const t = e.target instanceof Element && e.target.closest<HTMLElement>('[data-tip]')
  tip.hidden = !t
  if (!t) return
  tip.textContent = t.dataset.tip!
  const r = t.getBoundingClientRect()
  tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'
  tip.style.top = (r.top > tip.offsetHeight + 50 ? r.top - tip.offsetHeight - 9 : r.bottom + 9) + 'px'
}
for (const k of ['pointerover', 'focusin', 'click'] as const) addEventListener(k, explain)
const why = (s: string) => `<button class="of-why" aria-label="${esc(s)}" data-tip="${esc(s)}">?</button>`
/** Likes are the only money here. */
function pay(share: number, plan: string) {
  const n = game.likes * share
  game.likes -= n
  body.dataset.plan = plan
  buy()
  return '−' + fmt(n)
}

/** Reading takes time, and the machine stood still. Nobody should fall behind because of that. */
const bonus = () => game.earn(gift(25), $('#knob').getBoundingClientRect())

// ---------------------------------------------------------------- first form, 2024: indigo
type Tier = { name: string; face: string; price: number; line: string; go: string; list: string[]; year: string[] }
/** "text|explanation". A leading minus is a feature you do not get. */
const tiers: Tier[] = tr(
  [
    { name: 'Gratis', face: '🌱', price: 0, line: 'Für alle, die Zeit haben.', go: 'Weiter warten', list: ['1 Bild', '4 Stunden warten', 'Fünf Finger|Pro Hand. Mehr war nicht drin.', '-SlopSense™', '-Gesehen werden'], year: ['1 Bild im Jahr', '4 Stunden warten, jährlich', 'Fünf Finger|Verteilt aufs Jahr.', '-SlopSense™', '-Weihnachten'] },
    { name: 'Plus', face: '⚡', price: 5, line: 'Für alle, die nicht warten können.', go: 'Plus holen', list: ['Alles aus Gratis', 'Dasselbe Bild, sofort', 'SlopSense™|Spürt, ob etwas Slop ist. Sagt es nicht.', 'Der 6. Finger', '-Mitgefühl'], year: ['Alles aus Gratis, 12-mal', 'Dasselbe Bild, jeden Monat', 'SlopSense™|Spürt es das ganze Jahr.', 'Der 6. Finger|Wird im März geliefert.', '-Mitgefühl'] },
    { name: 'Pro', face: '👑', price: 10, line: 'Für alle, die Pro sagen wollen.', go: 'Pro werden', list: ['Alles aus Plus, plus mehr Plus|Das Plus aus Plus, aber nochmal.', 'Dasselbe Bild, noch schneller', 'Der 7. Finger inklusive', 'Unbegrenzt*|Siehe *. Dort steht, wo die Grenze ist.', 'Mitgefühl (Beta)|Sagt „Oh nein“. In 14 Sprachen.'], year: ['Alles aus Plus, plus 12-mal Plus', 'Dasselbe Bild, schon letztes Jahr', 'Der 7. Finger inklusive|Muss im Dezember zurückgegeben werden.', 'Unbegrenzt**|Siehe **. Dort steht es auch nicht.', 'Mitgefühl (Beta)|Sagt „Oh nein“. Mit Verlängerung.'] },
    { name: 'Ultra', face: '🏢', price: 25, line: 'Für alle, die schon alles haben.', go: 'KI nach dem Preis fragen', list: ['Alles aus Pro, aber größer', 'Mensch in der Schleife|Er heißt Jens. Er möchte raus.', 'Halluzinationen in HD', 'Tokens für Tokens|Damit bezahlst du die Tokens.', 'KI-freier Modus|Auf Anfrage. Die Anfrage beantwortet die KI.'], year: ['Alles aus Pro, aber älter', 'Mensch in der Schleife|Jens hat jetzt Urlaub beantragt.', 'Halluzinationen in 4K', 'Tokens für Tokens für Tokens', 'KI-freier Modus|Sonntags.'] },
  ],
  [
    { name: 'Free', face: '🌱', price: 0, line: 'For people with time.', go: 'Keep waiting', list: ['1 picture', '4 hours of waiting', 'Five fingers|Per hand. That was the budget.', '-SlopSense™', '-Being seen'], year: ['1 picture a year', '4 hours of waiting, annually', 'Five fingers|Spread across the year.', '-SlopSense™', '-Christmas'] },
    { name: 'Plus', face: '⚡', price: 5, line: 'For people without time.', go: 'Get Plus', list: ['Everything in Free', 'The same picture, instantly', 'SlopSense™|Senses whether something is slop. Keeps it to itself.', 'The 6th finger', '-Empathy'], year: ['Everything in Free, 12 times', 'The same picture, every month', 'SlopSense™|Senses it all year round.', 'The 6th finger|Ships in March.', '-Empathy'] },
    { name: 'Pro', face: '👑', price: 10, line: 'For people who like saying Pro.', go: 'Go Pro', list: ['Everything in Plus, plus more Plus|The plus from Plus, but again.', 'The same picture, faster than that', '7th finger included', 'Unlimited*|See *. It says where the limit is.', 'Empathy (beta)|Says “oh no”. In 14 languages.'], year: ['Everything in Plus, plus 12 Pluses', 'The same picture, as of last year', '7th finger included|Must be returned in December.', 'Unlimited**|See **. It is not there either.', 'Empathy (beta)|Says “oh no”. Renews automatically.'] },
    { name: 'Ultra', face: '🏢', price: 25, line: 'For people who have everything.', go: 'Ask the AI for a price', list: ['Everything in Pro, but bigger', 'Human in the loop|His name is Jens. He would like to leave the loop.', 'Hallucinations in HD', 'Tokens for tokens|They pay for your tokens.', 'AI-free mode|On request. The request is handled by AI.'], year: ['Everything in Pro, but older', 'Human in the loop|Jens has asked for a holiday.', 'Hallucinations in 4K', 'Tokens for tokens for tokens', 'AI-free mode|On Sundays.'] },
  ],
)
/** Everybody has this table, so we have it too. "row|explanation|gratis|plus|pro|ultra", v is a check mark. */
const rows = tr(
  ['SlopSense™|Spürt, ob etwas Slop ist. Sagt es nicht.|–|v|v|vv', 'Mitgefühl (Beta)|Echte Anteilnahme, vorformuliert.|–|„Oh.“|„Oh nein.“|„Oh nein, Jens.“', 'Bilder im Monat|Ein Monat hat bei uns 28 Tage.|1|Unbegrenzt*|Unbegrenzt**|Unbegrenzt***', 'Finger pro Hand|Ab Werk.|5|6|7|nach Absprache', 'Mensch in der Schleife|Prüft jedes Bild. Darf nichts sagen.|–|–|Jens|Jens, auch nachts', 'Halluzinationen|Dinge, die nicht stimmen, in guter Auflösung.|SD|HD|4K|mit Geruch', 'Tokens für Tokens|Der Wechselkurs ändert sich beim Lesen.|–|1 : 1|1 : 0,8|1 : Gefühl', 'Tiefes Nicken|Die KI stimmt dir zu, sichtbar.|–|leicht|tief|bis zum Boden', 'Prioritäts-Warten|Du wartest, aber vor den anderen.|4 Std.|4 Std.|4 Std., vorne|4 Std., mit Keks', 'Antwort vom Support|Durchschnittlich in unter 0 Sekunden.|–|„Gute Frage!“|„Starke Frage!“|„Du hast recht!“', 'Zusammenfassung der Zusammenfassung|Kurz: kurz.|–|v|v|kurz: v', 'KI-freier Modus|Hieß früher „aus“.|–|–|–|v (geplant)', 'Kündigung|Wir vermissen dich jetzt schon.|jederzeit|jederzeit*|fast jederzeit|„Warum?“'],
  ['SlopSense™|Senses whether something is slop. Keeps it to itself.|–|v|v|vv', 'Empathy (beta)|Genuine concern, pre-written.|–|“Oh.”|“Oh no.”|“Oh no, Jens.”', 'Pictures per month|Our months have 28 days.|1|Unlimited*|Unlimited**|Unlimited***', 'Fingers per hand|Factory setting.|5|6|7|negotiable', 'Human in the loop|Checks every picture. May not comment.|–|–|Jens|Jens, nights too', 'Hallucinations|Things that are wrong, in good resolution.|SD|HD|4K|scented', 'Tokens for tokens|The rate changes while you read it.|–|1 : 1|1 : 0.8|1 : a feeling', 'Deep nodding|The AI agrees with you, visibly.|–|slight|deep|to the floor', 'Priority waiting|You wait, but ahead of the others.|4 hrs|4 hrs|4 hrs, up front|4 hrs, with a biscuit', 'Support replies|On average in under 0 seconds.|–|“Great question!”|“Powerful question!”|“You are right!”', 'Summary of the summary|In short: short.|–|v|v|in short: v', 'AI-free mode|Used to be called “off”.|–|–|–|v (planned)', 'Cancellation|We miss you already.|any time|any time*|nearly any time|“Why?”'],
)
const notes = tr(['* Bis 3.', '** Drei wovon, steht bei ***.', '*** Siehe *.'], ['* Up to 3.', '** For the unit, see ***.', '*** See *.'])
const faq = tr(
  ['Kann ich jederzeit kündigen?|Was ist schon jederzeit?', 'Was ist ein Credit?|Was glaubst du denn, was ein Credit ist?', 'Wem gehören meine Bilder?|Möchtest du das wirklich vor allen anderen besprechen?', 'Lernt die KI von meinen Daten?|Lernst du denn nichts von ihr?', 'Arbeiten bei euch echte Menschen?|Warum, suchst du jemanden?', 'Ist mein Geld sicher?|Welches Geld?'],
  ['Can I cancel any time?|What is time, really?', 'What is a credit?|What would you like a credit to be?', 'Who owns my pictures?|Do you really want to do this in front of everyone?', 'Does the AI learn from my data?|Have you learned nothing from it?', 'Do real people work there?|Why, are you looking for someone?', 'Is my money safe?|What money?'],
)
const firms = tr(['SYNERGON|Insolvent seit Dienstag', 'blōb|War ein Tippfehler', 'Rolfs Schuppen|Ist nur Rolf', 'nüll&amp;so|Meldet sich nicht', 'KRAWATT|Hat gekündigt. Per Anwalt'], ['SYNERGON|Bankrupt since Tuesday', 'blōb|Was a typo', 'Rolf’s Shed|It is just Rolf', 'null&amp;so|Not answering', 'KRAVATT|Cancelled. Via lawyer'])
const popular = tr(['Beliebt', 'Beliebter', 'Auch beliebt', 'Am beliebtesten', 'Noch beliebter', 'Beliebt (Beta)', 'Hier bin ich'], ['Popular', 'More popular', 'Also popular', 'Most popular', 'Even more popular', 'Popular (beta)', 'Over here'])
/** Every amount has the same answer. */
const enough = tr(
  ['Damit kannst du die Seite schließen. Du brauchst mehr.', 'Das reicht für eine Katze ohne Katze. Du brauchst mehr.', 'Das reicht für ein Bein. Du brauchst mehr.', 'Damit denkt die KI kurz an dich. Du brauchst mehr.', 'Fast. Du brauchst mehr.', 'Das hat Jens auch gedacht. Du brauchst mehr.', 'So viel hat keiner. Du brauchst mehr.'],
  ['That is enough to close this page. You need more.', 'That buys a cat without the cat. You need more.', 'That covers one leg. You need more.', 'The AI will briefly think of you. You need more.', 'Nearly. You need more.', 'That is what Jens thought. You need more.', 'Nobody has that many. You need more.'],
)
const check = '<svg class="of-check" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.500 10.500l3.700 3.700 7.300-8"/></svg>'
const item = (s: string) => {
  const [t, more] = s.replace(/^-/, '').split('|')
  return `<li class="${s[0] === '-' ? 'of-not' : ''}">${s[0] === '-' ? check.replace(/d="[^"]+/, 'd="M5.500 5.500l9 9M14.500 5.500l-9 9') : check}<span>${t}</span>${more ? why(more) : ''}</li>`
}

/** The free plan is over. Four offers, one picture. */
export async function pricing() {
  game.say('limit')
  game.paused = true
  const e = html(`<section class="of-price" aria-label="${tr('Preise', 'Pricing')}"><button class="of-x" disabled aria-label="${tr('Schließen', 'Close')}">3</button><div class="of-in">
    <header><button class="of-new">✨ <b>${tr('Neu', 'New')}</b> <span>${tr('Slop 2.0 ist da', 'Slop 2.0 is here')}</span> →</button>
    <h2>${tr('Einfache Preise für <em>jedes Problem, das wir haben</em>', 'Simple pricing for <em>every problem we have</em>')}</h2>
    <p>${tr('Dein Gratis-Kontingent ist aufgebraucht. Es war ein Bild.', 'You have used up your free quota. It was one picture.')}</p>
    <div class="of-cycle" role="group"><button class="on">${tr('Monatlich', 'Monthly')}</button><button>${tr('Jährlich', 'Annually')} <i>${tr('20 % sparen', 'save 20%')}</i></button></div></header>
    <div class="of-tiers"><b class="of-badge">${popular[0]}</b>${tiers.map((t, i) => `<article class="of-tier" data-i="${i}"><div class="of-top"><span>${t.face}</span><h3>${t.name}</h3></div><p>${t.line}</p><div class="of-cost"></div><button class="of-go">${t.go}</button><ul></ul></article>`).join('')}</div>
    <div class="of-dots">${'<i></i>'.repeat(4)}</div>
    <p class="of-small">${tr('Preise in Prozent deiner Likes. Kündbar per Brieftaube.', 'Prices are a percentage of your likes. Cancel any time by carrier pigeon.')}</p>
    <section class="of-trust"><h4>${tr('Vertraut von 3 Personen und diesen Firmen', 'Trusted by 3 people and these companies')}</h4><div>${firms.map((f) => `<button data-tip="${f.split('|')[1]}">${f.split('|')[0]}</button>`).join('')}</div></section>
    <section class="of-credits"><div><h4>${tr('Wie viele Credits brauchst du?', 'How many credits do you need?')}</h4><p>${tr('Ein Credit sind 0,4 Tokens. Ein Token ist ein Drittel Gedanke.', 'One credit is 0.4 tokens. One token is a third of a thought.')}</p></div><div><output><b>0</b> Credits</output><input type="range" min="0" max="100" value="12" aria-label="Credits"><p aria-live="polite"></p></div></section>
    <section class="of-all"><button class="of-more" aria-expanded="false">${tr('Alle Funktionen vergleichen', 'Compare all features')} <i>↓</i></button><div hidden><table><thead><tr><th></th>${tiers.map((t) => `<th>${t.name}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => {
      const [a, more, ...c] = r.split('|')
      return `<tr><th>${a}${why(more)}</th>${c.map((x) => `<td>${x.replace(/\bv+\b/, (v) => check.repeat(v.length)).replace(/\*+/, (s) => `<button class="of-star" data-n="${s.length}">${s}</button>`)}</td>`).join('')}</tr>`
    }).join('')}</tbody></table><div class="of-notes">${notes.map((n) => `<p>${n.replace(/\*+(?=\.)/, (s) => `<button class="of-star" data-n="${s.length}">${s}</button>`)}</p>`).join('')}</div></div></section>
    <section class="of-faq"><h4>${tr('Häufige Fragen', 'Frequently asked questions')}</h4>${faq.map((f) => `<details><summary>${f.split('|')[0]}<i></i></summary><p>${f.split('|')[1]}</p></details>`).join('')}</section>
    <figure class="of-quote"><img alt="" src="/crowd/a6.webp"><blockquote>★★★★★<br>${tr('„Ich wollte nur das Fenster schließen.“', '“I was only trying to close the window.”')}</blockquote><figcaption>Dieter Dieter, ${tr('Kunde seit eben', 'customer since just now')}</figcaption></figure>
  </div></section>`)
  const cards = [...e.querySelectorAll<HTMLElement>('.of-tier')]
  const grid = $('.of-tiers', e)
  const badge = $('.of-badge', e)
  let yearly = false
  let asked = false
  let hot = 2
  let hops = 0
  /** The badge is always on another card than you are. */
  const hop = (to: number) => {
    hot = to
    cards.forEach((c, i) => c.classList.toggle('of-hot', i === hot))
    badge.style.left = cards[hot].offsetLeft + cards[hot].offsetWidth / 2 + 'px'
    badge.textContent = popular[hops++ % popular.length]
  }
  const visit = (i: number) => {
    if (i !== hot) return
    hop([1, 2, 1, 2][i] === i ? (i + 1) % 4 : [1, 2, 1, 2][i])
    pop()
  }
  const fill = () =>
    cards.forEach((c, i) => {
      const t = tiers[i]
      const p = yearly ? t.price * 0.8 : t.price
      const secret = i === 3 && !asked
      $('.of-cost', c).innerHTML = secret
        ? `<strong class="of-ask">${tr('Auf Anfrage<br>der KI', 'On the AI’s<br>request')}</strong><small>${tr('Sie nennt gleich eine Zahl.', 'It will name a number.')}</small>`
        : `<strong>${yearly && p ? `<s>${pc(t.price)}</s>` : ''}${pc(p)}</strong><span>${tr('deiner Likes', 'of your likes')}<br>${yearly ? tr('im Monat, jährlich', 'a month, yearly') : tr('im Monat', 'a month')}</span><small>${!p ? tr('Heute und in vier Stunden', 'Today and in four hours') : yearly ? tr(`${pc(p * 12)} im Voraus`, `${pc(p * 12)} up front`) : tr('Heute: ', 'Today: ') + fmt((game.likes * p) / 100) + icon.heart}</small>`
      $('ul', c).innerHTML = (yearly ? t.year : t.list).map(item).join('')
    })
  fill()
  const [monthly, annual] = e.querySelectorAll<HTMLButtonElement>('.of-cycle button')
  const cycle = (y: boolean) => {
    yearly = y
    monthly.classList.toggle('on', !y)
    annual.classList.toggle('on', y)
    $('.of-cycle', e).classList.toggle('of-year', y)
    $('header p', e).textContent = y ? tr('Spare 20 %. Zahle dafür bis zu 240 % im Voraus.', 'Save 20%. Pay up to 240% up front to do so.') : tr('Dein Gratis-Kontingent ist aufgebraucht. Es war ein Bild.', 'You have used up your free quota. It was one picture.')
    tap()
    fill()
    cards.forEach((c, i) => void wait(i * 60).then(() => bump(c, 'of-flip')))
  }
  monthly.onclick = () => cycle(false)
  annual.onclick = () => cycle(true)
  let version = 0
  $('.of-new', e).onclick = () => {
    pop()
    $('.of-new span', e).textContent = [tr('Slop 2.1 ist da', 'Slop 2.1 is here'), tr('Slop 2.0 wird abgeschaltet', 'Slop 2.0 is being retired'), tr('Slop 3 ist fast da', 'Slop 3 is nearly here'), tr('Du bist zu langsam', 'You are too slow')][version++ % 4]
    bump($('.of-new', e), 'of-flip')
  }
  for (const [i, c] of cards.entries()) {
    c.onpointerenter = (ev) => ev.pointerType === 'mouse' && visit(i)
    c.addEventListener('focusin', () => visit(i))
    c.onpointermove = (ev) => {
      if (ev.pointerType !== 'mouse' || still) return
      const r = c.getBoundingClientRect()
      c.style.setProperty('--ry', ((ev.clientX - r.left) / r.width - 0.5) * 9 + 'deg')
      c.style.setProperty('--rx', (0.5 - (ev.clientY - r.top) / r.height) * 7 + 'deg')
    }
    c.onpointerleave = () => (c.style.removeProperty('--rx'), c.style.removeProperty('--ry'))
  }
  shy($('.of-go', cards[0]), tr('Na gut. Warten', 'Fine. Wait'))
  // On a phone the card in the middle is the one you look at.
  const dots = [...e.querySelectorAll('.of-dots i')]
  let rest = 0
  grid.onscroll = () => {
    const i = Math.max(0, Math.min(3, Math.round(grid.scrollLeft / ((grid.scrollWidth - grid.clientWidth) / 3 || 1))))
    dots.forEach((d, k) => d.classList.toggle('on', k === i))
    clearTimeout(rest)
    rest = window.setTimeout(() => visit(i), 260)
  }

  const range = $<HTMLInputElement>('.of-credits input', e)
  let scale = 1000
  const count = () => {
    const v = Number(range.value)
    range.style.setProperty('--v', v + '%')
    $('.of-credits output b', e).textContent = Math.round((v / 100) ** 2 * scale).toLocaleString(lang)
    $('.of-credits p[aria-live]', e).textContent = enough[Math.min(enough.length - 1, Math.floor((v / 100) * enough.length))]
  }
  range.oninput = count
  // The end of the scale is never the end.
  range.onchange = () => {
    if (Number(range.value) < 97) return
    scale *= 10
    range.value = '38'
    count()
    plop(3)
    bump($('.of-credits', e), 'of-flip')
    $('.of-credits p[aria-live]', e).textContent = tr('Wir haben die Skala verlängert. Du brauchst mehr.', 'We extended the scale. You need more.')
  }
  count()
  const more = $('.of-more', e)
  more.onclick = () => {
    const t = more.nextElementSibling as HTMLElement
    t.hidden = !t.hidden
    more.setAttribute('aria-expanded', String(!t.hidden))
    tap()
    if (!t.hidden) more.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  e.addEventListener('click', (ev) => {
    const s = (ev.target as Element).closest<HTMLElement>('.of-star')
    if (!s) return
    const line = e.querySelectorAll<HTMLElement>('.of-notes p')[Number(s.dataset.n) - 1]
    line.scrollIntoView({ behavior: 'smooth', block: 'center' })
    bump(line, 'of-lit')
    tap()
  })
  e.querySelectorAll('summary').forEach((s) => s.addEventListener('click', () => tap()))

  let off = async () => {}
  const k = await new Promise<number>((ok) => {
    const shut = $<HTMLButtonElement>('.of-x', e)
    off = veil(e, () => shut.disabled || ok(-1))
    hop(2)
    if (phone()) grid.scrollLeft = cards[1].offsetLeft - (grid.clientWidth - cards[1].offsetWidth) / 2
    // Like every advert: the way out needs a moment.
    void (async () => {
      for (let i = 3; i; i--) ((shut.textContent = String(i)), await wait(1000))
      shut.disabled = false
      shut.innerHTML = icon.close
      ready()
    })()
    shut.onclick = () => ok(-1)
    cards.forEach((c, i) => {
      const b = $<HTMLButtonElement>('.of-go', c)
      b.onclick = async () => {
        if (i === 3 && !asked) {
          b.disabled = true
          b.textContent = tr('Sieht sich dein Konto an …', 'Looking at your account …')
          await wait(1500)
          asked = true
          b.disabled = false
          b.textContent = tr('Das ist fair', 'That is fair')
          fill()
          bump($('.of-cost', c), 'of-lit')
          heart()
          c.querySelector('p')!.textContent = tr('Nur für dich. Alle anderen zahlen 4 %.', 'Just for you. Everyone else pays 4%.')
          return
        }
        ok(i)
      }
    })
  })
  const plan = k > 0 ? tiers[k].name : ''
  const share = k > 0 ? Math.min(1, (tiers[k].price * (yearly ? 9.6 : 1)) / 100) : 0
  if (plan) {
    const b = $('.of-go', cards[k])
    const had = game.likes
    b.innerHTML = pay(share, plan) + icon.heart
    b.classList.add('of-paid')
    thud()
    await wait(1100)
    // Twelve months at once are more than anybody has. The bank says no, the machine keeps its usual share.
    if (yearly) void wait(5200).then(() => ((game.likes += had * share - (had * tiers[k].price) / 100), buy(), talk('of-bank', tr(`Deine Bank hat ${pc(tiers[k].price * 9.6)} abgelehnt. Sie hat gelacht. Du zahlst doch monatlich.`, `Your bank declined ${pc(tiers[k].price * 9.6)}. It laughed. You are paying monthly after all.`), 5200)))
  }
  await off()
  if (!plan) {
    const later = html(`<div class="of-later"><h2>${tr('Vier Stunden später', 'Four hours later')}</h2><p>${tr('Es hat sich nichts verändert.', 'Nothing has changed.')}</p></div>`)
    box.append(later)
    await wait(2100)
    await leave(later)
  }
  game.paused = false
  game.tell(plan ? tr(`Willkommen bei ${plan}. Der Knopf heißt jetzt anders.`, `Welcome to ${plan}. The button has a longer name now.`) : tr('Danke fürs Warten. Es war nicht nötig.', 'Thank you for waiting. It was not necessary.'), 4200)
  if (game.store.credits === undefined) game.store.credits = 14
}

// ---------------------------------------------------------------- second form, 2025: neon
const taken = tr(
  ['Sofort|War inklusive. Ist jetzt ein Erlebnis.|2', 'Der 7. Finger|Er ist noch da. Er darf nur nicht mehr mitmachen.|1', 'Das Wort auf dem Knopf|Kommt sonst per Post.|1'],
  ['Instantly|Used to be included. Now it is an experience.|2', 'The 7th finger|Still around. No longer allowed to join in.|1', 'The word on the button|Otherwise sent by mail.|1'],
)
/** The plan has a new name. It does less, and the price rises for as long as somebody looks at it. */
export async function renewal() {
  game.paused = true
  const old = body.dataset.plan || tiers[0].name
  const e = html(`<section class="of-neon" aria-label="${tr('Neuer Preis', 'New price')}"><div class="of-orb"></div><div class="of-in">
    <header><p class="of-over"><i></i>Live · ${tr('Preise', 'Pricing')} v2-final-final</p><h2>${tr('Kein Abo. Keine Grenzen. <em>Nur Rechnungen.</em>', 'No plans. No limits. <em>Just invoices.</em>')}</h2><p>${tr(`„${old}“ heißt jetzt „Go“. Es kann weniger, dafür kostet es mehr.`, `“${old}” is now called “Go”. It does less, and to make up for that it costs more.`)}</p></header>
    <div class="of-live"><p class="of-over">${tr('Preis in diesem Moment', 'Price at this moment')}</p><strong></strong><svg viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><path/></svg><p>${tr('Er steigt, solange du hinsiehst.', 'It goes up for as long as you look at it.')}</p><button class="of-eye"><img alt="" src="/cut/eye.webp"><span><b>${tr('Augen zu', 'Close your eyes')}</b>${tr('gedrückt halten', 'press and hold')}</span></button></div>
    <div class="of-taken"><p class="of-over">${tr('Aus deinem Tarif entfernt', 'Removed from your plan')}</p>${taken.map((t, i) => {
      const [a, b, c] = t.split('|')
      return `<button role="switch" aria-checked="false"><u>0${i + 1}</u><span><b>${a}</b>${b}</span><em>+${pc(Number(c))}</em><i></i></button>`
    }).join('')}</div>
    <footer><button class="of-go">${tr('Preis einfrieren', 'Freeze the price')} →</button><button class="of-down">${tr('Downgrade für 3 %', 'Downgrade for 3%')}</button><dl><div><dt>99,9 %</dt><dd>Vibes</dd></div><div><dt>3</dt><dd>${tr('Nutzer', 'users')}</dd></div><div><dt>0</dt><dd>${tr('Bugs, die wir kennen', 'bugs we know of')}</dd></div></dl></footer>
  </div><div class="of-lid" aria-hidden="true"><p>${tr('Er denkt, du bist weg.', 'It thinks you have left.')}</p></div></section>`)
  if (lang === 'en') $('dt', e).textContent = '99.9%'
  let price = 12
  let shut = false
  const line = [12]
  const show = () => {
    $('.of-live strong', e).innerHTML = `${pc(price, 1).replace(/\s/, '\u202f')} <i class="${line.at(-1)! < line.at(-2)! ? 'of-fall' : ''}">${line.at(-1)! < line.at(-2)! ? '▼' : '▲'}</i>`
    const [lo, hi] = [Math.min(...line) - 0.4, Math.max(...line) + 0.4]
    $('.of-live path', e).setAttribute('d', 'M' + line.map((v, i) => `${((i / Math.max(1, line.length - 1)) * 300).toFixed(1)} ${(66 - ((v - lo) / (hi - lo)) * 60).toFixed(1)}`).join('L'))
  }
  const move = (d: number) => {
    price = Math.max(4, Math.min(29, price + d))
    line.push(price)
    if (line.length > 40) line.shift()
    show()
  }
  show()
  const clock = setInterval(() => move(shut ? -0.7 : 0.1 + Math.random() * 0.2), 420 / speed)
  const eye = $('.of-eye', e)
  const lids = (on: boolean) => {
    if (on === shut) return
    shut = on
    e.classList.toggle('of-shut', on)
    if (on) thud()
    else tap()
  }
  eye.onpointerdown = (ev) => (eye.setPointerCapture(ev.pointerId), lids(true))
  eye.onpointerup = eye.onpointercancel = eye.onblur = () => lids(false)
  eye.onkeydown = (ev) => (ev.key === ' ' || ev.key === 'Enter') && (ev.preventDefault(), lids(true))
  eye.onkeyup = () => lids(false)
  eye.oncontextmenu = (ev) => ev.preventDefault()
  e.querySelectorAll<HTMLElement>('[role=switch]').forEach((s, i) => {
    let sure = false
    const [name, , add] = taken[i].split('|')
    s.onclick = () => {
      const on = s.getAttribute('aria-checked') === 'true'
      if (on && !sure) {
        sure = true
        nope()
        $('span', s).innerHTML = `<b>${tr('Sicher?', 'Are you sure?')}</b>${tr(`Rückgabe kostet auch ${pc(1)}.`, `Returning it costs ${pc(1)} too.`)}`
        return
      }
      s.setAttribute('aria-checked', String(!on))
      $('span', s).innerHTML = on ? `<b>${name}</b>${tr('Zurückgegeben. Es sagt nichts dazu.', 'Returned. It has no comment.')}` : `<b>${name}</b>${tr('Willkommen zurück. Es war nie weg.', 'Welcome back. It never left.')}`
      sure = false
      if (on) tap()
      else ready()
      move(on ? 1 : Number(add))
    }
  })
  const [go, down] = [$('.of-go', e), $('.of-down', e)]
  shy(down, tr('Na gut. Downgrade', 'Fine. Downgrade'))
  let off = async () => {}
  const k = await new Promise<number>((ok) => {
    off = veil(e, () => ok(1))
    go.onclick = () => ok(0)
    down.onclick = () => ok(1)
  })
  clearInterval(clock)
  const b = k ? down : go
  b.style.translate = ''
  b.innerHTML = pay(k ? 0.03 : price / 100, k ? 'Lite' : 'Go') + icon.heart
  b.classList.add('of-paid')
  await wait(1200)
  await off()
  game.paused = false
  bonus()
  talk(k ? 'of-lite' : 'of-go', k ? tr('Downgrade erfolgreich. Du bekommst weniger. Du merkst es nicht.', 'Downgrade complete. You get less. You will not notice.') : tr(`Eingefroren bei ${pc(price, 1)}. Er taut morgen wieder auf.`, `Frozen at ${pc(price, 1)}. It thaws tomorrow.`), 4400)
}

// ---------------------------------------------------------------- third form, 2026: cream, with feelings
/** Leaving is possible. It takes five pages and somebody cries. */
export async function farewell() {
  game.paused = true
  const e = html(`<section class="of-cream" aria-label="${tr('Dein Abo', 'Your subscription')}"><figure><img alt="" src="/web/s7.webp"><figcaption>${tr('Abb. 1: Ruhe', 'Fig. 1: Calm')}</figcaption></figure><div class="of-page"></div></section>`)
  const page = $('.of-page', e)
  const off = veil(e)
  /** One page of the letter. Resolves with the button that was pressed. */
  const letter = (n: number, title: string, text: string, answers: string[]) => {
    page.innerHTML = `<p class="of-step">${n} / 5</p><h2>${title}</h2><p>${text}</p><div class="of-pick">${answers.map((a) => `<button>${a}</button>`).join('')}</div>`
    bump(page, 'of-turn')
    return new Promise<number>((ok) => page.querySelectorAll('button').forEach((b, i) => (b.onclick = () => (tap(), ok(i)))))
  }
  const stay = async () => {
    const n = pay(0.19, tr('Zuhause', 'Home'))
    await letter(5, tr('Schön, dass du <em>bleibst.</em>', 'So glad you are <em>staying.</em>'), tr(`${n} Likes wurden achtsam abgebucht.`, `${n} likes were mindfully withdrawn.`), [tr('Danke, glaube ich', 'Thank you, I think')])
    await off()
    talk('of-home', tr('Dein Tarif heißt jetzt Zuhause. Ausziehen kostet extra.', 'Your plan is now called Home. Moving out costs extra.'), 4200)
  }
  const leaveIt = async () => {
    if ((await letter(1, tr('Wir haben dein Abo <em>überdacht.</em>', 'We have <em>rethought</em> your plan.'), tr('Viele von euch haben sich weniger gewünscht. Ab heute bekommst du weniger. Dafür kostet es 19 %.', 'Many of you asked for less. From today, you get less. It costs 19%.'), [tr('Dankbar annehmen', 'Accept with gratitude'), tr('Kündigen', 'Cancel')])) === 0) return stay()
    await letter(2, tr('Schade. Woran lag es <em>bei dir?</em>', 'A pity. What was wrong <em>with you?</em>'), tr('Deine Antwort hilft uns, dich besser zu verstehen als du.', 'Your answer helps us understand you better than you do.'), tr(['Es war zu gut', 'Es war zu günstig', 'Ich verdiene das nicht'], ['It was too good', 'It was too cheap', 'I do not deserve it']))
    if ((await letter(3, tr('Ein Geschenk, <em>zum Abschied.</em>', 'A gift, <em>before you go.</em>'), tr('Bleib einen Monat umsonst. Das kostet nur 19 %.', 'Stay for one month, free. It is only 19%.'), [tr('Geschenk annehmen', 'Accept the gift'), tr('Kein Geschenk, bitte', 'No gift, please')])) === 0) return stay()
    // The last button has to be held. While it is held, things are said.
    void letter(4, tr('Dann halt <em>fest.</em>', 'Then hold <em>on.</em>'), tr('Drei Sekunden gedrückt halten, um zu gehen.', 'Hold the button for three seconds to leave.'), [tr('Gehen', 'Leave')])
    const b = $('.of-pick button', page)
    b.classList.add('of-hold')
    b.innerHTML = `<i></i><span>${b.textContent}</span>`
    $('.of-pick', page).after(html('<img class="of-rose" alt="" src="/cut/rose.webp">'))
    const pleas = tr(['Dein 7. Finger packt seine Sachen.', 'Er hat nur einen kleinen Koffer.', 'Er dreht sich noch mal um.'], ['Your 7th finger is packing.', 'It only has a small suitcase.', 'It is looking back once more.'])
    await new Promise<void>((ok) => {
      let held = 0
      let down = false
      let last = performance.now()
      const tick = setInterval(() => {
        const now = performance.now()
        held = Math.max(0, held + (down ? 1 : -2) * (now - last) * speed)
        last = now
        b.style.setProperty('--h', String(Math.min(1, held / 3000)))
        if (down) $('.of-page > p:nth-of-type(2)', e).textContent = pleas[Math.min(2, Math.floor(held / 1000))]
        if (held < 3000) return
        clearInterval(tick)
        ok()
      }, 40)
      b.onpointerdown = (ev) => (b.setPointerCapture(ev.pointerId), (down = true))
      b.onpointerup = b.onpointercancel = b.onblur = () => (down = false)
      b.onkeydown = (ev) => (ev.key === ' ' || ev.key === 'Enter') && (ev.preventDefault(), (down = true))
      b.onkeyup = () => (down = false)
      b.oncontextmenu = (ev) => ev.preventDefault()
    })
    plop(0)
    pay(0.12, tr('(gekündigt)', '(cancelled)'))
    await letter(5, tr('Du bist <em>frei.</em>', 'You are <em>free.</em>'), tr('Dein neuer Tarif heißt „Gekündigt“. Er kostet 12 % im Monat.', 'Your new plan is called “Cancelled”. It is 12% a month.'), [tr('Endlich', 'At last')])
    await off()
    talk('of-frei', tr('Du hast gekündigt. Alles bleibt, wie es ist.', 'You have cancelled. Everything stays the same.'), 4200)
  }
  await leaveIt()
  game.paused = false
  bonus()
}

// ---------------------------------------------------------------- credits
const costs = tr(['Gucken', 'Blinzeln', 'Nachdenken', 'Nicht nachdenken', 'Vorfreude', 'Diese Anzeige', 'Luft', 'Zählen der Credits', 'Zinsen', 'Kurz gezögert'], ['Looking', 'Blinking', 'Thinking', 'Not thinking', 'Anticipation', 'This label', 'Air', 'Counting credits', 'Interest', 'Hesitating'])
const forever = tr(['Unbegrenzt*', '* bis Dienstag', '* außer heute', '* pro Leben', '* solange du nicht hinsiehst'], ['Unlimited*', '* until Tuesday', '* except today', '* per lifetime', '* unless you look'])
let pill: HTMLElement | undefined
let nextCost = 0
let spent = 0
let empty = false
const left = () => game.store.credits as number
const count = () => (pill!.innerHTML = left() < 0 ? `✦ <b>${forever[0]}</b>` : `✦ <b>${left()}</b> ${left() === 1 ? 'Credit' : 'Credits'}`)
function spend(what = costs[spent % costs.length]) {
  if (!pill || left() <= 0) return
  spent++
  nextCost = performance.now() + (5200 + Math.random() * 3600) / speed
  game.store.credits = left() - 1
  count()
  bump(pill, 'of-tick')
  pill.append(html(`<i>−1 ${what}</i>`))
  const gone = pill.querySelectorAll('i')
  void wait(1700).then(() => gone.forEach((x) => x.remove()))
  pop()
}
/** The pill sits next to the button; on phones there is no room, so it stands beside the GitHub cat. */
function follow() {
  if (!pill) return
  if (phone()) return void (pill.style.inset = 'auto 48px 9px auto')
  const k = $('#knob button').getBoundingClientRect()
  pill.style.inset = `${k.top + k.height / 2 - 17}px auto auto ${k.right + 14}px`
}
/** Called twice a second during act 1. True while the credits have something to say. */
export function credits() {
  if (game.store.credits === undefined || !game.made) return
  if (!pill) {
    pill = html('<button class="of-pill"></button>')
    count()
    let n = 0
    pill.onclick = () => {
      if (left() < 0) return void (tap(), ($('b', pill).textContent = forever[++n % forever.length]))
      spend(tr('Credits ansehen', 'Viewing credits'))
    }
    $('#stage').addEventListener('pointerenter', () => performance.now() > nextCost - 2500 && spend(costs[0]))
    body.append(pill)
    nextCost = performance.now() + 5000 / speed
    addEventListener('resize', follow)
    // In act 2 nobody pays per look any more.
    const watch = setInterval(() => {
      if (game.act < 2 && !game.last) return
      clearInterval(watch)
      removeEventListener('resize', follow)
      pill?.remove()
      pill = undefined
      delete game.store.credits
    }, 300)
  }
  follow()
  if (left() > 0 && performance.now() > nextCost && !game.paused) spend()
  if (left() === 0 && !empty && !game.busy && !game.paused) void broke()
}
/** Nothing left. Colours were not included. The machine goes on without them. */
async function broke() {
  empty = true
  game.busy = true
  const grey = html('<div class="of-grey"></div>')
  const hole = () => {
    const r = $('#knob button').getBoundingClientRect()
    grey.style.setProperty('--x', r.left + r.width / 2 + 'px')
    grey.style.setProperty('--y', r.top + r.height / 2 + 'px')
    grey.style.setProperty('--w', r.width / 2 + 'px')
  }
  hole()
  addEventListener('resize', hole)
  nope()
  body.append(grey)
  talk('of-farbe', tr('Deine Credits sind leer. Farben waren nicht inklusive.', 'You are out of credits. Colours were not included.'), 4200)
  await wait(2300)
  const e = html(`<div class="of-card"><h3>${tr('Farbe nachfüllen', 'Refill colour')}</h3><p></p><div><button class="of-go">${tr('Rot kaufen', 'Buy red')}<small>${tr('0 Likes', '0 likes')}</small></button><button>${tr('Blau kaufen', 'Buy blue')}<small>${tr('ausverkauft', 'sold out')}</small></button></div></div>`)
  $('p', e).textContent = tr('Schwarz und Weiß bleiben im Gratis-Paket enthalten.', 'Black and white are still part of the free plan.')
  box.append(e)
  put(e, phone() ? ['top'] : ['tr', 'top'])
  const [red, blue] = e.querySelectorAll('button')
  blue.onclick = () => (nope(), ($('small', blue).textContent = tr('weiterhin ausverkauft', 'still sold out')))
  await Promise.race([new Promise<void>((ok) => (red.onclick = () => ok())), wait(14_000)])
  void leave(e)
  grey.classList.add('off')
  buy()
  game.store.credits = -1
  if (pill) count()
  talk('of-farbe2', tr('Na gut. Nimm sie einfach. Das war nur eine Vorführung.', 'Fine. Just take them. That was only a demonstration.'), 4000)
  await wait(900)
  removeEventListener('resize', hole)
  grey.remove()
  await wait(3000)
  if (!game.paused) game.busy = false
}
