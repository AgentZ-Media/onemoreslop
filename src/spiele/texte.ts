// What Kai says, builds and sells. Orders are made of two ingredients: a kind of game and something that is wrong with it.
import { tr } from '../lang'
import type { Mood } from './stage'

export type Kind = {
  id: string
  /** The kind of game, as somebody would order it. */
  name: string
  /** What stands on the box, one entry per line. */
  title: string[]
  color: string
  /** Which little game tests it. */
  play: string
  /** Shown until the real cover has arrived. */
  spare: string
  steps: string[]
  reviews: string[]
}
const kind = (id: string, play: string, color: string, spare: string, name: [string, string], title: [string, string], steps: [string[], string[]], reviews: [string[], string[]]): Kind => ({ id, play, color, spare, name: tr(...name), title: tr(...title).split('|'), steps: tr(...steps), reviews: tr(...reviews) })
export const kinds: Kind[] = [
  kind('bus', 'bus', '#e8a900', '/clip/horst-pilot.webp', ['Bus-Simulator', 'Bus simulator'], ['Linie 9', 'Route 9'], [['Räder modelliert. Es sind Beine.', 'Fahrplan geschrieben. In Reimform.', 'Bremse vergessen.'], ['Wheels modelled. They are legs.', 'Timetable written. It rhymes.', 'Brakes forgotten.']], [['Bin seit 3 Tagen im Bus. Komme nicht raus. Schön hier.', 'Der Bus hat mich gegrüßt.'], ['Been on the bus for 3 days. The doors are decorative.', 'The bus said hello first.']]),
  kind('angeln', 'karpfen', '#1f7a8c', '/clip/karpfen-welpe.webp', ['Angelspiel', 'Fishing game'], ['Karpfen|Royale', 'Carp|Royale'], [['Wasser eingefüllt. Der PC ist nass.', 'Karpfen fotografiert. Er hat gelächelt.', '99 Angler springen aus einem Flugzeug.'], ['Added water. The PC is wet.', 'Photographed the carp. It smiled.', '99 anglers jump out of a plane.']], [['Der Karpfen hat MICH freigelassen.', 'Endlich ein Fisch mit Jackett.'], ['The carp released ME.', 'Finally, a fish that dresses properly.']]),
  kind('steuer', 'drache', '#4d7a45', '/clip/ritter-rede.webp', ['Steuer-Abenteuer', 'Tax adventure'], ['Dark|Steuer', 'Dark|Taxes'], [['Drachen gezeichnet. Er ist absetzbar.', 'Endgegner: ein Umschlag.', 'Schatz versteckt. In Anlage KAP.'], ['Drew a dragon. It is deductible.', 'Final boss: an envelope.', 'Hid the treasure on page 4 of a form.']], [['Nach 40 Stunden bekam ich 11 € zurück. Echt.', 'Mein Steuerberater ist Level 60.'], ['After 40 hours I got an $11 refund. A real one.', 'My accountant is level 60.']]),
  kind('farm', 'zieh', '#b5532a', '/clip/oma-kaktus.webp', ['Bauernhof-Spiel', 'Farming game'], ['Gemüse|sieht dich', 'The Crops|Can See'], [['Möhren gepflanzt. Sie haben Gesichter.', 'Ernte programmiert. Sie schreien.', 'Schreien leiser gestellt.'], ['Planted carrots. They have faces.', 'Coded the harvest. They scream.', 'Turned the screaming down.']], [['Ich konnte die Möhre nicht ziehen. Sie heißt Frank.', 'Meine Tochter isst jetzt kein Gemüse mehr. Danke.'], ['Could not pull the carrot. His name is Frank.', 'My daughter has stopped eating vegetables. Thanks.']]),
  kind('rennen', 'tutorial', '#d2432a', '/clip/oma-schnecke.webp', ['Rollator-Rennen', 'Walker racing'], ['Rollator|GT', 'Walker|GT'], [['Omas eingebaut. Sie wollen Kuchen.', 'Driften erlaubt. Hüfte sagt nein.', 'Ziellinie vergessen. Sie fahren noch.'], ['Installed the grandmas. They want cake.', 'Enabled drifting. Hips said no.', 'Forgot the finish line. They are still going.']], [['Runde 1 dauert 4 Stunden. Man spürt jede Kurve.', 'Meine Oma hat mich überholt. Die echte.'], ['Lap 1 takes 4 hours. You feel every corner.', 'My grandma overtook me. My actual grandma.']]),
  kind('zombie', 'zombie', '#5c7f3a', '/clip/zahnarzt-regen.webp', ['Zombie-Spiel', 'Zombie game'], ['Guten Tag|der Toten', 'Good Day|of the Dead'], [['Zombies erstellt. Sie klopfen an.', 'Waffe entfernt. War unhöflich.', 'Namensschilder gedruckt.'], ['Created zombies. They knock first.', 'Removed the weapon. It was rude.', 'Printed the name tags.']], [['Uwe hat mir beim Umzug geholfen. Uwe ist tot.', 'Gruseliger als meine Kollegen. Knapp.'], ['Uwe helped me move house. Uwe is dead.', 'Scarier than my colleagues. Just.']]),
  kind('garnele', 'garnele', '#c23a5a', '/clip/garnele-welpe.webp', ['Dating-Spiel', 'Dating game'], ['Garnele|sucht Meer', 'Plenty|of Shrimp'], [['Garnele rasiert. Warum auch immer.', 'Gefühle eingebaut: 2 Stück.', 'Sonnenuntergang auf Dauerbetrieb.'], ['Shaved the shrimp. Do not ask.', 'Added feelings: 2 of them.', 'Set the sunset to permanent.']], [['Wir heiraten im Mai.', 'Er hat mich nach 1 Date geghostet. Eine GARNELE.'], ['We are getting married in May.', 'Ghosted after 1 date. By a SHRIMP.']]),
  kind('burg', 'torben', '#a8763a', '/clip/ritter-kaktus.webp', ['Strategiespiel', 'Strategy game'], ['Brotburg', 'Breadcastle'], [['Burg gebacken. 40 Minuten, Umluft.', 'Gänse bewaffnet. Sie waren es schon.', 'Diplomatie: alle essen die Burg.'], ['Baked the castle. 40 minutes, fan oven.', 'Armed the geese. They already were.', 'Diplomacy: everyone eats the castle.']], [['Tag 9 der Belagerung. Die Mauer ist trocken.', 'Verloren gegen Gänse. Wie im echten Leben.'], ['Day 9 of the siege. The wall has gone stale.', 'Lost to geese. True to life.']]),
  kind('kueche', 'nudel', '#e0672a', '/clip/muskel-nudeln.webp', ['Kochspiel', 'Cooking game'], ['1 Koch,|9 Arme', 'Too Many|Arms'], [['Koch erstellt. 9 Arme, 1 Löffel.', 'Nudeln angezündet. Für das Licht.', 'Rezept: Nudel, Feuer, Nudel.'], ['Created the chef. 9 arms, 1 spoon.', 'Set fire to the noodles. For the lighting.', 'Recipe: noodle, fire, noodle.']], [['Das Spiel hat mich angeschrien, bis ich gut war.', 'Meine Küche brennt. 5 Sterne.'], ['It shouted at me until I was good.', 'My actual kitchen is on fire. 5 stars.']]),
  kind('wueste', 'laden', '#cf9a4a', '/clip/astro-schnecke.webp', ['Open-World-Spiel', 'Open world game'], ['Weit und|leer', 'Vast and|Empty'], [['Welt gebaut: 400 km². Inhalt folgt.', 'Strauß eingebaut. Er sucht auch was.', 'Karte gezeichnet. Sie ist beige.'], ['Built the world: 400 km². Contents to follow.', 'Added an ostrich. It is looking, too.', 'Drew the map. It is beige.']], [['Nach 6 Stunden einen Stein gefunden. Gänsehaut.', 'So viel Freiheit. So wenig dafür.'], ['Found a rock after 6 hours. Goosebumps.', 'You can go anywhere. There is no anywhere.']]),
  kind('puzzle', 'puzzle', '#5a63b0', '/clip/baby-seife.webp', ['Puzzle', 'Jigsaw'], ['1 Teil', '1 Piece'], [['1.000 Teile bestellt. 1 geliefert.', 'Teil geschliffen. Passt schlechter.', 'Lösung entfernt. War zu leicht.'], ['Ordered 1,000 pieces. Got 1.', 'Sanded the piece. Fits worse.', 'Removed the solution. Too easy.']], [['Ich habe geweint. Dann das Kind. Dann das Teil.', 'Seit Januar dabei. 0 %.'], ['I cried. Then the child. Then the piece.', 'Started in January. 0% complete.']]),
  kind('fussball', 'ball', '#2f7d4a', '/clip/muskel-tanz.webp', ['Fußballspiel', 'Football game'], ['Angstball|27', 'Scared|Ball 27'], [['Spieler erstellt. 3 Beine, 2 links.', 'Ball hat jetzt Gefühle.', 'Schiedsrichter ist auch der Ball.'], ['Created the player. 3 legs, 2 left ones.', 'The ball has feelings now.', 'The referee is also the ball.']], [['Der Ball hat mich angesehen. Ich spiele jetzt Schach.', 'Wie letztes Jahr. Nur mit 27.'], ['The ball looked at me. I play chess now.', 'Same as last year, but with a 27.']]),
  kind('horror', 'lampe', '#6b4a2f', '/pic/augen-lampe.webp', ['Horrorspiel', 'Horror game'], ['Lampe', 'Lamp'], [['Möbelhaus gebaut. Ohne Ausgang.', 'Lampe hat ein Gesicht. War ein Versehen.', 'Hotdogs für 1 € am Ende.'], ['Built a furniture store. No exit.', 'The lamp has a face. That was an accident.', 'Added $1 hot dogs at the end.']], [['Habe jetzt überall Deckenlicht.', 'Sie steht im Flur. Ich habe keine Lampe.'], ['I only use ceiling lights now.', 'She is in my hallway. I do not own a lamp.']]),
  kind('raum', 'schwerkraft', '#34407a', '/clip/taube-pilot.webp', ['Weltraumspiel', 'Space game'], ['Brötchen-|krieg', 'Bread|Wars'], [['Taube befördert: Kapitänin.', 'Laser durch Brötchen ersetzt.', 'Schwerkraft ist noch in der Post.'], ['Promoted a pigeon to captain.', 'Replaced lasers with bread rolls.', 'Gravity is still in the mail.']], [['Im Weltraum hört dich niemand kauen.', 'Die Taube hat mehr Tiefe als mein Ex.'], ['In space, no one can hear you chew.', 'The pigeon has more depth than my ex.']]),
  kind('tanz', 'tanz', '#a03a86', '/clip/katze-tanz.webp', ['Tanzspiel', 'Dancing game'], ['Tanz,|Bäcker!', 'Dance,|Baker!'], [['Skelett tanzt. Es war mal ein Bäcker.', 'Musik: 1 Ton, dafür lange.', 'Pferd besteht auf Glitzer.'], ['The skeleton dances. It used to be a baker.', 'Music: 1 note, but a long one.', 'The horse insists on glitter.']], [['Mein Knie ist jetzt auch im Spiel.', 'Das Pferd hat gewonnen. Es gewinnt immer.'], ['My knee is in the game now, too.', 'The horse won. The horse always wins.']]),
  kind('teil9', 'knopf', '#8a2f22', '/clip/muskel-rede.webp', ['Actionspiel', 'Action game'], ['Harter Typ', 'Tough Guy'], [['Held erstellt. Er will nach Hause.', 'Explosion eingebaut. Er dreht sich nicht um.', 'Drehbuch: „Nein!“'], ['Created the hero. He wants to go home.', 'Added an explosion. He does not turn around.', 'Script: “No!”']], [['Er guckt die ganze Zeit auf die Uhr. Ich auch.', 'Man merkt, dass er 3 Kinder hat.'], ['He keeps checking his watch. So did I.', 'You can tell he has 3 kids.']]),
]
export const kindOf = (id: string) => kinds.find((k) => k.id === id) ?? kinds[0]

