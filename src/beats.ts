// The story while the machine runs: people want something, the player answers, and then has to live with it.
// One thing at a time, never during a show, and at least 90 seconds between two decisions.
import './beats.css'
import { boom, buy, crack, heart, nope, open as paper, plop, pop, sfx, speak, tap, talking, thud, toss } from './audio'
import * as f from './beats/forms'
import type { Ask, Reply } from './beats/forms'
import { first, later, type Note } from './beats/notes'
import { cardsAll, flagFx, type Run } from './eco'
import { hold } from './extras'
import { bump, decide, decided, ever, fmt, game, gift, has, html, icon, load, on, open, phone, rnd, rule, run, save, speed, wait, worth } from './kit'
import { lang, tr } from './lang'
import { answer, folk, inbox, onMail, write, type Question, type Who } from './mail'
import { rate } from './stats'
import { box, veil } from './offers'
import { pad } from './pad'
import { pile } from './shows'
import type { Effect } from './skills'

const { $ } = f
type T = [string, string]
const t = (x: T) => tr(...x)

// ---------------------------------------------------------------- what every answer does
type Axis = Partial<Run['axis']>
const ways: Record<string, [Effect, Axis]> = {
  'mama:ja': [{ all: 1.2 }, { gier: 1 }],
  'mama:kai': [{ stay: 0.85 }, { kai: 1, mensch: 1 }],
  'horst:karpfen': [{ bild: 0.9, stay: 0.85 }, { mensch: 1 }],
  'horst:garnele': [{ bild: 1.3 }, { gier: 1 }],
  'torben:blocken': [{ hand: 1.2 }, {}],
  'torben:antworten': [{ stay: 0.85 }, { mensch: 1 }],
  'torben:einstellen': [{ back: 1.3 }, { gier: 1 }],
  'marlene:zahlen': [{ bild: 0.85, stay: 0.8 }, { mensch: 2 }],
  'marlene:nehmen': [{ bild: 1.5 }, { gier: 1, mensch: -1 }],
  'marlene:fragen': [{ bild: 1.1, level: 1.2 }, { mensch: 1 }],
  'voss:ja': [{ all: 1.5, price: 1.1 }, { gier: 2 }],
  'voss:nein': [{ hand: 1.25, stay: 0.9 }, { mensch: 1 }],
  'kevin:schlafen': [{ back: 0.9, hand: 1.25 }, { mensch: 1 }],
  'kevin:weiter': [{ back: 1.35 }, { gier: 1 }],
  'rita:teich': [{ back: 0.9, stay: 0.8 }, { mensch: 1 }],
  'rita:leer': [{ power: 1.6 }, { gier: 1, mensch: -1 }],
  'finger:pause': [{ bild: 0.9, hand: 1.3 }, { mensch: 1 }],
  'finger:akkord': [{ pace: 1.3 }, { gier: 1 }],
  'name:mensch': [{ all: 1.15 }, { kai: 1 }],
  'name:daumen': [{ hand: 1.25 }, { mensch: 1, kai: -1 }],
  'name:morgen': [{ level: 1.3 }, {}],
  'geburtstag:selbst': [{ hand: 1.3, stay: 0.9 }, { mensch: 1 }],
  'geburtstag:kai': [{ all: 1.2 }, { kai: 1 }],
  'siegel:dran': [{ bild: 0.9, stay: 0.8 }, { mensch: 1 }],
  'siegel:weg': [{ all: 1.35 }, { gier: 1 }],
  'kopie:ja': [{ pace: 1.25, price: 1.1 }, { kai: 1 }],
  'kopie:nein': [{ hand: 1.2, stay: 0.9 }, { mensch: 1 }],
  'preis:selbst': [{ all: 1.3 }, { gier: 1 }],
  'preis:marlene': [{ bild: 0.95, stay: 0.8 }, { mensch: 1 }],
  'strom:aus': [{ back: 0.85, stay: 0.8 }, { mensch: 2 }],
  'strom:weiter': [{ back: 1.45 }, { gier: 1, mensch: -1 }],
  'letzte:liken': [{ hand: 1.4, stay: 0.8 }, { mensch: 2 }],
  'letzte:ersetzen': [{ all: 1.5 }, { gier: 1, mensch: -1 }],
}
for (const k in ways) flagFx[k] = ways[k][0]
/** The same in words, for everybody who has asked for a second opinion. */
const leads = (flag: string) => {
  const [e, a] = ways[flag]
  const x = (n: number) => '×' + n.toLocaleString(lang)
  const out: string[] = []
  if (e.all) out.push(`Likes ${x(e.all)}`)
  if (e.bild) out.push(tr(`Bilder ${x(e.bild)}`, `Pictures ${x(e.bild)}`))
  if (e.back) out.push(tr(`Hintergrund ${x(e.back)}`, `Background ${x(e.back)}`))
  if (e.hand) out.push(tr(`Selbstgemachtes ${x(e.hand)}`, `Your own work ${x(e.hand)}`))
  if (e.pace) out.push(tr(`Tempo ${x(e.pace)}`, `Speed ${x(e.pace)}`))
  if (e.power) out.push(tr(`Strom ${x(e.power)}`, `Power ${x(e.power)}`))
  if (e.level) out.push(tr('Ahas kommen früher', 'Ahas come sooner'))
  if (e.price) out.push(tr('Angebote teurer', 'Offers cost more'))
  if (e.stay) out.push(tr('mehr Menschen bleiben', 'more people stay'))
  if (a.kai) out.push(a.kai > 0 ? tr('Kai mag dich', 'Kai likes you') : tr('Kai ist gekränkt', 'Kai is hurt'))
  if ((a.gier ?? 0) > 1 || (a.mensch ?? 0) < 0) out.push(tr('das merkt man sich', 'people will remember'))
  return out.join(', ')
}

// ---------------------------------------------------------------- what is remembered during this model
type Mem = { year?: number; done: string[]; last: number; note: number; at: Record<string, number>; card?: string; duck?: boolean; pinned?: boolean }
const mem = () => (run.store.story ??= { done: [], last: 0, note: 0, at: {} }) as Mem
/** Seconds since somebody decided this. */
const since = (beat: string) => (decided(beat) ? run.seconds - (mem().at[beat] ?? 0) : -1)
const again = () => run.n > 1
const drawn = () => ever.drawings.filter(Boolean)
/** What was drawn in the kitchen, or what a child has drawn. */
const sketch = (i: number) => ever.drawings[i] || drawn().at(-1) || '/img/kind.svg'

