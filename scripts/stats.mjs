// npm run stats: reads the counters of the site and prints them. Nothing is changed.
// -- --local   the local test database     -- --all   whole lists instead of the first 12     -- --html   also as a page: .media/stats.html
import { execSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
process.env.SLOP_LANG = 'de'
const { offers } = await import('../src/goods.ts')
const { skills } = await import('../src/skills.ts')
const { ways } = await import('../src/ways.ts')
const { beats, folders } = await import('../server/keys.ts')

const has = (flag) => process.argv.includes('--' + flag)
const root = fileURLToPath(new URL('..', import.meta.url))
const config = process.argv.find((a) => a.startsWith('--config='))?.slice(9) ?? 'wrangler.jsonc'
const day = (back = 0) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(Date.now() - back * 864e5)

// ---------------------------------------------------------------- reading
if (!/^\s*"d1_databases"/m.test(await readFile(resolve(root, config), 'utf8'))) {
  console.log('Die Statistik ist noch nicht eingeschaltet. Die 5 Schritte stehen in der README unter „Statistics“.')
  process.exit(1)
}
const since = (n, name) => `SUM(CASE WHEN day >= '${day(n)}' THEN n ELSE 0 END) AS ${name}`
const sql = `SELECT key, lang, ${since(0, 'today')}, ${since(6, 'week')}, SUM(n) AS total FROM zahlen GROUP BY key, lang; SELECT day, key, SUM(n) AS n FROM zahlen WHERE key IN ('besuch', 'start', 'klicks', 'minuten') AND day >= '${day(13)}' GROUP BY day, key`
let answer
try {
  answer = execSync(`npx wrangler d1 execute onemoreslop ${has('local') ? '--local' : '--remote'} --json --config "${config}" --command "${sql}"`, { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 28, stdio: ['ignore', 'pipe', 'pipe'] })
} catch (e) {
  const said = `${e.stdout ?? ''}${e.stderr ?? ''}`.trim()
  console.log(/no such table/.test(said) ? 'Die Tabelle fehlt noch: Schritt 3 in der README unter „Statistics“.' : 'Die Zahlen ließen sich nicht lesen. Wrangler sagt:\n\n' + said)
  process.exit(1)
}
const [sums, days] = JSON.parse(answer.slice(answer.indexOf('['))).map((r) => r.results)

// ---------------------------------------------------------------- arithmetic
const spans = ['today', 'week', 'total']
const get = (key, span = 'total', lang) => sums.reduce((a, r) => a + (r.key === key && (!lang || r.lang === lang) ? r[span] : 0), 0)
const under = (kind, span = 'total') => sums.reduce((a, r) => a + (r.key.startsWith(kind + ':') ? r[span] : 0), 0)
const num = (n) => Math.round(n).toLocaleString('de-DE')
const part = (n, of) => (of ? `${((n / of) * 100).toLocaleString('de-DE', { maximumFractionDigits: n / of < 0.1 ? 1 : 0 })} %` : '–')
const three = (name, f) => [name, ...spans.map((s) => f(s))]
const plain = (key) => (s) => num(get(key, s))
/** Only what has happened, best first unless the list has an order of its own. The longest bar belongs to the winner. */
const ranked = (kind, list, sort = true) => {
  const all = under(kind)
  const rows = list.map(([id, name]) => ({ name, n: get(`${kind}:${id}`) })).filter((x) => x.n)
  const most = Math.max(...rows.map((x) => x.n))
  return (sort ? rows.sort((a, b) => b.n - a.n) : rows).map((x) => [x.name, num(x.n), part(x.n, all), x.n / most])
}
const travel = (kind, list) =>
  list.map(([id, name]) => [name, get(`teilen:${kind}:${id}`), get(`komm:${kind}:${id}`)]).filter((r) => r[1] || r[2]).sort((a, b) => b[2] - a[2] || b[1] - a[1]).map(([name, out, back]) => [name, num(out), num(back), out ? (back / out).toLocaleString('de-DE', { maximumFractionDigits: 1 }) : '–'])

const endings = ways.map((w) => [w.id, w.name])
const steps = [['Besuche von neuen Leuten', 'besuch-neu'], ['Erstes Bild gemacht', 'start'], ['Keller eröffnet', 'bereich:keller'], ['Websites eröffnet', 'bereich:web'], ['Videos eröffnet', 'bereich:video'], ['Spiele eröffnet', 'bereich:spiel'], ['1. Ende erreicht', 'modell:1']]
const about = { mama: 'Mama fragt, ob du das gemalt hast', horst: 'Horst und die Karpfen', torben: 'Torben kommentiert', marlene: 'Marlenes Stil', voss: 'Dr. Voss will investieren', kevin: 'Kevin im Keller', rita: 'Ritas Teichwasser', finger: 'Pause für die Finger', name: 'Kai: Bin ich ein Mensch?', strom: 'Weihnachten ohne Strom', siegel: 'Kennzeichnung „KI“', kopie: 'Kai will sich kopieren', geburtstag: 'Mamas Geburtstag', preis: 'Wem gehört der Preis', letzte: 'Der letzte echte Beitrag' }
const choices = Object.entries(beats).flatMap(([beat, ids]) => {
  const all = under('wahl:' + beat)
  return all ? ids.split(' ').map((id, i) => [i ? '' : (about[beat] ?? beat), id, num(get(`wahl:${beat}:${id}`)), part(get(`wahl:${beat}:${id}`), all), get(`wahl:${beat}:${id}`) / all]) : []
})
const first = Math.max(1, ...steps.map(([, k]) => get(k)))
/** `bar`: the last value of each row is the length of its bar, 0 to 1. */
const parts = [
  { title: 'Überblick', head: ['', 'heute', '7 Tage', 'gesamt'], rows: [
    three('Besuche', plain('besuch')), three('  davon neu', plain('besuch-neu')), three('  auf Deutsch', (s) => part(get('besuch', s, 'de'), get('besuch', s))),
    three('Klicks', plain('klicks')), three('Bilder gemacht', plain('bilder')), three('Spielzeit in Stunden', (s) => num(get('minuten', s) / 60)), three('Minuten je Besuch', (s) => (get('besuch', s) ? num(get('minuten', s) / get('besuch', s)) : '–')),
    three('Enden erreicht', (s) => num(under('ende', s))), three('Geteilt', (s) => num(under('teilen', s))), three('Über geteilte Links gekommen', (s) => num(under('komm', s))),
  ] },
  { title: 'Die letzten 14 Tage', head: ['', 'Besuche', 'gestartet', 'Klicks', 'Minuten'], all: true, rows: [...new Set(days.map((d) => d.day))].sort().reverse().map((d) => [d.split('-').reverse().join('.'), ...['besuch', 'start', 'klicks', 'minuten'].map((k) => num(days.find((x) => x.day === d && x.key === k)?.n ?? 0))]) },
  { title: 'Wie weit neue Leute kommen', head: ['', 'gesamt', 'Anteil'], bar: true, all: true, rows: steps.map(([name, k]) => [name, num(get(k)), part(get(k), get('besuch-neu')), get(k) / first]) },
  { title: 'Enden', head: ['', 'gesamt', 'Anteil'], bar: true, all: true, rows: ranked('ende', endings) },
  { title: 'Entscheidungen', head: ['', 'Antwort', 'Stimmen', 'Anteil'], bar: true, all: true, rows: choices },
  { title: 'Geteilte Enden', head: ['', 'geteilt', 'gekommen', 'je Link'], all: true, rows: travel('ende', endings) },
  { title: 'Geteilte Bilder', head: ['', 'geteilt', 'gekommen', 'je Link'], rows: travel('bild', [...folders.keys()].map((id) => [id, id])) },
  { title: 'Das Spiel selbst geteilt', head: ['', 'geteilt', 'gekommen', 'je Link'], rows: travel('seite', [['1', 'Startseite']]) },
  { title: 'Wie viele Modelle bis zum Ende gespielt wurden', head: ['', 'gesamt', 'Anteil'], bar: true, all: true, rows: ranked('modell', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'].map((n) => [n, `Modell ${n}`]), false) },
  { title: 'Fähigkeiten', head: ['', 'gelernt', 'Anteil'], bar: true, rows: ranked('faehigkeit', skills.map((s) => [s.id, s.name])) },
  { title: 'Angebote', head: ['', 'gekauft', 'Anteil'], bar: true, rows: ranked('angebot', offers.map((o) => [o.id, o.name])) },
].filter((p) => p.rows.length)

// ---------------------------------------------------------------- the terminal
const when = `Stand ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' })}`
const bold = (s) => (process.stdout.isTTY ? `\x1b[1m${s}\x1b[0m` : s)
console.log(`\n${bold('One More Slop')}  ${when}`)
if (!sums.length) console.log('\nNoch keine Zahlen. Sie kommen spätestens 1 Minute nach dem ersten Besuch.')
else for (const p of parts) {
  const cells = p.head.length
  const shown = p.all || has('all') ? p.rows : p.rows.slice(0, 12)
  const wide = p.head.map((h, i) => Math.max(i ? 9 : 34, h.length, ...shown.map((r) => r[i].length)))
  const row = (r) => r.slice(0, cells).map((c, i) => (i ? c.padStart(wide[i]) : c.padEnd(wide[i]))).join('  ')
  console.log(`\n${bold(p.title)}\n${row(p.head)}`)
  for (const r of shown) console.log(row(r) + (p.bar ? '  ' + '█'.repeat(Math.round(r[cells] * 24)) : ''))
  if (shown.length < p.rows.length) console.log(`… und ${p.rows.length - shown.length} weitere, siehe --all`)
}
console.log()

// ---------------------------------------------------------------- the page
if (has('html')) {
  const esc = (s) => s.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)
  const table = (p) => `<section><h2>${p.title}</h2><table><thead><tr>${p.head.map((h) => `<th scope="col">${h}</th>`).join('')}${p.bar ? '<td></td>' : ''}</tr></thead><tbody>${p.rows.map((r) => `<tr>${r.slice(0, p.head.length).map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row"${c.startsWith('  ') ? ' class="in"' : ''}>${esc(c.trim())}</th>`)).join('')}${p.bar ? `<td class="bar"><i style="width:${(r[p.head.length] * 100).toFixed(1)}%"></i></td>` : ''}</tr>`).join('')}</tbody></table></section>`
  await mkdir(new URL('../.media/', import.meta.url), { recursive: true })
  await writeFile(new URL('../.media/stats.html', import.meta.url), `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>One More Slop, Statistik</title><style>
:root{color-scheme:light dark;--ink:#17131a;--soft:#6a626e;--line:#e6dfe0;--paper:#fffaf6;--bar:#c8452b}
@media(prefers-color-scheme:dark){:root{--ink:#f5eef0;--soft:#aca3b0;--line:#3a333d;--paper:#17131a;--bar:#e0674c}}
body{margin:0 auto;padding:40px 24px 80px;max-width:880px;background:var(--paper);color:var(--ink);font:16px/1.45 system-ui,sans-serif}
h1{font-size:34px;margin:0}h1+p{color:var(--soft);margin:4px 0 0}h2{font-size:20px;margin:48px 0 10px}
section{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{padding:7px 12px 7px 0;border-bottom:1px solid var(--line);text-align:right;font-weight:400;font-variant-numeric:tabular-nums;white-space:nowrap}
th:first-child{text-align:left;white-space:normal;min-width:170px}thead th{color:var(--soft);font-size:14px}.in{padding-left:18px}.bar{width:38%;min-width:110px;padding:7px 0 7px 8px}.bar i{display:block;height:12px;min-width:2px;border-radius:0 4px 4px 0;background:var(--bar)}tbody tr:hover{background:color-mix(in srgb,var(--bar) 9%,transparent)}
</style><h1>One More Slop</h1><p>${when}</p>${parts.map(table).join('')}</html>`)
  console.log('Auch als Seite: .media/stats.html\n')
}
