// One like. Back at the kitchen table from before the game, in black and white. The player draws once more, Kai only watches.
// The like that comes is the first one from somebody else. Colour returns to this one picture and to nothing else.
import './damals.css'
import { close, heart, music, sfx, thud } from '../audio'
import { creature } from '../creature'
import { ever, html, icon, phone, wait } from '../kit'
import { tr } from '../lang'
import { pad, paper } from '../pad'
import { anim, calm, click, frames, keep, stage } from '../stage'
import { photo, square, type Point, type Shot } from './photo'

const kitchen: Shot = { src: '/scene/end-damals-1.webp', ground: [0.05, 0.6], depth: [[0.17, 0.5, 0.11, 0.25, 0.75], [0.3, 0.78, 0.32, 0.18, 0.6], [0.72, 0.7, 0.16, 0.26, 0.85]] }
const fridge: Shot = { src: '/scene/end-damals-2-leer.webp', ground: [0.3, 0.3], depth: [[0.09, 0.5, 0.12, 0.5, 0.7]] }
/** The sheet on the fridge, below the magnet. */
const sheet: Point[] = [[0.375, 0.24], [0.872, 0.21], [0.864, 0.795], [0.362, 0.76]]
/** What was in the box of crayons. */
const crayons = ['#d6452c', '#2d6fb4', '#e39a1a', '#3c8c4b', '#8a4f9e', '#c4397a', '#7a4a26']
const side = 720