export type Twist = { id: string; name: string; mood: Mood; step: string; review: string }
const twist = (id: string, mood: Mood, name: [string, string], step: [string, string], review: [string, string]): Twist => ({ id, mood, name: tr(...name), step: tr(...step), review: tr(...review) })
export const twists: Twist[] = [
  twist('traurig', 'regen', ['aber traurig', 'but sad'], ['Regen eingeschaltet. Innen.', 'Turned on the rain. Indoors.'], ['Habe geweint, bevor es geladen war.', 'Cried before it had finished loading.']),
  twist('dunkel', 'dunkel', ['aber dunkel', 'in the dark'], ['Licht ausgemacht. Spart Grafik.', 'Switched the light off. Saves graphics.'], ['Sieht bestimmt toll aus.', 'I bet it looks great.']),
  twist('wasser', 'wasser', ['unter Wasser', 'underwater'], ['Alles geflutet. Auch die Musik.', 'Flooded everything. The music as well.'], ['Handbuch ist aufgeweicht.', 'The manual has gone soggy.']),
  twist('oma', 'oma', ['mit Oma', 'with Grandma'], ['Oma angerufen. Sie ist schon da.', 'Rang Grandma. She was already here.'], ['Die Oma hat gefragt, ob ich esse.', 'Grandma asked if I am eating enough.']),
  twist('werbung', 'werbung', ['mit Werbung', 'with ads'], ['Werbung eingebaut. Spiel verschoben.', 'Added the ads. Moved the game.'], ['Habe jetzt 3 Nasen bestellt.', 'I have ordered 3 noses.']),
  twist('montag', 'grau', ['nur montags', 'only on Mondays'], ['Farbe entfernt. Es ist Montag.', 'Removed the colour. It is Monday.'], ['Läuft. Aber mit Widerwillen.', 'It runs. Reluctantly.']),
  twist('gefuehl', 'herz', ['mit Gefühlen', 'with feelings'], ['Lippen verteilt. Gleichmäßig.', 'Spread the lips. Evenly.'], ['Das Menü hat mich umarmt.', 'The menu hugged me.']),
  twist('schnee', 'schnee', ['im Schnee', 'in the snow'], ['Schnee ist Zucker. Hält besser.', 'The snow is sugar. Holds better.'], ['Meine Finger sind kalt. Im Spiel auch.', 'My fingers are cold. In the game as well.']),
  twist('ehrlich', '', ['aber ehrlich', 'but honest'], ['Spiel sagt jetzt, was es denkt.', 'The game now says what it thinks.'], ['Es sagt, ich spiele schlecht. Stimmt.', 'It told me I am bad at this. Fair.']),
  twist('boden', '', ['ohne Boden', 'without a floor'], ['Boden weggelassen. Merkt keiner.', 'Left out the floor. Nobody will notice.'], ['Falle seit Dienstag.', 'Have been falling since Tuesday.']),
  twist('zahn', '', ['für Zahnärzte', 'for dentists'], ['Alles hat jetzt Zähne.', 'Everything has teeth now.'], ['Als Zahnarzt: endlich.', 'As a dentist: finally.']),
  twist('hand', '', ['mit 400 Händen', 'with 400 hands'], ['Hände verdoppelt. Und noch mal.', 'Doubled the hands. And again.'], ['Wurde aus Versehen beklatscht.', 'Got a round of applause by accident.']),
  twist('beamte', '', ['nur mit Termin', 'by appointment'], ['Startknopf braucht eine Nummer.', 'The start button takes a number.'], ['Termin zum Spielen: 14. März.', 'My slot to play is March 14.']),
  twist('leise', '', ['aber leise', 'but quietly'], ['Explosionen flüstern jetzt.', 'The explosions whisper now.'], ['pst', 'shh']),
  twist('wahr', '', ['nach wahrer Begebenheit', 'based on a true story'], ['Zeugen befragt. Es war Kai.', 'Interviewed a witness. It was Kai.'], ['Ich war dabei. So war es nicht.', 'I was there. It was not like this.']),
  twist('bio', '', ['aus biologischem Anbau', 'organic'], ['Pixel von glücklichen Hühnern.', 'Pixels from happy chickens.'], ['Hat nach 3 Tagen gerochen.', 'Started to smell after 3 days.']),
]
export const twistOf = (id: string) => twists.find((t) => t.id === id) ?? twists[0]

