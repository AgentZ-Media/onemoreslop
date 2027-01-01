// 12 actors, 10 things to do: 120 clips nobody has ordered. What is written under them is put together the same way.
import { tr } from '../lang'

export const actors = ['oma', 'katze', 'baby', 'taube', 'garnele', 'nonne', 'horst', 'muskel', 'astro', 'karpfen', 'ritter', 'zahnarzt'] as const
export const acts = ['nudeln', 'tanz', 'turm', 'pilot', 'regen', 'welpe', 'kaktus', 'schnecke', 'rede', 'seife'] as const
export type Clip = { src: string; actor: number; act: number }
export const clipAt = (n: number): Clip => ({ src: `/clip/${actors[n % 12]}-${acts[Math.floor(n / 12) % 10]}.webp`, actor: n % 12, act: Math.floor(n / 12) % 10 })
export const clipOf = (src: string): Clip => {
  const [a, b] = src.replace(/^.*\/|\.webp$/g, '').split('-')
  return { src, actor: Math.max(0, actors.indexOf(a as never)), act: Math.max(0, acts.indexOf(b as never)) }
}

/** The people in them have accounts as well. [name, bio] */
export const stars = tr<[string, string][]>([
  ['Oma ohne Bremse', '94. Neue Hüfte, alte Ideen.'],
  ['Katze GmbH', 'Geschäftsführerin. Termine nur auf dem Karton.'],
  ['Baby (selbstständig)', 'Seit 7 Monaten im Geschäft.'],
  ['Taube Ralf', 'War mal auf deinem Balkon. Du erinnerst dich.'],
  ['Garnele Offiziell', '10 Beine, 1 Traum.'],
  ['Schwester Agathe', 'Beten, dann posten.'],
  ['Horst (nicht echt)', 'Der echte Horst weiß davon nichts. Bitte so lassen.'],
  ['Muskel Marco', 'Trinkt nur Wasser mit Ecken.'],
  ['Astro Andi', 'War noch nie oben. Hat aber den Anzug.'],
  ['Karpfen im Sakko', 'Unternehmer. Atmet privat unter Wasser.'],
  ['Ritter Kunibert', 'Sattel, Schwert, Steuererklärung.'],
  ['Dr. Lächel', 'Zahnarzt. Hört nicht auf zu lächeln. Kann nicht.'],
], [
  ['Granny No Brakes', '94. New hip, old ideas.'],
  ['Cat Ltd', 'Managing director. Meetings on the cardboard box only.'],
  ['Baby (self-employed)', '7 months in the business.'],
  ['Pigeon Ralph', 'Was on your balcony once. You remember.'],
  ['Official Shrimp', '10 legs, 1 dream.'],
  ['Sister Agatha', 'Pray, then post.'],
  ['Horst (not real)', 'The real Horst has no idea. Let’s keep it that way.'],
  ['Muscle Marco', 'Only drinks water with edges.'],
  ['Astro Andy', 'Has never been up there. Owns the suit, though.'],
  ['Carp in a Blazer', 'Entrepreneur. Breathes underwater in his free time.'],
  ['Sir Kenneth', 'Saddle, sword, tax return.'],
  ['Dr Grin', 'Dentist. Never stops smiling. Cannot.'],
])
/** For a sentence: who it is. */
export const short = tr(['Oma', 'Die Katze', 'Das Baby', 'Ralf', 'Die Garnele', 'Schwester Agathe', 'Horst', 'Marco', 'Andi', 'Der Karpfen', 'Der Ritter', 'Der Zahnarzt'], ['Granny', 'The cat', 'The baby', 'Ralph', 'The shrimp', 'Sister Agatha', 'Horst', 'Marco', 'Andy', 'The carp', 'The knight', 'The dentist'])
/** What it is called where one can choose it. */
export const deeds = tr(['isst Nudeln', 'tanzt im Klopapier', 'springt vom 10er', 'fliegt durch ein Gewitter', 'weint im Regen', 'rettet einen Welpen', 'heiratet einen Kaktus', 'reitet eine Schnecke', 'schimpft vor der UNO', 'schneidet Seife'], ['eats noodles', 'dances in the toilet paper', 'jumps off the high board', 'flies through a storm', 'cries in the rain', 'rescues a puppy', 'marries a cactus', 'rides a snail', 'shouts at the UN', 'cuts soap'])
const under = tr<string[][]>([
  ['{a} hat gesagt, nur eine Gabel.', 'Teil 212 von: {a} isst, bis das Video endet', 'POV: {a} hat deine Portion gesehen'],
  ['Gang 4. {a} hat 3-lagig gefunden.', '{a} im Klopapier, weil das Leben kurz ist', 'Der Filialleiter klatscht. Er hat keine Wahl.'],
  ['{a} springt. Der Bademeister guckt weg.', '9,8. Das Wasser war überrascht.', 'Und dann hat {a} „Arschbombe“ gesagt'],
  ['{a} hat noch nie geflogen. Bitte anschnallen.', 'Alle Lampen sind rot. {a} mag Rot.', 'Hier spricht {a}. Rechts sehen Sie auch nichts.'],
  ['{a} weint. Kamera 2 bitte näher.', 'Keiner hat gefragt. {a} erzählt es trotzdem.', 'Wenn der Bus gerade weg ist'],
  ['{a} rettet einen Welpen. Den 9. heute.', 'Der Welpe steht unter Vertrag', 'Im Hintergrund: der Welpe von gestern, noch nass'],
  ['{a} und Karl-Heinz, für immer', 'Bitte nicht umarmen', 'Die Schwiegermutter ist eine Palme'],
  ['{a} kommt. Bitte 3 Stunden Geduld.', '0 auf 100 in ist egal', 'Tempo 30? Gern irgendwann.'],
  ['{a} sagt es jetzt allen. Niemand weiß, was.', 'Die UNO hat {a} gehört und möchte gern nach Hause', '12 Minuten Applaus. Die Tür klemmt.'],
  ['Zum Einschlafen. {a} schläft nie.', '{a} schneidet Seife, bis du ruhig bist', 'Bitte nicht essen. {a} hat schon.'],
], [
  ['{a} said just one forkful.', 'Part 212 of: {a} eats until the video ends', 'POV: {a} has seen your plate'],
  ['Aisle 4. {a} found the 3-ply.', '{a} in the toilet paper, because life is short', 'The store manager is clapping. He has no choice.'],
  ['{a} jumps. The lifeguard looks away.', '9.8. The water was surprised.', 'And then {a} yelled “cannonball”'],
  ['{a} has never flown before. Buckle up.', 'All the lights are red. {a} likes red.', '{a} speaking. On your right, more nothing.'],
  ['{a} is crying. Camera 2, closer please.', 'Nobody asked. {a} is telling us anyway.', 'When the bus has just left'],
  ['{a} rescues a puppy. The 9th today.', 'The puppy has an agent', 'In the background: yesterday’s puppy, still wet'],
  ['{a} and Kevin, forever', 'Please do not hug', 'The mother-in-law is a palm tree'],
  ['{a} is on the way. Please allow 3 hours.', '0 to 60 in who cares', 'Speed limit? Happy to, one day.'],
  ['{a} is finally telling everybody. Nobody knows what.', 'The UN has heard {a} and would like to go home', '12 minutes of applause. The door is stuck.'],
  ['Helps you sleep. {a} never sleeps.', '{a} cuts soap until you are calm', 'Please do not eat. {a} already did.'],
])
export const captionOf = (c: Clip, n = 0) => {
  const text = under[c.act][n % 3]
  const name = short[c.actor]
  const first = /(^|[.:] )\{a\}/.test(text)
  return text.replace('{a}', first ? name : name.replace(/^(Der|Die|Das|The) /, (x) => x.toLowerCase()))
}
const says = tr<string[][]>([
  ['ich habe jetzt auch hunger und angst', 'wem gehört die 3. hand', 'die nudel gewinnt', 'mama|Bitte ein Lätzchen.'],
  ['klopapier war im angebot, verstehe ich', 'der hintergrund tanzt auch', 'baecker|Bei uns darf man das nicht.'],
  ['wer hat das wasser gefragt', 'die haltung!!', 'uwe|Schöner Bauch. Sauber eingetaucht.', 'hat jemand gezählt wie viele beine'],
  ['ich saß in reihe 12', 'der knopf links ist für kaffee', 'jochen|Bei Sturm bleibt man im Hafen.'],
  ['same', 'ich fühle das und ich weiß nicht warum', 'rosa|bin ich 🥀', 'das ist der parkplatz vom baumarkt'],
  ['der welpe hat 5 pfoten. egal. rettet ihn', 'der hubschrauber filmt nur', 'waldi|Danke. Ein Kollege.'],
  ['ich hab geweint. und mich gestochen', 'wer sitzt da in reihe 2. ist das ein ast', 'gisela|Ich hätte auch gern so einen. Er hört zu.'],
  ['ich stehe dahinter im stau. seit montag', 'die schnecke lächelt weil sie bezahlt wird', 'rolf|Wie viel PS?'],
  ['ich hab nichts verstanden aber ich bin dafür', 'der mann hinten schläft', 'torben|AI Slop.'],
  ['ASMR aber ich hab angst', 'ich hab reingebissen', 'mama|Hände waschen nicht vergessen. Ach so.'],
], [
  ['now i am hungry and scared', 'whose is the 3rd hand', 'the noodle is winning', 'mama|A bib, please.'],
  ['toilet paper was on offer, i get it', 'the background is dancing as well', 'baecker|You can’t do that in our shop.'],
  ['who asked the water', 'the posture!!', 'uwe|Lovely belly. Clean entry.', 'did anybody count the legs'],
  ['i was in row 12', 'the button on the left is for coffee', 'jochen|In a storm you stay in the harbour.'],
  ['same', 'i feel this and i do not know why', 'rosa|literally me 🥀', 'that is the car park of the hardware store'],
  ['the puppy has 5 paws. whatever. save him', 'the helicopter is only filming', 'waldi|Thank you. A colleague.'],
  ['i cried. and got pricked', 'who is that in row 2. is that a branch', 'gisela|I would like one, too. It listens.'],
  ['i am stuck behind them. since monday', 'the snail is smiling because it gets paid', 'rolf|How many horsepower?'],
  ['did not understand a word but i am in favour', 'the man at the back is asleep', 'torben|AI slop.'],
  ['ASMR but i am scared', 'i took a bite', 'mama|Remember to wash your hands. Oh. Right.'],
])
export const saysOf = (c: Clip) => says[c.act]
const sounds = tr(['Schlürfen (langsam)', 'Klopapier-Remix', 'PLATSCH 2', 'Bitte anschnallen', 'Trauriges Klavier, zu laut', 'Heldenhafter Hund', 'Ja, ich will (Stachel-Version)', 'Schleim auf Asphalt', 'Sehr laute Rede', 'Schnipp'], ['Slurping (slow)', 'Toilet Paper Remix', 'SPLASH 2', 'Fasten Your Seatbelts', 'Sad Piano, Too Loud', 'Heroic Dog', 'I Do (Prickly Version)', 'Slime on Asphalt', 'Very Loud Speech', 'Snip'])
export const soundOf = (c: Clip) => sounds[c.act]
