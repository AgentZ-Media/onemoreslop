// Real people, a few centimetres tall. First all of them, then fewer and fewer. One canvas for everybody.
import './crowd.css'
import { boom, drum, letter, plop, pop, speak, tap, thud } from './audio'
import { $, any, bump, everybody, game, html, load, own, phone, rnd, speed, wait } from './kit'
import { lang, tr } from './lang'

type Person = {
  /** Which cutout, and which way round. */
  k: number; m: boolean
  /** Feet and height on the page. */
  x: number; y: number; h: number
  /** Where this person belongs: row and share of the width, worked out in `settle`. */
  row: number; u: number; hx: number; hy: number; hh: number
  act: '' | 'hop' | 'duck' | 'lean'; t: number; wait: number
  /** Leaving: direction, or 0. */
  go: number; bag: boolean; boat: boolean; step: number
  /** Only in the opening: place in the world, time of arrival, push by the mouth. */
  wx: number; wy: number; born: number; px: number; py: number
  run?: { x: number; y: number; h: number; t: number; ms: number }
}
const person = (k: number): Person => ({ k, m: rnd(2) === 1, x: 0, y: 0, h: 0, row: 0, u: 0, hx: 0, hy: 0, hh: 0, act: '', t: 0, wait: 0, go: 0, bag: false, boat: false, step: Math.random() * 6, wx: 0, wy: 0, born: 0, px: 0, py: 0 })

/** The player. There is one bathrobe in this world. */
const you = 21
const horst = 1
const rolls = 22
/** What they say when somebody taps them, and in the opening. In the order of /folk/. */
const lines: string[] = tr(
  ['Ich hab gebacken. Wo soll das hin?', 'Elf Kilo. Nur damit ihr es wisst.', 'Wer spielt mit?', 'Bei uns regnet es. Und bei euch?', 'Offiziell bin ich in einem Meeting.', 'Falsche Gruppe, sorry.', 'Dein Video hat meine Waschmaschine gerettet.', 'Kann man das noch essen?', 'Hat jemand die Ringe?', 'Zwei Pakete. Beide für die Nachbarn.', 'Wie heißt das Lied, das so geht: da, da, daa?', 'Nein, ich bin Buchhalter.', 'Nachtschicht. Schickt Katzen.', 'Hat jemand einen 13er-Schlüssel?', 'Mein Enkel hat mir das eingerichtet. Schön hier.', 'Mein Hund heißt jetzt auch Kevin.', 'Ich surfe hier nur.', 'Wer hat mein Passwort geändert? Ich?', 'Zucchini zu verschenken. Bitte.', 'Bin schon unterwegs. Suche noch Schuhe.', 'Ich bin seit zwei Uhr wach. Fragt ruhig.', 'Ich wollte nur kurz was nachgucken.', 'Erste!', 'Mama, ich bin draußen.', 'Keine Angst, ich spiele nicht.', 'Ich hab zu viel gekocht. Wer kommt?', 'Morgen fange ich an.', 'Ich übe. Seit 2004.', 'Das Meer hat heute gute Laune.', 'Ich soll schon schlafen.', 'Huhu, Tante Gisela!', 'Ja, es zieht.'],
  ['I baked. Where do you want it?', 'Eleven kilos. Just so you know.', 'Who wants to play?', "It's raining here. How about you?", "Officially, I'm in a meeting.", 'Wrong group, sorry.', 'Your video saved my washing machine.', 'Is this still okay to eat?', 'Has anyone seen the rings?', 'Two parcels. Both for next door.', "What's that song that goes da, da, daa?", "No, I'm in accounting.", 'Night shift. Send cats.', 'Anyone got a 13 mm wrench?', 'My grandson set this up for me. Nice place.', 'My dog is called Kevin now too.', "I'm only surfing.", 'Who changed my password? Me?', 'Free zucchini. Please.', 'On my way. Just looking for my shoes.', "I've been up since two. Ask me anything.", 'I only came to look something up.', 'First!', 'Mom, I am outside.', "Don't worry, I won't play.", "I cooked too much. Who's coming?", 'Starting tomorrow.', 'Practising. Since 2004.', 'The sea is in a good mood today.', "I'm supposed to be asleep.", 'Hi, Aunt Linda!', "Yes. It's breezy."],
)
const lonely = tr(['Ist dir auch so still?', 'Eben waren wir noch mehr.', 'Hallo? Hallo.', 'Ich bleib noch kurz.', 'Hier stand mal Dieter.'], ['Is it me or is it quiet?', 'There were more of us just now.', 'Hello? Hello.', "I'll stay a little longer.", 'Dieter used to stand here.'])
/** Who goes with which purchase, and the last thing they say. */
export const parting: Record<string, [number[], string[]]> = {
  finger1: [[19, 30], [tr('Meine Hände waren mein Kapital.', 'These hands were my career.')]],
  schnell: [[14], [tr('Ich denke, also geh ich.', "I think, therefore I'm off.")]],
  finger2: [[27, 24], [tr('Zehn waren schon schwer genug.', 'Ten was hard enough.')]],
  zwei: [[26, 10], [tr('Wir gehen.', "We're leaving."), tr('Wir auch.', 'So are we.')]],
  buch: [[horst], [tr('Ich wollte nur Karpfen sehen.', 'I only came for the carp.')]],
  nudel: [[7, 20], ['Basta.']],
  finger3: [[12], [tr('Da kann ich nichts mehr tun.', "There's nothing more I can do.")]],
  auto: [[10, 17, 23, 5], [tr('Ich war noch in der Probezeit.', 'I was still on probation.'), tr('Den Kaffee macht dann er?', "So he's making the coffee?")]],
  kram: [[], [tr('Ich hab Poren. Tschüss.', 'I have pores. Bye.'), tr('Ich geh Pilze sammeln.', "I'm off to pick mushrooms.")]],
  garnele: [[28], ['Ha det bra.']],
  wein: [[0], [tr('Ich hab heute wirklich Geburtstag.', 'It really is my birthday.')]],
  vier: [[], [tr('Ich guck jetzt aus dem Fenster.', "I'm going to look out of a window."), tr('Da ist nur ein Bild. Reicht.', 'It only shows one picture. Plenty.')]],
  tick: [[], [tr('Ich lese ein Buch. Ein ganzes.', "I'm going to read a book. All of it."), tr('Wohin gehen wir? Egal, wir gehen.', 'Where are we going? Never mind, going.')]],
  bots: [[], [tr('Ich geh rüber zur Nachbarin. Reden.', "I'm going next door. To talk."), tr('Grüßt mir die Waschmaschine.', 'I hear outside has comments too.')]],
  futter: [[], [tr('Ich erkenn hier nichts mehr.', "I can't make anything out any more.")]],
}

