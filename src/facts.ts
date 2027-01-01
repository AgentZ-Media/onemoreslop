// What the label says when somebody picks a picture up. Dry, precise and of no use.
import type { Ask } from './answers'
import { eras, first, type Pic } from './data'
import { tr } from './lang'
import { findings, spots } from './pics'

export type Info = { src?: string; wish: string; reply: string; era?: keyof typeof marks; words?: number; ask?: Ask; kid?: boolean }
const era = new Map<string, keyof typeof eras>()
const all = new Map<string, Pic>([[first.src, first]])
for (const [k, list] of Object.entries(eras)) for (const p of list) (era.set(p.src, k as keyof typeof eras), all.set(p.src, p))
export function infoOf(src: string): Info {
  const p = all.get(src) ?? { src, wish: tr('Ein Bild', 'A picture'), reply: tr('Mehr weiß ich auch nicht.', 'That is all I know.') }
  return { ...p, era: era.get(src) ?? 'augen' }
}

const stem = (src = '') => src.replace(/^.*\/|\.\w+$/g, '')
/** A picture that was made here and now. The page may ask for it by its address or by the path in it. */
export function learn(p: Pic, finding: string) {
  for (const k of [p.src, new URL(p.src).pathname]) (all.set(k, p), era.set(k, 'finger'))
  found[stem(p.src)] = finding
}
/** The name of the mistake somebody has just pointed at, if it is the one everybody sees. x and y in percent. */
export function spotAt(i: Info, x: number, y: number) {
  const s = spots[stem(i.src)]
  return s && Math.hypot(s[0] - x, s[1] - y) < 17 ? s[2] : undefined
}

