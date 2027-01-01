// Every file the source names has to exist. The dev server answers a missing picture with the page itself, so nobody notices otherwise.
// node scripts/files.mjs     part of `npm run build`
import { existsSync, readdirSync, readFileSync } from 'node:fs'
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : `${d}/${e.name}`))
const missing = new Map()
// A name that ends in a dash is only the beginning of one that is put together later.
const need = (file, from) => /-\.\w+$/.test(file) || existsSync('public' + file) || missing.set(file, from)
for (const f of [...walk('src').filter((f) => /\.(ts|css)$/.test(f)), 'index.html']) {
  const t = readFileSync(f, 'utf8')
  for (const m of t.matchAll(/\/(?:cut|pic|img|web|faces|clip|say|music|sfx|film|fonts)\/[\w/.-]+\.(?:webp|avif|png|svg|jpg|mp3|m4a|mp4|webm|woff2)/g)) need(m[0], f)
  for (const m of t.matchAll(/\bpic: '([a-z][\w-]+)'/g)) need(`/cut/${m[1]}.webp`, f)
  for (const m of t.matchAll(/\bcut\('([\w-]+)'/g)) need(`/cut/${m[1]}.webp`, f)
}
const load = async (f) => import(new URL(`../src/${f}.ts`, import.meta.url)).catch((e) => (console.log('not checked:', f, e.message.slice(0, 80)), {}))
process.env.SLOP_LANG = 'de'
const [{ offers }, { skills, muscles }] = [await load('goods'), await load('skills')]
for (const o of offers ?? []) need(`/cut/up-${o.id}.webp`, 'goods')
for (const k of skills ?? []) need(`/cut/k-${k.id}.webp`, 'skills')
for (const [file, from] of missing) console.log('missing:', file, 'in', from)
process.exit(missing.size ? 1 : 0)