/** What is printed on part 2 and everything after. */
export const parts = tr(
  ['', '', 'Noch mal', 'Jetzt mit Boden', 'Doch ohne Boden', 'Der Boden schlägt zurück', 'Wie der Boden entstand', 'Der Boden im All', 'Das vorletzte Ende', 'Er ist müde', 'Die Familie', 'Das Ende, Hälfte 1', 'Das Ende, Hälfte 3', 'Das war nicht das Ende', 'Nur das Menü', 'Der Ladebildschirm', 'Die Verpackung', 'Eine Quittung'],
  ['', '', 'Again', 'Now with Floor', 'Floor Removed', 'The Floor Strikes Back', 'Rise of the Floor', 'Floor in Space', 'The Second to Last End', 'He Is Tired', 'Family', 'The End, Half 1', 'The End, Half 3', 'That Was Not the End', 'Just the Menu', 'The Loading Screen', 'The Packaging', 'A Receipt'],
)
export const partName = (n: number) => (n < 2 ? '' : `${tr('Teil', 'Part')} ${n}: ${parts[n] ?? parts[2 + ((n * 7) % 16)]}`)

export const steps = tr(
  ['Idee geklaut. Von mir.', 'Fehler gezählt. Ich kann nur bis 99.', 'Physik nachgeschlagen. War ausgeliehen.', 'Getestet: startet manchmal.', 'Speicherstand gelöscht. Zur Übung.', 'Startbildschirm: 9 GB.', 'Dialoge geschrieben: „Hm.“', 'Nase poliert.', 'Handbuch weggelassen. Liest keiner.', 'Hauptfigur dreht sich nur nach links.', 'Tür eingebaut. Sie führt zur Tür.', 'Alle Bäume heißen jetzt Baum.'],
  ['Stole an idea. From myself.', 'Counted the bugs. I can only count to 99.', 'Looked up physics. It was on loan.', 'Tested it: starts sometimes.', 'Deleted your save file. For practice.', 'Title screen: 9 GB.', 'Wrote the dialogue: “Hm.”', 'Polished a nose.', 'Skipped the manual. Nobody reads it.', 'The hero can only turn left.', 'Added a door. It leads to the door.', 'All trees are now called Tree.'],
)
export const good = tr(
  ['Lief nicht. 5 Sterne.', 'Nach 2 Minuten durch. Bestes Spiel des Jahrzehnts.', 'Mein Hund mag die Musik.', 'Endlich mal was mit Tiefgang. Bin durch den Boden gefallen.', 'Grafikkarte weg. Spaß da.', 'Habe Urlaub genommen.', 'Kein Vergleich zu Teil 1. Kenne Teil 1 nicht.', 'Das Menü allein war den Preis wert.', 'Habe es 2-mal gekauft. Aus Versehen. Würde wieder.', 'Super Ladebalken.'],
  ['Did not start. 5 stars.', 'Finished in 2 minutes. Game of the decade.', 'My dog likes the music.', 'Finally something with depth. Fell through the floor.', 'Lost a graphics card. Gained a friend.', 'Took a week off work for this.', 'So much better than part 1. Have not played part 1.', 'The menu alone was worth it.', 'Bought it twice. By accident. Would do it again.', 'Great loading bar.'],
)
export const bad = tr(
  ['Das ist kein Fehler, das ist Kunst.', 'Bin gestorben. In den Einstellungen.', '1 Stern. Der Stern ist auch kaputt.', 'Man kann es nicht beenden. Weder das Spiel noch den Rechner.', 'Mein Charakter ist jetzt eine Tür.', 'Ich wollte Kaffeefilter bewerten.', 'Hat meinen Drucker gestartet.', 'Verloren, bevor ich dran war.'],
  ['Not a bug. It is art.', 'I died. In the settings.', '1 star. The star is broken, too.', 'You cannot quit. Neither the game nor the computer.', 'My character is a door now.', 'I wanted to review coffee filters.', 'It turned my printer on.', 'Lost before it was my turn.'],
)
export const people = [['/faces/1.webp', 'Jonas'], ['/faces/5.webp', 'Mei'], ['/faces/7.webp', 'Lukas'], ['/faces/9.webp', 'Alois'], ['/faces/11.webp', 'Clara'], ['/faces/13.webp', 'Jens'], ['/faces/15.webp', 'Amir'], ['/crowd/a1.webp', 'Biggi'], ['/crowd/a2.webp', 'Rudi'], ['/crowd/a6.webp', 'Dieter'], ['/crowd/a8.webp', 'Klaus'], ['/crowd/a10.webp', 'Waldi'], ['/crowd/b1.webp', 'Enzo'], ['/crowd/b7.webp', 'Finn'], ['/crowd/b2.webp', 'Lara'], ['/faces/2.webp', 'Miez']]

