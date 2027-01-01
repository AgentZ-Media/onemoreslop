// Kai makes games. Somebody has to test them.
import './spiel.css'
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import { boom, buy, crack, drum, heart, letter, mark, music, nope, open as rustle, plop, pop, ready, sfx, shush, speak, tap, thud, toss } from './audio'
import * as eco from './eco'
import type { Mount } from './hub'
import { $, any, bump, ever, fmt, game, has, html, icon, load, on, phone, rnd, run, S, save, startAt, wait, worth } from './kit'
import { tr } from './lang'
import { shop } from './shop'
import { perform } from './shows'
import { byId, micros } from './spiele'
import type { How, Round } from './spiele/stage'
import * as x from './spiele/texte'

/** A game on the shelf. A sequel is the same game, only worse. */
type Title = { id: number; kind: string; twist: string; part: number; stars: number; sold: number; won: boolean; patch: number; bare?: boolean; prize?: number }
/** Lives in run.store.spiel. */
type State = { games: Title[]; made: number; id: number; at: number; sold: number; bin: number; binSold: number; boxes: number; decor: string[]; rank: number; bug: number; told: string[]; tried: string[]; prizes: number; gave?: boolean }
const s: State = Object.assign({ games: [], made: 0, id: 0, at: run.seconds, sold: 0, bin: 0, binSold: 0, boxes: 0, decor: [], rank: 0, bug: 0, told: [], tried: [], prizes: 0 }, run.store.spiel as Partial<State> | undefined)
run.store.spiel = s

const full = (k: string, w: string) => `${x.kindOf(k).name}, ${x.twistOf(w).name}`
const nameOf = (g: Title) => x.kindOf(g.kind).title.join(' ').replace('- ', '') + (g.part > 1 ? ' ' + g.part : '')
/** Said once in this run. */
const tell = (id: string) => (s.told.includes(id) ? Promise.resolve() : (s.told.push(id), speak('sp-' + id)))
const cover = (id: string) => `/scene/game-${id}.webp`
/** Until the real cover has arrived, a relative helps out. */
const art = (k: x.Kind) => `<img alt="" src="${cover(k.id)}" onerror="this.onerror=null;this.src='${k.spare}'" draggable="false">`

/** Wide lettering has to shrink to fit on its box: for part 1, and with a number behind it. */
const tight: Record<string, [number, number]> = { steuer: [0.96, 0.74], garnele: [1, 0.95], kueche: [1, 0.74], wueste: [0.92, 0.88], fussball: [0.8, tr(0.8, 0.62)], horror: [0.8, 0.7], tanz: [1, 0.93], teil9: [0.88, 0.88] }

/** The box a game is sold in. Everything on it is measured in its own width. */
function pack(g: { kind: string; twist: string; part: number; bare?: boolean; prize?: number }) {
  const k = x.kindOf(g.kind)
  const longest = Math.max(...k.title.map((l) => l.length + (g.part > 1 && k.title.length < 2 ? 2 : 0)))
  const size = Math.min(k.title.length > 1 ? 21 : 27, 158 / longest) * (tight[k.id]?.[+(g.part > 1)] ?? 1)
  const turn = ((g.part - 1) * 47) % 360
  return `<div class="sp-pack t-${k.id}" style="--c:${k.color};--s:${size.toFixed(1)}cqw;--turn:${turn}deg;--flip:${g.part % 2 ? 1 : -1}">
    <div class="sp-art">${art(k)}<h3>${k.title.map((l, i) => `<span>${l}${g.part > 1 && i === k.title.length - 1 ? ` <i>${g.part}</i>` : ''}</span>`).join('')}</h3>${g.bare ? `<u>${tr('Früher|Zugang', 'Early|access').replace('|', '<br>')}</u>` : ''}${g.prize ? `<s><img alt="" src="/cut/trophy.webp"></s>` : ''}</div>
    <p>${g.part > 1 ? x.partName(g.part) : x.twistOf(g.twist).name}</p></div>`
}
const stars = (n: number) => `<span class="sp-stars" style="--n:${n}" role="img" aria-label="${n.toLocaleString(tr('de', 'en'))} ${tr('von 5 Sternen', 'out of 5 stars')}"></span>`

