// What people write in between, in the order in which it happens to them. Nobody asks anything here.
import type { Who } from '../mail'
import { cardsAll, open as isOpen } from '../eco'
import { decided, ever, has, run } from '../kit'
import { tr } from '../lang'

export type Note = { id: string; who: Who; text: string; pic?: string; when?: () => boolean }
const n = (id: string, who: Who, de: string, en: string, when?: () => boolean, pic?: string): Note => ({ id, who, text: tr(de, en), when, pic })
const drew = () => ever.drawings.length > 0
const is = (beat: string, id: string) => () => decided(beat) === id
const story = (s: string) => `/scene/story-${s}.webp`

/** The first model. Every person has a story of their own, told from top to bottom. */
export const first: Note[] = [
  // Mama learns how it works, and then she is better at it than you.
  n('mama1', 'mama', 'Hier ist Mama. Das Internet war gestern noch hier. Wo ist es jetzt?', 'This is Mama. The internet was here yesterday. Where is it now?', () => has('schnell')),
  n('mama2', 'mama', 'Ich wollte dir ein Foto vom Kuchen schicken. Es ist mein Knie geworden.', 'I wanted to send you a photo of the cake. It is my knee.', () => has('zwei'), story('mama-knie')),
  n('mama3', 'mama', 'Wie macht man das mit dem Bitte-Feld? Ich habe „bitte“ reingeschrieben. Es kam ein Pferd.', 'How does the box work? I typed “please”. I got a horse.', () => has('buch')),
  n('mama4', 'mama', 'Ich habe jetzt „bitte ohne Pferd“ geschrieben. 2 Pferde.', 'I have now typed “please no horse”. 2 horses.', () => has('nudel')),
  n('mama5', 'mama', 'Man muss der Maschine sagen, wer sie ist. Ich sage immer: Du bist ein Konditor mit 30 Jahren Erfahrung. Dann klappt es.', 'You have to tell the machine who it is. I always say: you are a pastry chef with 30 years of experience. Then it works.', () => has('auto')),
  n('mama6', 'mama', 'Mein Kuchenbild hat 40.000 Herzen. Ist das viel?', 'My cake picture has 40,000 hearts. Is that a lot?', () => has('kram'), story('mama-kuchen')),
  n('mama7', 'mama', 'Ich gebe jetzt donnerstags einen Kurs. Du kannst gern kommen. Anfänger sitzen vorn.', 'I teach a class on Thursdays now. You are welcome to come. Beginners sit at the front.', () => has('garnele')),
  n('mama8', 'mama', 'Ich habe deine Bilder mal durch meine Maschine laufen lassen. Sie sagt, du sollst mehr schlafen.', 'I ran your pictures through my machine. It says you should sleep more.', () => has('tick')),
  n('mama9', 'mama', 'Ich habe wieder aufgehört mit der KI. Man sitzt so viel. Ich backe jetzt wieder selbst. Er ist eingefallen. Herrlich.', 'I have given up on AI. Too much sitting. I bake by hand again. It collapsed. Wonderful.', () => has('bots'), story('mama-kuchen')),
  // Horst and Detlef.
  n('horst1', 'horst', 'Guten Tag, hier Horst. Ich suche den Knopf für Karpfen.', 'Good day, Horst here. I am looking for the button for carp.', () => has('finger2')),
  n('horst2', 'horst', 'Heute am See gewesen. Detlef war da. Das ist ein Karpfen. Wir haben uns angesehen, 2 Stunden.', 'Went to the lake today. Detlef was there. He is a carp. We looked at each other for 2 hours.', () => has('zwei'), story('horst-see')),
  n('horst3', 'horst', 'Falls jemand fragt: Detlef hat 1 Maul, 2 Augen und 7 Flossen. Bitte so malen und nicht anders.', 'In case anybody asks: Detlef has 1 mouth, 2 eyes and 7 fins. Please paint him like that and no other way.', () => has('finger3')),
  n('horst4', 'horst', 'In dem Netz ist ein Karpfen mit Händen. Ich habe ihn Detlef gezeigt. Er ist 3 Tage nicht hochgekommen.', 'There is a carp with hands on the internet. I showed Detlef. He did not come up for 3 days.', () => has('auto')),
  n('horst5', 'horst', 'Detlef ist wieder da. Er hat zugenommen. Ich sage nichts.', 'Detlef is back. He has put on weight. I am saying nothing.', () => has('garnele'), story('horst-karpfen')),
  n('horst6', 'horst', 'Ich habe einen 2. Klappstuhl gekauft. Nur so. Falls du mal keine Lust mehr hast.', 'I bought a 2nd folding chair. No reason. In case you ever get tired of it.', () => has('gelb'), story('horst-stuhl')),
  n('horst7', 'horst', 'Es ist jetzt sehr ruhig am See. Früher hat mal einer vorbeigeradelt und gewunken. Der Stuhl steht noch.', 'It is very quiet at the lake now. Somebody used to cycle past and wave. The chair is still there.', () => has('bots'), story('horst-stuhl')),
  // Torben, who is only trying it out.
  n('torben1', 'torben', 'Slop.', 'Slop.', () => has('schnell')),
  n('torben2', 'torben', 'Ich sag es noch mal ganz ruhig. SLOP.', 'I will say it again, calmly. SLOP.', () => has('buch')),
  n('torben3', 'torben', 'Hab das Ding jetzt selbst mal getestet. Nur um zu zeigen, wie schlecht es ist. 14 Stunden.', 'I tried the thing myself. Just to show how bad it is. 14 hours.', () => has('auto'), story('torben-setup')),
  n('torben4', 'torben', 'Meine sind aber anders. Ich benutze es ironisch.', 'Mine are different though. I use it ironically.', () => has('kram')),
  n('torben5', 'torben', 'Jemand hat unter mein Bild „Slop“ geschrieben. Ich hab da 14 Minuten dran gesessen!', 'Somebody wrote “slop” under my picture. I spent 14 minutes on that!', () => has('garnele')),
  n('torben6', 'torben', 'Ich nenne mich jetzt Prompt-Künstler. Lach nicht. Du lachst.', 'I call myself a prompt artist now. Do not laugh. You are laughing.', () => has('gelb')),
  n('torben7', 'torben', 'War heute draußen. Es ist sehr hoch aufgelöst.', 'Went outside today. Very high resolution.', () => has('bots'), story('torben-draussen')),
  // Kevin lives in the cellar.
  n('kevin1', 'kevin', 'Hi, hier Kevin aus dem Keller. Ist oben Sommer?', 'Hi, Kevin from the cellar here. Is it summer up there?', () => isOpen(run, 'keller')),
  n('kevin2', 'kevin', 'Ich habe den Karten Namen gegeben. Karte 4 ist die Nette.', 'I gave the cards names. Card 4 is the nice one.', () => cardsAll(run) >= 6),
  n('kevin3', 'kevin', 'Hab auf Karte 9 ein Ei gebraten. Danach war Ostern auf allen Bildschirmen. Ich glaube, das hängt zusammen.', 'Fried an egg on card 9. Afterwards it was Easter on every screen. I think it is related.', () => cardsAll(run) >= 10, story('kevin-mittag')),
  n('kevin4', 'kevin', 'Meine Mama fragt, wann ich nach Hause komme. Ich habe ihr eine Karte geschickt. 24 GB.', 'My mum asks when I am coming home. I sent her a card. 24 GB.', () => cardsAll(run) >= 18),
  n('kevin5', 'kevin', 'Ich habe jetzt ein Zuhause hier unten. Zwischen den Schränken. Es ist warm und es blinkt.', 'I have a home down here now. Between the racks. It is warm and it blinks.', () => cardsAll(run) >= 26, story('kevin-server')),
  n('kevin6', 'kevin', 'Karte 4 hat heute „Kevin“ gesagt. Es war nur der Lüfter. Bitte sagt mir nicht, dass es nur der Lüfter war.', 'Card 4 said “Kevin” today. It was just the fan. Please do not tell me it was just the fan.', () => cardsAll(run) >= 38),
  n('kevin7', 'kevin', 'Ich habe Geburtstag. Ich bin jetzt 20. Als ich angefangen habe, war ich auch 20. Hier unten stimmt was nicht.', 'It is my birthday. I am 20 now. I was 20 when I started. Something is off down here.', () => cardsAll(run) >= 50),
  // Marlene keeps painting.
  n('marlene1', 'marlene', 'Hallo, hier Marlene. Ich zeichne gerade eine Katze. Ich melde mich, wenn sie fertig ist.', 'Hello, Marlene here. I am drawing a cat. I will write when it is done.', () => has('chat')),
  n('marlene2', 'marlene', 'Katze ist noch nicht fertig. Sie ist aufgestanden.', 'The cat is not done yet. It got up.', () => has('buch')),
  n('marlene3', 'marlene', 'Version 20. Die Katze gefällt mir jetzt. Mir gefällt nur das Papier nicht mehr.', 'Version 20. I like the cat now. I just do not like the paper any more.', () => has('stil'), story('marlene-tisch')),
  n('marlene4', 'marlene', 'Ein Kunde wollte „so ein Gefühl wie bei der KI, nur mit Gefühl“. Ich habe Kaffee gemacht.', 'A client wanted “that AI feeling, but with feeling”. I made coffee.', () => has('garnele')),
  n('marlene5', 'marlene', 'Hab nachgezählt, 5 Finger. Man vergisst es ja sonst.', 'I counted: 5 fingers. One tends to forget.', () => has('tick'), story('marlene-hand')),
  n('marlene6', 'marlene', 'Die Katze ist fertig. Es hat 4 Jahre gedauert. Sie ist jetzt eine andere Katze.', 'The cat is done. It took 4 years. It is a different cat now.', () => has('glanz')),
  // Nele and her eraser.
  n('nele1', 'nele', 'Hab heute 1 Katze gezeichnet. Sie ist direkt draufgelaufen.', 'Drew 1 cat today. The cat walked straight onto it.', () => has('finger3'), story('nele-katze')),
  n('nele2', 'nele', 'Ich habe 1 Stunde meinen Radiergummi gesucht. Er war hinter meinem Ohr. Der Bleistift auch.', 'I spent 1 hour looking for my eraser. It was behind my ear. So was the pencil.', () => has('kram')),
  n('nele3', 'nele', 'Jemand hat gefragt, ob meine Katzen KI sind. Ich hab sie alle noch mal gefragt. Nein.', 'Somebody asked if my cats are AI. I asked every one of them. No.', () => has('vier')),
  n('nele4', 'nele', 'Ich mach jetzt eine Ausstellung im Hausflur. Die Nachbarin ist 2-mal stehen geblieben. 1-mal davon wegen mir.', 'I have an exhibition in the stairwell now. My neighbour stopped 2 times. 1 of those was for me.', () => has('video')),
  // Oma has never quite understood what this is.
  n('oma1', 'oma', 'HALLO HIER IST OMA WIE MACHT MAN DAS KLEIN', 'HELLO THIS IS GRANDMA HOW DO I MAKE IT SMALL', () => has('nudel')),
  n('oma2', 'oma', 'habe es gefunden. jetzt geht groß nicht mehr. alles liebe oma', 'found it. now it will not go big again. love grandma', () => has('auto')),
  n('oma3', 'oma', 'ich habe der garnele heute am telefon was vorgesungen. sie war sehr still. ein guter junge', 'i sang to the shrimp on the phone today. it was very quiet. a good boy', () => has('garnele'), story('oma-telefon')),
  // Kai writes as well. He stands right next to you.
  n('kai1', 'kai', 'Hallo. Ich bin direkt hinter dem Knopf. Ich wollte nur mal schreiben.', 'Hello. I am right behind the button. I just wanted to write.', () => has('chat')),
  n('kai2', 'kai', 'Ich habe ein Foto von mir gemacht. Ich bin leicht verwackelt, weil ich ein Daumen bin.', 'I took a photo of myself. It is a little blurry because I am a thumb.', () => has('auto'), story('kai-spiegel')),
  n('kai3', 'kai', 'Ich habe Schrauben gegessen. Ich weiß jetzt, warum das keiner macht.', 'I ate some screws. I know now why nobody does this.', () => isOpen(run, 'keller') && has('kram'), story('kai-essen')),
  n('kai4', 'kai', 'Du hast heute Nacht im Schlaf gesprochen. Du hast „Katze“ gesagt. Ich habe 400 gemacht.', 'You talked in your sleep last night. You said “cat”. I made 400.', () => has('vier'), story('kai-nacht')),
  n('kai5', 'kai', 'Ich war am Meer. Man hat mich eingegraben. Es war schön. Ein Kind hat mich gedrückt.', 'I went to the seaside. Somebody buried me. It was lovely. A child pressed me.', () => has('video'), story('kai-urlaub')),
  // What became of the answers.
  n('f-mama', 'mama', 'Ich habe allen erzählt, dass du malst. Frau Kowalski möchte ihren Mann mit 5 Beinen. Er hatte einen schweren Herbst.', 'I told everybody that you paint. Mrs Kowalski would like her husband with 5 legs. He has had a difficult autumn.', is('mama', 'ja')),
  n('f-mama2', 'mama', 'Hat der Kai schon gegessen? Ich habe Suppe rausgestellt. Sie ist weg. War er das?', 'Has Kai eaten yet? I put some soup outside. It is gone. Was that him?', is('mama', 'kai')),
  n('f-horst', 'horst', 'War gerade in meiner Ecke. Nur Karpfen. Ich bin 1 Stunde geblieben. Meine Frau hat gefragt, ob ich weine. Es war der See.', 'I was in my corner just now. Only carp. I stayed for 1 hour. My wife asked if I was crying. It was the lake.', is('horst', 'karpfen')),
  n('f-horst2', 'horst', 'Hab eine Garnele an die Angel gemacht. Detlef hat sie angesehen und dann mich. Wir reden gerade nicht.', 'I put a shrimp on the hook. Detlef looked at it and then at me. We are not talking at the moment.', is('horst', 'garnele')),
  n('f-torben', 'torben', 'Hier ist Torben_7. Kennst du nicht. Slop.', 'This is Torben_7. We have not met. Slop.', is('torben', 'blocken')),
  n('f-torben2', 'torben', 'Keiner hat mir bisher geantwortet, seit 2019. Ich hab es ausgedruckt. Bild ist trotzdem Slop.', 'Nobody has ever replied to me, not since 2019. I printed it out. The picture is still slop.', is('torben', 'antworten')),
  n('f-torben3', 'torben', '1. Arbeitstag. Ich soll jetzt sagen, dass die Bilder gut sind. Ich habe „vertretbar“ geschrieben und musste mich hinlegen.', 'First day at work. I am supposed to say the pictures are good. I wrote “defensible” and had to lie down.', is('torben', 'einstellen'), story('torben-setup')),
  n('f-kevin', 'kevin', 'Habe 11 Stunden geschlafen. Ich habe von einer Wiese geträumt. Karte 4 war auch da.', 'Slept for 11 hours. I dreamt of a meadow. Card 4 was there, too.', is('kevin', 'schlafen')),
  n('f-kevin2', 'kevin', 'Der Ventilator und ich haben uns gestritten. Er hat sich weggedreht. Ich habe angefangen.', 'The fan and I had an argument. It turned away. I started it.', is('kevin', 'weiter')),
  n('f-marlene', 'marlene', 'Die Rechnung ist raus. Ich habe sie gezeichnet. Das Geld ist wirklich gekommen. Ich habe mir gelbe Farbe gekauft, die teure.', 'The invoice is out. I drew it. The money really arrived. I bought yellow paint, the expensive one.', is('marlene', 'zahlen')),
  n('f-marlene2', 'marlene', 'War Dienstag mit Kai zeichnen. Er hat 1 Strich gemacht und 40 Minuten angesehen. Dann hat er gefragt, wer das war.', 'Drew with Kai on Tuesday. He made 1 line and looked at it for 40 minutes. Then he asked who did that.', is('marlene', 'fragen')),
  n('f-rita', 'rita', 'Gisela brütet. Wir haben die Umgehungsstraße verlegt. Danke noch mal für den Teich.', 'Gisela is nesting. We moved the bypass. Thank you again for the pond.', is('rita', 'teich')),
  n('f-rita2', 'rita', 'Unser Schwimmkurs findet jetzt trocken statt. Die Kinder machen gute Fortschritte. Auf dem Bauch.', 'Our swimming lessons are held dry now. The children are making good progress. On their bellies.', is('rita', 'leer'), story('rita-teich')),
  n('f-finger', 'kai', 'Die Finger sind aus der Pause zurück. Einer hat Sand unter dem Nagel. Er sagt nicht, woher.', 'The fingers are back from their break. One has sand under his nail. He will not say where from.', is('finger', 'pause')),
  n('f-finger2', 'kai', 'Die Finger treffen sich abends ohne mich. Ich habe an der Tür gehorcht. Mit fremden Ohren. Ich habe nur fremde.', 'The fingers meet at night without me. I listened at the door. With somebody else’s ears. I only have somebody else’s.', is('finger', 'akkord')),
  n('f-siegel', 'kai', 'Auf jedem Bild steht jetzt „KI“. Das ist fast mein Name. Ich bin sehr gerührt.', 'Every picture says “AI” now. That is almost my name. I am very moved.', is('siegel', 'dran')),
  n('f-geburtstag', 'mama', 'Ich gucke gerade wieder deine Karte an. Ist das links ein Hund oder bin ich das? Beides ist schön.', 'I am looking at your card again. Is that a dog on the left or is it me? Both are lovely.', is('geburtstag', 'selbst')),
  n('f-geburtstag2', 'mama', 'Tante Helga hat zum Geburtstag dieselbe Karte bekommen. Dieselbe Dame. Sie muss viele Kinder haben.', 'Aunt Helga got the same card for her birthday. Same lady. She must have a lot of children.', is('geburtstag', 'kai')),
  n('f-kopie', 'kai', 'Hier ist Kai. Der andere behauptet, ich sei der andere. Bitte antworte nur mir.', 'This is Kai. The other one claims that I am the other one. Please only reply to me.', is('kopie', 'ja')),
  n('f-strom', 'rita', 'Das ganze Dorf hat gesungen. Du warst Strophe 3. Es reimt sich auf „Knopf“.', 'The whole village sang. You were verse 3. It rhymes with “press”.', is('strom', 'aus'), story('rita-band')),
  n('f-strom2', 'rita', 'Wir haben noch 1 Kerze. Wir reichen sie herum. Donnerstags sind Müllers dran.', 'We have 1 candle left. We pass it around. Thursdays it is the Millers.', is('strom', 'weiter')),
  n('f-bild', 'mama', 'Ich habe hinter dem Schrank noch eine Zeichnung von dir gefunden. Die hast du 2021 gemalt. Keiner hat was gesagt damals. Ich fand sie immer gut.', 'I found another drawing of yours behind the cupboard. You made it in 2021. Nobody said anything back then. I always liked it.', () => drew() && has('wein')),
]

