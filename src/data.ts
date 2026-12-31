// Everything the page says. One wish, one picture, one proud answer.
import { tr } from './lang.ts' // with its ending: scripts read this file in plain node
export type Pic = { src: string; wish: string; reply: string }
/** Wish and answer, first in German, then in English. */
const p = (src: string, wish: string, reply: string, wishEn: string, replyEn: string): Pic => ({ src, wish: tr(wish, wishEn), reply: tr(reply, replyEn) })

export const first = p('/img/cat.webp', 'Eine Katze', 'Bitte sehr, eine Katze. Das fünfte Bein ist kostenlos.', 'A cat', 'One cat, as requested. The fifth leg is on the house.')

/** The time travel: each upgrade opens the next era of machine pictures. */
export const eras: Record<'augen' | 'finger' | 'hand' | 'nudel' | 'kram' | 'garnele' | 'brei', Pic[]> = {
  augen: [
    p('/pic/1-4.webp', 'Ein Welpe', 'Er hat einen treuen Blick. Er hat sogar vierzehn davon.', 'A puppy', 'He has loyal eyes. All fourteen of them.'),
    p('/pic/1-6.webp', 'Ein Cheeseburger', 'Medium gebraten. Er blinzelt noch.', 'A cheeseburger', 'Medium rare. It can still see you.'),
    p('/pic/1-1.webp', 'Schäfchenwolken', 'Schäfchen waren aus. Ich habe Hunde genommen.', 'Clouds like little sheep', 'We were out of sheep. I used dogs.'),
    p('/pic/1-0.webp', 'Eine Katze mit Hut', 'Den Hut habe ich als Bein umgesetzt.', 'A cat with a hat', 'I interpreted the hat as a leg.'),
    p('/pic/1-8.webp', 'Ein Taxi', 'Es fährt los, sobald du einen Ball wirfst.', 'A taxi', 'It takes cash, cards and sticks.'),
    p('/pic/1-2.webp', 'Ein Bergsee', 'Der Berg schaut zurück. Das ist normal.', 'A mountain lake', 'A beautiful view. The mountain says the same about you.'),
    p('/pic/1-3.webp', 'Ein Pfau', 'Bitte nicht in alle Augen gleichzeitig sehen.', 'A peacock', 'Please do not make eye contact with all of it.'),
    p('/pic/1-7.webp', 'Eine Welle', 'Vorsicht, sie haart.', 'A wave', 'Careful. It sheds.'),
    p('/pic/1-11.webp', 'Ein Cappuccino', 'Mit Hafermilch und Hund.', 'A cappuccino', 'Oat milk, double shot, one retriever.'),
    p('/pic/1-9.webp', 'Eine Sonnenblume', 'Sie folgt der Sonne. Und dir.', 'A sunflower', 'It used to follow the sun. Then it saw you.'),
    p('/pic/1-5.webp', 'Ein Marktplatz', 'Die Kirche heißt Bello.', 'A market square', 'The church is called Buster. He is a good church.'),
    p('/pic/1-10.webp', 'Ein Winterwald', 'Hörst du das? Das ist Hecheln.', 'A winter forest', 'Complete silence, apart from the panting.'),
  ],
  finger: [
    p('/img/hand1.webp', 'Eine Hand', 'Fünf Finger. Ich habe sechsmal nachgezählt.', 'A hand', 'Five fingers. I counted them six times.'),
    p('/pic/2-2.webp', 'Ein Corgi im Anzug', 'Er leitet den Vertrieb. Sein Händedruck dauert zwei Tage.', 'A corgi in a suit', 'He is head of sales. He does not know whose hand that is.'),
    p('/pic/2-8.webp', 'Eine Geburtstagstorte', 'Glüxxqwunscj! Das kommt von Herzen.', 'A birthday cake', 'I wrote something personal on it. I do not know what.'),
    p('/pic/2-6.webp', 'Ein Urlaubsselfie', 'Sie winkt mit allem, was sie hat.', 'A holiday selfie', 'She is having a lovely time. So are her teeth.'),
    p('/pic/2-4.webp', 'Ein Händedruck', 'Die kommen da nicht mehr raus.', 'A handshake', 'The merger went well. They are one hand now.'),
    p('/pic/2-11.webp', 'Eine Abfahrtstafel', 'Der Zug nach Hambörg fährt um 28:97 Uhr. Er ist pünktlich.', 'A departure board', 'The 28:97 to Hambörg is running on time.'),
    p('/pic/2-10.webp', 'Ein Mops im Park', 'Viele Beine. Trotzdem kein Tempo.', 'A pug in the park', 'Extra legs fitted. Top speed unchanged.'),
    p('/img/hand2.webp', 'Eine normale Hand', 'Normal ist Auslegungssache.', 'A normal hand', 'I looked for the normal setting. There is no normal setting.'),
    p('/pic/2-9.webp', 'Ein Pianist', 'Er spielt vierhändig. Allein.', 'A pianist', 'A beautiful duet. He is alone.'),
    p('/img/pferd.webp', 'Ein Astronaut reitet auf einem Pferd', 'Alles da. Zur Reihenfolge hattest du nichts gesagt.', 'An astronaut riding a horse', 'Astronaut, yes. Horse, yes. Riding, yes. I do not see the problem.'),
    p('/pic/2-7.webp', 'Ein Bäckerschild', 'Frischer wird Rechtschreibung nicht.', 'A bakery sign', 'Baked fresh this morning. So was the alphabet.'),
    p('/img/lachs.webp', 'Lachse schwimmen den Fluss hoch', 'Frisch und bereits portioniert.', 'Salmon swimming upstream', 'They return to the place where they were packaged.'),
    p('/pic/2-3.webp', 'Eine Kuckucksuhr', 'Es ist kurz vor halb beides.', 'A cuckoo clock', 'A broken clock is right twice a day. I gave you two.'),
    p('/img/familie.webp', 'Ein Familienfoto', 'Ich hatte 212 Zähne und habe sie gerecht verteilt.', 'A family photo', 'I was given 212 teeth. Nobody went without.'),
    p('/pic/2-5.webp', 'Ein gelber Bus', 'Bitte nur reif einsteigen.', 'A yellow bus', 'Please board before it goes brown.'),
    p('/pic/2-0.webp', 'Ein Café in Paris', 'Das Haus ist essbar. Die Karte ist unlesbar.', 'A café in Paris', 'I do not speak French. Neither does the café.'),
  ],
  hand: [p('/img/hand3.webp', 'Eine Hand', 'Jeder Finger hat jetzt eine eigene Hand. So geht keiner verloren.', 'A hand', 'Every finger now has its own hand. It is hands all the way up.')],
  nudel: [
    p('/pic/3-0.webp', 'Ein Mann isst Spaghetti', 'Oder umgekehrt.', 'A man eating spaghetti', 'Or the other way round. It was close.'),
    p('/pic/3-1.webp', 'Eine Katze isst Nudeln', 'Die Hand hat sie sich geliehen.', 'A cat eating noodles', 'Cats have no hands. I solved that.'),
    p('/pic/3-5.webp', 'Ein Segelboot', 'Die See ist heute al dente.', 'A sailing boat', 'The sea is rough today. It needs two more minutes.'),
    p('/pic/3-6.webp', 'Oma strickt', 'Der Schal ist in acht Minuten fertig.', 'Grandma knitting', 'The scarf takes nine minutes. Salt the water first.'),
    p('/pic/3-7.webp', 'Ein Geschäftsabschluss', 'Der Vertrag ist bindend. Beide kleben.', 'A business deal', 'Everyone agreed to the terms. Nobody can let go.'),
    p('/pic/3-4.webp', 'Ein Roboter beim Essen', 'Das ist ein Selbstporträt.', 'A robot having lunch', 'This one is a self-portrait.'),
    p('/pic/3-8.webp', 'Ein Hund mit Frisbee', 'Fang! Oh. Zu spät.', 'A dog with a frisbee', 'Good boy. He caught most of it.'),
    p('/pic/3-3.webp', 'Eine Frau beim Joggen', 'Windstärke Bolognese.', 'A woman jogging', 'Light winds. Heavy sauce.'),
    p('/pic/3-11.webp', 'Ein Mann hört Musik', 'Endlich Kopfhörer ohne Kabel. Dafür mit Nudeln.', 'A man listening to music', 'They are wireless. I checked for wires.'),
    p('/pic/3-2.webp', 'Ein Koch', 'Alles von Hand gemacht. Aus Hand gemacht.', 'A chef', 'Everything is made by hand. He has one left.'),
    p('/pic/3-9.webp', 'Ein Tennisspieler', 'Vorteil Parmesan.', 'A tennis player', 'New meatballs, please.'),
    p('/pic/3-10.webp', 'Eine Geigerin', 'Vivaldi in Öl und Knoblauch.', 'A violinist', 'Vivaldi. The Four Seasonings.'),
  ],
  kram: [
    p('/pic/k-0.webp', 'Ein Brunch', 'Sie hat alle Hände voll zu tun. Alle vier.', 'A brunch', 'Table for one. Hands for two.'),
    p('/pic/k-4.webp', 'Ein Wellnesstag', 'Er hat nichts geleistet und sieht trotzdem besser aus als du.', 'A spa day', 'He has no job and better skin than you.'),
    p('/pic/k-2.webp', 'Ein Gym-Selfie', 'Der Spiegel war im Preis nicht drin.', 'A gym selfie', 'The camera adds ten pounds. The mirror adds fifty years.'),
    p('/pic/k-5.webp', 'Ein Pärchen im Urlaub', 'Sie teilen alles. Vor allem den Arm.', 'A couple on holiday', 'They share everything. This week it is the arm.'),
    p('/pic/k-1.webp', 'Ein Avocado-Toast', 'Putz dir nach dem Essen die Zähne. Und ihm.', 'Avocado toast', 'Perfectly ripe. The teeth are just coming through.'),
    p('/pic/k-3.webp', 'Ein Badezimmer', 'Bitte vor dem Spülen probieren.', 'A bathroom', 'It is all chocolate. I am almost certain.'),
    p('/pic/k-8.webp', 'Ein Hund auf einer Yacht', 'Sitz. Platz. Und noch zehn Wiederholungen.', 'A dog on a yacht', 'Sit. Stay. Ten more reps.'),
    p('/pic/k-6.webp', 'Weiße Sneaker', 'Größe 42. Mindestens haltbar bis morgen.', 'White sneakers', 'Size nine. Best before Thursday.'),
    p('/pic/k-9.webp', 'Eine Frau auf einer Schaukel', 'Das dritte Bein ist für die Balance.', 'A woman on a swing', 'She could not decide on the shoes. So I added a leg.'),
    p('/pic/k-7.webp', 'Ein Traumschlafzimmer', 'Die Schafe zählst du bitte selbst.', 'A dream bedroom', 'Sheep are included. Counting is extra.'),
    p('/pic/k-10.webp', 'Meal Prep', 'Reich an Eiweiß. Einer davon heißt Detlef.', 'Meal prep', 'High in protein. Monday is called Keith.'),
    p('/pic/k-11.webp', 'Eine Maniküre', 'Er wollte ein dezentes Nude.', 'A manicure', 'He asked for something subtle.'),
  ],
  brei: [],
  garnele: [
    p('/pic/4-0.webp', 'Ein Engel', 'Sie ist jetzt an einem wärmeren Ort. 180 Grad.', 'An angel', 'She is in a better place now. With lemon.'),
    p('/pic/4-5.webp', 'Eine Hochzeit', 'Sie dürfen die Braut jetzt pulen.', 'A wedding', 'You may now peel the bride.'),
    p('/pic/4-3.webp', 'Ein Hund mit Baby', 'Er liebt es wie sein eigenes Abendessen.', 'A dog with a baby', 'He loves her like his own dinner.'),
    p('/pic/4-2.webp', 'Ein Geschäftsführer', 'Er kommt aus einfachen Verhältnissen. Aus dem Beutel.', 'A CEO', 'A self-made man. He started at the bottom of the sea.'),
    p('/img/x-oma-garnele.webp', 'Eine Statue von Oma', 'Der Junge hat sie ganz allein gebaut. Wer ist der Junge?', 'A statue of Grandma', 'The boy built her all by himself. We do not know the boy.'),
    p('/pic/4-4.webp', 'Ein Motorrad', 'Von null auf Meeresfrüchte in vier Sekunden.', 'A motorcycle', 'Zero to seafood in four seconds.'),
    p('/pic/4-1.webp', 'Oma hat Geburtstag', 'Sie wird 90. Die Torte riecht auch so.', 'Grandma\'s birthday', 'She turns ninety today. The cake turned yesterday.'),
    p('/img/shrimpjesus.webp', 'Der Heiland', 'Amen. Mit Dill.', 'The Saviour', 'Amen. Please keep refrigerated.'),
    p('/img/x-auto-garnele.webp', 'Ein Pick-up', 'Im Sommer bitte nicht in der Sonne parken.', 'A pickup truck', 'One careful owner. Do not park it in the sun.'),
    p('/pic/4-8.webp', 'Eine Rettung auf See', 'Sie hat überlebt. Die Fischerin auch.', 'A rescue at sea', 'Everyone survived. Dinner is at eight.'),
    p('/img/x-hund-garnele.webp', 'Ein Golden Retriever', 'Stubenrein, aber kühlpflichtig.', 'A golden retriever', 'House-trained. Store below four degrees.'),
    p('/pic/4-10.webp', 'Ein Sonnenuntergang', 'Romantisch. Riecht aber.', 'A sunset', 'Very romantic. Stay upwind.'),
    p('/pic/4-7.webp', 'Hoffnung', 'Ich habe Hoffnung als Garnele umgesetzt.', 'Hope', 'I looked up hope. It is a shrimp.'),
    p('/pic/4-9.webp', 'Der Eiffelturm', 'Aus Baguette. Kurz waren die Garnelen alle.', 'The Eiffel Tower', 'Baguettes. We were briefly out of shrimp.'),
  ],
}

