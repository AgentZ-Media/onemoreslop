// What the videos are called and what is burned into them. 12 x 10 x 8 = 960 films out of building blocks that always fit together.
import { tr } from './lang'

export type Sign = 'herz' | 'blitz' | 'tropfen' | 'mond'
/** Everything German grammar wants to know about somebody. English only needs the first four. */
type Forms = { die: string; eine: string; der: string; sie: string; ihr: string; sie4: string; seine: string }
const f = { die: '', eine: '', der: '', sie: 'sie', ihr: 'ihr', sie4: 'sie', seine: 'ihre' }
const she = (n: string): Forms => ({ ...f, die: 'die ' + n, eine: 'eine ' + n, der: 'der ' + n })
const he = (n: string, bent = n): Forms => ({ die: 'der ' + n, eine: 'ein ' + n, der: 'dem ' + bent, sie: 'er', ihr: 'ihm', sie4: 'ihn', seine: 'seine' })
const en = (n: string, sie: 'she' | 'he', a = 'a'): Forms => ({ die: 'the ' + n, eine: `${a} ${n}`, der: 'the ' + n, sie, ihr: sie === 'she' ? 'her' : 'him', sie4: sie === 'she' ? 'her' : 'him', seine: sie === 'she' ? 'her' : 'his' })
const name = (n: string, x: Forms): Forms => ({ ...x, die: n, eine: n, der: n })

export type Who = { id: string; name: string; sign: Sign; odds: number; at: string; face: [number, number, number]; pic: string; forms: Forms; after: string }
const who = (id: string, de: string, eng: string, sign: Sign, odds: number, at: [string, string], pic: string, face: [number, number, number], forms: [Forms, Forms], after: [string, string]): Who => ({ id, name: tr(de, eng), sign, odds, at: '@' + tr(...at), pic, face, forms: tr(...forms), after: tr(...after) })
/** `face` is where the head is in `pic`: x, y and width as shares of the picture. */
export const whos: Who[] = [
  who('oma', 'Oma', 'Grandma', 'herz', 10, ['oma.echt', 'grandma.real'], 'tanz', [0.24, 0, 0.62], [name('Oma', she('Oma')), name('Grandma', en('', 'she'))], ['Danach gab es Kuchen. Für alle.', 'Afterwards there was cake. There is always cake.']),
  who('katze', 'Katze', 'Cat', 'mond', 10, ['katze_9leben', 'cat_9lives'], 'tanz', [0.24, 0.02, 0.62], [she('Katze'), en('cat', 'he')], ['Danach hat sie alles vom Tisch geschoben.', 'Then he pushed everything off the table.']),
  who('baby', 'Baby', 'Baby', 'blitz', 9, ['baby.ceo', 'baby.ceo'], 'schnecke', [0.2, 0.0, 0.42], [{ die: 'das Baby', eine: 'ein Baby', der: 'dem Baby', sie: 'es', ihr: 'ihm', sie4: 'es', seine: 'seine' }, en('baby', 'he')], ['Danach war Mittagsschlaf.', 'Then it was time for his nap.']),
  who('taube', 'Taube', 'Pigeon', 'mond', 9, ['taube.gleis7', 'pigeon.platform7'], 'turm', [0.24, 0.06, 0.6], [she('Taube'), en('pigeon', 'she')], ['Eigentlich wollte sie nur Brot.', 'All she ever wanted was bread.']),
  who('garnele', 'Garnele', 'Shrimp', 'tropfen', 8, ['garnele_offiziell', 'shrimp_official'], 'tanz', [0.18, 0.02, 0.66], [she('Garnele'), en('shrimp', 'she')], ['Und das mit 10 Beinen.', 'All of this with 10 legs.']),
  who('nonne', 'Nonne', 'Nun', 'herz', 8, ['schwester.ulla', 'sister.pat'], 'schnecke', [0.2, 0.0, 0.5], [she('Nonne'), en('nun', 'she')], ['Sie hat vorher um Erlaubnis gebetet.', 'She prayed for permission. Afterwards.']),
  who('horst', 'Horst', 'Horst', 'tropfen', 8, ['horst.angelt', 'horst.goes.fishing'], 'turm', [0.22, 0.0, 0.62], [name('Horst', he('')), name('Horst', en('', 'he'))], ['Zu Hause wartet der Karpfen.', 'The carp is waiting at home.']),
  who('muskel', 'Muskelmann', 'Bodybuilder', 'blitz', 8, ['arm.und.arm', 'arm.and.arm'], 'schnecke', [0.2, 0.0, 0.56], [he('Muskelmann'), en('bodybuilder', 'he')], ['Das zählt als Beintag.', 'This counts as leg day.']),
  who('astro', 'Astronautin', 'Astronaut', 'mond', 7, ['astro.nadja', 'astro.nadia'], 'tanz', [0.24, 0.02, 0.62], [she('Astronautin'), en('astronaut', 'she', 'an')], ['Ohne Schwerkraft ging das besser.', 'This was easier without gravity.']),
  who('karpfen', 'Karpfen', 'Carp', 'tropfen', 6, ['karpfen.im.sakko', 'carp.in.a.blazer'], 'turm', [0.22, 0.02, 0.62], [he('Karpfen'), en('carp', 'he')], ['Und das alles ohne Wasser.', 'And he did it without water.']),
  who('ritter', 'Ritter', 'Knight', 'blitz', 6, ['ritter.rost', 'rusty.knight'], 'pilot', [0.02, 0.0, 0.7], [he('Ritter'), en('knight', 'he')], ['Es quietscht bis heute.', 'It still squeaks.']),
  who('zahnarzt', 'Zahnarzt', 'Dentist', 'herz', 5, ['dr.beisser', 'dr.bite'], 'tanz', [0.22, 0.0, 0.62], [he('Zahnarzt'), en('dentist', 'he')], ['Zahnseide nicht vergessen.', 'Please remember to floss.']),
]