// ---------------------------------------------------------------- the cutouts, in three sizes, both ways round
const cell = 100
const kinds = 32
type Sheet = { c: HTMLCanvasElement; s: number }
let sheets: Sheet[] = []
/** Whoever leaves is cut out with a white rim, so that one can follow them through the crowd. */
let rims: Sheet[] = []
let ready: Promise<void> | undefined
const paint = (s: number, rim = false) => {
  const c = document.createElement('canvas')
  c.width = cell * 16 * s
  c.height = 140 * 4 * s
  const g = c.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  for (let i = 0; i < kinds * 2; i++) {
    const img = load(`/folk/${i % kinds}.webp`)
    if (!img.naturalWidth) continue
    g.setTransform(s, 0, 0, s, ((i % 16) + 0.5) * cell * s, (Math.floor(i / 16) * 140 + 134) * s)
    // They stand on the ground, so each one has a little shadow at the feet.
    g.fillStyle = '#17131a2b'
    g.beginPath()
    g.ellipse(0, -1, Math.min(34, img.naturalWidth * 0.46), 4.5, 0, 0, 7)
    g.fill()
    if (i >= kinds) g.scale(-1, 1)
    if (rim) {
      const w = document.createElement('canvas')
      w.width = img.naturalWidth
      w.height = 132
      const t = w.getContext('2d')!
      t.drawImage(img, 0, 0)
      t.globalCompositeOperation = 'source-in'
      t.fillStyle = '#fff'
      t.fillRect(0, 0, w.width, 132)
      for (let a = 0; a < 12; a++) g.drawImage(w, -w.width / 2 + Math.cos(a * 0.524) * 6, -132 + Math.sin(a * 0.524) * 6)
    }
    g.drawImage(img, -img.naturalWidth / 2, -132)
  }
  return { c, s }
}
const cast = () => (ready ??= Promise.all(Array.from({ length: kinds }, (_, i) => load(`/folk/${i}.webp`).decode().catch(() => {}))).then(() => void ((sheets = [0.25, 0.5, 1].map((s) => paint(s))), (rims = [0.5, 1].map((s) => paint(s, true))))))

// ---------------------------------------------------------------- drawing
const canvas = html<HTMLCanvasElement>('<canvas id="cr-crowd" aria-hidden="true"></canvas>')
const g = canvas.getContext('2d')!
const layer = html('<div id="cr-talk" aria-hidden="true"></div>')
let folk: Person[] = []
/** Everybody else in the opening. */
let mob: Person[] = []
let camera: undefined | { h: number; n: number }
let dpr = 1
let top = 0
let W = 0
let H = 0
const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2)
const brake = (p: number) => 1 - (1 - Math.min(1, p * 1.25)) ** 3
const clock = () => performance.now() * speed