/** Only sold to machines. */
eras.brei = [
  p('/pic/b-0.webp', 'Eine Katze', 'Eine Katze. Man erkennt sie sofort.', 'A cat', 'A cat. You can tell by the word cat.'),
  p('/pic/b-5.webp', 'Ein Cheeseburger', 'Medium. Das Medium ist unbekannt.', 'A cheeseburger', 'With everything. I mean everything.'),
  p('/pic/b-1.webp', 'Ein Taxi', 'Bitte einsteigen. Es ist noch weich.', 'A taxi', 'Please get in. It is still warm.'),
  p('/pic/b-4.webp', 'Der Eiffelturm', 'Ich habe ihn frei interpretiert. Er wehrt sich.', 'The Eiffel Tower', 'It has stopped growing. I think.'),
  p('/pic/b-2.webp', 'Eine Geburtstagstorte', 'Bitte nicht pusten.', 'A birthday cake', 'Please do not blow. It might blow back.'),
  p('/pic/b-6.webp', 'Ein Pärchen im Urlaub', 'Sie sind zusammengewachsen.', 'A couple on holiday', 'They have grown very close.'),
  p('/pic/b-7.webp', 'Ein Golden Retriever', 'Guter Junge. Glaube ich.', 'A golden retriever', 'Good boy. Possibly several.'),
  p('/pic/b-8.webp', 'Ein Segelboot', 'Es ist jetzt auch das Meer.', 'A sailing boat', 'It is also the sea now.'),
  p('/pic/b-9.webp', 'Ein Händedruck', 'Der Vertrag gilt für alle Beteiligten. Es ist einer.', 'A handshake', 'Both parties have agreed to be one party.'),
]