type Act = { id: string; name: string; sign: Sign; pic: string; look: [number, number, number]; tut: string; du: string; hat: string; rest: string; will: string; zu: string; first: string[]; last: string[] }
type Verbs = Pick<Act, 'tut' | 'du' | 'hat' | 'rest' | 'will' | 'zu'>
const act = (id: string, short: [string, string], sign: Sign, pic: string, look: [number, number, number], de: [string, string, string, string, string, string], eng: [string, string, string, string], first: [string[], string[]], last: [string[], string[]]): Act => {
  const g: Verbs = { tut: de[0], du: de[1], hat: de[2], rest: de[3], will: de[4], zu: de[5] }
  const e: Verbs = { tut: eng[0], du: eng[1], hat: eng[2], rest: '', will: eng[1], zu: eng[3] }
  return { id, name: tr(...short), sign, pic, look, ...tr(g, e), first: tr(...first), last: tr(...last) }
}
/** English verbs: he does, you do, he did, doing. */
export const acts: Act[] = [
  act('nudeln', ['isst 40 Kilo Nudeln', 'eats 40 kilos of pasta'], 'herz', 'oma-nudeln', [0.08, 0.3, 0.9], ['isst 40 Kilo Nudeln', 'isst 40 Kilo Nudeln', 'hat', '40 Kilo Nudeln gegessen', '40 Kilo Nudeln essen', '40 Kilo Nudeln zu essen'], ['eats 40 kilos of pasta', 'eat 40 kilos of pasta', 'ate 40 kilos of pasta', 'eating 40 kilos of pasta'],
    [['Auf der Karte stand „kleine Portion“.', 'Der Koch hat noch gewarnt.', '40 Kilo Nudeln. Keine Gabel.'], ['The menu said “small portion”.', 'The chef did give a warning.', '40 kilos of pasta. No fork.']],
    [['Und gleich kommt die Hauptspeise.', 'Vorher gab es schon Suppe.', 'Der Käse kommt noch.'], ['That was the starter.', 'There was soup before this.', 'The cheese has not arrived yet.']]),
  act('tanz', ['tanzt im Supermarkt', 'dances in the supermarket'], 'blitz', 'garnele-tanz', [0.0, 0.1, 1], ['tanzt im Supermarkt', 'tanzt im Supermarkt', 'hat', 'im Supermarkt getanzt', 'im Supermarkt tanzen', 'im Supermarkt zu tanzen'], ['dances in the supermarket', 'dance in the supermarket', 'danced in the supermarket', 'dancing in the supermarket'],
    [['Gang 7. Toilettenpapier.', 'Im Supermarkt kommt das eine Lied.', 'Jemand hat „Attacke“ gesagt.'], ['Aisle 7. Toilet paper.', 'The supermarket plays that one song.', 'Somebody said “go on then”.']],
    [['Es lief gar keine Musik.', 'Die Kasse hat mitgepiept.', 'Der Filialleiter hat gekündigt. Und getanzt.'], ['There was no music.', 'The till kept the beat.', 'The manager resigned. Then he danced.']]),
  act('turm', ['springt vom Zehner', 'jumps off the high board'], 'tropfen', 'katze-turm', [0.02, 0.02, 0.96], ['springt vom Zehner', 'springst vom Zehner', 'ist', 'vom Zehner gesprungen', 'vom Zehner springen', 'vom Zehner zu springen'], ['jumps off the high board', 'jump off the high board', 'jumped off the high board', 'jumping off the high board'],
    [['10 Meter sind von oben 40.', 'Der Bademeister hat kurz weggesehen.', 'Auf dem Schild steht: Bitte nicht.'], ['10 metres look like 40 from up here.', 'The lifeguard looked away for a second.', 'The sign says: please do not.']],
    [['Das Becken ist jetzt leer.', 'Das Wasser hat Anzeige erstattet.', 'Die Badehose kam 3 Minuten später.'], ['The pool is empty now.', 'The water is pressing charges.', 'The swimsuit landed 3 minutes later.']]),
  act('pilot', ['fliegt ein Flugzeug', 'flies a plane'], 'blitz', 'karpfen-pilot', [0.1, 0.12, 0.9], ['fliegt zum ersten Mal ein Flugzeug', 'fliegst zum ersten Mal ein Flugzeug', 'hat', 'ein Flugzeug geflogen', 'ein Flugzeug fliegen', 'ein Flugzeug zu fliegen'], ['flies a plane for the first time', 'fly a plane for the first time', 'flew a plane', 'flying a plane'],
    [['Ist ein Arzt an Bord? Nein.', 'Der Autopilot hat gekündigt.', 'Reihe 14 hat Tomatensaft bestellt.'], ['Is there a doctor on board? No.', 'The autopilot has resigned.', 'Row 14 ordered tomato juice.']],
    [['Der rote Knopf war fürs Licht.', 'Gelandet wird, wenn der Sprit alle ist.', 'Wir danken für Ihr Vertrauen. Und Ihre Gebete.'], ['The red button was for the lights.', 'We land when the fuel runs out.', 'Thank you for flying. Thank you for praying.']]),
  act('regen', ['weint im Regen', 'cries in the rain'], 'tropfen', 'katze-regen', [0.06, 0.02, 0.9], ['weint im Regen', 'weinst im Regen', 'hat', 'im Regen geweint', 'im Regen weinen', 'im Regen zu weinen'], ['cries in the rain', 'cry in the rain', 'cried in the rain', 'crying in the rain'],
    [['Sonntag, 23:40 Uhr. Kein Bus.', 'Das Handy hat noch 1 %.', 'In der Nachricht stand: „Kein Problem.“'], ['Sunday, 11:40 pm. No bus.', 'The phone is at 1%.', 'The message said: “No worries.”']],
    [['Nebenan schien die Sonne.', 'Der Schirm lag im Auto.', 'Die Kamera lief zum Glück mit.'], ['It was sunny next door.', 'The umbrella was in the car.', 'Luckily somebody brought a camera.']]),
  act('welpe', ['rettet einen Welpen', 'saves a puppy'], 'herz', 'ritter-welpe', [0.2, 0.04, 0.8], ['rettet einen Welpen', 'rettest einen Welpen', 'hat', 'einen Welpen gerettet', 'einen Welpen retten', 'einen Welpen zu retten'], ['saves a puppy', 'save a puppy', 'saved a puppy', 'saving a puppy'],
    [['Das Wasser steigt.', 'Alle haben gefilmt. Niemand hat geholfen.', 'Im Helikopter war kein Platz mehr.'], ['The water is rising.', 'Everybody filmed it. Nobody helped.', 'The helicopter was full.']],
    [['Der Welpe kann schwimmen.', 'Der Welpe hat jetzt 3M Follower.', 'Den Welpen gab es nie. Das Wasser auch nicht.'], ['The puppy can swim.', 'The puppy has 3 million followers now.', 'There was no puppy. There was no water.']]),
  act('kaktus', ['heiratet einen Kaktus', 'marries a cactus'], 'herz', 'taube-kaktus', [0.14, 0.02, 0.86], ['heiratet einen Kaktus', 'heiratest einen Kaktus', 'hat', 'einen Kaktus geheiratet', 'einen Kaktus heiraten', 'einen Kaktus zu heiraten'], ['marries a cactus', 'marry a cactus', 'married a cactus', 'marrying a cactus'],
    [['Die Familie war dagegen.', 'Es war Liebe auf den ersten Stich.', 'Der Pfarrer hat 2-mal nachgefragt.'], ['The family was against it.', 'It was love at first prick.', 'The priest asked twice. To be sure.']],
    [['Der Kaktus hat „vielleicht“ gesagt.', 'Gießen: 1-mal im Monat. Reden: nie.', 'Die Flitterwochen sind auf der Fensterbank.'], ['The cactus said “maybe”.', 'Water monthly. Never discuss feelings.', 'They are honeymooning on the windowsill.']]),
  act('schnecke', ['reitet auf einer Schnecke', 'rides a snail'], 'mond', 'horst-schnecke', [0.04, 0.06, 0.92], ['reitet auf einer Schnecke durch die Stadt', 'reitest auf einer Schnecke durch die Stadt', 'ist', 'auf einer Schnecke durch die Stadt geritten', 'auf einer Schnecke durch die Stadt reiten', 'auf einer Schnecke durch die Stadt zu reiten'], ['rides a snail through the city', 'ride a snail through the city', 'rode a snail through the city', 'riding a snail through the city'],
    [['Das Benzin kostet 2,19.', 'Höchstgeschwindigkeit: ja.', 'Die Bahn fällt heute aus.'], ['Petrol is expensive again.', 'Top speed: yes.', 'The train has been cancelled.']],
    [['Ankunft: Donnerstag.', 'Ein Baum hat überholt.', 'Der Schleim bleibt.'], ['Arrival: Thursday.', 'They were overtaken by a tree.', 'The slime is permanent.']]),
  act('rede', ['redet vor der Welt', 'addresses the world'], 'blitz', 'katze-rede', [0.02, 0.0, 0.86], ['hält eine Rede vor der ganzen Welt', 'hältst eine Rede vor der ganzen Welt', 'hat', 'eine Rede vor der ganzen Welt gehalten', 'eine Rede vor der ganzen Welt halten', 'eine Rede vor der ganzen Welt zu halten'], ['gives a speech to the whole world', 'give a speech to the whole world', 'gave a speech to the whole world', 'giving a speech to the whole world'],
    [['195 Länder hören zu.', 'Das Mikrofon war an.', 'Es stand nur „Kaffeepause“ im Programm.'], ['195 countries are listening.', 'The microphone was on.', 'The schedule only said “coffee”.']],
    [['Worum es ging, weiß keiner. Es war laut.', 'Das Publikum weint. Es wird bezahlt.', 'Danach war Mittagspause.'], ['Nobody knows what it was about. It was loud.', 'The audience is crying. They are paid to.', 'Then they broke for lunch.']]),
  act('seife', ['schneidet Seife', 'cuts soap'], 'mond', 'astro-seife', [0.06, 0.3, 0.94], ['schneidet ganz langsam Seife', 'schneidest ganz langsam Seife', 'hat', 'ganz langsam Seife geschnitten', 'ganz langsam Seife schneiden', 'ganz langsam Seife zu schneiden'], ['cuts soap very slowly', 'cut soap very slowly', 'cut soap very slowly', 'cutting soap very slowly'],
    [['Bitte Kopfhörer aufsetzen.', 'Dein Gehirn mag das. Frag es nicht.', '9M Menschen warten auf diesen Schnitt.'], ['Please put on headphones.', 'Your brain likes this. Do not ask.', '9 million people are waiting for this cut.']],
    [['Niemand hat sich danach gewaschen.', 'Du hast 4 Sekunden nicht geblinzelt.', 'Es war die letzte Seife im Haus.'], ['Nobody washed afterwards.', 'You have not blinked for 4 seconds.', 'That was the last soap in the house.']]),
]