export const mount: Mount = (root) => {
  root.innerHTML = `<div class="sp-room">
    <section class="sp-shelf" aria-label="${tr('Regal', 'Shelf')}"><h2>${tr('Regal', 'On sale')}</h2><p class="sp-sum"></p><div class="sp-boards"></div></section>
    <div class="sp-mid"><div class="sp-dev">
      <img class="sp-leg l" alt="" src="/cut/sp-bein2.webp"><img class="sp-leg r" alt="" src="/cut/sp-bein5.webp">
      <div class="sp-shell"><div class="sp-decor"></div><div class="sp-screen"></div>
        <div class="sp-panel"><span class="sp-stick"><img alt="" src="/cut/finger-a.webp" draggable="false"></span><button class="sp-go"></button><button class="sp-ear" aria-label="${tr('Ohr', 'Ear')}"><img alt="" src="/cut/ear.webp" draggable="false"></button></div></div>
      <button class="sp-kai" aria-label="Kai"><img alt="" src="/cut/kai.webp" draggable="false"></button>
      <button class="sp-crate" hidden><img alt="" src="/cut/up-s-kiste.webp"><b></b></button></div></div>
    <section class="sp-offers" aria-label="${tr('Angebote', 'Offers')}"></section></div>`
  const q = <T extends HTMLElement = HTMLElement>(c: string) => $<T>(c, root)
  const screen = q('.sp-screen')
  const dev = q('.sp-dev')
  const goButton = q<HTMLButtonElement>('.sp-go')
  const kai = q('.sp-kai')
  const crate = q<HTMLButtonElement>('.sp-crate')
  const boards = q('.sp-boards')
  $('img', crate).onerror = () => crate.classList.add('plain')
  const store = shop('spiel', q('.sp-offers'), async (o, card) => {
    buy()
    quit()
    await perform(o, card)
    bonus()
    if (o.id === 's-selbst') idle = 99
    show()
  })

  /** Two boxes come with the offer, whoever bought it and whatever happened to the show. */
  const bonus = () => void (has('s-kiste') && !s.gave && ((s.gave = true), (s.boxes += 2)))

  // ---------------------------------------------------------------- one after the other
  /** Whoever starts something new raises the number. Everything older then stops. */
  let turn = 0
  let on_ = false
  let round: Round | undefined
  let idle = 0
  let selfy = false
  let press: (() => void) | undefined
  const quit = () => {
    turn++
    round?.stop()
    round = undefined
    selfy = false
    press = undefined
  }
  const hop = () => bump(kai, 'hop')

  // ---------------------------------------------------------------- the order
  let wares: { kinds: string[]; twists: string[] } = { kinds: [], twists: [] }
  let pick = { kind: '', twist: '' }
  const three = (all: { id: string }[], known: (id: string) => boolean) => {
    const list = all.map((k) => k.id).sort(() => Math.random() - 0.5)
    // What has not been made yet comes first.
    return list.sort((a, b) => +known(a) - +known(b)).slice(0, 3)
  }
  function restock() {
    wares = { kinds: three(x.kinds, (id) => s.tried.includes(id)), twists: three(x.twists, (id) => s.tried.includes(id)) }
    if (!s.made) wares = { kinds: ['bus', 'angeln', 'zombie'], twists: ['traurig', 'boden', 'oma'] }
    pick = { kind: wares.kinds[0], twist: wares.twists[0] }
  }
  function order() {
    quit()
    if (!wares.kinds.length) restock()
    const kinds = wares.kinds.map((id) => { const k = x.kindOf(id); return `<button data-kind="${id}">${art(k)}<b>${k.name}</b></button>` }).join('')
    const twists = wares.twists.map((id) => `<button data-twist="${id}"><b>${x.twistOf(id).name}</b></button>`).join('')
    screen.className = 'sp-screen is-order'
    screen.innerHTML = `<h2>${tr('Was soll Kai bauen?', 'What should Kai make?')}</h2><div class="sp-mix"><div>${kinds}</div><div>${twists}</div></div><p class="sp-wish"><b></b><small></small></p><button class="sp-new">${tr('Andere Zutaten', 'Other ingredients')}</button>`
    const draw = () => {
      for (const b of screen.querySelectorAll<HTMLElement>('[data-kind]')) b.classList.toggle('on', b.dataset.kind === pick.kind), b.setAttribute('aria-pressed', String(b.dataset.kind === pick.kind))
      for (const b of screen.querySelectorAll<HTMLElement>('[data-twist]')) b.classList.toggle('on', b.dataset.twist === pick.twist), b.setAttribute('aria-pressed', String(b.dataset.twist === pick.twist))
      const old = s.games.find((g) => g.kind === pick.kind && g.twist === pick.twist)
      $('.sp-wish b', screen).textContent = full(pick.kind, pick.twist)
      $('.sp-wish small', screen).textContent = old ? tr(`Gibt es schon. Wird Teil\u00a0${old.part + 1}.`, `It exists. Becomes part\u00a0${old.part + 1}.`) : tr('Kai baut es, du testest es.', 'Kai builds it, you test it.')
      const next = x.kindOf(pick.kind)
      load(cover(next.id))
      dev.style.setProperty('--c', next.color)
    }
    screen.onclick = (e) => {
      const b = (e.target as Element).closest<HTMLElement>('button')
      if (!b) return
      idle = 0
      if (b.dataset.kind) pick.kind = b.dataset.kind
      if (b.dataset.twist) pick.twist = b.dataset.twist
      if (b.classList.contains('sp-new')) return (toss(), restock(), order())
      tap()
      hop()
      bump($('.sp-wish b', screen), 'bump')
      draw()
    }
    draw()
    button(tr('Bauen', 'Build'), () => void make(pick.kind, pick.twist))
    root.classList.remove('selfy')
  }
  function button(text: string, act: () => void) {
    goButton.textContent = text
    press = act
  }
  goButton.onclick = () => {
    idle = 0
    bump(q('.sp-stick'), 'push')
    press?.()
  }

  // ---------------------------------------------------------------- four seconds of development
  /** Returns how finished it is (0 to 1). */
  async function build(kind: string, twist: string, secs = 4) {
    const me = turn
    const k = x.kindOf(kind)
    const own = [...k.steps].sort(() => Math.random() - 0.5).slice(0, 2)
    const lines = [own[0], x.twistOf(twist).step, own[1], any(x.steps)]
    const bits = ['eye', 'nose', 'tangle-a', 'fork', 'ear', 'sp-bein4', 'brain', 'up-ruhe', 'sp-bein1', 'finger-c', 'ball', 'up-tick'].sort(() => Math.random() - 0.5)
    screen.className = 'sp-screen is-build'
    screen.onclick = null
    screen.innerHTML = `<div class="sp-heap"></div><img class="sp-maker" alt="" src="/cut/kai.webp"><p class="sp-step"></p><div class="sp-bar"><i></i></div><b class="sp-pc">0${tr(' %', '%')}</b>`
    const heap = $('.sp-heap', screen)
    let p = 0
    let at = -1
    let sold = false
    let last = performance.now()
    const early = has('s-early')
    const push = () => {
      p += 0.035
      drum(rnd(4))
      bump($('.sp-maker', screen), 'hit')
    }
    screen.onpointerdown = push
    button(early ? tr('Reicht so', 'Good enough') : tr('Schneller!', 'Faster!'), () => (early && p > 0.2 ? (sold = true) : push()))
    dev.classList.add('works')
    await new Promise<void>((ok) => {
      const f = (now: number) => {
        if (turn !== me) return ok()
        p = Math.min(1, p + ((now - last) / 1000 / secs) * (S().pace > 1 ? 1.1 : 1))
        last = now
        const i = Math.min(3, Math.floor(p * 4))
        if (i !== at) {
          at = i
          $('.sp-step', screen).textContent = lines[i]
          bump($('.sp-step', screen), 'in')
          bump($('.sp-maker', screen), 'hit')
          thud()
          for (let j = 0; j < 2; j++) {
            const a = (i * 2 + j) * 2.4
            heap.append(html(`<img alt="" src="/cut/${bits[i * 2 + j]}.webp" style="left:${50 + Math.cos(a) * (31 + j * 9)}%;top:${42 + Math.sin(a) * 25}%;--r:${rnd(80) - 40}deg;animation-delay:${j * 90}ms">`))
          }
          hop()
        }
        $('.sp-bar i', screen).style.transform = `scaleX(${p})`
        $('.sp-pc', screen).textContent = `${Math.floor(p * 100)}${tr(' %', '%')}`
        if (p >= 1 || sold) ok()
        else requestAnimationFrame(f)
      }
      requestAnimationFrame(f)
    })
    screen.onpointerdown = null
    dev.classList.remove('works')
    return p
  }
  /** An order from start to shelf. */
  async function make(kind: string, twist: string) {
    if (game.paused || game.busy) return nope()
    quit()
    const me = turn
    tap()
    void tell('bauen')
    press = undefined
    const p = await build(kind, twist)
    if (turn !== me || !on_) return
    if (game.paused || game.busy) return order()
    await test(kind, twist, p)
  }

  // ---------------------------------------------------------------- testing, on the whole screen
  let stage: HTMLElement | undefined
  let closed: (() => void) | undefined
  const rect = (e: Element) => e.getBoundingClientRect()
  function enlarge() {
    game.paused = game.busy = true
    document.body.classList.add('sp-on')
    stage = html(`<section class="sp-play" aria-label="${tr('Testen', 'Testing')}"><div class="sp-box"></div><button class="sp-x" aria-label="${tr('Aufhören', 'Stop')}">${icon.close}</button></section>`)
    document.body.append(stage)
    const a = rect(screen)
    const b = rect(stage)
    stage.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, borderRadius: '60px' }, { transform: 'none', borderRadius: '0' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' })
    $('.sp-x', stage).onclick = () => leaveTest()
    addEventListener('keydown', esc)
    void sfx('stretch', 0.3)
  }
  const esc = (e: KeyboardEvent) => e.key === 'Escape' && leaveTest()
  /** Back to the machine. Works at any time. */
  function leaveTest() {
    if (!stage) return
    const el = stage
    stage = undefined
    removeEventListener('keydown', esc)
    round?.stop()
    round = undefined
    closed?.()
    closed = undefined
    const a = rect(screen)
    const b = rect(el)
    el.classList.add('off')
    el.animate([{ transform: 'none' }, { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: 0.4 }], { duration: 240, easing: 'ease-in', fill: 'forwards' })
    setTimeout(() => el.remove(), 230)
    document.body.classList.remove('sp-on', 'sp-live')
    game.paused = game.busy = false
    music('')
    restock()
    shelf()
    show()
    if (s.games.length && prizeDue()) void ceremony()
  }
  /** Everything on the big screen waits here: for a time, or for nothing if somebody has left. */
  const inside = (el: HTMLElement | undefined) => el !== undefined && el === stage

  /** Which little game fits. The first time it is the obvious one, later Kai also builds in what he likes. */
  const recent: string[] = []
  function playOf(kind: string) {
    const obvious = x.kindOf(kind).play
    const free = micros.map((m) => m.id).filter((id) => !recent.includes(id))
    const fresh = free.filter((id) => !ever.games['m-' + id])
    const id = !recent.includes(obvious) && (!ever.games['m-' + obvious] || Math.random() < 0.45) ? obvious : any(fresh.length ? fresh : free)
    recent.push(id)
    if (recent.length > 9) recent.shift()
    return id
  }
  async function playRound(id: string, twist: string, level: number, how: How) {
    const el = stage!
    const box = $('.sp-box', el)
    box.textContent = ''
    document.body.classList.add('sp-live')
    const m = byId(id)
    const known = ever.games['m-' + id] ?? 0
    round = m.make(box, level, { mood: x.twistOf(twist).mood, teach: !known, ...how })
    const r = round
    const won = await r.done
    ever.games['m-' + id] = known + 1
    document.body.classList.remove('sp-live')
    return { won, note: r.note }
  }
  async function verdict(won: boolean, note: string, ms = 1500) {
    const el = stage
    if (!el) return
    const word = won ? any(tr(['Läuft!', 'Fertig!', 'Verkaufen!'], ['It runs!', 'Ship it!', 'Done!'])) : has('s-bug') ? tr('Funktion!', 'Feature!') : any(tr(['Feature!', 'Das bleibt!', 'Auch gut!'], ['Feature!', 'Keep it!', 'Good enough!']))
    const v = html(`<div class="sp-verdict ${won ? 'won' : ''}"><b>${word}</b><p>${note}</p></div>`)
    el.append(v)
    won ? (ready(), mark(5)) : mark(1)
    await Promise.race([wait(ms), new Promise<void>((ok) => (v.onclick = () => ok())), new Promise<void>((ok) => (closed = ok))])
    v.remove()
  }
  /** Puts it on the shelf. The same order again becomes the next part. */
  function release(kind: string, twist: string, won: boolean, bare = false) {
    let g = s.games.find((y) => y.kind === kind && y.twist === twist)
    const rate = won ? 3.6 + Math.random() * 1.3 : 1.3 + Math.random() * 1.7
    if (g) {
      g.part++
      g.stars = Math.min(4.9, g.stars * 0.6 + rate * 0.4 + 0.15)
      g.won = won
    } else {
      g = { id: ++s.id, kind, twist, part: 1, stars: rate, sold: 0, won, patch: 0 }
      s.games.unshift(g)
    }
    g.stars = Math.round(g.stars * 10) / 10
    g.bare = bare
    s.made++
    for (const id of [kind, twist]) if (!s.tried.includes(id)) s.tried.push(id)
    if (s.tried.length > 24) s.tried = [kind, twist]
    // Old stock goes into the bargain bin.
    while (s.games.length > 18) {
      const old = [...s.games].filter((y) => y !== g).sort((a, b) => a.sold - b.sold)[0]
      s.games.splice(s.games.indexOf(old), 1)
      s.bin++
      s.binSold += old.sold
    }
    if (has('s-kiste') && s.made % 2 === 0) s.boxes++
    save()
    return g
  }
  /** How well a test pays. Unfinished games and bugs sell better once Kai has learned how. */
  const value = (won: boolean, p: number, level: number) => (won ? 1 + Math.min(0.6, level * 0.05) : has('s-bug') ? 1.25 : 0.45) * (has('s-early') ? 1 + (1 - p) * 0.9 : 1)

  async function test(kind: string, twist: string, p: number) {
    enlarge()
    const el = stage
    const old = s.games.find((g) => g.kind === kind && g.twist === twist)
    const level = Math.min(9, 1 + Math.floor(s.made / 6) + (old ? old.part : 0))
    void sfx('sp-start', 0.6)
    const { won, note } = await playRound(playOf(kind), twist, level, { bare: p < 0.8 })
    if (!inside(el)) return
    void tell(won ? 'gewonnen' : 'feature')
    await verdict(won, note)
    if (!inside(el)) return
    const g = release(kind, twist, won, p < 0.98 && has('s-early'))
    const n = worth('spiel', 50, 25) * value(won, p, level)
    await publish(g, n, p)
  }

  // ---------------------------------------------------------------- it is out
  function opinions(g: Title, n: number) {
    const k = x.kindOf(g.kind)
    const list = [any(k.reviews), x.twistOf(g.twist).review, ...[...(g.won ? x.good : x.bad)].sort(() => Math.random() - 0.5)].slice(0, n)
    const who = [...x.people].sort(() => Math.random() - 0.5)
    return list.map((text, i) => ({ text, who: who[i], n: i === 1 && !g.won ? 1 : i === 0 ? 5 : g.won ? 5 - (i % 2) : 1 + (i % 3) }))
  }
  const opinion = (o: ReturnType<typeof opinions>[0], i = 0) => `<li style="--i:${i}"><img alt="" src="${o.who[0]}"><div><b>${o.who[1]} ${stars(o.n)}</b><span>${o.text}</span></div></li>`
  async function publish(g: Title, n: number, p: number) {
    const el = stage
    if (!el) return
    const k = x.kindOf(g.kind)
    const pub = html(`<div class="sp-pub" style="--c:${k.color}"><div class="sp-pub-in">
      <div class="sp-pub-box">${pack(g)}</div>
      <div class="sp-pub-text"><small>${g.part > 1 ? tr(`Teil ${g.part} ist erschienen`, `Part ${g.part} is out`) : tr('Neu im Laden', 'Now in stores')}</small><h2>${nameOf(g)}</h2>
        <p class="sp-score">${stars(g.stars)}<b>${g.stars.toLocaleString(tr('de', 'en'))}</b><span class="sp-copies"><b>0</b> ${tr('verkauft', 'sold')}</span></p>
        <ul>${opinions(g, phone() ? 2 : 3).map(opinion).join('')}</ul>
        ${p < 0.98 && has('s-early') ? `<p class="sp-info">${tr(`Bei ${Math.floor(p * 100)} % verkauft. Je weniger fertig, desto besser.`, `Sold at ${Math.floor(p * 100)}%. The less finished, the better.`)}</p>` : ''}
        <div class="sp-next"><button class="sp-more">${tr('Direkt noch eins', 'Another one')}</button><button class="sp-done">${tr('Ins Regal damit', 'Put it on the shelf')}</button></div></div></div></div>`)
    el.append(pub)
    boom()
    const copies = 40 + rnd(60)
    g.sold += copies
    s.sold += copies
    const count = $('.sp-copies b', pub)
    for (let i = 1; i <= 9; i++) void wait(420 + i * 55).then(() => { count.textContent = String(Math.round((copies * i) / 9)); if (inside(el)) letter(i) })
    void wait(380).then(() => inside(el) && game.earn(Math.round(n), rect($('.sp-pack', pub))))
    if (g.won) void wait(500).then(() => inside(el) && heart())
    await new Promise<void>((ok) => {
      closed = ok
      $('.sp-more', pub).onclick = () => (ok(), tap(), pub.remove(), void series())
      $('.sp-done', pub).onclick = () => (tap(), leaveTest())
      $<HTMLButtonElement>('.sp-more', pub).focus({ preventScroll: true })
    })
  }

  // ---------------------------------------------------------------- one more, one more
  const lives = (n: number) => `<span class="sp-lives" aria-label="${tr(`${n} Finger übrig`, `${n} fingers left`)}">${[0, 1, 2].map((i) => `<img alt="" src="/cut/finger-${i === 1 ? 'b' : 'a'}.webp" class="${i < n ? '' : 'bent'}">`).join('')}</span>`
  async function series() {
    const el = stage
    if (!el) return
    let n = 0
    let left = 3
    let tempo = 1
    let again = false
    let counts = true
    void tell('serie')
    void music('/music/brainrot.mp3', 0.08)
    while (inside(el)) {
      const kind = any(x.kinds).id
      const twist = any(x.twists).id
      const faster = n > 0 && n % 4 === 0 && !again
      again = false
      if (faster) tempo = Math.min(1.9, tempo + 0.14)
      const best = ever.games.serie ?? 0
      const card = html(`<div class="sp-card" style="--c:${x.kindOf(kind).color}"><b class="sp-n">${n + 1}</b><h2>${faster ? tr('Schneller!', 'Faster!') : full(kind, twist)}</h2>${lives(left)}<small>${best ? `${tr('Bestwert', 'Best')}: ${best}` : tr('3 Finger, dann ist es Early Access', '3 fingers, then it is early access')}</small></div>`)
      el.append(card)
      faster ? (ready(), void sfx('sp-schneller', 0.6)) : thud()
      hop()
      await wait((faster ? 1250 : 1050) / Math.sqrt(tempo))
      card.remove()
      if (!inside(el)) return
      const level = Math.min(9, 1 + Math.floor(n / 3))
      const { won, note } = await playRound(playOf(kind), twist, level, { tempo })
      if (!inside(el)) return
      n++
      if (won && counts && n > best) ever.games.serie = n
      const g = release(kind, twist, won)
      g.sold += 20 + rnd(30)
      game.earn(Math.round(worth('spiel', 50, 25) * value(won, 1, level) * (0.55 + n * 0.02)), new DOMRect(innerWidth / 2 - 30, innerHeight * 0.45, 60, 60))
      if (!won) left--
      await verdict(won, note, 1050 / Math.sqrt(tempo))
      if (!inside(el)) return
      if (left > 0) continue
      if (!(await early(n, best, counts))) return leaveTest()
      left = 3
      tempo = 1
      again = true
      counts = false
    }
  }
  /** Three mistakes are not the end. They are a business model. */
  async function early(n: number, best: number, counts: boolean) {
    const el = stage!
    const record = counts && (ever.games.serie ?? 0) > best && best > 0
    void sfx('sp-early', 0.6)
    boom()
    void tell('early')
    const e = html(`<div class="sp-early"><div><small>${tr('3 Fehler', '3 mistakes')}</small><h2>Early Access</h2><p>${tr(`Dieses Spiel ist nicht vorbei. Es ist nur noch nicht fertig. ${n} Spiele in einer Serie${record ? '. Neuer Bestwert.' : counts ? `, Bestwert ${ever.games.serie ?? 0}.` : '. Für den Bestwert zählen nur die ersten 3 Finger.'}`, `This game is not over. It is just not finished. ${n} games in a row${record ? '. New best.' : counts ? `, best ${ever.games.serie ?? 0}.` : '. Only the first 3 fingers count for the best.'}`)}</p><div class="sp-packs">${s.games.slice(0, 4).map(pack).join('')}</div><div class="sp-next"><button class="sp-more">${tr('Trotzdem weiter', 'Keep going anyway')}</button><button class="sp-done">${tr('Ins Regal damit', 'Put them on the shelf')}</button></div></div></div>`)
    el.append(e)
    const go = await new Promise<boolean>((ok) => {
      closed = () => ok(false)
      $('.sp-more', e).onclick = () => ok(true)
      $('.sp-done', e).onclick = () => ok(false)
    })
    tap()
    e.remove()
    return go
  }

  // ---------------------------------------------------------------- the shelf
  const cards = new Map<number, HTMLElement>()
  function shelf() {
    for (const [id, c] of cards) if (!s.games.some((g) => g.id === id)) (c.remove(), cards.delete(id))
    for (const g of [...s.games].reverse()) {
      let c = cards.get(g.id)
      const look = `${g.part}|${g.bare}|${g.prize}`
      if (!c) {
        c = html(`<button class="sp-item"><div></div><em></em></button>`)
        c.onclick = () => file(g)
        cards.set(g.id, c)
        boards.prepend(c)
      }
      if (c.dataset.look !== look) {
        const fresh = c.dataset.look !== undefined
        c.dataset.look = look
        $('div', c).outerHTML = `<div>${pack(g)}</div>`
        if (fresh) bump(c, 'flip')
      }
    }
    q('.sp-shelf').classList.toggle('empty', !s.games.length)
    for (const e of boards.querySelectorAll('.sp-slot')) e.remove()
    for (let i = s.games.length; i < 6 || i % 2; i++) boards.append(html('<i class="sp-slot"></i>'))
    let bin = boards.querySelector<HTMLElement>('.sp-bin')
    if (s.bin && !bin) boards.append((bin = html(`<p class="sp-bin"><img alt="" src="/cut/up-futter.webp"><span></span></p>`)))
    if (bin) $('span', bin).textContent = tr(`Grabbeltisch: ${s.bin} Spiele`, `Bargain bin: ${s.bin} games`)
    sums()
  }
  function sums() {
    const speed = copies()
    const e = q('.sp-sum')
    const line = !s.games.length ? tr('Noch leer. Hier steht gleich dein erstes Spiel.', 'Still empty. Your first game goes here.') : speed ? tr(`${fmt(s.sold)} verkauft, ${fmt(speed, true)} pro Sekunde`, `${fmt(s.sold)} sold, ${fmt(speed, true)} per second`) : tr('Damit sie von selbst verkaufen, braucht dieser Bereich Grafikkarten aus dem Keller.', 'To sell by themselves they need graphics cards from the cellar.')
    if (e.textContent !== line) e.textContent = line
    for (const g of s.games) {
      const c = cards.get(g.id)
      const v = fmt(g.sold) + tr(' verkauft', ' sold')
      if (c && $('em', c).textContent !== v) $('em', c).textContent = v
    }
  }
  /** What the cards sell, in copies a second. */
  const copies = () => eco.rate(run, S(), 'spiel', true) / eco.unit(S(), 'spiel')
  function sell() {
    const n = copies() * Math.max(0, run.seconds - s.at)
    s.at = run.seconds
    if (!s.games.length || n <= 0) return
    const weigh = (g: Title) => g.stars * (1 + g.part * 0.35) * (g.prize ? 2 : 1)
    const all = s.games.reduce((a, g) => a + weigh(g), 0)
    for (const g of s.games) g.sold += (n * weigh(g)) / all
    s.sold += n
  }

  /** Everything about one game: opinions, the forum, patches, and the next part. */
  function file(g: Title) {
    if (game.paused || game.busy) return nope()
    rustle()
    const thread = x.threads[g.id % x.threads.length]
    const faceOf = (who: string) => (who === 'Kai' ? '/cut/kai.webp' : (x.people.find((p) => p[1] === who)?.[0] ?? '/faces/1.webp'))
    const e = html(`<div class="sp-veil"><article class="sp-file" role="dialog" aria-modal="true" aria-label="${nameOf(g)}" style="--c:${x.kindOf(g.kind).color}"><button class="sp-x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button>
      <div class="sp-file-l">${pack(g)}<p class="sp-fact"><b class="sp-has">${fmt(g.sold)}</b> ${tr('verkauft', 'sold')}</p><button class="sp-more">${tr(`Teil ${g.part + 1} bauen`, `Make part ${g.part + 1}`)}</button><button class="sp-patch">${tr('Patch einspielen', 'Ship a patch')}</button></div>
      <div class="sp-file-r"><h2>${nameOf(g)}</h2><p class="sp-score">${stars(g.stars)}<b>${g.stars.toLocaleString(tr('de', 'en'))}</b><span>${full(g.kind, g.twist)}</span></p>
        <ol class="sp-notes" hidden></ol>
        <details open><summary>${tr('Bewertungen', 'Reviews')}</summary><ul>${opinions(g, 5).map(opinion).join('')}</ul></details>
        <details><summary>${tr('Forum', 'Forum')}: ${thread[0]}</summary><ul>${thread.slice(1).map((l) => { const [who, text] = l.split('|'); return `<li><img alt="" src="${faceOf(who)}"><div><b>${who}</b><span>${text}</span></div></li>` }).join('')}</ul></details></div></article></div>`)
    const shut = () => {
      e.classList.add('off')
      removeEventListener('keydown', key)
      game.busy = false
      setTimeout(() => e.remove(), 180)
    }
    const key = (k: KeyboardEvent) => k.key === 'Escape' && shut()
    addEventListener('keydown', key)
    game.busy = true
    e.onclick = (k) => k.target === e && (tap(), shut())
    $('.sp-x', e).onclick = () => (tap(), shut())
    $('.sp-more', e).onclick = () => (shut(), void make(g.kind, g.twist))
    const patch = $<HTMLButtonElement>('.sp-patch', e)
    patch.onclick = async () => {
      patch.disabled = true
      g.patch++
      void sfx('glitch', 0.3)
      const notes = $('.sp-notes', e)
      notes.hidden = false
      notes.prepend(html(`<li><b>${g.part}.0.${g.patch}</b> ${x.patches[(g.id + g.patch * 5) % x.patches.length]}</li>`))
      g.stars = Math.min(5, Math.round((g.stars + (Math.random() < 0.8 ? 0.1 : -0.1)) * 10) / 10)
      $('.sp-score', e).replaceChildren(...html(`<p>${stars(g.stars)}<b>${g.stars.toLocaleString(tr('de', 'en'))}</b><span>${full(g.kind, g.twist)}</span></p>`).childNodes)
      game.earn(Math.round(worth('spiel', 6, 3)), rect(patch))
      crack(g.patch)
      await wait(2600)
      patch.disabled = false
    }
    for (const d of e.querySelectorAll('details')) d.ontoggle = () => d.open && d.previousElementSibling?.matches('details') && d.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    document.body.append(e)
    $<HTMLButtonElement>('.sp-more', e).focus({ preventScroll: true })
  }

  // ---------------------------------------------------------------- a box in a box
  function crates() {
    crate.hidden = !s.boxes
    $('b', crate).textContent = s.boxes > 1 ? String(s.boxes) : ''
    crate.setAttribute('aria-label', tr(`Überraschungskiste öffnen, ${s.boxes} da`, `Open a loot box, ${s.boxes} left`))
    q('.sp-decor').innerHTML = s.decor.map((d, i) => `<img alt="" src="/cut/${d}.webp" style="--i:${i}">`).join('')
  }
  crate.onclick = () => {
    if (game.paused || game.busy || !s.boxes) return nope()
    s.boxes--
    crates()
    game.busy = true
    void tell('kiste')
    const deep = 3 + rnd(4)
    let i = 0
    const e = html(`<div class="sp-veil sp-unbox"><p>${tr('Eine Überraschungskiste. Tippen zum Öffnen.', 'A loot box. Tap to open it.')}</p><button class="sp-nest" aria-label="${tr('Öffnen', 'Open')}"><img alt="" src="/cut/up-s-kiste.webp"></button></div>`)
    const nest = $('.sp-nest', e)
    $('img', nest).onerror = () => nest.classList.add('plain')
    const line = $('p', e)
    const shut = () => (e.classList.add('off'), (game.busy = false), setTimeout(() => e.remove(), 180), crates())
    const says = tr(['Darin ist eine Kiste.', 'Noch eine. Sie ist kleiner.', 'Diese klappert. Es ist eine Kiste.', 'Fast. Es ist eine Kiste.', 'Kisten sind auch Überraschungen.', 'Winzig. Aber eine Kiste.'], ['Inside is a box.', 'Another one. It is smaller.', 'This one rattles. It is a box.', 'So close. It is a box.', 'A box can be a surprise.', 'Tiny. But a box.'])
    let over = false
    nest.onclick = () => {
      if (over) return shut()
      i++
      plop(i + 1)
      crack(i)
      nest.style.setProperty('--k', String(0.86 ** i))
      bump(nest, 'pop')
      if (i < deep) return void (line.textContent = says[(i - 1) % says.length])
      over = true
      const [img, text] = any(x.prizes)
      line.textContent = text
      nest.classList.remove('plain')
      nest.innerHTML = img ? `<img alt="" src="/cut/${img}.webp">` : icon.heart
      nest.classList.add('gift')
      nest.style.setProperty('--k', '1')
      boom()
      ready()
      if (img) s.decor = [...s.decor, img].slice(-6)
      game.earn(Math.round(worth('spiel', img ? 25 : 70, img ? 12 : 35)), rect(nest))
      e.append(html(`<button class="sp-more">${tr('Behalten', 'Keep it')}</button>`))
      $('.sp-more', e).onclick = shut
    }
    document.body.append(e)
    rustle()
  }

  // ---------------------------------------------------------------- game of the year
  const marks = [5, 15, 40, 100, 250]
  const prizeDue = () => s.made >= (marks[s.prizes] ?? Infinity)
  async function ceremony() {
    await wait(700)
    if (!on_ || game.paused || game.busy) return
    s.prizes++
    game.paused = game.busy = true
    const four = [...s.games].sort(() => Math.random() - 0.5).slice(0, 4)
    const e = html(`<div class="sp-veil sp-gala"><div><small>${tr('Preisverleihung', 'Award night')}</small><h2>${tr('Spiel des Jahres', 'Game of the Year')}</h2><p>${tr(`${four.length} Nominierte. Alle von Kai.`, `${four.length} nominees. All by Kai.`)}</p><div class="sp-packs">${four.map(pack).join('')}</div></div></div>`)
    document.body.append(e)
    const list = [...e.querySelectorAll<HTMLElement>('.sp-pack')]
    void sfx('crowd', 0.3)
    await Promise.all([speak('sp-preis', false, true), wait(1500)])
    let i = 0
    const win = rnd(four.length)
    for (let k = 0; k < 13 || i % four.length !== win; k++) {
      i = k
      list.forEach((l, j) => l.classList.toggle('lit', j === i % four.length))
      drum(k)
      await wait(70 + k * k * 1.7)
    }
    await wait(500)
    const g = four[win]
    g.prize = s.prizes
    boom()
    list[win].classList.add('best')
    e.classList.add('done')
    $('p', e).textContent = tr(`${nameOf(g)}. Kai hat sich selbst umarmt.`, `${nameOf(g)}. Kai hugged himself.`)
    $('div', e).append(html(`<img class="sp-cup" alt="" src="/cut/trophy.webp">`), html(`<button class="sp-more">${tr('Applaus', 'Applause')}</button>`))
    game.earn(Math.round(worth('spiel', 250, 125)), rect(list[win]))
    await new Promise<void>((ok) => ($('button', e).onclick = () => ok()))
    shush()
    pop()
    e.classList.add('off')
    setTimeout(() => e.remove(), 200)
    game.paused = game.busy = false
    shelf()
  }

  // ---------------------------------------------------------------- Kai plays by himself
  let touched = 0
  async function itself() {
    quit()
    const me = turn
    const here = () => turn === me && on_ && has('s-selbst')
    selfy = true
    root.classList.add('selfy')
    touched = 0
    void tell('selbst')
    button(tr('Selbst bauen', 'Let me do it'), () => (tap(), order()))
    while (here()) {
      while ((game.paused || game.busy) && here()) await wait(400)
      if (!here()) return
      const old = s.games.length > 5 && Math.random() < 0.6 ? any(s.games) : undefined
      const kind = old?.kind ?? any(x.kinds).id
      const twist = old?.twist ?? any(x.twists).id
      const k = x.kindOf(kind)
      screen.onclick = null
      screen.className = 'sp-screen is-self'
      screen.style.setProperty('--c', k.color)
      screen.innerHTML = `<div class="sp-title"><small>${tr('Kai testet selbst', 'Kai is testing')}</small><b>${full(kind, twist)}</b></div>`
      hop()
      await wait(1150)
      if (!here()) return
      screen.innerHTML = '<div class="sp-box"></div><p class="sp-mutter"></p>'
      const line = $('.sp-mutter', screen)
      const say = (text: string) => ((line.textContent = text), bump(line, 'in'))
      let kicked = false
      round = byId(any(micros).id).make($('.sp-box', screen), 1 + rnd(5), {
        mute: true,
        mood: x.twistOf(twist).mood,
        bot: any([1, 1, 0.95, 0.8, 0.3]),
        meddle: () => {
          say(x.hands_off[Math.min(3, touched)])
          nope()
          if (++touched > 4) (kicked = true, round?.stop())
        },
      })
      void wait(1500 + rnd(1500)).then(() => here() && line.isConnected && !line.textContent && say(any(x.mutter)))
      const won = await round.done
      round = undefined
      if (!here()) return
      if (kicked) {
        touched = 0
        boom()
        void tell('raus')
        screen.innerHTML = `<div class="sp-title sp-gone"><small>${tr('Die Verbindung wurde beendet', 'Connection closed')}</small><b>${tr('Kai hat dich entfernt.', 'Kai has removed you.')}</b><p>${tr('Grund: Du bist ein Mensch.', 'Reason: you are human.')}</p></div>`
        await wait(3200)
        continue
      }
      const g = release(kind, twist, won)
      shelf()
      crates()
      bump(cards.get(g.id)!, 'flip')
      screen.innerHTML = `<div class="sp-title"><div class="sp-mini">${pack(g)}</div><b>${won ? tr('Bestanden', 'Passed') : tr('Feature', 'Feature')}</b><p>${tr(`„${(won ? any(x.good) : any(x.bad))}“`, `“${won ? any(x.good) : any(x.bad)}”`)}</p></div>`
      pop()
      await wait(1900)
    }
  }
  /** What the machine shows when nobody has asked for anything. */
  const show = () => {
    crates()
    if (has('s-selbst') && idle > 12) return void itself()
    order()
  }

  // ---------------------------------------------------------------- something crawls
  const bug = html(`<button class="sp-bug" hidden aria-label="${tr('Käfer befördern', 'Promote the bug')}">${[0, 1, 2, 3, 4, 5].map((i) => `<i style="--i:${i}"><img alt="" src="/cut/finger-b.webp"></i>`).join('')}<img alt="" src="/cut/eye.webp"><em></em></button>`)
  root.append(bug)
  const way = { x: -80, y: 300, a: 0, calm: 0 }
  function crawl(dt: number) {
    if (!has('s-bug')) return
    s.bug ||= 0.001
    if (s.bug > 1) return void ((s.bug -= dt), s.bug <= 1 && ((s.bug = 0.001), (way.x = -80), (way.a = 0)))
    if (bug.hidden) {
      bug.hidden = false
      $('em', bug).textContent = x.ranks[Math.min(6, s.rank)]
    }
    way.calm -= dt
    if (way.calm > 0) return
    const w = root.clientWidth
    const h = root.clientHeight
    if (way.calm < -2.4) way.calm = 0.5
    way.a += Math.sin(performance.now() / 700) * dt * 2.2
    // It keeps to the floor and turns around at the walls.
    if (way.x < 20 && Math.cos(way.a) < 0) way.a = 0
    if (way.x > w - 90 && Math.cos(way.a) > 0) way.a = Math.PI
    if (way.y > h - 80 && Math.sin(way.a) > 0) way.a = -way.a
    if (way.y < h * 0.55 && Math.sin(way.a) < 0) way.a = -way.a
    way.x += Math.cos(way.a) * 85 * dt
    way.y += Math.sin(way.a) * 85 * dt
    bug.style.transform = `translate(${way.x}px,${way.y}px)`
    bug.style.setProperty('--a', way.a + Math.PI / 2 + 'rad')
  }
  bug.onclick = () => {
    if (s.rank < 6) s.rank++
    plop(s.rank)
    thud()
    game.earn(Math.round(worth('spiel', 12 + s.rank * 4, 6 + s.rank * 2)), rect(bug))
    $('em', bug).textContent = x.ranks[s.rank]
    bump(bug, 'up')
    way.calm = 1.1
    void tell('bug')
    void wait(1100).then(() => {
      bug.hidden = true
      s.bug = 22
      if (s.rank >= 6) s.rank = 0
    })
  }

  // ---------------------------------------------------------------- toys on the machine
  q('.sp-ear').onclick = () => (bump(q('.sp-ear'), 'hop'), void sfx('scan', 0.4))
  kai.onclick = () => (hop(), pop())
  q('.sp-stick').onpointerdown = () => (crack(rnd(3)), bump(q('.sp-stick'), 'push'))
  root.addEventListener('pointermove', (e) => {
    const r = rect(q('.sp-stick'))
    if (r.width) q('.sp-stick').style.setProperty('--lean', `${Math.max(-26, Math.min(26, (e.clientX - r.left - r.width / 2) / 14))}deg`)
  })
  root.addEventListener('pointerdown', () => (idle = 0), true)

  let second = 0
  let sequel = 0
  on('bought', () => on_ && crates())
  store.stock()
  restock()
  shelf()
  return {
    enter() {
      bonus()
      on_ = true
      sell()
      shelf()
      store.stock()
      music('')
      if (startAt === 's-selbst') idle = 0
      show()
      void tell('hallo')
    },
    leave() {
      on_ = false
      quit()
    },
    calls: () => s.boxes > 0,
    step(dt) {
      store.step()
      crawl(dt)
      idle += dt
      second += dt
      if (second < 1) return
      second = 0
      sell()
      sums()
      if (game.paused || game.busy) return
      if (has('s-selbst') && !selfy && idle > 14 && screen.classList.contains('is-order')) void itself()
      // Sequels nobody has asked for
      if (has('s-teil9') && s.games.length && ++sequel > 9) {
        sequel = 0
        const g = any(s.games)
        g.part++
        s.made++
        shelf()
        const c = cards.get(g.id)
        if (c) boards.scrollTo({ top: c.offsetTop - boards.offsetTop - 60, left: c.offsetLeft - 60, behavior: 'smooth' })
        void tell('teil9')
        if (prizeDue()) void ceremony()
      }
    },
  }
}