function fit() {
  W = innerWidth
  H = innerHeight
  dpr = Math.min(2, devicePixelRatio)
  // Later only a band at the bottom is needed.
  top = document.body.classList.contains('cr-on') ? 0 : Math.round(H * (phone() ? 0.42 : 0.72))
  canvas.style.top = top + 'px'
  canvas.style.height = H - top + 'px'
  canvas.width = W * dpr
  canvas.height = (H - top) * dpr
}
function draw(p: Person, h: number, tilt: number, lift: number, squash: number) {
  const need = h * dpr
  const { c, s } = p.go ? rims[need < 72 ? 0 : 1] : need < 36 ? sheets[0] : need < 72 ? sheets[1] : sheets[2]
  const i = p.k + (p.m ? kinds : 0)
  const z = (h / 132) * dpr
  const x = p.x * dpr
  const y = (p.y - top - lift) * dpr
  if (tilt) {
    const [a, b] = [Math.cos(tilt), Math.sin(tilt)]
    g.setTransform(a, b, -b, a, x, y)
  } else g.setTransform(1, 0, 0, 1, x, y)
  g.drawImage(c, (i % 16) * cell * s, Math.floor(i / 16) * 140 * s, cell * s, 140 * s, -cell * 0.5 * z, -134 * z * squash, cell * z, 140 * z * squash)
  if (p.bag) {
    const w = 38 * z
    g.fillStyle = '#17131a'
    g.fillRect(24 * z + w * 0.34, -39 * z, w * 0.32, 7 * z)
    g.fillStyle = p.k % 3 ? '#8a4b24' : '#a5271b'
    g.fillRect(24 * z, -34 * z, w, 31 * z)
    g.fillStyle = '#0003'
    g.fillRect(24 * z + w * 0.18, -34 * z, w * 0.1, 31 * z)
    g.fillRect(24 * z + w * 0.72, -34 * z, w * 0.1, 31 * z)
  }
  if (p.boat) {
    g.fillStyle = '#a5271b'
    g.beginPath()
    g.moveTo(-78 * z, -34 * z)
    g.lineTo(78 * z, -34 * z)
    g.quadraticCurveTo(64 * z, 4 * z, 40 * z, 4 * z)
    g.lineTo(-40 * z, 4 * z)
    g.quadraticCurveTo(-64 * z, 4 * z, -78 * z, -34 * z)
    g.fill()
    g.fillStyle = '#fff'
    g.fillRect(-77 * z, -34 * z, 154 * z, 6 * z)
  }
}

let last = 0
let running = false
function frame() {
  if (!running) return
  requestAnimationFrame(frame)
  const now = clock()
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (game.paused && !camera && !mob.length) {
    // A show covers the page. Nobody walks off unseen.
    for (const t of talks) t.until += dt * 1000
    return
  }
  if (camera) project(now)
  else watch(now)
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, canvas.width, canvas.height)
  // The world is sorted from the start, only feet that walk change the order.
  const all = camera ? mob : [...mob, ...folk].sort((a, b) => a.y - b.y)
  for (const p of all) {
    if (camera && !p.born) continue
    if (!camera) move(p, dt, now)
    let tilt = 0
    let lift = 0
    let squash = 1
    const walks = p.run || p.go || Math.abs(p.x - p.hx) + Math.abs(p.y - p.hy) > 2
    if (p.boat) {
      tilt = Math.sin(now / 340) * 0.06
      lift = Math.sin(now / 260) * 1.5
    } else if (walks && !camera && p.k !== rolls && p.wait <= 0) {
      p.step += dt * (p.run || !folk.includes(p) ? 17 : 11)
      tilt = Math.sin(p.step) * 0.085
      lift = Math.abs(Math.cos(p.step)) * p.h * 0.06
    }
    if (p.act) {
      p.t += dt
      const [ms, high] = p.act === 'hop' ? [0.42, 0.34] : p.act === 'duck' ? [0.6, 0] : [1.9, 0]
      const a = Math.sin(Math.min(1, Math.max(0, p.t / ms)) * Math.PI)
      if (p.act === 'hop') lift += p.k === rolls ? 0 : a * p.h * high
      else if (p.act === 'duck') squash = 1 - a * 0.26
      else tilt += Math.min(0.06, a * 0.2) * (p.m ? 1 : -1)
      if (p.t >= ms) p.act = ''
    }
    let h = p.h
    if (camera) {
      const a = Math.min(1, (now - p.born) / 260)
      if (a < 1) h *= 1 + 2.7 * (a - 1) ** 3 + 1.7 * (a - 1) ** 2
      if (p.y < -4 || p.y - h > H + 4 || p.x < -30 || p.x > W + 30) continue
    }
    draw(p, h, tilt, lift, squash)
  }
  if (gloom > 0) shade()
  follow()
}
function start() {
  if (running) return
  running = true
  last = clock()
  requestAnimationFrame(frame)
}
function doing(p: Person, act: Person['act'], delay = 0) {
  p.act = act
  p.t = -delay
}

// ---------------------------------------------------------------- what they say
type Talk = { el: HTMLElement; p: Person; w: number; until: number }
let talks: Talk[] = []
function say(p: Person, text: string, ms: number) {
  talks = talks.filter((t) => t.p !== p || (t.el.remove(), false))
  const el = html('<p class="cr-say"></p>')
  el.textContent = text
  layer.append(el)
  // Two short lines instead of a wide box with air in it.
  const words = document.createRange()
  words.selectNodeContents(el)
  el.style.width = Math.ceil(words.getBoundingClientRect().width) + 23 + 'px'
  talks.push({ el, p, w: el.offsetWidth, until: clock() + ms })
  follow()
}
function follow() {
  const now = clock()
  talks = talks.filter((t) => now < t.until || (t.el.remove(), false))
  for (const { el, p, w } of talks) {
    let x = Math.max(8, Math.min(W - w - 8, p.x - w / 2))
    // Words never lie on the button.
    if (!phone() && !camera && x < button.right + 14 && x + w > button.left - 14) x = p.x < W / 2 ? button.left - 14 - w : button.right + 14
    el.style.transform = `translate(${x.toFixed(1)}px,${(p.y - p.h - 12).toFixed(1)}px) translateY(-100%)`
    el.style.setProperty('--at', Math.max(14, Math.min(w - 14, p.x - x)).toFixed(0) + 'px')
  }
}