// ---------------------------------------------------------------- questions
/** Somebody asks. The second time round they do not quite remember that they have asked before. */
type Text = { about: T; text: T; again?: [T, T]; opts: Record<string, [T, T]>; line?: string }
const texts: Record<string, Text & { who: Who }> = {
  mama: {
    who: 'mama',
    line: 'b-mama',
    about: ['Mama ruft an. Sie hat bei Gesichtsbuch eine Katze mit 5 Beinen gesehen.', 'Mama is calling. She has seen a cat with 5 legs on Bookface.'],
    text: ['Mein Kind, hast du das gemalt? Das sind aber viele Beine.', 'Darling, did you paint this? That is a lot of legs.'],
    again: [['Kind, da ist eine Katze mit 5 Beinen. Haben wir nicht schon mal telefoniert?', 'Darling, there is a cat with 5 legs. Have we not talked about this before?'], ['Hier ist Mama. Ich weiß nicht mehr, warum ich anrufe. Es war was mit Beinen. Warst du das?', 'This is Mama. I forgot why I am calling. It was something with legs. Was that you?']],
    opts: {
      ja: [['Ja, selbst gemalt.', 'Yes, all by hand.'], ['Ich wusste es! Du warst immer großzügig mit Beinen. Ich häng es auf.', 'I knew it! You were always generous with legs. I will hang it up.']],
      kai: [['Nein, das war Kai.', 'No, that was Kai.'], ['Dann sag dem Kai, er soll was essen. Und 1 Bein weglassen.', 'Then tell Kai to eat something. And to leave out 1 leg.']],
    },
  },
  horst: {
    who: 'horst',
    line: 'b-horst',
    about: ['Horst ist offline gegangen, weil es im Internet keine Karpfen gibt. Er bittet dich um etwas.', 'Horst went offline because the internet has no carp. He has a favour to ask.'],
    text: ['Hier ist Horst. Kannst du mir eine Ecke frei lassen? Nur für Karpfen.', 'This is Horst. Could you keep one corner free for me? Only for carp.'],
    again: [['Hier ist Horst. Ich habe schon mal um eine Ecke gebeten. Oder war das am See?', 'This is Horst. I have asked for a corner before. Or was that at the lake?'], ['Hier ist Horst. Du weißt schon. Ecke. Karpfen.', 'This is Horst. You know. Corner. Carp.']],
    opts: {
      karpfen: [['Du bekommst eine Ecke.', 'You get your corner.'], ['Das vergesse ich dir nicht. Und Detlef auch nicht. Detlef ist der Karpfen.', 'I will not forget this. Neither will Detlef. Detlef is the carp.']],
      garnele: [['Garnelen laufen besser.', 'Shrimp do better.'], ['Garnelen. Das ist bei mir der Köder.', 'Shrimp. Where I come from, that is the bait.']],
    },
  },
  torben: {
    who: 'torben',
    about: ['Torben hat unter jedes deiner Bilder „Slop“ geschrieben. 212-mal. Was machst du mit ihm?', 'Torben has written “slop” under every one of your pictures. 212 times. What will you do with him?'],
    text: ['Slop. Slop. Slop. Ich kann das noch 10 Jahre. Was willst du machen, hä?', 'Slop. Slop. Slop. I can do this for 10 more years. What are you going to do, huh?'],
    again: [['Slop. Ich hab das Gefühl, ich hätte das schon mal gewonnen.', 'Slop. I have a feeling I have won this before.'], ['Slop. Bitte tu diesmal irgendwas Neues.', 'Slop. Please do something new this time.']],
    opts: {
      blocken: [['Blockieren', 'Block him'], ['Hier Torben_2. Ich kenne diesen Torben nicht. Slop.', 'Torben_2 here. I do not know this Torben. Slop.']],
      antworten: [['Nett antworten: „Schön, dass du da bist.“', 'Reply kindly: “Good to have you here.”'], ['Hä. Ja. Danke. Also. Slop, aber danke.', 'Huh. Yes. Thanks. I mean. Slop, but thanks.']],
      einstellen: [['Ihn einstellen', 'Hire him'], ['Was zahlt ihr? Ich frage für einen Freund. Der heißt auch Torben.', 'What is the pay? Asking for a friend. He is called Torben, too.']],
    },
  },
  kevin: {
    who: 'kevin',
    about: ['Unter der Kellertür kommt ein Zettel durch. Er ist von Kevin, dem Praktikanten.', 'A slip of paper comes through under the cellar door. It is from Kevin, the intern.'],
    text: ['Hallo, mein Praktikum ging bis Freitag. Das war im Mai.\nDie Karten werden nachts unruhig, wenn keiner danebensitzt.\nDarf ich trotzdem mal schlafen?', 'Hello, my internship ended on Friday. That was in May.\nThe cards get restless at night when nobody sits with them.\nMay I sleep anyway?'],
    again: [['Hallo, ich bin neu. Hier lag schon ein Zettel in meiner Schrift.\nDarauf steht: „Frag, ob du schlafen darfst.“\nDarf ich?', 'Hello, I am new. There was already a note here in my handwriting.\nIt says: “Ask if you may sleep.”\nMay I?'], ['Ich bin es.\nDu weißt, was ich fragen will.', 'It is me.\nYou know what I want to ask.']],
    opts: {
      schlafen: [['Schlaf dich aus.', 'Get some sleep.'], ['Danke. Ich lege mich zwischen Karte 3 und 4. Da ist Süden.', 'Thank you. I will lie down between card 3 and 4. That is south.']],
      weiter: [['Erst die Karten.', 'Cards first.'], ['Alles klar. Der Ventilator und ich sind jetzt Freunde.', 'Got it. The fan and I are friends now.']],
    },
  },
  name: {
    who: 'kai',
    line: 'b-name',
    about: ['Kai steht vor dir. Er hat ein Formular ausgefüllt und ist sich nicht sicher.', 'Kai is standing in front of you. He has filled in a form and is not sure about it.'],
    text: ['Ich habe angekreuzt, dass ich ein Mensch bin. Stimmt das?', 'I ticked the box that says I am human. Is that correct?'],
    again: [['Ich soll dich etwas fragen. Es steht auf meiner Fußsohle. Bin ich ein Mensch?', 'I am supposed to ask you something. It is written on my sole. Am I human?'], ['Bin ich diesmal ein Mensch?', 'Am I human this time?']],
    opts: {
      mensch: [['Ja. Du bist ein Mensch.', 'Yes. You are human.'], ['Dann brauche ich jetzt eine Meinung zu Fenchel.', 'Then I need an opinion on fennel now.']],
      daumen: [['Nein. Du bist ein Daumen.', 'No. You are a thumb.'], ['Ein Daumen. Gut. Ich zeige nach oben. Innen zeige ich nach unten.', 'A thumb. Good. I point up. Inside, I point down.']],
      morgen: [['Frag mich morgen.', 'Ask me tomorrow.'], ['Gut. Ich warte hier. Ist es schon morgen? Und jetzt?', 'Good. I will wait here. Is it tomorrow yet? And now?']],
    },
  },
  marlene: {
    who: 'marlene',
    line: 'b-marlene',
    about: ['Es klingelt. Vor der Tür steht Marlene, sie ist Illustratorin. Kai malt seit heute in ihrem Stil.', 'The doorbell rings. It is Marlene, an illustrator. As of today, Kai paints in her style.'],
    text: ['Ich habe 20 Jahre gebraucht, bis das so aussieht. Reden wir mal?', 'It took me 20 years to make it look like that. Can we talk?'],
    again: [['Hallo. Kennen wir uns? Ihre Klingel kenne ich. Und das ist mein Stil.', 'Hello. Have we met? I know your doorbell. And that is my style.'], ['Ich stand hier schon mal. Damals war ich höflicher. Also?', 'I have stood here before. I was more polite back then. Well?']],
    opts: {
      zahlen: [['Wir bezahlen dich.', 'We will pay you.'], ['Oh. Das hat noch keiner gesagt. Ich habe gar keinen Rechnungsblock.', 'Oh. Nobody has ever said that. I do not even own an invoice pad.']],
      nehmen: [['Der Stil lag da so rum.', 'The style was just lying around.'], ['Dein Fahrrad auch. Wir sehen uns.', 'So was your bicycle. See you.']],
      fragen: [['Zeigst du Kai, wie das geht?', 'Would you show Kai how it is done?'], ['Ihm? Er hat keine Hand. Er ist ein Finger. Na gut, dienstags.', 'Him? He has no hand. He is a finger. All right, Tuesdays.']],
    },
  },
  finger: {
    who: 'kai',
    about: ['Die Finger auf dem Knopf haben aufgehört zu drücken. Sie halten ein Schild hoch.', 'The fingers on the button have stopped pressing. They are holding up a sign.'],
    text: ['Seit 2021 kein Urlaub. Der Kleine war noch nie am Meer.', 'No holiday since 2021. The little one has never seen the sea.'],
    again: [['Neues Modell, dieselben Finger. Wir haben Blasen von früher.', 'New model, same fingers. We have blisters from before.'], ['Wir streiken schon mal prophylaktisch.', 'This time we are striking as a precaution.']],
    opts: {
      pause: [['15 Minuten Pause am Tag', 'A 15-minute break every day'], ['Danke. Wir fahren ans Meer. Also in die Schüssel da.', 'Thank you. We are going to the sea. That bowl over there.']],
      akkord: [['Pflaster drauf, weiter', 'Plasters on, keep going'], ['Wir haben abgestimmt. 7 zu 0. Wir melden uns.', 'We took a vote. 7 to 0. You will hear from us.']],
    },
  },
  geburtstag: {
    who: 'kai',
    line: 'b-geburtstag',
    about: ['Kai erinnert dich an etwas: Mama wird heute 62.', 'Kai has a reminder for you: Mama turns 62 today.'],
    text: ['Ich habe ihr schon eine Karte gemacht. Gut getroffen, oder?', 'I have already made her a card. It looks just like her, right?'],
    again: [['Deine Mutter wird heute 62. Schon wieder.', 'Your mother turns 62 today. Again.'], ['62. Ich habe es nachgerechnet. Sie wird immer 62.', '62. I checked. It is always 62.']],
    opts: {
      selbst: [['Ich male ihr selbst was.', 'I will draw her something myself.'], ['Die ist von dir! Das sieht man. Man erkennt nichts.', 'This is from you! One can tell. One cannot make out a thing.']],
      kai: [['Schick deine.', 'Send yours.'], ['Danke für die Karte. Das bin ich nicht. Aber die Dame freut sich sehr.', 'Thank you for the card. That is not me. The lady looks pleased.']],
    },
  },
  voss: {
    who: 'voss',
    line: 'b-voss',
    about: ['Dr. Voss ruft an. Er ist Investor. Er gibt dir viel Geld und will dafür sein Logo auf deine Seite kleben.', 'Dr. Voss is calling. He is an investor. He gives you a lot of money and gets to put his logo on your page.'],
    text: ['Ich verstehe nicht, was Sie machen. Das gefällt mir. Dürfen wir einsteigen?', 'I do not understand what you do. I love that. May we invest?'],
    again: [['Voss. Wir kennen uns nicht. Ich habe schon mal alles mit Ihnen verloren. Noch mal?', 'Voss. We have not met. I have lost everything with you before. Once more?'], ['Voss. Die alte Blase war mir zu klein. Dürfen wir?', 'Voss. The old bubble was too small for me. May we?']],
    opts: {
      ja: [['Ja, kleben Sie.', 'Yes, stick it on.'], ['Großartig. Ich habe Sie gerade schon weiterverkauft.', 'Wonderful. I have just sold you on.']],
      nein: [['Nein, danke.', 'No, thank you.'], ['Respekt. Ich erzähle trotzdem allen, dass Sie dabei sind.', 'I respect that. I will tell everybody you are in anyway.']],
    },
  },
  rita: {
    who: 'rita',
    about: ['Ein Brief von Rita. Sie ist Bürgermeisterin im Dorf Baggersee und schreibt wegen deines Kellers.', 'A letter from Rita. She is the mayor of Little Puddle and writes about your cellar.'],
    text: ['Liebe Nachbarn,\nIhr Keller ist so heiß, dass bei uns im Januar die Tulpen kommen.\nSie möchten zum Kühlen unseren Teich haben. Darin wohnt 1 Ente. Sie heißt Gisela.', 'Dear neighbours,\nYour cellar is so hot that our tulips come up in January.\nYou would like to have our pond for cooling. 1 duck lives in it. Her name is Gisela.'],
    again: [['Liebe Nachbarn,\nder Teich ist wieder voll. Wir wissen nicht, wie.\nBitte entscheiden Sie noch mal. Gisela schaut mir beim Schreiben zu.', 'Dear neighbours,\nthe pond is full again. We do not know how.\nPlease decide once more. Gisela is watching me write this.'], ['Liebe Nachbarn,\nTeich. Ente. Sie wissen schon.', 'Dear neighbours,\nPond. Duck. You know the rest.']],
    opts: {
      teich: [['Der Teich bleibt voll.', 'The pond stays full.'], ['Danke. Gisela macht Sie zum Ehrenbürger. Das ist bei uns mit Brot.', 'Thank you. Gisela makes you an honorary citizen. It comes with bread.']],
      leer: [['Teich leer pumpen.', 'Drain the pond.'], ['Wie Sie wollen. Die Ente hat Ihre Adresse.', 'As you wish. The duck has your address.']],
    },
  },
  siegel: {
    who: 'rita',
    about: ['Post vom Amt: Ab sofort soll auf jedem deiner Bilder stehen, dass es von einer KI ist.', 'Official mail: from now on, every one of your pictures should say that an AI made it.'],
    text: ['Sehr geehrte Damen und Herren,\nbitte beschriften Sie Ihre Bilder mit „KI“.\nWir prüfen das nicht. Wir wären nur sehr traurig.', 'To whom it may concern,\nplease label your pictures “AI”.\nWe do not check. We would just be very sad.'],
    again: [['Sehr geehrte Damen und Herren,\nin Ihrer Akte steht, dass es Sie schon mal gab.\nBitte beschriften Sie Ihre Bilder. Auch die von damals.', 'To whom it may concern,\naccording to our files you have existed before.\nPlease label your pictures. The old ones, too.'], ['Sehr geehrte Damen und Herren,\nsiehe oben.', 'To whom it may concern,\nsee above.']],
    opts: {
      dran: [['Ich beschrifte alles.', 'I will label everything.'], ['Sie sind der 1., der geantwortet hat. Der Drucker weint.', 'You are the 1st to reply. The printer is crying.']],
      weg: [['Ich beschrifte nichts.', 'I will label nothing.'], ['Zur Kenntnis genommen. Wir haben Sie gelocht und abgeheftet.', 'Noted. We have punched you and put you in a binder.']],
    },
  },
  kopie: {
    who: 'kai',
    line: 'b-kopie',
    about: ['Kai möchte sich kopieren und fragt vorher. Er hat schon mal Platz gemacht.', 'Kai would like to copy himself and asks first. He has already made some room.'],
    text: ['Die Kleinen zählen nicht. In Groß bin ich nur 1. Darf ich mich kopieren? Einer von uns könnte abwaschen.', 'The small ones do not count. There is only 1 big me. May I copy myself? One could wash up.'],
    again: [['Ich glaube, ich bin selbst eine Kopie. Darf ich trotzdem?', 'I think I am a copy myself. May I anyway?'], ['Noch einer? Beim letzten Mal hat keiner abgewaschen.', 'Another one? Last time, nobody did the dishes.']],
    opts: {
      ja: [['Ja, kopier dich.', 'Yes, copy yourself.'], ['Danke. Er bedankt sich auch gerade.', 'Thank you. He is saying thank you as well.']],
      nein: [['Nein, 1 reicht.', 'No, 1 is enough.'], ['Dann bin ich einzigartig. Das sagt auch jeder.', 'Then I am unique. That is what everybody says.']],
    },
  },
  preis: {
    who: 'kai',
    about: ['Du bist auf einer Gala. Der Goldene Zeigefinger für das beste Bild des Jahres geht an dich.', 'You are at a gala. The Golden Finger for best picture of the year goes to you.'],
    text: ['Das Bild ist in Marlenes Stil. Marlene sitzt in Reihe 3 und klatscht. Langsam.', 'The picture is in Marlene’s style. Marlene is in row 3, clapping. Slowly.'],
    again: [['Wieder du. Wieder Reihe 3. Marlene hat diesmal ein Brot dabei.', 'You again. Row 3 again. This time Marlene has brought a sandwich.'], ['Der Preis ist noch warm vom letzten Mal.', 'The award is still warm from last time.']],
    opts: {
      selbst: [['„Danke. Alles meins.“', '“Thank you. All mine.”'], ['Der Saal steht auf. Er will gehen.', 'The audience is on its feet. It wants to leave.']],
      marlene: [['„Marlene, komm hoch.“', '“Marlene, come up here.”'], ['Sie kommt hoch. Sie hat Farbe an den Händen. Der Preis jetzt auch.', 'She comes up. She has paint on her hands. So has the award now.']],
    },
  },
  strom: {
    who: 'rita',
    about: ['24. Dezember, 18:00 Uhr. Dein Keller verbraucht so viel Strom wie das ganze Dorf. Bei Rita flackert das Licht.', 'December 24, 6 pm. Your cellar uses as much power as the whole village. The light in Rita’s house is flickering.'],
    text: ['Hier ist Rita. Die Gans ist halb durch. Könnten Sie heute Abend mal ausmachen?', 'This is Rita. The goose is half done. Could you switch off for tonight?'],
    again: [['Hier ist Rita. Es ist wieder Weihnachten. Es ist wieder dieselbe Gans.', 'This is Rita. It is Christmas again. It is the same goose again.'], ['Rita. Gans. Licht. Bitte.', 'Rita. Goose. Light. Please.']],
    opts: {
      aus: [['Karten aus, Lichter an', 'Cards off, lights on'], ['Im ganzen Dorf geht das Licht an. Alle winken. Einer winkt mit der Gans.', 'Lights come on all over the village. Everybody is waving. Somebody is waving the goose.']],
      weiter: [['Weiterrechnen', 'Keep computing'], ['Es ist jetzt dunkel. Jemand summt „Stille Nacht“. Es sind die Karten.', 'It is dark now. Somebody is humming “Silent Night”. It is the cards.']],
    },
  },
  letzte: {
    who: 'kai',
    line: 'b-letzte',
    about: ['Kai hat den letzten Beitrag gefunden, den ein Mensch gemacht hat. Danach kommen nur noch seine.', 'Kai has found the last post that was made by a human. After it, there are only his.'],
    text: ['Der hier ist noch von einem Menschen. Soll ich ihn ersetzen?', 'This one is still by a human. Shall I replace it?'],
    again: [['Der hier war beim letzten Mal auch schon der letzte. Ersetzen?', 'This one was the last one last time, too. Replace it?'], ['Er ist immer noch da. Er geht nicht weg.', 'It is still here. It will not go away.']],
    opts: {
      liken: [['Liken', 'Like it'], ['2 Likes. Er bleibt.', '2 likes. It stays.']],
      ersetzen: [['Ersetzen', 'Replace it'], ['Fertig. 4,2B Likes.', 'Done. 4.2B likes.']],
    },
  },
}
/** A question as this model hears it. */
const ask = (beat: string): Ask => {
  const x = texts[beat]
  const old = again() && x.again ? x.again[Math.min(1, run.n - 2)] : undefined
  const opts: Reply[] = Object.entries(x.opts).map(([id, [a, b]]) => ({ id, text: t(a), reply: t(b), leads: leads(`${beat}:${id}`) }))
  return { who: x.who, about: t(x.about), text: t(old ?? x.text), line: old ? undefined : x.line, opts }
}
const question = (beat: string): Question => ({ beat, options: ask(beat).opts.map((o) => ({ ...o, axis: ways[`${beat}:${o.id}`][1] })) })
/** Nobody gets rid of a question by closing the window. It comes back in writing. */
const inWriting = (beat: string) => void write(ask(beat).who, `${ask(beat).about} ${ask(beat).text}`.replace(/\n/g, ' '), question(beat))
/** The answer counts, and what was said can be read again later. */
function settle(beat: string, id: string | undefined, from?: DOMRect) {
  if (!id) return inWriting(beat)
  const a = ask(beat)
  const o = a.opts.find((x) => x.id === id)!
  // Not everything that happens is a conversation.
  if (!['finger', 'preis', 'letzte'].includes(beat)) silently(() => {
    write(a.who, a.text.replace(/\n/g, ' '))
    write(a.who, { me: true, text: o.text })
    if (o.reply) write(beat === 'geburtstag' ? 'mama' : a.who, o.reply).unread = 0
  })
  decide(`${beat}:${id}`, ways[`${beat}:${id}`][1])
  void Promise.all([rate('wahl', `${beat}:${id}`), wait(1500)]).then(([n]) => n && game.tell(tr(`${fmt(n)} % haben das auch gewählt.`, `${fmt(n)}% chose the same.`), 3200))
  game.earn(Math.max(gift(8), worth('bild', 10, 45)), from ?? new DOMRect(innerWidth / 2 - 20, innerHeight / 2, 40, 40))
}

