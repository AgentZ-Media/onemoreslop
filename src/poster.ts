// The poster of every ending. It is drawn on this device and goes nowhere unless somebody shares it.
import { site } from './brand'
import { modelName } from './gym'
import { ever, fmt, load, run } from './kit'
import { lang, tr } from './lang'
import { art } from './stage'
import { way, ways } from './ways'

type G = CanvasRenderingContext2D
const W = 1080
const H = 1350
/** Every photograph is 3 by 2 and is shown whole. */
const P = 720

export const numbers = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i))
/** Every picture of the game. */
export const everything = () => [
  ...numbers(9, (i) => `/web/h${i}`), ...numbers(9, (i) => `/web/s${i}`),
  ...[1, 2, 3, 4].flatMap((e) => numbers(12, (i) => `/pic/${e}-${i}`)), ...numbers(12, (i) => `/pic/k-${i}`), ...[0, 1, 2, 4, 5, 6, 7, 8, 9].map((i) => `/pic/b-${i}`),
  ...'antrag bot broetchen cat ceo familie fenster fruehstueck hand1 hand2 hand3 hr katze4 keynote lachs omabox pferd selfie shrimpjesus snake team torben udo'.split(' ').map((f) => '/img/' + f),
  ...numbers(16, (i) => `/faces/${i}`), ...numbers(16, (i) => `/crowd/a${i}`), ...numbers(16, (i) => `/crowd/b${i}`),
].map((f) => f + '.webp')

/** The arm is cut off at the elbow, so that it can really wave. */
/** You, from the very first second of the game. Still in the bathrobe. */
export const me = '<img alt="" src="/folk/wave.webp"><img class="en-arm" alt="" src="/folk/wave.webp">'
export const waver = '<img alt="" src="/folk/30.webp"><img class="en-arm" alt="" src="/folk/30.webp">'
const lash = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" width="400" height="160" fill="#150c0b">${[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => `<path transform="translate(${100 + i * 16} ${40 + i * i * 1.3}) rotate(${i * 11})" d="M-3.500 6Q${-3 + i * 0.6} -16 ${i * 1.7} ${-34 + (i % 2) * 7}Q${4 + i * 0.6} -14 3.500 6z"/>`).join('')}<path d="M14 74Q100 10 186 74Q100 22 14 74z"/></svg>`)}`
/** The bride. Her face is made of ours. */
export const bridal = `<div class="en-bride"><img alt="" src="/cut/kai-bride.webp"><i class="en-eye"></i><i class="en-eye"></i><img class="en-lash" alt="" src="${lash}"><img class="en-lash" alt="" src="${lash}"><i class="en-blush"></i><i class="en-blush"></i><img class="en-nose" alt="" src="/cut/nose.webp"><i class="en-lips" data-m="3"></i></div>`