/** One finding per picture, by file name. "label|value" */
const found: Record<string, string> = { ...findings, ...tr({
  cat: 'Beine|5, eins davon Reserve',
  '1-0': 'Hut|sitzt an der Pfote', '1-1': 'Regenwahrscheinlichkeit|Leckerli', '1-2': 'Höchster Gipfel|hört auf Bruno', '1-3': 'Zwinkert|links, 40-mal', '1-4': 'Augen|14', '1-5': 'Kirchturm|stubenrein', '1-6': 'Garstufe|wach', '1-7': 'Seegang|Schwanzwedeln', '1-8': 'TÜV|bis zum nächsten Tierarzt', '1-9': 'Blickkontakt|dauerhaft', '1-10': 'Bäume|haaren', '1-11': 'Schaum|bellt',
  '2-0': 'Tagesgericht|Snorfleé', '2-2': 'Position|Leiter Pfotenwesen', '2-3': 'Uhrzeit|beide falsch', '2-4': 'Finger|23, Besitzer unklar', '2-5': 'Reifegrad|Endstation', '2-6': 'Gebiss|vollständig, mehrfach', '2-7': 'Rechtschreibung|FRÎẞCH', '2-8': 'Kerzen|Teelöffel, brennend', '2-9': 'Hände|3, davon eine geliehen', '2-10': 'Beine|7, bremst mit 4', '2-11': 'Gleis|vermutlich',
  hand1: 'Finger|6. Ich habe sie gezählt: 5', hand2: 'Finger|10, wie bestellt', hand3: 'Finger|5 plus 25 in Ausbildung', pferd: 'Reiter|unten', lachs: 'Fische|filetiert, aber zielstrebig', familie: 'Zähne|212, fair verteilt',
  '3-0': 'Bart|al dente', '3-1': 'Gabel|gehört niemandem', '3-2': 'Zutaten|Unterarm, Salz', '3-3': 'Frisur|Größe 5, 11 Minuten', '3-4': 'Akku|Hackfleisch', '3-5': 'Segel|Tomate, ungeschnitten', '3-6': 'Wolle|Hartweizen', '3-7': 'Vertragslaufzeit|bis es trocknet', '3-8': 'Frisbee|leer nach einem Wurf', '3-9': 'Aufschlag|mit Soße', '3-10': 'Saiten|Nummer 7', '3-11': 'Empfang|nur italienisch',
  'k-0': 'Hände|4, alle beschäftigt', 'k-1': 'Avocado|lächelt zurück', 'k-2': 'Spiegelbild|heißt Hannelore', 'k-3': 'Toilette|Vollmilch', 'k-4': 'Terminkalender|leer, trotzdem erschöpft', 'k-5': 'Arme|1, für beide', 'k-6': 'Sohle|Sahne', 'k-7': 'Matratze|Freischwimmer', 'k-8': 'Sixpack|Hund', 'k-9': 'Beine|3, davon 2 bekannt', 'k-10': 'Portionen|12-mal Detlef', 'k-11': 'Nagellack|Leberwurst',
  '4-0': 'Himmel|geschält', '4-1': 'Torte|abends am Buffet 4,99 €', '4-2': 'Jahresgehalt|ein Eimer Wasser', '4-3': 'Kinderwagen|Kühltasche', '4-4': 'Verbrauch|2 Zitronen auf 100 km', '4-5': 'Ringe|auf Eis', '4-7': 'Gemeinde|hungrig', '4-8': 'Gewicht|ein Oma', '4-9': 'Höhe|330 Baguettes', '4-10': 'Strand|14 € das Kilo',
  'x-oma-garnele': 'Material|Oma, überwiegend', shrimpjesus: 'Wandelt|auf Knoblauchsoße', 'x-auto-garnele': 'Anhängelast|ein Kutter', 'x-hund-garnele': 'Kommando|Sitz. Auftauen.',
}, {
  cat: 'Legs|5, one of them spare',
  '1-0': 'Hat|see left leg', '1-1': 'Chance of rain|drool, 80%', '1-2': 'Highest peak|answers to Rex', '1-3': 'Blinks|in shifts', '1-4': 'Eyes|14', '1-5': 'Church tower|house-trained', '1-6': 'Doneness|awake', '1-7': 'Sea state|wagging', '1-8': 'Next inspection|at the vet', '1-9': 'Eye contact|ongoing', '1-10': 'Bark|yes', '1-11': 'Foam|at the mouth',
  '2-0': 'Soup of the day|Snorfizé', '2-2': 'Title|Senior Good Boy', '2-3': 'Accuracy|wrong in stereo', '2-4': 'Fingers|23, owner unclear', '2-5': 'Fuel|potassium', '2-6': 'Teeth|complete, twice', '2-7': 'Spelling|artisanal', '2-8': 'Candles|teaspoons, on fire', '2-9': 'Hands|3, one on loan', '2-10': 'Legs|7, brakes with 4', '2-11': 'Platform|probably',
  hand1: 'Fingers|6. I counted 5', hand2: 'Fingers|10, as agreed', hand3: 'Fingers|5, plus 25 in training', pferd: 'Rider|underneath', lachs: 'Fish|boneless, still determined', familie: 'Fathers|1.5',
  '3-0': 'Beard|al dente', '3-1': 'Hand|belongs to nobody', '3-2': 'Ingredients|forearm, salt', '3-3': 'Hair|boil for 11 minutes', '3-4': 'Processor|meatballs', '3-5': 'Hull|tomato, seaworthy', '3-6': 'Wool|durum wheat', '3-7': 'Contract ends|when it dries', '3-8': 'Frisbee|single use', '3-9': 'Serve|with sauce', '3-10': 'Strings|G, D, A, sauce', '3-11': 'Volume|2 portions',
  'k-0': 'Hands|4, all busy', 'k-1': 'Dentist|overdue', 'k-2': 'Reflection|is called Doris', 'k-3': 'Toilet|72% cocoa', 'k-4': 'Calendar|empty, still exhausted', 'k-5': 'Arm|joint custody', 'k-6': 'Shoe care|with a spoon', 'k-7': 'Deep sleep|6 feet', 'k-8': 'Abs|6, all dog', 'k-9': 'Legs|3, 2 of them hers', 'k-10': 'Portions|Keith, 12 times', 'k-11': 'Nail polish|chew-proof',
  '4-0': 'Wings|chicken', '4-1': 'Cake|all you can eat until 10', '4-2': 'Salary|one bucket of water', '4-3': 'Nursery|the freezer', '4-4': 'Economy|40 miles to the lemon', '4-5': 'Rings|onion', '4-7': 'Congregation|hungry', '4-8': 'Weight|one grandma', '4-9': 'Height|330 baguettes', '4-10': 'Beach|$14 a pound',
  'x-oma-garnele': 'Material|Grandma, mostly', shrimpjesus: 'Walks on|cocktail sauce', 'x-auto-garnele': 'Towing capacity|one trawler', 'x-hund-garnele': 'Commands|sit, stay, thaw',
}) }
const common = tr(['Rechenzeit|0,4 Sekunden', 'Wasserverbrauch|ein Planschbecken', 'Angesehen von|niemandem', 'Urheber|47 Leute, ungefragt', 'Strom|einmal Lasagne', 'Haltbar bis|gestern', 'Echtheit|ja', 'Verwendung|unklar', 'Vorbild|ein Foto, das besser war', 'Wert|Porto', 'Stimmung|bezahlt', 'Mitgefühl|nicht enthalten'], ['Time spent|0.4 seconds', 'Water used|one paddling pool', 'Seen by|nobody', 'Made by|47 artists, unasked', 'Power used|one lasagne', 'Best before|yesterday', 'Authentic|yes', 'Purpose|unclear', 'Based on|a photo that was better', 'Value|postage', 'Mood|sponsored', 'Empathy|not included'])
const spoken = tr(['Quelle|ich', 'Gelesen von|niemandem', 'Zuversicht|100 %, geschätzt', 'Länge|auf Wunsch länger', 'Tonfall|hält deine Hand', 'Beweise|Fettdruck'], ['Source|me', 'Read by|nobody', 'Confidence|100%, estimated', 'Length|longer on request', 'Tone|holds your hand', 'Evidence|bold type'])
let turn = 0
export function facts(i: Info): string[][] {
  if (i.words) return [tr(`Wörter|${i.words}, davon nötig: ${Math.min(i.words, 1 + (i.words % 4))}`, `Words|${i.words}, of which needed: ${Math.min(i.words, 1 + (i.words % 4))}`), spoken[turn++ % spoken.length], spoken[turn++ % spoken.length]].map((s) => s.split('|'))
  const own = found[stem(i.src)] ?? (i.era === 'brei' ? tr('Bestandteile|alle vorherigen Bilder', 'Contains|all previous pictures') : tr('Herkunft|gefallen', 'Origin|it fell'))
  return [own, common[turn++ % common.length], common[turn++ % common.length]].map((s) => s.split('|'))
}