// ---------------------------------------------------------------- the opening
/** The camera pulls back: feet and height follow from the place in the world. */
function project(now: number) {
  const { h, n } = camera!
  const [cx, cy] = [W / 2, H * 0.6]
  // You are first in the world, so the camera hangs on your belly, not on your feet.
  const drop = h * 0.5
  for (const p of mob) {
    if (!p.born && p.t < n) p.born = now
    p.x = cx + p.wx * h + p.px
    p.y = cy + p.wy * h + drop + p.py
    p.h = h
  }
}
let gloom = 0
/** The shadow of something large. */
function shade() {
  const r = Math.min(W * 0.42, 330) * (0.5 + gloom * 0.6)
  g.setTransform(1, 0, 0, 0.42, (W / 2) * dpr, H * 0.63 * dpr)
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r * dpr)
  f.addColorStop(0, `rgba(23,19,26,${0.72 * gloom})`)
  f.addColorStop(0.7, `rgba(23,19,26,${0.6 * gloom})`)
  f.addColorStop(1, 'rgba(23,19,26,0)')
  g.fillStyle = f
  g.fillRect(-r * dpr, -r * dpr, r * 2 * dpr, r * 2 * dpr)
}
/** Everybody, standing close together. The first five are you and yours. */
function world(end: number) {
  const list: Person[] = []
  const put = (k: number, x: number, y: number) => {
    const p = person(k)
    p.wx = x
    p.wy = y
    list.push(p)
  }
  const family: [number, number, number][] = [[you, 0, 0], [0, -0.52, -0.05], [29, 0.42, 0.04], [14, -0.98, 0.02], [15, 0.9, -0.03]]
  for (const f of family) put(...f)
  const [w, h] = [W / end / 2 + 0.6, H / end]
  const deck: number[] = []
  let odd = 0
  for (let y = -h * 0.62 - 1; y < h * 0.42 + 1.6; y += 0.4) {
    odd = 0.22 - odd
    for (let x = -w + odd; x < w; x += 0.44) {
      const [a, b] = [x + (Math.random() - 0.5) * 0.3, y + (Math.random() - 0.5) * 0.26]
      if (family.some((f) => Math.abs(f[1] - a) < 0.3 && b > f[2] - 0.3 && b < f[2] + 0.75)) continue
      if (!deck.length) for (let k = 0; k < kinds; k++) if (k !== you) deck.splice(rnd(deck.length + 1), 0, k)
      put(deck.pop()!, a, b)
    }
  }
  // `t` is the place in the queue: whoever stands closer comes first.
  list.slice(5).map((p) => [p, Math.hypot(p.wx, p.wy) + Math.random() * 1.2] as const).sort((a, b) => a[1] - b[1]).forEach(([p], i) => (p.t = i + 5))
  list.slice(0, 5).forEach((p, i) => (p.t = i))
  return list.sort((a, b) => a.wy - b.wy)
}
/** Before the first button: how many people there are. Resolves when the game may begin. */
export async function intro() {
  const body = document.body
  body.classList.add('cr-on')
  const root = html(`<div id="cr-intro"><div class="cr-sum"><b></b><span></span></div><em class="cr-you">${tr('Du', 'You')}</em><img class="cr-me" alt="" src="/folk/you.webp"><i class="cr-mouth"></i><p class="cr-line"></p><button class="cr-skip">${tr('Überspringen', 'Skip')}</button></div>`)
  body.append(canvas, layer, root)
  const [num, cap, tag, mouth, line] = ['.cr-sum b', '.cr-sum span', '.cr-you', '.cr-mouth', '.cr-line'].map((q) => $(q, root))
  let over = false
  let skip = () => {}
  const skipped = new Promise<void>((ok) => (skip = () => ((over = true), ok())))
  const key = (e: Event) => {
    // A tap anywhere switches the sound on; only the button and the keys skip.
    if (e instanceof PointerEvent && !(e.target as HTMLElement).closest('.cr-skip')) return
    if (e instanceof KeyboardEvent && (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab')) return
    e.preventDefault()
    e.stopPropagation()
    skip()
  }
  root.addEventListener('pointerdown', key)
  addEventListener('keydown', key, true)
  const rest = (ms: number) => Promise.race([wait(ms), skipped])
  fit()
  const refit = () => fit()
  addEventListener('resize', refit)
  await Promise.race([cast(), wait(4000)])
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) skip()

  const far = Math.sqrt((W * H) / ((phone() ? 2300 : 5600) * 0.176))
  mob = world(far)
  const me = mob.find((p) => p.k === you)!
  camera = { h: phone() ? 118 : 132, n: 0 }
  start()
  let count = 0
  const shows = (v: number) => {
    count = v
    num.innerHTML = Math.round(v).toLocaleString(lang).replace(/\D/g, '<i>$&</i>')
  }
  const title = (s: string) => {
    cap.textContent = s
    bump(cap, 'cr-in')
  }
  /** The camera and the number move together, both by factors and not by steps. */
  const pull = (ms: number, h: number, n: number, sum: number, bend = brake) =>
    new Promise<void>((ok) => {
      const from = { ...camera!, sum: Math.max(1, count) }
      const t0 = clock()
      const f = () => {
        const p = Math.min(1, (clock() - t0) / ms)
        if (over || !camera) return ok()
        const e = bend(p)
        camera.h = from.h * (h / from.h) ** e
        camera.n = Math.max(1, from.n) * (n / Math.max(1, from.n)) ** e
        shows(from.sum * (sum / from.sum) ** e)
        tag.style.transform = `translate(${me.x}px,${me.y - me.h - 7}px) translate(-50%,-100%)`
        if (p < 1) requestAnimationFrame(f)
        else ok()
      }
      f()
    })
  /** Somebody of this kind near a point of the page says his line. */
  const somebody = (k: number, x: number, y: number, ms: number, text = lines[k], h = far) => {
    // Where the camera is going, not where it is: the page keeps moving under the words.
    const away = (q: Person) => Math.hypot(q.wx * h - (x - 0.5) * W, q.wy * h - (y - 0.6) * H)
    const p = mob.filter((q) => q.k === k && q.t > 4).sort((a, b) => away(a) - away(b))[0]
    if (!p || over) return
    p.born ||= clock()
    say(p, text, ms)
    doing(p, 'hop')
    pop()
  }

  const scene = async () => {
    await rest(350)
    if (over) return
    const big = $('.cr-me', root)
    shows(1)
    big.classList.add('on')
    thud()
    await rest(650)
    title(tr('Das bist du.', 'This is you.'))
    plop(2)
    await rest(2000)
    if (over) return
    // From here on you are one of many, and that is about your size.
    big.style.scale = String(camera!.h / big.offsetHeight)
    await rest(520)
    camera!.n = 1
    await rest(60)
    big.remove()
    title(tr('Das ist deine Familie.', 'This is your family.'))
    for (let n = 2; n < 6 && !over; n++) {
      camera!.n = n
      shows(n)
      plop(n)
      await rest(110)
    }
    void rest(120).then(() => over || say(mob.find((p) => p.k === 0 && p.t === 1)!, tr('Du isst zu wenig.', "You're not eating enough."), 1250))
    await pull(1250, phone() ? 92 : 112, 5, 5)
    if (over) return
    title(tr('Das ist deine Straße.', 'This is your street.'))
    void rest(420).then(() => somebody(18, 0.5, 0.8, 1000, lines[18], 72))
    await pull(1200, 72, 70, 64)
    if (over) return
    title(tr('Das ist ein Stadion.', 'This is a stadium.'))
    void rest(420).then(() => somebody(30, 0.35, 0.7, 1100, lines[30], 44))
    await pull(1200, phone() ? 40 : 46, phone() ? 380 : 800, 54_000)
    if (over) return
    title(tr('Und das sind alle anderen.', 'And this is everybody else.'))
    const spots: [number, number, number][] = phone()
      ? [[13, 0.26, 0.42], [15, 0.72, 0.5], [14, 0.32, 0.69], [12, 0.68, 0.78], [29, 0.3, 0.84], [11, 0.7, 0.9]]
      : [[13, 0.13, 0.53], [15, 0.86, 0.49], [14, 0.27, 0.72], [12, 0.71, 0.66], [29, 0.5, 0.88], [6, 0.13, 0.9], [11, 0.87, 0.86], [25, 0.12, 0.12], [5, 0.9, 0.12]]
    void (async () => {
      await rest(1500)
      for (const [k, x, y] of spots) {
        if (over || !camera) return
        somebody(k, x, y, 2300)
        await rest(phone() ? 420 : 300)
      }
    })()
    tag.classList.add('cr-far')
    await pull(2300, far, mob.length + 1, everybody(), ease)
    if (over) return
    bump(root, 'cr-full')
    // It keeps counting. Somebody is born right now.
    const alive = setInterval(() => shows(everybody()), 200)
    await rest(1900)
    clearInterval(alive)
    if (over) return

    // Something is above them.
    const dark = clock()
    const dim = () => {
      if (!camera || over || root.classList.contains('cr-hit')) return
      gloom = Math.min(1, (clock() - dark) / 1000)
      requestAnimationFrame(dim)
    }
    dim()
    for (const t of talks) t.until = 0
    void rest(120).then(() => somebody(3, 0.5, 0.66, 1500, tr('Wird es gerade dunkel?', 'Is it getting dark?')))
    await rest(900)
    if (over) return
    mouth.classList.add('cr-fall')
    await rest(230)
    if (over) return
    root.classList.add('cr-hit')
    gloom = 0
    boom()
    for (const t of talks) t.until = 0
    cap.textContent = ''
    // Whoever stood below it is pushed aside, everybody else jumps, one ring after the other.
    const [rx, ry, mx, my] = [mouth.offsetWidth * 0.56, mouth.offsetHeight * 0.36, W / 2, H * 0.6]
    const push: [Person, number, number][] = []
    for (const p of mob) {
      const [dx, dy] = [p.x - mx, p.y - p.h * 0.4 - my]
      const d = Math.hypot(dx / rx, dy / ry)
      doing(p, 'hop', Math.min(0.9, d * 0.09))
      if (d > 1.7) continue
      const to = 1.04 + (d / 1.7) * 0.66
      const [a, b] = d > 0.01 && p !== me ? [dx / d, dy / d] : [0, ry]
      push.push([p, a * to - dx, b * to - dy])
    }
    const t0 = clock()
    const shove = () => {
      const e = 1 - (1 - Math.min(1, (clock() - t0) / 300)) ** 3
      for (const [p, x, y] of push) [p.px, p.py] = [x * e, y * e]
      if (e < 1 && camera) requestAnimationFrame(shove)
    }
    shove()
    // Silence.
    await rest(850)
    for (const m of [1, 2, 1, 2, 1, 3]) {
      if (over) return
      mouth.dataset.m = String(m)
      if (m === 1 && !line.textContent) {
        line.textContent = tr('Ich übernehme ab hier.', "I'll take it from here.")
        bump(line, 'cr-in')
        void speak('ankunft', true)
      }
      await rest(150)
    }
    await rest(750)
  }
  await scene()

  // The scene opens: they run to the front, a few hundred of them stay.
  root.classList.add('cr-off')
  gloom = 0
  for (const t of talks) t.until = 0
  camera = undefined
  shows(everybody())
  // The small mouth is cut off above and below, the big one is not.
  const { left, top: high, width } = $('.mouth').getBoundingClientRect()
  const real = new DOMRect(left, high - width * 0.072, width, width)
  const seat = $('.people b')
  body.classList.add('cr-open', 'cr-wait')
  body.classList.remove('cr-on')
  hire(mob.filter((p) => p.born && p.y > 0 && p.y < H && p.x > 0 && p.x < W))
  if (over) {
    mob = []
    for (const p of folk) Object.assign(p, { x: p.hx, y: p.hy, h: p.hh })
  } else {
    const now = clock()
    for (const p of [...mob, ...folk]) {
      p.act = ''
      p.run = { x: p.x, y: p.y, h: p.h, t: now + Math.max(0, 1 - p.y / H) * 260 + rnd(160), ms: 900 + rnd(500) }
    }
    mouth.dataset.m = '0'
    for (let i = 0; i < 9; i++) void wait(i * 110).then(() => letter(i))
  }
  const ms = over ? 220 : 760
  const to = (el: HTMLElement, r: DOMRect, delay = 0) => {
    const a = el.getBoundingClientRect()
    return el.animate([{ transform: 'none' }, { transform: `translate(${r.left + r.width / 2 - a.left - a.width / 2}px,${r.top + r.height / 2 - a.top - a.height / 2}px) scale(${r.width / a.width})` }], { duration: ms / speed, delay: delay / speed, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'forwards' }).finished
  }
  if (over) mouth.style.display = 'none'
  else void to(mouth, real).then(() => (body.classList.remove('cr-open'), mouth.remove()))
  await to(num, seat.getBoundingClientRect(), over ? 0 : 420)
  // The number has arrived where it will be watched from now on.
  root.remove()
  body.classList.remove('cr-open', 'cr-wait')
  bump(seat, 'cr-land')
  tap()
  removeEventListener('resize', refit)
  removeEventListener('keydown', key, true)
  if (!over) await wait(400)
  mob = []
  for (const p of folk) p.run = undefined
  say(folk.find((p) => p.k === you)!, lines[you], 4200)
}

// ---------------------------------------------------------------- the little crowd
let full = 0
let rows = 4
/** Hires as many as the page can hold, from the opening or out of nowhere. */
function hire(from: Person[]) {
  full = phone() ? 104 : Math.max(240, Math.min(440, Math.round(W * 0.235)))
  rows = phone() ? 3 : 4
  const places = Array.from({ length: full }, (_, i) => ({ row: i % rows, u: (Math.floor(i / rows) + 0.5 + (Math.random() - 0.5) * 0.7) / Math.ceil(full / rows) }))
  if (from.length > full) {
    // One bathrobe, one Horst. Everybody else runs to the place below.
    const one = (k: number) => from.find((p) => p.k === k)
    const rest = from.filter((p) => p.k !== you && p.k !== horst)
    folk = [one(you), one(horst)].filter((p) => !!p)
    while (folk.length < full) folk.push(rest.splice(rnd(rest.length), 1)[0])
    const special = folk.splice(0, 2)
    folk.sort((a, b) => a.x - b.x)
    folk.splice(Math.round(full * 0.66), 0, ...special)
    const chosen = new Set(folk)
    mob = mob.filter((p) => p.born && !chosen.has(p))
  } else {
    const deck: number[] = []
    folk = places.map((_, i) => {
      if (!deck.length) for (let k = 0; k < kinds; k++) if (k !== you && k !== horst) deck.splice(rnd(deck.length + 1), 0, k)
      return person(i === 0 ? you : i === Math.round(full * 0.66) ? horst : deck.pop()!)
    })
  }
  places.sort((a, b) => a.u - b.u)
  folk.forEach((p, i) => Object.assign(p, places[i]))
  settle()
}
let anchor = ''
let button = new DOMRect()
/** On phones the offers cover the floor, so everybody lines up behind the button. */
const crowded = () => phone() && document.body.classList.contains('u-finger1')
const spot = () => [phone() && document.body.classList.contains('shop'), crowded(), W, H].join()
/** Where everybody belongs. */
function settle() {
  const r = (button = $('#knob button').getBoundingClientRect())
  const behind = crowded()
  anchor = spot()
  // The first offer on a phone leaves only a narrow floor.
  const low = phone() && document.body.classList.contains('shop')
  const z = behind ? 0.8 : phone() ? 0.84 : Math.max(0.86, Math.min(1.25, H / 810))
  for (const p of folk) {
    const deep = rows - 1 - p.row
    p.hh = (50 - deep * 3) * z
    // Name and address of the house stay free.
    p.hx = phone() ? p.u * W : 222 + p.u * (W - 222 - 54)
    if (behind) {
      const side = p.hx < r.left - 2 || p.hx > r.right + 2
      p.hy = side ? r.top + [2, 26, 52][p.row] : r.top + [-12, -4, 6][p.row]
      if (side) p.hx = p.hx < W / 2 ? Math.max(9, p.hx) : Math.min(W - 9, p.hx)
    } else {
      p.hy = H - (low ? 20 : phone() ? 47 : 5) - deep * (low ? 6 : 11 * z) + ((p.u * 997) % 5)
    }
    if (p.k === you) {
      p.hx = behind ? Math.max(14, r.left - 19) : r.left - 30
      p.hy = behind ? r.bottom + 2 : low ? H - 18 : phone() ? H - 46 : H - 4
      p.hh *= 1.1
    }
  }
}
function move(p: Person, dt: number, now: number) {
  if (p.run) {
    const { x, y, h, t, ms } = p.run
    const a = Math.max(0, Math.min(1, (now - t) / ms))
    if (p.hh) {
      const e = ease(a)
      p.x = x + (p.hx - x) * e
      p.y = y + (p.hy - y) * e
      p.h = h + (p.hh - h) * e
      if (a >= 1) p.run = undefined
    } else {
      // Nobody else fits on the page. They are still there, below the edge.
      const e = a * a
      p.h = h * (1 + e * 1.1)
      p.x = x + (x - W / 2) * e * 0.35
      p.y = y + (H - y + p.h * 1.3) * e
      if (a >= 1) p.h = 0
    }
    return
  }
  if (p.wait > 0) {
    p.wait -= dt
    if (p.go) {
      p.h += (p.hh - p.h) * Math.min(1, dt * 7)
      if (!phone()) p.y += (H - 3 - p.y) * Math.min(1, dt * 5)
    }
    return
  }
  if (p.go) {
    p.x += p.go * dt * (p.boat ? 62 : p.k === rolls ? 135 : 96 + (p.step % 1) * 50)
    const lane = phone() ? p.hy : H - 3
    p.y += Math.max(-30 * dt, Math.min(30 * dt, lane - p.y))
    return
  }
  const [dx, dy] = [p.hx - p.x, p.hy - p.y]
  const d = Math.hypot(dx, dy)
  if (d > 1) {
    const v = Math.min(d, (150 + d * 1.4) * dt)
    p.x += (dx / d) * v
    p.y += (dy / d) * v
  }
  p.h += (p.hh - p.h) * Math.min(1, dt * 5)
}
const staying = () => folk.filter((p) => !p.go)
let known = 0
let looked = 0
let idle = 0
let trickle = 0
let gone = false
let early = 0
/** Follows the number at the top. Called every frame, does something a few times a second. */
function watch(now: number) {
  folk = folk.filter((p) => !p.go || (p.x > -60 && p.x < W + 60))
  if (gone || mob.length) return
  if (game.act > 1) return void leaveAll()
  if (game.paused || now < looked) return
  looked = now + 250
  if (own.size > known) {
    known = own.size
    looked = now + 1500
    settle()
    return void wait(phone() ? 1300 : 500).then(() => gone || depart([...own].at(-1)!))
  }
  const r = $('#knob button').getBoundingClientRect()
  if (anchor !== spot() || (crowded() && Math.abs(r.top - button.top) > 9)) {
    settle()
    // Right after loading the page still finds its shape. Nobody has to run for that.
    if (now < early) for (const p of folk) Object.assign(p, { x: p.hx, y: p.hy, h: p.hh })
  }
  const stay = staying()
  // Before a purchase the first of them already go, one by one, without a word.
  if (game.online && now > trickle && stay.length > Math.max(2, Math.ceil((full * game.online) / everybody()))) {
    trickle = now + 500
    leave(pick(stay, 1, []))
  }
  // The emptier the page, the calmer the ones who are left.
  const share = stay.length / full
  if (now > idle) {
    idle = now + 170 / share ** 2
    const p = any(stay)
    if (!p.act) rnd(5) ? doing(p, 'lean') : rnd(3) ? (p.m = !p.m) : doing(p, share > 0.7 ? 'hop' : 'lean')
  }
}
/** Neither behind the button nor below the feed. */
const seen = (p: Person) => phone() || p.hx > W / 2 + 190 || (p.hx < W / 2 - 190 && p.hx > W * 0.29)
/** Those with a reason go first, then the ones closest to the machine. */
function pick(stay: Person[], n: number, wanted: number[]) {
  const far = (p: Person) => (wanted.includes(p.k) ? -9 : 0) + Math.abs(p.hx - W / 2) / (W / 2) + Math.random() * 0.45 + (n < 4 && !seen(p) ? 2 : 0)
  return stay
    .filter((p) => p.k !== you && (p.k !== horst || wanted.includes(horst)))
    .map((p) => [p, far(p)] as const)
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .map(([p]) => p)
}
function leave(who: Person[], over = 0) {
  who.forEach((p, i) => {
    p.go = p.hx < W / 2 ? -1 : 1
    p.wait = who.length > 1 ? (i / who.length) * over + Math.random() * 0.3 : 0
    p.bag = !p.boat && p.k !== rolls && p.k !== horst && Math.random() < 0.4
    p.hh *= 1.2 // one step towards us
  })
}
function depart(id: string) {
  const stay = staying()
  const [kind, words] = parting[id] ?? [[], [tr('Ich geh Pilze sammeln.', "I'm off to pick mushrooms.")]]
  const n = Math.max(1, stay.length - Math.round((full * (everybody() - game.gone)) / everybody()))
  const who = pick(stay, n, kind)
  if (id === 'garnele') who[0].boat = true
  leave(who, Math.min(3.4, n * 0.12))
  // The speakers step forward, say it, and go last.
  const front = who.filter(seen)
  words.slice(0, phone() ? 1 : 2).forEach(async (text, i) => {
    const p = i ? front.find((q) => q.go !== front[0].go) : (front[0] ?? who[0])
    if (!p) return
    p.wait = 99
    p.hh *= 1.12
    p.bag = !p.boat && p.k !== horst && p.k !== rolls
    await wait(250 + i * 1300)
    // On phones the mouth talks right above them. They let it finish.
    for (let t = 0; phone() && t < 30 && $('#reply p').textContent; t++) await wait(300)
    if (gone) return
    doing(p, 'hop')
    say(p, text, 3600)
    p.wait = 2.2
  })
  if (n > 8) for (let i = 0; i < 10; i++) void wait(300 + i * 230).then(() => drum(i))
}
/** The second act has no audience on the page. */
function leaveAll() {
  gone = true
  for (const p of folk) p.go = p.x < W / 2 ? -1 : 1
  canvas.classList.add('cr-out')
  layer.remove()
  void wait(700).then(() => {
    running = false
    canvas.remove()
    folk = []
  })
}

/** Who stands there? The front row first. */
const under = (x: number, y: number) => folk.filter((p) => !p.go && Math.abs(x - p.x) < Math.max(p.h * 0.2, phone() ? 11 : 0) && y < p.y + 3 && y > p.y - p.h).sort((a, b) => b.y - a.y)[0]
const free = (e: Event) => !gone && !game.paused && e.target instanceof Element && e.target.matches('html, body, main, #apps, #machine, #shop, #stage, #reply, #hint')
/** The little people on the page. They follow game.online on their own. */
export function people() {
  if (game.act > 1) return
  known = own.size
  void cast().then(() => {
    if (!folk.length) {
      document.body.append(canvas, layer)
      fit()
      hire([])
      early = clock() + 5000 * speed
      // After a reload only those are here who had not left yet.
      const left = Math.round((full * (everybody() - game.gone)) / everybody())
      const away = new Set(pick(folk, full - left, own.has('buch') ? [horst] : []))
      folk = folk.filter((p) => !away.has(p))
      for (const p of folk) Object.assign(p, { x: p.hx, y: p.hy, h: p.hh })
    } else fit()
    start()
  })
  addEventListener('resize', () => gone || (fit(), settle()))
  let over: Person | undefined
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const p = free(e) ? under(e.clientX, e.clientY) : undefined
    document.body.classList.toggle('cr-hand', !!p)
    if (p === over) return
    over = p
    if (!p || p.act === 'hop') return
    doing(p, 'hop')
    // The neighbours make room.
    for (const q of folk) if (q !== p && !q.act && Math.hypot(q.x - p.x, q.y - p.y) < 34) doing(q, 'duck', Math.random() * 0.1)
  })
  addEventListener('click', (e) => {
    const p = free(e) ? under(e.clientX, e.clientY) : undefined
    if (!p) return
    e.stopPropagation() // The picture behind stays where it is.
    pop()
    doing(p, 'hop')
    const few = staying().length / full
    // One conversation at a time. Those who leave may finish.
    for (const t of talks) if (!t.p.go) t.until = 0
    say(p, few < 0.75 && p.k !== you && rnd(2) ? any(lonely) : lines[p.k], 2600)
  }, true)
  // The big button shakes the floor.
  $('#knob button').addEventListener('pointerdown', () => {
    const near = folk.filter((p) => !p.act && !p.go && Math.abs(p.x - W / 2) < 330)
    for (let i = 0; i < 3 && near.length; i++) doing(any(near), 'hop', i * 0.05)
  })
}