/** The colours of an ending, the photograph on its poster and what one says about it afterwards. */
type Tone = { paper: string; ink: string; pic: number; line: string; under?: boolean }
const t = (paper: string, ink: string, pic: number, de: string, en: string, under = false): Tone => ({ paper, ink, pic, line: tr(de, en), under })
export const tones: Record<string, Tone> = {
  gut: t('#9ad2cb', '#17131a', 0, 'Ich habe den Stecker gezogen und selbst gemalt.', 'I pulled the plug and drew something myself.'),
  viel: t('#d6c4a8', '#17131a', 0, 'Ich habe das ganze Internet gesehen. Es ist beige.', 'I have seen the whole internet. It is beige.', true),
  kai: t('#ff86b3', '#3d0a22', 0, 'Ich bin jetzt mit einem Daumen verheiratet.', 'I am now married to a thumb.'),
  weg: t('#0a0e22', '#dfe5ff', 0, 'Ich habe immer Ja gesagt. Jetzt fragt keiner mehr.', 'I always said yes. Now nobody asks.', true),
  horst: t('#f3b8a4', '#1f3324', 1, '8,3B\u00a0Menschen haben zusammen geschwiegen. 1 Daumen nicht.', '8.3 billion people were silent together. 1 thumb was not.'),
  boerse: t('#f79ac0', '#33101f', 2, 'Ich habe einen Daumen an die Börse gebracht. Dann hat Oma etwas gefragt.', 'I took a thumb public. Then Grandma asked a question.', true),
  strom: t('#0c1420', '#ffcf6b', 2, 'Ich habe 1 Karte zu viel gekauft. Jetzt kenne ich meine Nachbarn.', 'I bought 1 card too many. Now I know my neighbours.', true),
  sonne: t('#070709', '#ffa02e', 1, 'Ich habe die Sonne verbraucht. Für 1 Bild von der Sonne.', 'I used up the sun. For 1 picture of the sun.', true),
  kollaps: t('#dcc08d', '#4a3718', 2, 'Ich habe die letzte Farbe gefunden. Jemand wollte sie in Beige.', 'I found the last colour. Somebody wanted it in beige.'),
  toaster: t('#f4dba6', '#7a2a10', 1, 'Die größte KI der Welt macht jetzt Frühstück.', 'The biggest AI in the world makes breakfast now.'),
  gericht: t('#3a2317', '#f3dcb4', 1, 'Mein Daumen wurde verurteilt. Er malt jetzt Zebrastreifen.', 'My thumb was convicted. It paints zebra crossings now.', true),
  streik: t('#c81f14', '#fff3e0', 1, 'Meine Finger streiken. Ich kann sie verstehen.', 'My fingers are on strike. I see their point.'),
  rekursion: t('#ece7dd', '#b81a09', 1, 'Ich habe jemandem beim Spielen zugesehen. Er mir auch.', 'I watched somebody play a game. They watched me, too.', true),
  oscar: t('#17120a', '#ecc661', 1, 'Mein Daumen hat einen Preis gewonnen. Es war kein anderer nominiert.', 'My thumb won an award. Nobody else was nominated.'),
  aus: t('#cfe3a8', '#22401c', 1, 'Ich war draußen. Es lädt sofort.', 'I went outside. It loads instantly.', true),
  damals: t('#2b1a10', '#ffc98a', 2, 'Es hat 1 Like bekommen. Es war der richtige.', 'It got 1 like. It was the right one.', true),
}
/** 1 h 12 min, or only the minutes. */
export function long(seconds: number) {
  const m = Math.max(1, Math.round(seconds / 60))
  return m < 60 ? `${m} ${tr('Min.', 'min')}` : `${fmt(Math.floor(m / 60))} ${tr('Std.', 'h')} ${m % 60} ${tr('Min.', 'min')}`
}

// ---------------------------------------------------------------- tools for drawing
const text = '"Schibsted Grotesk Variable", "Helvetica Neue", Arial, sans-serif'
const fat = '"Bagel Fat One", ' + text
const pic = async (src: string) => {
  const i = load(src)
  await i.decode().catch(() => {})
  return i
}
/** Breaks sentences into even lines. Every sentence starts on its own. */
const lines = (g: G, t: string, width: number) => t.split(/(?<=\.) /).flatMap((s) => sentence(g, s, width))
function sentence(g: G, t: string, width: number) {
  const wrap = (w: number) => t.split(' ').reduce<string[]>((l, word) => {
    const last = l.at(-1)
    if (last !== undefined && g.measureText(`${last} ${word}`).width <= w) l[l.length - 1] = `${last} ${word}`
    else l.push(word)
    return l
  }, [])
  const n = wrap(width).length
  let w = width
  while (w > 100 && wrap(w - 10).length === n && wrap(w - 10).every((x) => g.measureText(x).width <= w - 10)) w -= 10
  return wrap(w)
}
/** The largest size at which the sentence fits. */
function fit(g: G, t: string, font: (px: number) => string, width: number, height: number, max: number, lead = 1) {
  for (let px = max; ; px -= 4) {
    g.font = font(px)
    const l = lines(g, t, width)
    if (px < 30 || (l.length * px * lead <= height && l.every((x) => g.measureText(x).width <= width))) return { l, px }
  }
}
const cover = (g: G, i: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number) => {
  const [iw, ih] = [i instanceof HTMLImageElement ? i.naturalWidth : i.width, i instanceof HTMLImageElement ? i.naturalHeight : i.height]
  const s = Math.max(w / iw, h / ih)
  g.drawImage(i, (iw - w / s) / 2, (ih - h / s) / 2, w / s, h / s, x, y, w, h)
}
const shadow = (g: G, color = '#0000', blur = 0, y = 0) => Object.assign(g, { shadowColor: color, shadowBlur: blur, shadowOffsetY: y })
const turned = (g: G, x: number, y: number, a: number, f: () => void) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  f()
  g.restore()
}
/** Thin, slightly wrong ellipses. Also drawn on the poster. */
export function fingerprint(g: G, x: number, y: number, size: number) {
  g.save()
  g.translate(x, y)
  g.rotate(-0.35)
  g.strokeStyle = '#6b4a35'
  g.globalAlpha = 0.5
  g.lineWidth = size / 16
  for (let i = 1; i < 8; i++) {
    g.setLineDash([size * (0.3 + (i % 3) * 0.24), size * 0.06])
    g.beginPath()
    g.ellipse(0, size * 0.05 * i, (size * i) / 11, (size * i) / 7, 0, 0, 7)
    g.stroke()
  }
  g.restore()
}