/** Wherever somebody points, it is a mistake. These are their names. */
export const marks = tr({
  augen: ['Auge', 'Hund', 'noch ein Auge', 'guckt', 'Fell, wo keins hingehört', 'Schnauze', 'blinzelt', 'Hund im Hund'],
  finger: ['einer zu viel', 'was ist das', 'Finger?', 'wächst', 'gehört wem?', 'falsch rum', 'kein Buchstabe', 'Daumen, vermutlich'],
  hand: ['Hand', 'kleine Hand', 'Hand an Hand'],
  nudel: ['Nudel', 'soll Haar sein', 'Soße', 'Mund?', 'auch Nudel', 'Gabel ohne Besitzer', 'tropft', 'Nudel im Dienst'],
  kram: ['Pore fehlt', 'zu glatt', 'Werbung', 'Arm von wem?', 'verschwindet', 'grinst zu lang', 'nicht von hier', 'schwebt'],
  garnele: ['Garnele', 'Garnele', 'keine Garnele. Doch.', 'schaut mich an', 'riecht man', 'Garnele, heilig', 'Fühler', 'Garnele'],
  brei: ['alles', 'auch das', 'lebt?', 'war mal ein Hund', 'Finger, gelöst', 'warm', 'Garnele, gelöst', 'nicht füttern'],
  gelb: ['alles gelb', 'große Augen', 'Nase vergessen', 'weht leicht', 'auch gelb', 'Sonnenstrahl, gratis'],
  blister: ['Plastik', 'auch Plastik', 'bitte nicht öffnen', 'Gelenk, knackt', 'Kleinteile', 'Name fehlt'],
  brumm: ['wütend', 'gehört da nicht hin', 'noch Garantie', 'brummt', 'keine Ahnung', 'müsste geölt werden'],
  glanz: ['nichts', 'perfekt', 'auch perfekt', 'zu schön', 'kein Staub', 'Fehler nicht gefunden'],
  text: ['stimmt nicht', 'stand schon da', 'sagt nichts', 'wer fragt?', 'Floskel', 'Komma, einsam'],
  brain: ['leer', 'auch leer', 'hallt'],
}, {
  augen: ['eye', 'dog', 'another eye', 'it is looking', 'fur, misplaced', 'snout', 'it blinked', 'dog inside dog'],
  finger: ['one too many', 'what is this', 'finger?', 'still growing', 'whose is that?', 'on backwards', 'not a letter', 'thumb, allegedly'],
  hand: ['hand', 'small hand', 'hand on hand'],
  nudel: ['noodle', 'meant to be hair', 'sauce', 'mouth?', 'also noodle', 'fork, unattended', 'dripping', 'noodle on duty'],
  kram: ['pore missing', 'too smooth', 'an ad', 'whose arm?', 'fading out', 'smiled too long', 'not from here', 'floating'],
  garnele: ['shrimp', 'shrimp', 'not a shrimp. Yes it is.', 'it looks at me', 'you can smell it', 'shrimp, holy', 'feeler', 'shrimp'],
  brei: ['everything', 'that too', 'alive?', 'used to be a dog', 'finger, dissolved', 'warm', 'shrimp, dissolved', 'do not feed'],
  gelb: ['all yellow', 'big eyes', 'nose forgotten', 'slight breeze', 'also yellow', 'sunbeam, complimentary'],
  blister: ['plastic', 'also plastic', 'do not open', 'joint, clicks', 'small parts', 'name missing'],
  brumm: ['furious', 'does not belong there', 'still under warranty', 'it hums', 'no idea', 'needs oil'],
  glanz: ['nothing', 'perfect', 'also perfect', 'too pretty', 'no dust', 'mistake not found'],
  text: ['wrong', 'said that already', 'says nothing', 'who asked?', 'filler', 'comma, lonely'],
  brain: ['empty', 'also empty', 'echo'],
})
