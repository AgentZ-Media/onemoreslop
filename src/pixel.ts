// 1 million pixels. Kai looks very closely at one picture, and somebody is in there. Happens once.
import './pixel.css'
import { boom, drum, pop, shush, speak, toss } from './audio'
import { $, game, gift, html, load, speed, wait } from './kit'
import { lang, tr } from './lang'

const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)
const ready = async (src: string) => {
  const i = load(src)
  await i.decode().catch(() => {})
  return i
}
export async function pixel(src: string) {
  const [img, torben] = await Promise.all([ready(src), ready('/img/torben.webp')])
  if (!img.naturalWidth || !torben.naturalWidth) return
  game.paused = game.busy = true
  document.body.classList.add('watching')
  const e = html(`<div class="zo"><canvas></canvas><b class="zo-by"></b><p class="zo-line"></p></div>`)
  document.body.append(e)
  const canvas = $<HTMLCanvasElement>('canvas', e)
  const g = canvas.getContext('2d')!
  const N = img.naturalWidth
  const M = img.naturalHeight
  // The pixel he lives in.
  const [tx, ty] = [Math.floor(N * 0.53), Math.floor(M * 0.44)]
  let at = 0
  const draw = () => {
    const d = Math.min(2, devicePixelRatio)
    const [W, H] = [innerWidth * d, innerHeight * d]
    if (canvas.width !== Math.round(W) || canvas.height !== Math.round(H)) Object.assign(canvas, { width: Math.round(W), height: Math.round(H) })
    const from = Math.max(W / N, H / M)
    const to = Math.min(W, H) * 0.56
    const k = from * (to / from) ** at
    // The camera reaches the place long before it reaches the pixel.
    const c = 1 - (from / k) * (1 - at)
    const [cx, cy] = [N / 2 + (tx + 0.5 - N / 2) * c, M / 2 + (ty + 0.5 - M / 2) * c]
    const [x0, y0] = [Math.max(0, Math.floor(cx - W / 2 / k)), Math.max(0, Math.floor(cy - H / 2 / k))]
    const [x1, y1] = [Math.min(N, Math.ceil(cx + W / 2 / k)), Math.min(M, Math.ceil(cy + H / 2 / k))]
    const [px, py] = [(x: number) => (x - cx) * k + W / 2, (y: number) => (y - cy) * k + H / 2]
    g.fillStyle = '#17131a'
    g.fillRect(0, 0, W, H)
    g.imageSmoothingEnabled = k < 3
    g.drawImage(img, x0, y0, x1 - x0, y1 - y0, px(x0), py(y0), (x1 - x0) * k, (y1 - y0) * k)
    g.imageSmoothingEnabled = true
    if (k > 4) g.drawImage(torben, px(tx), py(ty), k, k)
    $('.zo-by', e).textContent = `${Math.round(k / from).toLocaleString(lang)}×`
  }
  draw()
  addEventListener('resize', draw)
  let over = false
  const skip = new Promise<void>((ok) => void wait(900).then(() => (e.onclick = () => ((over = true), ok()))))
  const say = async (text: string, file: string) => {
    const p = $('.zo-line', e)
    p.textContent = text
    p.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220 / speed, easing: 'steps(5)' })
    await Promise.all([speak(file, false, true), wait(1500 + text.length * 30)])
  }
  const zoom = async (to: number, ms: number) => {
    const [a, t0] = [at, performance.now()]
    while (!over) {
      const p = Math.min(1, ((performance.now() - t0) * speed) / ms)
      at = a + (to - a) * ease(p)
      draw()
      if (p === 1) return
      await new Promise(requestAnimationFrame)
    }
  }
  const scene = async () => {
    boom()
    await wait(300)
    await say(tr('1 Million Pixel. Man erkennt jetzt leider alles.', '1 million pixels. You can see everything now. Sorry.'), 'zo-alles')
    const steps = 7
    for (let i = 1; i <= steps && !over; i++) {
      drum(i)
      await zoom(i / steps, 300)
      await wait(i < steps ? 330 : 500)
    }
    if (over) return
    const bubble = html(`<span class="zo-slop">${tr('AI Slop.', 'AI slop.')}</span>`)
    e.append(bubble)
    pop()
    await wait(1100)
    if (over) return
    await say(tr('In Pixel 648.211 sitzt Torben. Er sitzt da schon länger.', 'In pixel 648,211 there is Torben. He has been in there for a while.'), 'zo-torben')
    await wait(500)
  }
  await Promise.race([scene(), skip])
  if (over) shush()
  over = true
  removeEventListener('resize', draw)
  toss()
  e.classList.add('zo-off')
  document.body.classList.remove('watching')
  game.paused = false
  game.earn(gift(20), new DOMRect(innerWidth / 2 - 60, innerHeight / 2, 120, 40))
  await wait(320)
  e.remove()
  void wait(1200).then(() => (game.busy = false))
}
