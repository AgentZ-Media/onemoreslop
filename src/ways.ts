// The 16 ways this can end. Which doors open depends on what somebody bought and decided.
import type { Ever, Run } from './eco'
import { tr } from './lang.ts'

export type Way = {
  id: string
  /** On the final card and in the album. */
  name: string
  /** In the album while it has not been found: where to look, without giving it away. */
  hint: string
  /** What is written on the door in the corridor. */
  door: string
  when: (r: Run, e: Ever) => boolean
}
const flag = (r: Run, f: string) => r.flags.has(f)
export const ways: Way[] = [
  { id: 'gut', name: tr('Der Stift', 'The pencil'), hint: tr('Etwas selbst machen.', 'Make something yourself.'), door: tr('Hier liegt ein Stift.', 'There is a pencil in here.'), when: () => true },
  { id: 'viel', name: tr('Alles', 'Everything'), hint: tr('Einfach weitermachen.', 'Just keep going.'), door: tr('Mehr.', 'More.'), when: () => true },
  { id: 'kai', name: tr('Die Hochzeit', 'The wedding'), hint: tr('Er hat nur dich.', 'You are all it has.'), door: tr('Bitte nicht erschrecken.', 'Please do not be startled.'), when: (r) => r.axis.kai >= 2 || r.own.has('w-kais') },
  { id: 'weg', name: tr('Ersetzt', 'Replaced'), hint: tr('Den Finger machen lassen.', 'Let the finger do it.'), door: tr('Personal', 'Staff only'), when: (r) => r.own.has('auto') && r.own.has('bots') },
  { id: 'horst', name: tr('Angeln', 'Gone fishing'), hint: tr('Einer will nur Karpfen sehen.', 'Someone only wants to see carp.'), door: tr('Riecht nach See.', 'Smells of lake.'), when: (r) => flag(r, 'horst:karpfen') && r.axis.mensch >= 2 },
  { id: 'boerse', name: tr('Die Blase', 'The bubble'), hint: tr('Den falschen Leuten die Hand geben.', 'Shake the wrong hand.'), door: tr('Hier kaut jemand.', 'Somebody is chewing.'), when: (r) => flag(r, 'voss:ja') },
  { id: 'strom', name: tr('Stromausfall', 'Power cut'), hint: tr('Mehr Karten als Strom.', 'More cards than power.'), door: tr('Der Lichtschalter ist innen.', 'The light switch is inside.'), when: (r) => flag(r, 'strom:weiter') || flag(r, 'rita:leer') },
  { id: 'sonne', name: tr('Sonnenfinsternis', 'Eclipse'), hint: tr('Die letzte Stromquelle.', 'The last source of power.'), door: tr('Bitte Sonnenbrille abnehmen.', 'Please take off your sunglasses.'), when: (r) => (r.lv['p-sonne'] ?? 0) > 0 },
  { id: 'kollaps', name: 'Beige', hint: tr('Nur noch Eigenes essen.', 'Eat only your own.'), door: tr('Eine beige Tür.', 'A beige door.'), when: (r) => r.own.has('futter') && r.axis.mensch <= 0 },
  { id: 'toaster', name: tr('Der Toaster', 'The toaster'), hint: tr('Es darf auch eine Nummer kleiner sein.', 'It could also be a size smaller.'), door: tr('Es duftet.', 'Something smells nice.'), when: (r) => flag(r, 'strom:aus') || flag(r, 'rita:teich') },
  { id: 'gericht', name: tr('Das Urteil', 'The verdict'), hint: tr('Nicht fragen, wem es gehört.', 'Do not ask whose it is.'), door: tr('Saal 6. Bitte aufstehen.', 'Room 6. All rise.'), when: (r) => flag(r, 'marlene:nehmen') || flag(r, 'siegel:weg') },
  { id: 'streik', name: tr('Der Streik', 'The strike'), hint: tr('Keine Pausen erlauben.', 'Allow no breaks.'), door: tr('Man hört Trillerpfeifen.', 'You can hear whistles.'), when: (r) => flag(r, 'finger:akkord') },
  { id: 'rekursion', name: tr('Noch eins', 'One more'), hint: tr('Ein Spiel, das ein Spiel macht.', 'A game that makes a game.'), door: tr('Hinter dieser Tür ist diese Tür.', 'Behind this door is this door.'), when: (r) => r.own.has('s-selbst') },
  { id: 'oscar', name: tr('Der Preis', 'The award'), hint: tr('Großes Kino.', 'The big screen.'), door: tr('Applaus, bitte.', 'Applause, please.'), when: (r) => r.own.has('v-kino') },
  { id: 'aus', name: tr('Draußen', 'Outside'), hint: tr('Auf die Menschen hören. Meistens.', 'Listen to people. Mostly.'), door: tr('Es zieht.', 'There is a draught.'), when: (r) => r.axis.mensch >= 5 },
  { id: 'damals', name: tr('Ein Like', 'One like'), hint: tr('Dafür braucht Kai eine Erinnerung.', 'For this one Kai needs a memory.'), door: tr('Küche', 'Kitchen'), when: (r, e) => (e.muscles.erinnerung ?? 0) > 0 },
]
export const way = (id: string) => ways.find((w) => w.id === id)!
/** At most three doors, the ones nobody has been through first. The last door is always there. */
export function doors(r: Run, e: Ever) {
  const list = ways.filter((w) => w.when(r, e))
  const fresh = list.filter((w) => !e.ends.includes(w.id))
  const rare = (w: Way) => ways.indexOf(w)
  return [...fresh.sort((a, b) => rare(b) - rare(a)), ...list.filter((w) => !fresh.includes(w)).sort((a, b) => rare(b) - rare(a))].slice(0, 3)
}
