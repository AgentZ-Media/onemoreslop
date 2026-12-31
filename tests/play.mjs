// Plays the game like an average person: presses about three times a second, buys what it can afford, answers every popup.
// node tests/play.mjs [--mobile] [--size=1440x810] [--s=8] [--rate=3] [--shots=dir]   pace of act 1, in game time
// node tests/play.mjs --at=nudel --film=0.5 --shots=dir [--limit=20]                  one purchase at real speed, a picture every 0.5 s
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d
const small = process.argv.includes('--mobile')
const at = arg('at', '')
const film = Number(arg('film', 0))
const speed = Number(arg('s', at ? 1 : 8))
const rate = Number(arg('rate', 3))
const limit = Number(arg('limit', at ? 20 : 75))
const shots = arg('shots', '')
if (shots) mkdirSync(shots, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
const [w, h] = arg('size', small ? '390x760' : '1440x810').split('x').map(Number)
const page = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: small, isMobile: small })).newPage()
const errors = new Set()
page.on('pageerror', (e) => errors.add(e.message))
page.on('response', (r) => r.status() >= 400 && errors.add(r.status() + ' ' + r.url()))
await page.goto(`http://127.0.0.1:${process.env.PORT || 5173}/?s=${speed}&l=${arg('l', 0)}&at=${at}`)
await page.waitForTimeout(at ? 1500 : 700)
const shot = async (n) => shots && (await page.screenshot({ path: `${shots}/${n}.jpg`, type: 'jpeg', quality: 80 }))
if (!at) await shot('00-start')
const t0 = Date.now()
const time = () => ((Date.now() - t0) / 1000) * speed
const two = (x) => String(Math.floor(x)).padStart(2, '0')
let n = 0
let next = 0
let before = 0
let bought = false
for (;;) {
  const s = await page.evaluate((mayBuy) => {
    const up = mayBuy && !document.querySelector('.showing') && document.querySelector('.deal.can:not(.gone)')
    const id = up ? up.dataset.id : ''
    if (up) up.click()
    for (const b of document.querySelectorAll('.tb')) if (Math.random() < 0.3) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
    const answers = [...document.querySelectorAll('.star button:not([hidden] *), .robot .row:not(.busy), .of-veil .of-go:not(:disabled), .of-pick button, .of-mail button, .of-buy .of-go, .of-card .of-go, .call button, .captcha footer button, .look .x')]
    if (answers.length && Math.random() < 0.12) answers.at(-1).click()
    document.querySelector('.cr-skip')?.click()
    document.querySelector('#knob button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))
    return { id, likes: document.querySelector('.likes b').textContent, end: document.body.classList.contains('act2'), over: document.documentElement.scrollWidth > innerWidth }
  }, !at || !bought)
  // One letter wants to be held for three seconds, with a real pointer.
  const hold = page.locator('.of-hold')
  if (await hold.count()) {
    await hold.hover()
    await page.mouse.down()
    await page.waitForTimeout(3600 / speed)
    await page.mouse.up()
  }
  if (s.over) errors.add('overflow')
  if (s.id) {
    bought = true
    console.log(`${Math.floor(time() / 60)}:${two(time() % 60)}  +${(time() - before).toFixed(0)}s  ${s.id}`)
    before = time()
  }
  if (time() > next) {
    next = time() + (film || 25)
    await shot((at || 't') + '-' + String(n++).padStart(3, '0'))
  }
  if (s.end || time() / speed > limit) {
    if (!at) {
      await page.waitForTimeout(700)
      await shot('99-end')
    }
    console.log(s.end ? 'finished' : 'stopped', 'at', Math.floor(time()), 's, likes', s.likes, [...errors])
    break
  }
  await page.waitForTimeout(1000 / rate / speed)
}
await browser.close()