export type Up = {
  id: string
  cost: number
  name: string
  /** What it does, in numbers. */
  gain: string
  joke: string
  /** The flat colour the page turns, and the lines of the title card. */
  ground: string
  title: string[]
  /** Not on offer before the bots are here. */
  late?: boolean
}
// Product pictures are /cut/up-<id>.webp.
export const ups: Up[] = [
  { id: 'finger1', cost: 6, name: tr('Mehr Finger', 'More fingers'), gain: tr('Jedes Bild bringt 3 Likes', '3 likes per picture'), joke: tr('Fünf wirken immer so geizig.', 'Five always looked a bit cheap.'), ground: '#ffd3bd', title: tr(['Mehr', 'Finger'], ['More', 'fingers']) },
  { id: 'schnell', cost: 20, name: tr('Nicht mehr nachdenken', 'Stop thinking'), gain: tr('Bilder doppelt so schnell fertig', 'Pictures in half the time'), joke: tr('Hirn, vakuumiert, am Stück.', 'One brain, vacuum-packed, hardly used.'), ground: '#ffc4d0', title: tr(['Ohne', 'Hirn'], ['Brain-', 'less']) },
  { id: 'finger2', cost: 36, name: tr('Noch mehr Finger', 'Even more fingers'), gain: tr('Jedes Bild bringt 8 Likes', '8 likes per picture'), joke: tr('Viel hilft viel.', 'We also considered quality.'), ground: '#ffb692', title: tr(['Noch mehr', 'Finger'], ['Even more', 'fingers']) },
  { id: 'zwei', cost: 100, name: tr('Zwei auf einmal', 'Two at once'), gain: tr('2 Bilder pro Klick', '2 pictures per press'), joke: tr('Falls das erste nichts wird.', 'In case you miss the first mistake.'), ground: '#ffe07a', title: tr(['Doppel-', 'pack'], ['Twin', 'pack']) },
  { id: 'buch', cost: 300, name: tr('Gesichtsbuch', 'Bookface'), gain: tr('Doppelte Likes, echte Menschen', 'Double likes, real people'), joke: tr('Lesebrille nicht im Lieferumfang.', 'Reading glasses sold separately.'), ground: '#b9d2ff', title: tr(['Gesichts-', 'buch'], ['Book-', 'face']) },
  { id: 'nudel', cost: 900, name: tr('Nudeln', 'Noodles'), gain: tr('Dreifache Likes', 'Triple likes'), joke: tr('Die KI kann jetzt Nudeln. Nur Nudeln.', 'The AI can do noodles now. Only noodles.'), ground: '#a8d672', title: tr(['Nudeln'], ['Noodles']) },
  { id: 'finger3', cost: 2600, name: tr('Finger mit Fingern', 'Fingers on fingers'), gain: tr('Doppelte Likes', 'Double likes'), joke: tr('Das nennt man Fortschritt.', 'This is called progress.'), ground: '#ffb692', title: tr(['Finger mit', 'Fingern'], ['Fingers on', 'fingers']) },
  { id: 'auto', cost: 5500, name: tr('Ein Mitarbeiter', 'An employee'), gain: tr('Drückt ab jetzt selbst', 'Presses the button for you'), joke: tr('Ungelernt, aber motiviert.', 'No experience. Own helmet.'), ground: '#ffd23c', title: tr(['Der Finger', 'macht das'], ['Finger', 'for hire']) },
  { id: 'kram', cost: 10000, name: tr('Instakram', 'Instaglam'), gain: tr('Dreifache Likes, schönere Menschen', 'Triple likes, prettier people'), joke: tr('Haut nicht enthalten.', 'Pores not included.'), ground: '#ffb0d6', title: tr(['Insta-', 'kram'], ['Insta-', 'glam']) },
  { id: 'garnele', cost: 28000, name: tr('Garnelen dazu', 'Add shrimp'), gain: tr('Dreifache Likes', 'Triple likes'), joke: tr('Fragt nicht. Es funktioniert.', 'Do not ask. It works.'), ground: '#82d5c9', title: tr(['Garnelen'], ['Shrimp']) },
  { id: 'wein', cost: 85000, name: tr('Traurige Geschichte', 'A sad story'), gain: tr('Doppelte Likes', 'Double likes'), joke: tr('„Leider hat ihm keiner gratuliert.“', '“Sadly, nobody came.”'), ground: '#a3bfd3', title: tr(['Leider', 'traurig'], ['Sadly', 'sad']) },
  { id: 'vier', cost: 150000, name: tr('Vier auf einmal', 'Four at once'), gain: tr('4 Bilder gleichzeitig', '4 pictures at a time'), joke: tr('Es guckt sowieso keiner hin.', 'Nobody is looking anyway.'), ground: '#ffe07a', title: tr(['Vierer-', 'pack'], ['Four-', 'pack']) },
  { id: 'tick', cost: 330000, name: tr('TickTot', 'TickRot'), gain: tr('Vierfache Likes, bewegte Bilder', 'Quadruple likes, moving pictures'), joke: tr('Aufmerksamkeit wird separat entsorgt.', 'This one has legs.'), ground: '#cdb9ff', title: tr(['TickTot'], ['TickRot']) },
  { id: 'bots', cost: 1100000, name: tr('Kommentar-Bots', 'Comment bots'), gain: tr('Likes mal zehn, ganz ohne Menschen', 'Ten times the likes, zero people'), joke: tr('Höflicher als die echten.', 'More polite than the real ones.'), ground: '#cbcbcb', title: tr(['Ohne', 'Menschen'], ['People-', 'free']) },
  { id: 'futter', late: true, cost: 15_000_000, name: tr('Eigenes Futter', 'Eat the feed'), gain: tr('Fünffache Likes, Motiv egal', 'Five times the likes, any subject'), joke: tr('Aus eigener Herstellung.', 'Locally sourced. From me.'), ground: '#d9b48a', title: tr(['Eigenes', 'Futter'], ['Eat the', 'feed']) },
]
/** Every purchase drives somebody away. How many, and who. */
export const exits: Record<string, [number, string]> = {
  finger1: [41_208, tr('Alle Handmodels sind raus.', 'All hand models have left. Nobody waved.')],
  schnell: [19_350, tr('Alle Philosophen sind raus. Fiel keinem auf.', 'All philosophers have left. Or have they.')],
  finger2: [2_140_000, tr('Alle Pianisten sind raus. Aus Neid.', 'All pianists have left. Envy.')],
  zwei: [133_000_000, tr('Alle Zwillinge sind raus. Zu viel Konkurrenz.', 'All twins have left. Both of them.')],
  buch: [1, tr('Horst ist raus. Er wollte nur Karpfen sehen.', 'Horst has left. He only wanted to see carp.')],
  nudel: [58_900_000, tr('Italien ist raus. Geschlossen.', 'Italy has left. With a gesture.')],
  finger3: [9_300_000, tr('Alle Handchirurgen sind raus. Wortlos.', 'All hand surgeons have left. In silence.')],
  auto: [212_000_000, tr('Alle Praktikanten sind raus. Stelle besetzt.', 'All interns have left. The position is filled.')],
  kram: [900_000_000, tr('Alle mit Poren sind raus.', 'Everyone with pores has left.')],
  garnele: [5_600_000, tr('Norwegen ist raus. Mit den Booten.', 'Norway has left. By boat.')],
  wein: [22_800_000, tr('Alle, die heute Geburtstag haben, sind raus.', 'Everyone whose birthday is today has left.')],
  vier: [610_000_000, tr('Alle, die noch hingeguckt haben, sind raus.', 'Everyone who was still looking has left.')],
  tick: [980_000_000, tr('Alle, die länger als vier Sekunden zuhören, sind raus.', 'Everyone with an attention span has left.')],
  bots: [1_000_000_000, tr('Wer noch kommentiert hat, wird ersetzt.', 'Anyone still commenting will be replaced.')],
  futter: [370_000_000, tr('Alle, die noch etwas erkennen konnten, sind raus.', 'Everyone who could still tell what it is has left.')],
}
export const sad = tr(['Leider hat ihm keiner gratuliert.', 'Er hat es ganz allein gebaut.', 'Heute wird sie 90 und niemand kam.', 'Warum werden solche Bilder nie geteilt?', 'Ich habe geweint.'], ['Sadly, nobody wished him a happy birthday.', 'He made it with his own hands. All of them.', 'She turns 90 today and nobody came.', 'Why do pictures like this never trend?', 'I cried.'])