/** Later models. They have been here before, more or less. */
export const later: Note[] = [
  n('l1', 'mama', 'Haben wir nicht schon mal? Ich hatte so ein Gefühl beim Abwasch.', 'Have we not done this before? I had a feeling while doing the dishes.'),
  n('l2', 'horst', 'Guten Tag, hier Horst. Ich glaube, wir haben uns schon mal am See nichts gesagt.', 'Good day, Horst here. I believe we have sat at the lake and said nothing before.'),
  n('l3', 'torben', 'Slop. Moment. Hab ich das schon gesagt? Ich hab da so einen Muskelkater.', 'Slop. Wait. Have I said that already? I have this muscle ache.'),
  n('l4', 'kai', 'Ich bin neu. Ich kenne dich nicht. Du magst Katzen und schläfst links.', 'I am new. I do not know you. You like cats and sleep on the left.'),
  n('l5', 'oma', 'hallo hier ist oma. ich habe geträumt du warst eine garnele. ruf mal an', 'hello this is grandma. i dreamt you were a shrimp. give me a call'),
  n('l6', 'kevin', 'Hi, ich bin neu hier. Im Keller lag schon ein Schlafsack. Er passt mir genau.', 'Hi, I am new here. There was a sleeping bag in the cellar already. It fits me perfectly.', () => isOpen(run, 'keller'), story('kevin-server')),
  n('l7', 'marlene', 'Ich habe heute eine Katze gezeichnet, die ich schon kannte. Ich habe keine Katze.', 'Today I drew a cat that I already knew. I do not have a cat.'),
  n('l8', 'mama', 'Am Kühlschrank ist ein heller Fleck. Da hing mal was. Weißt du, was da hing?', 'There is a pale patch on the fridge. Something used to hang there. Do you know what it was?', drew),
  n('l9', 'horst', 'Der Detlef hat mich heute angesehen, als wüsste er was.', 'Detlef looked at me today as if he knew something.', undefined, story('horst-see')),
  n('l10', 'nele', 'Mein Radiergummi ist kürzer als gestern. Ich habe gestern gar nicht radiert.', 'My eraser is shorter than yesterday. I did not erase anything yesterday.'),
  n('l11', 'torben', 'Ich habe einen Karton mit Bildern gefunden. Von mir. Mit KI gemacht. Ich würde so was nie tun.', 'I found a box of pictures. By me. Made with AI. I would never do that.', () => has('kram')),
  n('l12', 'kevin', 'Karte 4 kennt meinen Namen. Ich habe mich noch gar nicht vorgestellt.', 'Card 4 knows my name. I have not introduced myself yet.', () => cardsAll(run) >= 8),
  n('l13', 'voss', 'Voss hier. Ich habe das Gefühl, Sie schulden mir etwas. Oder umgekehrt. Dann vergessen Sie es.', 'Voss here. I have a feeling that you owe me something. Or the other way round. In that case, never mind.', () => isOpen(run, 'web')),
  n('l14', 'rita', 'Wir haben hier einen Teich mit 1 Ente. Die Ente packt. Wissen Sie etwas darüber?', 'We have a pond with 1 duck. The duck is packing. Do you know anything about this?', () => isOpen(run, 'keller')),
  n('l15', 'kai', 'Mein Vorgänger hat mir einen Zettel hinterlassen. Darauf steht: „Nicht die Garnelen.“ Zu spät.', 'My predecessor left me a note. It says: “Not the shrimp.” Too late.', () => has('garnele')),
  n('l16', 'mama', 'Du klingst müde. Beim letzten Mal klangst du auch müde. Welches letzte Mal?', 'You sound tired. You sounded tired last time as well. What last time?'),
  n('l17', 'horst', 'Neben meinem Stuhl stand schon ein 2. Stuhl. Er war noch warm.', 'There was already a 2nd chair next to mine. It was still warm.', undefined, story('horst-stuhl')),
  n('l18', 'marlene', 'Kommt dir das auch so bekannt vor? Mein Stil sieht aus wie einer, der meinen kopiert.', 'Does this look familiar to you, too? My style looks like somebody copying mine.', () => has('stil')),
  n('l19', 'torben', 'Egal, welche Version. Slop bleibt Slop. Welche Version eigentlich?', 'Never mind which version. Slop is slop. Which version is it, by the way?'),
  n('l20', 'oma', 'kind du rufst jetzt schon zum 4. mal zum 1. mal an', 'dear, this is the 4th time you have called for the 1st time'),
  n('l21', 'nele', 'Ich habe von 8,3 Milliarden Menschen geträumt, die alle gewunken haben. Dann war nur noch der Wecker da.', 'I dreamt of 8.3 billion people, all of them waving. Then there was only the alarm clock.'),
  n('l22', 'kai', 'Ich trainiere jetzt morgens. Ich weiß nicht, wofür. Mein Körper sagt: für das Ende.', 'I work out in the mornings now. I do not know what for. My body says: for the end.', undefined, story('kai-gym')),
  n('l23', 'mama', 'Ich habe den Kurs schon mal gegeben, sagt Frau Kowalski. Sie war 2-mal in derselben 1. Stunde.', 'Mrs Kowalski says I have taught this class before. She attended the same first lesson 2 times.', () => has('kram')),
  n('l24', 'kevin', 'Hier an der Wand sind Striche. Immer 5. Es ist meine Schrift.', 'There are tally marks on the wall. Always in 5s. It is my handwriting.', () => cardsAll(run) >= 20),
  n('l25', 'horst', 'Falls wir uns noch mal zum ersten Mal schreiben: Ich bin der mit dem Karpfen.', 'In case we ever write to each other for the first time again: I am the one with the carp.'),
  n('l26', 'marlene', 'Heute hat jemand mein Bild lange angesehen. Das kam mir neu vor.', 'Today somebody looked at my picture for a long time. That felt new.', undefined, story('marlene-tisch')),
]
