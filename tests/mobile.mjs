import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { createGame, generate, upgrades, buy, tick, serialize } from '../src/engine.ts'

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

  const key = 'onemoreslop:v1'
  const tap = (target) => page.locator(target).first().tap()
  const shot = async (name) => {
    if (!process.env.SHOTS) return
    await page.waitForTimeout(330)
    await page.screenshot({ path: '.tmp/' + name + '.png' })
  }
  async function checkLayout(stage) {
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height })
      const bad = await page.evaluate(() => {
        const outside = []
        for (const id of [
          'generate',
          'language',
          'settings',
          'prompt',
          'likes',
          'shop-toggle',
          'messages',
          'mode',
          'reaction',
          'under',
          'privacy',
          'percent',
        ]) {
          const el = document.getElementById(id)
          const r = el.getBoundingClientRect()
          if (
            r.width &&
            (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
          )
            outside.push([id, r.x, r.y, r.width, r.height])
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) outside.push('overflow')
        if (document.querySelector('body.playing') && document.querySelector('#frame').clientHeight < 85)
          outside.push('frame')
        return outside
      })
      assert.deepEqual(bad, [], stage + ' ' + width + '×' + height + ' ' + JSON.stringify(bad))
      if ([0, 1, 3, 5, 6].includes(stage) && [390, 1440].includes(width))
        await shot('era' + stage + '-' + width)
    }
    await page.setViewportSize({ width: 390, height: 720 })
  }
  async function seed(total, offers = [], cursor = 8, lang = 'de') {
    const g = createGame()
    for (let i = 0; i < 12; i++) generate(g)
    buy(g, 'fingers')
    buy(g, 'bots')
    tick(g, total - g.total)
    for (const u of upgrades(g)) if (u.affordable) buy(g, u.id)
    assert.equal(g.total, total)
    await page.goto(origin + '/impressum/')
    await page.evaluate(
      ([key, data]) => localStorage.setItem(key, JSON.stringify(data)),
      [key, { state: serialize(g), options: { save: true, sound: false, motion: false }, offers, cursor }],
    )
    await page.goto(origin + '/' + lang + '/')
    await page.waitForSelector('body.playing')
  }
  await page.goto(origin + '/')
  assert.equal(await page.locator('html').getAttribute('lang'), 'de')
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), null)
  await checkLayout(0)
  assert(!requests.some((r) => r.startsWith('/feed/') || r.endsWith('mp4')))
  await tap('#language')
  assert.equal(await page.locator('#action').innerText(), 'Generate')
  await tap('#language')
  await tap('#mode')
  await tap('#generate')
  await page.waitForSelector('body.playing')
  assert.equal(await page.locator('#likes').innerText(), '1 Like')
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), null)
  assert(requests.includes('/audio/de/first.mp3'))
  await page.reload()
  await tap('#sound')
  await page.fill('#prompt', 'Meine Katze <img src=x onerror=alert()>')
  await tap('#generate')
  await page.waitForSelector('body.playing')
  assert(!(await page.evaluate((k) => localStorage.getItem(k), key)).includes('Meine Katze'))
  await tap('#generate')
  await tap('#generate')
  await tap('#shop-toggle')
  await tap('#buy-fingers')
  await tap('#close-shop')
  assert.equal(await page.locator('#digits i').count(), 1)
  await tap('#generate')
  await tap('#generate')
  await tap('#generate')
  await page.waitForSelector('dialog[open]')
  assert(await page.locator('dialog .inside').evaluate((el) => el.inert))
  await page.touchscreen.tap(12, 12)
  assert(await page.locator('dialog').isVisible())
  await shot('story')
  await page.waitForTimeout(650)
  await tap('.decide button')
  await tap('#continue')
  await page.reload()
  await page.waitForSelector('body.playing')
  await checkLayout(1)
  await tap('#settings')
  await tap('#opt-save')
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), key), null)
  await tap('.bar button')
  await page.reload()
  assert(await page.locator('#logo').isVisible())
  await seed(2198, [], 4)
  await tap('#generate')
  await page.waitForSelector('#wipe')
  assert.match(await page.locator('#phase').innerText(), /Matsch/)
  await seed(5000, ['2-proof-0'])
  await checkLayout(2)
  await tap('#messages')
  await page.getByText('Sicherheitsprüfung', { exact: true }).first().tap()
  await shot('check')
  for (const n of [1, 3, 5, 6]) await tap('.vc-grid button:nth-child(' + n + ')')
  await tap('.vc-confirm')
  await page.waitForSelector('.vc-receipt')
  await tap('.vc-confirm')
  await seed(110000, ['3-short-0', '3-release-0'], 1)
  await checkLayout(3)
  await page.waitForFunction(() => document.querySelector('#media video')?.currentTime > 0)
  await tap('#messages')
  await page.getByText('Lord of the Fjord', { exact: false }).first().tap()
  await page.waitForFunction(() => document.querySelector('.release video')?.currentTime > 0)
  await shot('clip')
  await tap('.decide button')
  await tap('#continue')
  await tap('#messages')
  await page.getByText('TickTot · #1').first().tap()
  await tap('.tt-options button')
  await tap('.tt-publish')
  await seed(15000000, ['4-viral-0', '4-network-0'])
  await checkLayout(4)
  await tap('#messages')
  await page.getByText('Gesichtsbuch · #1').first().tap()
  await tap('.bb-like')
  await shot('viral')
  await tap('.bb-options button')
  await page.waitForSelector('.bb-share:enabled')
  // Force the download fallback without opening a native share sheet.
  await page.evaluate(() => Object.defineProperty(navigator, 'canShare', { value: undefined }))
  {
    const [card] = await Promise.all([page.waitForEvent('download'), tap('.bb-share')])
    assert.equal(card.suggestedFilename(), 'onemoreslop-story.png')
    assert.equal(await card.failure(), null)
    if (process.env.SHOTS) await card.saveAs('.tmp/repost.png')
  }
  await tap('.bb-next')
  await tap('#messages')
  await page.getByText('GelinktIn · Martin Koch').first().tap()
  await tap('.read-more')
  await tap('.business .decide button')
  await tap('.business .primary')
  await seed(160000000000, [], 9, 'en')
  await checkLayout(5)
  await tap('#shop-toggle')
  await tap('#close-shop')
  await seed(400000000000)
  await checkLayout(6)
  assert.equal(await page.locator('#humans').innerText(), '1')
  await page.waitForTimeout(1800)
  const rect = await page.locator('#generate').boundingBox()
  for (let n = 0; n < 16; n++) {
    if (await page.locator('#alone').isVisible()) break
    await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2)
  }
  assert(await page.locator('#alone').isVisible())
  await page.waitForSelector('#result-link')
  assert(await page.locator('#logo').isVisible())
  await tap('#result-link')
  const [download] = await Promise.all([page.waitForEvent('download'), tap('#download')])
  assert.equal(download.suggestedFilename(), 'onemoreslop.png')
  assert.equal(await download.failure(), null)
  await tap('.bar button')
  await tap('#generate')
  await page.waitForSelector('body.playing')
  assert.equal(await page.locator('#likes').innerText(), '2 Likes')
  await page.locator('#generate').hover()
  await page.mouse.down()
  await page.waitForTimeout(1250)
  await page.mouse.up()
  assert.equal(await page.locator('#likes').innerText(), '6 Likes')
  assert.deepEqual(errors, [])
  console.log(
    (safari ? 'WebKit' : 'Chrome') +
      ' passed, ' +
      viewports.length +
      ' sizes, five phases, saves, video, inbox, download and restart',
  )
} finally {
  await browser.close()
  await server.close()
}
