import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { createGame, generate, upgrades, buy, tick, phase, finished, serialize } from '../src/engine.ts'

const safari = process.argv.includes('--webkit')
const browser = safari
  ? await webkit.launch({ headless: true })
  : await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] })
const errors = []
const requests = []
const viewports = [
  [320, 510],
  [360, 560],
  [375, 620],
  [390, 720],
  [430, 870],
  [568, 320],
  [740, 325],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1180, 820],
  [1440, 900],
]
const csp = readFileSync('dist/_headers', 'utf8').split('Content-Security-Policy: ')[1].split('\n')[0].trim()
const server = await preview({
  configFile: false,
  appType: 'mpa',
  preview: { host: '127.0.0.1', port: 0, open: false, headers: { 'Content-Security-Policy': csp } },
})
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
server.httpServer.on('request', (req) => requests.push(req.url))
try {
  const page = await browser.newPage({ locale: 'de-DE', hasTouch: true, isMobile: true })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (err) => errors.push(String(err)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('request', (req) => {
    const url = new URL(req.url())
    if (url.origin !== origin && url.protocol !== 'data:') errors.push(url.href)
  })

  async function checkLayout() {
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height })
      const bad = await page.evaluate(() => {
        const outside = []
        const rect = (id) => document.getElementById(id).getBoundingClientRect()
        for (const id of ['generate', 'language', 'settings', 'prompt', 'likes', 'shop-toggle']) {
          if (!document.getElementById(id).checkVisibility({ visibilityProperty: true })) continue
          const r = rect(id)
          if (r.width && (r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1))
            outside.push(id)
        }
        if (rect('likes').width && rect('likes').right >= rect('language').left) outside.push('header')
        if (document.documentElement.scrollWidth > innerWidth) outside.push('overflow')
        return outside
      })
      assert.deepEqual(bad, [], width + '×' + height + ' ' + bad.join(', '))
    }
    await page.setViewportSize({ width: 390, height: 720 })
  }

  await page.goto(origin + '/')
  assert.equal(await page.locator('html').getAttribute('lang'), 'de')
  await checkLayout()
  assert(!requests.some((r) => /feed|mp4|mp3|share/.test(r)))
  await page.tap('#generate')
  await page.locator('#output').waitFor()
  await page.tap('#sound')
  assert.equal(await page.locator('#likes').innerText(), '1 Like')
  assert.equal(await page.evaluate(() => localStorage.length), 0)
  await page.tap('#generate')
  await page.tap('#generate')
  await page.tap('#shop-toggle')
  await page.tap('#buy-fingers')
  await page.tap('#close-shop')
  await page.tap('#language')
  assert.equal(await page.locator('#yield').textContent(), '+2')
  await page.tap('#settings')
  await page.tap('#opt-save')
  await page.tap('dialog .bar button')
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.equal(await page.locator('#yield').textContent(), '+2')
  await page.tap('#settings')
  await page.tap('#opt-save')
  assert.equal(await page.evaluate(() => localStorage.length), 0)
  await page.tap('dialog .bar button')
  await checkLayout()

  const game = createGame()
  let stage = 1
  for (let i = 0; i < 5000; i++) {
    generate(game)
    tick(game, 1)
    if (i % 6 === 0) {
      const item = upgrades(game)
        .filter((u) => u.affordable)
        .sort((a, b) => a.cost - b.cost)[0]
      if (item) buy(game, item.id)
    }
    if (phase(game) === stage && !finished(game)) continue
    stage = phase(game)
    while (game.clicks % 6 !== 1 && !finished(game)) generate(game)
    await page.goto(origin + '/impressum/')
    await page.evaluate(
      (state) =>
        localStorage.setItem(
          'onemoreslop:v1',
          JSON.stringify({ state, options: { save: true, sound: false } }),
        ),
      serialize(game),
    )
    await page.goto(origin + '/de/')
    if (finished(game)) {
      await page.locator('#results').waitFor()
      const [download] = await Promise.all([page.waitForEvent('download'), page.tap('#download')])
      assert.equal(download.suggestedFilename(), 'onemoreslop.png')
      assert.equal(await download.failure(), null)
      await page.tap('#again')
      await page.tap('#generate')
      await page.locator('#output').waitFor()
      assert.equal(await page.locator('#likes').textContent(), '2 Likes')
      break
    }
    assert.match(await page.locator('#phase').innerText(), new RegExp('Phase ' + stage))
    if (stage === 3) {
      await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0)
      assert(requests.includes('/pasta.mp4'))
    }
    if (stage === 5) {
      await checkLayout()
      assert((await page.locator('.intrusion').count()) >= 10)
      const location = await page.locator('#generate').boundingBox()
      const x = location.x + location.width / 2
      const y = location.y + location.height / 2
      // The overlays must be dismissible with touch, including in the final era.
      for (let attempts = 0; attempts < 8; attempts++) {
        if (
          await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('#generate'), { x, y })
        )
          break
        await page.touchscreen.tap(x, y)
      }
      await page.tap('#generate')
      await page.tap('#shop-toggle')
      await page.tap('#close-shop')
    }
  }
  assert(finished(game))
  assert.deepEqual(errors, [])
  console.log(
    (safari ? 'WebKit' : 'Chrome') +
      ' passed, ' +
      viewports.length +
      ' sizes, five phases, consent, download and restart',
  )
} finally {
  await browser.close()
  await server.close()
}
