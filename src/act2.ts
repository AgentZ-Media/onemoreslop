// Act 2. Nobody needs pictures any more: Kai builds websites, and the only thing left to do is to say yes.
// Every few minutes he redesigns everything, this page included.
import '@fontsource-variable/bricolage-grotesque/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './act2.css'
import { always, asks, feelings, hello, human, line, log, memory, more, noes, praise, relaunch, say, toast, torben, unread, voiced, waits, type Ask, type Fx } from './agent'
import { boom, buy, done, heart, hush, mark, music, nope, plop, pop, press as click, ready, release, sfx, speak, tap, thud, unlock } from './audio'
import { creature, type Mood } from './creature'
import { $, bump, cut, everybody, fmt, game, html, next, phone, rnd, speed, wait } from './kit'
import { tr } from './lang'
import { tip } from './tip'
import { bud, fingers, grown, ids, ripe, sheet, star } from './tree'
import { humans, wall } from './wall'

export type Style = 'indigo' | 'neon' | 'creme' | 'zeitung'
export type Branch = 'masse' | 'kai' | 'mensch'
export type EndId = 'gut' | 'viel' | 'kai' | 'weg'
/** Lives in game.store.act2. */
export type State = {
  sites: number; visitors: number; credits: number; nodes: string[]; style: Style; always: number; kept: string[]; lost: string[]; asked: string
  thing: '' | 'hund' | 'toaster'
  /** 0 to 3, and how many questions and log lines of it are done. */
  chapter: number; step: number; said: number
  flow: number; yes: number; best: number
  /** People who have left, and what happens only once. */
  gone: number; did: string[]
}
export type Sum = { seconds: number; pictures: number; likes: number }