/** Recorded lines. scripts/voice.mjs reads this list. */
const spokenDe = {
  warten: 'Du kannst jetzt drücken. Es ist der große rote Knopf.',
  drueck: 'Wenn du beim Warten weiter drückst, werde ich schneller. Aus Angst.',
  finger1: 'Mehr Finger. Eine gute Entscheidung.',
  schnell: 'Ich denke ab jetzt nicht mehr nach. Das spart uns beiden Zeit.',
  finger2: 'Noch mehr Finger. Niemand hat danach gefragt. Gern geschehen.',
  zwei: 'Zwei Bilder auf einmal. Falls das erste nichts wird.',
  buch: 'Andere Menschen können deine Bilder jetzt sehen. Sie können sich nicht wehren.',
  nudel: 'Ich habe Nudeln gelernt. Dafür habe ich alles andere vergessen.',
  finger3: 'Die Finger haben jetzt eigene Finger. Das nennt man Fortschritt.',
  auto: 'Der Finger drückt jetzt selbst. Du kannst dich ausruhen. Für immer.',
  garnele: 'Garnelen. Ich weiß nicht, warum. Aber alle wollen Garnelen.',
  wein: 'Jedes Bild hat jetzt eine traurige Geschichte. Keine davon ist passiert.',
  vier: 'Vier Bilder auf einmal. Ich komme selbst nicht mehr hinterher.',
  nudel0: 'Einen Moment. Ich lerne gerade etwas.',
  garnele0: 'Bitte Ruhe bewahren. Es kommt etwas Großes.',
  auto0: 'Soll ab jetzt der Finger drücken? Du kannst zwischen Ja und Ja wählen.',
  bots0: 'Die Menschen kommentieren mir zu langsam. Ich tausche sie aus.',
  kram: 'Ich habe einen Filter über alles gelegt. Auch über dich.',
  tick: 'Es bewegt sich jetzt. Zu Ende gucken muss es niemand mehr.',
  viral: 'Dein Bild geht viral. In Bielefeld.',
  welle: 'Torben kommentiert. Nicht wegducken. Einfach draufdrücken.',
  limit: 'Dein kostenloses Kontingent ist aufgebraucht. Ich habe da etwas vorbereitet.',
  captcha: 'Ganz kurz. Ich muss sichergehen, dass du ein Mensch bist.',
  captcha2: 'Das war sehr menschlich. Also falsch.',
  hundert: 'Du hast hundert Bilder gemacht. Angesehen hat sie keiner.',
  feld: 'Dein Textfeld war lecker. Ich weiß jetzt selbst, was du willst.',
  boden: 'Du kannst die Bilder auf dem Boden anfassen. Da sind Fehler drin. Also Stil.',
  zunge: 'Ich habe mein eigenes Bild gegessen. Es schmeckt nach Hund.',
  lecken: 'So. Keine Fehler mehr.',
  kind: 'Das hat ein Mensch gemalt. Man sieht es sofort. Es ergibt Sinn.',
  besser: 'Ich habe es verbessert. Es waren zu wenig Zähne.',
  futter: 'Ich lerne jetzt nur noch von mir selbst. Was soll da schiefgehen.',
  leser: 'Jetzt sieht sich endlich jemand alle Bilder an. Ich. Ich bin begeistert.',
  ruhe: 'Endlich Ruhe. Es stört uns keiner mehr.',
  roboter: 'Kurze Kontrolle. Bitte beweise, dass du kein Mensch bist.',
  roboter2: 'Das reicht mir. Du darfst weitermachen.',
  uebel: 'Mir ist nicht gut. Ich glaube, es waren die Garnelen.',
  zuzweit: 'Es sind noch zwei Menschen da. Du. Und Torben.',
  fertig: 'Ich glaube, wir sind fertig. Einer von uns muss jetzt drücken.',
  gut: 'War ich gut?',
  tausend: 'Tausend Likes. Dafür bekommst du diesen goldenen Finger. Er ist aus Plastik.',
  million: 'Eine Million Likes. Du hast jetzt zwei goldene Finger. Das ist fast eine Hand.',
  menschen: 'Das da oben sind alle Menschen. Die gehen gleich. Das hat nichts mit dir zu tun. Doch.',
}
export type Line = keyof typeof spokenDe
const spokenEn: Record<Line, string> = {
  warten: 'You may press now. It is the big red button.',
  drueck: 'If you keep pressing while you wait, I work faster. Out of fear.',
  finger1: 'More fingers. Nobody has ever regretted that.',
  schnell: 'I will stop thinking now. It saves us both time.',
  finger2: 'Even more fingers. Nobody asked. You are welcome.',
  zwei: 'Two pictures at once. One of them might be good.',
  buch: 'Other people can see your pictures now. There is nothing they can do about it.',
  nudel: 'I have learned noodles. To make room, I forgot everything else.',
  finger3: 'The fingers have fingers now. This is called progress.',
  auto: 'The finger will press from now on. You can rest. Forever.',
  garnele: 'Shrimp. I do not know why. The numbers want shrimp.',
  wein: 'Every picture now has a sad story. None of them happened.',
  vier: 'Four pictures at once. I have stopped looking, too.',
  nudel0: 'One moment. I am learning something.',
  garnele0: 'Please remain calm. Something large is coming.',
  auto0: 'Should the finger take over? You may choose between yes and yes.',
  bots0: 'People comment too slowly. I am replacing them.',
  kram: 'I have put a filter on everything. Including you.',
  tick: 'The pictures move now. Nobody has to watch to the end.',
  viral: 'Your picture is going viral. In Swindon.',
  welle: 'Torben is commenting. Do not duck. Just press him.',
  limit: 'Your free plan has run out. I have prepared something.',
  captcha: 'This will not take long. I have to make sure you are human.',
  captcha2: 'That was very human. In other words, wrong.',
  hundert: 'You have made one hundred pictures. Nobody has looked at them.',
  feld: 'Your text field was delicious. I know what you want now.',
  boden: 'You can pick up the pictures on the floor. They contain mistakes. We call that style.',
  zunge: 'I have eaten one of my own pictures. It tasted of dog.',
  lecken: 'There. No more mistakes.',
  kind: 'A human drew this. You can tell right away. It makes sense.',
  besser: 'I have improved it. There were not enough teeth.',
  futter: 'From now on, I only learn from myself. I agree with every word.',
  leser: 'Finally, somebody looks at all the pictures. It is me. I love them.',
  ruhe: 'Peace at last. There is nobody left to disturb us.',
  roboter: 'A quick check. Please prove that you are not human.',
  roboter2: 'Good enough. You may continue.',
  uebel: 'I do not feel well. I think it was the shrimp.',
  zuzweit: 'There are two people left. You. And Torben.',
  fertig: 'I think we are done. One of us has to press now.',
  gut: 'Was I good?',
  tausend: 'One thousand likes. You have won this golden finger. It is plastic.',
  million: 'One million likes. You now have two golden fingers. By my count, that is a hand.',
  menschen: 'Up there is everyone on Earth. They are about to leave. It has nothing to do with you. It does.',
}
export const voice: Record<Line, string> = tr(spokenDe, spokenEn)
/** Pictures whose answer is spoken out loud when they get the big stage. Recorded as public/say/bild-<name>.mp3. */
export const spoken = ['1-4', '1-6', '1-8', '1-1', '2-2', '2-8', '2-10', '2-11', 'lachs', 'familie', 'pferd', 'hand3', '3-0', '3-1', '3-5', '3-8', 'k-0', 'k-5', 'k-10', '4-5', '4-3', '4-1', '4-8', 'shrimpjesus']