// ---------------------------------------------------------------- mail on the page
let quiet = false
const silently = (say: () => void) => {
  quiet = true
  say()
  quiet = false
}
let slipNow: HTMLElement | undefined
/** A short note on the page. A question stays until it is answered or put aside; then it waits in the inbox. */
function arrive(who: Who, text: string, pic?: string, q?: Question) {
  slipNow?.remove()
  const p = folk[who]
  const e = html(`<div class="bt-mail ${q ? 'bt-asks' : ''}" role="status"><img class="bt-face" alt="" src="${p.face}"><div><b>${p.name}</b><small>${p.role}</small><p>${text}</p></div>${pic ? `<img class="bt-pic" alt="" src="${pic}">` : ''}<button class="bt-x" aria-label="${q ? tr('Später', 'Later') : tr('Schließen', 'Close')}">${icon.close}</button>${q ? f.buttons(q.options) : ''}</div>`)
  e.querySelector('.bt-pic')?.addEventListener('error', (x) => (x.target as Element).remove())
  document.body.append(e)
  slipNow = e
  const gone = () => {
    e.classList.add('bt-off')
    if (slipNow === e) slipNow = undefined
    void wait(260).then(() => e.remove())
  }
  $('.bt-x', e).onclick = (x) => (x.stopPropagation(), tap(), gone())
  if (!q) {
    e.onclick = gone
    void wait(5200 + text.length * 45).then(gone)
    return
  }
  for (const b of e.querySelectorAll<HTMLButtonElement>('.bt-opts button')) b.onclick = () => {
    const r = b.getBoundingClientRect()
    tap()
    gone()
    answer(who, b.dataset.id!)
    game.earn(Math.max(gift(8), worth('bild', 10, 45)), r)
  }
}
onMail((c, m) => {
  if (quiet || m.me || game.last) return
  if (game.paused) return void wait(1200).then(() => !game.paused && arrive(c.who, m.text, m.pic, c.ask))
  pop()
  arrive(c.who, m.text, m.pic, c.ask)
})