// ---------------------------------------------------------------- the poster
export async function poster(id: string) {
  await Promise.all([document.fonts.load('400 40px "Bagel Fat One"'), document.fonts.load('800 40px "Schibsted Grotesk Variable"')]).catch(() => {})
  const { paper, ink, line, pic: n, under } = tones[id]
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = paper
  g.fillRect(0, 0, W, H)
  // The photograph is flush with the upper edge, or the name stands above it.
  const name = way(id).name
  g.textBaseline = 'alphabetic'
  g.font = `400px ${fat}`
  const size = Math.min(under ? 250 : 236, (400 * 990) / g.measureText(name).width)
  const top = under ? 0 : Math.round(94 + size * 0.98)
  g.save()
  g.beginPath()
  g.rect(0, top, W, P)
  g.clip()
  g.translate(0, top)
  if (own[id]) await own[id](g)
  else cover(g, await pic(`/scene/end-${id}-${n}.webp`), 0, 0, W, P)
  g.restore()
  shadow(g)
  Object.assign(g, { fillStyle: ink, textAlign: 'left', globalAlpha: 1 })
  g.font = `${size}px ${fat}`
  const base = under ? P + 26 + size * 0.8 : 78 + size * 0.84
  g.fillText(name, 540 - g.measureText(name).width / 2, base)
  // Which one of how many, and who made it.
  g.font = `800 30px ${text}`
  const which = tr(`Ende ${ways.findIndex((w) => w.id === id) + 1} von ${ways.length}`, `Ending ${ways.findIndex((w) => w.id === id) + 1} of ${ways.length}`)
  if (!under) {
    g.fillText('One More Slop', 45, 62)
    g.textAlign = 'right'
    g.fillText(which, 1035, 62)
    g.textAlign = 'left'
  }
  const from = under ? base + size * 0.2 : top + P
  const room = 1206 - from
  const { l, px } = fit(g, line, (p) => `700 ${p}px ${text}`, 990, room - 40, 46, 1.14)
  const h = l.length * px * 1.14
  l.forEach((x, i) => g.fillText(x, 45, from + (room - h) / 2 + px * 0.86 + i * px * 1.14))
  g.fillRect(45, 1206, 990, 3)
  // Numbers that are true.
  const facts = [[fmt(run.made), tr('Bilder', 'pictures')], [fmt(run.total), 'Likes'], [long(run.seconds), tr('Spielzeit', 'played')]]
  let x = 45
  for (const [a, b] of facts) {
    g.font = `800 32px ${text}`
    g.fillText(a, x, 1258)
    const w = g.measureText(a).width
    g.font = `500 24px ${text}`
    g.fillText(b, x, 1290)
    x += Math.max(w, g.measureText(b).width) + 44
  }
  g.font = `800 24px ${text}`
  g.fillText([modelName(), ...(under ? [which] : [])].join('  /  '), 45, 1326)
  await sign(g, ink, 40)
  return new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), 'image/png'))
}
/** Our name, on every picture people take home. */
async function sign(g: G, ink: string, size: number) {
  g.font = `${size}px ${fat}`
  const w = g.measureText(site).width
  g.fillStyle = ink
  g.fillText(site, 1035 - w, 1318)
  g.drawImage(await pic('/brand/hand.webp'), 1035 - 92, 1212, 74, 74)
}