export const patches = tr(
  ['Fehler entfernt. Neue Fehler hinzugefügt.', 'Der Boden ist jetzt unten.', 'Die Kuh kann nicht mehr fliegen. Sie ist traurig.', 'Ladezeit verdoppelt. War zu schnell zum Lesen.', 'Gegner heißen jetzt Kunden.', '40 GB leere Ordner ergänzt.', 'Absturz hat jetzt Musik.', 'Hände: von 6 auf 5 Finger. Die 6. Finger sind im Shop.', 'Tür repariert. Dahinter war nichts. Tür wieder kaputt gemacht.', 'Stabilität verbessert. Bitte nicht anfassen.', 'Wir haben euch gehört. Mikrofon ist jetzt aus.', 'Katze behoben.'],
  ['Removed bugs. Added new bugs.', 'The floor is now below you.', 'The cow can no longer fly. She is upset.', 'Doubled the loading time. People could not read that fast.', 'Enemies are now called customers.', 'Added 40 GB of empty folders.', 'Crashes now have music.', 'Hands: from 6 fingers to 5. The 6th is in the shop.', 'Fixed the door. There was nothing behind it. Broke the door again.', 'Improved stability. Please do not touch.', 'We heard you. The microphone is off now.', 'Fixed the cat.'],
)
/** Threads in the forum: a title, then answers, each as name|text. */
export const threads = tr(
  [
    ['Wie komme ich durch die erste Tür?', 'Dieter|Welche Tür?', 'Jens|Es gibt keine Tür.', 'Dieter|Ich bin seit Montag in der Tür.', 'Kai|Danke für die Idee. Tür kommt in Teil 2.'],
    ['Geheimes Level gefunden!!', 'Finn|Wenn man 3-mal stirbt, sieht man den Schreibtisch.', 'Klaus|Das ist dein Schreibtisch.', 'Finn|Er ist sehr detailliert.'],
    ['Rückgabe?', 'Rudi|Ich habe es zurückgegeben. Es ist wieder da.', 'Biggi|Meins auch.', 'Rudi|Es hat noch eins mitgebracht.'],
    ['Suche Mitspieler', 'Alois|Bin 71, habe Zeit und eine schnelle Maus.', 'Amir|Dabei!', 'Lara|Dabei!', 'Alois|Ich weiß nicht, wo man hier startet.'],
    ['Bug oder Feature?', 'Clara|Meine Figur schaut mich an, wenn der PC aus ist.', 'Kai|Ja.'],
    ['Systemanforderungen', 'Jonas|Reicht ein Toaster?', 'Kai|Empfohlen: 2 Toaster.', 'Jonas|Läuft auf dem Toaster. Brot ist verbrannt.'],
  ],
  [
    ['How do I get past the first door?', 'Dieter|What door?', 'Jens|There is no door.', 'Dieter|I have been inside the door since Monday.', 'Kai|Great idea. Doors are coming in part 2.'],
    ['Found a secret level!!', 'Finn|If you die 3 times you can see the desk.', 'Klaus|That is your desk.', 'Finn|It is very detailed.'],
    ['Refund?', 'Rudi|I returned it. It came back.', 'Biggi|Same here.', 'Rudi|It brought another one.'],
    ['Looking for a group', 'Alois|I am 71, I have time and a fast mouse.', 'Amir|In!', 'Lara|In!', 'Alois|I do not know how to start it.'],
    ['Bug or feature?', 'Clara|My character looks at me when the PC is off.', 'Kai|Yes.'],
    ['System requirements', 'Jonas|Will it run on a toaster?', 'Kai|Recommended: 2 toasters.', 'Jonas|Runs on the toaster. The bread did not make it.'],
  ],
)
/** When Kai plays by himself. */
export const mutter = tr(
  ['Ich hab’s gleich.', 'Das war Absicht.', 'Die Maus ist schuld.', 'Pause. Nein, doch nicht.', 'Schwer. Wer hat das gebaut?', 'Ach, ich.', 'Bitte nicht zugucken.', 'Gleich kommt mein Trick.'],
  ['Nearly had it.', 'That was on purpose.', 'It is the mouse.', 'Break. No, wait.', 'This is hard. Who made this?', 'Oh. Me.', 'Please do not watch.', 'Here comes my trick.'],
)
export const hands_off = tr(['Finger weg.', 'Ich spiele gerade.', 'Du machst das falsch.', 'Letzte Warnung.'], ['Hands off.', 'I am playing.', 'You are doing it wrong.', 'Last warning.'])
/** What lies in the last box. An empty picture means likes. */
export const prizes: [string, string][] = tr(
  [['rose', '1 Rose. Leicht benutzt.'], ['pug', 'Ein Mops. Er war die ganze Zeit wach.'], ['trophy', 'Ein Pokal. Für das Öffnen von Kisten.'], ['nose', 'Eine Nase. Sie passt niemandem.'], ['up-nudel', 'Nudeln. Noch warm.'], ['ear', 'Ein Ohr. Es hat alles gehört.'], ['ball', 'Der Ball. Er wollte sich verstecken.'], ['', 'Likes. Wie langweilig.']],
  [['rose', '1 rose. Lightly used.'], ['pug', 'A pug. It was awake the whole time.'], ['trophy', 'A trophy. For opening boxes.'], ['nose', 'A nose. Fits nobody.'], ['up-nudel', 'Noodles. Still warm.'], ['ear', 'An ear. It heard everything.'], ['ball', 'The ball. It was hiding.'], ['', 'Likes. How boring.']],
)
export const ranks = tr(['Käfer', 'Käfer (befristet)', 'Käfer', 'Senior-Käfer', 'Teamkäfer', 'Bereichskäfer', 'Vorstand'], ['Bug', 'Bug (temp)', 'Bug', 'Senior Bug', 'Team Bug', 'Head of Bugs', 'Board member'])