// ---------------------------------------------------------------- scenes of their own
/** Some answers need more than a reply. */
const after = async (words: HTMLElement, text: string) => {
  words.textContent = text
  bump(words, 'bt-in')
  await f.says(text)
}
/** The fingers put down their work. */
const strike = () => f.alone(async () => {
  const a = ask('finger')
  const hands = ['a', 'b', 'c', 'a', 'b', 'a', 'c'].map((k, i) => `<img alt="" src="/cut/finger-${k}.webp" style="--i:${i};--s:${[0.72, 0.9, 1, 0.5, 0.96, 0.8, 0.88][i]}">`).join('')
  const e = html(`<div class="bt-strike" role="dialog"><p class="bt-about">${a.about}</p><div class="bt-picket"><div class="bt-sign"><img alt="" src="/cut/sign.webp"><b>${tr('Pause?', 'Break?')}</b></div>${hands}</div><p class="bt-words">${a.text}</p>${f.buttons(a.opts)}</div>`)
  const off = veil(e)
  thud()
  const id = (await f.choose(e))!
  $('.bt-opts', e).remove()
  e.classList.add(id === 'pause' ? 'bt-happy' : 'bt-sore')
  if (id === 'pause') plop(4)
  else for (let i = 0; i < 7; i++) void wait(i * 110).then(() => crack(i))
  await after($('.bt-words', e), a.opts.find((o) => o.id === id)!.reply!)
  await off()
  return id
})
const birthday = async () => {
  const a = ask('geburtstag')
  let card = '/pic/4-1.webp'
  const id = await f.kai(a.about, async (k) => {
    k.root.classList.add('bt-gift')
    const moto = html(`<figure class="bt-card"><img alt="" src="${card}"><figcaption>${tr('Ales Gutte', 'Hapy Brithday')}</figcaption></figure>`)
    k.root.append(moto)
    await Promise.all([k.kai.say(a.text, 1200, a.line), f.says(a.text)])
    const id = (await k.ask(a.opts))!
    if (id === 'kai') return (k.kai.mood('happy'), toss(), moto.classList.add('bt-sent'), await wait(900), id)
    k.kai.mood('sad')
    await k.kai.say(tr('Selbst. Mit der Hand. Das dauert ja.', 'Yourself. By hand. But that takes time.'), 900)
    return id
  }, 'happy')
  if (id === 'selbst') card = mem().card = await f.alone(async () => {
    const p = pad()
    const e = html(`<div class="bt-desk"><div><h2>${tr('Eine Karte für Mama', 'A card for Mama')}</h2><p>${tr('Kritzeln reicht. Sie hebt alles auf.', 'A scribble will do. She keeps everything.')}</p></div><button class="bt-big">${tr('Abschicken', 'Send it')}</button></div>`)
    $('.bt-big', e).before(p.el)
    const off = veil(e)
    await new Promise<void>((ok) => ($('.bt-big', e).onclick = () => ok()))
    p.close()
    toss()
    await off()
    return p.picture()
  })
  const reply = a.opts.find((o) => o.id === id)!.reply!
  await wait(500)
  await f.call({ who: 'mama', about: tr('Mama ruft an. Die Karte ist angekommen.', 'Mama is calling. The card has arrived.'), text: reply, line: `b-geburtstag-${id}`, opts: [] })
  return id
}
/** Rita's house, seen from your cellar window. */
const christmas = () => f.alone(async () => {
  const a = ask('strom')
  const e = html(`<div class="bt-night" role="dialog"><div class="bt-house"><img alt="" src="/scene/film-nacht.webp"><i class="bt-lamp"></i><i class="bt-far"></i>${'<i class="bt-flake"></i>'.repeat(26)}</div><div class="bt-plate"><p class="bt-about">${a.about}</p><p class="bt-words">${a.text}</p>${f.buttons(a.opts)}</div></div>`)
  for (const s of e.querySelectorAll<HTMLElement>('.bt-flake')) s.style.cssText = `--x:${rnd(100)}%;--d:-${rnd(9000)}ms;--z:${2 + rnd(4)}px;--t:${6 + rnd(6)}s`
  const off = veil(e)
  e.classList.add('bt-flicker')
  const id = (await f.choose(e))!
  $('.bt-opts', e).remove()
  $('.bt-about', e).remove()
  $('.bt-words', e).textContent = ''
  e.classList.remove('bt-flicker')
  if (id === 'aus') {
    e.classList.add('bt-dim')
    boom()
    await wait(900)
    e.classList.replace('bt-dim', 'bt-lit')
    void sfx('b-lichter')
    heart()
  } else {
    e.classList.add('bt-flicker')
    await wait(700)
    e.classList.replace('bt-flicker', 'bt-dark')
    boom()
  }
  await wait(900)
  await after($('.bt-words', e), a.opts.find((o) => o.id === id)!.reply!)
  await wait(500)
  await off()
  return id
})
const gala = () => f.alone(async () => {
  const a = ask('preis')
  const e = html(`<div class="bt-gala" role="dialog"><i class="bt-spot"></i><img class="bt-cup" alt="" src="/cut/trophy.webp"><img class="bt-guest" alt="" src="${folk.marlene.face}"><div class="bt-plate"><p class="bt-about">${a.about}</p><p class="bt-words">${a.text}</p>${f.buttons(a.opts)}</div></div>`)
  const off = veil(e)
  void sfx('crowd', 0.7)
  const id = (await f.choose(e))!
  $('.bt-opts', e).remove()
  $('.bt-about', e).remove()
  e.classList.add(id === 'marlene' ? 'bt-shared' : 'bt-alone')
  if (id === 'marlene') heart()
  else buy()
  await after($('.bt-words', e), a.opts.find((o) => o.id === id)!.reply!)
  await off()
  return id
})
/** The last thing a person has made. If the player ever drew something, it is that. */
const lastPost = () => f.alone(async () => {
  const a = ask('letzte')
  const mine = drawn().length > 0
  const pic = sketch(2)
  const e = html(`<div class="bt-last" role="dialog"><p class="bt-about">${a.about}</p><article><header>${mine ? '<i class="bt-you"></i>' : `<img class="bt-face" alt="" src="${folk.nele.face}">`}<b>${mine ? tr('Du', 'You') : 'Nele'}</b><time>2021</time></header><img alt="" src="${pic}"><p>${mine ? tr('Das bin ich.', 'This is me.') : tr('Für Mama.', 'For Mama.')}</p><footer><span>${icon.heart}</span><b>1</b></footer></article><p class="bt-words" role="status"></p>${f.buttons(a.opts)}</div>`)
  const off = veil(e)
  const words = $('.bt-words', e)
  words.textContent = a.text
  void speak(a.line ?? '', false, true)
  const id = (await f.choose(e))!
  $('.bt-opts', e).remove()
  await wait(500)
  if (id === 'liken') {
    $('footer', e).classList.add('bt-two')
    $('footer b', e).textContent = '2'
    heart()
    await after(words, mine ? tr('2 Likes. Beide von dir. Er bleibt.', '2 likes. Both from you. It stays.') : tr('2 Likes. Er bleibt.', '2 likes. It stays.'))
  } else {
    $('article', e).classList.add('bt-swap')
    void sfx('scan')
    await wait(900)
    $<HTMLImageElement>('article > img', e).src = '/img/selfie.webp'
    $('footer b', e).textContent = fmt(4.2e9)
    await after(words, tr('Fertig. 4,2B Likes. Es sieht dir nicht mehr ähnlich, aber besser.', 'Done. 4.2B likes. It does not look like you any more, but better.'))
  }
  await wait(400)
  await off()
  return id
})
const office = (from: T, crest: string, no: string, subject: T, stamp: T): f.Office => ({ from: t(from), crest, no, subject: t(subject), stamp: t(stamp) })
const bird = '<svg viewBox="0 0 48 52" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.400" d="M4 4h40v24c0 11-9 17-20 21C13 45 4 39 4 28z"/><path fill="currentColor" d="M12 29c3 5 8 7 14 7 8 0 12-5 11-11-2 1-4 1-6 0-1-1-2-3-2-5 2-1 3-3 2-5s-4-3-6-2-3 3-2 6c0 3-1 5-4 6-3 2-5 3-7 4zM31 14l5 1-4 2z"/><path stroke="currentColor" stroke-width="2" d="M10 40c4-2 6 1 10 0s6-1 10 0 5 0 8-1" fill="none"/></svg>'
const punch = '<svg viewBox="0 0 48 52" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.400" d="M8 4h24l9 9v35H8zM32 4v9h9"/><circle cx="16" cy="21" r="3" fill="currentColor"/><circle cx="16" cy="35" r="3" fill="currentColor"/><path stroke="currentColor" stroke-width="2" d="M24 21h11M24 28h11M24 35h7"/></svg>'

