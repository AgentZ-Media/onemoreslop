// The area "Websites". Kai builds, asks before every step, and whatever is answered can be seen on the wall.
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './act2.css'
import { bought, feelings, hello, human, line, log, memory, noes, praise, relaunch, say, toast, torben, unread, voiced, waits, type Ask, type Fx } from './agent'
import { clients, pick, stop } from './arcs'
import { boom, buy as till, done, heart, mark, music, nope, plop, pop, press as click, release, sfx, shush, speak, tap, thud, unlock } from './audio'
import { creature, type Mood } from './creature'
import type { Offer } from './goods'
import type { Mount } from './hub'
import { $, bump, cut, decide, esc, ever, fmt, game, has, html, next, phone, rnd, rule, run, worth } from './kit'
import { lang, tr } from './lang'
import { known, shop, stamp } from './shop'
import type { Style } from './sites'
import { mine } from './use'
import { humans, wall, type Pin } from './wall'

/** Lives in run.store.act2. */
export type State = {
  sites: number
  visitors: number
  style: Style
  traits: string[]
  kept: string[]
  lost: string[]
  pins: Pin[]
  /** The page made by a person that is being asked about right now. */
  asked: string
  thing: '' | 'hund' | 'toaster'
  /** Where each story is. */
  arcs: Record<string, number>
  last: string
  /** 0 to 3, and how many log lines of it have been read. */
  chapter: number
  said: number
  flow: number
  /** Answers, yeses, and the quickest one in milliseconds. */
  told: number
  yes: number
  best: number
  /** Small Kais that joined or left because of an answer. */
  crew: number
  /** When somebody was here last, in seconds of the run, and what happens only once. */
  left: number
  did: string[]
}
const fresh = (): State => ({ sites: 1, visitors: 1, style: 'roh', traits: [], kept: [], lost: [], pins: [], asked: '', thing: '', arcs: {}, last: '', chapter: 0, said: 0, flow: 1, told: 0, yes: 0, best: 9900, crew: 0, left: 0, did: [] })

/** The fashion on the wall belongs to the newest of these offers. */
const fashions: [string, Style][] = [['w-bots', 'zeitung'], ['w-agentur', 'creme'], ['w-dienst', 'neon'], ['w-lila', 'indigo']]
const fashion = (): Style => fashions.find(([o]) => has(o))?.[1] ?? 'roh'
/** Every fashion has its own music, and all of it is licence-free. */
const loud: Record<Style, number> = { roh: 0.05, alt: 0.05, indigo: 0.1, neon: 0.13, creme: 0.14, zeitung: 0.16 }
const steps = ['w-kais', 'w-dienst', 'w-agentur', 'w-bots', 'w-alles']
const people = 3e5

type How = 'yes' | 'no' | 'alt' | 'love' | 'still' | 'cut'
type Pick = { yes?: string; no?: string; alt?: string; still?: boolean; who?: string; firm?: boolean; hints?: Partial<Record<How, string>> }