// ---------------------------------------------------------------- the four oldest have pictures that are made, not taken
const own: Record<string, (g: G) => Promise<void>> = {
  async viel(g) {
    await mosaic(g, W, P, 12)
    const { print } = art()
    if (print) fingerprint(g, print[0] * W, Math.max(0.62, print[1]) * P, 90)
  },
  async kai(g) {
    const sky = g.createLinearGradient(0, 0, 0, P)
    sky.addColorStop(0, '#ff5f9e')
    sky.addColorStop(1, '#ffc0d4')
    g.fillStyle = sky
    g.fillRect(0, 0, W, P)
    g.fillStyle = '#ffffff38'
    for (let i = 0; i < 36; i++) {
      const a = (i / 18) * Math.PI
      g.beginPath()
      g.moveTo(540, 330)
      g.lineTo(540 + 1500 * Math.cos(a), 330 + 1500 * Math.sin(a))
      g.lineTo(540 + 1500 * Math.cos(a + 0.087), 330 + 1500 * Math.sin(a + 0.087))
      g.fill()
    }
    shadow(g, '#8b1c4a88', 40, 20)
    await bride(g, 540 - 345, 24, 1100)
  },
  /** Where good drawings go. */
  async gut(g) {
    const door = g.createLinearGradient(0, 0, W, 300)
    door.addColorStop(0, '#d9efe9')
    door.addColorStop(1, '#b4d8d2')
    g.fillStyle = door
    g.fillRect(0, 0, W, P)
    const chrome = g.createLinearGradient(1002, 0, 1046, 0)
    ;['#6d7f7e', '#f4fbfa', '#b9c8c7', '#fdffff', '#5c6d6c'].forEach((c, i) => chrome.addColorStop(i / 4, c))
    shadow(g, '#1d4a4680', 24, 14)
    g.fillStyle = chrome
    g.beginPath()
    g.roundRect(1002, 120, 44, 480, 22)
    g.fill()
    const drawing = art().drawing ?? ever.drawings.at(-1)
    const [size, held] = [600, await pic('/brand/hand.webp')]
    turned(g, 500, 374, -0.03, () => {
      shadow(g, '#1d4a4699', 36, 18)
      g.fillStyle = '#fffefa'
      g.fillRect(-size / 2, -size / 2, size, size)
      shadow(g)
    })
    if (drawing) {
      const i = await pic(drawing)
      turned(g, 500, 374, -0.03, () => cover(g, i, 12 - size / 2, 12 - size / 2, size - 24, size - 24))
    }
    shadow(g, '#1d4a4680', 16, 9)
    g.drawImage(held, 440, 14, 122, 122)
    turned(g, 862, 610, 0.07, () => {
      g.fillStyle = '#fff07a'
      g.fillRect(-130, -78, 260, 146)
      shadow(g)
      g.fillStyle = '#2b2b33'
      g.textAlign = 'center'
      g.font = `44px ${fat}`
      g.fillText(tr('Mama', 'Mom'), 0, -18)
      g.fillText(tr('gefällt das.', 'likes this.'), 0, 34, 236)
    })
  },
  /** A film nobody else is in. */
  async weg(g) {
    const sky = g.createRadialGradient(540, 200, 40, 540, 340, 900)
    sky.addColorStop(0, '#26315f')
    sky.addColorStop(0.5, '#0c1026')
    sky.addColorStop(1, '#04050b')
    g.fillStyle = sky
    g.fillRect(0, 0, W, P)
    const beam = g.createLinearGradient(0, 260, 0, 700)
    beam.addColorStop(0, '#a9bcff70')
    beam.addColorStop(1, '#a9bcff00')
    g.fillStyle = beam
    g.beginPath()
    g.moveTo(420, 260)
    g.lineTo(660, 260)
    g.lineTo(880, 720)
    g.lineTo(200, 720)
    g.fill()
    // The game goes on.
    shadow(g, '#9db2ff', 120)
    g.fillStyle = '#10111f'
    g.beginPath()
    g.roundRect(370, 40, 340, 224, 10)
    g.fill()
    g.fill()
    shadow(g)
    g.save()
    g.clip()
    for (let i = 0; i < 24; i++) cover(g, await pic(`/web/s${(i * 5) % 9}.webp`), 374 + (i % 6) * 56, 64 + Math.floor(i / 6) * 50, 53, 46)
    g.fillStyle = '#dfe1e8'
    g.fillRect(370, 40, 340, 20)
    g.restore()
    g.fillStyle = '#f0341a'
    g.beginPath()
    g.roundRect(465, 190, 150, 46, 23)
    g.fill()
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `24px ${fat}`
    g.fillText(tr('Ja, immer', 'Yes, always'), 540, 221)
    g.textAlign = 'left'
    g.drawImage(await pic('/folk/wave.webp'), 540 - 52, 700 - 230, 100, 230)
  },
}
/** Real pictures at the top. Row by row they become their own average. */
async function mosaic(g: G, w: number, h: number, cols: number) {
  g.fillStyle = '#d6c4a8'
  g.fillRect(0, 0, w, h)
  const s = Math.ceil(w / cols)
  const rows = Math.ceil(h / s)
  const list = everything().filter((f) => !/faces|crowd/.test(f)).sort(() => Math.random() - 0.5)
  const tiny = document.createElement('canvas')
  const t = tiny.getContext('2d')!
  for (let r = 0; r < rows; r++) {
    const f = Math.min(1, Math.max(0, r - 0.6) / (rows - 2)) ** 0.8
    const n = Math.max(1, Math.round(s * (1 - f) ** 2.6))
    for (let c = 0; c < cols; c++) {
      const i = await pic(list[(r * cols + c) % list.length])
      if (!i.naturalWidth) continue
      if (r < 1) cover(g, i, c * s, r * s, s, s)
      else {
        tiny.width = tiny.height = n
        t.imageSmoothingQuality = 'high'
        cover(t, i, 0, 0, n, n)
        g.imageSmoothingEnabled = false
        g.drawImage(tiny, c * s, r * s, s, s)
        g.imageSmoothingEnabled = true
      }
      g.globalAlpha = f ** 1.3
      g.fillStyle = '#d6c4a8'
      g.fillRect(c * s, r * s, s, s)
      g.globalAlpha = 1
    }
  }
}
/** The same face as in ends.css. */
async function bride(g: G, x: number, y: number, h: number) {
  const w = (h * 564) / 900
  const [body, skin, eye, nose, mouth, lashes] = await Promise.all([...['kai-bride', 'kai', 'eye', 'nose', 'mouth'].map((f) => `/cut/${f}.webp`), lash].map(pic))
  g.drawImage(body, x, y, w, h)
  shadow(g)
  for (const cx of [0.34, 0.65]) {
    const [bx, by, br] = [x + cx * w, y + 0.315 * h, w * 0.1]
    const red = g.createRadialGradient(bx, by, 0, bx, by, br)
    red.addColorStop(0, '#ff2f5eb0')
    red.addColorStop(1, '#ff2f5e00')
    g.fillStyle = red
    g.fillRect(bx - br, by - br, br * 2, br * 2)
  }
  for (const [ex, ey, ew, a] of [[0.255, 0.115, 0.24, -0.16], [0.5, 0.125, 0.205, 0.16]]) {
    const d = w * ew
    const [cx, cy] = [x + ex * w + d / 2, y + ey * h + d / 2]
    shadow(g, '#4a1210a6', 16, 7)
    g.fillStyle = '#a9574a'
    g.beginPath()
    g.arc(cx, cy, d / 2 + 4, 0, 7)
    g.fill()
    shadow(g)
    g.drawImage(eye, cx - d / 2, cy - d / 2, d, d)
    g.save()
    g.beginPath()
    g.arc(cx, cy, d / 2 + 1, 0, 7)
    g.clip()
    g.beginPath()
    g.ellipse(cx, cy - d * 0.42, d * 0.66, d * 0.34, 0, 0, 7)
    g.lineWidth = d * 0.05
    g.strokeStyle = '#6b2a22'
    g.stroke()
    g.clip()
    g.drawImage(skin, 300, 150, 200, 200, cx - d, cy - d * 1.2, d * 2, d * 2)
    g.restore()
    turned(g, cx, cy - d * 0.36, a, () => g.drawImage(lashes, -d * 0.6, -d * 0.36, d * 1.2, d * 0.48))
  }
  shadow(g, '#4a12108c', 10, 7)
  g.drawImage(nose, x + 0.395 * w, y + 0.205 * h, w * 0.19, (w * 0.19 * 240) / 208)
  g.drawImage(mouth, 320, 353, 320, 262, x + 0.3 * w, y + 0.305 * h, w * 0.39, w * 0.32)
  shadow(g)
}