const styles: Style[] = ['indigo', 'neon', 'creme', 'zeitung']
/** What each fashion says about itself. An *italic* word becomes whatever that fashion does to a word. */
const fashion = {
  indigo: { badge: tr('✨ Neu: Kai baut jetzt Websites', '✨ New: Kai builds websites now'), h1: tr('Das Internet. *Nur schneller.*', 'The internet. *But faster.*') },
  neon: { badge: tr('Alle Systeme laufen', 'All systems running'), h1: tr('Kein Code. Kein Schlaf. *Nur Kai.*', 'No code. No sleep. *Just Kai.*') },
  creme: { badge: tr('Ausgabe Nr. 3', 'Issue no. 3'), h1: tr('Websites, mit *Bedacht* gemacht.', 'Websites, *thoughtfully* made.') },
  zeitung: { badge: tr('Kai · Kai · Kai', 'Kai · Kai · Kai'), h1: tr('Kai eröffnet Kai *→*', 'Kai opens Kai *→*') },
}
/** Boxes that pile up on both sides of the button. Nothing is ever taken away, it is only restyled. */
const boxes: [string, string][] = [
  [
    `<ul class="ac-three">${tr([['⚡', 'Schnell', 'Schneller als nötig'], ['🎯', 'Präzise', 'Ungefähr'], ['💜', 'Lila', 'Aus Überzeugung']], [['⚡', 'Fast', 'Faster than needed'], ['🎯', 'Precise', 'More or less'], ['💜', 'Purple', 'On principle']]).map(([i, a, b]) => `<li><i>${i}</i><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`,
    '',
  ],
  [
    `<dl class="ac-stat"><div><dt>${tr('99,9 %', '99.9%')}</dt><dd>Uptime</dd></div><div><dt>${tr('0,1 %', '0.1%')}</dt><dd>${tr('Besuch', 'visits')}</dd></div><div><dt>${tr('4,9', '4.9')} ★</dt><dd>${tr('von mir', 'by me')}</dd></div></dl>`,
    `<blockquote class="ac-quote"><p>${tr('„Hat mein Leben verändert. Ich weiß nicht mehr, wie.“', '“It changed my life. I forget how.”')}</p><cite>Sandra K. ✓</cite></blockquote>`,
  ],
  [
    `<p class="ac-creed">${tr('Wir glauben an Weniger. Deshalb haben wir so viel davon gemacht.', 'We believe in less. That is why we made so much of it.')}</p>`,
    `<div class="ac-mail"><b>${tr('Briefe von Kai', 'Letters from Kai')}</b><span>${tr('Einmal pro Minute. Handverlesen.', 'Once a minute. Hand-picked.')}</span><u>${tr('Sanft abonnieren', 'Gently subscribe')}</u></div>`,
  ],
  [
    `<ol class="ac-news">${tr([['Lage', 'Alles ist fertig'], ['Wetter', 'Wird nachgeladen'], ['Sport', 'Kai 4 : 4 Kai'], ['Kleinanzeigen', 'Suche Leser']], [['World', 'Everything is done'], ['Weather', 'Still loading'], ['Sport', 'Kai 4 : 4 Kai'], ['Classifieds', 'Reader wanted']]).map(([a, b], i) => `<li><small>0${i + 1} / ${a}</small>${b}&nbsp;→</li>`).join('')}</ol>`,
    `<table class="ac-plans">${tr([['Kostenlos', '0 €'], ['Umsonst', '29 €'], ['Vergeblich', '99 €']], [['Free', '$0'], ['For nothing', '$29'], ['In vain', '$99']]).map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`,
  ],
]
/** How many people somebody keeps on the internet, as a share of everybody. */
const few = 0.004

const fresh = (): State => ({ sites: 0, visitors: 1, credits: 0, nodes: [], style: 'indigo', always: 0, kept: [], lost: [], asked: '', thing: '', chapter: 0, step: 0, said: 0, flow: 1, yes: 0, best: 9900, gone: 0, did: [] })
const em = (t: string) => t.replace(/\*(.+?)\*/, '<em>$1</em>')
/** Nobody waits longer than this for a show that got stuck. */
const soon = (p: Promise<unknown>, ms: number) => Promise.race([p, wait(ms)])

export async function start(resume: boolean, sum: () => Sum) {
  const s = Object.assign(fresh(), game.store.act2 as State | undefined)
  game.store.act2 = s
  game.paused = true
  if (!resume) await tip()
  document.body.classList.add('act2')
  if (s.gone) game.gone = s.gone
  else s.gone = game.gone
  const over = (): EndId | undefined => (s.always > 2 ? 'weg' : (['masse', 'kai', 'mensch'] as const).map((b, i) => (grown(s, b) > 3 ? (['viel', 'kai', 'gut'] as const)[i] : undefined)).find(Boolean))
  if (over()) return void (await import('./ends')).finale(over()!, sum())
  /** Every fashion has its own music, and all of it is licence-free. */
  const tune = () => void music(`/music/${s.style}.mp3`, { indigo: 0.1, neon: 0.13, creme: 0.14, zeitung: 0.16 }[s.style])
  hush(false)
  tune()

  // ---------------------------------------------------------------- the page
  const root = html(`<div class="ac-root">
    <aside class="ac-side"><header class="ac-bar"><i></i><b></b></header><div class="ac-kai"></div>
      <button class="ac-purse"><i></i>${star}<b></b><span></span></button></aside>
    <section class="ac-main">
      <header class="ac-head"><p class="ac-badge"></p><h1></h1><dl class="ac-nums"><div><dt>0</dt><dd></dd></div><div class="ac-guests"><dt>1</dt><dd></dd></div></dl></header>
      <div class="ac-frame"><div class="ac-wall"></div><div class="ac-minis" aria-hidden="true"></div></div>
      <div class="ac-desk"><aside class="ac-flank" aria-hidden="true"><div></div></aside>
        <div class="ac-ask"><p class="ac-q" role="status"></p><i class="ac-time"><u></u></i>
          <div class="ac-keys"><div class="ac-left"></div><button class="ac-yes"><i></i><span></span></button><div class="ac-right"></div></div><b class="ac-flow"></b></div>
        <aside class="ac-flank" aria-hidden="true"><div></div></aside></div>
    </section></div>`)
  document.body.append(root)
  const q = $('.ac-q', root)
  const yes = $('.ac-yes', root)
  const label = $('span', yes)
  const fill = $('i', yes)
  const purse = $('.ac-purse', root)
  const [left, right] = ['.ac-left', '.ac-right'].map((x) => $(x, root))
  const diary = log(html('<div class="ac-scroll"></div>'), s)
  $('.ac-bar', root).after(diary.box.parentElement!)
  const kai = creature($('.ac-kai', root))
  // They grow on his body, so they lean when he leans.
  const head = fingers(kai.el.querySelector<HTMLElement>('.cx-breath') ?? kai.el, s)
  const web = wall($('.ac-wall', root), s)
  const has = (id: string) => s.nodes.includes(id)

  /** Everything that depends on the fashion. */
  function dress() {
    const f = fashion[s.style]
    root.dataset.s = s.style
    root.dataset.n = String(s.chapter)
    $('.ac-badge', root).textContent = f.badge
    $('h1', root).innerHTML = em(f.h1)
    const flanks = root.querySelectorAll('.ac-flank > div')
    flanks.forEach((e, i) => (e.innerHTML = boxes.slice(0, s.chapter + 1).map((b) => b[i]).reverse().join('')))
    furnish()
  }
  /** Everything that depends on what has grown. */
  function furnish() {
    for (const id of s.nodes) root.classList.add('ac-has-' + id)
    const n = has('kiki') ? 9 : has('agenten') ? 3 : 0
    const box = $('.ac-minis', root)
    while (box.children.length < n) box.append(html(`<i style="--d:${-rnd(900)}ms;--h:${72 + rnd(44)}px">${cut('kai')}<u></u><u></u></i>`))
    head.draw()
    root.style.setProperty('--grown', String(Math.max(...ids.map((b) => grown(s, b)))))
  }
  const big = [0, 0]
  function count() {
    const t = Math.min(1, 0.16 * speed)
    big[0] += (s.sites - big[0]) * t
    if (Math.abs(s.sites - big[0]) < Math.max(0.6, s.sites * 0.001)) big[0] = s.sites
    const set = (e: Element, v: string) => e.textContent !== v && (e.textContent = v)
    const [a, b] = root.querySelectorAll('.ac-nums > div')
    set($('dt', a), fmt(big[0]))
    set($('dd', a), root.classList.contains('ac-toast') ? tr('Toaster', 'toasters') : s.sites === 1 ? 'Website' : 'Websites')
    set($('dt', b), fmt(s.visitors))
    set($('dd', b), (s.visitors === 1 ? tr('Besucher heute. Das bist du.', 'visitor today. That’s you.') : tr('Besucher heute. Einer bist du.', 'visitors today. One is you.')) + (has('kiki') ? `\n+ ${fmt(s.sites * 3)} Bots` : ''))
    const goal = Math.min(...ids.map((x) => bud(s, x)?.cost ?? 1e9).filter((c) => c > s.credits || !ripe(s).length))
    set($('b', purse), fmt(s.credits))
    const can = ripe(s).length > 0
    set($('span', purse), can ? tr('Kai kann wachsen', 'Kai can grow') : `${tr('von', 'of')} ${fmt(goal)}`)
    $('i', purse).style.width = (can ? 100 : Math.min(100, (s.credits / goal) * 100)) + '%'
    if (can && !purse.classList.contains('can')) ready()
    purse.classList.toggle('can', can)
    set($('.ac-flow', root), s.flow > 1 ? `Flow ×${s.flow}` : '')
  }
  const act = (t: string) => ($('.ac-bar b', root).textContent = t)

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
      await wait(95)
    }
    if (mine === talk) m.dataset.m = '0'
  }
  function speech(text: string, cls = '') {
    q.className = 'ac-q ' + cls
    q.classList.toggle('long', text.length > 74)
    q.textContent = say(text, s)
    bump(q, 'in')
    const line = voiced[text]
    if (line) void speak(line, false)
    void lips(text, !!line)
  }

  // ---------------------------------------------------------------- the only button
  let answer: undefined | ((how: 'yes' | 'left' | 'right' | 'auto' | 'still') => void)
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
  const focus = () => yes.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
  focus()

  let open = false
  /** He builds. The last sentence stays up in the meantime. */
  function work(ms: number) {
    p = 0
    hurry = 0
    label.textContent = tr('Schneller!', 'Faster!')
    root.classList.add('ac-busy')
    act(tr('Kai arbeitet', 'Kai is working'))
    if (s.chapter > 1 && Math.random() < 0.3) mood('think')
    else mood('work')
    let last = performance.now()
    let lines = 0
    // Two lines per job while there are plenty, then one, so that nothing is said twice.
    const toasty = root.classList.contains('ac-toast')
    const some = toasty || s.chapter > 2 ? 1 + rnd(2) : Math.min(unread(s), ms > 3000 && unread(s) > asks[s.chapter].length - s.step + 2 ? 2 : 1)
    return new Promise<void>((ok) => {
      const f = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000) * speed
        last = now
        if (!open) {
          hurry = Math.max(0, hurry - dt * 0.55)
          p = Math.min(1, p + ((dt * 1000) / ms) * (1 + hurry * 1.9))
        }
        fill.style.width = p * 100 + '%'
        if (lines < some && p > [0.12, 0.6][lines]) {
          lines++
          diary.add(toasty ? next(toast.lines) : line(s))
          pop()
        }
        if (p < 1) return void requestAnimationFrame(f)
        root.classList.remove('ac-busy')
        fill.style.width = '0'
        release()
        ok()
      }
      requestAnimationFrame(f)
    })
  }

  type Pick = { yes?: string; left?: [string, string][]; right?: [string, string][]; still?: boolean; auto?: boolean; cls?: string }
  /** Everything stops until somebody has said something. */
  async function ask(text: string, o: Pick = {}) {
    speech(text, 'ask ' + (o.cls ?? ''))
    act(tr('Kai wartet auf dich', 'Kai is waiting for you'))
    mood('idle')
    label.textContent = o.yes ?? tr('Ja', 'Yes')
    label.classList.toggle('long', label.textContent.length > 9)
    const b = yes.getBoundingClientRect()
    kai.look(b.left + b.width / 2, b.top)
    let how = 'yes'
    const t0 = performance.now()
    const limit = (1500 + text.length * 42) * (has('lob') ? 1.5 : 1)
    const time = $('.ac-time', root)
    root.classList.add('ac-asks')
    mark(rnd(3))
    // Somebody may still be hammering. The question has to arrive first.
    await wait(420)
    const side = (box: HTMLElement, list: [string, string][] = [], key: 'left' | 'right') =>
      box.replaceChildren(...list.map(([t, cls]) => {
        const e = html<HTMLButtonElement>(`<button class="${cls}">${t}</button>`)
        e.onclick = () => ((how = cls || key), answer?.(key))
        return e
      }))
    side(left, o.left, 'left')
    side(right, o.right, 'right')
    time.style.setProperty('--t', limit / speed + 'ms')
    bump(time, 'run')
    const got = await new Promise<'yes' | 'left' | 'right' | 'auto' | 'still'>((ok) => {
      answer = ok
      if (o.auto) void wait(1300).then(() => ok('auto'))
      if (o.still) void wait(5200).then(() => ok('still'))
      void (async () => {
        while (answer === ok) {
          await wait(15_000)
          if (answer === ok && !open) void kai.say(next(waits), 1500)
        }
      })()
    })
    answer = undefined
    const took = (performance.now() - t0) * speed
    time.classList.remove('run')
    root.classList.remove('ac-asks')
    side(left, [], 'left')
    side(right, [], 'right')
    focus()
    if (got === 'auto') {
      // His finger is quicker than yours.
      const r = yes.getBoundingClientRect()
      const f = html(`<img class="ac-self" alt="" src="/cut/arm.webp" style="left:${r.left + r.width / 2}px;top:${r.top}px">`)
      root.append(f)
      await wait(230)
      void wait(500).then(() => f.remove())
    }
    if (got === 'yes' || got === 'auto') (click(0.2), bump(yes, 'hit'))
    else tap()
    if (got !== 'left' && got !== 'still') {
      s.yes++
      s.best = Math.min(s.best, Math.max(100, took))
    }
    const quick = took < limit && got !== 'auto'
    const flow = s.flow
    s.flow = quick ? Math.min(5, s.flow + 1) : has('memo') || got === 'auto' ? s.flow : 1
    if (s.flow > flow) bump($('.ac-flow', root), 'up')
    return { got, how, quick }
  }

  // ---------------------------------------------------------------- what an answer is worth
  function pay(base = [2, 5, 10, 20][s.chapter]) {
    const double = ['kiki', 'gefuehl', 'torben'].filter(has).length
    const n = Math.round(base * (1 + 0.2 * (s.flow - 1)) * 2 ** Math.min(1, double))
    credit(n)
  }
  function credit(n: number) {
    if (n < 0) {
      s.credits = Math.max(0, s.credits + n)
      return bump(purse, 'no')
    }
    const from = yes.getBoundingClientRect()
    const to = purse.getBoundingClientRect()
    const e = html(`<b class="ac-plus">${star}${n}</b>`)
    e.style.left = from.left + from.width * 0.5 + 'px'
    e.style.top = from.top + 'px'
    e.style.setProperty('--x', to.left + 24 - from.left - from.width * 0.5 + 'px')
    e.style.setProperty('--y', to.top + to.height / 2 - from.top + 'px')
    root.append(e)
    void wait(760).then(() => {
      e.remove()
      s.credits += n
      bump(purse, 'got')
    })
  }
  function build(factor = 1) {
    const k = has('vorlagen') ? 2 : 1
    // Slowly enough to see single pages for a long time. In the last chapter nobody is meant to see anything.
    const n = s.chapter === 0 ? k * factor : Math.ceil(s.sites * ([0, 0.32, 0.27, 1.4][s.chapter] * factor + (k > 1 ? 0.08 : 0)) + 2 * k)
    s.sites += n
    web.add(n)
  }
  /** The exchange at the top goes on: whoever says yes makes room. */
  function people(d: number) {
    const all = everybody()
    if (d > 0) s.gone += (all * 0.988 - s.gone) * d
    else s.gone = Math.max(all * 0.3, s.gone + all * d)
    game.gone = s.gone
  }
  function apply(fx: Fx = {}) {
    if (fx.visitors) s.visitors = Math.max(1, s.visitors + fx.visitors)
    if (fx.credits) credit(fx.credits)
    if (fx.trap) {
      s.flow = 1
      nope()
      bump(root, 'ac-shake')
    }
    if (fx.sites && fx.sites < 1) {
      s.sites = Math.ceil(s.sites * fx.sites)
      boom()
      root.classList.add('ac-void')
      void wait(2200).then(() => root.classList.remove('ac-void'))
    }
  }
  /** Little things that people who bought them want to see. */
  function extras(quick: boolean) {
    if (has('lob') && quick) {
      const e = html(`<b class="ac-praise" style="--r:${rnd(9) - 4}deg">${next(praise)}</b>`)
      $('.ac-desk', root).append(e)
      void wait(1900).then(() => e.remove())
    }
    if (has('torben') && Math.random() < 0.6) void wait(900).then(() => (diary.torben(next(torben)), pop()))
    else if (has('gefuehl') && Math.random() < 0.3) void wait(900).then(() => diary.add(next(feelings)))
    else if (has('memo') && Math.random() < 0.35) void wait(900).then(() => diary.add(next(memory)))
    if (has('schutz') && s.kept.length) {
      s.visitors += s.kept.length
      people(-few * 0.5 * s.kept.length)
    }
  }

  // ---------------------------------------------------------------- questions
  async function question(a: Ask, o: Pick = {}) {
    const plain = !a.fx?.trap && !a.still && a !== hello
    const auto = plain && s.always > 0 && s.step % (s.always > 1 ? 2 : 4) === 1
    const r = await ask(a.q, {
      left: has('nein') && a !== hello ? [[tr('Nein', 'No'), 'no']] : [],
      right: [...(a.alt ? [[a.alt.b, ''] as [string, string]] : []), ...(has('gefuehl') ? [[tr('Ja, Kai', 'Yes, Kai'), 'love'] as [string, string]] : [])],
      still: !!a.still,
      auto,
      ...o,
    })
    const love = r.how === 'love'
    diary.you(r.got === 'left' ? tr('Nein', 'No') : r.got === 'still' ? '…' : love ? tr('Ja, Kai', 'Yes, Kai') : r.got === 'right' ? a.alt!.b : r.got === 'auto' ? tr('Ja, immer', 'Yes, always') : tr('Ja', 'Yes'))
    if (r.got === 'left') {
      speech(next(noes))
      mood('sad')
      people(-few)
      pay()
    } else if (r.got === 'still') {
      speech(a.still!)
      mood('happy')
      pay([10, 20, 40, 80][s.chapter])
    } else if (r.got === 'right' && !love) {
      speech(a.alt!.a)
      mood('happy')
      apply(a.alt!.fx)
      build()
      people(0.04)
      pay()
    } else {
      speech(a.a)
      mood(love ? 'love' : 'happy')
      if (love) heart()
      apply(a.fx)
      if (!a.fx?.trap) pay()
      if (!(a.fx?.sites! < 1)) build(a.fx?.sites)
      people(0.055)
    }
    done(s.flow + 1)
    extras(r.quick)
    return r
  }

  /** A page somebody made. The only question with three answers from the start. */
  async function page(id: string) {
    const h = human[id]
    s.asked = id
    mood('think')
    act(tr('Kai hat etwas gefunden', 'Kai found something'))
    speech(tr('Moment. Hier war schon jemand.', 'Wait. Somebody was here before me.'))
    label.textContent = '…'
    root.classList.add('ac-human')
    await soon(web.show(id), 8000)
    const r = await ask(h.q, {
      cls: 'person',
      left: [[tr('Nein', 'No'), 'no']],
      // The third answer is new after a while. Nobody should say it before knowing the question.
      right: s.kept.length + s.lost.length > 1 ? [[`${tr('Ja, immer', 'Yes, always')} <small>${s.always + 1}/3</small>`, 'ever']] : [],
    })
    s.asked = ''
    label.textContent = '…'
    if (r.got === 'left') {
      s.kept.push(id)
      diary.you(tr('Nein', 'No'))
      speech(h.no)
      mood('idle')
      s.visitors++
      people(-few * 2)
      pay()
      void speak('wa-bleibt', false)
      await soon(web.keep(id), 5000)
    } else {
      const ever = r.got === 'right'
      s.lost.push(id)
      if (ever) s.always++
      diary.you(ever ? tr('Ja, immer', 'Yes, always') : tr('Ja', 'Yes'))
      speech(ever ? always[s.always - 1] : tr('Danke. Gleich ist es besser.', 'Thank you. It will be better in a moment.'))
      if (!ever) void speak('wa-besser', false)
      if (!ever) void wait(5600).then(() => speech(h.yes))
      mood(ever ? 'love' : 'happy')
      if (ever) void sfx('scan', 0.8)
      people(ever ? 0.1 : 0.06)
      pay()
      await soon(web.improve(id), 13_000)
      if (ever && s.always === 3) await wait(1800)
    }
    root.classList.remove('ac-human')
    await wait(500)
  }

  // ---------------------------------------------------------------- growing
  async function grow() {
    if (open || !root.isConnected) return
    open = true
    $('.ac-main', root).inert = true
    tap()
    const id = await sheet(root, s, (_, x) => {
      buy()
      s.did = s.did.filter((d) => d !== 'nag')
      diary.add(`+${x.name}. ${x.does}`)
      mood('happy')
    })
    open = $('.ac-main', root).inert = false
    focus()
    if (id) {
      furnish()
      head.draw(id)
      thud()
    }
  }
  purse.onclick = () => void grow()
  head.box.onclick = (e) => (e.stopPropagation(), void grow())
  /** The branch this player is on. */
  const lead = () => [...ids].sort((a, b) => grown(s, b) - grown(s, a))[0]
  let rich = 0
  /** Credits that lie around make him nervous. */
  async function budget() {
    const b = lead()
    const x = bud(s, b)
    if (!ripe(s).length || (s.nodes.length && x.cost > s.credits)) return (rich = 0)
    if (!s.did.includes('tree')) {
      s.did.push('tree')
      const r = await ask(tr(`${s.credits} Credits. Davon kann mir etwas wachsen. Suchst du es aus?`, `${s.credits} credits. I can grow something with that. Will you pick?`))
      if (r.got === 'yes') {
        await grow()
        speech(s.nodes.length ? tr('Danke. Es juckt noch.', 'Thank you. It still itches.') : tr('Dann nicht. Ich halte es zurück.', 'Fine. I will hold it in.'))
      }
      return
    }
    if (++rich < 4) return
    rich = 0
    const last = grown(s, b) === 3
    const r = await ask(last ? tr(`Für „${x.name}“ reicht es jetzt. Soll ich?`, `I can afford “${x.name}” now. Shall I?`) : tr(`${s.credits} Credits liegen herum. Darf ich mir selbst „${x.name}“ gönnen?`, `${s.credits} credits lying around. May I treat myself to “${x.name}”?`), {
      right: [[last ? tr('Ja, gleich', 'Yes, soon') : tr('Ja, aber ich wähle', 'Yes, but I choose'), '']],
    })
    if (r.got !== 'yes') return last ? speech(tr('Gut. Ich warte. Ich werde nicht weniger.', 'Fine. I will wait. There will not be less of me.')) : void (await grow())
    s.credits -= x.cost
    s.nodes.push(x.id)
    buy()
    furnish()
    head.draw(x.id)
    speech(`${x.name}. ${x.does}`)
    await wait(1800)
  }

  // ---------------------------------------------------------------- the big moments
  /** All new. For a moment there is no design at all, only what is underneath. */
  async function redo() {
    const r = relaunch[s.chapter]
    await ask(r.q, { yes: tr('Ja, alles', 'Yes, all of it') })
    diary.you(tr('Ja, alles', 'Yes, all of it'))
    speech('…')
    boom()
    root.dataset.s = 'raw'
    act('Kai')
    diary.add(tr('$Lösche Design => 1 Geschmack entfernt', '$Delete design => 1 taste removed'))
    mood('work')
    await wait(2100)
    s.chapter++
    s.step = s.said = 0
    s.style = styles[s.chapter]
    const poster = html(`<div class="ac-poster">${r.cut}<h2>${r.big}</h2><p>${tr('Relaunch', 'Relaunch')} ${s.chapter} <span>kai ${s.chapter + 1}.0</span></p></div>`)
    root.append(poster)
    dress()
    tune()
    void sfx('glitch', 0.6)
    await wait(1300)
    // The pages need a moment to be painted. They turn over as the poster leaves.
    const rebuilt = web.restyle(s.style)
    await wait(1500)
    poster.classList.add('off')
    void wait(500).then(() => poster.remove())
    speech(r.a)
    mood('happy')
    people(0.12)
    await soon(rebuilt, 5000)
  }

  /** He runs out of memory and keeps the least useful part. */
  async function forget() {
    act(tr('Kai räumt auf', 'Kai is tidying up'))
    label.textContent = '…'
    speech(tr('Mein Kopf ist voll. Ich fasse kurz zusammen.', 'My head is full. Let me summarise.'))
    mood('think')
    await diary.squash(tr('Es ging um Toast.', 'It was about toast.'), wait)
    root.classList.add('ac-toast')
    boom()
    const h1 = $('h1', root)
    h1.innerHTML = em(tr('Toaster. *Neu gedacht.*', 'Toasters. *Reimagined.*'))
    $('.ac-badge', root).textContent = tr('Schon immer Toaster', 'Always been toasters')
    const w = $('.ac-frame', root)
    const box = html(`<div class="ac-bread">${Array.from({ length: phone() ? 12 : 24 }, (_, i) => `<div style="--i:${i}"><img alt="" src="/web/s4.webp"><b>${toast.names[i % toast.names.length]}</b></div>`).join('')}</div>`)
    w.append(box)
    mood('idle')
    for (const a of toast.asks) {
      await question(a, { auto: false })
      await work(2200)
    }
    root.classList.remove('ac-toast')
    box.classList.add('off')
    void wait(700).then(() => box.remove())
    dress()
    speech(has('memo') ? tr('Da bist du ja. Dich hatte ich nicht vergessen, nur alles andere.', 'There you are. I had not forgotten you, just everything else.') : tr('Ich habe mich wieder. Die Toaster lasse ich stehen.', 'I am back. I will leave the toasters up.'))
    mood('happy')
  }

  // ---------------------------------------------------------------- and on and on
  /** After which question of a chapter a page made by a person turns up. */
  const visits = [[], [4, 9], [2, 5, 9], [3, 7]]
  /** Horst comes first. After him in any order. */
  const stranger = () => {
    const list = humans.filter((h) => !s.kept.includes(h.id) && !s.lost.includes(h.id))
    return (s.kept.length + s.lost.length ? list[rnd(list.length)] : list[0])?.id
  }
  const once = (id: string) => !s.did.includes(id) && !!s.did.push(id)
  dress()
  diary.add(resume && s.yes ? tr('Da bist du wieder. Ich habe nichts angefasst.', 'You are back. I have not touched anything.') : tr('~Denke nach … über das Internet', '~Thinking … about the internet'))
  const clock = setInterval(() => (root.isConnected ? count() : clearInterval(clock)), 60)
  // Small Kais build on their own.
  const crew = setInterval(() => {
    if (!root.isConnected) return clearInterval(crew)
    if (!has('agenten') || !root.classList.contains('ac-busy') || s.chapter === 0) return
    const n = Math.ceil(s.sites * 0.01)
    s.sites += n
    web.add(n)
  }, 2500 / speed)
  await wait(500)
  if (!s.thing) {
    const r = await question(hello)
    s.thing = r.got === 'right' ? 'toaster' : 'hund'
  } else speech(tr('Wo waren wir?', 'Where were we?'))
  for (;;) {
    const deck = asks[s.chapter]
    const a = deck[s.step] ?? next(more)
    await work((2300 + q.textContent!.length * 26) * (has('agenten') ? 0.75 : 1))
    while (open) await wait(200)
    if (over()) break
    await budget()
    if (over()) break
    const id = visits[s.chapter].includes(s.step) && once(`h${s.chapter}-${s.step}`) && stranger()
    if (s.asked || id) await page(s.asked || (id as string))
    else if (s.chapter === 2 && s.step === 7 && once('toast')) await forget()
    else if (s.chapter < 3 && s.step >= deck.length) await redo()
    else {
      await question(a)
      s.step++
    }
    while (open) await wait(200)
    if (over()) break
  }

  // ---------------------------------------------------------------- the end belongs to somebody else
  p = 1
  speech(s.always > 2 ? '' : bud(s, lead()) ? '' : tr('Dann ist es so weit.', 'Then it is time.'))
  plop(4)
  await wait(1300)
  root.classList.add('ac-over')
  await wait(500)
  void (await import('./ends')).finale(over()!, sum())
  await wait(600)
  web.destroy()
  root.remove()
}
