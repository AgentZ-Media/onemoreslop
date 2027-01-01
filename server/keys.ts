// What may be counted, and how much of it one report may claim. Everything else is thrown away unread.
import { endings, offers, pictures, skills } from './ids.ts'

/** The decisions of the story and their answers. */
export const beats: Record<string, string> = {
  mama: 'ja kai',
  horst: 'karpfen garnele',
  torben: 'blocken antworten einstellen',
  marlene: 'zahlen nehmen fragen',
  voss: 'ja nein',
  kevin: 'schlafen weiter',
  rita: 'teich leer',
  finger: 'pause akkord',
  name: 'mensch daumen morgen',
  strom: 'aus weiter',
  siegel: 'dran weg',
  kopie: 'ja nein',
  geburtstag: 'selbst kai',
  preis: 'selbst marlene',
  letzte: 'liken ersetzen',
  nele: 'ja nein',
  bank: 'ja nein',
  seite: 'bleibt weg',
}
/** Key → the most that one report, a minute of play, may add to it. */
export const keys = new Map<string, number>([
  ['besuch', 1],
  ['besuch-neu', 1],
  ['start', 1],
  ['klicks', 1500],
  ['bilder', 3000],
  ['minuten', 2],
  ['sprache', 5],
])
const allow = (kind: string, ids: string[], most = 1) => ids.forEach((id) => keys.set(`${kind}:${id}`, most))
allow('angebot', offers)
allow('bereich', ['keller', 'web', 'video', 'spiel'])
allow('faehigkeit', skills)
allow('ende', endings)
allow('modell', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'])
for (const beat in beats) allow('wahl:' + beat, beats[beat].split(' '))
/** Where a picture lies, by the id in its link. */
export const folders = new Map(pictures.map((p) => p.split('/').reverse() as [string, string]))
for (const [kind, most] of [['teilen', 5], ['komm', 1]] as const) {
  allow(kind + ':ende', endings, most)
  allow(kind + ':bild', [...folders.keys()], most)
  allow(kind + ':seite', ['1'], most)
}
export { endings }
