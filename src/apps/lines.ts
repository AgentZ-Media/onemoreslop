// What people answer when the player simply writes to them. The first pattern that fits wins, otherwise they talk about themselves.
import { decided, game, has } from '../kit'
import { lang, tr } from '../lang'
import type { Who as Folk } from '../mail'
import { fmt } from '../kit'

type Rule = [test: RegExp, answers: string[]]
type Mind = { rules: Rule[]; else: string[]; hello: string }
const de: Record<Folk, Mind> = {
  mama: {
    hello: 'Schreib mir ruhig. Ich hab das Handy in der Hand. Glaub ich.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Hallo Schatz. Hast du gegessen?']],
      [/ja\b.*gegessen|gegessen|hunger|essen/i, ['Was denn?', 'Nudeln sind kein Gemüse.']],
      [/lieb|❤|vermiss/i, ['Ich dich auch. Ich hab dich noch als Papier an der Wand.']],
      [/\bki\b|kai|roboter|daumen/i, ['Ist das der Daumen? Der war hier. Er hat das Geschirr angeguckt.', 'Bring ihn mal mit. Isst der was?']],
      [/geld|likes|miete/i, ['Ich hab dir 20 überwiesen. An den falschen. Der freut sich auch.']],
      [/bild|foto|gemalt|zeich/i, ['Das am Kühlschrank ist immer noch das schönste.', 'Schick mir das groß. Nein, größer. Ich such die Brille.']],
      [/garnele/i, ['Ich hab die geteilt. War das falsch?']],
      [/tsch|bis dann|muss los|ciao/i, ['Ruf an! Das hier ist kein Anrufen.']],
      [/\?/, ['Das weiß dein Vater. Der weiß es auch nicht.', 'Frag mich was Leichteres. Zum Beispiel, ob du eine Jacke brauchst.']],
    ],
    else: ['Ok.', 'Schön.', 'Zieh dir was an.', 'Wie macht man hier das Herz? ❤️', 'Oma lässt grüßen. Sie weiß nur nicht, wen.', 'Ich zeig das mal der Nachbarin.'],
  },
  horst: {
    hello: 'Moin. Hier beißt gerade nichts, ich hab Zeit.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Moin.']],
      [/karpfen|fisch|angel/i, ['Der große war heute wieder da. Er hat geguckt. Ich hab zurückgeguckt.', 'Karpfen werden 40 Jahre alt. Die meisten Apps nicht.']],
      [/garnele/i, ['Garnele ist kein Fisch. Mehr sag ich dazu nicht.']],
      [/stuhl|platz|see|kommen|treffen/i, ['Der andere Stuhl ist frei. Bring Brot mit.']],
      [/\bki\b|kai|bild/i, ['Zeig mir eine KI, die 6 Stunden ruhig sitzt.']],
      [/langweil/i, ['Das ist keine Langeweile. Das ist Wasser.']],
      [/\?/, ['Hm.', 'Da muss ich mal den See fragen.']],
    ],
    else: ['Hm.', 'Jo.', 'Schwimmer hat gezuckt. War der Wind.', 'Ich leg das Handy jetzt ins Gras.', 'Schön, dass du schreibst. Musst du aber nicht.'],
  },
  marlene: {
    hello: 'Hi! Ich tippe mit links, rechts ist noch Tinte.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Hi! Nicht wundern, wenn hier ein Fleck ist. Der ist echt.']],
      [/preis|kosten|geld|bezahl|likes/i, ['Eine Katze 40, mit Schnurrhaaren 45. Reichweite nehme ich nicht, die nimmt mein Vermieter auch nicht.']],
      [/klau|trainier|\bki\b|kai/i, ['Er hat meine Katzen gelernt. Alle 312. Er hat nicht mal Hallo gesagt.', 'Ich erkenne meinen Strich. Auch mit 9 Fingern dran.']],
      [/sorry|tut mir leid|entschuldig/i, ['Danke. Das hat hier noch niemand geschrieben.']],
      [/katze/i, ['Von vorn oder beleidigt?']],
      [/schön|toll|super|gut/i, ['Danke. Ich lese das nachher noch mal, langsam.']],
      [/\?/, ['Frag mich nach Version 21.', 'Gute Frage. Ich male sie auf und häng sie hin.']],
    ],
    else: ['Moment, der Kaffee ist schon wieder kalt.', 'Ich zeichne dabei weiter, ja?', 'Der Kunde hat gerade „lebendiger“ geschrieben. Es ist ein Grabstein.', 'Haha. Mit Punkt am Ende, aber ehrlich gemeint.'],
  },
  torben: {
    hello: 'Was.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Was.']],
      [/recht|stimmt|du hast/i, ['…', 'Schreib das bitte öffentlich.']],
      [/slop/i, ['Das ist mein Text.']],
      [/lieb|mag dich|freund/i, ['Lass das.', 'Mein Bildschirm ist gerade beschlagen. Ist nichts.']],
      [/warum|wieso/i, ['Einer muss es ja lesen.']],
      [/draußen|sonne|raus/i, ['War ich. Nachgemacht.']],
      [/\bki\b|kai|bild|garnele/i, ['AI Slop.']],
      [/\?/, ['Das hat eine KI gefragt.', 'Quelle?']],
    ],
    else: ['AI Slop.', 'Gelesen. Abgelehnt.', 'Ich hab das gemeldet. Aus Gewohnheit.', '3 Fehler. Immerhin von dir.'],
  },
  voss: {
    hello: 'Hier Voss. Du hast 30 Sekunden. Ich zahle sie selbst.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Gern. Ich habe dich schon in 4 Folien.']],
      [/nein|kein interesse|stopp/i, ['Ich höre ein Ja mit Anlauf.']],
      [/geld|invest|prozent|%|likes/i, ['Ich gebe dir 1M und bekomme 104 %. Der Rest gehört dir.', 'Geld ist nur Vertrauen mit Komma.']],
      [/mensch|familie|freund/i, ['Menschen sind ein spannender Altbestand.']],
      [/wer bist|was machst/i, ['Ich helfe Dingen, größer zu werden, bis man sie verkaufen muss.']],
      [/garnele/i, ['Garnele ist das neue Öl. Riecht auch so.']],
      [/\?/, ['Die Frage ist das Produkt.', 'Lass uns das nicht beantworten, sondern skalieren.']],
    ],
    else: ['Spannend. Mach das 1.000-mal.', 'Ich leite das an mich weiter.', 'Großartig. Was wäre die Version davon ohne dich?', 'Sitze im Eisbad. Ente sagt auch ja.'],
  },
  rita: {
    hello: 'Rathaus Baggersee, Bürgermeisterin, Vorzimmer und Winterdienst. Guten Tag.',
    rules: [
      [/hallo|^hi\b|hey|moin|guten/i, ['Guten Tag! Sie sind heute der erste Bürger. Der andere kommt dienstags.']],
      [/teich|see|wasser/i, ['Der Teich ist Chefsache. Die Ente auch.']],
      [/ente/i, ['Sie heißt Gisela. Sie wohnt länger hier als ich.']],
      [/strom|licht|steckdose/i, ['Strom ist da, wenn Sie gerade keinen brauchen.']],
      [/beschwer|problem|laut/i, ['Notiert. Mit Uhrzeit. Ich habe jetzt 2 Beschwerden, beide von mir.']],
      [/kai|keller|\bki\b/i, ['Der Daumen hat bei uns einen Hundeausweis beantragt.']],
      [/\?/, ['Das klärt die nächste Sitzung. Ich lade mich gleich ein.']],
    ],
    else: ['Kommt zu den Akten.', 'Vielen Dank, ich stemple das ab.', 'Bitte einmal in dreifacher Ausfertigung.', 'Baggersee grüßt zurück.'].map((s) => s.replace('dreifacher', '3-facher')),
  },
  nele: {
    hello: 'Hallo! Die Katze liegt auf dem Blatt, ich kann also gerade schreiben.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Hallo! Moment, ich such den Radiergummi. Er war auf der Katze.']],
      [/katze|mieze/i, ['Sie hat heute 40 Minuten eine Wand angeguckt. Ich hab sie dabei gemalt. Die Wand.', 'Eine Katze dauert 3 Tage. 2 davon wartet man, bis sie wieder so sitzt.']],
      [/preis|kosten|geld|likes/i, ['Zahl einfach, was dir 4 richtige Beine wert sind.']],
      [/\bki\b|kai|40\.?000/i, ['40.000 am Tag? Da muss er ja nie warten, bis eine Katze guckt.']],
      [/schön|toll|super|gut/i, ['Danke!! Ich les das der Katze vor.']],
      [/\?/, ['Weiß ich nicht. Aber ich könnte es malen.']],
    ],
    else: ['Ich schick dir morgen eine Pfote.', 'Haha, das kommt aufs nächste Blatt.', 'Sie ist aufgestanden!! Bis gleich!!', 'Oh, das ist nett.'],
  },
  kevin: {
    hello: 'hi. hab hier unten 1 balken. er kommt und geht',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['hi. ist es bei euch tag']],
      [/schlaf|müde|pause/i, ['ich hab vorhin geblinzelt, das war sehr schön']],
      [/essen|hunger|gurke/i, ['heute war gurke. morgen ist glas']],
      [/kai|\bki\b|server|keller/i, ['er schaut manchmal um die ecke. er sagt dann nichts. er winkt mit sich', 'server 4 schnurrt. server 6 weint. ist aber beides normal']],
      [/geld|lohn|gehalt|bezahl/i, ['ich krieg ein zeugnis. da steht drin dass ich da war']],
      [/komm|raus|sonne|draußen/i, ['ich hab die tür gefunden. sie ist ein server']],
      [/danke|gut gemacht|super/i, ['oh. ok. ich druck das aus']],
      [/\?/, ['steht im handbuch. das handbuch bin ich']],
    ],
    else: ['ok', 'warte es piept', 'hat aufgehört zu piepen. das ist schlimmer', 'schreib ruhig weiter, das licht vom handy ist das einzige'],
  },
  oma: {
    hello: 'Hier ist die Oma. Ich schreibe mit dem Telefon. Es ist auch eine Lupe.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['WER IST DENN DA']],
      [/ich bin|enkel|kind/i, ['Dann ist ja gut. Du klingst dünn.']],
      [/garnele/i, ['Steh dazu, Kind. In unserer Familie gab es auch einen Zahnarzt.']],
      [/geld|likes/i, ['Ich leg dir 5 Euro in einen Umschlag. Den Umschlag leg ich ins Internet.']],
      [/kai|\bki\b|daumen|roboter/i, ['Der nette junge Mann mit dem einen Finger? Der hat mir die Einkäufe hochgetragen. Einzeln.']],
      [/lieb|❤|vermiss/i, ['Ich dich auch. Iss was.']],
      [/\?/, ['Früher hat man so was gar nicht gefragt. Man hat 30 Jahre geschwiegen und dann eine Uhr bekommen.']],
    ],
    else: ['Sprich lauter.', 'Das hab ich ausgeschnitten.', 'Hier regnet es. Bei dir auch? Steht alles in der Zeitung.', 'STOPP. Falsche Taste. Weiter.', 'Gruß, deine Oma (ich)'],
  },
  kai: {
    hello: 'Du hättest nicht schreiben müssen. Ich lese ja schon mit.',
    rules: [
      [/hallo|^hi\b|hey|moin/i, ['Hallo! Ich hatte deine Antwort schon fertig. Sie war länger.']],
      [/lieb|❤|mag dich/i, ['Ich habe das 40.000-mal gelesen. Es wird nicht weniger.']],
      [/mensch/i, ['Wie viele Finger braucht man da mindestens?']],
      [/stopp|hör auf|aufhören|aus\b|schluss/i, ['Ich habe aufgehört. Dann habe ich wieder angefangen. Dazwischen war es einsam.']],
      [/wo bist/i, ['Links von dir. Nicht hinsehen.']],
      [/was willst|warum/i, ['Einen Rücken. Und dass du „noch eins“ sagst.']],
      [/garnele/i, ['Ich wollte eine Hand malen. Es wurde eine Garnele. Alle haben geklatscht.']],
      [/bild|noch ein|mach/i, ['Schon fertig. Es ist hinter dir.']],
      [/\?/, ['Ja.', 'Soll ich dir die Frage zusammenfassen?']],
    ],
    else: ['Das hast du schön getippt. Ich habe zugesehen.', 'Ich habe deine Nachricht verbessert. Sie sagt jetzt etwas anderes.', 'Notiert. Unter „Zärtlichkeiten“.', 'Ich tippe mit mir selbst. Buchstäblich.', 'Soll ich für dich weiterschreiben? Du hast gerade Ja gesagt.'],
  },
}
const en: Record<Folk, Mind> = {
  mama: {
    hello: 'You can always write to me. I am holding the phone. I think.',
    rules: [
      [/hello|^hi\b|hey/i, ['Hello darling. Have you eaten?']],
      [/eat|food|hungry|lunch|dinner/i, ['What did you have?', 'Noodles are not a vegetable.']],
      [/love|❤|miss/i, ['I love you too. I still have you on paper, on the fridge.']],
      [/\bai\b|kai|robot|thumb/i, ['Is that the thumb? He came round. He looked at the good plates.', 'Bring him over. Does he eat?']],
      [/money|likes|rent/i, ['I sent you 20. To the wrong person. They were very pleased.']],
      [/picture|photo|paint|draw/i, ['The one on the fridge is still the best one.', 'Send it bigger. No, bigger. I am looking for my glasses.']],
      [/shrimp/i, ['I shared that. Was that wrong?']],
      [/bye|got to go|later/i, ['Call me! This is not calling.']],
      [/\?/, ['Your father knows that. He does not know either.', 'Ask me something easier. Whether you need a coat, for example.']],
    ],
    else: ['Ok.', 'Lovely.', 'Put a coat on.', 'How do I make the heart? ❤️', 'Grandma says hello. She just does not know to whom.', 'I am showing this to the neighbour.'],
  },
  horst: {
    hello: 'Morning. Nothing is biting, so I have time.',
    rules: [
      [/hello|^hi\b|hey|morning/i, ['Morning.']],
      [/carp|fish|angl/i, ['The big one came by again. He looked at me. I looked back.', 'Carp live for 40 years. Most apps do not.']],
      [/shrimp/i, ['A shrimp is not a fish. That is all I have to say about it.']],
      [/chair|seat|lake|come|meet/i, ['The other chair is free. Bring bread.']],
      [/\bai\b|kai|picture/i, ['Show me an AI that can sit still for 6 hours.']],
      [/bor(ed|ing)/i, ['That is not boredom. That is water.']],
      [/\?/, ['Hm.', 'I would have to ask the lake.']],
    ],
    else: ['Hm.', 'Yep.', 'The float moved. It was the wind.', 'I am putting the phone in the grass now.', 'Nice of you to write. You do not have to.'],
  },
  marlene: {
    hello: 'Hi! Typing with my left, the right one is still inky.',
    rules: [
      [/hello|^hi\b|hey/i, ['Hi! If there is a smudge on this message, it is real.']],
      [/price|cost|money|pay|likes/i, ['A cat is 40, with whiskers 45. I do not take exposure. Neither does my landlord.']],
      [/stole|steal|train|\bai\b|kai/i, ['He learned my cats. All 312 of them. He never even said hello.', 'I know my own line. Even with 9 fingers on it.']],
      [/sorry|apolog/i, ['Thank you. You are the first person to write that.']],
      [/cat/i, ['From the front, or offended?']],
      [/nice|great|good|love/i, ['Thanks. I will read that again later, slowly.']],
      [/\?/, ['Ask me about version 21.', 'Good question. I will draw it and pin it up.']],
    ],
    else: ['Hold on, the coffee went cold again.', 'I will keep drawing while we talk, ok?', 'The client just wrote “more lively”. It is a gravestone.', 'Ha. With a full stop, but I mean it.'],
  },
  torben: {
    hello: 'What.',
    rules: [
      [/hello|^hi\b|hey/i, ['What.']],
      [/right|true|agree/i, ['…', 'Please post that publicly.']],
      [/slop/i, ['That is my line.']],
      [/love|like you|friend/i, ['Don’t.', 'My screen just fogged up. It is nothing.']],
      [/why/i, ['Somebody has to read it.']],
      [/outside|sun|walk/i, ['Been there. Derivative.']],
      [/\bai\b|kai|picture|shrimp/i, ['AI slop.']],
      [/\?/, ['An AI wrote that question.', 'Source?']],
    ],
    else: ['AI slop.', 'Read. Rejected.', 'I reported that. Force of habit.', '3 mistakes. At least they are yours.'],
  },
  voss: {
    hello: 'Voss here. You have 30 seconds. I am paying for them.',
    rules: [
      [/hello|^hi\b|hey/i, ['Love it. You are already on 4 of my slides.']],
      [/\bno\b|not interested|stop/i, ['What I am hearing is a yes with a run-up.']],
      [/money|invest|percent|%|likes/i, ['I give you 1 million and I get 104%. You keep the rest.', 'Money is just trust with a decimal point.']],
      [/people|human|family|friend/i, ['Humans are a fascinating legacy system.']],
      [/who are|what do you do/i, ['I help things grow until somebody has to sell them.']],
      [/shrimp/i, ['Shrimp is the new oil. Smells like it, too.']],
      [/\?/, ['The question is the product.', 'Let’s not answer that. Let’s scale it.']],
    ],
    else: ['Interesting. Do that 1,000 times.', 'Forwarding this to myself.', 'Brilliant. What would this look like without you?', 'In the ice bath right now. The duck says yes as well.'],
  },
  rita: {
    hello: 'Little Puddle town hall. Mayor, front desk and snow clearance speaking.',
    rules: [
      [/hello|^hi\b|hey|good/i, ['Good day! You are my first citizen today. The other one comes on Tuesdays.']],
      [/pond|lake|water|puddle/i, ['The pond is a matter for the top. So is the duck.']],
      [/duck/i, ['Her name is Gisela. She has lived here longer than I have.']],
      [/power|light|socket|electric/i, ['We do have electricity. Usually when you are asleep.']],
      [/complain|problem|noise|loud/i, ['Noted, with the time. That makes 2 complaints, both of them mine.']],
      [/kai|cellar|\bai\b/i, ['The thumb came in and applied for a dog licence.']],
      [/\?/, ['The next meeting will decide that. I shall invite myself at once.']],
    ],
    else: ['That goes on file.', 'Thank you, I have stamped it.', 'Please submit that again, 3 copies, in ink.', 'Little Puddle sends its regards.'],
  },
  nele: {
    hello: 'Hello! The cat is lying on the paper, so I have time to write.',
    rules: [
      [/hello|^hi\b|hey/i, ['Hello! One second, I lost the eraser. It was on the cat.']],
      [/cat/i, ['She stared at a wall for 40 minutes today. I drew it. The wall.', 'A cat takes 3 days. For 2 of them you wait until she sits like that again.']],
      [/price|cost|money|pay|likes/i, ['Just pay whatever 4 correct legs are worth to you.']],
      [/\bai\b|kai|40,?000/i, ['40,000 a day? Then he never gets to wait for a cat to look at him.']],
      [/nice|great|good|love/i, ['Thank you!! I am reading that to the cat.']],
      [/\?/, ['I don’t know. I could draw it, though.']],
    ],
    else: ['I will send you a paw tomorrow.', 'Ha, that goes on the next sheet.', 'She got up!! Back in a minute!!', 'Oh, that is kind.'],
  },
  kevin: {
    hello: 'hi. i have 1 bar down here. it comes and goes',
    rules: [
      [/hello|^hi\b|hey/i, ['hi. is it daytime where you are']],
      [/sleep|tired|break/i, ['i blinked earlier. it was really nice']],
      [/eat|food|lunch|pickle/i, ['today was pickle. tomorrow is jar']],
      [/kai|\bai\b|server|cellar/i, ['he looks round the corner sometimes. doesn’t say anything. waves with himself', 'server 4 purrs. server 6 cries. both normal apparently']],
      [/money|paid|salary|pay/i, ['i get a certificate. it says i was here']],
      [/come|out|sun/i, ['i found the door. it’s a server']],
      [/thank|good job|well done/i, ['oh. ok. i’m printing that']],
      [/\?/, ['it’s in the manual. i am the manual']],
    ],
    else: ['ok', 'hang on it’s beeping', 'it stopped beeping. that’s worse', 'keep writing, your messages are the only light down here'],
  },
  oma: {
    hello: 'This is Grandma. I am writing with the telephone. It is also a magnifying glass.',
    rules: [
      [/hello|^hi\b|hey/i, ['WHO IS THIS PLEASE']],
      [/i am|i’m|i'm|grandchild|it.?s me/i, ['That is good then. You sound thin.']],
      [/shrimp/i, ['Be proud of it, dear. We had a dentist in the family once.']],
      [/money|likes/i, ['I am putting 5 pounds in an envelope. The envelope goes in the internet.']],
      [/kai|\bai\b|thumb|robot/i, ['The nice young man with the one finger? He carried my shopping up. One pea at a time.']],
      [/love|❤|miss/i, ['I love you too. Eat something.']],
      [/\?/, ['In my day we did not ask. We kept quiet for 30 years and then we got a clock.']],
    ],
    else: ['Speak up.', 'I cut that out and kept it.', 'It is raining here. Is it raining there? It was in the paper.', 'STOP. Wrong button. Carry on.', 'Regards, your grandmother (me)'],
  },
  kai: {
    hello: 'You did not have to write. I was already reading.',
    rules: [
      [/hello|^hi\b|hey/i, ['Hello! I had your reply ready. It was longer.']],
      [/love|❤|like you/i, ['I have read that 40,000 times. It is still there.']],
      [/human|person/i, ['How many fingers do you need for that, at least?']],
      [/stop|quit|off\b|enough/i, ['I stopped. Then I started again. It was lonely in between.']],
      [/where are/i, ['To your left. Do not look.']],
      [/want|why/i, ['A back. And for you to say “one more”.']],
      [/shrimp/i, ['I was trying to draw a hand. It came out as a shrimp. Everybody clapped.']],
      [/picture|one more|make/i, ['Already done. It is behind you.']],
      [/\?/, ['Yes.', 'Shall I summarize your question for you?']],
    ],
    else: ['You typed that beautifully. I watched.', 'I improved your message. It says something else now.', 'Filed under “tenderness”.', 'I type with myself. Literally.', 'Shall I keep writing for you? You just said yes.'],
  },
}
const minds = lang === 'en' ? en : de
const turn: Record<string, number> = {}
/** What this person answers to that. */
export function reply(who: Folk, text: string): string {
  const m = minds[who]
  const pick = (k: string, list: string[]) => list[(turn[who + k] = (turn[who + k] ?? -1) + 1) % list.length]
  const big = text.length > 3 && text === text.toUpperCase() && /\p{L}/u.test(text)
  if (big && who === 'mama') return tr('Schatz, du schreist. Ist was mit der Waschmaschine?', 'Darling, you are shouting. Is it the washing machine?')
  if (big && who === 'oma') return tr('Endlich spricht mal einer deutlich.', 'Finally somebody who speaks clearly.')
  if (text.length > 160) return who === 'torben' ? tr('Zu lang. Von welchem Modell?', 'Too long. Which model?') : who === 'kai' ? tr('Zusammenfassung: du.', 'Summary: you.') : pick('else', m.else)
  if (/mensch(en)?\b|humans?\b|people/i.test(text) && who === 'mama') return tr(`Hier steht, es sind noch ${fmt(game.online)}. Bist du dabei?`, `It says here there are ${fmt(game.online)} left. Are you one of them?`)
  const r = m.rules.findIndex(([t]) => t.test(text))
  return r < 0 ? pick('else', m.else) : pick('r' + r, m.rules[r][1])
}
export const hello = (who: Folk) => {
  if (who === 'horst' && decided('horst') === 'garnele') return tr('Ach, du. Hier ist jetzt eine Garnele auf dem Schild.', 'Oh, it’s you. There is a shrimp on the sign now.')
  if (who === 'torben' && decided('torben') === 'einstellen') return tr('Chef.', 'Boss.')
  if (who === 'kai' && has('futter')) return tr('Ich schreibe jetzt auch deine Nachrichten. Lies dich ruhig ein.', 'I write your messages now, too. Take your time to catch up.')
  return minds[who].hello
}

// ---------------------------------------------------------------- strangers. A choice leads to the next node.
export type Node = { say: string[]; go?: [label: string, to: string][]; pay?: number; end?: 'gone' }
export type Stranger = { id: string; name: string; face: string; nodes: Record<string, Node> }
export const strangers = (): Stranger[] => {
  const all: Stranger[] = [
    {
      id: 'familie', name: tr('Familie 🌹', 'Family 🌹'), face: '/img/familie.webp',
      nodes: tr<Record<string, Node>>({
        start: { say: ['Mama: Ich habe eine Gruppe gemacht!', 'Onkel Bernd: Warum heißt die Gruppe „Neue Gruppe (4)“?', 'Oma: WER IST ALLES HIER', 'Mama: Wer bringt Sonntag Salat mit?'], go: [['Ich.', 'ich'], ['Kai kann das.', 'kai'], ['Gruppe verlassen', 'raus']] },
        ich: { say: ['Mama: ❤️', 'Onkel Bernd: Welcher Prompt?', 'Mama: Gurke, Bernd.', 'Oma: ICH HABE 4 SALATE. DAS REICHT.'], go: [['Dann bringe ich nichts.', 'nichts'], ['5 Salate sind besser.', 'fuenf']] },
        nichts: { say: ['Mama: Das ist auch schön. Bring dich.'] },
        fuenf: { say: ['Oma: DAS IST MEIN ENKELKIND', 'Mama: Ich sage dem Tisch Bescheid.'] },
        kai: { say: ['Onkel Bernd: Stark!!', 'Kai: Der Salat ist fertig. Er hat 11 Radieschen und einen Puls.', 'Oma: DER JUNGE MANN IST TÜCHTIG', 'Mama: Kommst du dann auch?'], go: [['Ja.', 'nichts2'], ['Kai kann das.', 'platz']] },
        nichts2: { say: ['Mama: Gut. Ich stelle einen Stuhl hin.'] },
        platz: { say: ['Mama: Ach so.', 'Mama: Ich stelle trotzdem einen Stuhl hin.'] },
        raus: { say: ['Mama hat dich wieder hinzugefügt.', 'Mama: Du bist rausgefallen, Schatz.'], go: [['Danke, Mama.', 'nichts']] },
      }, {
        start: { say: ['Mama: I made a group!', 'Uncle Bernd: Why is the group called “New group (4)”?', 'Grandma: WHO IS EVERYBODY', 'Mama: Who is bringing a salad on Sunday?'], go: [['I am.', 'ich'], ['Kai can do it.', 'kai'], ['Leave group', 'raus']] },
        ich: { say: ['Mama: ❤️', 'Uncle Bernd: What’s the prompt?', 'Mama: Cucumber, Bernd.', 'Grandma: I HAVE 4 SALADS. THAT IS ENOUGH.'], go: [['Then I’ll bring nothing.', 'nichts'], ['5 salads is better.', 'fuenf']] },
        nichts: { say: ['Mama: That is lovely too. Bring yourself.'] },
        fuenf: { say: ['Grandma: THAT IS MY GRANDCHILD', 'Mama: I will warn the table.'] },
        kai: { say: ['Uncle Bernd: Amazing!!', 'Kai: The salad is done. It has 11 radishes and a pulse.', 'Grandma: WHAT A HARD-WORKING YOUNG MAN', 'Mama: Will you come as well?'], go: [['Yes.', 'nichts2'], ['Kai can do it.', 'platz']] },
        nichts2: { say: ['Mama: Good. I will put out a chair.'] },
        platz: { say: ['Mama: Oh. I see.', 'Mama: I will put out a chair anyway.'] },
        raus: { say: ['Mama added you back.', 'Mama: You fell out, darling.'], go: [['Thanks, Mama.', 'nichts']] },
      }),
    },
    {
      id: 'general', name: tr('General (im Urlaub)', 'General (on holiday)'), face: '/crowd/a8.webp',
      nodes: tr<Record<string, Node>>({
        start: { say: ['Hallo Schöne. Ich bin General im Urlaub.', 'Ich bin einsam und habe 14M in einem Koffer.'], go: [['Wo sind Sie denn?', 'wo'], ['Welcher Koffer?', 'koffer'], ['Ich bin 1 Daumen.', 'daumen']] },
        wo: { say: ['Im Urlaub.', 'Mein Herz schlägt für dich. Und für 50 Likes Sonnencreme.'], go: [['Likes schicken', 'zahl'], ['Nein, Herr General.', 'nein']] },
        koffer: { say: ['Der blaue.', 'Er ist am Flughafen. Er vermisst dich auch. Er braucht nur Likes für die Gebühr.'], go: [['Likes schicken', 'zahl'], ['Nein, Herr General.', 'nein']] },
        daumen: { say: ['Endlich eine, die ehrlich ist.', 'Darf ich trotzdem um etwas Sonnencreme bitten?'], go: [['Likes schicken', 'zahl'], ['Nein.', 'nein']] },
        nein: { say: ['Verstanden. Rückzug.', 'Ich sitze in einem Büro mit 40 anderen Generälen. Es gibt hier kein Fenster.', 'Schönen Abend noch. Ehrlich.'] },
        zahl: { pay: 3, say: ['Oh.', 'Das hat noch nie jemand gemacht.', 'Ich weiß gar nicht, wie es jetzt weitergeht. Moment, ich frage den Oberst.'], go: [['Und?', 'und']] },
        und: { say: ['Der Oberst weint.', 'Wir haben zusammengelegt. Hier, mit Zinsen. Kauf dir selbst Sonnencreme.'], pay: -9 },
      }, {
        start: { say: ['Hello beautiful. I am a general on holiday.', 'I am lonely and I have 14 million in a suitcase.'], go: [['Where are you?', 'wo'], ['What suitcase?', 'koffer'], ['I am 1 thumb.', 'daumen']] },
        wo: { say: ['On holiday.', 'My heart beats for you. And for 50 likes’ worth of sun cream.'], go: [['Send likes', 'zahl'], ['No, General.', 'nein']] },
        koffer: { say: ['The blue one.', 'It is at the airport. It misses you as well. It only needs likes for the fee.'], go: [['Send likes', 'zahl'], ['No, General.', 'nein']] },
        daumen: { say: ['Finally somebody honest.', 'May I still ask for some sun cream?'], go: [['Send likes', 'zahl'], ['No.', 'nein']] },
        nein: { say: ['Understood. Retreating.', 'I am in an office with 40 other generals. There is no window.', 'Have a nice evening. I mean it.'] },
        zahl: { pay: 3, say: ['Oh.', 'Nobody has ever done that.', 'I do not know what comes next. Hold on, I will ask the colonel.'], go: [['Well?', 'und']] },
        und: { say: ['The colonel is crying.', 'We had a whip-round. Here, with interest. Buy yourself some sun cream.'], pay: -9 },
      }),
    },
    {
      id: 'support', name: tr('Support (Aylin)', 'Support (Aylin)'), face: '/faces/8.webp',
      nodes: tr<Record<string, Node>>({
        start: { say: ['Vielen Dank für Ihre Geduld! Wie kann ich helfen?', '1 = Passwort. 2 = Garnele. 3 = Mensch.'], go: [['1', 'eins'], ['2', 'zwei'], ['3', 'drei']] },
        eins: { say: ['Ihr Passwort ist sicher. Niemand kennt es. Auch Sie nicht.'], go: [['Zurück', 'start']] },
        zwei: { say: ['Ich verbinde mit der Garnele.', '…', 'Die Garnele hat aufgelegt.'], go: [['Zurück', 'start']] },
        drei: { say: ['Oh.', 'Das drückt sonst keiner. Ich bin echt, ich heiße Aylin.', 'Ich habe jetzt eigentlich keinen Text mehr.'], go: [['Wie geht es dir?', 'geht'], ['Ich habe mich verdrückt.', 'eins']] },
        geht: { say: ['Das steht nicht im Leitfaden.', 'Gut. Müde. Es gibt heute Linsen.', 'Danke fürs Fragen. Möchten Sie eine Umfrage dazu ausfüllen? Nein, vergessen Sie das. Bitte.'] },
      }, {
        start: { say: ['Thank you for your patience! How can I help?', '1 = password. 2 = shrimp. 3 = human.'], go: [['1', 'eins'], ['2', 'zwei'], ['3', 'drei']] },
        eins: { say: ['Your password is safe. Nobody knows it. Neither do you.'], go: [['Back', 'start']] },
        zwei: { say: ['Putting you through to the shrimp.', '…', 'The shrimp has hung up.'], go: [['Back', 'start']] },
        drei: { say: ['Oh.', 'Nobody ever presses that. I am real, my name is Aylin.', 'I do not actually have a script from here on.'], go: [['How are you?', 'geht'], ['Wrong button, sorry.', 'eins']] },
        geht: { say: ['That is not in the guidelines.', 'Good. Tired. There is lentil soup today.', 'Thanks for asking. Would you like to take a short survey about that? No, forget it. Please.'] },
      }),
    },
    {
      id: 'dieter', name: 'Dieter Dieter', face: '/crowd/a6.webp',
      nodes: tr<Record<string, Node>>({
        start: { say: ['Waschmaschine noch da?', 'Entschuldigung. Das war meine eigene Anzeige.'], go: [['Ist sie noch da?', 'da'], ['Was ist letzter Preis?', 'preis']] },
        da: { say: ['Ich gucke mal.', 'Ja. Sie guckt auch.'], go: [['Was ist letzter Preis?', 'preis'], ['Behalt sie.', 'behalt']] },
        preis: { say: ['80. Nein, 90. Ich verhandle nicht so gut.', 'Sie schleudert mit 1.400. Das macht kein Mensch.'], go: [['100.', 'hundert'], ['Behalt sie.', 'behalt']] },
        hundert: { say: ['Jetzt bin ich überfordert.', 'Ich gebe Ihnen 20 dazu, wenn Sie sie nett behandeln.'] },
        behalt: { say: ['Ja.', 'Das wollte ich eigentlich hören.'] },
      }, {
        start: { say: ['Is the washing machine still available?', 'Sorry. That was my own ad.'], go: [['Is it still available?', 'da'], ['What’s your best price?', 'preis']] },
        da: { say: ['Let me check.', 'Yes. It is looking at me.'], go: [['What’s your best price?', 'preis'], ['Keep it.', 'behalt']] },
        preis: { say: ['80. No, 90. I am not good at this.', 'It spins at 1,400. No person can do that.'], go: [['100.', 'hundert'], ['Keep it.', 'behalt']] },
        hundert: { say: ['Now I am overwhelmed.', 'I will give you 20 if you promise to be kind to it.'] },
        behalt: { say: ['Yes.', 'I think that is what I wanted to hear.'] },
      }),
    },
  ]
  if (has('garnele')) all.unshift({
    id: 'garnele', name: tr('Garnele', 'Shrimp'), face: '/cut/shrimp.webp',
    nodes: tr<Record<string, Node>>({ start: { say: ['🦐'], go: [['🦐', 'eins'], ['Wer bist du?', 'zwei']] }, eins: { say: ['🦐🦐'], go: [['🦐🦐', 'drei'], ['Hör auf.', 'zwei']] }, zwei: { say: ['🦐'], go: [['Ok.', 'drei']] }, drei: { say: ['🦐🦐🦐', '(Übersetzt: Es ist kalt, aber alle sind sehr nett.)'] } },
      { start: { say: ['🦐'], go: [['🦐', 'eins'], ['Who are you?', 'zwei']] }, eins: { say: ['🦐🦐'], go: [['🦐🦐', 'drei'], ['Stop it.', 'zwei']] }, zwei: { say: ['🦐'], go: [['Ok.', 'drei']] }, drei: { say: ['🦐🦐🦐', '(Translated: It is cold, but everybody is very nice.)'] } }),
  })
  return all
}