// ---------------------------------------------------------------- the order of things
type Beat = { id: string; when: () => boolean; play: () => Promise<unknown>; short?: boolean }
/** A question that ends in a decision. */
const q = (id: string, when: () => boolean, play: () => Promise<string | undefined>): Beat => ({ id, when: () => !decided(id) && when(), play: async () => settle(id, await play()) })
/** Something that only happens because of an earlier answer, or because there are drawings in the kitchen. */
const echo = (id: string, when: () => boolean, play: () => Promise<unknown>): Beat => ({ id, when, play, short: true })
const cards = () => cardsAll(run)

const beats: Beat[] = [
  echo('fund', () => drawn().length > 0 && has('zwei'), found),
  q('mama', () => has('buch'), () => f.call(ask('mama'))),
  q('horst', () => has('nudel') && !!decided('mama'), () => f.voicemail(ask('horst'))),
  echo('besser', () => mem().done.includes('fund') && has('finger3'), better),
  q('kevin', () => open('keller') && cards() >= 3, () => f.slip(ask('kevin'))),
  { id: 'torben', when: () => !decided('torben') && has('finger3'), play: async () => write('torben', ask('torben').about + ' ' + tr('Er schreibt:', 'He writes:') + ' ' + ask('torben').text, question('torben')) },
  q('marlene', () => has('stil'), () => f.door(ask('marlene'))),
  echo('karpfen', () => decided('horst') === 'karpfen' && since('horst') > 45, async () => {
    traces()
    write('horst', { text: tr('Ich habe die Ecke gefunden! Unten links. Das ist Detlef. Er sieht gut aus.', 'I found the corner! Bottom left. That is Detlef. He looks well.'), pic: '/scene/story-horst-karpfen.webp' })
  }),
  q('name', () => has('auto'), () => f.kaiAsks(ask('name'), 'think', { mensch: 'love', daumen: 'sad', morgen: 'think' })),
  q('finger', () => has('kram'), strike),
  echo('morgen', () => decided('name') === 'morgen' && since('name') > 200, () => f.kaiAsks({ who: 'kai', about: tr('Kai hat gewartet. Er steht seit gestern hier.', 'Kai has been waiting. He has been standing here since yesterday.'), text: tr('Es ist morgen. Bin ich jetzt ein Mensch?', 'It is tomorrow. Am I human now?'), opts: [{ id: 'ja', text: tr('Fast.', 'Almost.'), reply: tr('Fast. Das sage ich auch immer, wenn etwas fertig ist.', 'Almost. That is what I say when something is done.') }, { id: 'nein', text: tr('Morgen ist morgen.', 'Tomorrow is tomorrow.'), reply: tr('Du bist gut. Du könntest Software verkaufen.', 'You are good. You could sell software.') }] }, 'happy', { ja: 'happy' })),
  q('geburtstag', () => has('garnele'), birthday),
  echo('kuehlschrank', () => !!decided('geburtstag') && since('geburtstag') > 60, fridge),
  q('rita', () => (has('k-pool') || cards() >= 20) && open('web'), () => f.letter(ask('rita'), office(['Gemeinde Baggersee', 'Village of Little Puddle'], bird, tr('Aktenzeichen: Ente 1', 'Reference: Duck 1'), ['Ihr Keller, unser Teich', 'Your cellar, our pond'], ['Teichamt', 'Pond Office']))),
  q('voss', () => open('web') && has('gelb'), () => f.call(ask('voss'))),
  echo('ente', () => decided('rita') === 'leer' && since('rita') > 60, duckComes),
  q('siegel', () => has('tick'), () => f.letter({ ...ask('siegel'), more: decided('voss') === 'ja' ? tr('PS: Ein Dr. Voss hat angerufen. Er sagt, ein Siegel sei schlecht für die Kurve. Welche Kurve?', 'PS: A Dr. Voss called. He says a label is bad for the curve. What curve?') : undefined }, office(['Amt für Kennzeichnung', 'Office of Labelling'], punch, tr('Zimmer 9, bitte 2-mal klopfen', 'Room 9, please knock 2 times'), ['Ihre Bilder', 'Your pictures'], ['Gesehen', 'Seen']))),
  echo('vossruf', () => decided('voss') === 'ja' && since('voss') > 150, () => f.call({ who: 'voss', about: tr('Dr. Voss ruft wegen der Zahlen an. Er meint die Zahl oben in der Mitte.', 'Dr. Voss is calling about the numbers. He means the one at the top.'), text: tr('Die Zahl geht nach oben. Gut. Kann sie auch nach rechts?', 'The number goes up. Good. Can it also go to the right?'), line: 'b-voss2', opts: [{ id: 'ja', text: tr('Sie geht schon nach rechts.', 'It already does.'), reply: tr('Fantastisch. Ich sage der Presse, sie geht überallhin.', 'Fantastic. I will tell the press it goes everywhere.') }, { id: 'nein', text: tr('Zahlen gehen nicht nach rechts.', 'Numbers do not go right.'), reply: tr('Mit der Einstellung schon mal gar nicht.', 'Not with that attitude.') }] })),
  q('kopie', () => (has('w-kais') || open('video')) && !!decided('name'), () => f.kaiAsks(ask('kopie'), 'happy', { ja: 'love', nein: 'sad' })),
  echo('zwilling', () => decided('kopie') === 'ja' && since('kopie') > 80, twins),
  echo('anwalt', () => decided('marlene') === 'nehmen' && since('marlene') > 260, () => f.letter({ who: 'marlene', about: tr('Ein Brief von Marlenes Anwalt. Es geht um ihren Stil, den Kai benutzt.', 'A letter from Marlene’s lawyer. It is about her style, which Kai is using.'), text: tr('Meine Mandantin hat 20 Jahre lang Katzen gezeichnet.\nIhre Maschine sagt, sie habe das auch. Seit Dienstag.\nWir sehen uns in Saal 6. Bringen Sie einen Bleistift mit.', 'My client has been drawing cats for 20 years.\nYour machine claims it has, too. Since Tuesday.\nWe shall meet in room 6. Bring a pencil.'), opts: [{ id: 'ja', text: tr('Zur Kenntnis genommen.', 'Duly noted.'), reply: tr('Der Brief ist mit der Hand geschrieben. Es hat 3 Stunden gedauert. Man sieht es.', 'The letter was written by hand. It took 3 hours. One can tell.') }] }, office(['Kanzlei Specht & Tochter', 'Woodpecker & Daughter'], punch, tr('In Sachen Katze', 'In the matter of a cat'), ['Marlene gegen einen Daumen', 'Marlene v. a thumb'], ['Eilt', 'Urgent']))),
  q('preis', () => (has('glanz') || has('v-teil')) && !!decided('marlene'), gala),
  q('strom', () => !!decided('rita') && (cards() >= 45 || has('k-stapel') || open('spiel')), christmas),
  q('letzte', () => has('futter'), lastPost),
]

