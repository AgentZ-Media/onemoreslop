// Counts what happens without knowing to whom it happens. The page adds up numbers and hands them in once a minute.
// What may be counted stands in server/keys.ts. While developing nothing is sent, ?stats=1 writes it to the console.
import { away, ever, on, run, saved } from './kit'
import { lang } from './lang'

export type Kind = 'end' | 'pic' | 'page'
/** What a shared thing is called in links, German and English. The German name is also the one that is counted. */
export const linkNames: Record<Kind, [string, string]> = { end: ['ende', 'end'], pic: ['bild', 'pic'], page: ['seite', 'page'] }

const query = new URLSearchParams(location.search)
const trying = import.meta.env.DEV && query.has('stats')
/** The signal of the browser, or the switch on the privacy page. */
const silent = () => {
  try {
    return navigator.doNotTrack === '1' || !!(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl || !!localStorage.getItem('slop-still')
  } catch {
    return true
  }
}
const active = !silent() && (!import.meta.env.DEV || trying)

const bag = new Map<string, number>()
export const count = (key: string, n = 1) => void (active && bag.set(key, (bag.get(key) ?? 0) + n))
/** Some news arrive twice. The page starts again with every model, so once per page is once per model. */
const told = new Set<string>()
const once = (key: string) => void (told.has(key) || (told.add(key), count(key)))

function send() {
  if (!bag.size) return
  const n = Object.fromEntries(bag)
  if (trying) {
    bag.clear()
    console.table(n)
    void import('../server/keys').then(({ keys }) => Object.keys(n).forEach((k) => keys.has(k) || console.warn('Not in server/keys.ts:', k)))
    return
  }
  try {
    // As JSON the browser says where it comes from. As plain text it would keep that to itself, see no-referrer.
    if (navigator.sendBeacon('/z', new Blob([JSON.stringify({ l: lang, n })], { type: 'application/json' }))) bag.clear()
  } catch {
    // Then nobody will ever know.
  }
}

/** The percentage of players who chose the same: rate('ende', 'gut'), rate('wahl', 'mama:ja'). Nothing below 50 votes. */
export async function rate(kind: 'ende' | 'wahl', id: string): Promise<number | undefined> {
  if (import.meta.env.DEV) return trying ? 31 : undefined
  rates ??= fetch('/z/wahl').then((r) => r.json()).catch(() => ({}))
  return (await rates)[`${kind}:${id}`]
}
let rates: Promise<Record<string, number>> | undefined

// ---------------------------------------------------------------- what is worth a number
// A new model or another language loads the page again. That is still the same visit.
if (!saved || away > 1800) count('besuch')
if (!saved) count('besuch-neu')
// In development ?end= plays an ending and has to stay.
if (!import.meta.env.DEV || trying) {
  const url = new URL(location.href)
  for (const names of Object.values(linkNames))
    for (const name of names) {
      const id = url.searchParams.get(name)
      if (id === null) continue
      count(`komm:${names[0]}:${id}`)
      url.searchParams.delete(name)
    }
  if (url.href !== location.href) history.replaceState(history.state, '', url)
}
if (active) {
  on('round', (n) => {
    if (!run.made && !ever.runs) once('start')
    count('bilder', n)
  })
  on('bought', (id) => once('angebot:' + id))
  // Only the first model: this is where people drop out.
  on('opened', (a) => run.n === 1 && once('bereich:' + a))
  on('flag', (f) => once('wahl:' + f))
  on('skill', (id) => id && once('faehigkeit:' + id))
  on('ended', (id) => {
    once('ende:' + id)
    once('modell:' + (run.n > 9 ? '10+' : run.n))
  })
  addEventListener('pointerdown', () => count('klicks'), true)
  addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && !(e.target as Element).matches?.('input, textarea') && count('klicks'), true)
  document.querySelector('#flip')?.addEventListener('click', () => count('sprache'))
  setInterval(() => {
    if (!document.hidden) count('minuten')
    send()
  }, 60_000)
  addEventListener('pagehide', send)
  // Phones often close a page without another word.
  document.addEventListener('visibilitychange', () => document.hidden && send())
}