export async function play(root: HTMLElement) {
  const s = stage(root, 'da')
  const view = s.view
  let p = await photo(view, [kitchen], { light: 0, color: 0, film: 0.75, x: phone() ? 0.42 : 0.5, y: 0.5, zoom: 1.25, focus: 0.6 })
  if (!root.isConnected) return
  let t = 0
  void frames((dt) => {
    if (!root.isConnected) return true
    t += dt
    if (!calm) p.now.dx = Math.sin(t * 0.25) * 0.012
  })

  // ---------------------------------------------------------------- back then
  void music('/music/damals.mp3', 0.16)
  const card = html(`<div class="da-card"><h2>${tr('Damals', 'Back then')}</h2></div>`)
  root.append(card)
  await anim(card, [{ opacity: 0 }, { opacity: 1 }], 900)
  await wait(1900)
  void p.to({ light: 0.95 }, 1600)
  void p.to({ zoom: 1.06 }, 9000, 'out')
  await anim(card, [{ opacity: 1 }, { opacity: 0 }], 900)
  card.remove()
  await wait(1900)
  const old = ever.drawings.filter(Boolean).slice(0, 3)
  if (old.length) {
    const wall = html(`<div class="da-old">${old.map((d, i) => `<figure style="--r:${[-3, 1.5, -1][i]}deg"><img alt="${tr('Von dir gezeichnet', 'Drawn by you')}" src="${d}"><figcaption><i>${icon.heart}</i>1</figcaption></figure>`).join('')}</div>`)
    view.append(wall)
    for (const f of wall.children) {
      thud()
      await anim(f, [{ opacity: 0, transform: 'translateY(30px) rotate(6deg)' }, { opacity: 1, transform: 'rotate(var(--r))' }], 420)
      await wait(260)
    }
    const n = old.length
    await s.say('', n > 1 ? tr(`${n} Bilder. ${n} Likes. Alle von dir.`, `${n} pictures. ${n} likes. All from you.`) : tr('1 Bild. 1 Like. Von dir.', '1 picture. 1 like. From you.'), '', 1300)
    await anim(wall, [{ opacity: 1 }, { opacity: 0 }], 700)
    wall.remove()
  } else await s.say('', tr('Hier hat mal jemand gemalt.', 'Somebody used to draw here.'), '', 900)

  // Somebody takes the empty chair.
  sfx('creak', 0.35)
  const seat = html('<div class="da-seat"></div>')
  view.append(seat)
  const kai = creature(seat)
  void p.to({ zoom: 1.32, x: phone() ? 0.42 : 0.44, y: 0.56, light: 0.5, blur: 0.5, focus: 0.1 }, 2600)
  await anim(seat, [{ transform: 'translate(40%, 30%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 1500, 'cubic-bezier(.2, .8, .3, 1)')
  await wait(1100)

  // ---------------------------------------------------------------- once more
  const table = pad()
  const cv = table.el.querySelector('canvas')!
  const desk = html('<div class="da-desk"></div>')
  desk.append(table.el)
  view.append(desk)
  const colours = dye(cv)
  table.onDraw = () => (colours.next(), s.cue())
  // He follows the point of the pencil and nothing else.
  const watch = (e: PointerEvent) => kai.look(e.clientX, e.clientY)
  cv.addEventListener('pointermove', watch)
  const drop = typed(cv)
  close()
  await anim(desk, [{ transform: 'translateY(60%) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 800, 'cubic-bezier(.2, .9, .3, 1)')
  s.cue(tr('Mal noch ein Bild. Ganz egal, was.', 'Draw one more picture. Anything you like.'))
  await frames(() => table.strokes() > 0 || !root.isConnected)
  if (!root.isConnected) return drop(), table.close()
  await wait(3200)
  void s.say('', tr('Kai schaut zu. Er schlägt nichts vor.', 'Kai is watching. He has no suggestions.'), '', 0)
  await wait(3600)
  const ready = html<HTMLButtonElement>(`<button class="bu-main">${tr('Fertig', 'Done')}</button>`)
  s.keys.append(ready)
  // An empty sheet is not a picture. Whoever has rubbed everything out goes on.
  do await click(ready)
  while (root.isConnected && table.blank() && (s.cue(tr('Da ist noch nichts drauf.', 'There is nothing on it yet.')), true))
  if (!root.isConnected) return drop(), table.close()
  s.cue()
  s.quiet()
  ready.remove()
  cv.removeEventListener('pointermove', watch)
  drop()
  const plain = table.picture()
  const bright = colours.done()
  table.close()
  keep({ drawing: small(bright) })

  // ---------------------------------------------------------------- 0 likes
  const post = html(`<div class="da-post"><div class="da-frame"><img alt="${tr('Dein Bild', 'Your picture')}" src="${plain}"></div><button class="da-like" aria-label="${tr('Liken', 'Like')}"><i>${icon.heart}</i><b>0</b></button></div>`)
  const [frame, like] = [post.querySelector<HTMLElement>('.da-frame')!, post.querySelector<HTMLButtonElement>('.da-like')!]
  view.append(post)
  void anim(desk, [{ opacity: 1 }, { opacity: 0 }], 300).then(() => desk.remove())
  await anim(post, [{ opacity: 0 }, { opacity: 1 }], 300)
  void music('')
  let own = 0
  like.onclick = () => {
    if (own++) return
    void anim(like, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 260)
    void s.say('', tr('Diesmal nicht du.', 'Not you. Not this time.'), '', 0)
  }
  const spot = like.getBoundingClientRect()
  await wait(1500)
  kai.look(spot.left + 20, spot.top + 20)
  sfx('uhr', 0.5)
  await wait(3600)
  if (own) await wait(1500)
  like.onclick = null
  like.disabled = true
  s.quiet()

  // He is a thumb. He only has to stand up.
  kai.look(innerWidth / 2, innerHeight * 0.4)
  sfx('creak', 0.4)
  // On a phone he sits behind the picture, so the picture makes room.
  if (phone()) void anim(post, [{ transform: 'none' }, { transform: 'scale(.68)' }], 1700, 'cubic-bezier(.5, 0, .2, 1)')
  await anim(seat, [{ transform: 'none' }, { transform: 'translateY(var(--rise))' }], 1700, 'cubic-bezier(.5, 0, .2, 1)')
  await wait(700)
  like.classList.add('da-liked')
  like.querySelector('b')!.textContent = '1'
  heart()
  void anim(like, [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 380)
  await wait(1900)
  await s.say('', tr('1 Like. Nicht von dir.', '1 like. Not from you.'), '', 500)
  bright.className = 'da-bright'
  frame.append(bright)
  await anim(bright, calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(150% at 50% 100%)' }], 3400, 'ease-in-out')
  await wait(2800)

  // ---------------------------------------------------------------- the fridge
  await s.dark(1300)
  seat.remove()
  post.remove()
  p.stop()
  p = await photo(view, [fridge], { light: 0.95, color: 0, film: 0.55, x: phone() ? 0.6 : 0.52, y: 0.46, zoom: phone() ? 1.16 : 1.02 })
  if (!root.isConnected) return
  const hung = html('<div class="da-hung"><img alt="" src="/scene/end-damals-blatt.webp"><i></i></div>')
  const [w, h] = [1000, 2000 / 3]
  const m = square(sheet.map(([x, y]) => [x * w, y * h]))
  // The sheet is wider than the paper on the table, so the picture sits in the middle of it.
  const [bw, bh] = [840, side]
  const on = document.createElement('canvas')
  on.width = bw
  on.height = bh
  on.getContext('2d')!.drawImage(colours.lines(), (bw - side) / 2, 0)
  const inner = hung.querySelector('i')!
  inner.append(on)
  inner.style.cssText = `width:${bw}px;height:${bh}px;transform:matrix3d(${[m[0] / bw, m[3] / bw, 0, m[6] / bw, m[1] / bh, m[4] / bh, 0, m[7] / bh, 0, 0, 1, 0, m[2], m[5], 0, 1].join()})`
  view.append(hung)
  p.pin(hung, 0, 0, 1)
  void s.light(1800)
  // On a phone the camera steps back instead, until the whole sheet is in the picture.
  void p.to({ zoom: phone() ? 1 : 1.16, x: 0.617, y: 0.45 }, phone() ? 7000 : 11_000, 'out')
  await wait(5200)
  await s.say('kai', tr('Machst du noch eins?', 'Will you make one more?'), 'b-da-eins', 3200)
  await anim(view, [{ opacity: 1 }, { opacity: 0 }], 2600)
  await wait(500)
  p.stop()
}

/** Without a mouse the arrow keys hold the pencil. With shift it moves above the paper. */
function typed(on: HTMLElement) {
  const held = new Set<string>()
  const at = { x: 0.5, y: 0.45 }
  let down = false
  let rest = 0
  const send = (what: string) => {
    const r = on.getBoundingClientRect()
    on.dispatchEvent(new PointerEvent(what, { pointerType: 'mouse', bubbles: true, cancelable: true, clientX: r.left + at.x * r.width, clientY: r.top + at.y * r.height }))
  }
  const lift = () => void (down && ((down = false), send('pointerup')))
  const key = (e: KeyboardEvent) => {
    if (!e.key.startsWith('Arrow')) return
    if (e.type === 'keyup') return void held.delete(e.key)
    e.preventDefault()
    held.add(e.key)
    if (e.shiftKey) lift()
    else if (!down) (down = true, send('pointerdown'))
    const go = (a: string, b: string) => (Number(held.has(b)) - Number(held.has(a))) * 0.025
    at.x = Math.max(0.03, Math.min(0.97, at.x + go('ArrowLeft', 'ArrowRight')))
    at.y = Math.max(0.03, Math.min(0.97, at.y + go('ArrowUp', 'ArrowDown')))
    send('pointermove')
    clearTimeout(rest)
    rest = window.setTimeout(lift, 700)
  }
  addEventListener('keydown', key)
  addEventListener('keyup', key)
  return () => {
    clearTimeout(rest)
    removeEventListener('keydown', key)
    removeEventListener('keyup', key)
  }
}

/** Gives every line its own crayon. While drawing nobody sees any of it. */
function dye(from: HTMLCanvasElement) {
  const sheet = (size = side) => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    return [c, c.getContext('2d')!] as const
  }
  const read = () => from.getContext('2d')!.getImageData(0, 0, side, side).data
  const [all, a] = sheet()
  let last = new Uint8ClampedArray(side * side * 4)
  let n = -1
  /** Whatever has come since the last time gets the next colour. */
  const take = () => {
    if (n < 0) return
    const now = read()
    const [line, l] = sheet()
    const d = l.createImageData(side, side)
    const hex = parseInt(crayons[n % crayons.length].slice(1), 16)
    let some = false
    for (let i = 3; i < now.length; i += 4) {
      if (now[i] < 50 || last[i] > 40) continue
      some = true
      d.data.set([hex >> 16, (hex >> 8) & 255, hex & 255, 255], i - 3)
    }
    last = now
    if (!some) return void n--
    l.putImageData(d, 0, 0)
    // Water first: the colour runs a little beyond the line. Going small and large again in steps is a blur that every browser knows.
    let soft = line
    for (const size of [360, 180, 90, 45, 90, 180, 360]) {
      const [c, g] = sheet(size)
      g.drawImage(soft, 0, 0, size, size)
      soft = c
    }
    a.globalAlpha = 0.8
    a.drawImage(soft, 0, 0, side, side)
    // Then wax, which is wider than lead.
    a.globalAlpha = 0.55
    for (let i = 0; i < 8; i++) a.drawImage(line, Math.cos((i * Math.PI) / 4) * 2.6, Math.sin((i * Math.PI) / 4) * 2.6)
    a.globalAlpha = 1
  }
  return {
    next() {
      take()
      n++
    },
    /** The finished picture on its paper. */
    done() {
      take()
      const [c, g] = sheet()
      g.fillStyle = paper
      g.fillRect(0, 0, side, side)
      g.fillStyle = '#ffe9a838'
      g.fillRect(0, 0, side, side)
      g.drawImage(all, 0, 0)
      return c
    },
    /** Only the lines, for another sheet of paper. */
    lines: () => all,
  }
}
/** Small enough to be kept for ever. */
function small(c: HTMLCanvasElement) {
  const o = document.createElement('canvas')
  o.width = o.height = 300
  const g = o.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  g.drawImage(c, 0, 0, 300, 300)
  const s = o.toDataURL('image/webp', 0.7)
  return s.startsWith('data:image/webp') ? s : o.toDataURL('image/jpeg', 0.7)
}
