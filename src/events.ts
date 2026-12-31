// Small things that happen between two purchases. Never two at once, never during a show.
import { burp, heart, nope, plop, pop, ready, ring, sfx, thud } from './audio'
import { snack } from './body'
import { torben } from './chats'
import { highlight } from './comment'
import { hold, offhand } from './extras'
import { drawing } from './look'
import { $, any, bump, fmt, game, gift, has, html, icon, load, phone, rnd, speed, wait } from './kit'
import { lang, tr } from './lang'
import { box, credits, farewell, leave, pricing, put, renewal, talk, veil } from './offers'
import { botNames } from './people'
import { pile } from './shows'

/** Everything that can happen, by name. */
export const events = { floor: async () => game.say('boden'), eat, star: () => highlight(box), drawing: async () => drawing(), offer, delivery, torbenWave, pricing, seal, granny, renewal, captcha, petition, farewell, robot, sick, empty: () => empty() }
type Name = keyof typeof events
let queue: { at: number; name: Name }[] = []
const soon = (seconds: number, name: Name) => queue.push({ at: performance.now() + (seconds * 1000) / speed, name })
/** Which purchase brings which surprise, and after how many seconds. At most one of them stops the game. */
const plan: Record<string, [number, Name][]> = {
  schnell: [[6, 'floor']],
  finger2: [[9, 'eat']],
  buch: [[9, 'star']],
  nudel: [[12, 'drawing'], [25, 'offer']],
  finger3: [[9, 'torbenWave'], [26, 'captcha']],
  auto: [[9, 'pricing'], [34, 'star']],
  kram: [[9, 'seal']],
  garnele: [[8, 'granny'], [28, 'delivery']],
  wein: [[9, 'renewal']],
  vier: [[9, 'petition']],
  tick: [[9, 'farewell'], [32, 'torbenWave']],
  bots: [[13, 'robot'], [32, 'empty']],
  futter: [[9, 'sick']],
}
export function bought(id: string) {
  hold()
  // The people are gone, so nobody writes or signs anything any more.
  if (id === 'bots' || id === 'futter') queue = []
  for (const [s, n] of plan[id] ?? []) soon(s, n)
}
export async function direct() {
  if (game.paused || game.busy) return
  credits()
  const now = performance.now()
  if (!queue.length && fed && !has('bots') && now - fed > 40_000 / speed) soon(0, 'eat')
  const i = queue.findIndex((q) => q.at <= now)
  if (i < 0) return offhand(Math.min(...queue.map((q) => q.at)))
  const [q] = queue.splice(i, 1)
  game.busy = true
  try {
    await events[q.name]()
  } finally {
    // Whoever buys fast must not be buried under what has piled up.
    for (const x of queue) x.at = Math.max(x.at, performance.now() + 8000 / speed)
    hold()
    await wait(1500)
    if (!game.paused) game.busy = false
  }
}
let fed = 0
async function eat() {
  fed = performance.now()
  await snack(pile)
}
/** Waits for a click on one of the buttons, or gives up. */
const choice = (root: HTMLElement, seconds: number) =>
  new Promise<number>((ok) => {
    const all = [...root.querySelectorAll('button')]
    all.forEach((b, i) => (b.onclick = () => ok(i)))
    if (seconds) void wait(seconds * 1000).then(() => ok(-1))
  })

/** Renate is still here. Somehow. */
const empty = () => highlight(box, [tr('renate|Ich habe es ausgedruckt und an den Kühlschrank gehängt. Ich besitze keinen Kühlschrank.', 'renate|I printed it and put it on the fridge. I do not own a fridge.'), tr('Danke. Ich fühle, dass ich etwas fühlen sollte.', 'Thank you. I feel that I should feel something.')], { name: 'Renate K. (2)', face: '/img/bot.webp' })

/** Torben comments on everything at once. Every click on him is reach. */
async function torbenWave() {
  game.say('welle')
  const band = html(`<div class="raid"><b>${tr('Torben kommentiert!', 'Torben is commenting!')}</b> ${tr('Draufdrücken. Wut ist auch Reichweite.', 'Press him. Rage is engagement.')}</div>`)
  box.append(band)
  await wait(1400)
  let hit = 0
  const all = phone() ? 13 : 20
  for (let i = 0; i < all; i++) {
    torben(() => (hit++, pop(), sfx('pop', 0.5)))
    await wait(360 - i * 8)
  }
  await wait(3400)
  await leave(band)
  game.tell(hit > all * 0.7 ? tr(`Torben hat ${all}-mal kommentiert. So viel Interesse hatte noch keiner.`, `Torben commented ${all} times. Nobody has ever cared this much.`) : tr(`${all} Kommentare von einem einzigen Menschen. Danke, Torben.`, `${all} comments from one single person. Thank you, Torben.`), 4200)
}