export const mount: Mount = (host) => {
  const old = run.store.act2 as Partial<State> | undefined
  const s: State = Object.assign(fresh(), old)
  s.style = fashion()
  run.store.act2 = s

  // ---------------------------------------------------------------- the page
  const root = html(`<div class="ac-root">
    <aside class="ac-side"><p class="ac-act"><i></i><b></b></p><div class="ac-scroll"></div><div class="ac-kai"></div></aside>
    <section class="ac-main">
      <dl class="ac-nums"><div><dt>1</dt><dd></dd></div><div><dt>1</dt><dd></dd></div></dl>
      <div class="ac-frame"><div class="ac-wall"></div></div>
      <div class="ac-ledge"><div class="ac-crew" aria-hidden="true"></div><div class="ac-keep"></div></div>
      <div class="ac-desk"><figure class="ac-who" hidden><img alt=""><figcaption></figcaption></figure>
        <p class="ac-q" role="status"></p>
        <div class="ac-keys"><div class="ac-no"></div><button class="ac-yes"><i></i><span>…</span></button><div class="ac-alt"></div></div>
        <p class="ac-hint"></p><div class="ac-flow"><b></b><i><u></u></i><small></small></div></div>
    </section>
    <aside class="ac-shop"></aside></div>`)
  mine(root)
  host.append(root)
  const q = $('.ac-q', root)
  const yes = $('.ac-yes', root)
  const label = $('span', yes)
  const fill = $('i', yes)
  const frame = $('.ac-frame', root)
  const foretell = $('.ac-hint', root)
  foretell.hidden = !rule('meinung')
  const meter = $('.ac-flow', root)
  const sides = { no: $('.ac-no', root), alt: $('.ac-alt', root) }
  const [sitesAt, guestsAt] = [...root.querySelectorAll<HTMLElement>('.ac-nums > div')]
  const diary = log($('.ac-scroll', root), s)
  const kai = creature($('.ac-kai', root))
  traits()
  s.chapter = [has('w-lila'), has('w-dienst'), has('w-bots')].filter(Boolean).length
  const web = wall($('.ac-wall', root), s, (kind, at) => used(kind, at))
  const goods = shop('web', $('.ac-shop', root), sold)

  // ---------------------------------------------------------------- time only passes while somebody is here
  let here = false
  let now = 0
  const naps = new Set<{ at: number; ok: () => void }>()
  const ticks = new Set<(dt: number) => void>()
  const nap = (ms: number) => new Promise<void>((ok) => naps.add({ at: now + ms, ok }))
  /** Nobody waits longer than this for a show that got stuck. */
  const soon = (p: Promise<unknown>, ms: number) => Promise.race([p, nap(ms)])

  // ---------------------------------------------------------------- numbers
  let big = s.sites
  const set = (e: Element, v: string) => e.textContent !== v && (e.textContent = v)
  const max = () => (rule('m-stur') ? 6 : 3)
  const floor = () => (rule('memo') ? 1 + (max() - 1) * 0.35 : 1)
  function count(dt: number) {
    big += (s.sites - big) * Math.min(1, dt * 6)
    if (Math.abs(s.sites - big) < Math.max(0.6, s.sites * 1e-4)) big = s.sites
    set($('dt', sitesAt), fmt(big))
    set($('dd', sitesAt), root.classList.contains('ac-toast') ? 'Toaster' : Math.round(big) === 1 ? 'Website' : 'Websites')
    set($('dt', guestsAt), fmt(s.visitors))
    set($('dd', guestsAt), s.visitors === 1 ? tr('Besucher. Das bist du', 'visitor. That’s you') : tr('Besucher. 1 bist du', 'visitors. 1 is you'))
    const m = max()
    const f = s.flow.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    set($('b', meter), `Flow ×${f}`)
    set($('small', meter), s.flow >= m - 0.01 ? 'Max' : `max ×${m}`)
    $('u', meter).style.transform = `scaleX(${0.02 + (0.98 * (s.flow - 1)) / (m - 1)})`
    meter.classList.toggle('hot', s.flow > 1.05)
  }
  const act = (t: string) => set($('.ac-act b', root), t)
  /** Likes for something the player has done here. */
  function pay(k: number, at?: Element) {
    // They rise from the wall, because nothing there has to be read.
    const r = (at ?? frame).getBoundingClientRect()
    game.earn(worth('web', 12, 8) * s.flow * k, at ? r : new DOMRect(r.left + r.width / 2 - 20, r.top + r.height * 0.35, 40, 40))
  }
  function grow(k = 1) {
    const own = [...run.own].filter((o) => o.startsWith('w-')).length
    s.sites += s.sites < 5 ? 1 : Math.ceil((s.sites * 0.13 + 1 + own * 3) * k * Math.sqrt(s.flow))
    web.grow()
  }
  /** Real people come back, or leave. */
  function move(n: number) {
    run.gone -= n
    if (n < 4e5) return
    diary.add(tr(`+${fmt(n)} Menschen sind wieder da`, `+${fmt(n)} people are back`))
    bump(guestsAt, 'up')
  }
  function traits(add?: string, off?: string) {
    const free = s.traits.filter((t) => t !== 'cookie' && t !== 'sandra' && t !== add && t !== off && !(add?.startsWith('logo') && t.startsWith('logo')))
    if (add) free.push(add)
    // More than 3 jokes at once are not funny, only full.
    s.traits = [...free.slice(-3), ...(has('w-cookie') ? ['cookie'] : []), ...(has('w-sandra') ? ['sandra'] : [])]
  }
  /** Pages that were opened large pay a little, too. */
  const spent = new Map<string, number>()
  function used(kind: string, at: DOMRect) {
    if (now < (spent.get(kind) ?? -1)) return
    spent.set(kind, now + 20_000)
    game.earn(worth('web', 4, 3), at)
    done(3)
  }

  // ---------------------------------------------------------------- the small Kais and the pages that stay have a shelf of their own
  function shelf() {
    const n = has('w-kais') ? Math.max(1, 4 + s.crew + steps.slice(1).reduce((a, o, i) => a + (has(o) ? [2, 3, 3, 4][i] : 0), 0)) : 0
    const box = $('.ac-crew', root)
    const show = Math.min(n, phone() ? 6 : innerWidth < 1400 ? 9 : 16)
    while (box.children.length < show) box.append(html(`<i style="--d:${-rnd(900)}ms;--h:${82 + rnd(18)}%">${cut('kai')}<u></u><u></u></i>`))
    while (box.children.length > show) box.lastElementChild!.remove()
    const keep = $('.ac-keep', root)
    if (keep.children.length !== s.kept.length) {
      keep.replaceChildren(...s.kept.map((id) => {
        const h = humans.find((x) => x.id === id)!
        const b = html(`<button aria-label="${esc(tr(`Öffnen: ${h.title}`, `Open: ${h.title}`))}" title="${esc(h.title)}"><img alt="" src="/web/${id}.webp"></button>`)
        b.onclick = () => web.look(id)
        return b
      }))
    }
    root.classList.toggle('ac-shelf', !!(show || s.kept.length))
  }

  // ---------------------------------------------------------------- his face
  const mood = (m: Mood) => kai.mood(m)
  let talk = 0
  /** The sentence stands next to him in large type, so only his lips move. */
  async function lips(text: string, slow: boolean) {
    const mine = ++talk
    const m = kai.el.querySelector<HTMLElement>('.cx-mouth')
    if (!m) return
    for (let i = 0; i < (slow ? text.length / 1.6 : Math.min(16, text.length / 5)) && mine === talk; i++) {
      m.dataset.m = String([1, 2, 1, 0][i % 4])
      await nap(95)
    }
    if (mine === talk) m.dataset.m = '0'
  }
  /** Resolves when he has finished speaking, if the sentence has a voice. */
  function speech(text: string, cls = '', voice = voiced[text]) {
    q.className = 'ac-q ' + cls
    const t = say(text, s)
    q.classList.toggle('long', t.length > 84)
    q.textContent = t
    bump(q, 'in')
    void lips(t, !!voice)
    return voice ? soon(speak(voice, false, true), 9000) : Promise.resolve()
  }
  function guest(id = '') {
    const c = clients[id]
    const f = $('.ac-who', root)
    if (c && f.dataset.id !== id) {
      $<HTMLImageElement>('img', f).src = `/folk/${c.pic}.webp`
      $('figcaption', f).textContent = c.name
      bump(f, 'in')
    }
    f.dataset.id = id
    f.hidden = !c
    $('.ac-desk', root).classList.toggle('two', !!c)
  }

  // ---------------------------------------------------------------- the button
  let answer: undefined | ((how: How) => void)
  let firm = false
  let p = 1
  let hurry = 0
  const push = () => {
    if (answer) return answer('yes')
    if (p >= 1) return
    // He works faster when somebody keeps pressing, but he still wants to finish his sentence.
    hurry = Math.min(1, hurry + 0.34)
    click(p)
    bump(yes, 'hit')
    if (Math.random() < 0.4) mood('work')
  }
  yes.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    unlock()
    push()
  })
  yes.addEventListener('click', (e) => e.detail === 0 && push())
  /** The keyboard stays on the button, unless somebody is busy elsewhere. */
  const focus = () => {
    const a = document.activeElement
    if (here && !web.busy() && (!a || a === document.body || $('.ac-desk', root).contains(a))) yes.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
  }

  /** What an offer brings has to be shown first. */
  const todo: (() => Promise<void>)[] = []
  /** He builds. The last sentence stays up in the meantime. */
  function work(ms: number) {
    p = 0
    hurry = 0
    label.textContent = tr('Schneller!', 'Faster!')
    root.classList.add('ac-busy')
    act(tr('Kai baut', 'Kai is building'))
    mood(s.chapter > 1 && Math.random() < 0.3 ? 'think' : 'work')
    let lines = 0
    const toasty = root.classList.contains('ac-toast')
    const some = toasty ? 2 : unread(s) > 0 && ms > 3000 ? 2 : 1
    return new Promise<void>((ok) => {
      const f = (dt: number) => {
        hurry = Math.max(0, hurry - dt * 0.55)
        p = todo.length ? 1 : Math.min(1, p + ((dt * 1000) / ms) * (1 + hurry * 2.2))
        fill.style.transform = `scaleX(${p})`
        if (lines < some && p > [0.12, 0.6][lines]) {
          lines++
          diary.add(toasty ? next(toast.lines) : line(s))
          pop()
        }
        if (p < 1) return
        ticks.delete(f)
        root.classList.remove('ac-busy')
        fill.style.transform = 'scaleX(0)'
        release()
        ok()
      }
      ticks.add(f)
    })
  }

  /** Everything stops until somebody has said something. */
  async function ask(text: string, o: Pick = {}) {
    guest(o.who)
    void speech(text, 'ask')
    act(tr('Kai wartet auf dich', 'Kai is waiting for you'))
    mood('idle')
    label.textContent = o.yes ?? tr('Ja', 'Yes')
    label.classList.toggle('long', label.textContent.length > 9)
    if (!phone()) {
      const b = yes.getBoundingClientRect()
      kai.look(b.left + b.width / 2, b.top)
    }
    mark(rnd(3))
    // Somebody may still be hammering. The question has to arrive first.
    await nap(420)
    firm = !!o.firm
    const start = now
    const limit = 1500 + text.length * 42
    const button = (how: How, t: string) => {
      const e = html(`<button class="${how}"><b>${t}</b>${o.hints?.[how] ? `<small>${o.hints[how]}</small>` : ''}</button>`)
      e.onclick = () => answer?.(how)
      return e
    }
    sides.no.replaceChildren(...(o.no ? [button('no', o.no)] : []))
    sides.alt.replaceChildren(...(o.alt ? [button('alt', o.alt)] : []), ...(rule('gefuehl') && !o.firm ? [button('love', tr('Ja, Kai', 'Yes, Kai'))] : []))
    root.classList.add('ac-asks')
    foretell.hidden = !rule('meinung')
    foretell.textContent = o.hints?.yes ? tr('Ja: ', 'Yes: ') + o.hints.yes : ''
    let slow = 15_000
    const got = await new Promise<How>((ok) => {
      const f = (dt: number) => {
        const t = now - start
        // The bar begins to empty when everybody has had time to read.
        if (t > limit) s.flow = Math.max(Math.min(s.flow, floor()), s.flow - dt * 0.12 * (max() - 1))
        if (o.still && t > 5200) answer?.('still')
        if (t > slow) (slow += 15_000), act(next(waits))
      }
      ticks.add(f)
      answer = (how) => (ticks.delete(f), (answer = undefined), ok(how))
      if (todo.length && !firm) answer('cut')
    })
    const took = now - start
    root.classList.remove('ac-asks')
    foretell.textContent = ''
    sides.no.replaceChildren()
    sides.alt.replaceChildren()
    focus()
    if (got === 'cut') return { got, quick: false }
    if (got === 'yes') (click(0.2), bump(yes, 'hit'))
    else tap()
    if (got !== 'no' && got !== 'still') {
      s.yes++
      s.best = Math.min(s.best, Math.max(300, took))
    }
    s.told++
    // Whoever answers faster than anybody can read has not answered at all.
    const quick = took < limit && took > 500
    if (quick) {
      s.flow = Math.min(max(), s.flow + (rule('m-stur') ? 0.55 : 0.34))
      bump(meter, 'up')
    }
    return { got, quick }
  }

  // ---------------------------------------------------------------- what an answer does
  /** People with a second opinion see it before they decide. */
  function hint(fx: Fx = {}, no = false) {
    if (!rule('meinung')) return ''
    const list = [
      fx.lose && tr(`−${fx.lose * 100} % Websites`, `−${fx.lose * 100}% websites`),
      fx.visitors && `+${fmt(fx.visitors * people)} ${tr('Menschen', 'people')}`,
      fx.trap && tr('Flow weg', 'flow gone'),
      fx.trait && tr('auf jeder Seite', 'on every page'),
      fx.off && tr('verschwindet überall', 'disappears everywhere'),
      fx.pin && tr('1 Seite ändert sich', 'changes 1 page'),
      no && rule('nein') && `+${fmt(12e5)} ${tr('Menschen', 'people')}`,
      !no && !fx.lose && tr('mehr Websites', 'more websites'),
    ].filter(Boolean) as string[]
    return list.slice(0, 2).join(', ')
  }
  async function apply(fx: Fx = {}, arc = '') {
    if (fx.visitors) (s.visitors += fx.visitors), move(fx.visitors * people)
    if (fx.axis) for (const k in fx.axis) run.axis[k as 'kai'] += fx.axis[k as 'kai']!
    if (fx.flag && !run.flags.has(fx.flag)) decide(fx.flag)
    if (fx.stop) stop(s.arcs, arc)
    if (fx.crew) (s.crew += fx.crew), shelf()
    if (fx.flash) bump(root, 'ac-flash')
    if (fx.trap) {
      s.flow = 1
      nope()
      bump(root, 'ac-shake')
    }
    if (fx.lose) {
      s.sites = Math.max(1, Math.ceil(s.sites * (1 - fx.lose)))
      boom()
      frame.classList.add('ac-void')
      void nap(1500).then(() => frame.classList.remove('ac-void'))
      web.grow()
    }
    if (fx.pin) void web.pin(fx.pin, fx.pinT ?? [])
    if ((fx.trait && !s.traits.includes(fx.trait)) || (fx.off && s.traits.includes(fx.off))) {
      traits(fx.trait, fx.off)
      act(tr('Kai ändert jede Seite', 'Kai is changing every page'))
      await soon(web.turn(), 7000)
    }
  }
  /** Little things that happen on the side. */
  function extras(quick: boolean) {
    if (quick && s.flow > max() * 0.8 && Math.random() < 0.5) diary.add(next(praise))
    else if (s.chapter && Math.random() < 0.16) void nap(900).then(() => (diary.torben(next(torben)), pop()))
    else if (rule('gefuehl') && Math.random() < 0.3) void nap(900).then(() => diary.add(next(feelings)))
    else if (rule('memo') && Math.random() < 0.3) void nap(900).then(() => diary.add(next(memory)))
  }

  // ---------------------------------------------------------------- questions
  async function question(a: Ask, arc = '', who = a.who) {
    const r = await ask(a.q, {
      who,
      no: a.no?.b ?? (rule('nein') && a !== hello && !a.still ? tr('Nein', 'No') : undefined),
      alt: a.alt?.b,
      still: !!a.still,
      hints: { yes: hint(a.fx), alt: hint(a.alt?.fx), no: hint(a.no?.fx, true) },
    })
    if (r.got === 'cut') return r
    const { got } = r
    diary.you(got === 'no' ? (a.no?.b ?? tr('Nein', 'No')) : got === 'still' ? '…' : got === 'love' ? tr('Ja, Kai', 'Yes, Kai') : got === 'alt' ? a.alt!.b : tr('Ja', 'Yes'))
    const fx = got === 'no' ? a.no?.fx : got === 'alt' ? a.alt!.fx : got === 'still' ? undefined : a.fx
    void speech(got === 'no' ? (a.no?.a ?? next(noes)) : got === 'still' ? a.still! : got === 'alt' ? a.alt!.a : a.a)
    mood(got === 'no' ? 'sad' : got === 'love' ? 'love' : 'happy')
    if (got === 'love') heart()
    if (got === 'no' && rule('nein')) (move(12e5), s.visitors++)
    if (!fx?.trap) pay(got === 'love' ? 1.3 : got === 'still' ? 3 : got === 'no' && rule('nein') ? 2 : 1)
    if (got !== 'no' && !fx?.lose) {
      grow(fx?.sites)
      run.gone += 6e5
    }
    done(Math.round(s.flow) + 1)
    extras(r.quick)
    await apply(fx, arc)
    return r
  }

  /** A page somebody made. A no counts here, always. */
  async function page(id: string) {
    const h = human[id]
    s.asked = id
    guest()
    mood('think')
    act(tr('Kai hat etwas gefunden', 'Kai found something'))
    void speech(tr('Moment. Hier war schon jemand.', 'Wait. Somebody was here before me.'), '', 'w-jemand')
    label.textContent = '…'
    root.classList.add('ac-human')
    await soon(web.show(id), 8000)
    const r = await ask(h.q, {
      no: tr('Nein', 'No'),
      firm: true,
      hints: rule('meinung') ? { yes: tr('Sie sieht aus wie alle anderen', 'It will look like all the others'), no: `+${fmt(6e6)} ${tr('Menschen. Sie bleibt für immer', 'people. It stays for good')}` } : {},
    })
    label.textContent = '…'
    if (r.got === 'no') {
      s.kept.push(id)
      s.asked = ''
      diary.you(tr('Nein', 'No'))
      mood('idle')
      s.visitors++
      if (s.kept.length === 1) decide('seite:bleibt', { mensch: 1 })
      pay(1.5)
      const said = speech(h.no, '', 'wa-bleibt')
      await soon(web.keep(id), 6000)
      move(6e6)
      shelf()
      if (rule('schutz')) diary.add(tr('+Steht jetzt unter Denkmalschutz. Es kommen Leute gucken.', '+Now a listed page. People are coming to look.'))
      await said
    } else {
      s.lost.push(id)
      s.asked = ''
      if (s.lost.length === 1) decide('seite:weg', { gier: 1 })
      diary.you(tr('Ja', 'Yes'))
      mood('happy')
      void speech(tr('Danke. Gleich ist es besser.', 'Thank you. It will be better in a moment.'), '', 'wa-besser')
      void nap(5600).then(() => speech(h.yes))
      run.gone += 4e6
      pay(1.5)
      await soon(web.improve(id), 14_000)
      grow()
    }
    root.classList.remove('ac-human')
    await nap(500)
  }

  // ---------------------------------------------------------------- what was bought
  async function sold(o: Offer, card: HTMLElement) {
    till()
    const first = !known(o)
    stamp(o, card)
    if (!ever.seen.includes('o:' + o.id)) ever.seen.push('o:' + o.id)
    todo.push(() => news(o.id, first))
    if (!firm) answer?.('cut')
  }
  async function news(id: string, first: boolean) {
    root.classList.remove('ac-busy')
    guest()
    label.textContent = '…'
    s.sites = Math.ceil(s.sites * 1.5 + 4)
    if (relaunch[id]) await redo(id)
    else if (id === 'w-alles') await modem()
    else {
      mood('happy')
      void speech(bought[id] ?? '')
      if (id === 'w-cookie' && first) await banners()
      traits()
      shelf()
      if (id === 'w-kais') thud()
      else await soon(web.turn(), 7000)
    }
    web.grow()
    await nap(1800)
  }
  /** Another fashion. For a moment there is no design at all, only what is underneath. */
  async function redo(id: string) {
    const r = relaunch[id]
    mood('think')
    act(tr('Kai hat einen neuen Geschmack', 'Kai has a new taste'))
    await Promise.all([speech(r.q), nap(2200)])
    diary.add(tr('$Lösche Design => 1 Geschmack entfernt', '$Delete design => 1 taste removed'))
    s.style = fashion()
    const level = [has('w-lila'), has('w-dienst'), has('w-bots')].filter(Boolean).length
    if (level !== s.chapter) (s.chapter = level), (s.said = 0)
    const poster = html(`<div class="ac-poster" data-s="${s.style}">${r.pic ? cut(r.pic) : '<i class="cut"></i>'}<h2>${r.big}</h2></div>`)
    frame.append(poster)
    if (here) tune()
    boom()
    void sfx('glitch', 0.5)
    mood('work')
    // The pages turn over as the poster leaves.
    await nap(1500)
    traits()
    const turned = web.turn()
    await nap(900)
    poster.classList.add('off')
    void nap(500).then(() => poster.remove())
    void speech(r.a)
    mood('happy')
    shelf()
    await soon(turned, 7000)
  }
  /** The old internet comes past once more and says goodbye. */
  async function modem() {
    mood('think')
    void speech(tr('Ich habe das alte Internet gefunden. Es war noch eingesteckt.', 'I found the old internet. It was still plugged in.'), '', 'w-stecker')
    act(tr('Kai wählt sich ein', 'Kai is dialling in'))
    void sfx('modem', 0.6)
    await soon(web.turn('alt'), 7000)
    await nap(2600)
    const rest = humans.filter((h) => !s.kept.includes(h.id) && !s.lost.includes(h.id))
    s.lost.push(...rest.map((h) => h.id))
    void speech(bought['w-alles'])
    mood('happy')
    shelf()
    await soon(web.turn(), 7000)
    if (rest.length) diary.add(tr(`$Ersetze ${fmt(rest.length)} Seiten von Menschen => Fertig. Sie waren sehr leicht.`, `$Replace ${fmt(rest.length)} pages by people => Done. They were very light.`))
    if (s.kept.length) diary.add(tr(`${fmt(s.kept.length)} ${s.kept.length > 1 ? 'wollten' : 'wollte'} nicht. Ich habe daran gerüttelt.`, `${fmt(s.kept.length)} of them refused. I did shake them.`))
  }
  /** 5 banners, and everybody has to agree. */
  async function banners() {
    const lines = tr(
      ['Dürfen wir Cookies speichern?', 'Dürfen wir auch die Krümel speichern?', 'Berechtigtes Interesse: Wir sind neugierig.', 'Partner 212 möchte Hallo sagen.', 'Dürfen wir fragen, ob wir fragen dürfen?'],
      ['May we store cookies?', 'May we store the crumbs, too?', 'Legitimate interest: we are nosy.', 'Partner 212 would like to say hello.', 'May we ask whether we may ask?'],
    )
    const box = html('<div class="ac-banners"></div>')
    frame.append(box)
    let open = lines.length
    let ok = () => {}
    const all = new Promise<void>((f) => (ok = f))
    for (const [i, t] of lines.entries()) {
      const b = html(`<div style="--x:${[6, 38, 20, 44, 12][i]}%;--y:${[8, 22, 40, 56, 70][i]}%"><p>${t}</p><button>${tr('Ja', 'Yes')}</button><button>${tr('Auch ja', 'Also yes')}</button></div>`)
      b.onclick = (e) => {
        if (!(e.target as Element).closest('button')) return
        pay(0.5, b)
        plop(5 - open)
        b.remove()
        if (!--open) ok()
      }
      box.append(b)
      pop()
      await nap(220)
    }
    act(tr('5 Fragen von Partnern', '5 questions from partners'))
    await Promise.race([all, nap(10_000)])
    if (open) diary.add(tr('Keine Antwort. Ich werte das als Ja.', 'No answer. I am counting that as a yes.'))
    box.remove()
  }

  /** He runs out of memory and keeps the least useful part. */
  async function forget() {
    act(tr('Kai räumt auf', 'Kai is tidying up'))
    label.textContent = '…'
    guest()
    void speech(tr('Mein Kopf ist voll. Ich fasse kurz zusammen.', 'My head is full. Let me summarise.'))
    mood('think')
    await diary.squash(tr('Es ging um Toast.', 'It was about toast.'), nap)
    root.classList.add('ac-toast')
    boom()
    const box = html(`<div class="ac-bread" aria-hidden="true">${Array.from({ length: phone() ? 9 : 18 }, (_, i) => `<div style="--i:${i}"><img alt="" src="/web/s4.webp"><b>${toast.names[i % toast.names.length]}</b></div>`).join('')}</div>`)
    frame.append(box)
    for (const a of toast.asks) {
      if ((await question(a)).got === 'cut') break
      await work(2200)
    }
    root.classList.remove('ac-toast')
    box.classList.add('off')
    void nap(700).then(() => box.remove())
    void speech(rule('memo') ? tr('Da bist du ja. Dich hatte ich nicht vergessen, nur alles andere.', 'There you are. I had not forgotten you, just everything else.') : tr('Ich habe mich wieder. Die Toaster lasse ich stehen.', 'I am back. I will leave the toasters up.'))
    mood('happy')
  }

  // ---------------------------------------------------------------- and on and on
  const once = (id: string) => !s.did.includes(id) && !!s.did.push(id)
  /** Horst comes first. After him in any order. */
  const stranger = () => {
    const rest = humans.filter((h) => !s.kept.includes(h.id) && !s.lost.includes(h.id))
    return (s.kept.length + s.lost.length ? rest[rnd(rest.length)] : rest[0])?.id
  }
  async function story() {
    if (once('hallo')) {
      mood('happy')
      act('Kai')
      await Promise.all([speech(tr('Hier baue ich Websites. Du sagst Ja, ich baue.', 'This is where I build websites. You say yes, I build.'), '', 'w-hier'), nap(2600)])
    }
    if (!s.thing) {
      const r = await question(hello)
      if (r.got !== 'cut') s.thing = r.got === 'alt' ? 'toaster' : 'hund'
    } else void speech(tr('Wo waren wir?', 'Where were we?'), '', 'w-wo')
    let since = 0
    for (;;) {
      while (todo.length) await todo.shift()!()
      await work(1900 + q.textContent!.length * 24)
      if (todo.length) continue
      const id = s.asked || (since > 5 && s.sites > 8 && stranger())
      if (id) {
        since = 0
        await page(id)
      } else if (has('w-agentur') && since > 2 && once('toast')) await forget()
      else {
        since++
        const n = pick(s.arcs, s.told, s, s.last, rule)
        const r = await question(n.ask, n.arc, n.who)
        if (r.got === 'cut') continue
        s.last = n.arc
        if (n.arc) s.arcs[n.arc] = (s.arcs[n.arc] ?? 0) + 1
      }
    }
  }

  const tune = () => void music(`/music/${s.style === 'roh' || s.style === 'alt' ? 'indigo' : s.style}.mp3`, loud[s.style])
  // Small Kais build on their own.
  let crew = 0
  let begun = false
  let gone = 0
  shelf()
  addEventListener('resize', shelf)
  return {
    enter() {
      here = true
      web.awake(true)
      tune()
      goods.stock()
      const away = run.seconds - s.left
      if (begun || s.told) {
        const n = has('w-kais') && s.left && away > 20 ? Math.ceil(s.sites * Math.min(1, away * 0.0008)) : 0
        if (n) (s.sites += n), web.grow(), diary.add(tr(`+${fmt(n)} Websites, während du weg warst. Du hast nicht gefehlt. Doch.`, `+${fmt(n)} websites while you were out. You were not missed. You were.`))
      }
      focus()
      if (begun) return
      begun = true
      void story()
    },
    leave() {
      here = false
      gone = performance.now()
      s.left = run.seconds
      web.awake(false)
      music('')
      shush()
    },
    /** A question that has been waiting for a minute may ring at the door. */
    calls: () => !here && !!answer && performance.now() - gone > 60_000,
    step(dt) {
      if (game.paused) return
      dt = Math.min(dt, 0.25)
      now += dt * 1000
      for (const n of [...naps]) if (now >= n.at) (naps.delete(n), n.ok())
      for (const f of [...ticks]) f(dt)
      count(dt)
      goods.step()
      if (has('w-kais') && (crew += dt) > 3) {
        crew = 0
        s.sites += Math.ceil(s.sites * 0.004)
        web.grow()
      }
    },
  }
}