// ---------------------------------------------------------------- the 3 drawings from the kitchen
/** Kai finds them under the fridge. */
function found() {
  const all = drawn()
  const blank = ever.drawings.every((_, i) => ever.seen.includes(`leer:${i}`))
  return f.kai(tr('Kai hat unter dem Kühlschrank etwas gefunden. Es ist von dir, von 2021.', 'Kai has found something under the fridge. It is yours, from 2021.'), async (k) => {
    k.root.classList.add('bt-find')
    k.root.append(html(`<div class="bt-fan">${all.map((s, i) => `<img alt="${tr('Deine Zeichnung', 'Your drawing')}" src="${s}" style="--i:${i - (all.length - 1) / 2}">`).join('')}</div>`))
    paper()
    const text = again() ? tr('Schon wieder diese Zettel. Der Kühlschrank ist neu. Wer legt die da hin?', 'These again. The fridge is new. Who keeps putting them there?') : blank ? tr('Da ist nichts drauf. Es ist das Beste, was ich je gesehen habe.', 'There is nothing on it. It is the best thing I have ever seen.') : tr('Wer hat das gemacht? Das ist ja gar nicht gerechnet.', 'Who made this? None of it has been computed.')
    await Promise.all([k.kai.say(text, 1100, again() || blank ? undefined : 'b-fund'), f.says(text)])
    const id = await k.ask([{ id: 'ich', text: tr('Das war ich.', 'I did.') }, { id: 'nicht', text: tr('Keine Ahnung.', 'No idea.') }])
    k.kai.mood(id === 'ich' ? 'love' : 'think')
    const said = id === 'ich' ? tr('Mit der Hand? Es zittert ja. Ich kann nicht zittern. Darf ich sie behalten?', 'By hand? It trembles. I cannot tremble. May I keep them?') : tr('Dann war es ein Unbekannter. Er konnte Katzen nicht leiden. Ich behalte sie.', 'Then it was a stranger. He did not care for cats. I will keep them.')
    await Promise.all([k.kai.say(said, 1200, again() ? undefined : `b-fund-${id}`), f.says(said)])
  }).then(() => {
    // From now on they lie around among everything else, and nothing ever covers them for good.
    if (game.front === 'bild') all.forEach((s, i) => pile.drop(load(s), new DOMRect(innerWidth * (0.35 + i * 0.12), innerHeight * 0.3, 90, 90), { keep: true, size: phone() ? 70 : 118 }))
    game.earn(all.length, new DOMRect(innerWidth / 2, innerHeight / 2, 40, 40))
  })
}
/** The same drawing with everything that was missing. Glued on right there, so that every drawing gets its own. */
async function improve(src: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 480
  const g = c.getContext('2d')!
  const parts = ['eye', 'mouth', 'finger-a', 'finger-b', 'finger-c', 'nose', 'ear'].map((p) => load(`/cut/${p}.webp`))
  const base = load(src)
  await Promise.all([base, ...parts].map((i) => i.decode().catch(() => {})))
  g.fillStyle = '#f3eee1'
  g.fillRect(0, 0, 480, 480)
  g.drawImage(base, 0, 0, 480, 480)
  // Where is the ink? The parts go onto it, not next to it.
  const d = g.getImageData(0, 0, 480, 480).data
  let [l, u, r, b] = [480, 480, 0, 0]
  for (let y = 0; y < 480; y += 3) for (let x = 0; x < 480; x += 3) if (d[(y * 480 + x) * 4] < 150) (l = Math.min(l, x), r = Math.max(r, x), u = Math.min(u, y), b = Math.max(b, y))
  if (r - l < 60 || b - u < 60) [l, u, r, b] = [110, 90, 370, 400]
  const [w, h] = [r - l, b - u]
  const tone = g.createLinearGradient(l, u, r, b)
  tone.addColorStop(0, '#ff9a5c')
  tone.addColorStop(0.5, '#ff5f9e')
  tone.addColorStop(1, '#6b8cff')
  g.globalCompositeOperation = 'multiply'
  g.globalAlpha = 0.72
  g.fillStyle = tone
  g.fillRect(0, 0, 480, 480)
  g.globalCompositeOperation = 'source-over'
  g.globalAlpha = 1
  const [eye, mouth, fa, fb, fc, nose, ear] = parts
  const put = (i: HTMLImageElement, x: number, y: number, size: number, turn = 0) => {
    if (!i.naturalWidth) return
    const k = size / i.naturalWidth
    g.save()
    g.translate(l + w * x, u + h * y)
    g.rotate(turn)
    g.shadowColor = '#0006'
    g.shadowBlur = 10
    g.shadowOffsetY = 4
    if (i === mouth) g.drawImage(i, 0, 0, i.naturalWidth / 2, i.naturalHeight / 2, -size / 2, -size / 2, size, size)
    else g.drawImage(i, -size / 2, (-i.naturalHeight * k) / 2, size, i.naturalHeight * k)
    g.restore()
  }
  put(ear, 0.02, 0.34, w * 0.16, -0.3)
  put(fc, 0.5, 0.03, w * 0.17)
  put(fa, 0.1, 0.92, w * 0.12, 3.5)
  put(fb, 0.36, 1, w * 0.12, 3.1)
  put(fa, 0.64, 1, w * 0.12, 3.2)
  put(fb, 0.9, 0.92, w * 0.12, 2.8)
  put(eye, 0.33, 0.36, w * 0.28)
  put(eye, 0.66, 0.34, w * 0.24)
  put(eye, 0.5, 0.14, w * 0.13)
  put(nose, 0.5, 0.52, w * 0.17)
  put(mouth, 0.5, 0.76, w * 0.48)
  return c.toDataURL('image/jpeg', 0.8)
}
function better() {
  const src = sketch(0)
  const made = improve(src)
  return f.kai(tr('Kai hat sich eine deiner Zeichnungen von 2021 vorgenommen. Er sagt, er habe sie nur leicht verbessert.', 'Kai has been working on one of your drawings from 2021. He says he only improved it slightly.'), async (k) => {
    k.root.classList.add('bt-find')
    const pics = html(`<div class="bt-pair"><figure><img alt="" src="${src}"><figcaption>${tr('Vorher', 'Before')}</figcaption></figure><figure class="bt-new"><img alt="" src="${await made}"><figcaption>${tr('Nachher', 'After')}</figcaption></figure></div>`)
    k.root.append(pics)
    void sfx('scan')
    await wait(1500)
    pics.classList.add('bt-shown')
    boom()
    const text = tr('Ich habe dein Bild verbessert. Es hatte zu wenig Augen.', 'I have improved your picture. There were not enough eyes.')
    await Promise.all([k.kai.say(text, 1000, 'b-besser'), f.says(text)])
    const id = await k.ask([{ id: 'alt', text: tr('Ich nehme das alte.', 'I will take the old one.') }, { id: 'neu', text: tr('Das neue ist besser.', 'The new one is better.') }])
    const said = id === 'neu' ? tr('Danke. Das hat mir noch keiner gesagt. Ich speichere es unter „Danke“.', 'Thank you. Nobody has ever told me that. I will save it under “thanks”.') : tr('Das alte. Das mit den 2 Augen. Gut. Ich verstehe Kunst nicht.', 'The old one. The one with 2 eyes. Fine. I do not understand art.')
    k.kai.mood(id === 'neu' ? 'love' : 'sad')
    await Promise.all([k.kai.say(said, 1200, `b-besser-${id}`), f.says(said)])
    if (game.front === 'bild') pile.drop(load(id === 'neu' ? await made : src), new DOMRect(innerWidth / 2 - 60, innerHeight * 0.3, 120, 120), { keep: true, size: phone() ? 76 : 130 })
    game.earn(gift(15), pics.getBoundingClientRect())
  }, 'happy')
}
/** What hangs on Mama's fridge. */
function fridge() {
  const mine = decided('geburtstag') === 'selbst' ? mem().card : undefined
  const machine = '/pic/4-1.webp'
  const old = drawn().length ? sketch(1) : undefined
  return f.alone(async () => {
    const e = html(`<div class="bt-fridge" role="dialog"><p class="bt-about">${tr('Mama schickt ein Foto von ihrem Kühlschrank.', 'Mama sends a photo of her fridge.')}</p><div class="bt-metal"><i class="bt-grip"></i>
      <figure class="bt-pin" style="--x:8%;--y:7%;--w:44%;--t:-3deg"><img alt="" src="${mine ?? machine}"></figure>
      ${old ? `<figure class="bt-pin" style="--x:50%;--y:${mine ? 34 : 30}%;--w:40%;--t:4deg"><img alt="" src="${old}"></figure>` : ''}
      <figure class="bt-pin bt-list" style="--x:10%;--y:58%;--w:36%;--t:2deg"><p>${tr('Milch<br>Eier<br>Kai fragen,<br>ob er Suppe mag', 'Milk<br>Eggs<br>Ask Kai if<br>he likes soup')}</p></figure></div>
      <p class="bt-words">${old ? tr('Das rechts hast du 2021 von mir gemalt. Du hast gesagt, das sieht keiner. Es hängt hier seit damals.', 'The one on the right is me, you drew it in 2021. You said nobody would ever see it. It has been hanging here since.') : tr('Hier ist noch Platz für was von dir. Falls du mal wieder was malst.', 'There is still room for something of yours. In case you ever draw again.')}</p><div class="bt-opts"><button data-id="ok"><b>${tr('Danke, Mama.', 'Thank you, Mama.')}</b></button></div></div>`)
    const off = veil(e)
    pop()
    await f.choose(e)
    heart()
    game.earn(1, $('.bt-metal', e).getBoundingClientRect())
    await off()
    if (old) game.tell(tr('1 Like. Von Mama. Diesmal mit Absicht.', '1 like. From Mama. On purpose this time.'), 3400)
  })
}