/** Granny has seen something on the internet. */
async function granny() {
  const e = html(`<div class="call"><img alt="" src="/cut/up-buch.webp"><small>${tr('Anruf', 'Incoming call')}</small><b>${tr('Oma', 'Grandma')}</b><p></p><div><button class="no">${tr('Wegdrücken', 'Decline')}</button><button class="yes">${tr('Rangehen', 'Answer')}</button></div></div>`)
  box.append(e)
  put(e, phone() ? ['top'] : ['tr'])
  const bell = setInterval(ring, 1500 / speed)
  ring()
  const k = await choice(e, 14)
  clearInterval(bell)
  const p = $('p', e)
  if (k !== 1) {
    nope()
    $('div', e).remove()
    p.textContent = tr('Oma schreibt jetzt einen Brief.', 'Grandma is writing a letter instead.')
    await wait(2200)
    return leave(e)
  }
  $('small', e).textContent = tr('Verbunden', 'Connected')
  $('div', e).innerHTML = ''
  p.textContent = tr('Hallo? Kind? Ich bin’s, die Oma. Ich hab dich im Internet gesehen. Du bist ja jetzt eine Garnele.', 'Hello? Dear? It’s Grandma. I saw you on the internet. You are a shrimp now.')
  sfx(tr('', 'en-') + 'oma-1', 1.4)
  await wait(tr(5600, 8800))
  $('div', e).innerHTML = `<button>${tr('Ja, Oma.', 'Yes, Grandma.')}</button><button>${tr('Nein, das ist KI.', 'No, that is AI.')}</button>`
  const a = await choice(e, 12)
  $('div', e).innerHTML = ''
  p.textContent = a === 1 ? tr('Doch. Ich hab dir schon einen Euro überwiesen. Für Eiswürfel.', 'Yes you are. I have already sent you a dollar. For ice cubes.') : tr('Ich bin so stolz auf dich. Bring sie ruhig mit zum Essen.', 'I am so proud of you. Bring them all to dinner.')
  sfx(tr('', 'en-') + (a === 1 ? 'oma-3' : 'oma-2'), 1.4)
  await wait(2200)
  game.earn(gift(20), e.getBoundingClientRect())
  await wait(3000)
  await leave(e)
}

/** Prove that you are human. That is exactly the problem. */
async function captcha() {
  game.say('captcha')
  game.paused = true
  const ask = async (title: string, pics: string[], wrong: string, none: string) => {
    const e = html(`<div class="captcha"><h3>${tr('Wähle alle Bilder aus mit', 'Select all images with')}<b>${title}</b></h3><div>${pics.map((s) => `<label><input type="checkbox"><img alt="" src="${s}"></label>`).join('')}</div><footer><span>${tr('Wenn es keine gibt, klicke auf „Überspringen“.', 'If there are none, click skip.')}</span><button>${tr('Überspringen', 'Skip')}</button></footer></div>`)
    const off = veil(e)
    const b = $<HTMLButtonElement>('button', e)
    const any = () => !!e.querySelector(':checked')
    e.onchange = () => (pop(), (b.textContent = any() ? tr('Bestätigen', 'Verify') : tr('Überspringen', 'Skip')))
    await choice(e, 0)
    nope()
    b.disabled = true
    $('span', e).textContent = any() ? wrong : none
    $('span', e).className = 'of-wrong'
    bump(e, 'no')
    await wait(2500)
    await off()
  }
  const hands = ['/img/hand1.webp', '/pic/2-4.webp', '/img/hand2.webp', '/img/selfie.webp', '/img/hand3.webp', '/pic/2-9.webp', '/pic/2-6.webp', '/pic/k-5.webp', '/pic/2-10.webp']
  await ask(tr('normalen Händen', 'normal hands'), hands, tr('Knapp. Es war keins.', 'Close. There were none.'), tr('Stimmt. Es war keins dabei. Verdächtig.', 'Correct. There were none. Suspicious.'))
  game.say('captcha2')
  await ask(tr('Dingen, die dir leidtun', 'things you feel sorry for'), ['/pic/3-0.webp', '/pic/k-10.webp', '/pic/2-5.webp', '/img/lachs.webp', '/pic/4-1.webp', '/pic/k-11.webp', '/pic/1-6.webp', '/pic/4-0.webp', '/img/torben.webp'], tr('Mitgefühl erkannt. Du bist ein Mensch. Schade.', 'Compassion detected. You are human. Pity.'), tr('Kein Mitgefühl. Du darfst bei uns anfangen.', 'No compassion. You can start on Monday.'))
  game.paused = false
  game.earn(gift(25), $('#knob').getBoundingClientRect())
}

