// Presses everything it can see, the way nobody would. Finds errors, dead ends and things that stick out of the page.
// node tests/monkey.mjs "?at=kram" "?at=video-in&lang=en|phone" …   one browser window per argument [--secs=45]
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
mkdirSync('.media/look', { recursive: true })
const secs = +(process.argv.find((a) => a.startsWith('--secs='))?.slice(7) ?? 45)
const starts = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
await Promise.all(starts.map(async (start) => {
  const [q, small] = start.split('|'), m = small === 'phone'
  const c = await b.newContext({ viewport: m ? { width: 390, height: 780 } : { width: 1440, height: 810 }, hasTouch: m, isMobile: m, locale: q.includes('lang=en') ? 'en-US' : 'de-DE' })
  const p = await c.newPage(), bad = new Map(), did = new Map()
  const note = (t) => bad.set(t, (bad.get(t) ?? 0) + 1)
  p.on('pageerror', (e) => note('ERR ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]?.trim()))
  p.on('response', (r) => r.status() >= 400 && note(r.status() + ' ' + r.url()))
  // A missing file is answered with the page itself.
  p.on('response', (r) => /\.(webp|mp3|mp4|webm|jpg|png|svg|woff2)(\?|$)/.test(r.url()) && (r.headers()['content-type'] ?? '').includes('html') && note('missing ' + r.url()))
  p.on('dialog', (d) => d.dismiss())
  c.on('page', (x) => x !== p && void x.close())
  await p.goto(`http://127.0.0.1:${process.env.PORT || 5173}/${q}`)
  await p.waitForTimeout(1500)
  const t0 = Date.now(); let still = 0, last = '', few = 0; const trail = []
  while (Date.now() - t0 < secs * 1000) {
    const r = await p.evaluate(() => {
      const top = (e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return r.width > 4 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && e.contains(document.elementFromPoint(x, y)) }
      const no = /reset|Alles l|Delete|Lösch|von vorn|Start over|GitHub|Impressum|Imprint|Datenschutz|Privacy/i
      const all = [...document.querySelectorAll('button, [role=button], input[type=range], .captcha img, canvas')].filter((e) => !e.disabled && top(e) && !no.test(e.textContent + (e.getAttribute('aria-label') ?? '')) && !e.closest('#lang'))
      const buy = all.filter((e) => e.matches('.deal.can, .deal.can *'))
      const e = buy.length && Math.random() < 0.6 ? buy[0] : all[Math.floor(Math.random() * all.length)]
      const out = { hall: !!document.querySelector('.ha-close'), wide: document.documentElement.scrollWidth > innerWidth + 1, likes: document.querySelector('.likes b')?.textContent ?? '', cls: document.body.className, n: all.length }
      if (!e) return out
      const r = e.getBoundingClientRect(), at = { bubbles: true, cancelable: true, clientX: r.left + r.width * (0.2 + Math.random() * 0.6), clientY: r.top + r.height * (0.2 + Math.random() * 0.6), pointerId: 1, isPrimary: true, button: 0 }
      return { ...out, x: at.clientX, y: at.clientY, what: (e.id || e.dataset.id || e.dataset.to || e.className?.toString?.() || e.tagName).slice(0, 24) }
    }).catch((e) => ({ gone: e.message.slice(0, 80) }))
    if (r.gone) { await p.waitForTimeout(500); did.set('reload', (did.get('reload') ?? 0) + 1); continue }
    if (r.wide) note('sideways')
    if (/^-/.test(r.likes ?? '')) note('minus: ' + r.likes)
    trail.push(r.what ?? '-'), trail.length > 14 && trail.shift()
    // An area with nothing in it but the doors.
    if (r.n < 8 && !r.hall && !/showing|en-on|cr-on|in-film|sheet/.test(r.cls)) few++; else few = 0
    if (few === 25) (note('almost empty: ' + r.cls.split(' ').filter((c) => !c.startsWith('u-')).join(' ') + ' after ' + trail.join(' > ')), await p.screenshot({ path: `.media/look/empty-${starts.indexOf(start)}.jpg`, type: 'jpeg', quality: 70 }))
    if (r.x) { did.set(r.what, (did.get(r.what) ?? 0) + 1); await (m ? p.touchscreen.tap(r.x, r.y) : p.mouse.click(r.x, r.y)).catch(() => {}) }
    const now = r.likes + r.cls + r.n
    if (now === last) still++; else still = 0
    last = now
    if (still === 60) (note('nothing moves: ' + r.cls), await p.screenshot({ path: `.media/look/stuck-${starts.indexOf(start)}.jpg`, type: 'jpeg', quality: 70 }))
    await p.waitForTimeout(90)
  }
  const n = starts.indexOf(start)
  await p.screenshot({ path: `.media/look/monkey-${n}.jpg`, type: 'jpeg', quality: 70 }).catch(() => {})
  console.log(`== ${n} ${start}`, 'pressed', [...did.values()].reduce((a, v) => a + v, 0), 'different', did.size, last.slice(0, 80))
  for (const [t, k] of bad) console.log('  ', k + 'x', t.slice(0, 260))
}))
await b.close()