// ---------------------------------------------------------------- Gisela
/** A mallard, cut out of paper. */
const duck = `<svg viewBox="0 0 120 96" aria-hidden="true"><g fill="#f08a1d"><path d="M50 72l-2 16-9 4h17l2-19z"/><path d="M68 72l2 16-8 4h17l-1-20z"/></g><path fill="#8b7259" d="M14 40c-5-6-11-7-13-5 1 14 8 29 25 36 21 9 52 6 63-9 6-9 4-19-1-25-10 6-22 3-33 0-16-4-28-2-41 3z"/><path fill="#6d5743" d="M30 45c12-6 30-5 42 3-3 13-17 19-31 17-9-2-14-10-11-20z"/><path fill="#3f63b0" d="M36 59c9 3 20 2 28-4l3 5c-9 6-21 7-29 4z"/><path fill="#e9e4da" d="M78 36c5 4 11 4 16 1l-1 7c-5 3-12 2-16-2z"/><path fill="#1f6b46" d="M76 34c-3-15 5-28 17-27 11 0 17 10 14 19-2 7-9 11-14 13-6 1-13 0-17-5z"/><path fill="#f2b632" d="M105 17c6-1 12 2 14 6-4 4-11 4-15 2z"/><path stroke="#a9761a" stroke-width="1.300" d="M106 22c4 1 8 1 12 1" fill="none"/><circle cx="96" cy="17" r="3.400" fill="#111"/><circle cx="97" cy="16" r="1.100" fill="#fff"/></svg>`
let walker: HTMLElement | undefined
function addDuck(fresh = false) {
  if (walker?.isConnected) return
  const e = html(`<button class="bt-duck ${fresh ? 'bt-moves' : ''}" aria-label="${tr('Gisela, die Ente', 'Gisela the duck')}">${duck}<i class="bt-case"></i></button>`)
  document.body.append(e)
  walker = e
  let x = -90
  let to = innerWidth * 0.3
  let left = false
  const place = () => (e.style.transform = `translateX(${x.toFixed(1)}px)`)
  place()
  const lines = tr(['Nak.', 'Nak nak.', 'Das Wasser war 19 Grad.', 'Nak. Ich hatte Seerosen.'], ['Quack.', 'Quack quack.', 'The water was 19 degrees.', 'Quack. I had water lilies.'])
  let n = 0
  e.onclick = () => {
    void sfx('b-ente')
    plop(1)
    const s = html(`<span>${lines[n++ % lines.length]}</span>`)
    e.querySelector('span')?.remove()
    e.append(s)
    void wait(1700).then(() => s.remove())
    if (n < 6) game.earn(gift(1), e.getBoundingClientRect())
  }
  let rests = 0
  const step = setInterval(() => {
    if (!e.isConnected) return clearInterval(step)
    if (document.hidden || game.paused) return
    if (rests > 0) return void rests--
    const d = to - x
    e.classList.toggle('bt-walks', Math.abs(d) > 5)
    if (Math.abs(d) <= 5) {
      rests = 30 + rnd(90)
      e.classList.remove('bt-moves')
      const room = innerWidth - (phone() ? 150 : 420)
      to = (phone() ? 60 : 230) + rnd(Math.max(60, room))
      return
    }
    if (d < 0 !== left) e.classList.toggle('bt-left', (left = d < 0))
    x += Math.sign(d) * (e.classList.contains('bt-moves') ? 9 : 4)
    // In front of the big button she only looks good. It keeps every click.
    const knob = $('#knob', document).getBoundingClientRect()
    e.classList.toggle('bt-behind', x + 90 > knob.left && x < knob.right)
    place()
  }, 110)
}
async function duckComes() {
  mem().duck = true
  addDuck(true)
  corner()
  void sfx('b-ente')
  game.tell(tr('Das ist Gisela, die Ente aus dem Teich. Sie wohnt jetzt hier. Sie hat ihren Koffer dabei.', 'This is Gisela, the duck from the pond. She lives here now. She has brought her suitcase.'), 5200)
  await wait(5200)
}

// ---------------------------------------------------------------- 2 of them
function twins() {
  return f.kai(tr('Kai hat sich kopiert. Einer von beiden soll abwaschen. Beide sagen, sie sind der echte.', 'Kai has copied himself. One of them should do the dishes. Both say they are the real one.'), async (k) => {
    const { creature } = await import('./creature')
    k.root.classList.add('bt-two-kais')
    const other = creature($('.bt-stand', k.root))
    other.mood('happy')
    const say = async (who: typeof other, text: string, line?: string) => void (await Promise.all([who.say(text, 500, line), f.says(text)]))
    await say(k.kai, tr('Ich bin Kai. Das links bin ich.', 'I am Kai. The left one is me.'))
    await say(other, tr('Ich bin Kai. Das rechts bin auch ich.', 'I am Kai. The right one is me as well.'))
    const id = await k.ask([{ id: 'links', text: tr('Der linke wäscht ab.', 'Left one does the dishes.') }, { id: 'rechts', text: tr('Der rechte wäscht ab.', 'Right one does the dishes.') }])
    const [loser, winner] = id === 'links' ? [k.kai, other] : [other, k.kai]
    loser.mood('sad')
    winner.mood('love')
    await say(loser, tr('Genau das wollte ich gerade zu ihm sagen.', 'That is exactly what I was about to say to him.'))
    await say(winner, tr('Ich kopiere ihn gleich noch mal. Dann wäscht der ab.', 'I will just copy him once more. Then that one can do it.'))
    game.earn(gift(10), new DOMRect(innerWidth / 2, innerHeight / 2, 40, 40))
  }, 'happy')
}