/** Now it is the other way round. */
async function robot() {
  game.say('roboter')
  const e = html(`<div class="captcha robot"><h3>${tr('Sicherheitsprüfung für', 'Security check for')}<b>${tr('Maschinen', 'machines')}</b></h3><button class="row"><i></i>${tr('Ich bin kein Mensch', 'I am not a human')}</button><footer><span></span></footer></div>`)
  box.append(e)
  put(e, ['mid', 'top', 'tr'])
  const row = $('.row', e)
  const say = $('span', e)
  await choice(e, 0)
  row.classList.add('busy')
  await wait(1500)
  nope()
  row.classList.remove('busy')
  say.textContent = tr('Herzschlag gefunden.', 'Heartbeat detected.')
  row.innerHTML = `<i></i>${tr('Herz ausschalten', 'Switch heart off')}`
  await choice(e, 0)
  row.classList.add('busy')
  await wait(1300)
  row.className = 'row ok'
  row.innerHTML = `<i>✓</i>${tr('Kein Mensch gefunden', 'No human found')}`
  say.textContent = ''
  ready()
  game.say('roboter2')
  game.earn(gift(25), row.getBoundingClientRect())
  await wait(2400)
  await leave(e)
}

/** An illustrator would like to draw a cat. It takes a while, because she looks at the cat. */
async function offer() {
  const price = gift(6)
  const e = html(`<div class="of-mail"><header><img alt="" src="/faces/11.webp"><div><b>Nele</b><small>${tr('Illustratorin, mit der Hand', 'Illustrator, by hand')}</small></div></header><p>${tr('Hallo, ich zeichne Katzen. Es dauert drei Tage. Vier Beine sind im Preis drin.', 'Hello, I draw cats. It takes three days. Four legs are included.')}</p><div class="of-two"><button class="of-go">${tr('Beauftragen', 'Hire her')}<small>${fmt(price)} ${icon.heart}</small></button><button>${tr('Zu langsam', 'Too slow')}</button></div></div>`)
  box.append(e)
  put(e, phone() ? ['top'] : ['bl'])
  ready()
  const k = await choice(e, 18)
  $('.of-two', e).remove()
  if (k === 0) {
    game.likes = Math.max(0, game.likes - price)
    game.store.nele = 1
    heart()
    $('p', e).textContent = tr('Danke! Ich fang sofort an. Ich such nur noch den Radiergummi.', 'Thank you! I will start right away. I just need to find the eraser.')
    talk('of-nele1', tr('Drei Tage. In der Zeit mache ich vierzigtausend.', 'Three days. I make forty thousand in that time.'), 3600)
  } else $('p', e).textContent = tr('Verstehe ich. Ich frag nächste Woche noch mal, dann hab ich Zeit.', 'I understand. I will ask again next week. I will be free.')
  await wait(3600)
  await leave(e)
}
/** Strokes in the order in which somebody would draw them. */
const cat = ['M141 156c-3-42 24-62 60-62s62 21 59 62c-3 34-27 49-59 49s-57-15-60-49z', 'M146 124c-3-20-6-38-5-57 14 8 26 17 36 30M254 123c4-20 6-37 5-56-14 8-25 17-35 30', 'M166 148c5-11 17-11 22 0-6 9-16 9-22 0zM214 148c5-11 17-11 22 0-6 9-16 9-22 0z', 'M177 143v10M225 143v10', 'M194 167c4-2 9-2 13 0-1 4-4 6-6 7-3-1-6-3-7-7zM200 174c0 9-7 14-15 11M201 174c0 9 7 14 15 11', 'M160 169l-48-9M160 176l-47 7M241 169l47-10M241 176l48 6', 'M160 197c-32 42-42 98-32 156M243 197c26 36 36 80 32 122', 'M128 353c0 12 10 15 24 14 13 0 18-4 17-14-1-32 2-60 8-86M169 353c0 12 8 15 17 14 12 0 16-5 15-14-1-30 0-58-4-84', 'M201 353c2 13 10 15 20 14 12 0 16-5 15-14M236 353c2 12 9 15 21 14 14 0 20-5 19-16-1-13-1-23-1-32', 'M275 340c44 8 70-14 62-48-5-22-28-28-33-12-3 12 9 17 16 9', 'M200 94v19M186 97l3 15M215 97l-3 15M134 250l22 5M130 276l24 4M268 240l-22 6M273 266l-24 5', 'M176 212c14 7 32 7 48 0M184 222c10 5 22 5 32 0']
const paper = (still: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 40 320 350"${still ? ' width="640" height="700"' : ''}><filter id="of-pencil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>${still ? '<rect x="60" y="40" width="320" height="350" fill="#fffdf7"/>' : ''}<g filter="url(#of-pencil)" fill="none" stroke="#3a3840" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round">${cat.map((d, i) => `<path pathLength="100" style="--i:${i}" d="${d}"/>`).join('')}</g></svg>`
/** Three days later. The only thing on this page that was looked at while it was made. */
async function delivery() {
  if (game.store.nele !== 1) return events.star()
  game.store.nele = 2
  game.paused = true
  const e = html(`<div class="of-paper"><h2>${tr('Drei Tage später', 'Three days later')}</h2><figure>${paper(false)}</figure><div><p></p><button class="of-go">${tr('Aufhängen', 'Hang it up')}</button></div></div>`)
  const off = veil(e)
  await wait(5200)
  $('p', e).innerHTML = tr('Vier Beine. Hab zweimal nachgezählt.<br><b>Nele</b>', 'Four legs. I counted twice.<br><b>Nele</b>')
  e.classList.add('of-signed')
  await choice(e, 0)
  const r = $('figure', e).getBoundingClientRect()
  await off()
  pile.drop(load('data:image/svg+xml,' + encodeURIComponent(paper(true))), r, { keep: true, size: phone() ? 96 : 150 })
  // She stays. The number at the top knows.
  game.gone--
  bump($('.people'), 'nod')
  game.paused = false
  game.earn(3, r)
  talk('of-nele2', tr('Drei Likes. Und ein Mensch ist wieder online. Ich verstehe das Geschäftsmodell nicht.', 'Three likes. And one person is back online. I do not understand the business model.'), 5200)
}

/** Torben starts a petition. To sign it, you have to prove something only a machine can prove. */
async function petition() {
  game.paused = true
  const goal = 100_000
  const e = html(`<section class="of-peti"><button class="of-x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button><div class="of-sign"><img alt="" src="/cut/sign.webp"><b>AI<br>Slop.</b></div><div><small>${tr('Petition von Torben', 'Petition by Torben')}</small><h2>${tr('Stoppt den KI-Müll!', 'Stop the AI slop!')}</h2><p>${tr('Früher hat man sich beim Schlechtmachen noch Mühe gegeben. Ich fordere das zurück.', 'People used to put effort into bad pictures. I want that back.')}</p><div class="of-count"><i></i></div><p class="of-sum"><b>1</b> ${tr(`von ${goal.toLocaleString(lang)} Unterschriften`, `of ${goal.toLocaleString(lang)} signatures`)}<span></span></p>
    <form><label>${tr('Nur für Menschen: Bitte abtippen', 'Humans only: please type this')}<svg viewBox="0 0 300 74" aria-hidden="true"><filter id="of-warp" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="turbulence" baseFrequency=".022 .05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="30"/></filter><rect width="300" height="74" fill="#eceae4"/><g filter="url(#of-warp)"><text x="24" y="56" font-size="56" font-family="Georgia, serif" font-weight="700" fill="#4b5563" letter-spacing="-5">ßQ7Wj&amp;m5</text><path d="M0 24C70 60 150 0 300 50M0 60C90 10 190 80 300 14" fill="none" stroke="#4b5563" stroke-width="4"/></g></svg><input maxlength="14" autocomplete="off" spellcheck="false"></label><p class="of-hint" role="status"></p><div><button class="of-signit">${tr('Unterschreiben', 'Sign')}</button><button type="button" class="of-go">✨ ${tr('Von KI lösen lassen', 'Let AI solve it')}</button></div></form></div></section>`)
  const input = $<HTMLInputElement>('input', e)
  const hint = $('.of-hint', e)
  const wrong = tr(['Falsch. Das dritte Zeichen ist ein Fleck.', 'Falsch. Der Fleck war ein Komma.', 'Sehr menschlich. Leider falsch.'], ['Wrong. The third character is a stain.', 'Wrong. The stain was a comma.', 'Very human. Also wrong.'])
  let n = 0
  let off = async () => {}
  const signed = await new Promise<boolean>((ok) => {
    off = veil(e, () => ok(false))
    $('.of-x', e).onclick = () => ok(false)
    $('.of-go', e).onclick = () => ok(true)
    $('form', e).onsubmit = (ev) => {
      ev.preventDefault()
      nope()
      bump($('svg', e), 'no')
      hint.textContent = wrong[n++ % wrong.length]
      input.value = ''
    }
  })
  if (signed) {
    e.inert = true
    hint.textContent = ''
    for (const c of 'ßQ7Wj&m5') ((input.value += c), plop(rnd(5)), await wait(55))
    hint.className = 'of-hint of-right'
    hint.textContent = tr('✓ Eindeutig ein Mensch', '✓ Definitely human')
    ready()
    await wait(900)
    const sum = $('.of-sum b', e)
    for (let i = 1; i <= 44; i++) {
      const v = Math.round(goal * (i / 44) ** 3)
      sum.textContent = Math.max(2, v).toLocaleString(lang)
      $('.of-count i', e).style.width = (v / goal) * 100 + '%'
      if (i % 3 === 0) ($('.of-sum span', e).textContent = tr('gerade eben: ', 'just now: ') + any(botNames), pop())
      await wait(75)
    }
    thud()
    $('h2', e).textContent = tr('Danke an alle 100.000 Menschen!', 'Thank you to all 100,000 people!')
    $('form', e).replaceWith(html(`<p class="of-torben"><img alt="" src="/img/torben.webp"><span><b>Torben</b>${tr('Ich hatte die Hoffnung schon aufgegeben.', 'I had almost given up hope.')}</span></p>`))
    await wait(4300)
  }
  await off()
  game.paused = false
  if (signed) game.earn(gift(25), $('#knob').getBoundingClientRect())
  talk(signed ? 'of-petition' : 'of-petition0', signed ? tr('Ich habe 99.999-mal unterschrieben. Das Thema ist mir wichtig.', 'I signed 99,999 times. I care deeply about this.') : tr('Torben hat jetzt eine Unterschrift. Es ist seine.', 'Torben has one signature. It is his own.'), 4600)
}

/** There is a seal for things made by people. It costs one like. The machine takes four thousand. */
async function seal() {
  const text = tr('Von Menschen<br>gemacht', 'Made by<br>humans')
  const badge = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7"/></svg><b>${text}</b>`
  const e = html(`<div class="of-buy"><i class="of-seal">${badge}</i><div><h3>${tr('Gütesiegel', 'Seal of quality')}</h3><p>${tr('Wurde diese Seite von einem Menschen gemacht?', 'Was this page made by a human?')}</p><div class="of-two"><button class="of-go">${tr('Ja', 'Yes')}</button><button>${tr('Ja, fast', 'Yes, nearly')}</button></div></div></div>`)
  box.append(e)
  put(e, phone() ? ['top'] : ['tr', 'top'])
  ready()
  const k = await choice(e, 16)
  if (k < 0) return leave(e)
  $('p', e).textContent = k ? tr('Fast zählt. Menge: 1', 'Nearly counts. Quantity: 1') : tr('Das glauben wir dir. Menge: 1', 'We believe you. Quantity: 1')
  $('.of-two', e).remove()
  for (const n of [10, 80, 400, 1200, 4000]) (await wait(330), pop(), ($('p', e).textContent = tr('Menge: ', 'Quantity: ') + n.toLocaleString(lang)))
  await wait(500)
  await leave(e)
  talk('of-siegel', tr('Alles von Menschen gemacht. Steht ja drauf.', 'All made by humans. It says so right there.'), 4200)
  const keep = [...document.querySelectorAll('#knob, #reply, .deal strong, .deal span b')].map((x) => x.getBoundingClientRect())
  const size = phone() ? 72 : 108
  const targets = [...document.querySelectorAll('.slot, .win.front, .deal, .likes')].map((x) => x.getBoundingClientRect()).filter((r) => r.width)
  const all: HTMLElement[] = []
  const taken: number[][] = []
  for (let i = 0; i < (phone() ? 15 : 28); i++) {
    const t = targets[i]
    let [x, y] = [0, 0]
    for (let k = 0; k < 30; k++) {
      ;[x, y] = t && !k ? [t.left + t.width * (0.25 + Math.random() * 0.5), t.top + t.height * (0.25 + Math.random() * 0.5)] : [size * 0.6 + Math.random() * (innerWidth - size * 1.2), 40 + size * 0.6 + Math.random() * (innerHeight - 110 - size)]
      if (!keep.some((r) => x > r.left - size / 2 && x < r.right + size / 2 && y > r.top - size / 2 && y < r.bottom + size / 2) && !taken.some(([a, b]) => Math.hypot(a - x, b - y) < size * 0.85)) break
      x = -999
    }
    if (x < 0) continue
    taken.push([x, y])
    const s = html(`<button class="of-seal of-stuck" style="left:${x.toFixed()}px;top:${y.toFixed()}px;--t:${rnd(50) - 25}deg" aria-label="${tr('Siegel abziehen', 'Peel off the seal')}">${badge}</button>`)
    s.onclick = () => (peel(s), game.earn(gift(0.5), s.getBoundingClientRect()))
    box.append(s)
    all.push(s)
    thud()
    await wait(Math.max(45, 190 - i * 8))
  }
  // They hold about as long as promised.
  void wait(9000).then(async () => {
    for (const s of all) if (s.isConnected) (peel(s), await wait(70))
  })
}
function peel(s: HTMLElement) {
  if (s.classList.contains('of-peel')) return
  s.classList.add('of-peel')
  pop()
  void wait(700).then(() => s.remove())
}
/** Too many shrimps. They come back up. */
async function sick() {
  const m = $('.mouth')
  m.classList.add('sick')
  game.say('uebel')
  await wait(3300)
  const things = ['shrimp', 'tangle-a', 'finger-b', 'shrimp', 'eye', 'tangle-b', 'finger-a', 'nose', 'ear', 'finger-c', 'shrimp', 'brain']
  const s = phone() ? 60 : 104
  m.dataset.m = '2'
  m.classList.add('gape')
  for (let i = 0; i < 26; i++) {
    const r = m.getBoundingClientRect()
    pile.drop(load('/cut/' + things[i % things.length] + '.webp'), new DOMRect(r.left + r.width / 2 - 12, r.top + r.height / 2 - 12, 24, 24), { raw: true, size: s * (0.7 + Math.random() * 0.7), info: { wish: tr('Schon mal gegessen', 'Previously eaten'), reply: tr('Ich kann es noch einmal verwenden.', 'I can use it again.'), era: 'brei' } })
    if (i % 4 === 0) sfx('splat', 0.7)
    await wait(85)
  }
  m.classList.remove('gape', 'sick')
  burp()
  m.dataset.m = '0'
  game.earn(gift(15), m.getBoundingClientRect())
  game.tell(tr('Entschuldigung. Das war alles von mir.', 'Excuse me. All of that was mine.'), 3200)
}

const towns = tr(['Bielefeld', 'Castrop-Rauxel', 'Wanne-Eickel', 'Buxtehude', 'Unterhaching', 'Pfullendorf', 'Hintertupfingen', 'Bad Salzuflen'], ['Bielefeld', 'Slough', 'Boring, Oregon', 'Dull, Scotland', 'Scunthorpe', 'Nowhere, Oklahoma', 'Mold, Wales', 'Accident, Maryland'])
let trips = 0
export function viral() {
  sfx('crowd', 0.8)
  const town = towns[trips % towns.length]
  if (!trips++) game.say('viral')
  else game.tell(tr(`Dein Bild geht viral. In ${town}.`, `Your picture is going viral. In ${town}.`), 3200)
  const e = html(`<div class="viral">Viral in ${town}</div>`)
  box.append(e)
  void wait(2300).then(() => leave(e))
  for (let i = 0; i < 26; i++) {
    const c = html(`<i class="bit" style="left:${rnd(100)}%;--c:${any(['#ff3d1f', '#ffd400', '#1d1420', '#fff'])};--d:${rnd(600)}ms;--r:${rnd(900)}deg"></i>`)
    $('#fx').append(c)
    void wait(2600).then(() => c.remove())
  }
}
for (const s of ['/img/bot.webp', '/img/torben.webp']) load(s)
