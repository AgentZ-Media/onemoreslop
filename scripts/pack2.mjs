// Packs the third batch: logo, little people, Kai and the photos for the websites. node scripts/pack2.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const from = '.media/new/'
for (const d of ['brand', 'folk', 'web', 'cut']) mkdirSync('public/' + d, { recursive: true })
const key = new Function('sharp', readFileSync('scripts/pack.mjs', 'utf8').match(/async function key[\s\S]*?\n}\n/)[0] + 'return key')(sharp)
const cutout = async (file, size) => {
  const i = sharp(await sharp(await key(from + file)).trim({ threshold: 12 }).png().toBuffer())
  return i.resize(size, size, { fit: 'inside', withoutEnlargement: true })
}
const cells = async (file, n, use) => {
  const { width } = await sharp(from + file).metadata()
  const c = width / n
  return Promise.all(Array.from({ length: n * n }, (_, i) => use(sharp(from + file).extract({ left: Math.round((i % n) * c) + 5, top: Math.round(Math.floor(i / n) * c) + 5, width: Math.floor(c) - 10, height: Math.floor(c) - 10 }), i)))
}
const hand = await (await cutout('cut-logo-c.png', 640)).webp({ quality: 88, alphaQuality: 95 }).toBuffer()
writeFileSync('public/brand/hand.webp', hand)
// The icon: the hand on a yellow tile, slightly cut off, so that it stays readable at 16 pixels.
const tile = (s) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${s * 0.23}" fill="#ffd400"/></svg>`))
const icon = async (s) => {
  const h = await sharp(hand).resize(Math.round(s * 0.94), Math.round(s * 0.94), { fit: 'inside' }).png().toBuffer()
  return tile(s).composite([{ input: h, gravity: 'centre' }]).png().toBuffer()
}
writeFileSync('public/brand/icon.png', await icon(192))
writeFileSync('public/apple.png', await sharp(await icon(180)).flatten({ background: '#ffd400' }).png().toBuffer())
const small = await sharp(await icon(128)).webp({ quality: 90 }).toBuffer()
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><image width="128" height="128" href="data:image/webp;base64,${small.toString('base64')}"/></svg>`)
let n = 0
for (const f of ['folk-a.png', 'folk-b.png']) {
  const base = n
  n += 16
  await cells(f, 4, async (i, k) => {
    let img = sharp(await key(await i.png().toBuffer()))
    // One boy wears a real club's shirt. Not here.
    if (base + k === 2) img = sharp(await img.composite([{ input: await sharp({ create: { width: 104, height: 84, channels: 4, background: '#c8202a' } }).png().toBuffer(), left: 214, top: 116 }]).png().toBuffer())
    await sharp(await img.trim({ threshold: 12 }).png().toBuffer()).resize(null, 132).webp({ quality: 82, alphaQuality: 90 }).toFile(`public/folk/${base + k}.webp`)
  })
}
await cells('human.png', 3, (i, k) => i.resize(420, 420).webp({ quality: 74 }).toFile(`public/web/h${k}.webp`))
await cells('stock.png', 3, (i, k) => i.resize(420, 420).webp({ quality: 74 }).toFile(`public/web/s${k}.webp`))
for (const [id, s] of [['kai', 900], ['kai-bride', 900], ['rose', 300], ['pencil', 700], ['sign', 420]]) await (await cutout(`cut-${id}.png`, s)).webp({ quality: 84, alphaQuality: 92 }).toFile(`public/cut/${id}.webp`)
// The first person of the game stands alone and big.
const me = await key(await sharp(from + 'folk-b.png').extract({ left: 512, top: 512, width: 512, height: 512 }).png().toBuffer())
await sharp(await sharp(me).trim({ threshold: 12 }).png().toBuffer()).webp({ quality: 86, alphaQuality: 92 }).toFile('public/folk/you.webp')
await (await cutout('you-wave.png', 560)).webp({ quality: 86, alphaQuality: 92 }).toFile('public/folk/wave.webp')
