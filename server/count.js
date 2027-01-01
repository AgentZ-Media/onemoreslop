// The statistics: one number per day, key and language. Nothing in here knows who somebody is.
import { keys } from './keys.ts'

const empty = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
/** Days begin at midnight in Germany. */
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format()
/** Browsers say where a request comes from; pages cannot forge either header. */
const ours = (request, url) => {
  const site = request.headers.get('Sec-Fetch-Site')
  return site ? site === 'same-origin' : request.headers.get('Origin') === url.origin
}

/** POST /z  {"l":"de","n":{"klicks":212,"ende:gut":1}} */
export async function count(request, env, url) {
  if (request.method !== 'POST') return empty(405)
  if (!ours(request, url)) return empty(403)
  if (request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') return empty(204)
  const size = request.headers.get('Content-Length')
  if (!size || Number(size) > 4096) return empty(413)
  let told
  try {
    told = JSON.parse(await request.text())
  } catch {
    return empty(400)
  }
  if ((told?.l !== 'de' && told?.l !== 'en') || !told.n || typeof told.n !== 'object') return empty(400)
  const rows = Object.entries(told.n).filter(([key, n]) => keys.has(key) && Number.isSafeInteger(n) && n > 0)
  if (!rows.length || rows.length > 100) return empty(400)
  if (!env.DB) return empty(204)
  // Cloudflare counts per address in memory for a minute. The address is neither passed on nor written down.
  if (env.BRAKE && !(await env.BRAKE.limit({ key: request.headers.get('CF-Connecting-IP') ?? '' })).success) return empty(429)
  const add = env.DB.prepare('INSERT INTO zahlen (key, day, lang, n) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (key, day, lang) DO UPDATE SET n = n + excluded.n')
  const day = today()
  try {
    await env.DB.batch(rows.map(([key, n]) => add.bind(key, day, told.l, Math.min(n, keys.get(key)))))
  } catch (e) {
    console.error('count', e)
    return empty(503)
  }
  return empty(204)
}

const least = 50
const json = (body, cache) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' } })
/** GET /z/wahl: what share of all players chose this ending or this answer, in percent. Says nothing below 50 votes. */
export async function shares(env, ctx, url) {
  if (!env.DB) return json({}, 'no-store')
  const kept = new Request(url.origin + '/z/wahl')
  const hit = await caches.default.match(kept)
  if (hit) return hit
  const all = {}
  try {
    // The semicolon follows the colon: everything that begins with "ende:" or "wahl:", straight from the index.
    const { results } = await env.DB.prepare("SELECT key, SUM(n) AS n FROM zahlen WHERE ((key >= 'ende:' AND key < 'ende;') OR (key >= 'wahl:' AND key < 'wahl;')) AND day >= date('now', '-90 days') GROUP BY key").all()
    const group = (key) => key.slice(0, key.lastIndexOf(':'))
    const sums = {}
    for (const { key, n } of results) sums[group(key)] = (sums[group(key)] ?? 0) + n
    for (const { key, n } of results) if (sums[group(key)] >= least) all[key] = Math.round((n / sums[group(key)]) * 100)
  } catch (e) {
    console.error('shares', e)
    return json({}, 'no-store')
  }
  const answer = json(all, 'public, max-age=600')
  ctx.waitUntil(caches.default.put(kept, answer.clone()))
  return answer
}

/** Once a month: nothing is kept for longer than 2 years. */
export const tidy = (env) => env.DB?.prepare("DELETE FROM zahlen WHERE day < date('now', '-2 years')").run()
