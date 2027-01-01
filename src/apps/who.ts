// Everybody has a profile: the people of the story, the people in the comments, the pages, and the bots, who share one.
import { read, type Voice } from '../comment'
import { eras } from '../data'
import { decided, everybody, game, has } from '../kit'
import { tr } from '../lang'
import { folk, type Who as Folk } from '../mail'
import { acts, actors, clipAt, stars } from './clips'
import { botNames, captions, nobody, pages, people, type Who } from '../people'

/** 'horst' or 'mia' is a person, 'page:0' a page, 'clip:0' somebody from a clip, 'me' the player. Everything else is the name of a bot. */
export type Id = string
export type Card = { id: Id; name: string; face: string; or?: string; bio: string; kind: 'folk' | 'person' | 'page' | 'bot' | 'me'; gone?: boolean }
export const isFolk = (id: Id): id is Folk => id in folk
const isPerson = (id: Id): id is Who => id in people
const d = (de: string, en: string) => tr(de, en)

const bios: Partial<Record<Who, string>> = {
  renate: d('Oma von 4 Enkeln und 1 Statue. Gratuliert auch nachts.', 'Grandmother of 4 and 1 statue. Congratulates around the clock.'),
  gisela: d('Sucht Rainer.', 'Looking for Rainer.'),
  manfred: d('Rentner. Schrauben von M2 bis M24, alle mit Vornamen.', 'Retired. Screws from M2 to M24, all on first-name terms.'),
  udo: d('Malt in der Garage. Das Auto steht draußen und ist beleidigt.', 'Paints in the garage. The car lives outside and has stopped talking to me.'),
  toni: d('14. ich muss das hier für die schule beobachten', '14. i am here for a school project. since 2022'),
  meryem: d('Zählt Finger seit 2021. Stand heute: zu viele.', 'Counting fingers since 2021. Current total: too many.'),
  sabine: d('Sachbearbeiterin. Meine Aufgabe wurde automatisiert. Der Kaffee dabei nicht.', 'Clerk. They automated my job. Not the coffee, though. I still do the coffee.'),
  rolf: d('Motorrad, Nacken, Motorrad.', 'Motorbike. Lower back. Motorbike.'),
  inge: d('Wir teilen uns 1 Konto und 1 Brille.', 'We share 1 account and 1 pair of glasses.'),
  alois: d('Berg rauf, Berg runter. Dazwischen Chor.', 'Up the mountain, down the mountain, choir practice.'),
  moni: d('Tassen. Aktuell 214. Mein Mann trinkt aus der Hand.', 'Mugs. Currently 214. My husband drinks from the tap.'),
  dieter: d('Wie ändere ich das hier', 'how do i change this bit'),
  baerbel: d('Platz 14, direkt neben den Duschen.', 'Pitch 14, right by the showers. Come and say hello. Or don’t.'),
  jochen: d('Kapitän a. D. Das Schiff weiß es noch nicht.', 'Captain (retired). Nobody has told the ship.'),
  uschi: d('Kreuzfahrt 31 von 32. Danach frage ich mal, wo ich wohne.', 'Cruise 31 of 32. After that I will ask where I live.'),
  waldi: d('Hund. Hauptberuflich.', 'Dog. Full time.'),
  uwe: d('Stehplatz. Auch zu Hause.', 'Standing ticket. At home as well.'),
  christel: d('Zucchini abzugeben. Bitte. Das ist kein Scherz.', 'Free zucchini. Please. This is no longer funny.'),
  guenther: d('Grillt bei jedem Wetter. Das Wetter weiß Bescheid.', 'Barbecues in any weather. The weather has been informed.'),
  elke: d('Noch 358 Tage. Oder 2. Kommt darauf an.', '358 days to go. Or 2. Depends how you count.'),
  juergen: d('Schreibt aus dem Auto. Steht. Meistens.', 'Posting from the car. Parked. Mostly.'),
  mia: d('digital creator ✨ analog müde', 'digital creator ✨ analogue tired'),
  max: '💪 🥚 💤 🥚',
  lea: d('hautpflege für leute ohne haut', 'skincare for people without skin'),
  deniz: d('ich bin nicht groß. ihr seid weit weg', 'i’m not big. you’re just far away'),
  paula: d('pink ist keine farbe, pink ist ein rechtsanspruch', 'pink is not a colour, it’s a legal claim'),
  jason: d('Ich coache Coaches, die Coaches coachen. Ganz unten in der Kette ist ein Mann namens Ralf.', 'I coach coaches who coach coaches. At the very bottom there is a man called Ralf.'),
  yvi: d('atmet beruflich', 'breathes for a living'),
  luca: d('bin kurz afk (seit 2019)', 'brb (since 2019)'),
  marie: d('matcha, 11 am tag. ich kann geräusche sehen', 'matcha, 11 a day. i can see sounds'),
  finn: d('frei seit 2023. mama zahlt den bus', 'free since 2023. mum pays for the van'),
  emmi: d('16. erkläre meiner mutter das internet. es wird nicht besser', '16. explaining the internet to my mother. it is not going well'),
  leon: d('das ist toast. ich bin nur der mensch dazu', 'that’s toast. i’m just his human'),
  flora: d('echt. wirklich. frag mein fenster', 'real. honestly. ask my window'),
  ali: d('übergang in 12 minuten, gespräch in 40', 'fade takes 12 minutes, conversation takes 40'),
  wiebke: d('Innere Ruhe mit Code RUHE10', 'Inner peace with code CALM10'),
  ben: d('knie: 2. davon heil: 1', 'knees: 2. working: 1'),
  silke: d('Schriftführerin, Echte Hände e. V. Führt die Schrift von Hand.', 'Secretary of the Real Hands Society. Minutes are taken by hand.'),
  bjoern: d('Tischler. 9,5 Finger, 0 Reklamationen.', 'Carpenter. 9.5 fingers, 0 complaints.'),
  jana: d('Fotografin. Hochzeiten, Taufen, Beweisfotos.', 'Photographer. Weddings, christenings, evidence.'),
  carsten: d('Übersetzt Anleitungen. Liest sie auch. Einer muss.', 'Translates manuals. Reads them, too. Somebody has to.'),
  aylin: d('Support. Vielen Dank, dass Sie mein Profil gewählt haben.', 'Support. Your visit to this profile is important to us.'),
  clara: d('Komponistin. Zuletzt: eine Warteschleife in F-Dur. Du kennst sie.', 'Composer. Latest work: hold music in F major. You know it.'),
  bernd: d('Prompt Engineer (Volkshochschule, 2 Abende)', 'Prompt engineer (evening class, 2 evenings)'),
  kilian: d('prompts > pinsel. kann auch pinsel. ok kann ich nicht', 'prompts > paintbrushes. also good with paintbrushes. ok no'),
  karl: d('Baujahr 1934. Eisenbahn 1:87. Linke Hand: 6 Finger, alle im Dienst.', 'Built in 1934. Model trains, 1:87. Left hand: 6 fingers, all on duty.'),
  detlef: d('Glaubt nichts. Auch das hier nicht.', 'Believes nothing. Including this.'),
  krause: d('Deutsch, Biologie, Geduld.', 'English, biology, patience.'),
  ralf: d('Zusteller. Kennt deine Nachbarn besser als du.', 'Postman. Knows your neighbours better than you do.'),
  baecker: d('Frische Brööht seit 1974. Schild seit 2023.', 'Fresh brööht since 1974. New sign since 2023.'),
  mieze: d('Katze. 4 Beine. Nachgezählt.', 'Cat. 4 legs. Checked twice.'),
  balu: d('Hund. Modell. Ohne Vertrag.', 'Dog. Model. No contract.'),
  rosa: d('🥀 jede rose war mal ein angebot', '🥀 every rose was once a special offer'),
  lenni: d('schläft mit offenem browser', 'sleeps with 41 tabs open'),
  dilara: d('poren: archiviert', 'pores: archived'),
  user: d('Ich bin ein Mensch. Ich mag [HOBBY] und [HOBBY].', 'I am a human. I enjoy [HOBBY] and [HOBBY].'),
}
const botBio = d('Ich bin zufällig ein echter Mensch. Ich mag Hunde, Kinder und weitere Beispiele.', 'I happen to be a real person. I like dogs, children and other examples.')
/** The people of the story write their own. Some of it depends on what the player has decided. */
const folkBio = (id: Folk): string => {
  const is = (beat: string, a: string) => decided(beat) === a
  switch (id) {
    case 'mama': return is('mama', 'ja') ? d('Mein Kind malt!!! ❤️ (Selber!)', 'My child paints!!! ❤️ (By hand!)') : is('mama', 'kai') ? d('Mein Kind kennt einen Daumen. Der malt.', 'My child knows a thumb. The thumb paints.') : d('Mutter. Sucht die Brille. Sie ist auf dem Kopf.', 'Mother. Looking for my glasses. They are on my head.')
    case 'horst': return is('horst', 'garnele') ? d('Angelt jetzt woanders. Da ist auch Wasser.', 'Fishing somewhere else now. There is water there, too.') : d('Karpfen. Mehr muss man nicht sagen. Doch: Spiegelkarpfen.', 'Carp. That says it all. Well: mirror carp.')
    case 'marlene': return d('Zeichnet. Trinkt den Kaffee kalt, seit er heiß war.', 'Draws things. Drinks her coffee cold, ever since it was hot.')
    case 'torben': return is('torben', 'einstellen') ? d('Neuer Job: Qualitätskontrolle. Bisher durchgefallen: alles.', 'New job: quality control. Passed so far: nothing.') : d('AI Slop.', 'AI slop.')
    case 'voss': return d('Investor. Vater von 3 Firmen. Bitte nur melden, wenn du brennst.', 'Investor. Father of 3 companies. Only write to me if you are on fire.')
    case 'rita': return is('rita', 'leer') ? d('Bürgermeisterin von Baggersee. Zurzeit ohne See.', 'Mayor of Little Puddle. Currently without a puddle.') : d('Bürgermeisterin von Baggersee. 1.204 Einwohner, 1 Ente.', 'Mayor of Little Puddle. Population 1,204 and 1 duck.')
    case 'nele': return d('Katzen von Hand. 4 Beine, auf Wunsch weniger.', 'Hand-drawn cats. 4 legs each, fewer on request.')
    case 'kevin': return is('kevin', 'schlafen') ? d('hat geschlafen. kann ich empfehlen', 'slept once. would recommend') : d('praktikum (keller). tageslicht: auf anfrage', 'internship (cellar). daylight on request')
    case 'oma': return d('Hier ist die Oma. Wer ist denn da?', 'This is Grandma. Who is there, please?')
    case 'kai': return d('Daumen. Folgt nur einer Person. Wirklich nur einer.', 'Thumb. Follows one person. Really just the one.')
  }
}
const pageBio = [
  d('Kunst mit ganz viel Herz. Impressum: folgt.', 'Art, straight from the heart. Contact details to follow.'),
  d('Schöne Momente 🌹 aus dem Leben von niemandem.', 'Beautiful moments 🌹 from nobody’s life.'),
  d('Oma liebt das. Oma wurde nicht gefragt.', 'Granny loves this. Granny was not asked.'),
  d('Wahnsinn!! Jeden Tag das Original. Von gestern.', 'Unbelievable!! The original, every day. From yesterday.'),
]