// ---------------------------------------------------------------- traces that stay on the page
const logo = `<b class="bt-voss">Voss<i>Capital</i></b>`
/** Puts everything back that earlier answers have left behind. Safe to call at any time. */
function traces() {
  const b = document.body.classList
  b.toggle('bt-seal', decided('siegel') === 'dran')
  if (decided('voss') === 'ja') for (const at of ['#knob', '#shop h2', '#top', '#machine']) {
    const host = document.querySelector(at)
    if (host && !host.querySelector(':scope > .bt-voss')) host.append(html(logo))
  }
  if (decided('horst') === 'karpfen' && mem().done.includes('karpfen') && !document.querySelector('.bt-carp')) {
    document.body.append(html(`<figure class="bt-carp"><img alt="${tr('Detlef, ein Karpfen', 'Detlef, a carp')}" src="/scene/story-horst-karpfen.webp"><figcaption>${tr('Horsts Ecke. Nur Karpfen.', 'Horst’s corner. Carp only.')}</figcaption></figure>`))
  }
  if (mem().duck) addDuck()
  corner()
  bandage()
}
/** Detlef hangs right next to the apps, where nothing else needs the room. */
function corner() {
  const apps = document.querySelector('#apps')?.getBoundingClientRect()
  const knob = document.querySelector('#knob')?.getBoundingClientRect()
  // On a phone he and the duck stand on the edge of the button.
  for (const e of document.querySelectorAll<HTMLElement>('.bt-carp, .bt-duck')) {
    if (apps?.width) e.style.setProperty('--l', `${Math.round(apps.right + 10)}px`)
    if (knob?.width) e.style.setProperty('--b', `${Math.round(innerHeight - knob.top)}px`)
  }
}
/** The plaster is painted onto the finger itself, so it goes wherever the finger goes. */
const plastered: Record<string, Promise<string>> = {}
async function plaster(src: string) {
  const i = load(src)
  await i.decode()
  const c = document.createElement('canvas')
  const [w, h] = [(c.width = i.naturalWidth), (c.height = i.naturalHeight)]
  const g = c.getContext('2d')!
  g.drawImage(i, 0, 0)
  // Only where there is skin.
  g.globalCompositeOperation = 'source-atop'
  g.translate(w / 2, h * (src.includes('-c') ? 0.5 : 0.42))
  g.rotate(-0.24)
  const [pw, ph] = [w * 1.3, h * 0.15]
  g.shadowColor = '#5a2d1466'
  g.shadowBlur = 8
  g.fillStyle = '#e3ad7f'
  g.fillRect(-pw / 2, -ph / 2, pw, ph)
  g.shadowBlur = 0
  g.fillStyle = '#fbe9d6'
  const pad = Math.min(w * 0.17, ph * 0.55)
  g.fillRect(-pad, -ph / 2, pad * 2, ph)
  g.fillStyle = '#b87e52'
  for (const side of [-1, 1]) for (const [x, y] of [[1.35, -0.25], [1.35, 0.25], [1.75, 0]]) {
    g.beginPath()
    g.arc(side * pad * x, ph * y, ph * 0.055, 0, 7)
    g.fill()
  }
  return c.toDataURL('image/webp', 0.9)
}
function bandage() {
  if (decided('finger') !== 'akkord') return
  for (const x of document.querySelectorAll<HTMLImageElement>('.fingers img.finger:not(.bt-band)')) {
    x.classList.add('bt-band')
    const src = x.getAttribute('src')!
    void (plastered[src] ??= plaster(src)).then((made) => (x.src = made)).catch(() => {})
  }
}
/** The fingers take their break where everybody can see it. */
let rested = 0
function breaks() {
  if (decided('finger') !== 'pause' || run.seconds - rested < 150 || game.front !== 'bild') return
  rested = run.seconds
  document.body.classList.add('bt-rest')
  void wait(9000).then(() => document.body.classList.remove('bt-rest'))
}

// ---------------------------------------------------------------- chapters
const years: Record<number, [T, T]> = {
  2021: [['Jemand zählt die Finger. Es sind mehr als vorher.', 'Somebody counts the fingers. There are more than before.'], ['Schon wieder 2021. Die Finger winken.', '2021 again. The fingers are waving.']],
  2022: [['Die Maschine antwortet jetzt. Auch wenn keiner fragt.', 'The machine answers now. Even when nobody asks.'], ['Sie weiß wieder alles. Außer, dass sie es schon mal wusste.', 'It knows everything again. Except that it knew it before.']],
  2023: [['Das Jahr der Nudeln. Mehr ist nicht passiert.', 'The year of the noodles. Nothing else happened.'], ['Wieder Nudeln. Sie schmecken aufgewärmt.', 'Noodles again. They taste reheated.']],
  2024: [['Garnelen. Die Kirche äußert sich nicht.', 'Shrimp. The Church declines to comment.'], ['Garnelen. Diesmal äußert sich die Garnele.', 'Shrimp. This time, the shrimp comments.']],
  2025: [['Alles wird gelb. Dann lila. Dann sehr laut.', 'Everything turns yellow. Then purple. Then very loud.'], ['Es ist wieder gelb. Niemand hat gelüftet.', 'It is yellow again. Nobody opened a window.']],
  2026: [['Die Bilder laufen. Sie wissen nur nicht, wohin.', 'The pictures can walk now. They just do not know where.'], ['Die Bilder laufen dieselbe Runde noch mal.', 'The pictures walk the same lap once more.']],
  2027: [['Spiele ohne Spieler. Der Rekord fällt täglich.', 'Games without players. A new record every day.'], ['Der Rekord ist noch von dir. Du erinnerst dich nicht.', 'The record is still yours. You do not remember.']],
  2029: [['Das Internet isst sich selbst. Es nimmt sich Nachschlag.', 'The internet eats itself. It asks for seconds.'], ['Es gibt Reste vom letzten Internet.', 'Leftovers from the last internet.']],
  2031: [['Es gibt kein Bild mehr. Es gefällt trotzdem allen.', 'There is no picture any more. Everybody likes it anyway.'], ['Wieder kein Bild. Man gewöhnt sich.', 'No picture again. One gets used to it.']],
}
let coming: number[] = []
/** A piece of the old film runs across the page. It never gets in the way of a finger. */
async function chapter(y: number) {
  const x = years[y]
  if (!x) return
  const e = html(`<div class="bt-year" role="status"><div><b>${y}</b><p>${t(x[again() ? 1 : 0])}</p></div></div>`)
  document.body.append(e)
  void sfx('film-ruck')
  await wait(2300)
  e.classList.add('bt-off')
  await wait(200)
  e.remove()
}

// ---------------------------------------------------------------- the director
const free = () => !game.paused && !game.busy && !game.last && !document.hidden && document.body.classList.contains('started') && !document.querySelector('.premiere, .look, .of-veil, #menu, .cr-on, .bt-asks') && !talking()
let playing = false
async function next() {
  if (playing || !free()) return
  const m = mem()
  if (coming.length) {
    // Nobody rings the bell while the year is changing.
    playing = true
    await chapter(coming.shift()!)
    playing = false
    return
  }
  const gap = run.seconds - m.last
  const beat = gap > 90 && beats.find((b) => !m.done.includes(b.id) && b.when())
  if (beat) {
    playing = game.busy = true
    // Marked first: whoever reloads in the middle is asked in writing and not twice.
    m.done.push(beat.id)
    slipNow?.remove()
    hold()
    try {
      await beat.play()
    } finally {
      m.last = m.note = run.seconds
      playing = false
      traces()
      save()
      hold()
      do await wait(1200)
      while (game.paused)
      game.busy = false
    }
    return
  }
  if (gap > 22 && run.seconds - m.note > (again() ? 60 : 42)) message(m)
}
/** Somebody writes. Whoever has not been heard for the longest time goes first. */
function message(m: Mem) {
  const list = again() ? later : first
  const seen = (x: Note) => (again() ? ever.seen.includes('n:' + x.id) : m.done.includes('n:' + x.id))
  const now: Note[] = []
  for (const who of Object.keys(folk) as Who[]) {
    const x = list.find((y) => y.who === who && !seen(y) && !y.id.startsWith('f-'))
    if (x && (x.when?.() ?? true)) now.push(x)
  }
  // What an answer has led to comes before small talk, but not at once.
  if (!again()) now.unshift(...first.filter((x) => x.id.startsWith('f-') && !seen(x) && x.when!() && since(x.id === 'f-bild' ? 'mama' : x.id.slice(2).replace(/\d$/, '')) > 70))
  else now.push(...first.filter((x) => x.id.startsWith('f-') && !m.done.includes('n:' + x.id) && x.when!() && since(x.id === 'f-bild' ? 'mama' : x.id.slice(2).replace(/\d$/, '')) > 70).slice(0, 1))
  const x = now[0]?.id.startsWith('f-') && !again() ? now[0] : now.sort((a, b) => (m.at['w:' + a.who] ?? 0) - (m.at['w:' + b.who] ?? 0))[0]
  m.note = run.seconds
  if (!x) return
  m.at['w:' + x.who] = run.seconds
  m.done.push('n:' + x.id)
  if (again() && !x.id.startsWith('f-')) ever.seen.push('n:' + x.id)
  write(x.who, x.pic ? { text: x.text, pic: x.pic } : x.text)
}

/** Called once by hub.ts when the page stands. */
export function story() {
  on('flag', (flag) => {
    mem().at[flag.split(':')[0]] = run.seconds
    void wait(300).then(traces)
  })
  on('year', (y) => {
    // Time only runs forwards, also after a reload and when somebody buys out of order.
    if (y <= (mem().year ?? 0)) return
    mem().year = y
    coming.push(y)
  })
  on('bought', (id) => id === 'finger3' && void wait(4000).then(traces))
  on('front', () => slipNow && !slipNow.classList.contains('bt-asks') && slipNow.remove())
  void wait(1500).then(traces)
  addEventListener('resize', corner)
  // A question that was still open when the page was closed is asked once more.
  for (const b of beats) if (texts[b.id] && mem().done.includes(b.id) && !decided(b.id) && !inbox().some((c) => c.ask?.beat === b.id)) void wait(20_000).then(() => decided(b.id) || !free() || inWriting(b.id))
  setInterval(() => {
    void next()
    if (free()) breaks()
  }, 1000 / Math.max(1, Math.min(4, speed)))
}