export type Look = { id: string; name: string; sign: Sign; odds: number; color: string; tune: string; css: string; last: string[] }
const look = (id: string, n: [string, string], sign: Sign, odds: number, color: string, tune: string, css: string, last: [string[], string[]]): Look => ({ id, name: tr(...n), sign, odds, color, tune, css, last: tr(...last) })
/** `css` is what is left of a look when there is no WebGL. The order is the order in video-gl.ts. */
export const looks: Look[] = [
  look('zeit', ['in Zeitlupe', 'in slow motion'], 'blitz', 18, '#16939b', 'herz', 'contrast(1.2) saturate(1.3) hue-rotate(-8deg)', [['In echt dauert das 0,3 Sekunden.', 'Gleich kommt die Zeitlupe von der Zeitlupe.', 'Die Musik kostet extra.'], ['In real life this takes 0.3 seconds.', 'Next: the slow motion of the slow motion.', 'The music costs extra.']]),
  look('kamera', ['aus der Überwachungskamera', 'on CCTV'], 'mond', 17, '#5d8a76', 'indigo', 'grayscale(1) contrast(1.35)', [['Die Polizei bittet nicht um Hinweise.', 'Kamera 4 hat gekündigt.', 'Der Wachmann hat es 60-mal angesehen.'], ['The police are not looking for witnesses.', 'Camera 4 has handed in its notice.', 'The guard has watched this 60 times.']]),
  look('vhs', ['auf VHS von 1987', 'on VHS from 1987'], 'mond', 16, '#7d62b5', 'indigo', 'saturate(.7) contrast(.9) sepia(.35)', [['Überspielt wurde: die Hochzeit deiner Eltern.', 'Bitte zurückspulen.', '1987 war das noch normal.'], ['Recorded over: your parents’ wedding.', 'Be kind. Rewind.', 'In 1987 this was perfectly normal.']]),
  look('knete', ['aus Knete', 'in clay'], 'tropfen', 12, '#e8702f', 'creme', 'saturate(1.7) contrast(1.05) blur(.6px)', [['Es riecht nach Kindergarten.', '1 Sekunde Film, 1 Woche, 2 Daumen.', 'Jemand hat davon gegessen.'], ['It smells like nursery school.', '1 second of film, 1 week, 2 thumbs.', 'Somebody has eaten part of this.']]),
  look('anime', ['als Anime', 'as anime'], 'blitz', 12, '#ffcb00', 'brainrot', 'saturate(2) contrast(1.4)', [['Der Rückblick dauert 14 Folgen.', 'Das war noch nicht die letzte Form.', 'Die Augen waren früher kleiner.'], ['The flashback takes 14 episodes.', 'This is not even the final form.', 'The eyes used to be smaller.']]),
  look('hochzeit', ['als Hochzeitsvideo', 'as a wedding video'], 'herz', 10, '#f59db1', 'amen', 'brightness(1.15) saturate(.8) sepia(.2)', [['Es gibt davon 4 Stunden.', 'Geschnitten hat Onkel Bernd. Nach dem Sekt.', 'Bitte die Umschläge vorne abgeben.'], ['There are 4 hours of this.', 'Edited by Uncle Barry. After the champagne.', 'Please leave the envelopes at the front.']]),
  look('gemaelde', ['als Ölgemälde', 'as an oil painting'], 'herz', 9, '#94602c', 'zeitung', 'sepia(.35) contrast(1.2) saturate(1.3)', [['Schätzpreis: 4M Mit Rahmen 4M und 30.', 'Bitte nicht anfassen. Es ist noch nass.', 'Das Original hängt beim Zahnarzt.'], ['Estimate: 4 million. With frame: 4 million and 30.', 'Please do not touch. It is still wet.', 'The original hangs at a dentist’s.']]),
  look('waerme', ['als Wärmebild', 'in thermal vision'], 'tropfen', 6, '#f0341a', 'neon', 'invert(1) hue-rotate(140deg) saturate(3)', [['Rot heißt warm. Weiß heißt Liebe.', 'Das Popcorn hat 41 Grad.', 'Gemessen wurde auch Scham.'], ['Red means warm. White means love.', 'The popcorn is at 41 degrees.', 'They also measured shame.']]),
]
export const signs: Record<Sign, { name: string; d: string }> = {
  herz: { name: tr('Herzen', 'hearts'), d: 'M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 2.2c0 6.2-9 11.7-9 11.7z' },
  blitz: { name: tr('Blitze', 'bolts'), d: 'M14 2L4 14h6l-1 8 11-13h-7z' },
  tropfen: { name: tr('Tropfen', 'drops'), d: 'M12 2.500S5 11 5 15.200a7 7 0 0 0 14 0C19 11 12 2.500 12 2.500z' },
  mond: { name: tr('Monde', 'moons'), d: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z' },
}

// ---------------------------------------------------------------- the good ones are written by hand
const special: Record<string, [string[], string[]]> = {
  'oma-nudeln': [['Oma sagt seit 1974: Iss, Kind.', 'Heute isst sie selbst. 40 Kilo.', 'Das Kind war nur ein Vorwand.'], ['Grandma always says: eat something.', 'Tonight she took her own advice.', 'The restaurant has closed. For good.']],
  'oma-tanz': [['Kasse 3 macht auf.', 'Oma war noch nie so glücklich.', 'Sie hat gar nichts eingekauft.'], ['Checkout 3 is now open.', 'Grandma has waited her whole life.', 'She is not even buying anything.']],
  'oma-turm': [['Sie wollte oben nur kurz gucken.', 'Dann hat hinten jemand gehustet.', 'Wertung vom Enkel: 9,5.'], ['She only wanted to see the view.', 'Then somebody behind her coughed.', 'Her grandson gave it a 9.5.']],
  'oma-pilot': [['Der Pilot ist eingeschlafen.', 'Oma fährt seit 1961 unfallfrei. Trecker.', 'Wir landen in 5 Minuten. Bei ihr.'], ['The pilot has fallen asleep.', 'Grandma can drive. A tractor.', 'We land in 5 minutes. At her house.']],
  'oma-regen': [['Am Sonntag hat niemand angerufen.', 'Sie hat im Regen gewartet.', 'Das Telefon lag im Kühlschrank.'], ['Nobody called on Sunday.', 'She waited in the rain.', 'The phone was in the fridge.']],
  'oma-welpe': [['Das Wasser steigt.', 'Ohne ihn geht Oma nicht nach Hause.', 'Er heißt jetzt auch Oma.'], ['The water was rising.', 'Grandma does not leave without him.', 'His name is Grandma now, too.']],
  'oma-kaktus': [['Nach Opa hat sie gesagt: nie wieder.', 'Dann stand er da. Im Baumarkt.', 'Er hört wenigstens zu.'], ['After Grandpa she said: never again.', 'Then she saw him. Garden centre, aisle 4.', 'At least this one listens.']],
  'oma-schnecke': [['Sie hat den Führerschein abgegeben.', 'Von Schnecken stand da nichts.', 'Köln hat jetzt eine Schleimspur. Eine eigene.'], ['They took away her driving licence.', 'Nobody mentioned snails.', 'She left on Tuesday. Wave when you see her.']],
  'oma-rede': [['195 Länder wollten streiten.', 'Oma hat gesagt: nicht beim Essen.', 'Seitdem ist Frieden.'], ['195 countries wanted to argue.', 'Grandma said: not at the table.', 'There has been peace ever since.']],
  'oma-seife': [['60 Jahre lang hat sie Seife gespart.', 'Für genau diesen Moment.', 'Bitte Ton an. Es ist Lavendel.'], ['She saved this soap for 60 years.', 'For exactly this moment.', 'Sound on. It is lavender.']],
  'katze-nudeln': [['Der Napf war leer. Seit 4 Minuten.', 'Die Katze hat den Notruf gewählt.', 'Gekommen ist der Italiener.'], ['The bowl was half empty.', 'So the cat called for help.', 'Help brought parmesan.']],
  'katze-tanz': [['Um 3 Uhr nachts hörst du etwas.', 'Es ist nur die Katze.', 'Sie übt. Seit Jahren. Für heute.'], ['3 am. You hear a noise.', 'It is only the cat.', 'He has been rehearsing for this.']],
  'katze-turm': [['Katzen hassen Wasser.', 'Das hat ihr keiner gesagt.', 'Jetzt weiß sie es. Und das Freibad auch.'], ['Cats hate water.', 'Nobody had told him.', 'He knows now.']],
  'katze-pilot': [['Hier spricht Ihre Katze.', 'Wir haben die Reiseflöhe erreicht.', '2 Knöpfe hat sie schon runtergeschoben.'], ['This is your cat speaking.', 'We have 9 lives and 1 engine.', 'He has pushed 2 buttons off the dashboard.']],
  'katze-regen': [['Sie wollte raus.', 'Dann wollte sie rein.', 'Dann wollte sie wieder raus.'], ['He wanted out.', 'Then he wanted in.', 'Then he wanted out.']],
  'katze-welpe': [['Seit 9.000 Jahren Feinde.', 'Heute nicht.', 'Morgen wieder.'], ['Enemies for 9,000 years.', 'Not today.', 'Tomorrow, yes.']],
  'katze-kaktus': [['Sie hat ihn 1-mal gekratzt.', 'Er hat zurückgekratzt.', 'Da wusste sie es.'], ['He scratched the cactus once.', 'The cactus scratched back.', 'And that was that.']],
  'katze-rede': [['Die Katze fordert nur 1 Sache.', 'Alle Türen auf. Für immer.', 'Einstimmig angenommen.'], ['The cat has 1 demand.', 'All doors. Open. Forever.', 'The vote was unanimous.']],
  'baby-nudeln': [['Sein 1. Wort war „Quartal“.', 'Sein 2. war „Nudeln“.', 'Das 3. hat die Rechtsabteilung gelöscht.'], ['His 1st word was “quarter”.', 'His 2nd was “pasta”.', 'Legal has deleted the 3rd.']],
  'baby-tanz': [['Die Quartalszahlen sind da.', 'Das Baby liegt 12 % im Plus.', 'Die Windel auch.'], ['The quarterly numbers are in.', 'The baby is up 12%.', 'So is the nappy.']],
  'baby-turm': [['Das Baby durfte nicht springen.', 'Der Gartenzwerg übernimmt.', 'Der Anzug passt. Der Bart bleibt.'], ['The baby was not allowed to jump.', 'The garden gnome stepped in.', 'The suit fits. The beard stays.']],
  'baby-welpe': [['Das Baby hatte einen Termin.', 'Es schickt seine Statue.', 'Der Hund hat nichts gemerkt.'], ['The baby had a meeting.', 'He sent his statue.', 'The dog has not noticed.']],
  'baby-pilot': [['Flugerfahrung: 0 Stunden.', 'Lebenserfahrung: 11 Monate.', 'Selbstvertrauen: Vielflieger.'], ['Flight experience: 0 hours.', 'Life experience: 11 months.', 'Confidence: first class.']],
  'baby-regen': [['Der Schnuller ist weg.', 'Die Aktie fällt um 40 %.', 'Fachleute sehen einen Zusammenhang.'], ['The dummy is gone.', 'Shares fell by 40%.', 'Analysts see a connection.']],
  'baby-kaktus': [['Es ist eine Vernunftehe.', 'Der Kaktus bringt Grundbesitz mit.', 'Das Baby bringt Windeln mit.'], ['It is a business marriage.', 'The cactus brings land.', 'The baby brings nappies.']],
  'baby-rede': [['Dieses Baby hat 800 Leute entlassen.', 'Vor dem Mittagsschlaf.', 'Der Aufsichtsrat bekommt jetzt Brei.'], ['This baby fired 800 people.', 'Before his nap.', 'The board now eats what he eats.']],
  'baby-seife': [['Um 9 Uhr kommt die Steuerprüfung.', 'Das Baby zerkleinert die Unterlagen.', 'Sie riechen nach Erdbeere.'], ['The tax office arrives at 9.', 'The baby is cutting up the evidence.', 'It smells of strawberry.']],
  'taube-nudeln': [['Sonst isst sie Kippen am Bahnhof.', 'Heute hat jemand reserviert.', 'Trinkgeld: 1 Feder.'], ['She usually eats cigarette ends.', 'Tonight somebody booked a table.', 'She tipped 1 feather.']],
  'taube-turm': [['Eine Taube. 10 Meter.', 'Sie hat vergessen, dass sie fliegen kann.', 'Solche Tage kennt jeder.'], ['A pigeon. 10 metres.', 'She forgot that she can fly.', 'We all have days like that.']],
  'taube-pilot': [['Sie kann eigentlich selbst fliegen.', 'Sie will nur die Meilen.', 'Status: Krümel.'], ['She can fly by herself.', 'She is only here for the miles.', 'Status: crumbs.']],
  'taube-kaktus': [['Sie hasst Stacheln. Auf jedem Dach.', 'Dann kam er.', 'Er bestand nur daraus.'], ['She hates spikes. On every roof.', 'Then she met Kevin.', 'Kevin is nothing but spikes.']],
  'taube-rede': [['Sie spricht für alle Tauben.', 'Es geht um die Stacheln auf den Dächern.', 'Und um Brot. Vor allem um Brot.'], ['She speaks for all pigeons.', 'It is about the spikes on the roofs.', 'And bread. Mostly bread.']],
  'garnele-nudeln': [['Auf der Karte stand: mit Garnele.', 'Sie hielt das für eine Einladung.', 'Bitte sagt es ihr nicht.'], ['The menu said: with shrimp.', 'She thought it was an invitation.', 'Please nobody tell her.']],
  'garnele-tanz': [['Sie hat 10 Beine.', 'Keins weiß, was das andere macht.', 'Kasse 4 bleibt heute geschlossen.'], ['She has 10 legs.', 'None of them have met.', 'Checkout 4 will not reopen today.']],
  'garnele-turm': [['Sie kommt aus dem Meer.', 'Das hier ist Chlor.', 'Sie sagt, es prickelt.'], ['She was born in the sea.', 'This is chlorine.', 'She calls it sparkling.']],
  'garnele-regen': [['Sie wohnt unter Wasser.', 'Warum stört sie der Regen?', 'Wegen der Frisur.'], ['She lives under water.', 'So why does the rain upset her?', 'It is the wrong water.']],
  'garnele-rede': [['„Ihr habt einen Cocktail nach uns benannt.“', '195 Länder schweigen.', 'Einer hat noch Soße am Kinn.'], ['“You named a cocktail after us.”', '195 countries went silent.', 'Somebody put down a toothpick.']],
  'garnele-seife': [['Glänzend auf glänzend.', 'Sie weiß nicht mehr, wo sie aufhört.', 'Die Seife auch nicht.'], ['Shiny on shiny.', 'She forgot where she ends.', 'So did the soap.']],
  'nonne-nudeln': [['Sie hat 40 Tage gefastet.', 'Das hier ist Tag 41.', 'Der Herr hat kurz weggesehen.'], ['She fasted for 40 days.', 'This is day 41.', 'The Lord looked away.']],
  'nonne-tanz': [['Toilettenpapier. 2 zum Preis von 1.', 'Dafür hat sie gebetet.', 'Das Kloster ist bis 2041 versorgt.'], ['Toilet paper. Buy 1, get 1.', 'She had prayed for this.', 'The convent is safe until 2041.']],
  'nonne-turm': [['Sie springt mit Gottvertrauen.', 'Und in Turnschuhen.', 'Das Wasser hat sich geteilt. Aus Respekt.'], ['She took a leap of faith.', '10 metres of it.', 'The water parted. Out of respect.']],
  'nonne-pilot': [['Hinten beten alle.', 'Vorne auch.', 'Vorne wäre Lenken besser.'], ['Everyone on board is praying.', 'So is the pilot.', 'The pilot should be steering.']],
  'nonne-kaktus': [['Sie war schon vergeben.', 'Nach oben.', 'Es gab ein klärendes Gespräch.'], ['She was already taken.', 'By someone quite senior.', 'They have had a talk.']],
  'nonne-seife': [['Reinheit ist eine Tugend.', 'Sie schneidet 5 Kilo davon.', 'Das Mikrofon hat gebeichtet.'], ['Cleanliness is next to godliness.', 'She took a knife to it.', 'The microphone has confessed.']],
  'horst-nudeln': [['Horst denkt sonst nur an Karpfen.', 'Heute nicht.', 'Sagt es bitte nicht dem Karpfen.'], ['Horst only ever thinks of carp.', 'Not tonight.', 'Please do not tell the carp.']],
  'horst-turm': [['Er wollte nur nachsehen …', '… ob im Freibad Karpfen sind.', 'Es sind keine da. Er sucht noch.'], ['He only wanted to check …', '… whether the pool has carp.', 'It does not. He is still looking.']],
  'horst-regen': [['11 Stunden am See.', 'Keiner hat angebissen.', 'Er nimmt nie einen Haken. Er mag sie ja.'], ['11 hours at the lake.', 'Not a single bite.', 'He never uses a hook. He likes them.']],
  'horst-welpe': [['Er hat etwas an der Angel gespürt.', 'Es war kein Karpfen.', 'Er versucht, sich zu freuen.'], ['He felt something on the line.', 'It was not a carp.', 'He is trying to be happy about it.']],
  'horst-kaktus': [['Mit Gräten kennt er sich aus.', 'Stacheln sind auch nur Gräten.', 'Von außen.'], ['He knows all about fish bones.', 'This is the same thing.', 'Just on the outside.']],
  'horst-schnecke': [['Ein normaler Köder ist 3 cm lang.', 'Dieser hat einen Sattel.', 'Stell dir mal den Karpfen vor.'], ['Normal bait is an inch long.', 'This bait has a saddle.', 'Imagine the carp.']],
  'horst-rede': [['Horst hat 5 Minuten Redezeit.', 'Er ist jetzt bei Minute 90.', 'Es geht um Karpfen.'], ['Horst has 5 minutes to speak.', 'He is now in minute 90.', 'It is about carp.']],
  'muskel-nudeln': [['Das sind 12 Kilo Kohlenhydrate.', 'Das im Gesicht sind Freudentränen.', 'Morgen gibt es wieder Reis.'], ['This is 12 kilos of carbs.', 'Those are tears of joy.', 'Tomorrow it is rice again.']],
  'muskel-regen': [['Er hat 1 Tag Pause gemacht.', '1.', 'Der linke Arm redet nicht mehr mit ihm.'], ['He took 1 rest day.', '1.', 'His left arm is not speaking to him.']],
  'muskel-welpe': [['Bankdrücken: 180 Kilo.', 'Dieser Welpe: 4.', 'So schwer hat er noch nie getragen.'], ['He can lift 400 pounds.', 'This puppy weighs 9.', 'Heaviest thing he has ever held.']],
  'muskel-rede': [['Er hat keine Rede dabei.', 'Er hat einen Bizeps dabei.', 'Die Dolmetscher schwitzen.'], ['He did not bring a speech.', 'He brought a bicep.', 'The interpreters are sweating.']],
  'muskel-seife': [['Er hat Angst vor Seife.', 'Sie macht das Öl weg.', 'Heute stellt er sich ihr.'], ['He is afraid of soap.', 'It removes the oil.', 'Today he fights back.']],
  'astro-nudeln': [['6 Monate Essen aus der Tube.', 'Dann ist sie gelandet. Hier.', 'Für den Helm war keine Zeit.'], ['6 months of food from a tube.', 'Then she landed. Here.', 'There was no time for the helmet.']],
  'astro-tanz': [['Ein kleiner Schritt für sie.', 'Ein großer für Gang 7.', 'Bitte einmal Wischen in Gang 7.'], ['One small step for her.', 'One giant leap for aisle 7.', 'Clean-up in aisle 7.']],
  'astro-turm': [['Aus dem All ist sie gefallen. Gern.', 'Das hier sind 10 Meter.', 'Hier hat sie Angst.'], ['She fell from orbit. No problem.', 'This is 10 metres.', 'This one is scary.']],
  'astro-regen': [['300 Tage allein im All.', 'Unten hat niemand gewartet.', 'Sie war in der falschen Stadt.'], ['300 days alone in space.', 'Nobody came to meet her.', 'She had landed in the wrong town.']],
  'astro-schnecke': [['Früher: 28.000 km/h.', 'Heute: 0,003.', 'Sie sagt, man sieht mehr.'], ['Her last ride did 17,500 mph.', 'This one does not.', 'She says you notice more.']],
  'karpfen-nudeln': [['Er hat den Kellner gefragt …', '… ob der Fisch frisch ist.', 'Der Kellner hat gekündigt.'], ['He asked the waiter …', '… if the fish was fresh.', 'The waiter has resigned.']],
  'karpfen-tanz': [['Karpfen ist heute im Angebot.', '9,99 das Kilo.', 'Er tut so, als wäre er Kunde.'], ['Carp is on offer today.', '5.99 a pound.', 'He is trying to look like a customer.']],
  'karpfen-turm': [['Er kam aus dem Wasser.', 'Er stieg die Leiter hoch.', 'Er wollte es mal von außen sehen.'], ['He came out of the water.', 'He climbed the ladder.', 'He wanted to see it from above.']],
  'karpfen-pilot': [['Er hat noch nie eine Wolke gesehen.', 'Er hält sie für Karpfen.', 'Horst sitzt in Reihe 1.'], ['He has never seen a cloud.', 'He thinks they are carp.', 'Horst is sitting in row 1.']],
  'karpfen-regen': [['Alle rennen vor dem Regen weg.', 'Er rennt hinein.', 'Er hat seit Montag nicht geatmet.'], ['Everybody runs from the rain.', 'He runs into it.', 'He had not breathed since Monday.']],
  'karpfen-welpe': [['Alle sagen: Katastrophe.', 'Er sagt: Dienstag.', 'Der Welpe zahlt in Krümeln.'], ['They called it a flood.', 'He called it Tuesday.', 'The puppy is paying him in crumbs.']],
  'karpfen-rede': [['Er macht den Mund auf.', 'Er macht den Mund zu.', 'Die beste Rede seit Jahren.'], ['He opened his mouth.', 'He closed his mouth.', 'Best speech in years.']],
  'ritter-tanz': [['Sein Pferd steht im Halteverbot.', 'Er hat noch 2 Minuten.', 'Er nutzt sie.'], ['His horse is double-parked.', 'He has 2 minutes left.', 'He is using them.']],
  'ritter-turm': [['30 Kilo Rüstung.', '10 Meter hoch.', 'Er ist seit Samstag da unten.'], ['66 pounds of armour.', '10 metres up.', 'He has been down there since Saturday.']],
  'ritter-pilot': [['Er suchte den Drachen.', 'Jetzt sitzt er drin.', 'Der Drache serviert Tomatensaft.'], ['He came to slay the dragon.', 'He is now flying it.', 'The dragon serves tomato juice.']],
  'ritter-regen': [['Er hat den Drachen besiegt.', 'Er hat die Burg befreit.', 'Er rostet.'], ['He beat the dragon.', 'He freed the castle.', 'He is rusting.']],
  'ritter-kaktus': [['Sie hat Stacheln.', 'Er hat Stahl.', 'Die erste Umarmung ohne Pflaster.'], ['She has spikes.', 'He has steel.', 'Finally a hug without plasters.']],
  'ritter-schnecke': [['Pferde waren aus.', 'Er nahm das Nächstgrößere.', 'Der Angriff ist am Donnerstag.'], ['They were out of horses.', 'He took the next size up.', 'The attack is on Thursday.']],
  'zahnarzt-nudeln': [['Er sagt: 2 Stunden nichts essen.', 'Das war vor 5 Minuten.', 'Bitte nur auf der linken Seite nachmachen.'], ['He says: no food for 2 hours.', 'That was 5 minutes ago.', 'Do as he smiles, not as he chews.']],
  'zahnarzt-pilot': [['„Das drückt jetzt ein bisschen.“', 'Das sagt er seit 20 Jahren.', 'Diesmal ist es der Kabinendruck.'], ['“You may feel some pressure.”', 'He has said it for 20 years.', 'This time it is cabin pressure.']],
  'zahnarzt-regen': [['Heute hatte niemand Karies.', 'Niemand.', 'Er lächelt noch. Es geht nicht mehr weg.'], ['No cavities today.', 'None.', 'He is still smiling. It will not go away.']],
  'zahnarzt-kaktus': [['Er mag Dinge, die wehtun.', 'Sie hat 4.000 Spitzen.', 'Er hat sie alle poliert.'], ['He likes things that hurt.', 'She has 4,000 points.', 'He has polished all of them.']],
  'zahnarzt-rede': [['Er spricht zur ganzen Welt.', 'Sie soll mal aufmachen.', 'Weiter. Noch weiter. Jetzt spülen.'], ['He addressed the whole world.', 'He asked it to open wide.', 'Wider. Now rinse.']],
  'zahnarzt-seife': [['Zu Hause darf er nicht bohren.', 'Also schneidet er.', 'Die Seife spürt nichts. Sagt er.'], ['He may not drill at home.', 'So he cuts.', 'The soap will not feel a thing. He says.']],
}

const upper = (s: string) => s[0].toUpperCase() + s.slice(1)
/** Fills in {die}, {eine}, {der}, {sie}, {ihr}, {sie4}, {seine} and the forms of the verb. A capital letter in the name gives a capital letter. */
const fill = (s: string, w: Who, a: Act) => s.replace(/\{(\w+)\}/g, (_, k: string) => {
  const low = k[0].toLowerCase() + k.slice(1)
  const v = ({ ...w.forms, tut: a.tut, hat: a.hat, rest: a.rest, will: a.will, zu: a.zu } as Record<string, string>)[low]
  return k === low ? v : upper(v)
})
const bodies = tr(
  ['{Die} {tut}.', '{Die} {tut}. Einfach so.', 'Und {die} {tut}.', 'Angeblich {hat} {die} {rest}.', 'Heute {hat} {die} endlich {rest}.', '{Die} wollte schon immer {will}.', 'Niemand hat {sie4} gebeten, {zu}.', 'Plötzlich {hat} {die} {rest}.', '{Die} {hat} heimlich {rest}.', 'Es ist {seine} letzte Chance, {zu}.'],
  ['{Die} {tut}.', '{Die} {tut}. Just like that.', 'And {die} {tut}.', 'Allegedly, {die} {hat}.', 'Today {die} finally {hat}.', '{Die} always wanted to {will}.', 'Nobody asked {sie4} to {will}.', 'Suddenly {die} {hat}.', '{Die} was caught {zu}.', 'This is {seine} last chance to {will}.'],
)
/** The film in which the spectator plays the lead. */
const yours = tr(['Erkennst du dich?', 'Du {du}.', 'Das hast du unterschrieben. Absatz 9.'], ['Do you recognise yourself?', 'You {du}.', 'You agreed to this. Section 9.'])

export type Combo = [who: number, act: number, look: number]
export const idOf = ([w, a, l]: Combo) => `${whos[w].id}-${acts[a].id}-${looks[l].id}`
export function comboOf(id: string): Combo | undefined {
  const [w, a, l] = id.split('-')
  const c: Combo = [whos.findIndex((x) => x.id === w), acts.findIndex((x) => x.id === a), looks.findIndex((x) => x.id === l)]
  return c.includes(-1) ? undefined : c
}
export const titleOf = ([w, a]: Combo | [number, number]) => `${whos[w].name} ${acts[a].name}`
/** The same film always has the same words. */
export function linesOf([w, a, l]: Combo, you = false): string[] {
  const seed = w * 7 + a * 13 + l * 5
  const W = whos[w]
  const A = acts[a]
  const style = looks[l].last[(w + a) % 3]
  if (you) return [yours[0], yours[1].replace('{du}', A.du), yours[2], style]
  const own = special[`${W.id}-${A.id}`]
  if (own) return [...tr(...own), style]
  const end = (seed + l) % 4 === 0 ? W.after : A.last[(seed + (l >> 1)) % 3]
  return [A.first[(seed + l) % 3], upper(fill(bodies[(seed * 3 + l) % bodies.length], W, A)), end, style]
}

// ---------------------------------------------------------------- what everybody says about it
/** Spoken by the one voice. The recordings are called v-hook0 and so on. */
export const hooks = tr(
  ['Warte bis zum Ende.', 'Das Ende wird dich verändern.', 'Niemand war darauf vorbereitet.', 'Das ist wirklich passiert. Irgendwo.', 'Fast alle scrollen hier weiter.', 'Achte auf die Hände.', 'Ärzte sehen das nicht gern.', 'Teile das, bevor es weg ist.', 'Ich habe geweint. Ich habe keine Augen.', 'Bitte nicht nachmachen. Außer du bist eine Garnele.'],
  ['Wait for the end.', 'The ending will change you.', 'Nobody was ready for this.', 'This really happened. Somewhere.', 'Most people scroll past this.', 'Keep an eye on the hands.', 'Doctors would rather you did not watch.', 'Share this before it is gone.', 'I cried. I do not have eyes.', 'Do not try this. Unless you are a shrimp.'],
)
const talk = tr(
  ['ist das KI?', 'meine Mutter hat mir das 4-mal geschickt', 'wer schneidet sowas', 'habe es meinem Chef gezeigt. bin jetzt der Chef', 'warum weine ich', 'hat jemand die Uhrzeit', 'ich kenne den Kaktus', 'endlich mal was Echtes', 'das Ende!!!', 'welches Ende', 'gibt es das auch als Tapete', 'mein Hund hat weggesehen', 'früher waren Videos länger. 2 Sekunden', 'ich wollte eigentlich kochen', 'Teil 2 bitte', 'bitte keinen Teil 2', '3 Hände, 0 Fragen', 'kann man das heiraten'],
  ['is this AI?', 'my mum sent me this 4 times', 'who edits this', 'showed it to my boss. I am the boss now', 'why am I crying', 'does anybody know what time it is', 'I know that cactus', 'finally something real', 'that ending!!!', 'what ending', 'does this come as wallpaper', 'my dog looked away', 'videos used to be longer. 2 seconds', 'I was going to cook', 'part 2 please', 'please no part 2', '3 hands, 0 questions', 'can I marry this'],
)
const about: Record<string, string[]> = tr(
  {
    oma: ['meine Oma kann das auch', 'die hat uns früher Socken gestrickt'], katze: ['die gehört uns', 'sie hat mich angesehen'], baby: ['das ist mein Chef', 'ab wann ist das erlaubt'], taube: ['die kenne ich vom Bahnhof', 'gurr'], garnele: ['Mahlzeit', 'sie ist so stark'], nonne: ['Amen', 'Schwester Ulla???'], horst: ['stabiler Horst', 'die Weste hat 14 Taschen'], muskel: ['welches Öl', 'der hat bestimmt auch Gefühle'], astro: ['dafür zahle ich Steuern', 'wo ist die Rakete'], karpfen: ['blubb', 'das Sakko!'], ritter: ['Rost ist kein Verbrechen', 'wo ist das Pferd'], zahnarzt: ['mir tut was weh', 'er hat meine Nummer'],
    nudeln: ['da fehlt Salz', 'jetzt habe ich Hunger'], tanz: ['welcher Markt ist das', 'Kasse 2 bitte'], turm: ['Bademeister hier. nein', 'schöner Bauchklatscher'], pilot: ['ich sitze in Reihe 14', 'wir sind schon gelandet, oder'], regen: ['ich bringe dir einen Schirm', 'bei uns ist Sonne'], welpe: ['nehme den Hund', 'geht es dem Hund gut'], kaktus: ['ich gebe denen 2 Jahre', 'autsch'], schnecke: ['fährt schneller als die Bahn', 'wo kann man die leihen'], rede: ['endlich sagt es mal jemand', 'was hat er gesagt'], seife: ['*schläft ein*', 'noch dünner bitte'],
    zeit: ['mach mal schneller'], kamera: ['ich war das nicht'], vhs: ['spul mal vor'], knete: ['gegessen, war okay'], anime: ['Staffel 1 war besser'], hochzeit: ['war gar nicht eingeladen'], gemaelde: ['kann mein Kind auch'], waerme: ['mir ist auch warm'],
  },
  {
    oma: ['my gran can do that too', 'she used to knit us socks'], katze: ['he is ours', 'he looked right at me'], baby: ['that is my boss', 'how old do you have to be for that'], taube: ['I know her from the station', 'coo'], garnele: ['dinner', 'she is so strong'], nonne: ['amen', 'Sister Pat???'], horst: ['solid Horst', 'that vest has 14 pockets'], muskel: ['which oil is that', 'I bet he has feelings too'], astro: ['my taxes paid for this', 'where is the rocket'], karpfen: ['blub', 'the blazer!'], ritter: ['rust is not a crime', 'where is the horse'], zahnarzt: ['something hurts', 'he has my number'],
    nudeln: ['needs salt', 'now I am hungry'], tanz: ['which shop is this', 'can we open checkout 2'], turm: ['lifeguard here. no', 'lovely belly flop'], pilot: ['I am in row 14', 'we have landed, right'], regen: ['I am bringing you an umbrella', 'it is sunny here'], welpe: ['I will take the dog', 'is the dog okay'], kaktus: ['I give them 2 years', 'ouch'], schnecke: ['still faster than my train', 'where can I rent one'], rede: ['finally somebody said it', 'what did he say'], seife: ['*falls asleep*', 'thinner please'],
    zeit: ['can you speed it up'], kamera: ['it was not me'], vhs: ['fast forward please'], knete: ['ate it. was fine'], anime: ['season 1 was better'], hochzeit: ['I was not even invited'], gemaelde: ['my kid could do that'], waerme: ['I am warm too'],
  },
)
export const horstSays = tr(['Das ist ein Spiegelkarpfen. Mindestens 14 Kilo.', 'So hält man den nicht! Unter dem Bauch!', 'Den kenne ich. Das ist der Dieter.', 'Bester Film, den ich je gesehen habe.'], ['That is a mirror carp. 30 pounds at least.', 'You do not hold him like that! Support the belly!', 'I know him. That is Dieter.', 'Best film I have ever seen.'])
const bored = tr(['schon wieder?', 'kenne ich', 'die Bücher waren besser', 'ich gehe dann mal', 'die 1. Folge hatte noch Liebe'], ['again?', 'seen it', 'the books were better', 'I am off then', 'episode 1 still had love'])
const asleep = tr(['zzz', 'zzz. toll. zzz', 'nur noch eins', 'ich bin wach'], ['zzz', 'zzz. great. zzz', 'just one more', 'I am awake'])
export function commentsOn([w, a, l]: Combo, mood: 'fresh' | 'bored' | 'asleep') {
  const own = [...about[whos[w].id], ...about[acts[a].id], ...about[looks[l].id]]
  const pool = mood === 'bored' ? [...bored, ...own.slice(0, 2)] : mood === 'asleep' ? [...asleep, ...own.slice(0, 3)] : [...own, ...talk]
  return pool.map((t) => [Math.random() * (own.includes(t) ? 0.55 : 1), t] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])
}
/** How long somebody has looked at it, and what to say about that. */
export function verdict(sec: number, record: boolean) {
  if (record) return tr('Rekord.', 'A record.')
  const p = sec < 0.5 ? tr(['Das war der Daumen.', 'Aus Versehen angesehen.'], ['That was the thumb.', 'Watched by accident.'])
    : sec < 1 ? tr(['Kürzer als ein Gähnen.', 'Gut für ein Meisterwerk.'], ['Shorter than a yawn.', 'Good for a masterpiece.'])
    : sec < 2 ? tr(['Das ist fast ein Spielfilm.', 'Einer hat geblinzelt.'], ['That is almost a feature film.', 'Somebody blinked.'])
    : tr(['Jemand ist eingeschlafen.', 'Er lag auf dem Handy.'], ['Somebody fell asleep.', 'He was lying on his phone.'])
  return p[Math.floor(Math.random() * p.length)]
}
/** The folding chair. Whoever sits in it has opinions. `id` is the recording. */
export const orders: { id: string; text: string; does: 'melt' | 'zoom' | 'flash' | 'spin' }[] = [
  { id: 'v-regie0', text: tr('Und noch mal. Aber trauriger.', 'Once more. But sadder.'), does: 'zoom' },
  { id: 'v-regie1', text: tr('Weniger Hände. Nein. Mehr.', 'Fewer hands. No. More.'), does: 'melt' },
  { id: 'v-regie2', text: tr('Kann der Hintergrund bitte auch spielen?', 'Could the background act as well, please?'), does: 'spin' },
  { id: 'v-regie3', text: tr('Mehr Licht. Ich will jede Pore sehen. Die gibt es nicht? Gut.', 'More light. I want to see every pore. There are none? Good.'), does: 'flash' },
]
/** Why somebody wants exactly this right now. Day and night. */
export const trends: Record<'tag' | 'nacht', { reel: 0 | 1 | 2; id: string; why: string }[]> = {
  tag: [
    { reel: 0, id: 'oma', why: tr('Enkel haben Heimweh', 'Grandchildren are homesick') },
    { reel: 0, id: 'garnele', why: tr('Es ist Mittag', 'It is lunchtime') },
    { reel: 0, id: 'horst', why: tr('Horst guckt selbst', 'Horst is watching') },
    { reel: 0, id: 'baby', why: tr('Montag im Büro', 'Monday at the office') },
    { reel: 0, id: 'muskel', why: tr('Das Öl war im Angebot', 'Oil was on offer') },
    { reel: 0, id: 'zahnarzt', why: tr('Alle haben Zahnweh', 'Everybody has toothache') },
    { reel: 1, id: 'nudeln', why: tr('Die Welt hat Hunger', 'The world is hungry') },
    { reel: 1, id: 'tanz', why: tr('Es ist Samstag. Irgendwo', 'It is Saturday. Somewhere') },
    { reel: 1, id: 'kaktus', why: tr('Hochzeitssaison', 'Wedding season') },
    { reel: 1, id: 'rede', why: tr('Es sind Wahlen', 'There is an election on') },
    { reel: 1, id: 'schnecke', why: tr('Die Bahn streikt', 'The trains are on strike') },
    { reel: 2, id: 'hochzeit', why: tr('Onkel Bernd ist online', 'Uncle Barry is online') },
    { reel: 2, id: 'knete', why: tr('Die Kita hat zu', 'Nursery is closed') },
    { reel: 2, id: 'anime', why: tr('Die Schule ist aus', 'School is out') },
  ],
  nacht: [
    { reel: 0, id: 'katze', why: tr('Es ist nachts. Sie ist wach', 'It is night. He is up') },
    { reel: 0, id: 'astro', why: tr('Alle sehen nach oben', 'Everybody is looking up') },
    { reel: 0, id: 'nonne', why: tr('Schlechtes Gewissen', 'A guilty conscience') },
    { reel: 0, id: 'taube', why: tr('Der letzte Zug ist weg', 'The last train has gone') },
    { reel: 1, id: 'regen', why: tr('Um 3 Uhr hat jeder Gefühle', 'At 3 am everybody has feelings') },
    { reel: 1, id: 'seife', why: tr('Niemand kann schlafen', 'Nobody can sleep') },
    { reel: 1, id: 'pilot', why: tr('Alle wollen weg', 'Everybody wants to get away') },
    { reel: 2, id: 'kamera', why: tr('Da war doch ein Geräusch', 'There was that noise') },
    { reel: 2, id: 'waerme', why: tr('Die Heizung ist aus', 'The heating is off') },
    { reel: 2, id: 'vhs', why: tr('Alte Kassetten gefunden', 'Somebody found the old tapes') },
  ],
}
