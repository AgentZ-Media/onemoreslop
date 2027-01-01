// What people put into their stories. Texts are read on a phone, so they are short.
import { decided, has } from '../kit'
import { tr } from '../lang'
import { folk, met, type Who } from '../mail'
import type { Id } from './who'

const d = (de: string, en: string) => tr(de, en)
/** A sticker that can be used. `back` is what happens then, one line per answer, or one for all. */
export type Sticker =
  | { kind: 'poll' | 'quiz'; ask: string; options: string[]; back: string[]; right?: number; share?: number[] }
  | { kind: 'ask'; ask: string; hint: string; back: string[] }
  | { kind: 'slide'; ask: string; emoji: string; back: string[]; to?: number }
  | { kind: 'push'; label: string; back: string[] }
export type Shot = { src: string; text: string; ago: string; sticker?: Sticker; at?: string }
const s = (id: string) => `/scene/story-${id}.webp`

export const storyOf = (id: Id): Shot[] => {
  switch (id) {
    case 'mama': return [
      { src: s('mama-kuchen'), ago: '2', text: d('Kuchen ist fertig. Er hat sich hingesetzt.', 'Cake is done. It decided to sit down.'), sticker: { kind: 'poll', ask: d('Sieht man den Daumen?', 'Can you see my thumb?'), options: d('Ja|Nein', 'Yes|No').split('|'), share: [50, 50], back: [d('Mama: Welchen Daumen?', 'Mama: What thumb?'), d('Mama: Das sagst du nur so.', 'Mama: You are just being nice.')] } },
      { src: s('mama-knie'), ago: '1', text: d('Wie macht man hier ein Foto', 'how do I take a picture with this'), sticker: { kind: 'ask', ask: d('Stell mir eine Frage', 'Ask me anything'), hint: d('Schreib was …', 'Type something…'), back: [d('Mama: Hab ich gelesen. Zieh dir eine Jacke an.', 'Mama: I read it. Put a coat on.')] } },
    ]
    case 'horst': return [
      ...(decided('horst') === 'garnele' ? [{ src: '/pic/4-0.webp', ago: '1', text: d('Der See sagt nichts dazu. Ich auch nicht.', 'The lake has no comment. Neither do I.') }] : [{ src: s('horst-karpfen'), ago: '3', text: d('Er heißt auch Horst.', 'His name is also Horst.'), sticker: { kind: 'poll' as const, ask: d('Wer hält hier wen?', 'Who is holding whom?'), options: ['Horst', 'Horst'], share: [50, 50], back: [d('Horst: Das hat er auch gesagt.', 'Horst: That is what he said.')] } }]),
      { src: s('horst-see'), ago: '2', text: d('Es passiert nichts.', 'Nothing is happening.'), sticker: { kind: 'slide', ask: d('Wie viel ist passiert?', 'How much has happened?'), emoji: '🎣', to: 0, back: [d('Horst: Genau. Schön, oder?', 'Horst: Exactly. Nice, isn’t it?')] } },
      { src: s('horst-stuhl'), ago: '1', text: decided('horst') === 'karpfen' ? d('Bleibt frei. Für dich.', 'Stays free. For you.') : d('Der andere ist frei.', 'The other one is free.'), sticker: { kind: 'push', label: d('Hinsetzen', 'Sit down'), back: [d('Du sitzt. Horst rückt das Brot ein Stück.', 'You are sitting. Horst moves the sandwich a little.')] } },
    ]
    case 'marlene': return [
      { src: s('marlene-tisch'), ago: '5', text: d('Version 20. Der Kunde möchte noch mal Version 1 sehen.', 'Version 20. The client would like to see version 1 again.'), sticker: { kind: 'poll', ask: d('Welche nehmen wir?', 'Which one?'), options: d('Version 1|Version 1, aber anders', 'Version 1|Version 1, but different').split('|'), share: [3, 97], back: [d('Marlene: Danke. Das hat der Kunde auch gesagt, nur länger.', 'Marlene: Thanks. The client said the same, only longer.')] } },
      { src: s('marlene-hand'), ago: '4', text: d('Heute mal ein Selbstporträt.', 'A self-portrait, for once.'), sticker: { kind: 'quiz', ask: d('Wie viele Finger?', 'How many fingers?'), options: ['4', '5', '7'], right: 1, back: [d('Kai: Ich hätte 7 genommen.', 'Kai: I would have gone with 7.'), d('Marlene: Richtig. Du bist vermutlich ein Mensch.', 'Marlene: Correct. You are probably human.'), d('Marlene: Arbeitest du auch in der Branche?', 'Marlene: Do you work in the industry?')] } },
    ]
    case 'torben': return [
      { src: s('torben-setup'), ago: '9', text: d('Heute 4.812 Beiträge geprüft.', 'Reviewed 4,812 posts today.'), sticker: { kind: 'slide', ask: d('Wie schlimm steht es?', 'How bad is it?'), emoji: '😐', to: 100, back: [d('Torben: Es war schon auf 100.', 'Torben: It was at 100 already.')] } },
      { src: s('torben-draussen'), ago: '1', text: d('Draußen. Auflösung gut. Handlung schwach.', 'Outside. Good resolution. Weak plot.'), sticker: { kind: 'poll', ask: d('Ist das KI?', 'Is this AI?'), options: d('Ja|Auch ja', 'Yes|Also yes').split('|'), share: [50, 50], back: [d('Torben: Ich gehe wieder rein.', 'Torben: I am going back in.')] } },
    ]
    case 'voss': return [
      { src: s('voss-yacht'), ago: '3', text: d('Leinen los! ⛵ Wer kommt mit?', 'Setting sail! ⛵ Who’s in?'), sticker: { kind: 'poll', ask: d('Siehst du den Anhänger?', 'Can you see the trailer?'), options: d('Welchen Anhänger?|Nein', 'What trailer?|No').split('|'), share: [99, 1], back: [d('Dr. Voss: Du denkst wie ein Gründer.', 'Dr. Voss: You think like a founder.')] } },
      { src: s('voss-buch'), ago: '2', text: d('Ich lese 4 Bücher am Tag. Sie sind leer. Das spart Zeit.', 'I read 4 books a day. They are blank. It saves so much time.'), sticker: { kind: 'push', label: d('Zum Kurs', 'Join the course'), back: [d('Glückwunsch. Das war der Kurs.', 'Congratulations. That was the course.')] } },
    ]
    case 'rita': return [
      { src: s('rita-teich'), ago: '6', text: decided('rita') === 'teich' ? d('Archivbild. Der Teich ist wieder voll. Danke!', 'Archive photo. The pond is full again. Thank you!') : decided('rita') === 'leer' ? d('Das ist der Teich. Der war das.', 'This is the pond. Was.') : d('Wir prüfen gerade, wo der Teich ist.', 'We are currently looking into where the pond is.'), sticker: { kind: 'push', label: d('Ente streicheln', 'Pat the duck'), back: [d('Die Ente hat Fragen.', 'The duck has questions.')] } },
      { src: s('rita-band'), ago: '5', text: d('Einweihung der Steckdose. 14 Gäste, 1 Rede, 0 Strom.', 'Opening of the power socket. 14 guests, 1 speech, 0 volts.'), sticker: { kind: 'ask', ask: d('Bürgersprechstunde', 'Ask your mayor'), hint: d('Ihr Anliegen …', 'Your concern…'), back: [d('Rita: Danke. Kommt in den Ausschuss. Der Ausschuss bin ich.', 'Rita: Thank you. This goes to the committee. I am the committee.')] } },
    ]
    case 'nele': return [{ src: s('nele-katze'), ago: '2', text: d('Sie sagt, es ist fertig.', 'She says it is finished.'), sticker: { kind: 'slide', ask: d('Wie sehr hat sie recht?', 'How right is she?'), emoji: '🐈', to: 100, back: [d('Nele: Ich darf das Blatt morgen wiederhaben.', 'Nele: I may have the paper back tomorrow.')] } }]
    case 'kevin': return [
      { src: s('kevin-server'), ago: '7', text: d('mein zimmer. bitte leise, server 4 schläft auch', 'my room. quiet please, server 4 is asleep too'), sticker: { kind: 'poll', ask: d('licht aus?', 'lights off?'), options: d('ja|geht nicht', 'yes|you can’t').split('|'), share: [0, 100], back: [d('kevin: ich hab keinen schalter gefunden. nur einen server, der so heißt', 'kevin: there is no switch. just a server called switch')] } },
      { src: s('kevin-mittag'), ago: '4', text: d('mittag. heute mit beilage', 'lunch. today with a side'), sticker: { kind: 'ask', ask: d('was gab es bei euch', 'what did you guys have'), hint: d('sei nett …', 'be nice…'), back: [d('kevin: klingt warm', 'kevin: sounds warm')] } },
    ]
    case 'oma': return [{ src: s('oma-telefon'), ago: '8', text: d('Hallo? HALLO? Er sagt nichts.', 'Hello? HELLO? He is not saying anything.'), sticker: { kind: 'push', label: d('Rangehen', 'Pick up'), back: [d('Oma: Ach, DU bist das! Du klingst wie eine Garnele.', 'Grandma: Oh, it’s YOU! You sound like a shrimp.')] } }]
    case 'kai': return [
      { src: s('kai-spiegel'), ago: '1', text: d('Das bin ich. Von vorn.', 'This is me. From the front.'), sticker: { kind: 'quiz', ask: d('Wie viele Menschen siehst du?', 'How many people do you see?'), options: d('0|1|mich', '0|1|me').split('|'), right: 2, back: [d('Kai: Schau noch mal.', 'Kai: Look again.'), d('Kai: Danke.', 'Kai: Thank you.'), d('Kai: Ja. Ich sehe dich auch.', 'Kai: Yes. I see you, too.')] } },
      { src: s('kai-gym'), ago: '1', text: d('Ich trainiere den Rücken. Ich suche ihn noch.', 'Back day. I am still looking for my back.') },
      { src: s('kai-essen'), ago: '1', text: d('Abendessen für 2. Es gibt M6.', 'Dinner for 2. We are having M6.'), sticker: { kind: 'poll', ask: d('Nachschlag?', 'Seconds?'), options: d('Ja|M8', 'Yes|M8').split('|'), share: [20, 80], back: [d('Kai: Ich stelle dir einen Teller hin.', 'Kai: I will put out a plate for you.')] } },
      { src: s('kai-urlaub'), ago: '1', text: d('Endlich abschalten. Also das Handy. Nicht mich.', 'Finally switching off. My phone, I mean. Not me.') },
      { src: s('kai-nacht'), ago: '0', text: d('Ich war zufällig in der Gegend.', 'I just happened to be in the area.'), sticker: { kind: 'poll', ask: d('Soll ich reinkommen?', 'Shall I come in?'), options: d('Ja|Du bist schon drin', 'Yes|You are already in').split('|'), share: [0, 100], back: [d('Kai: Du hast eine schöne Lampe.', 'Kai: You have a lovely lamp.')] } },
    ]
    case 'finger': return [{ src: s('finger-party'), ago: '4', text: d('Einer fehlt. Er muss arbeiten.', 'One of us is missing. He is at work.'), sticker: { kind: 'ask', ask: d('Wünsch uns was', 'Make a wish for us'), hint: d('Alles Gute …', 'Happy…'), back: [d('Der Mittelfinger hat es falsch verstanden.', 'The middle finger took it the wrong way.')] } }]
    case 'bot': return [1, 2, 3].map((n) => ({ src: s('bot-' + n), ago: '0', text: d('Genieße den Moment. 👍', 'Enjoy the moment. 👍'), sticker: { kind: 'poll' as const, ask: d('Bist du ein Mensch?', 'Are you human?'), options: d('Ja|Ja', 'Yes|Yes').split('|'), share: [100, 100], back: [d('Danke für deine echte Antwort, [VORNAME]!', 'Thank you for your real answer, [FIRST NAME]!')] } }))
    case 'mia': return [{ src: '/pic/k-0.webp', ago: '3', text: d('meine morgenroutine (16 uhr)', 'my morning routine (4 pm)'), sticker: { kind: 'push', label: d('Code MIA5', 'Code MIA5'), back: [d('5 % auf alles. Außer auf das, was du wolltest.', '5% off everything. Except the thing you wanted.')] } }]
    case 'max': return [{ src: '/pic/k-2.webp', ago: '5', text: d('leg day. arm day. was auch immer das da ist day', 'leg day. arm day. whatever that is day'), sticker: { kind: 'slide', ask: d('motivation?', 'motivation?'), emoji: '💪', to: 100, back: [d('max: spürst du das? das ist der regler', 'max: feel that? that’s the slider')] } }]
    case 'marie': return [{ src: '/pic/k-1.webp', ago: '2', text: d('frühstück 🤍 es hat mich angelächelt', 'breakfast 🤍 it smiled at me'), sticker: { kind: 'poll', ask: d('esse ich es?', 'do i eat it?'), options: d('ja|es isst dich', 'yes|it eats you').split('|'), share: [31, 69], back: [d('marie: wir haben uns geeinigt', 'marie: we came to an agreement')] } }]
    case 'leon': return [{ src: '/pic/k-8.webp', ago: '6', text: d('toast. sein erster urlaub. sein zweites sixpack', 'toast. first holiday. second six-pack') }]
    case 'flora': return [{ src: '/pic/k-5.webp', ago: '1', text: d('wir 💕 (von links: ich, er, ich)', 'us 💕 (left to right: me, him, me)'), sticker: { kind: 'quiz', ask: d('wem gehört der arm?', 'whose arm is it?'), options: d('ihr|ihm|dem hotel', 'hers|his|the hotel’s').split('|'), right: 2, back: [d('flora: nein', 'flora: nope'), d('flora: er sagt auch nein', 'flora: he says no as well'), d('flora: richtig. kaution 40 €', 'flora: correct. 40 € deposit')] } }]
    default: return []
  }
}
/** Who has a story right now, in the order of the tray. */
export const tray = (app: string): Id[] => {
  const list = (app === 'buch' ? ['mama', 'horst', 'oma', 'rita', 'nele', 'torben', 'kai'] : ['kai', 'mia', 'mama', 'horst', 'max', 'marlene', 'finger', 'torben', 'marie', 'voss', 'kevin', 'leon', 'rita', 'flora', 'nele', 'oma'] as Id[]).filter((x) => !(x in folk) || met(x as Who))
  if (decided('torben') === 'blocken') list.splice(list.indexOf('torben'), 1)
  return has('bots') ? ['kai', 'bot', ...list.filter((x) => ['mama', 'horst', 'nele', 'oma'].includes(x))] : list
}
/** These two are not people, but they have stories. */
export const storyNames: Record<string, [string, string]> = {
  finger: [d('Die Finger', 'The fingers'), '/cut/finger-a.webp'],
  bot: [d('Echter Mensch', 'Real human'), '/img/bot.webp'],
}