const num = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
/** Always the same for the same name, between 0 and 1. */
export const chance = (s: string) => ((num(s) * 2654435761) >>> 0) / 2 ** 32
/** Has this person gone outside in the meantime? The same people always leave first. */
export function gone(id: Id) {
  if (isFolk(id) || !isPerson(id) || id === 'renate' || id === 'user') return false
  return has('bots') || chance(id) > (game.online || everybody()) / everybody() + 0.02
}
export function card(id: Id): Card {
  if (id === 'me') return { id, name: tr('Du', 'You'), face: nobody, bio: '', kind: 'me' }
  if (isFolk(id)) {
    const p = (people as Record<string, readonly string[]>)[id]
    return { id, name: p && id !== 'mama' ? p[0] : folk[id].name, face: folk[id].face, or: p?.[1] ?? nobody, bio: folkBio(id), kind: 'folk' }
  }
  if (isPerson(id)) return { id, name: people[id][0], face: people[id][1], bio: bios[id] ?? '', kind: 'person', gone: gone(id) }
  if (id.startsWith('page:')) return { id, name: pages[+id.slice(5)][0], face: pages[+id.slice(5)][1], bio: pageBio[+id.slice(5)], kind: 'page' }
  if (id.startsWith('clip:')) return { id, name: stars[+id.slice(5)][0], face: `/clip/${actors[+id.slice(5)]}-rede.webp`, bio: stars[+id.slice(5)][1], kind: 'page' }
  return { id, name: id, face: '/img/bot.webp', bio: botBio, kind: 'bot' }
}
/** "who|text" for everybody, also for those who only exist in the messages. A leading ">" answers the comment before. */
export function says(line: string): Voice {
  const [w, text] = line.split('|')
  const id = w.replace('>', '')
  return isPerson(id) ? read(line) : { name: card(id).name, face: card(id).face, text, reply: w.startsWith('>') }
}
/** Finds out whose name this is. */
export function idOf(name: string): Id {
  const k = Object.keys(people).find((w) => people[w as Who][0] === name)
  if (k) return k
  const s = stars.findIndex((x) => x[0] === name)
  if (s >= 0) return `clip:${s}`
  const p = pages.findIndex((x) => x[0] === name)
  return p < 0 ? (name === tr('Du', 'You') ? 'me' : name) : `page:${p}`
}
/** Everybody who may still be here, story first. */
export const everyone = () => [...(Object.keys(folk) as Id[]), ...Object.keys(people).filter((w) => !isFolk(w))]
export const bots = botNames

