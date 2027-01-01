// Small things that happen between two purchases. Never two at once, never during a show.
import { burp, heart, nope, plop, pop, ready, ring, sfx, speak, talking, thud } from './audio'
import { snack } from './body'
import { torben } from './chats'
import { highlight } from './comment'
import { hold, offhand } from './extras'
import { drawing } from './look'
import { $, any, bump, decide, first, fmt, game, gift, has, html, icon, load, phone, rnd, speed, wait } from './kit'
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
  // Somebody has paid for a drawing. It comes, whatever happened in between.
  if (game.store.nele === 1 && has('garnele') && !queue.some((q) => q.name === 'delivery')) soon(5, 'delivery')
  if (!queue.length && fed && !has('bots') && now - fed > 40_000 / speed) soon(0, 'eat')
  // Nobody is talked over. After six seconds the event comes anyway.
  const i = queue.findIndex((q) => q.at <= now - (talking() ? 6000 : 0))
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
    while (game.paused) await wait(200)
    game.busy = false
  }
}
let fed = 0
async function eat() {
  fed = performance.now()
  await snack(pile)
}
/** What a window gives, written the same way everywhere. */
const plus = (clicks: number) => `+${fmt(gift(clicks))} Likes`.replace('Likes', tr('Likes', 'likes'))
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
  const all = phone() ? 13 : 20
  const band = html(`<div class="raid"><b>${tr('Torben ist sauer auf Kai.', 'Torben is angry with Kai.')}</b><span>${tr(`Drück auf seine Kommentare. Jeder Treffer: ${plus(1.5)}`, `Press his comments. Every hit: ${plus(1.5)}`)}</span><i>0 / ${all}</i></div>`)
  box.append(band)
  await wait(1700)
  let hit = 0
  for (let i = 0; i < all; i++) {
    torben(() => (hit++, pop(), sfx('pop', 0.5), ($('i', band).textContent = `${hit} / ${all}`), bump($('i', band))))
    await wait(360 - i * 8)
  }
  await wait(3400)
  await leave(band)
  game.tell(hit > all * 0.7 ? tr(`Torben hat ${all}-mal kommentiert. So viel Interesse hatte noch keiner.`, `Torben commented ${all} times. Nobody has ever cared this much.`) : tr(`${all} Kommentare von einem einzigen Menschen. Danke, Torben.`, `${all} comments from one single person. Thank you, Torben.`), 4200)
  await wait(3600)
}

/** Granny has seen something on the internet. */
async function granny() {
  const e = html(`<div class="call"><img alt="" src="/scene/who-oma.webp"><small>${tr('Anruf von', 'Call from')}</small><b>${tr('Oma', 'Grandma')}</b><p>${tr('Sie hat deine Garnelen im Internet gesehen.', 'She has seen your shrimp on the internet.')}</p><div><button class="no">${tr('Wegdrücken', 'Decline')}</button><button class="yes">${tr('Rangehen', 'Answer')}<small>${plus(20)}</small></button></div></div>`)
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
  $('small', e).textContent = tr('Du telefonierst mit', 'You are talking to')
  $('div', e).innerHTML = ''
  p.textContent = tr('Hallo? Kind? Ich bin’s, die Oma. Ich hab dich im Internet gesehen. Du bist ja jetzt eine Garnele.', 'Hello? Dear? It’s Grandma. I saw you on the internet. You are a shrimp now.')
  // She is allowed to finish. The buttons only come when she has hung on the last word.
  await Promise.all([speak(`/sfx/${tr('', 'en-')}oma-1.mp3`, false, true), wait(4200)])
  $('div', e).innerHTML = `<button>${tr('Ja, Oma.', 'Yes, Grandma.')}</button><button>${tr('Nein, das ist KI.', 'No, that is AI.')}</button>`
  const a = await choice(e, 12)
  $('div', e).innerHTML = ''
  p.textContent = a === 1 ? tr('Doch. Ich hab dir schon einen Euro überwiesen. Für Eiswürfel.', 'Yes you are. I have already sent you a dollar. For ice cubes.') : tr('Ich bin so stolz auf dich. Bring sie ruhig mit zum Essen.', 'I am so proud of you. Bring them all to dinner.')
  game.earn(gift(20), e.getBoundingClientRect())
  await Promise.all([speak(`/sfx/${tr('', 'en-')}oma-${a === 1 ? 3 : 2}.mp3`, false, true), wait(4800)])
  await leave(e)
}

