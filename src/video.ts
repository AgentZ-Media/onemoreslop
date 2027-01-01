// The video studio: a one-armed bandit that shoots films. Pull the arm, three reels decide, and somebody has to watch it.
import './video.css'
import { boom, crack, drum, heart, hush, letter, lick, music, nope, plop, ready, sfx, slurp, speak, tap, thud } from './audio'
import type { Offer } from './goods'
import type { Mount } from './hub'
import { $, bump, cut, ever, fmt, game, has, html, icon, on, phone, rnd, rule, run, speed, wait, worth } from './kit'
import { tr } from './lang'
import { share } from './share'
import { shop } from './shop'
import { perform } from './shows'
import { album, bonus, collect, rarity, rows, total, waiting } from './video-album'
import { Crowd, Wall } from './video-crowd'
import { Film } from './video-gl'
import { cropOf, decoded, faceOf, prepare, Reel, sign, still, Words } from './video-parts'
import { acts, commentsOn, hooks, horstSays, idOf, linesOf, looks, orders, signs, titleOf, trends, verdict, whos, type Combo } from './video-text'

/** What the studio remembers until the next model. */
type Memory = { spins: number; last: number; streak: number; best: number; auto: boolean; trend: number; until: number; night: number }
type Factor = { name: string; x: number; cls: string }
const reelsOf = [whos, acts, looks] as const
const lists = [whos.map((x) => x.id), acts.map((x) => x.id), looks.map((x) => x.id)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const night = () => new Date().getHours() >= 22 || new Date().getHours() < 6
/** Long German words may break here. */
const soft = (s: string) => s.replace('Überwachungskamera', 'Überwachungs\u00ADkamera').replace('Hochzeitsvideo', 'Hochzeits\u00ADvideo').replace('Astronautin', 'Astro\u00ADnautin').replace('Muskelmann', 'Muskel\u00ADmann')
const shown = (x: number) => '×' + (Math.round(x * 10) / 10).toLocaleString(tr('de', 'en'))
const arrow = (x: number, y: number, r: number, s: number) => `<svg class="vd-arrow" viewBox="0 0 120 70" style="left:${x}%;top:${y}%;--r:${r}deg;--s:${s}"><path d="M4 30C30 18 52 20 74 27L71 7l46 30-49 27 3-20C50 38 28 38 7 45z"/></svg>`
/** What a look writes across its own picture. */
const signage: Record<string, string> = {
  zeit: '',
  kamera: `<b>CAM 4</b><u>03:12:44</u><i></i>`,
  vhs: `<b>▶ PLAY</b><u>${tr('12. AUG. 1987', 'AUG 12 1987')}</u>`,
  knete: `<b>${tr('Bild 1 von 9.000', 'Frame 1 of 9,000')}</b>`,
  anime: `<b lang="ja">ドドド</b><u lang="ja">ドド</u>`,
  hochzeit: `<b>${tr('Für immer. Ungefähr.', 'Forever. Roughly.')}</b>`,
  gemaelde: `<b>${tr('Unbekannter Meister. Öl auf Handy.', 'Unknown master. Oil on phone.')}</b>`,
  waerme: `<b>41,3 °C</b><i></i>`.replace(',', tr(',', '.')),
}

export const mount: Mount = (root) => {
  const st = (run.store.video ??= { spins: 0, last: -1, streak: 0, best: 0, auto: true, trend: 0, until: 0, night: 0 }) as Memory
  prepare()
  root.append(html(`<div class="vd">
    <section class="vd-stage">
      <i class="vd-glow"></i>
      <div class="vd-frame">
        <canvas class="vd-film" aria-hidden="true"></canvas><div class="vd-flat"></div>
        <div class="vd-over"></div><div class="vd-pointers"></div>
        <div class="vd-head"><span class="vd-views"></span><span class="vd-part"></span></div>
        <div class="vd-words" aria-live="off"></div>
        <div class="vd-foot"><b></b><p></p><small></small></div>
        <div class="vd-rail"><i></i><span>${icon.heart}<b>0</b></span><span>${icon.talk}<b>0</b></span><button aria-label="${tr('Teilen', 'Share')}">${icon.share}<b>${tr('Teilen', 'Share')}</b></button></div>
        <div class="vd-knead"></div>
        <i class="vd-time"></i>
        <div class="vd-end"></div>
        <div class="vd-black"></div>
      </div>
      <i class="vd-mouth"></i><div class="vd-out"></div>
    </section>
    <section class="vd-mid">
      <div class="vd-machine">
        <i class="vd-eye l"></i><i class="vd-eye r"></i>
        <div class="vd-box">
          <div class="vd-trend"></div>
          <div class="vd-reels"></div>
          <div class="vd-board" role="status"></div>
        </div>
        <button class="vd-arm" aria-label="${tr('Am Arm ziehen: neues Video drehen', 'Pull the arm: shoot a new video')}">${cut('arm')}${cut('finger-a', 'thumb')}<b>${tr('Ziehen', 'Pull')}</b></button>
      </div>
      <div class="vd-links"><button class="vd-book"></button><button class="vd-buy">${tr('Angebote', 'Offers')}</button></div>
      <div class="vd-floor"><button class="vd-chair" aria-label="${tr('Regiestuhl: Anweisung geben', 'Director’s chair: give an order')}"><svg viewBox="0 0 120 150"><path class="w" d="M20 8v84M100 8v84M22 92l76 52M98 92l-76 52M10 60h22M88 60h22"/><path class="c" d="M15 12h90v34H15zM16 86h88l-5 13H21z"/><text x="60" y="36" text-anchor="middle">KAI</text></svg></button></div>
    </section>
    <aside class="vd-side"><div class="vd-shop"></div></aside>
  </div>`))
  const q = <T extends HTMLElement = HTMLElement>(s: string) => $<T>(s, root)
  const vd = q('.vd')
  const stage = q('.vd-stage')
  const frame = q('.vd-frame')
  const film = new Film(q<HTMLCanvasElement>('.vd-film'))
  const words = new Words(q('.vd-words'))
  const board = q('.vd-board')
  const arm = q<HTMLButtonElement>('.vd-arm')
  const endCard = q('.vd-end')
  const over = q('.vd-over')
  const out = q('.vd-out')
  const mouth = q('.vd-mouth')
  const bar = q('.vd-time')
  const crowd = new Crowd(q('.vd-floor'))
  const wall = new Wall(q('.vd-side'))
  // On a phone the album belongs under the machine, on a desk next to the offers.
  if (!phone()) q('.vd-shop').after(q('.vd-links'))
  wall.el.onclick = () => wall.onCards()

  // ------------------------------------------------------------ the clock of the studio. It stands still when nobody is here.
  let clock = 0
  let tasks: { at: number; run: () => void }[] = []
  const later = (s: number, f: () => void) => void tasks.push({ at: clock + s, run: f })

  // ------------------------------------------------------------ the reels
  const reels = [
    new Reel(whos.map((x, i) => ({ art: faceOf(i), sign: x.sign }))),
    new Reel(acts.map((x) => ({ art: scene(x.pic, x.look), sign: x.sign }))),
    new Reel(looks.map((x) => ({ art: `${faceOf(1)};filter:${x.css}`, sign: x.sign }))),
  ]
  function scene(pic: string, [x, y, s]: [number, number, number]) {
    const h = (s * 2) / 3
    return `background-image:url(/clip/${pic}.webp);background-size:${100 / s}% auto;background-position:${s < 1 ? (x / (1 - s)) * 100 : 0}% ${(y / (1 - h)) * 100}%`
  }
  const columns = reels.map((r, i) => {
    const c = html(`<div class="vd-col"><b></b><button class="vd-pin" hidden></button><button class="vd-again" hidden>${cut('eye')}<span>${tr('Nachdrehen', 'Re-spin')}</span></button></div>`)
    c.prepend(r.el)
    q('.vd-reels').append(c)
    $('.vd-pin', c).onclick = () => pin(i)
    r.el.addEventListener('click', () => pin(i))
    $('.vd-again', c).onclick = () => again(i)
    return c
  })
  const label = (i: number) => ($('b', columns[i]).textContent = soft(reelsOf[i][reels[i].at].name))
  let now: Combo = st.last >= 0 ? [st.last, rnd(acts.length), rnd(looks.length)] : [1, 1, 5]
  now.forEach((k, i) => (reels[i].set(k), label(i)))

  // Holding a reel is something the studio has to learn first.
  const pins = () => (has('v-teil') ? 1 : 0) + (has('v-serie') ? 1 : 0)
  function drawPins() {
    columns.forEach((c, i) => {
      const b = $<HTMLButtonElement>('.vd-pin', c)
      b.hidden = !pins()
      b.textContent = reels[i].pinned ? tr('Bleibt stehen', 'Stays') : tr('Festhalten', 'Hold')
      b.setAttribute('aria-pressed', String(reels[i].pinned))
      c.classList.toggle('pinned', reels[i].pinned)
    })
  }
  function pin(i: number) {
    if (!pins() || phase === 'spin') return
    const r = reels[i]
    if (!r.pinned && reels.filter((x) => x.pinned).length >= pins()) {
      const old = reels.find((x) => x.pinned)!
      old.pinned = false
    }
    r.pinned = !r.pinned
    thud()
    drawPins()
  }

  // ------------------------------------------------------------ what people want right now
  let wanted: { reel: 0 | 1 | 2; k: number; why: string; name: string }[] = []
  const minutes = 3
  function trend(force = false) {
    const t = Date.now()
    if (!force && t < st.until && wanted.length) return
    if (t >= st.until) {
      st.trend = rnd(100)
      st.night = rnd(100)
      st.until = t + minutes * 60_000
      if (wanted.length) (ready(), bump(q('.vd-trend'), 'new'))
    }
    const list = trends[night() ? 'nacht' : 'tag']
    const picks = [list[st.trend % list.length]]
    // With night vision the other half of the world counts as well.
    if (rule('nachtsicht')) {
      const o = trends[night() ? 'tag' : 'nacht']
      picks.push(o[st.night % o.length])
    }
    reels.forEach((r) => Array.from({ length: 12 }, (_, k) => r.hot(k, false)))
    wanted = picks.map((p) => {
      const k = lists[p.reel].indexOf(p.id)
      reels[p.reel].hot(k, true)
      return { reel: p.reel, k, why: p.why, name: reelsOf[p.reel][k].name }
    })
    q('.vd-trend').innerHTML = `<span><small>${night() ? tr('Heute Nacht gefragt', 'Wanted tonight') : tr('Gerade gefragt', 'Wanted right now')}</small><b>${wanted.map((w) => w.name).join(' + ')} <u>×2</u></b></span><span><small>${(phone() ? wanted.slice(0, 1) : wanted).map((w) => w.why).join('. ')}</small><i></i></span>`
  }

  // ------------------------------------------------------------ a round
  let phase: 'idle' | 'spin' | 'play' | 'done' = 'idle'
  /** A film from the album: nobody gets anything for it. */
  let rerun = false
  let playing = 0
  let factors: Factor[] = []
  let you = false
  let used = false
  let bonusRound = false
  let views = 0
  let comments: { at: number; run: () => void }[] = []
  const tired = () => (has('v-serie') ? 12 : 6) * (rule('m-stur') ? 2 : 1)
  function weigh(c: Combo): Factor[] {
    const f: Factor[] = []
    if (!ever.combos.includes(idOf(c))) f.push({ name: tr('Neu im Album', 'New in the album'), x: 3, cls: 'neu' })
    for (const w of wanted) if (c[w.reel] === w.k) f.push({ name: tr('Gefragt', 'Wanted'), x: 2, cls: 'trend' })
    const n = st.streak
    if (n > tired()) f.push({ name: tr('Publikum müde', 'Audience tired'), x: 0.5, cls: 'tired' })
    else if (n > 1) f.push({ name: tr(`Folge ${n}`, `Episode ${n}`), x: Math.min(rule('m-stur') ? 6 : 3, 1 + (n - 1) * 0.5), cls: 'serie' })
    const s = c.map((k, i) => reelsOf[i][k].sign)
    if (s[0] === s[1] && s[1] === s[2]) f.push({ name: `3 ${signs[s[0]].name}`, x: 5, cls: 'drei' })
    if (bonusRound) f.push({ name: tr('Selbst gezogen', 'Pulled itself'), x: 2, cls: 'self' })
    return f
  }
  const times = () => factors.reduce((a, f) => a * f.x, 1)
  const pick = (i: number) => {
    const l = reelsOf[i] as readonly { odds?: number }[]
    let r = Math.random() * l.reduce((a, x) => a + (x.odds ?? 1), 0)
    return Math.max(0, l.findIndex((x) => (r -= x.odds ?? 1) < 0))
  }
  function say(s: string, cls = '') {
    board.className = 'vd-board ' + cls
    board.innerHTML = `<p>${s}</p>`
  }
  function pull() {
    if (game.paused || phase === 'spin' || moving) return
    if (phase === 'play') {
      if (playing < 1.2) return
      if (!rerun) pay(playing / words.length)
    }
    leaveFilm()
    phase = 'spin'
    rerun = false
    used = false
    st.spins++
    const next = now.map((k, i) => (reels[i].pinned ? k : pick(i))) as Combo
    yank()
    // Whoever sees 2 alike has to wait for the third.
    const s = next.map((k, i) => reelsOf[i][k].sign)
    const close = s[0] === s[1] && !reels[2].pinned
    void decoded(next[0], next[1])
    say(tr('Kai dreht …', 'Kai is shooting …'), 'wait')
    columns.forEach((c, i) => c.classList.toggle('off', !reels[i].pinned))
    let t = 0.2
    reels.forEach((r, i) => {
      if (r.pinned) return
      if (calm) return void later(0.3 + i * 0.15, () => (r.set(next[i]), label(i), columns[i].classList.remove('off'), thud()))
      later(0.12 + i * 0.05, () => r.spin())
      t += i === 2 && close ? 1.7 : 0.55
      later(t, () => r.stop(next[i]))
      later(t + 0.6, () => {
        label(i)
        columns[i].classList.remove('off')
        bump(columns[i], 'land')
        void sfx('walze', 0.6)
        if (i < 2 && reels.slice(i + 1).some((x) => x.busy)) plop(i * 2)
      })
    })
    if (close && !calm) later(1.35, () => {
      say(`${sign(s[0])}${sign(s[0])} ${tr(`2 ${signs[s[0]].name}. Eins fehlt noch …`, `2 ${signs[s[0]].name}. Waiting for the third …`)}`, 'near')
      for (let k = 0; k < 9; k++) later(k * 0.14, () => drum(k))
    })
    later(calm ? 0.9 : t + 0.72, () => void start(next))
  }
  /** One reel turns once more. Only somebody with three eyes may do that. */
  function again(i: number) {
    if (used || phase !== 'play' || rerun) return
    used = true
    leaveFilm()
    phase = 'spin'
    const next = [...now] as Combo
    do next[i] = pick(i)
    while (next[i] === now[i])
    bump(q('.vd-eye.l'), 'wink')
    say(tr('Das 3. Auge sagt: noch mal.', 'The 3rd eye says: once more.'), 'wait')
    void decoded(next[0], next[1])
    columns[i].classList.add('off')
    reels[i].spin()
    if (i === 0) st.streak = Math.max(0, st.streak - 1)
    later(0.7, () => reels[i].stop(next[i]))
    later(1.35, () => (label(i), columns[i].classList.remove('off'), void start(next, i !== 0)))
  }
  let ticket = 0
  async function start(c: Combo, same = false) {
    const mine = ++ticket
    const img = await decoded(c[0], c[1])
    if (mine !== ticket) return
    if (!rerun && !same) {
      if (c[0] === st.last) st.streak++
      else st.streak = rule('memo') ? Math.max(1, Math.ceil(st.streak / 2)) : 1
      st.last = c[0]
    }
    now = c
    you = has('v-kino') && !rerun && st.spins % 4 === 1
    factors = rerun ? [] : weigh(c)
    playing = 0
    phase = 'play'
    const L = looks[c[2]]
    showPicture(img, c)
    void sfx('v-klappe', 0.5)
    void music(`/music/${L.tune}.mp3`, 0.15)
    hush(false)
    // The words. With the one voice every film starts with the same kind of sentence.
    const hook = has('v-ton') ? rnd(hooks.length) : -1
    const lines = linesOf(c, you)
    if (hook >= 0) (lines.unshift(hooks[hook]), void speak('v-hook' + hook, true))
    if (has('v-teil')) lines.push(tr('Teil 2 folgt.', 'Part 2 coming soon.'))
    words.set(lines, 0.55, hook >= 0 ? 8.6 : 7.8)
    frame.className = `vd-frame l-${L.id} on${has('v-split') ? ' split' : ''}${has('v-schlaf') ? ' sleepy' : ''}`
    over.innerHTML = signage[L.id]
    q('.vd-foot b').textContent = you ? tr('@du', '@you') : whos[c[0]].at
    q('.vd-foot p').textContent = `${you ? tr('Du', 'You') : whos[c[0]].name} ${you ? acts[c[1]].du : acts[c[1]].name} ${L.name}`
    q('.vd-foot small').textContent = has('v-ton') ? tr('♪ Die eine Stimme', '♪ That one voice') : tr('♪ Originalton', '♪ Original sound')
    q('.vd-rail > i').style.cssText = faceOf(c[0])
    const part = rerun ? tr('Aus dem Album', 'From the album') : reels[0].pinned && reels[1].pinned ? tr(`Teil ${st.streak}`, `Part ${st.streak}`) : has('v-serie') ? tr(`Folge ${fmt(611 + st.streak)} von 1.000`, `Episode ${fmt(611 + st.streak)} of 1,000`) : st.streak > 1 ? tr(`Staffel 1, Folge ${st.streak}`, `Season 1, episode ${st.streak}`) : ''
    q('.vd-part').textContent = part
    pointers()
    knead()
    if (rerun) say(tr('Aus dem Album. Dafür gibt es keine Likes, nur Kunst.', 'From the album. No likes for this one, only art.'))
    else tally()
    if (rule('auge3') && !rerun && !used) columns.forEach((x) => ($('.vd-again', x).hidden = false))
    plan(c)
    views = (rerun ? 12 : worth('video', 30, 18) * times()) * (2.5 + Math.random() * 3)
  }
  function showPicture(img: HTMLImageElement, c: Combo) {
    const split = has('v-split') ? 0.34 : 0
    film.split = split
    const shape = frame.clientWidth / Math.max(1, frame.clientHeight * (1 - split))
    film.show(img, cropOf(shape || 0.6), c[1], c[2], (c[0] * 17 + c[1] * 31 + c[2] * 7) % 97)
    const flat = q('.vd-flat')
    flat.innerHTML = still(c[0], c[1], shape || 0.6, c[2])
    // The light of the film falls on the wall behind it.
    const g = document.createElement('canvas')
    ;[g.width, g.height] = [6, 9]
    const x = g.getContext('2d', { willReadFrequently: true })!
    x.drawImage(img, 0, 0, 6, 9)
    const at = (px: number, py: number) => `rgb(${x.getImageData(px, py, 1, 1).data.slice(0, 3).join()})`
    const glow = q('.vd-glow')
    glow.style.background = `radial-gradient(60% 50% at 22% 26%,${at(1, 2)},transparent),radial-gradient(60% 50% at 80% 24%,${at(4, 2)},transparent),radial-gradient(70% 50% at 50% 78%,${at(2, 6)},transparent)`
    bump(glow, 'on')
  }
  /** The factors come one after the other, like on a till. */
  function tally() {
    const f = factors
    const seen = ever.combos.includes(idOf(now))
    if (!f.length) return say(seen ? tr('Gibt es schon. Einfache Likes.', 'Seen it. Plain likes.') : '')
    board.className = 'vd-board sum'
    board.innerHTML = `${f.map((x) => `<span class="${x.cls}"><b>${shown(x.x)}</b><small>${x.name}</small></span>`).join('')}<strong>${shown(times())}</strong>`
    f.forEach((x, i) => later(0.15 + i * 0.32, () => {
      board.children[i]?.classList.add('in')
      x.x < 1 ? nope() : letter(i * 3)
      if (x.cls === 'drei') celebrate()
    }))
    later(0.3 + f.length * 0.32, () => (board.lastElementChild?.classList.add('in'), times() >= 9 ? boom() : heart()))
  }
  function celebrate() {
    boom()
    void sfx('crowd', 0.7)
    film.hit = 1
    bump(q('.vd-machine'), 'jackpot')
    const s = whos[now[0]].sign
    for (let i = 0; i < (calm ? 0 : 26); i++) {
      const e = html(`<i class="vd-rain" style="left:${rnd(100)}%;--d:${rnd(900)}ms;--w:${22 + rnd(34)}px;--t:${rnd(90) - 45}deg">${sign(s)}</i>`)
      vd.append(e)
      setTimeout(() => e.remove(), 3400)
    }
  }
  /** What happens during the next 8 seconds: comments, applause, people who leave, hands that reach out of the picture. */
  function plan(c: Combo) {
    const sleepy = has('v-schlaf')
    const worn = st.streak > tired() && !rerun
    const mood = worn ? 'bored' : sleepy ? 'asleep' : 'fresh'
    if (has('v-kino')) crowd.screens()
    crowd.sleep(sleepy ? 0.7 : night() ? 0.25 : 0)
    const list = commentsOn(c, mood)
    const says = (t: string, who = -1) => {
      if (!phone()) return crowd.say(t, who)
      const e = html(`<q>${t}</q>`)
      q('.vd-foot').prepend(e)
      while (q('.vd-foot').querySelectorAll('q').length > 2) [...q('.vd-foot').querySelectorAll('q')].at(-1)!.remove()
    }
    comments = [1.9, 4.6, 7].map((at, i) => ({ at, run: () => says(list[i]) }))
    const carp = whos[c[0]].id === 'karpfen' || whos[c[0]].id === 'horst'
    if (carp) {
      const k = whos[c[0]].id === 'horst' ? 3 : rnd(3)
      comments[1] = { at: 4.2, run: () => (says(phone() ? `Horst: ${horstSays[k]}` : horstSays[k], 1), void speak('v-horst' + k)) }
    }
    if (worn) comments.push({ at: 3, run: () => crowd.leave(3) })
    else if (Math.random() < 0.14) comments.push({ at: 5.6, run: () => crowd.leave(1) })
    if (!rerun && !calm && (Math.random() < 0.26 || st.spins === 3)) comments.push({ at: 5.2, run: () => reach(c) })
  }
  function leaveFilm() {
    ticket++
    free = false
    tasks = []
    comments = []
    words.clear()
    endCard.className = 'vd-end'
    out.replaceChildren()
    frame.classList.remove('on')
    q('.vd-foot').querySelectorAll('q').forEach((e) => e.remove())
    columns.forEach((c) => ($('.vd-again', c).hidden = true))
    film.zoom = 0
  }
  /** `seen` is how much of it was watched. Swiping it away early pays that much less. */
  function pay(seen: number) {
    const n = Math.round(worth('video', 30, 18) * times() * Math.min(1, seen))
    const fresh = collect(now)
    bonusRound = false
    game.earn(n, (phone() ? frame : board).getBoundingClientRect())
    if (seen < 1) say(tr(`Nach ${playing.toLocaleString('de', { maximumFractionDigits: 1 })} s weggewischt. +${fmt(n)}`, `Swiped away after ${playing.toLocaleString('en', { maximumFractionDigits: 1 })} s. +${fmt(n)}`))
    drawBook(fresh)
    const w = waiting()
    if (fresh && w.length) later(0.6, () => (say(`${w[0].name}. ${tr('Prämie liegt im Album.', 'Your reward is in the album.')}`, 'near'), ready()))
    return n
  }
  function finish() {
    phase = 'done'
    words.clear()
    mouth.dataset.m = '0'
    if (rerun) {
      rerun = false
      return void (frame.classList.remove('on'), say(idleText()))
    }
    const fresh = !ever.combos.includes(idOf(now))
    const n = pay(1)
    // Nobody ever sees the end. That is measured very precisely.
    const long = has('v-schlaf')
    const sec = Math.random() < 0.04 ? 7.4 : 0.2 + Math.random() ** 2 * 2.6
    const record = sec > st.best && st.spins > 1
    if (sec > st.best) st.best = sec
    const time = long ? tr(`7 Std. ${10 + rnd(49)} Min.`, `7 h ${10 + rnd(49)} min`) : `${sec.toLocaleString(tr('de', 'en'), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`
    endCard.innerHTML = `<small>${tr('Verweildauer', 'Average watch time')}</small><b${long ? ' class="long"' : ''}>${time}</b><p>${long ? tr('Alle schlafen. Das zählt.', 'Everyone is asleep. That counts.') : verdict(sec, record)}</p><div><span><small>${tr('Aufrufe', 'Views')}</small><b>${fmt(views)}</b></span><span><small>Likes</small><b>+${fmt(n)}</b></span></div>${fresh ? `<em>${tr(`Neu im Album. Kommt in 1 von ${fmt(rarity(now))} Drehs.`, `New in the album. Comes up in 1 of ${fmt(rarity(now))} spins.`)}</em>` : ''}${has('v-serie') ? `<button class="vd-next"></button>` : ''}`
    endCard.classList.add('in')
    frame.classList.add('over')
    if (times() >= 3) (crowd.clap(), void sfx('crowd', 0.35))
    else if (Math.random() < 0.4) crowd.clap()
    thud()
    // 1,000 episodes do not wait for anybody.
    const b = endCard.querySelector<HTMLButtonElement>('.vd-next')
    if (b) {
      let left = 6
      const tick = () => {
        if (phase !== 'done') return
        b.textContent = st.auto ? tr(`Nächste Folge in ${left} s. Anhalten`, `Next episode in ${left} s. Stop`) : tr('Folgen wieder von selbst laufen lassen', 'Let the episodes run by themselves')
        if (!st.auto) return
        if (left-- <= 0) return pull()
        later(1, tick)
      }
      b.onclick = (e) => {
        e.stopPropagation()
        st.auto = !st.auto
        left = 6
        tap()
        if (st.auto) tasks = []
        tick()
      }
      tick()
    }
  }
  const idleText = () => (phone() ? tr('Drück auf „Ziehen“. Kai macht ein Video.', 'Press “Pull”. Kai makes a video.') : tr('Zieh am Arm. Kai macht ein Video daraus.', 'Pull the arm. Kai makes a video of it.'))

  // ------------------------------------------------------------ things on top of the picture
  function pointers() {
    const p = q('.vd-pointers')
    p.replaceChildren()
    if (!has('v-pfeil')) return
    const x = 16 + rnd(36)
    const y = 14 + rnd(20)
    p.innerHTML = `<svg class="vd-ring" viewBox="0 0 100 100" style="left:${x + 14}%;top:${y}%"><path d="M52 6C22 4 5 26 7 52s24 43 48 41 41-22 38-49S70 9 40 9"/></svg>${arrow(x - 16, y + 11, -28, 1)}${arrow(62, 44, 200, 0.8)}${arrow(26, 47, -4, 0.62)}`
    ;[...p.children].forEach((e, i) => later([0.9, 1.2, 3.1, 5][i], () => (e.classList.add('in'), tap())))
  }
  function knead() {
    const k = q('.vd-knead')
    if (!has('v-split')) return
    if (!k.children.length) k.innerHTML = ['b', 'a', 'a', 'b'].map((f, i) => `<img alt="" src="/cut/finger-${f}.webp" style="--i:${i}">`).join('')
  }
  /** Sometimes a film does not stay inside its frame. */
  function reach(c: Combo) {
    const who = whos[c[0]].id
    const what = acts[c[1]].id
    const box = stage.getBoundingClientRect()
    if (who === 'garnele') {
      void sfx('splat', 0.5)
      return out.append(cut2('shrimp', 'swims'))
    }
    if (what === 'nudeln') {
      slurp()
      return out.append(cut2('tangle-a', 'drops'))
    }
    if (st.spins % 3 === 0 || bonusRound || phone()) {
      lick()
      return out.append(cut2('tongue', 'licks'))
    }
    // An arm comes out of the picture and pulls the lever itself. That round counts double.
    const to = arm.getBoundingClientRect()
    const [x, y] = [box.right - 30, box.top + box.height * 0.42]
    const [dx, dy] = [to.left + to.width / 2 - x, to.top + 24 - y]
    const long = Math.hypot(dx, dy) + 30
    const a = cut2('arm', 'grabs')
    a.style.cssText = `left:${box.width - 30}px;top:${box.height * 0.42}px;height:${long}px;--a:${(Math.atan2(dy, dx) * 180) / Math.PI + 90}deg`
    out.append(a)
    void sfx('stretch', 0.6)
    crowd.say(tr('Der ist jetzt DRAUSSEN.', 'He is OUT of there.'))
    later(1.5, () => (yank(), crack(1)))
    later(2.1, () => (a.classList.add('back'), (free = true)))
  }
  let free = false
  const cut2 = (id: string, cls: string) => html(`<img class="vd-reach ${cls}" alt="" src="/cut/${id}.webp">`)

  // ------------------------------------------------------------ the arm
  function yank() {
    arm.style.removeProperty('--pull')
    bump(arm, 'yank')
    crack(0)
    void sfx('hebel', 0.7)
    later(0.18, thud)
  }
  let held: { y: number; x: number; far: number } | undefined
  arm.onpointerdown = (e) => {
    held = { y: e.clientY, x: e.clientX, far: 0 }
    arm.setPointerCapture(e.pointerId)
    arm.classList.remove('yank')
  }
  arm.onpointermove = (e) => {
    if (!held || phone()) return
    held.far = Math.max(0, Math.min(1, (e.clientY - held.y) / 130))
    arm.style.setProperty('--pull', String(held.far))
  }
  arm.onpointerup = (e) => {
    const h = held
    held = undefined
    if (!h) return
    arm.style.removeProperty('--pull')
    if (h.far > 0.45 || (Math.abs(e.clientY - h.y) < 8 && Math.abs(e.clientX - h.x) < 14)) pull()
  }
  arm.onpointercancel = () => ((held = undefined), arm.style.removeProperty('--pull'))
  arm.onclick = (e) => void (e.detail === 0 && pull())
  // The same gesture as everywhere: swipe it away and get the next one.
  let swipe = 0
  frame.addEventListener('pointerdown', (e) => (swipe = e.clientY))
  frame.addEventListener('pointerup', (e) => {
    if ((e.target as HTMLElement).closest('button')) return
    if (swipe - e.clientY > 50) pull()
    else if (Math.abs(swipe - e.clientY) < 8 && phase === 'play') (heart(), (film.zoom = film.zoom ? 0 : 0.8), frame.append(pop2(e)))
  })
  const pop2 = (e: PointerEvent) => {
    const r = frame.getBoundingClientRect()
    const h = html(`<i class="vd-heart" style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px">${icon.heart}</i>`)
    setTimeout(() => h.remove(), 800)
    return h
  }
  addEventListener('keydown', (e) => {
    if (game.front !== 'video' || game.paused || root.querySelector('.va') || (e.target as HTMLElement).closest?.('button, input, textarea')) return
    if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') (e.preventDefault(), e.repeat || pull())
    else if (pins() && '123'.includes(e.key)) pin(+e.key - 1)
  })
  q('.vd-rail button').onclick = async () => {
    tap()
    const c = film.still2d()
    const image = c ? await new Promise<Blob | undefined>((ok) => c.toBlob((b) => ok(b ?? undefined), 'image/png')) : undefined
    const title = `${titleOf(now)} ${looks[now[2]].name}`
    const r = await share({ kind: 'page', id: idOf(now), title, text: `${title}. ${linesOf(now, you)[2]}`, image })
    if (r === 'copied') $('b', q('.vd-rail button')).textContent = tr('Kopiert', 'Copied')
    setTimeout(() => ($('b', q('.vd-rail button')).textContent = tr('Teilen', 'Share')), 2000)
  }

  // ------------------------------------------------------------ director's chair
  let order = 0
  q('.vd-chair').onclick = () => {
    const o = orders[order++ % orders.length]
    bump(q('.vd-chair'), 'sits')
    crowd.say(`Kai: ${o.text}`, -1, 3.4)
    void speak(o.id)
    if (o.does === 'zoom') ((film.zoom = 1), later(2.6, () => (film.zoom = 0)))
    if (o.does === 'melt') film.melt = 1.6
    if (o.does === 'flash') film.hit = 1.4
    if (o.does === 'spin') (bump(frame, 'tilt'), (film.melt = 0.7))
  }

  // ------------------------------------------------------------ the album
  function drawBook(fresh = false) {
    const b = q('.vd-book')
    const w = waiting().length
    b.innerHTML = `<b>Album</b> ${fmt(ever.combos.length)}/${total}<span>${w ? tr(`${w} ${w === 1 ? 'Prämie' : 'Prämien'}`, `${w} ${w === 1 ? 'reward' : 'rewards'}`) : tr(`+${bonus()} auf alle Likes`, `+${bonus()} on all likes`)}</span>`
    b.classList.toggle('calls', w > 0)
    if (fresh) bump(b, 'got')
  }
  q('.vd-book').onclick = () => {
    const w = waiting()[0]
    album(root, replay, w ? rows.indexOf(w) : now[0])
    drawBook()
  }
  function replay(c: Combo) {
    if (phase === 'spin') return
    if (phase === 'play' && !rerun) pay(playing / words.length)
    leaveFilm()
    rerun = true
    vd.scrollTo({ top: 0, behavior: 'smooth' })
    void start(c)
  }
  q('.vd-buy').onclick = () => (tap(), q('.vd-side').scrollIntoView({ behavior: 'smooth' }))

  // ------------------------------------------------------------ what can be bought
  const store = shop('video', q('.vd-shop'), async (o, card) => {
    await perform(o, card)
    await arrive(o)
  })
  /** The new thing walks in, and says what it does. */
  async function arrive(o: Offer) {
    drawPins()
    if (o.id.startsWith('v-')) {
      const first = tr<Record<string, string>>(
        { 'v-ton': 'Ab jetzt spricht jemand in jedem Video.', 'v-pfeil': 'Ab jetzt zeigen Pfeile, wo etwas ist. Oder nicht.', 'v-teil': 'Neu: Du kannst 1 Walze festhalten. Für Teil 2.', 'v-split': 'Unten läuft jetzt noch etwas.', 'v-serie': 'Neu: 2 Walzen festhalten. Und die nächste Folge kommt von selbst.', 'v-schlaf': 'Psst. Sie schlafen. Und schauen weiter.', 'v-kino': 'Jedes 4. Video handelt jetzt von dir.' },
        { 'v-ton': 'From now on somebody talks in every video.', 'v-pfeil': 'From now on arrows show you where it is. Or is not.', 'v-teil': 'New: you can hold 1 reel. For part 2.', 'v-split': 'Something else now plays below.', 'v-serie': 'New: hold 2 reels. And the next episode starts by itself.', 'v-schlaf': 'Shh. They are asleep. They keep watching.', 'v-kino': 'Every 4th video is about you now.' },
      )[o.id]
      if (first) say(first, 'near')
    }
    if (!['v-split', 'v-schlaf', 'v-kino'].includes(o.id)) return dress()
    if (phone()) vd.scrollTo({ top: 0 })
    if (phase === 'spin') return dress()
    if (phase === 'play' && !rerun) pay(playing / words.length)
    leaveFilm()
    phase = 'idle'
    moving = true
    hush(true)
    const img = await decoded(now[0], now[1])
    if (o.id === 'v-split') {
      // The film is cut in half, and the lower half is replaced.
      frame.classList.add('knife')
      await wait(700)
      boom()
      frame.classList.add('half')
      await wait(900)
      dress()
      showPicture(img, now)
      knead()
      frame.classList.remove('knife', 'half')
      frame.classList.add('split')
      void sfx('splat')
      await wait(500)
    } else if (o.id === 'v-schlaf') {
      for (let i = 0; i < 4; i++) (vd.style.setProperty('--dark', String((i + 1) * 0.2)), thud(), await wait(420))
      crowd.sleep(1)
      crowd.say('zzz')
      void sfx('breath', 0.8)
      await wait(1500)
      vd.style.removeProperty('--dark')
      dress()
    } else {
      frame.classList.add('curtain')
      void sfx('creak', 0.6)
      await wait(1300)
      dress()
      showPicture(img, now)
      frame.classList.remove('curtain')
      frame.classList.add('opens')
      await wait(1500)
      frame.classList.remove('opens')
      crowd.clap()
    }
    hush(false)
    moving = false
  }
  /** A show has the studio: no pulling. */
  let moving = false
  /** What was bought is visible, also after a reload. */
  function dress() {
    for (const id of ['v-ton', 'v-pfeil', 'v-teil', 'v-split', 'v-serie', 'v-schlaf', 'v-kino']) vd.classList.toggle(id, has(id))
    frame.classList.toggle('split', has('v-split'))
    knead()
    if (has('v-kino')) crowd.screens()
  }

  // ------------------------------------------------------------ moving in
  let first = true
  let stamps = 0
  const fit = () => {
    reels.forEach((r) => r.fit())
    if (!film.dead && phase !== 'spin') film.frame(cropOf(frame.clientWidth / Math.max(1, frame.clientHeight * (1 - film.split))))
  }
  new ResizeObserver(fit).observe(root)
  film.onDeath = (dead) => {
    if (dead) vd.classList.remove('drawn')
    void decoded(now[0], now[1]).then((i) => showPicture(i, now))
  }
  dress()
  drawPins()
  drawBook()
  trend(true)
  on('skill', () => (trend(true), drawPins()))
  const views2 = q('.vd-views')
  const [likes, talk] = [...root.querySelectorAll<HTMLElement>('.vd-rail span b')]
  let clockWas = ''
  let text = 0
  const put = (e: HTMLElement, s: string) => e.textContent !== s && (e.textContent = s)

  return {
    enter() {
      fit()
      trend()
      drawBook()
      store.stock()
      void music(phase === 'play' ? `/music/${looks[now[2]].tune}.mp3` : '', 0.15)
      if (!first) return
      first = false
      say(idleText())
      board.classList.add('hello')
      void decoded(now[0], now[1]).then((i) => showPicture(i, now))
    },
    leave: () => void music(''),
    calls: () => waiting().length > 0,
    step(raw) {
      if (game.paused) return
      const dt = Math.min(0.06, raw) * speed
      clock += dt
      const due = tasks.filter((x) => x.at <= clock)
      if (due.length) {
        tasks = tasks.filter((x) => x.at > clock)
        for (const x of due) x.run()
      }
      for (const r of reels) r.step(dt, reels[2] === r && board.classList.contains('near') ? 9 : 16)
      film.melt = Math.max(0, film.melt - dt * 0.8)
      film.hit = Math.max(0, film.hit - dt * 3)
      vd.classList.toggle('drawn', film.draw(calm ? raw * 0.35 : raw))
      if (phase === 'play') {
        playing += dt
        words.step(playing)
        if (has('v-ton')) mouth.dataset.m = words.el.firstChild ? String([0, 1, 2, 1, 3, 1][Math.floor(playing * 9) % 6]) : '0'
        while (comments.some((x) => x.at <= playing)) {
          const x = comments.find((y) => y.at <= playing)!
          comments = comments.filter((y) => y !== x)
          x.run()
        }
        bar.style.transform = `scaleX(${Math.min(1, playing / words.length)})`
        if (playing >= words.length + 0.25) {
          finish()
          if (free) ((free = false), (bonusRound = true), later(1.6, pull))
        }
      }
      crowd.step(dt)
      wall.step(dt)
      store.step()
      text += dt
      if (text > 0.1) {
        text = 0
        const p = phase === 'play' ? Math.min(1, playing / words.length) : 1
        put(views2, phase === 'play' ? tr(`${fmt(views * p ** 1.6)} sehen zu`, `${fmt(views * p ** 1.6)} watching`) : '')
        put(likes, fmt((views * p) / 3))
        put(talk, fmt((views * p) / 2100))
        const left = Math.max(0, Math.ceil((st.until - Date.now()) / 1000))
        const t = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
        if (t !== clockWas) (put(q('.vd-trend i'), (clockWas = t)), left || trend())
        if (looks[now[2]].id === 'knete' && phase === 'play') put($('b', over), tr(`Bild ${Math.floor(playing * 8) + 1} von 9.000`, `Frame ${Math.floor(playing * 8) + 1} of 9,000`))
        if (looks[now[2]].id === 'kamera' && phase === 'play') put($('u', over), `03:12:${String(44 + Math.floor(playing)).padStart(2, '0')}`)
        // The third reel shows what the looks really look like, as soon as they are ready.
        if (stamps < looks.length && phase !== 'spin' && !film.dead) {
          const l = stamps
          void decoded(1, 1).then((img) => {
            const c = film.stamp(img, [0.2, 0.0, 0.66, 0.44], 1, l, 150, 150)
            if (c) reels[2].art(l, `background-image:url(${c.toDataURL('image/jpeg', 0.85)});background-size:cover`)
          })
          if (film.ready(l)) stamps++
        }
      }
    },
  }
}
