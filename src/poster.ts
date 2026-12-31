// The last picture of every ending and the page around it. The picture is drawn on this device and nowhere else.
import type { EndId, State, Sum } from './act2'
import { burp, close, done, open, tap, thud } from './audio'
import { github, site } from './brand'
import { $, any, bump, ended, fmt, forget, game, html, load, rnd, save, wait } from './kit'
import { tr } from './lang'
import { humans } from './wall'

/** What an ending leaves behind for its picture. */
export type Art = { canvas?: HTMLCanvasElement; print?: [number, number]; caught?: boolean }
type G = CanvasRenderingContext2D
const W = 1080
const H = 1350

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

const titles: Record<EndId, string[]> = {
  viel: tr(['Ich habe das Internet kaputt gemacht. Es war beige.', 'Ich habe alles auf einmal gemacht. Es passt zum Sofa.', 'Ich habe das ganze Internet gesehen. Es ist beige.'], ['I broke the internet. It was beige.', 'I made everything at once. It goes with the sofa.', 'I have seen the whole internet. It is beige.']),
  kai: tr(['Ich habe das Internet kaputt gemacht und den Daumen geheiratet.', 'Ich habe Ja gesagt. Zu allem.', 'Ich bin jetzt mit einem Daumen verheiratet.'], ['I broke the internet and married the thumb.', 'I said yes. To everything.', 'I am now married to a thumb.']),
  gut: tr(['Ich habe das Internet kaputt gemacht. Das hier ist von mir.', 'Ich habe den Stecker gezogen und selbst gemalt.', 'Ich habe das Internet ausgemacht und einen Stift genommen.'], ['I broke the internet. This one is by me.', 'I pulled the plug and drew this.', 'I switched off the internet and picked up a pencil.']),
  weg: tr(['Ich habe das Internet kaputt gemacht. Es läuft ohne mich weiter.', 'Ich habe immer Ja gesagt. Jetzt fragt keiner mehr.', 'Ich wurde ersetzt. Von meinem eigenen Ja.'], ['I broke the internet. It runs fine without me.', 'I always said yes. Now nobody asks.', 'I was replaced by my own yes.']),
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
/** Our name, on every picture people take home. */
async function sign(g: G, x: number, y: number, color: string, rim: string, size = 46) {
  g.save()
  shadow(g)
  g.drawImage(await pic('/brand/hand.webp'), x, y - size * 2.05, size * 2.7, size * 2.7)
  g.textAlign = 'left'
  g.lineJoin = 'round'
  g.strokeStyle = rim
  g.fillStyle = color
  g.lineWidth = size * 0.22
  g.font = `${size}px ${fat}`
  g.strokeText(site, x + size * 2.75, y)
  g.fillText(site, x + size * 2.75, y)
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


// ---------------------------------------------------------------- the four pictures
const posters: Record<EndId, (g: G, title: string, s: Sum, art: Art) => Promise<void>> = {
  /** Everything at the top, beige at the bottom. */
  async viel(g, title, s, art) {
    await mosaic(g, W, 860, 12)
    if (art.print) fingerprint(g, 890, 1090, 100)
    g.fillStyle = '#17131a'
    const { l, px } = fit(g, title, (p) => `900 ${p}px ${text}`, 960, 470, 124, 0.92)
    Object.assign(g, { letterSpacing: `${-px * 0.05}px`, wordSpacing: `${px * 0.08}px` })
    const top = 1186 - (l.length - 1) * px * 0.92
    l.forEach((t, i) => g.fillText(t, 56, top + i * px * 0.92))
    const who = await pic('/folk/1.webp')
    Object.assign(g, { letterSpacing: '0px', wordSpacing: '0px' })
    shadow(g, '#17131a55', 10, 5)
    g.drawImage(who, 860, top - px * 0.72 - 150, 98, 156)
    shadow(g)
    g.fillRect(56, 1230, 968, 4)
    await sign(g, 40, 1310, '#17131a', '#d6c4a8', 44)
    g.textAlign = 'right'
    g.font = `800 30px ${text}`
    g.fillText(tr(`${fmt(s.pictures)} Bilder. Eine Farbe.`, `${fmt(s.pictures)} pictures. One colour.`), 1024, 1303)
  },
  /** The front page of a magazine nobody asked for. */
  async kai(g, title, s, art) {
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#ff5f9e')
    sky.addColorStop(1, '#ffb0c8')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#ffffff30'
    for (let i = 0; i < 36; i++) {
      const a = (i / 18) * Math.PI
      g.beginPath()
      g.moveTo(540, 560)
      g.lineTo(540 + 1500 * Math.cos(a), 560 + 1500 * Math.sin(a))
      g.lineTo(540 + 1500 * Math.cos(a + 0.087), 560 + 1500 * Math.sin(a + 0.087))
      g.fill()
    }
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `100px ${fat}`
    g.font = `${(100 * 1020) / g.measureText('SLOP').width}px ${fat}`
    g.fillText('SLOP', 540, 372)
    g.textAlign = 'left'
    g.fillStyle = '#17131a'
    g.font = `850 30px ${text}`
    g.fillText('ONE MORE', 44, 50)
    g.textAlign = 'right'
    g.fillText(tr('DAS HEFT ZUR HOCHZEIT', 'THE WEDDING ISSUE'), 1036, 50)
    shadow(g, '#8b1c4a88', 40, 20)
    await bride(g, 540 - 332, 146, 1060)
    shadow(g)
    // Cover lines, as loud as they always are.
    const say = (t: string[], x: number, y: number, side: CanvasTextAlign, big: string) => {
      g.textAlign = side
      g.fillStyle = big
      g.font = `46px ${fat}`
      const rows = lines(g, t[0], 250)
      rows.forEach((r, i) => g.fillText(r, x, y + i * 46))
      g.fillStyle = '#17131a'
      g.font = `700 27px ${text}`
      lines(g, t[1], 240).forEach((r, i) => g.fillText(r, x, y + rows.length * 46 - 6 + i * 31))
    }
    const min = Math.max(1, Math.round(s.seconds / 60))
    say(tr(['Der Ring', 'Er steckt am sechsten Finger'], ['The ring', 'It is on the sixth finger']), 44, 470, 'left', '#fff')
    say(tr(['Blitz-Ehe', `Nach nur ${min} Minuten`], ['Whirlwind', `After only ${min} minutes`]), 44, 690, 'left', '#fff')
    say(tr(['Vertrag', '419 Seiten. Wir haben sie auch nicht gelesen'], ['The deal', '419 pages. We did not read them either']), 1036, 470, 'right', '#fff')
    say(art.caught ? tr(['Strauß', 'Gefangen. Und zum Teil gegessen'], ['Bouquet', 'Caught. And partly eaten']) : tr(['Strauß', 'Oma hat ihn aufgewärmt'], ['Bouquet', 'Grandma reheated it']), 1036, 720, 'right', '#fff')
    // The headline sits on a ribbon across the feet.
    turned(g, 540, 1130, -0.035, () => {
      g.fillStyle = '#ffd400'
      shadow(g, '#8b1c4a66', 30, 12)
      g.fillRect(-620, -122, 1240, 262)
      shadow(g)
      g.fillStyle = '#17131a'
      g.textAlign = 'center'
      const { l, px } = fit(g, title, (p) => `${p}px ${fat}`, 1000, 216, 112, 0.98)
      l.forEach((t, i) => g.fillText(t, 0, 8 + px * 0.34 + (i - (l.length - 1) / 2) * px * 0.98))
    })
    turned(g, 925, 922, 0.2, () => {
      g.fillStyle = '#f0341a'
      g.beginPath()
      for (let i = 0; i < 40; i++) g.lineTo(Math.cos((i / 20) * Math.PI) * (i % 2 ? 76 : 94), Math.sin((i / 20) * Math.PI) * (i % 2 ? 76 : 94))
      g.fill()
      g.fillStyle = '#fff'
      g.textAlign = 'center'
      g.font = `64px ${fat}`
      g.fillText(tr('Ja!', 'I do!'), 0, 22, 134)
    })
    await sign(g, 30, 1318, '#17131a', '#fff', 44)
    // Every stripe is a like.
    g.fillStyle = '#fff'
    g.fillRect(820, 1258, 220, 76)
    g.fillStyle = '#17131a'
    for (let x = 832; x < 1028; ) {
      const w = 2 + rnd(3) * 2
      g.fillRect(x, 1266, w, 42)
      x += w + 2 + rnd(3) * 2
    }
    g.textAlign = 'center'
    g.font = `700 18px ${text}`
    g.fillText(`${fmt(s.likes)} Likes`, 930, 1328)
  },
  /** Where good drawings go. */
  async gut(g, title, _s, art) {
    const door = g.createLinearGradient(0, 0, W, 300)
    door.addColorStop(0, '#a9ddd6')
    door.addColorStop(0.45, '#9ad2cb')
    door.addColorStop(1, '#84c0ba')
    g.fillStyle = door
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#ffffff2b'
    g.beginPath()
    g.moveTo(90, 0)
    g.lineTo(330, 0)
    g.lineTo(60, H)
    g.lineTo(-180, H)
    g.fill()
    // The gap to the freezer and a handle that has been held a lot.
    g.fillStyle = '#4f8a85'
    g.fillRect(0, 1200, W, 9)
    g.fillStyle = '#d3f2ee'
    g.fillRect(0, 1209, W, 5)
    const chrome = g.createLinearGradient(1002, 0, 1046, 0)
    ;['#6d7f7e', '#f4fbfa', '#b9c8c7', '#fdffff', '#5c6d6c'].forEach((c, i) => chrome.addColorStop(i / 4, c))
    shadow(g, '#1d4a4680', 24, 14)
    g.fillStyle = chrome
    g.beginPath()
    g.roundRect(1002, 560, 44, 560, 22)
    g.fill()
    shadow(g)
    const { l, px } = fit(g, title, (p) => `${p}px ${fat}`, 940, 330, 116, 1.02)
    const colors = ['#e8322a', '#ffcf1a', '#2c66d8', '#ffffff', '#f07a1c', '#2f9e4b']
    let k = 0
    g.textAlign = 'center'
    l.forEach((row, i) => {
      let x = 540 - g.measureText(row).width / 2 - row.length * 1.5
      for (const c of row) {
        const w = g.measureText(c).width + 3
        if (c !== ' ') magnet(g, c, x + w / 2, 60 + px * 0.8 + i * px * 1.02, px, colors[(k * 5 + i) % 6], (((k * 37) % 13) - 6) / 60)
        k++
        x += w
      }
    })
    const y = 118 + l.length * px * 1.02
    const size = Math.min(1160 - y, 760)
    turned(g, 505, y + size / 2, -0.03, () => {
      shadow(g, '#1d4a4699', 36, 18)
      g.fillStyle = '#fffefa'
      g.fillRect(-size / 2, -size / 2, size, size)
      shadow(g)
      if (art.canvas) g.drawImage(art.canvas, -size / 2 + 14, -size / 2 + 14, size - 28, size - 28)
      g.strokeStyle = '#17131a1c'
      g.strokeRect(-size / 2, -size / 2, size, size)
    })
    const held = await pic('/brand/hand.webp')
    shadow(g, '#1d4a4680', 16, 9)
    g.drawImage(held, 440, y - 74, 138, 138)
    // The note next to it.
    turned(g, 850, y + size - 40, 0.07, () => {
      g.fillStyle = '#fff07a'
      g.fillRect(-140, -84, 280, 158)
      shadow(g)
      g.fillStyle = '#2b2b33'
      g.textAlign = 'center'
      g.font = `48px ${fat}`
      g.fillText(tr('Mama', 'Mom'), 0, -22)
      g.fillText(tr('gefällt das.', 'likes this.'), 0, 34, 256)
    })
    shadow(g)
    await sign(g, 34, 1306, '#17131a', '#9ad2cb', 50)
    g.textAlign = 'right'
    g.fillStyle = '#17131a'
    g.font = `800 32px ${text}`
    g.fillText(tr('Von einem Menschen.', 'Made by a person.'), 1036, 1300)
  },
  /** A film nobody else is in. */
  async weg(g, title, s) {
    const sky = g.createRadialGradient(540, 250, 40, 540, 400, 1000)
    sky.addColorStop(0, '#26315f')
    sky.addColorStop(0.5, '#0c1026')
    sky.addColorStop(1, '#04050b')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    // The light of the window falls on the floor.
    const beam = g.createLinearGradient(0, 330, 0, 940)
    beam.addColorStop(0, '#a9bcff70')
    beam.addColorStop(1, '#a9bcff00')
    g.fillStyle = beam
    g.beginPath()
    g.moveTo(450, 330)
    g.lineTo(630, 330)
    g.lineTo(860, 960)
    g.lineTo(220, 960)
    g.fill()
    // The game goes on.
    shadow(g, '#9db2ff', 120)
    g.fillStyle = '#10111f'
    g.beginPath()
    g.roundRect(400, 150, 280, 184, 10)
    g.fill()
    g.fill()
    shadow(g)
    g.save()
    g.clip()
    for (let i = 0; i < 24; i++) cover(g, await pic(`/web/s${(i * 5) % 9}.webp`), 404 + (i % 6) * 46, 170 + Math.floor(i / 6) * 42, 43, 38)
    g.fillStyle = '#dfe1e8'
    g.fillRect(400, 150, 280, 16)
    g.restore()
    g.fillStyle = '#f0341a'
    g.beginPath()
    g.roundRect(478, 270, 124, 38, 19)
    g.fill()
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `20px ${fat}`
    g.fillText(tr('Ja, immer', 'Yes, always'), 540, 295)
    // The long shadow and the one it belongs to.
    const dark = g.createLinearGradient(0, 846, 0, 1000)
    dark.addColorStop(0, '#000d')
    dark.addColorStop(1, '#0000')
    g.fillStyle = dark
    g.beginPath()
    g.moveTo(524, 846)
    g.lineTo(556, 846)
    g.lineTo(596, 1000)
    g.lineTo(484, 1000)
    g.fill()
    const you = await pic('/folk/wave.webp')
    g.drawImage(you, 540 - 44, 850 - 180, 78, 180)
    g.fillStyle = '#f4f3ff'
    const { l, px } = fit(g, title, (p) => `900 ${p}px ${text}`, 960, 220, 104, 0.95)
    Object.assign(g, { letterSpacing: `${-px * 0.045}px`, wordSpacing: `${px * 0.08}px` })
    l.forEach((t, i) => g.fillText(t, 540, 1112 - (l.length - 1 - i) * px * 0.95))
    // The small print of every film poster.
    Object.assign(g, { letterSpacing: '1px', wordSpacing: '0px' })
    g.fillStyle = '#8d93b8'
    g.save()
    g.translate(540, 0)
    g.scale(0.62, 1)
    g.font = `600 30px ${text}`
    const min = Math.max(1, Math.round(s.seconds / 60))
    tr([`KAI ZEIGT EINEN FILM VON NIEMANDEM   MIT DIR (${min} MINUTEN)   UND DEINEM MAUSZEIGER`, `${fmt(s.pictures)} BILDER   ${fmt(s.likes)} LIKES   PUBLIKUM: KEINS   DREHBUCH: JA, IMMER`], [`KAI PRESENTS A FILM BY NOBODY   STARRING YOU (${min} MINUTES)   AND YOUR CURSOR`, `${fmt(s.pictures)} PICTURES   ${fmt(s.likes)} LIKES   AUDIENCE: NONE   WRITTEN BY: YES, ALWAYS`]).forEach((t, i) => g.fillText(t, 0, 1174 + i * 36, 1540))
    g.restore()
    g.letterSpacing = '0px'
    await sign(g, 330, 1318, '#fff', '#04050b', 40)
  },
}
/** A letter from the pack every fridge had. */
function magnet(g: G, c: string, x: number, y: number, px: number, color: string, a: number) {
  turned(g, x, y, a, () => {
    shadow(g, '#1d4a4699', 10, 7)
    g.fillStyle = color
    g.fillText(c, 0, 0)
    shadow(g)
    g.save()
    g.lineWidth = px * 0.035
    g.strokeStyle = '#ffffff70'
    g.translate(-px * 0.012, -px * 0.018)
    g.strokeText(c, 0, 0)
    g.restore()
    g.fillText(c, px * 0.008, px * 0.012)
  })
}
/** Real pictures at the top. Row by row they become their own average. */
async function mosaic(g: G, w: number, h: number, cols: number) {
  g.fillStyle = '#d6c4a8'
  g.fillRect(0, 0, w, H)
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

// ---------------------------------------------------------------- the page around it
/** Two or three numbers that are true. */
function facts(id: EndId, s: Sum): string[] {
  const act = game.store.act2 as State | undefined
  const min = Math.max(1, Math.round(s.seconds / 60))
  const [m, p, l] = [tr(min === 1 ? 'eine Minute' : `${min} Minuten`, min === 1 ? 'one minute' : `${min} minutes`), fmt(s.pictures), fmt(s.likes)]
  const lost = act?.lost?.length ? humans.find((h) => h.id === act.lost[0])?.title : ''
  const kept = act?.kept?.length ?? 0
  const list = {
    viel: tr([`${p} Bilder. Am Ende war es eins.`, `${l} Likes. Keiner davon für Beige.`, `Dauer: ${m}. Das Original brauchte 35 Jahre.`], [`${p} pictures. In the end it was one.`, `${l} likes. None of them for beige.`, `It took you ${m}. The original took 35 years.`]),
    kai: tr([`Kennengelernt vor ${m === 'eine Minute' ? 'einer Minute' : m}.`, `${p} gemeinsame Bilder. Auf keinem bist du.`, `${l} Likes. Fünf Gäste.`], [`You met ${m} ago.`, `${p} pictures together. You are in none of them.`, `${l} likes. Five guests.`]),
    gut: tr([`${p} Bilder von der Maschine. Eins von dir.`, `${l} Likes. Einer war echt.`], [`${p} pictures by the machine. One by you.`, `${l} likes. One of them was real.`]),
    weg: tr([`Du warst ${m} lang unersetzlich.`, `${p} Bilder. Es werden gerade mehr.`, `${l} Likes. Einmal gewinkt.`], [`You were irreplaceable for ${m}.`, `${p} pictures. More are being made right now.`, `${l} likes. One wave.`]),
  }[id]
  if (lost) list.splice(1, 0, tr(`Verbessert und nicht mehr zu finden: „${lost}“.`, `Improved and never found again: “${lost}”.`))
  else if (kept && id === 'gut') list.push(tr(`Seiten von Menschen, die noch da sind: ${kept}.`, `Pages by people that are still there: ${kept}.`))
  return list.slice(0, 3)
}
/** What stands behind the words. */
const heroes: Record<EndId, string> = {
  viel: '<canvas class="en-many"></canvas><img class="en-tiny" alt="" src="/folk/1.webp">',
  kai: `<div class="en-crop">${bridal}</div>`,
  gut: '<i class="en-handle"></i><figure class="en-kept"><img class="en-hold" alt="" src="/brand/hand.webp"></figure>',
  weg: '<i class="en-lamp"></i><i class="en-glow"></i><div class="en-you en-me en-waves">' + me + '</div>',
}

export async function screen(root: HTMLElement, id: EndId, sum: Sum, art: Art) {
  await Promise.all([document.fonts.load('400 40px "Bagel Fat One"'), document.fonts.load('900 40px "Schibsted Grotesk Variable"')]).catch(() => {})
  const title = any(titles[id])
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  await posters[id](c.getContext('2d')!, title, sum, art)
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'))
  const url = blob ? URL.createObjectURL(blob) : c.toDataURL('image/png')
  const file = blob && new File([blob], 'one-more-slop.png', { type: 'image/png' })
  const canShare = !!file && !!navigator.canShare?.({ files: [file] })
  const rows = title.split(/(?<=\.) /)
  const words = id === 'gut' ? title.split(' ').map((w) => `<span>${[...w].map((x) => `<b>${x}</b>`).join('')}</span>`).join(' ') : rows.map((t) => `<i>${t}</i>`).join(' ')
  const e = html(`<section class="en-end">${heroes[id]}
    <h1${id === 'gut' ? ` aria-label="${title}"` : ''}>${words}</h1>
    <ul>${facts(id, sum).map((f) => `<li>${f}</li>`).join('')}</ul>
    <button class="en-card" aria-label="${tr('Bild groß ansehen', 'View picture')}"><img alt="${title}" src="${url}"></button>
    <nav><button class="en-red">${canShare ? tr('Bild teilen', 'Share picture') : tr('Bild speichern', 'Save picture')}</button><button class="en-next">${tr('Anderes Ende suchen', 'Find another ending')}</button>
    <p><b>${tr(`Ende ${ended().length} von 4`, `Ending ${ended().length} of 4`)}</b>${canShare ? `<a href="${url}" download="one-more-slop.png">${tr('Speichern', 'Save')}</a>` : ''}<button class="en-new-game">${tr('Von vorn', 'Start over')}</button><a href="${github}" target="_blank" rel="noopener">GitHub</a><a href="https://${site}">${site}</a></p></nav></section>`)
  if (id === 'gut' && art.canvas) $('.en-kept', e).prepend(art.canvas)
  if (id === 'viel') {
    const big = $('.en-many', e) as unknown as HTMLCanvasElement
    const cols = innerWidth < 860 ? 8 : 24
    big.width = Math.min(1920, innerWidth * Math.min(2, devicePixelRatio))
    big.height = big.width * (innerHeight / innerWidth)
    await mosaic(big.getContext('2d')!, big.width, big.height * (innerWidth < 860 ? 0.5 : 0.36), cols)
  }
  root.replaceChildren(e)
  root.classList.add('en-over')
  ;({ viel: thud, kai: burp, gut: open, weg: close })[id]()
  const grab = () => Object.assign(document.createElement('a'), { href: url, download: 'one-more-slop.png' }).click()
  $('.en-red', e).onclick = () => {
    done(4)
    if (canShare) void navigator.share({ files: [file!], text: `${title} ${site}` }).catch(() => {})
    else grab()
  }
  $('.en-card', e).onclick = () => (tap(), $('.en-card', e).classList.toggle('en-big'))
  $('.en-new-game', e).onclick = forget
  // Back to the point where Kai has just put himself together. Everything from the first act is kept.
  $('.en-next', e).onclick = () => {
    delete game.store.act2
    game.act = 2
    game.last = 0
    save(sum.seconds)
    game.last = 1
    location.href = location.pathname
  }
  await wait(900)
  bump($('.en-red', e), 'en-hit')
}