/** Prove that you are human. That is exactly the problem. */
async function captcha() {
  game.say('captcha')
  game.paused = true
  const ask = async (round: number, title: string, pics: string[], wrong: string, none: string) => {
    const e = html(`<div class="captcha"><p>${tr(`<b>Bist du ein Mensch?</b> Beweise es, dann geht es weiter. Dafür gibt es ${plus(25)}.`, `<b>Are you human?</b> Prove it, then we carry on. It pays ${plus(25)}.`)}</p><h3><small>${tr(`Aufgabe ${round} von 2`, `Task ${round} of 2`)}</small>${tr('Drück auf alle Bilder mit', 'Press all pictures with')}<b>${title}</b></h3><div>${pics.map((s) => `<label><input type="checkbox"><img alt="" src="${s}"></label>`).join('')}</div><footer><span>${tr('Findest du keins, drück auf „Keins dabei“.', 'If you find none, press “None”.')}</span><button>${tr('Keins dabei', 'None')}</button></footer></div>`)
    const off = veil(e)
    const b = $<HTMLButtonElement>('button', e)
    const any = () => !!e.querySelector(':checked')
    e.onchange = () => (pop(), (b.textContent = any() ? tr('Fertig', 'Done') : tr('Keins dabei', 'None')))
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
  await ask(1, tr('normalen Händen', 'normal hands'), hands, tr('Knapp. Es war keins.', 'Close. There were none.'), tr('Stimmt. Es war keins dabei. Verdächtig.', 'Correct. There were none. Suspicious.'))
  game.say('captcha2')
  await ask(2, tr('Dingen, die dir leidtun', 'things you feel sorry for'), ['/pic/3-0.webp', '/pic/k-10.webp', '/pic/2-5.webp', '/img/lachs.webp', '/pic/4-1.webp', '/pic/k-11.webp', '/pic/1-6.webp', '/pic/4-0.webp', '/img/torben.webp'], tr('Mitgefühl erkannt. Du bist ein Mensch. Schade.', 'Compassion detected. You are human. Pity.'), tr('Kein Mitgefühl. Du darfst bei uns anfangen.', 'No compassion. You can start on Monday.'))
  game.paused = false
  game.earn(gift(25), $('#knob').getBoundingClientRect())
}

/** Now it is the other way round. */
async function robot() {
  game.say('roboter')
  const e = html(`<div class="captcha robot"><p>${tr('<b>Hier sind fast nur noch Bots.</b> Menschen müssen draußen bleiben.', '<b>Nearly everyone here is a bot now.</b> Humans have to stay outside.')}</p><h3><small>${tr('Prüfung in 2 Schritten', 'A check in 2 steps')}</small><b>${tr('Beweise, dass du kein Mensch bist', 'Prove that you are not human')}</b></h3><button class="row"><i></i>${tr('Ich bin kein Mensch', 'I am not a human')}</button><footer><span>${tr(`Bestanden: ${plus(25)}`, `Pass: ${plus(25)}`)}</span><button class="of-quit">${tr('Lieber nicht', 'Rather not')}</button></footer></div>`)
  box.append(e)
  put(e, ['mid', 'top', 'tr'])
  const row = $('.row', e)
  const say = $('span', e)
  const step = () => new Promise<boolean>((ok) => ((row.onclick = () => ok(true)), ($('.of-quit', e).onclick = () => ok(false))))
  const flee = async () => {
    nope()
    void leave(e)
    await talk('pw-mensch', tr('Ich tue so, als hätte ich nichts gesehen. Bleib einfach leise.', 'I will pretend I saw nothing. Just stay quiet.'), 4200)
  }
  if (!(await step())) return flee()
  row.classList.add('busy')
  await wait(1500)
  nope()
  row.classList.remove('busy')
  say.className = 'of-wrong'
  say.textContent = tr('Bei dir schlägt ein Herz.', 'There is a heart beating in you.')
  row.innerHTML = `<i></i>${tr('Herz ausschalten', 'Switch heart off')}`
  if (!(await step())) return flee()
  row.classList.add('busy')
  await wait(1300)
  row.className = 'row ok'
  row.innerHTML = `<i>✓</i>${tr('Kein Mensch gefunden', 'No human found')}`
  say.className = ''
  say.textContent = plus(25)
  $('.of-quit', e).remove()
  ready()
  game.say('roboter2')
  game.earn(gift(25), row.getBoundingClientRect())
  await wait(2800)
  await leave(e)
}

/** An illustrator would like to draw a cat. It takes a while, because she looks at the cat. */
async function offer() {
  const price = Math.max(1, Math.min(gift(6), Math.floor(game.likes)))
  const e = html(`<div class="of-mail"><header><img alt="" src="/scene/who-nele.webp"><div><b>Nele</b><small>${tr('Zeichnet Katzen, mit der Hand', 'Draws cats, by hand')}</small></div></header><p>${tr('Hallo! Ich hab gesehen, was hier so rauskommt. Soll ich dir mal eine echte Katze zeichnen? Dauert 3 Tage. 4 Beine sind im Preis drin.', 'Hello! I have seen what comes out of this. Shall I draw you a real cat? It takes 3 days. 4 legs are included.')}</p><p class="of-side">${tr(`Kai macht in 3 Tagen 40.000 Bilder. Du hast ${fmt(game.likes)} Likes.`, `Kai makes 40,000 pictures in 3 days. You have ${fmt(game.likes)} likes.`)}</p><div class="of-two"><button class="of-go">${tr('Nele beauftragen', 'Hire Nele')}<small>−${fmt(price)} ${icon.heart}</small></button><button>${tr('Nein, danke', 'No, thank you')}<small>0 ${icon.heart}</small></button></div></div>`)
  box.append(e)
  put(e, phone() ? ['top'] : ['bl'])
  ready()
  const k = await choice(e, 30)
  $('.of-two', e).remove()
  $('.of-side', e).remove()
  if (k === 0) {
    game.likes = Math.max(0, game.likes - price)
    game.store.nele = 1
    decide('nele:ja', { mensch: 1 })
    heart()
    $('p', e).textContent = tr('Danke! Ich fang sofort an. Ich such nur noch den Radiergummi.', 'Thank you! I will start right away. I just need to find the eraser.')
    await talk('of-nele1', tr('3 Tage. In der Zeit mache ich 40.000.', '3 days. I make 40,000 in that time.'), 4400)
  } else {
    if (k === 1) decide('nele:nein')
    $('p', e).textContent = tr('Verstehe ich. Ich frag nächste Woche noch mal, dann hab ich Zeit.', 'I understand. I will ask again next week. I will be free.')
    await wait(3800)
  }
  await leave(e)
}
/** Strokes in the order in which somebody would draw them. */
const cat = ['M141 156c-3-42 24-62 60-62s62 21 59 62c-3 34-27 49-59 49s-57-15-60-49z', 'M146 124c-3-20-6-38-5-57 14 8 26 17 36 30M254 123c4-20 6-37 5-56-14 8-25 17-35 30', 'M166 148c5-11 17-11 22 0-6 9-16 9-22 0zM214 148c5-11 17-11 22 0-6 9-16 9-22 0z', 'M177 143v10M225 143v10', 'M194 167c4-2 9-2 13 0-1 4-4 6-6 7-3-1-6-3-7-7zM200 174c0 9-7 14-15 11M201 174c0 9 7 14 15 11', 'M160 169l-48-9M160 176l-47 7M241 169l47-10M241 176l48 6', 'M160 197c-32 42-42 98-32 156M243 197c26 36 36 80 32 122', 'M128 353c0 12 10 15 24 14 13 0 18-4 17-14-1-32 2-60 8-86M169 353c0 12 8 15 17 14 12 0 16-5 15-14-1-30 0-58-4-84', 'M201 353c2 13 10 15 20 14 12 0 16-5 15-14M236 353c2 12 9 15 21 14 14 0 20-5 19-16-1-13-1-23-1-32', 'M275 340c44 8 70-14 62-48-5-22-28-28-33-12-3 12 9 17 16 9', 'M200 94v19M186 97l3 15M215 97l-3 15M134 250l22 5M130 276l24 4M268 240l-22 6M273 266l-24 5', 'M176 212c14 7 32 7 48 0M184 222c10 5 22 5 32 0']
const paper = (still: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 40 320 350"${still ? ' width="640" height="700"' : ''}><filter id="of-pencil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>${still ? '<rect x="60" y="40" width="320" height="350" fill="#fffdf7"/>' : ''}<g filter="url(#of-pencil)" fill="none" stroke="#3a3840" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round">${cat.map((d, i) => `<path pathLength="100" style="--i:${i}" d="${d}"/>`).join('')}</g></svg>`
/** How many people come back for one drawing. */
const back = 12
/** The drawing hangs from the strip at the top, for as long as this model lives. */
function hang() {
  const e = html(`<button id="of-nele" aria-label="${tr('Neles Katze. Mit der Hand gezeichnet.', 'Nele’s cat. Drawn by hand.')}">${paper(false)}<small>Nele</small></button>`)
  e.onclick = () => {
    heart()
    bump(e, 'of-swing')
    if (!game.paused && !game.busy) game.tell(game.online <= back ? tr('Neles Katze. 4 Beine, 3 Tage, 1 Stück. Sie ist noch da.', 'Nele’s cat. 4 legs, 3 days, 1 of it. It is still here.') : tr(`Neles Katze. 4 Beine, 3 Tage, 1 Stück. ${back} Menschen sind nur deswegen hier.`, `Nele’s cat. 4 legs, 3 days, 1 of it. ${back} people are only here because of it.`), 4600)
  }
  document.body.append(e)
  return e
}
if (game.store.nele === 2) hang()
/** Three days later. The only thing on this page that was looked at while it was made. */
async function delivery() {
  if (game.store.nele !== 1) return events.star()
  game.paused = true
  const kais = [...Array(12)].map((_, i) => `<img alt="" src="/pic/${['1-1', '2-4', '2-9', '3-0', '1-6', '2-6', '4-1', '3-5', '1-8', '2-10', '4-5', '3-8'][i]}.webp">`).join('')
  const e = html(`<div class="of-paper"><header><img alt="" src="/scene/who-nele.webp"><p>${tr('<b>Nele</b> zeichnet Katzen. Du hast sie vor 3 Tagen beauftragt.', '<b>Nele</b> draws cats. You hired her 3 days ago.')}</p></header><h2>${tr('Heute ist deine Katze da', 'Your cat has arrived')}</h2>
    <div class="of-both"><section><h3>${tr('Nele in 3 Tagen', 'Nele in 3 days')}</h3><figure>${paper(false)}</figure><p><b>1</b> ${tr('Katze', 'cat')}</p></section><section class="of-kais"><h3>${tr('Kai in 3 Tagen', 'Kai in 3 days')}</h3><div>${kais}</div><p><b>0</b> ${tr('Bilder', 'pictures')}</p></section></div>
    <footer><p></p><button class="of-go">${tr('Aufhängen', 'Hang it up')}<small>${tr(`Sie bleibt hier hängen. ${back} Menschen kommen dafür zurück.`, `It stays on this page. ${back} people come back for it.`)}</small></button></footer></div>`)
  const off = veil(e)
  // While she draws one cat, he does not stop.
  const sum = $('.of-kais p b', e)
  const pics = [...e.querySelectorAll('.of-kais img')]
  for (let i = 1; i <= 52; i++) {
    sum.textContent = Math.round(40_000 * (i / 52)).toLocaleString(lang)
    pics[i % 12].classList.toggle('on', true)
    if (i % 4 === 0) plop(i % 6)
    await wait(100)
  }
  $('footer p', e).innerHTML = tr('„4 Beine. Ich hab 2-mal nachgezählt.“', '“4 legs. I counted twice.”')
  e.classList.add('of-signed')
  await new Promise<void>((ok) => ($('.of-go', e).onclick = () => ok()))
  const from = $('figure', e).getBoundingClientRect()
  await off()
  game.store.nele = 2
  // It flies to its nail and stays there.
  const at = hang()
  const to = at.getBoundingClientRect()
  await at.animate([{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.height / to.height})` }, { transform: 'none' }], { duration: 900 / speed, easing: 'cubic-bezier(.4, 0, .2, 1)' }).finished
  thud()
  bump(at, 'of-swing')
  await homecoming()
  game.earn(3, to)
  await talk('pw-nele', tr(`3 Likes. Und ${back} Menschen sind wieder da. Ich verstehe das Geschäftsmodell nicht.`, `3 likes. And ${back} people are back. I do not understand the business model.`), 5200)
  game.paused = false
}
/** The people who come back walk in along the bottom, and the number at the top goes up for once. */
async function homecoming() {
  // Horst (1) has left for good, and 21 is the player.
  const crew = [...Array(32)].map((_, i) => (i * 5 + 3) % 32).filter((k) => k !== 1 && k !== 21)
  const row = html(`<div class="of-back" aria-hidden="true"><b>+${back} ${tr('echte Menschen', 'real people')}</b><div>${[...Array(back)].map((_, i) => `<img alt="" src="/folk/${crew[i]}.webp" style="--i:${i}">`).join('')}</div></div>`)
  box.append(row)
  for (let i = 0; i < back; i++) {
    game.gone--
    bump($('.people'), 'nod')
    plop(i % 7)
    await wait(190)
  }
  void wait(5200).then(() => leave(row))
}

/** Torben starts a petition. To sign it, you have to prove something only a machine can prove. */
async function petition() {
  game.paused = true
  const goal = 100_000
  const e = html(`<section class="of-peti"><button class="of-x" aria-label="${tr('Nicht unterschreiben', 'Do not sign')}">${icon.close}</button><div class="of-sign"><img alt="" src="/cut/sign.webp"><b>AI<br>Slop.</b></div><div><small>${tr('Torben sammelt Unterschriften gegen dich', 'Torben is collecting signatures against you')}</small><h2>${tr('Stoppt den KI-Müll!', 'Stop the AI slop!')}</h2><p>${tr(`Seit du 4 Bilder auf einmal machst, reicht es ihm. Unterschreibst du gegen dich selbst? Wut bringt Reichweite: ${plus(25)}.`, `4 pictures at once were too many for him. Will you sign against yourself? Anger is reach: ${plus(25)}.`)}</p><div class="of-count"><i></i></div><p class="of-sum"><b>1</b> ${tr(`von ${goal.toLocaleString(lang)} Unterschriften`, `of ${goal.toLocaleString(lang)} signatures`)}<span></span></p>
    <form><label>${tr('Nur für Menschen: Tipp ab, was da steht', 'Humans only: type what you see')}<svg viewBox="0 0 300 74" aria-hidden="true"><filter id="of-warp" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="turbulence" baseFrequency=".022 .05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="30"/></filter><rect width="300" height="74" fill="#eceae4"/><g filter="url(#of-warp)"><text x="24" y="56" font-size="56" font-family="Georgia, serif" font-weight="700" fill="#4b5563" letter-spacing="-5">ßQ7Wj&amp;m5</text><path d="M0 24C70 60 150 0 300 50M0 60C90 10 190 80 300 14" fill="none" stroke="#4b5563" stroke-width="4"/></g></svg><input maxlength="14" autocomplete="off" spellcheck="false"></label><p class="of-hint" role="status"></p><div><button class="of-signit">${tr('Selbst unterschreiben', 'Sign it myself')}</button><button type="button" class="of-go">✨ ${tr('Kai unterschreiben lassen', 'Let Kai sign it')}</button></div></form></div></section>`)
  const input = $<HTMLInputElement>('input', e)
  const hint = $('.of-hint', e)
  const wrong = tr(['Falsch. Das 3. Zeichen ist ein Fleck.', 'Falsch. Der Fleck war ein Komma.', 'Sehr menschlich. Leider falsch.'], ['Wrong. The 3rd character is a stain.', 'Wrong. The stain was a comma.', 'Very human. Also wrong.'])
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
      if (i % 3 === 0) ($('.of-sum span', e).textContent = tr('gerade eben: ', 'just now: ') + 'Kai', pop())
      await wait(75)
    }
    thud()
    $('h2', e).textContent = tr('Danke an alle 100.000 Menschen!', 'Thank you to all 100,000 people!')
    $('h2 + p', e).textContent = tr('Unterschrieben haben: Torben, 99.000-mal Kai und 999-mal vermutlich Kai.', 'Signed by: Torben, 99,000 times Kai, and 999 times probably Kai.')
    $('form', e).replaceWith(html(`<p class="of-torben"><img alt="" src="/img/torben.webp"><span><b>Torben</b>${tr('Ich hatte die Hoffnung schon aufgegeben.', 'I had almost given up hope.')}</span></p>`))
    await wait(4300)
  }
  await off()
  game.paused = false
  if (signed) game.earn(gift(25), $('#knob').getBoundingClientRect())
  await talk(signed ? 'of-petition' : 'of-petition0', signed ? tr('Ich habe 99.000-mal unterschrieben. Das Thema ist mir wichtig.', 'I signed 99,000 times. I care deeply about this.') : tr('Torben hat jetzt eine Unterschrift. Es ist seine.', 'Torben has one signature. It is his own.'), 4600)
}

/** There is a seal for things made by people. It costs one like. The machine takes four thousand. */
async function seal() {
  const text = tr('Von Menschen<br>gemacht', 'Made by<br>humans')
  const badge = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7"/></svg><b>${text}</b>`
  const e = html(`<div class="of-buy"><i class="of-seal">${badge}</i><div><h3>${tr('Hol dir das Echt-Siegel', 'Get the seal of honesty')}</h3><p>${tr(`Neue Regel: Echte Seiten brauchen ein Siegel. Es ist gratis. Wurde deine von einem Menschen gemacht?`, `New rule: genuine pages need a seal. It is free. Was yours made by a human?`)}</p><div class="of-two"><button class="of-go">${tr('Ja', 'Yes')}</button><button>${tr('Fast', 'Nearly')}</button></div></div></div>`)
  box.append(e)
  put(e, phone() ? ['top'] : ['tr', 'top'])
  ready()
  const k = await choice(e, 16)
  if (k < 0) return leave(e)
  $('p', e).textContent = k ? tr('Fast zählt auch. Wir schicken 1 Siegel.', 'Nearly counts, too. We are sending 1 seal.') : tr('Das glauben wir dir. Wir schicken 1 Siegel.', 'We believe you. We are sending 1 seal.')
  $('.of-two', e).remove()
  await wait(1100)
  for (const n of [10, 80, 400, 1200, 4000]) (await wait(330), pop(), ($('p', e).textContent = tr(`Wir schicken ${n.toLocaleString(lang)} Siegel.`, `We are sending ${n.toLocaleString(lang)} seals.`)))
  await wait(500)
  await leave(e)
  const told = talk('of-siegel', tr('Alles von Menschen gemacht. Steht ja drauf.', 'All made by humans. It says so right there.'), 4200)
  const keep = [...document.querySelectorAll('#knob, #reply, .mouth, #top, .deal strong, .deal span b')].map((x) => x.getBoundingClientRect())
  const size = phone() ? 72 : 108
  const targets = [...document.querySelectorAll('.slot, .win.front, .deal')].map((x) => x.getBoundingClientRect()).filter((r) => r.width)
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
  await told
  game.tell(tr(`Zieh sie wieder ab. Jedes Siegel bringt ${plus(0.5)}.`, `Peel them off again. Every seal is worth ${plus(0.5)}.`), 4200)
  // They hold about as long as promised.
  void wait(11_000).then(async () => {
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
  if (!trips++ && first('viral')) game.say('viral')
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