export const allPics = () => {
  const open = (['augen', 'finger', 'nudel', 'kram', 'garnele', 'brei'] as const).filter((e) => e === 'augen' || has(e === 'finger' ? 'finger1' : e === 'brei' ? 'futter' : e))
  return open.flatMap((e) => eras[e])
}
const own: Partial<Record<Who, string[]>> = {
  udo: ['/img/udo.webp'], horst: ['/web/h0.webp'], bjoern: ['/web/h7.webp', '/img/hand1.webp'], christel: ['/web/h3.webp', '/web/h3.webp', '/web/h3.webp'], karl: ['/web/h2.webp'], krause: ['/web/h1.webp'], alois: ['/web/h4.webp', '/pic/1-2.webp'], waldi: ['/web/h5.webp', '/pic/1-10.webp'], manfred: ['/web/h6.webp', '/web/h6.webp'], mieze: ['/web/h8.webp', '/img/cat.webp'], renate: ['/img/x-oma-garnele.webp', '/pic/4-0.webp', '/pic/4-7.webp'], detlef: ['/img/fenster.webp', '/img/fenster.webp'], inge: ['/img/fruehstueck.webp'], lenni: ['/img/katze4.webp'], dilara: ['/img/selfie.webp'], jason: ['/img/keynote.webp', '/img/ceo.webp'], leon: ['/pic/k-8.webp'], baecker: ['/pic/2-7.webp', '/img/broetchen.webp'],
}
const scene = (s: string) => `/scene/story-${s}.webp`
const folkPics: Record<Folk, string[]> = {
  mama: ['mama-kuchen', 'mama-knie'].map(scene),
  horst: [...['horst-karpfen', 'horst-see', 'horst-stuhl'].map(scene), '/web/h0.webp'],
  marlene: ['marlene-tisch', 'marlene-hand'].map(scene),
  torben: [...['torben-setup', 'torben-draussen'].map(scene), '/video/torben.webp'],
  voss: [...['voss-yacht', 'voss-buch'].map(scene), '/img/keynote.webp'],
  rita: ['rita-teich', 'rita-band'].map(scene),
  nele: ['nele-katze'].map(scene),
  kevin: ['kevin-server', 'kevin-mittag'].map(scene),
  oma: [scene('oma-telefon'), '/img/omabox.webp'],
  kai: ['kai-spiegel', 'kai-gym', 'kai-essen', 'kai-urlaub', 'kai-nacht'].map(scene),
}
/** The nth of the clips nobody has ordered. */
export const still = (n: number) => clipAt(n % 120).src

export function pics(id: Id): string[] {
  if (isFolk(id)) return folkPics[id]
  if (id.startsWith('clip:')) return acts.map((x) => `/clip/${actors[+id.slice(5)]}-${x}.webp`)
  const c = card(id)
  if (c.kind === 'bot') return Array.from({ length: 9 }, (_, i) => scene(`bot-${(i % 3) + 1}`))
  const mine = isPerson(id) ? [...(own[id] ?? []), ...Object.keys(captions).filter((s) => captions[s].startsWith(id + '|'))] : []
  const all = allPics()
  const from = Math.floor(chance(id) * all.length)
  while (mine.length < 6) mine.push(all[(from + mine.length * 5) % all.length].src)
  return mine
}
/** Shrimps do not stop at people. */
