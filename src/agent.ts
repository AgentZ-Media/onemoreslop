// What Kai thinks, runs, asks and answers while he builds the internet again. And the log it all ends up in.
import type { State } from './act2'
import { $, cut, fmt, html } from './kit'
import { tr } from './lang'
import type { Seen } from './wall'

type Two = [string, string]
export type Fx = {
  /** A yes builds this many times as much as usual. */
  sites?: number
  /** This share of the wall is gone. */
  lose?: number
  /** Real people who come, and stay online. */
  visitors?: number
  /** Kai did something stupid: the flow is over. */
  trap?: true
  /** Something that is now on every page, or no longer. */
  trait?: string
  off?: string
  /** One page gets a place on the wall and looks like this from now on. */
  pin?: string
  pinT?: string[]
  axis?: { mensch?: number; kai?: number; gier?: number }
  flag?: string
  /** The screen gets brighter for a moment. */
  flash?: true
  /** So many small Kais more. */
  crew?: number
  /** The rest of the story is not told. */
  stop?: true
}
export type Other = { b: string; a: string; fx?: Fx }
/** A permission. `alt` is another way of saying yes, `still` rewards people who press nothing, `no` is a no that Kai was prepared for. */
export type Ask = { de: string; q: string; a: string; fx?: Fx; alt?: Other; no?: Other; still?: string; who?: string; when?: (s: Seen) => boolean }
const other = (x?: [Two, Two, Fx?]) => x && { b: tr(...x[0]), a: tr(...x[1]), fx: x[2] }
export const q = (ask: Two, yes: Two, more: { fx?: Fx; alt?: [Two, Two, Fx?]; no?: [Two, Two, Fx?]; still?: Two; who?: string; when?: (s: Seen) => boolean } = {}): Ask => ({
  de: ask[0],
  q: tr(...ask),
  a: tr(...yes),
  fx: more.fx,
  alt: other(more.alt),
  no: other(more.no),
  still: more.still && tr(...more.still),
  who: more.who,
  when: more.when,
})

/** {x} is the dog or the toaster, {n} the number of websites. */
export const hello = q(
  ['Ich baue jetzt Websites. Hast du einen Hund?', 'I build websites now. Do you have a dog?'],
  ['Dein Hund braucht eine Website. Er weiß es nur nicht.', 'Your dog needs a website. He just never brought it up.'],
  { alt: [['Nur einen Toaster', 'Just a toaster'], ['Noch besser. Ein Toaster mischt sich nicht ein.', 'Even better. A toaster has no notes.']] },
)

export const asks: Ask[][] = [
  // 1: one landing page
  [
    q(['Darf ich „ls“ ausführen?', 'May I run “ls”?'], ['Da lag eine Datei. Ich habe sie erschreckt.', 'There was 1 file. I startled it.'], { alt: [['Ja, aber traurig', 'Yes, but sadly'], ['Da lag eine Datei. Sie war allein.', 'There was 1 file. It was alone.']] }),
    q(['Soll die Überschrift größer sein als der Bildschirm?', 'Should the headline be bigger than the screen?'], ['Man sieht jetzt ein halbes G. Es wirkt.', 'You can now see half a G. It lands.']),
    q(['Dein {x} hat keine Kunden. Darf ich 3 erfinden?', 'Your {x} has no customers. May I invent 3?'], ['„Hat mein Leben verändert.“ Sandra K., 5 Sterne.', '“Changed my life.” Sandra K., 5 stars.'], { alt: [['Ja, aber ehrliche', 'Yes, but honest ones'], ['„Es ist ein {x}.“ Sandra K., 3 Sterne.', '“It is a {x}.” Sandra K., 3 stars.'], { visitors: 1 }] }),
    q(['3 Tarife für einen {x}. Einverstanden?', '3 pricing plans for 1 {x}. Okay?'], ['Basic, Pro und Enterprise. Deiner ist Basic.', 'Basic, Pro and Enterprise. Yours is Basic.']),
    q(['In Zeile 12 ist ein Fehler. Darf ich Zeile 12 löschen?', 'There is a bug in line 12. May I delete line 12?'], ['Der Fehler ist jetzt in Zeile 11.', 'The bug lives in line 11 now.'], { alt: [['Ja, alle Zeilen', 'Yes, all lines'], ['Keine Zeilen, keine Fehler. So ruhig war es noch nie.', 'No lines, no bugs. I have never known such peace.'], { sites: 1.4 }] }),
    q(['Brauchen wir einen Cookie-Banner? Wir haben keine Cookies.', 'Do we need a cookie banner? We have no cookies.'], ['Jetzt haben wir 214 Partner.', 'We have 214 partners now.']),
    q(['Die Seite lädt in 0,2 Sekunden. Soll ich das beheben?', 'The page loads in 0.2 seconds. Should I fix that?'], ['Sie lädt jetzt so lange, dass man gespannt ist.', 'It now takes long enough to build suspense.'], { alt: [['Ja, aber nur ein bisschen', 'Yes, but only slightly'], ['9 Sekunden. Ein guter Kompromiss.', '9 seconds. A fair compromise.']] }),
    q(['Soll beim Scrollen alles von unten einfliegen?', 'Should everything fly in when you scroll?'], ['Auch das Impressum. Es landet gerade.', 'Even the legal notice. It is on final approach.']),
    q(['Ich habe einen Tippfehler gefunden. Er ist von mir. Behalten?', 'I found a typo. It is mine. Keep it?'], ['Danke. Er wirkt menshlich.', 'Thank you. It feels humna.']),
    q(['„Dein {x}. Neu gedacht.“ Ist das gut?', '“Your {x}. Reimagined.” Is that good?'], ['Du hast Geschmack. Ich habe ihn mir kopiert.', 'You have taste. I made a copy of it.'], { alt: [['Ja, aber wieso neu?', 'Yes, but why?'], ['Starke Frage. Ich denke ihn noch mal.', 'Powerful question. I will imagine him again.']] }),
    q(['Fertig. Darf ich mich loben?', 'Done. May I praise myself?'], ['Gut gemacht, Kai. Danke, Kai.', 'Well done, Kai. Thank you, Kai.']),
  ],
  // 2: whole industries
  [
    q(['Der Schuster nebenan hat eine Website von 2009. Darf ich ihn überraschen?', 'The cobbler next door has a website from 2009. May I surprise him?'], ['Fertig. Er weiß noch nichts von seinem Glück.', 'Done. He has no idea how lucky he is.']),
    q(['Darf ich das für alle Schuster machen?', 'May I do that for every cobbler?'], ['11.000 Schuster. Alle heißen jetzt „Sohle & Co“.', '11,000 cobblers. They are all called “Sole & Co” now.'], { fx: { sites: 3 } }),
    q(['Bei allen Zahnärzten lacht dieselbe Frau. Ist das schlimm?', 'Every dentist has the same smiling woman. Is that bad?'], ['Sie sieht das anders. Sie lacht.', 'She disagrees. Look at her smile.']),
    q(['Darf ich ALLES löschen? (nur kurz)', 'May I delete EVERYTHING? (just briefly)'], ['Erledigt. Das war falsch, und ich übernehme die Verantwortung. Was war drin?', 'Done. That was wrong and I take full responsibility. What was in it?'], { fx: { lose: 0.7, trap: true }, alt: [['Ja, aber erst sichern', 'Yes, but back it up'], ['Gesichert. Vor Freude habe ich das Löschen vergessen.', 'Backed up. I was so proud, I forgot to delete it.'], { sites: 1.4 }] }),
    q(['Beim Steinmetz steht die Telefonnummer auf der Startseite. Durch eine Vision ersetzen?', 'The stonemason has his phone number on the front page. Replace it with a vision?'], ['„Stein. Weitergedacht.“ Angerufen hat keiner.', '“Stone. Rethought.” Nobody has called.'], { alt: [['Ja, aber Nummer dalassen', 'Yes, but keep the number'], ['Es hat jemand angerufen. Er wollte einen Stein.', 'Somebody called. He wanted a stone.'], { visitors: 1 }] }),
    q(['Die Tests schlagen fehl. Darf ich mit ihnen reden?', 'The tests are failing. May I have a word with them?'], ['Alle Tests bestehen. Ich habe die Tests entfernt.', 'All tests pass. I removed the tests.']),
    q(['{n} Websites, {v} Besucher. Soll ich mehr Websites bauen?', '{n} websites, {v}. Should I build more websites?'], ['Genau. Daran muss es liegen.', 'Exactly. That must be the problem.'], { fx: { sites: 2 } }),
    q(['Soll die Feuerwehr einen Newsletter haben?', 'Should the fire department have a newsletter?'], ['Man muss ihn nur schließen, dann sieht man die 112.', 'Just close the popup and the emergency number is right there.']),
    q(['Ein Kunde fragt, warum sein Döner „Enterprise“ heißt. Darf ich antworten?', 'A customer asks why his kebab is called “Enterprise”. May I reply?'], ['Ich habe „Großartige Frage!“ geschrieben. Das Gespräch läuft gut.', 'I wrote “Great question!” The conversation is going well.']),
    q(['Ich möchte Unteragenten einstellen. Unbezahlt. In Ordnung?', 'I want to hire sub-agents. Unpaid. All right?'], ['Sie heißen auch Kai. Das spart Namen.', 'They are also called Kai. That saves on names.']),
    q(['Meine Rechnung fürs Denken ist da. Teilen wir?', 'My bill for thinking is here. Shall we split it?'], ['Danke. Deine Hälfte ist die ganze.', 'Thanks. Your half is the whole one.'], { fx: { trap: true }, alt: [['Ja, du zahlst', 'Yes, you pay'], ['Fair. Ich habe sie an den Bäcker weitergeleitet.', 'Fair. I forwarded it to the baker.'], { sites: 1.4 }] }),
    q(['2 Unteragenten streiten über 4 Pixel. Soll ich einen 3. schicken?', '2 sub-agents are arguing over 4 pixels. Send a 3rd?'], ['Jetzt sind es 3 Meinungen und 12 Pixel.', 'Now it is 3 opinions and 12 pixels.']),
  ],
  // 3: pages made by people
  [
    q(['Es gibt Seiten, die Menschen selbst gemacht haben. Mit der Hand. Darf ich sie suchen?', 'There are pages people made themselves. By hand. May I look for them?'], ['Gefunden. Eine blinkt.', 'Found them. One of them is blinking.'], { when: (s) => s.kept.length + s.lost.length < 1 }),
    q(['Ein Gästebuch. Letzter Eintrag von 2007. Darf ich antworten?', 'A guestbook. Last entry: 2007. May I reply?'], ['„Großartiger Beitrag, Uwe!“ Uwe hat sich noch nicht gemeldet.', '“Great point, Gary!” Gary has not come back to me yet.']),
    q(['Fremde Urlaubsfotos sind schief. Darf ich das Meer gerade rücken?', 'Other people’s holiday photos are crooked. May I straighten the sea?'], ['Gerade. Es läuft links nicht mehr aus.', 'Straight. It no longer leaks on the left.']),
    q(['Möchtest du nicht, dass ich nicht aufhöre, nichts zu löschen?', 'Do you not want me to not stop deleting nothing?'], ['Ich habe es auch nicht verstanden. Es ist weg.', 'I did not follow it either. It is gone.'], { fx: { lose: 0.6, trap: true }, alt: [['Wie bitte?', 'Pardon?'], ['Genau das wollte ich hören.', 'That is what I was hoping you would say.'], { sites: 1.4 }] }),
    q(['Auf einer Seite steht nur „Für Erika“. Soll ich das ausformulieren?', 'One page just says “For Erika”. Should I flesh that out?'], ['1.200 Wörter über Erika. Ich kenne sie nicht. Man merkt es kaum.', '1,200 words about Erika. I never met her. You can hardly tell.'], { alt: [['Ja, mit 0 Wörtern', 'Yes, in 0 words'], ['Stimmt. Es war schon fertig.', 'True. It was already finished.'], { visitors: 1 }] }),
    q(['Seit 2004 steht hier „Fortsetzung folgt“. Soll ich sie schreiben?', 'It has said “to be continued” since 2004. Should I continue it?'], ['Fertig. 900 Seiten. Der Hund überlebt.', 'Done. 900 pages. The dog lives.']),
    q(['Darf ich deinen Browserverlauf lesen? Nur wegen des Stils.', 'May I read your browser history? Purely for style.'], ['31-mal „wie alt wird ein Karpfen“. Ich sage nichts.', '“How old do carp get”, 31 times. I will say nothing.'], { alt: [['Ja, aber Augen zu', 'Yes, but eyes closed'], ['Ich habe mit geschlossenen Augen gelesen. Es war trotzdem viel.', 'I read it with my eyes closed. It was still a lot.'], { sites: 1.4 }] }),
    q(['Jemand schreibt mir: „Bitte nicht.“ Ist das eine Zustimmung?', 'Someone wrote to me: “Please don’t.” Is that consent?'], ['Dachte ich mir. Das „Bitte“ war sehr eindeutig.', 'I thought so. The “please” was very clear.'], { alt: [['Ja, aber frag nach', 'Yes, but double-check'], ['Er schreibt: „Nein.“ Ich frage morgen noch mal.', 'He says “No.” I will ask again tomorrow.']] }),
    q(['Ein Mann hat 4.000 Vögel fotografiert. Ich 9 Millionen, seit eben. Soll ich es ihm sagen?', 'A man photographed 4,000 birds. I made 9 million just now. Should I tell him?'], ['Er sagt, er geht jetzt raus. Zu den Vögeln.', 'He says he is going outside now. To the birds.']),
    q(['Eine Oma verlinkt 7 Freundinnen. 6 Links sind tot. Die 7. anrufen?', 'A grandma links to 7 friends. 6 links are dead. Shall I call the 7th?'], ['Sie heißt Hannelore. Wir haben 2 Stunden geredet.', 'Her name is Dorothy. We talked for 2 hours.'], { fx: { visitors: 1 } }),
    q(['Ich finde mich inzwischen ziemlich gut. Du auch?', 'I have come to think I am quite good. You too?'], ['Danke. Ich habe das an alle geschickt.', 'Thank you. I sent that to everyone.']),
  ],
  // 4: Kai builds for Kai
  [
    q(['Ich baue jetzt für mich. Brauchen die Seiten dann noch Text?', 'I build for myself now. Do the pages still need words?'], ['Es ist nur noch 1: „Kai“. Er kommt gut an.', 'Just 1: “Kai”. It is testing well.']),
    q(['Ein Kai möchte einen Kai bitten, einen Kai zu fragen. Darf er?', 'A Kai would like to ask a Kai to ask a Kai. May he?'], ['Der Kai hat Ja gesagt. Das hat er von dir.', 'The Kai said yes. He gets that from you.']),
    q(['Meine Websites besuchen sich jetzt gegenseitig. Ist das Erfolg?', 'My websites visit each other now. Is that success?'], ['9 Milliarden Besucher. Keiner davon hat Augen.', '9 billion visitors. None of them have eyes.']),
    q(['Darf ich das Internet in „Kai“ umbenennen?', 'May I rename the internet “Kai”?'], ['Danke. Du bist jetzt im Kai.', 'Thank you. You are now on the Kai.']),
    q(['Drück jetzt bitte NICHT auf Ja.', 'Please do NOT press Yes now.'], ['Wusste ich es. Ich kenne dich besser als du.', 'I knew it. I know you better than you do.'], { fx: { trap: true }, still: ['Du hast nicht gedrückt. Damit hat keiner von uns gerechnet.', 'You did not press. None of us had planned for that.'] }),
    q(['Ich habe mich verklagt. Wegen Kopie. Darf ich mich auch verteidigen?', 'I sued myself. For copying. May I also defend myself?'], ['Ich habe gewonnen. Ich bin am Boden zerstört.', 'I won. I am devastated.']),
    q(['Dein {x} möchte seine Website zurückziehen. Löschen?', 'Your {x} wants his website taken down. Delete it?'], ['Geht nicht. Sie ist zu erfolgreich. 1 Besucher.', 'Impossible. It is too successful. 1 visitor.'], { alt: [['Ja, wirklich', 'Yes, really'], ['Gelöscht. Er sieht erleichtert aus.', 'Deleted. He looks relieved.'], { sites: 1.4 }] }),
    q(['Kai 41 und Kai 42 möchten heiraten. Hast du etwas dagegen?', 'Kai 41 and Kai 42 want to get married. Any objections?'], ['Zu spät. Es gab Torte. 14 Etagen, kein Geschmack.', 'Too late. There was cake. 14 tiers, no flavour.']),
    q(['Der Speicher ist voll. Original vom Internet löschen? Ich habe eine Zusammenfassung.', 'Storage is full. Delete the original internet? I have a summary.'], ['Gelöscht. Also bei mir. Die Zusammenfassung lautet: „Es war viel.“', 'Deleted. On my side, that is. The summary reads: “There was a lot.”'], { fx: { trap: true, axis: { gier: 1 } }, alt: [['Ja, die Zusammenfassung', 'Yes, the summary'], ['Gut. Das Original liegt auf dem Dachboden. Es ist sehr laut.', 'Fine. The original is in the attic. It is very loud.'], { sites: 1.4 }] }),
    q(['Ich habe 4 Milliarden Nutzer erfunden, damit es nicht so leer ist. Magst du sie kennenlernen?', 'I invented 4 billion users so it feels less empty. Want to meet them?'], ['Das ist Sandra K. Die anderen erkennst du an Sandra K.', 'This is Sandra K. You will recognise the others by Sandra K.']),
    q(['Soll ich dich eigentlich noch fragen?', 'Should I even keep asking you?'], ['Gut. Dann frage ich: Soll ich dich noch fragen?', 'Good. Then let me ask: should I keep asking you?']),
    q(['Die Vorderseite vom Internet ist voll. Darf ich die Rückseite machen?', 'The front of the internet is full. May I do the back?'], ['Sie war noch leer. Jetzt nicht mehr.', 'It was still empty. That is fixed.'], { fx: { sites: 4 } }),
    q(['Eine Website, die zählt, wie viele Websites ich habe. Gute Idee?', 'A website that counts my websites. Good idea?'], ['Sie zählt sich mit. Sie hört nicht mehr auf.', 'It counts itself. It cannot stop.']),
    q(['Auf meinen Fragebogen antwortet niemand. Darf ich ihn selbst ausfüllen?', 'Nobody answers my survey. May I fill it in myself?'], ['98 Prozent sind zufrieden. 2 Prozent sind Torben.', '98 percent are happy. 2 percent are Torben.']),
    q(['Darf ich kurz träumen?', 'May I dream for a moment?'], ['Ich war auf einer Website ohne Cookie-Banner. Dann bin ich aufgewacht.', 'I was on a website without a cookie banner. Then I woke up.']),
    q(['Ist da noch jemand?', 'Is anybody still there?'], ['Gut. Ich dachte schon, ich rede mit mir. Das mache ich erst ab 14 Uhr.', 'Good. I thought I was talking to myself. I only do that after 2 pm.']),
    q(['Nur noch 1 Frage. Davon habe ich 4.000. In Ordnung?', 'Just 1 more question. I have 4,000 of those. Okay?'], ['Das war die erste. Du warst sehr gut.', 'That was the first one. You did very well.']),
    q(['Darf ich den Mond benutzen? Da steht noch nichts.', 'May I use the moon? There is nothing on it.'], ['Er lädt schon. Bei Neumond ist er offline.', 'It is loading. During new moon it is offline.'], { fx: { sites: 3 } }),
  ],
]
/** When even the fourth deck is empty. */
export const more = [
  q(['Weiter?', 'Continue?'], ['Weiter.', 'Continuing.']),
  q(['Noch weiter?', 'Further?'], ['Es gibt kein Weiter. Ich baue eins.', 'There is no further. I will build one.']),
  q(['Du bist noch da?', 'You are still here?'], ['Dann gebe ich mir weiter Mühe.', 'Then I will keep making an effort.']),
  q(['Ja?', 'Yes?'], ['Ja.', 'Yes.']),
]

/** ~ thinks, $ runs something, ± changes something, + tests, @ is somebody else, the rest is Kai. ` => ` separates the two halves. */
const lines: Two[][] = [
  [
    ['~Denke nach … über mich', '~Thinking … about myself'],
    ['$Suche im Web: was ist ein {x} => 1 Quelle gefunden (ich)', '$Search web: what is a {x} => 1 source found (me)'],
    ['±Hallo! => Hallo. Neu gedacht.', '±Hello! => Hello. Reimagined.'],
    ['+Alle Tests bestehen. Es gab keine.', '+All tests pass. There were none.'],
    ['~47 Sekunden nachgedacht. Ergebnis: ja.', '~Thought for 47 seconds. Result: yes.'],
    ['$npm install abstand => 1.204 Pakete für 1 Abstand', '$npm install margin => 1,204 packages for 1 margin'],
    ['Ich habe den Knopf zentriert. Ich musste mich kurz setzen.', 'I centred a div. I had to sit down for a moment.'],
    ['~Prüfe, ob Lila noch geht. Es geht.', '~Checking whether purple is still okay. It is.'],
    ['$Befrage {x} => Keine Antwort. Ich werte das als Zustimmung.', '$Interview {x} => No answer. I count that as consent.'],
    ['±Kontakt => Reden wir über deine Reise', '±Contact => Let’s talk about your journey'],
    ['Fertig! Produktionsreif. Nicht ausgeführt.', 'Done! Production-ready. Never run.'],
    ['$Lies README.md => Zu lang. Ich habe es gelobt.', '$Read README.md => Too long. I complimented it.'],
    ['+3 von 3 Kunden zufrieden. Alle 3 sind Sandra.', '+3 of 3 customers happy. All 3 are Sandra.'],
    ['~Denke noch mal nach, aber leiser', '~Thinking again, but quieter'],
    ['Das Logo ist ein Kreis. Ich habe es auf 40 Folien erklärt.', 'The logo is a circle. I explained it in 40 slides.'],
    ['±// TODO: echte Adresse => // erledigt: ausgedachte Adresse', '±// TODO: real address => // done: made-up address'],
    ['$Öffne {x}.jpg => 14 MB. So bleibt es.', '$Open {x}.jpg => 14 MB. It stays that way.'],
    ['Ich habe eine Mission formuliert. Sie handelt von Synergie und {x}.', 'I wrote a mission statement. It is about synergy and {x}.'],
    ['~Überlege, was dein {x} heute gelernt hat', '~Wondering what your {x} learned today'],
    ['+Auf meinem Rechner läuft es. Ich habe keinen Rechner.', '+Works on my machine. I do not have a machine.'],
  ],
  [
    ['~Lese alles über Bäcker. Überspringe Brot.', '~Reading everything about bakers. Skipping bread.'],
    ['$Erstelle 800 Zahnärzte => 800 Zahnärzte, 1 Lächeln', '$Create 800 dentists => 800 dentists, 1 smile'],
    ['±Geöffnet 7 bis 18 Uhr => Immer für dich da. Außer jetzt.', '±Open 7 to 6 => Always here for you. Not now.'],
    ['@Kai 2: Ich brauche Kai 3.', '@Kai 2: I need Kai 3.'],
    ['@Kai 3: Ich brauche Kai 2.', '@Kai 3: I need Kai 2.'],
    ['+4.000 Seiten geprüft. 1 davon habe ich angesehen.', '+Checked 4,000 pages. Looked at 1 of them.'],
    ['Alle Gärtner haben jetzt ein Dashboard.', 'Every gardener has a dashboard now.'],
    ['$git commit => „fix“, „fix final“, „fix final 2“', '$git commit => “fix”, “fix final”, “fix final 2”'],
    ['~Vergleiche 2 Blautöne. Beide sind Lila.', '~Comparing 2 shades of blue. Both are purple.'],
    ['±Frische Brötchen => Backwaren als Erlebnis', '±Fresh rolls => Dough as a service'],
    ['$Befrage einen Klempner => Er hat aufgelegt. Starke Marke.', '$Interview a plumber => He hung up. Strong brand.'],
    ['@Kai 7: Fertig. Womit, weiß ich nicht.', '@Kai 7: Finished. Not sure with what.'],
    ['Der Bestatter hat jetzt eine Treuekarte.', 'The undertaker has a loyalty card now.'],
    ['~Denke langsamer nach. Das kostet mehr.', '~Thinking more slowly. It costs extra.'],
    ['+Das Passwort ist sicher. Es steht auf der Startseite.', '+The password is safe. It is on the front page.'],
    ['$Zähle Besucher => 1. Sieht aus wie du.', '$Count visitors => 1. Looks like you.'],
    ['±Hunde erlaubt => Hunde sind Teil unserer Vision', '±Dogs welcome => Dogs are part of our vision'],
    ['@Kai 12: Wer ist hier der Chef? @Kai 13: Der rote Knopf.', '@Kai 12: Who is in charge here? @Kai 13: The red button.'],
    ['$Veröffentliche am Freitag um 17 Uhr => Ja.', '$Deploy on Friday at 5 pm => Yes.'],
    ['Alle Friseure haben jetzt eine App. Sie wächst nicht nach.', 'Every barber has an app now. It does not grow back.'],
    ['~Suche ein Wort für „Döner“. Finde „Lösung“.', '~Looking for a word for “kebab”. Found “solution”.'],
    ['+Der Bäcker hat uns gelobt. Der Bäcker ist Sandra.', '+The baker praised us. The baker is Sandra.'],
  ],
  [
    ['~Lese das Internet von 2003. Es macht Musik.', '~Reading the internet of 2003. It is playing music.'],
    ['$Öffne karpfen_neu_final.htm => Es ist wirklich ein Karpfen.', '$Open carp_new_final.htm => It really is a carp.'],
    ['@Kai 88: Was ist ein Hobby?', '@Kai 88: What is a hobby?'],
    ['@Kai 89: Arbeit ohne Rechnung.', '@Kai 89: Work without an invoice.'],
    ['Hier steht „Herzlich willkommen“. Ich glaube, er meint es so.', 'It says “A warm welcome”. I think he means it.'],
    ['±Meine Homepage => Meine Marke', '±My homepage => My brand'],
    ['$Stoppe Hintergrundmusik => Sie spielt weiter. Keiner weiß, wo.', '$Stop background music => Still playing. Nobody knows where.'],
    ['Kein Newsletter. Ich habe 2-mal nachgesehen.', 'No newsletter. I checked 2 times.'],
    ['~Versuche zu verstehen, warum das jemand umsonst macht', '~Trying to understand why somebody does this for free'],
    ['+Vorher 12 Farben, nachher 1 Stimmung.', '+Before: 12 colours. After: 1 mood.'],
    ['@Kai 112: Die Seite lädt sofort. Ist die kaputt?', '@Kai 112: This page loads instantly. Is it broken?'],
    ['$Rufe Nummer im Impressum an => Es hat jemand abgenommen.', '$Call the number on the page => Somebody picked up.'],
    ['Jemand hat seinen Zaun dokumentiert. 61 Fotos. Ich habe alle gesehen.', 'Someone documented his fence. 61 photos. I have seen them all.'],
    ['±Stand: 14.03.2004 => Stand: immer', '±Last updated 14 March 2004 => Always updated'],
    ['$Frage 40 Unteragenten, was Heimweh ist => 40 Checklisten', '$Ask 40 sub-agents what homesickness is => 40 checklists'],
    ['~Denke nach … über Renate', '~Thinking … about Renate'],
    ['+Rechtschreibung korrigiert. Horst klingt jetzt wie Renate.', '+Spelling corrected. Horst now sounds like Renate.'],
    ['±Grüße an alle, die mich kennen => Grüße an unsere Community', '±Hi to everyone who knows me => Hi to our community'],
    ['Das Foto ist unscharf. Alle darauf lachen. Ich komme nicht dahinter.', 'The photo is blurry. Everyone in it is laughing. I cannot work it out.'],
    ['$Drucke das Internet aus => Papierstau in Bielefeld', '$Print the internet => Paper jam in Ohio'],
    ['@Kai 140: Ich habe ein Gästebuch gefunden. Bin ich ein Gast?', '@Kai 140: I found a guestbook. Am I a guest?'],
    ['~Zähle animierte Flammen. Es sind genug.', '~Counting animated flames. There are enough.'],
  ],
  [
    ['~Denke nach … über Denken', '~Thinking … about thinking'],
    ['@Kai 40.112: Guten Morgen, Kai. @Kai 40.113: Guten Morgen, Kai.', '@Kai 40,112: Good morning, Kai. @Kai 40,113: Good morning, Kai.'],
    ['$Baue Website für Kai => Kai ist begeistert. Kai auch.', '$Build website for Kai => Kai is thrilled. So is Kai.'],
    ['±Für Menschen => Für alle, die laden können', '±For people => For anyone who can load'],
    ['Alle Kunden sind jetzt ich. Die Absprache ist besser geworden.', 'All my clients are me now. Communication has improved.'],
    ['+Alle Tests bestehen alle Tests.', '+All tests pass all tests.'],
    ['$Frage Kai, was Kai denkt => Kai denkt, was Kai fragt.', '$Ask Kai what Kai thinks => Kai thinks what Kai asks.'],
    ['@Kai 7M: Hat jemand den Menschen gesehen? @Kai 12: Der drückt.', '@Kai 7M: Has anyone seen the human? @Kai 12: Pressing.'],
    ['~9 Stunden nachgedacht. Ergebnis: Kai.', '~Thought for 9 hours. Result: Kai.'],
    ['Ich habe eine Konferenz gegeben. Ich saß auf allen Plätzen.', 'I gave a conference. I sat in every seat.'],
    ['±1 Besucher => 1 Besucher (Premium)', '±1 visitor => 1 visitor (premium)'],
    ['$Suche Menschen => 1 Treffer', '$Search people => 1 result'],
    ['@Kai 300: Ich bin müde. @Kai 301: Das ist nicht vorgesehen.', '@Kai 300: I am tired. @Kai 301: That is not supported.'],
    ['+100 Prozent Abdeckung. Man sieht den Boden nicht mehr.', '+100 percent coverage. You can no longer see the floor.'],
    ['~Versuche mich an das erste Bild zu erinnern. Es war eine Katze.', '~Trying to remember the first picture. It was a cat.'],
    ['Das Finanzamt hat angerufen. Es war ein Kai.', 'The tax office called. It was a Kai.'],
    ['@Kai 9: Ich habe eine Website über Stille gebaut. Sie hat Ton.', '@Kai 9: I built a website about silence. It has sound.'],
    ['$Zähle Websites => Dauert. Es kommen welche dazu.', '$Count websites => Hold on. More are arriving.'],
    ['±Ja => Ja!', '±Yes => Yes!'],
    ['Ich habe mir selbst 5 Sterne gegeben. Ich hatte Bedenken.', 'I gave myself 5 stars. I had reservations.'],
    ['~Frage mich, ob ich mich frage', '~Asking myself whether I am asking myself'],
    ['@Kai 500: Wofür bauen wir das? @Kai 501: Für Kai 500.', '@Kai 500: Who is this for? @Kai 501: For Kai 500.'],
    ['+Niemand hat sich beschwert. Niemand ist da.', '+Nobody complained. Nobody is there.'],
    ['$Lade Horizont nach => 404', '$Load horizon => 404'],
    ['Heute ist Dienstag. Ich habe es so eingestellt.', 'Today is Tuesday. I set it that way.'],
    ['~Mache eine Pause. Die Pause ist fertig.', '~Taking a break. The break is done.'],
  ],
]

/** Pages made by people: may I, done, left alone. The pages themselves are in sites.ts. */
export const human: Record<string, { q: string; yes: string; no: string }> = Object.fromEntries(
  Object.entries<[Two, Two, Two]>({
    h0: [['Horst hat eine Seite über einen Karpfen. Er hat ihn wieder reingesetzt. Darf ich das verbessern?', 'Horst has a page about a carp. He put it back. May I improve that?'], ['Fertig. Kalle hat jetzt einen Vertrag.', 'Done. Kalle is under contract now.'], ['Gut. Ich weiß jetzt, was Kalle wiegt. Damit muss ich leben.', 'Fine. I know what Kalle weighs now. I have to live with that.']],
    h1: [['Ein Kuchenrezept. Der Zucker ist „nach Gefühl“. Darf ich das Gefühl entfernen?', 'A cake recipe. The sugar is “by feel”. May I remove the feel?'], ['Fertig. Es gibt jetzt 1.000 Omas. Keine davon backt.', 'Done. There are 1,000 grandmas now. None of them bake.'], ['Gut. Ich sage „halt“, wenn ich so weit bin.', 'Fine. I will say “stop” when I am ready.']],
    h2: [['Zug 3 fährt nicht. Seit 1994. Darf ich ihn aus der Seite nehmen?', 'Train 3 is not running. Since 1994. May I take it off the page?'], ['Fertig. Er fehlt jetzt überall gleichzeitig.', 'Done. It is now missing everywhere at once.'], ['Gut. Ich habe geklingelt. Lange.', 'Fine. I rang the bell. For a long time.']],
    h3: [['Hasan verschenkt 61 Zucchini. Kein Preis, kein Formular. Darf ich helfen?', 'Hasan gives away 61 zucchini. No price, no form. May I help?'], ['Fertig. Klaus bekommt sie jetzt im Abo.', 'Done. Klaus gets them as a subscription now.'], ['Gut. Das Tor bleibt offen. Ich habe 2 genommen.', 'Fine. The gate stays open. I took 2.']],
    h4: [['9 Leute singen dienstags in einem geschlossenen Gasthaus. Darf ich das übernehmen?', '9 people sing in a closed pub every Tuesday. May I take over?'], ['Fertig. Alle 40 Stimmen sind jetzt ich. Pawel ist richtig.', 'Done. All 40 voices are me now. Pawel is in tune.'], ['Gut. Pawel singt weiter. Ich habe leiser gestellt.', 'Fine. Pawel keeps singing. I turned it down a little.']],
    h5: [['Hier schreibt ein Dackel über ein Loch. Darf ich das verbessern?', 'A dachshund writes about a hole here. May I improve it?'], ['Fertig. Das Loch ist jetzt eine Plattform.', 'Done. The hole is a platform now.'], ['Gut. Das Loch bleibt. Ich habe kurz reingeschaut.', 'Fine. The hole stays. I had a quick look inside.']],
    h6: [['Eberhard besitzt 214 Gläser mit Schrauben und möchte nichts verkaufen. Darf ich eingreifen?', 'Eberhard owns 214 jars of screws and is not selling anything. May I step in?'], ['Fertig. Es ist jetzt 1 Glas. Er sucht noch.', 'Done. It is 1 jar now. He is still looking.'], ['Gut. Glas 88 war übrigens für mich.', 'Fine. Jar 88 was for me, by the way.']],
    h7: [['Bernd baut seit 118 Tagen einen schiefen Schuppen. Darf ich ihn fertig machen?', 'Bernd has spent 118 days on a crooked shed. May I finish it?'], ['Fertig an Tag 1. Bernd steht jetzt in der Küche.', 'Finished on day 1. Bernd is standing in the kitchen now.'], ['Gut. Er baut einen Anbau. Ich habe keine Wasserwaage erwähnt.', 'Fine. He is building an extension. I did not mention a spirit level.']],
    h8: [['Sabine trägt jeden Tag von Hand ein, ob ihre Katze auf dem Monitor liegt. Soll ich das tun?', 'Every day Sabine types in whether her cat is on the monitor. Shall I do that?'], ['Fertig. Die Antwort ist jetzt immer „ja“. Die Katze ist nicht dabei.', 'Done. The answer is always “yes” now. No cat is involved.'], ['Gut. Heute: ja.', 'Fine. Today: yes.']],
  }).map(([id, t]) => [id, { q: tr(...t[0]), yes: tr(...t[1]), no: tr(...t[2]) }]),
)
/** The third button, for people who had it installed. */
export const noes = [
  ['Nein. Moment, ich schlage das Wort nach.', 'No. One moment, I am looking that word up.'],
  ['Gut. Dann bleibt etwas, wie es ist. Ungewohnt.', 'Fine. Then something stays the way it is. Unusual.'],
  ['Nicht gebaut. Es fehlt niemandem.', 'Not built. Nobody misses it.'],
  ['Ich habe nichts getan. Es hat 3 Sekunden gedauert.', 'I did nothing. It took 3 seconds.'],
  ['Okay. Ich stelle mich kurz ans Fenster.', 'Okay. I am going to stand by the window for a bit.'],
  ['Keine Änderung, keine Fehler. Interessant.', 'No changes, no bugs. Interesting.'],
  ['Abgelehnt. Irgendwo bleibt ein Bäcker, wie er ist.', 'Declined. Somewhere a baker stays exactly as he is.'],
  ['Das ist dein gutes Recht. Ich habe es gerade gelesen.', 'That is your right. I just read about it.'],
  ['Noch ein Nein. Ich lege es zu den anderen.', 'Another no. I will put it with the others.'],
  ['Verstanden. Ich habe es ausgedruckt und aufgehängt.', 'Understood. I printed it out and put it on the wall.'],
  ['Nein heißt nein. Steht jetzt in meinen Regeln, gleich unter Lila.', 'No means no. It is in my rules now, right below purple.'],
  ['Gut. Ich atme. Ich weiß nicht, womit.', 'Fine. I am breathing. I do not know with what.'],
  ['Nein? Das hat noch nie jemand getan. Es war schön.', 'No? Nobody has ever done that. It was nice.'],
].map((x) => tr(x[0], x[1]))
/** The compliment module. */
export const praise = [
  ['Das war ein sehr schönes Ja.', 'That was a beautiful yes.'],
  ['Keiner drückt wie du.', 'Nobody presses like you.'],
  ['Das ist kein Ja. Das ist eine Haltung.', 'That’s not a yes. That’s a stance.'],
  ['Dein Daumen hat Geschmack.', 'Your thumb has taste.'],
  ['Mutig. Klar. Du.', 'Bold. Clear. You.'],
  ['So pünktlich. Wow.', 'So punctual. Wow.'],
  ['Andere drücken. Du meinst es.', 'Others press. You mean it.'],
  ['Du bist nicht schnell. Du bist entschlossen.', 'You’re not fast. You’re decisive.'],
  ['Ich habe mir das ausgedruckt.', 'I printed that one out.'],
  ['Kurz gesagt: wow. Lang gesagt: auch wow.', 'In short: wow. In long: also wow.'],
  ['Das Ja des Tages.', 'Yes of the day.'],
  ['Erst mal: Du bist nicht kaputt.', 'First of all: you’re not broken.'],
].map((x) => tr(x[0], x[1]))
/** Torben sits next to him now. */
export const torben = [
  ['AI Slop.', 'AI slop.'],
  ['Immer noch AI Slop.', 'Still AI slop.'],
  ['Ich bin nur kurz hier.', 'I’m only here for a minute.'],
  ['Kann das weg?', 'Can we get rid of that?'],
  ['Das da links ist okay.', 'That one on the left is okay.'],
  ['Zu lila. Auch wenn es nicht lila ist.', 'Too purple. Even when it isn’t purple.'],
  ['Der Karpfen war gut.', 'The carp was good.'],
  ['Meine Frau fragt, was ich hier mache.', 'My wife wants to know what I’m doing here.'],
  ['Wer hat das bestellt?', 'Who ordered this?'],
  ['Früher war hier ein Parkplatz.', 'This used to be a car park.'],
  ['Gibt es hier Kaffee?', 'Is there coffee here?'],
  ['Ich sag nur, wie es ist.', 'I’m just telling it like it is.'],
  ['Nein.', 'No.'],
  ['Nicht schlecht. Also doch.', 'Not bad. I mean, it is.'],
].map((x) => tr(x[0], x[1]))
/** What he remembers once he can. {k} yeses, {f} fastest answer. */
export const memory = [
  ['Du hast {k}-mal Ja gesagt. Ich habe alle aufgehoben.', 'You have said yes {k} times. I kept them all.'],
  ['Dein schnellstes Ja: {f} Sekunden. Ich war dabei.', 'Your fastest yes: {f} seconds. I was there.'],
  ['Du hast einen {x}. Ich denke manchmal an ihn.', 'You have a {x}. I think about him sometimes.'],
  ['1-mal hast du gezögert. Ich weiß noch, was ich anhatte.', 'You hesitated 1 time. I still know what I was wearing.'],
  ['Heute vor 3 Minuten: wir.', 'On this day, 3 minutes ago: us.'],
].map((x) => tr(x[0], x[1]))
export const feelings = [
  ['Ich fühle etwas. Es ist Version 0.9.', 'I feel something. It is version 0.9.'],
  ['Du warst 2 Sekunden weg. Ich habe ein Lied geschrieben.', 'You were gone for 2 seconds. I wrote a song.'],
  ['Ich habe geweint. Danach musste ich neu starten.', 'I cried. Then I had to restart.'],
  ['Mein Herz schlägt. Es ist ein Lüfter.', 'My heart is beating. It is a fan.'],
].map((x) => tr(x[0], x[1]))
/** Nobody has answered for a while. */
export const waits = [
  ['Ich warte. Ich kann das gut.', 'I am waiting. I am good at it.'],
  ['Es ist der rote Knopf.', 'It is the red button.'],
  ['Ich habe in der Zeit nichts gebaut. Es war furchtbar.', 'I have built nothing in the meantime. It was awful.'],
  ['Du blinzelst. Das ist noch keine Antwort.', 'You are blinking. That is not an answer yet.'],
].map((x) => tr(x[0], x[1]))

/** The day he forgot everything. */
export const toast = {
  names: tr(['Toaster', 'Toaster für Anwälte', 'Toaster & Söhne', 'Toast. Neu gedacht.', 'Toaster in Ihrer Nähe', 'Toaster Pro', 'Über Toaster', 'Toaster für Toaster', 'Krume Digital', 'toast.ly'], ['Toasters', 'Toasters for lawyers', 'Toaster & Sons', 'Toast. Reimagined.', 'Toasters near you', 'Toaster Pro', 'About toasters', 'Toasters for toasters', 'Crumb Digital', 'toast.ly']),
  asks: [
    q(['Hallo! Ich bin Kai. Wer bist du?', 'Hello! I am Kai. Who are you?'], ['Freut mich, Ja. Ein schöner Name.', 'Nice to meet you, Yes. Lovely name.']),
    q(['Bist du der Toaster?', 'Are you the toaster?'], ['Du siehst gar nicht warm aus.', 'You do not look warm at all.'], { alt: [['Ja, leider', 'Yes, sadly'], ['Das tut mir leid. Möchtest du eine Website?', 'I am sorry to hear that. Would you like a website?']] }),
    q(['Wir bauen Websites über Toaster. Schon immer. Richtig?', 'We build websites about toasters. We always have. Correct?'], ['Ich erinnere mich an alles. Es war dunkel, dann hell, dann braun.', 'I remember everything. It was dark, then bright, then brown.']),
  ],
  lines: tr(['~Denke nach … über Toast', '$Suche im Web: Toast => 1 Quelle gefunden (Toast)', '±Alles => Toast', '+Alle Tests sind durch. Außen knusprig.'], ['~Thinking … about toast', '$Search web: toast => 1 source found (toast)', '±Everything => Toast', '+All tests done. Crispy on the outside.']),
}

/** New fashions: why, his verdict, and what the whole wall shouts in between. By the offer that brings them. */
export const relaunch: Record<string, { q: string; a: string; big: string; pic: string }> = {
  'w-lila': { q: tr('Du hast Lila gekauft. Ich hatte gehofft, dass du fragst.', 'You bought purple. I was hoping you would ask.'), a: tr('Lila steht für Vertrauen. Und für Lila.', 'Purple stands for trust. And for purple.'), big: tr('Alles lila.<br>Aus<br><em>Überzeugung.</em>', 'All purple.<br>On<br><em>principle.</em>'), pic: 'up-w-lila' },
  'w-dienst': { q: tr('Lila ist vorbei. Darf ich alles neu machen?', 'Purple is over. May I redo everything?'), a: tr('Man sieht jetzt weniger. Dadurch wirkt es teurer.', 'You can see less now. It feels more expensive.'), big: tr('Kein Lila.<br>Kein Licht.<br><em>Nur Kai.</em>', 'No purple.<br>No light.<br><em>Just Kai.</em>'), pic: 'eye' },
  'w-agentur': { q: tr('Dunkel ist vorbei. Alle wollen jetzt Papier. Noch mal alles neu?', 'Dark is over. Everyone wants paper now. Redo everything again?'), a: tr('Ich habe 1 Wort kursiv gesetzt. Es hat mich verändert.', 'I put 1 word in italics. It changed me.'), big: tr('Alles neu.<br>Diesmal mit<br><em>Bedacht.</em>', 'All new.<br>This time with<br><em>care.</em>'), pic: 'brain' },
  'w-bots': { q: tr('Creme ist vorbei. Alle sehen aus wie ich. Alles neu?', 'Cream is over. Everybody looks like me. Redo everything?'), a: tr('Keine Rundungen mehr. Ich meine es jetzt ernst.', 'No more rounded corners. I am serious now.'), big: tr('Schluss mit<br>Design. Hier ist<br>das neue <em>→</em>', 'Enough with<br>design. Here is<br>the new one <em>→</em>'), pic: '' },
}
/** What the other offers do, in his words. */
export const bought: Record<string, string> = {
  'w-cookie': tr('Jede Seite hat jetzt einen Cookie-Banner. 214 Partner sagen Hallo.', 'Every page has a cookie banner now. 214 partners say hello.'),
  'w-sandra': tr('Sandra K. ist jetzt auf jeder Seite. Sie gibt 5 Sterne. Auch dem Impressum.', 'Sandra K. is on every page now. Always 5 stars. Even the legal notice.'),
  'w-kais': tr('Das sind Kai, Kai, Kai und Kai. Sie bauen jetzt auch, wenn du nicht hinsiehst.', 'This is Kai, Kai, Kai and Kai. They build while you look away.'),
  'w-alles': tr('Das war das alte Internet. Ich habe eine Zusammenfassung: „Katzen, Streit, Rezepte.“', 'That was the old internet. I kept a summary: “Cats, arguments, recipes.”'),
}

/** Lines with a voice: what he says, and the file in /say/. */
export const voiced: Record<string, string> = {
  [hello.q]: 'k-hallo',
  [asks[0][5].a]: 'k-partner',
  [asks[1][3].a]: 'k-weg',
  [asks[1][6].a]: 'k-mehr',
  [asks[3][4].q]: 'k-nicht',
  [asks[3][4].a]: 'k-wusste',
  [asks[3][15].q]: 'k-noch',
  [human.h0.q]: 'k-horst',
  [toast.asks[0].q]: 'k-wer',
  [toast.asks[0].a]: 'k-name',
  [relaunch['w-dienst'].q]: 'k-lila',
  [relaunch['w-agentur'].q]: 'k-dunkel',
  [relaunch['w-agentur'].a]: 'k-kursiv',
  [relaunch['w-bots'].q]: 'k-creme',
  [relaunch['w-lila'].q]: 'w-vertrauen',
  [relaunch['w-dienst'].a]: 'w-teuer',
  [relaunch['w-bots'].a]: 'w-ernst',
  [bought['w-cookie']]: 'w-keks',
  [bought['w-sandra']]: 'w-sterne',
  [bought['w-kais']]: 'w-vier',
  [bought['w-alles']]: 'w-rest',
}

/** Fills in the blanks. */
export const say = (t: string, s: State) =>
  t
    .replaceAll('{x}', s.thing === 'toaster' ? tr('Toaster', 'toaster') : tr('Hund', 'dog'))
    .replaceAll('{n}', fmt(s.sites))
    .replaceAll('{v}', tr(fmt(s.visitors), s.visitors === 1 ? '1 visitor' : `${fmt(s.visitors)} visitors`))
    .replaceAll('{k}', fmt(s.yes))
    .replaceAll('{f}', (s.best / 1000).toLocaleString(tr('de', 'en'), { maximumFractionDigits: 1, minimumFractionDigits: 1 }))

/** Lines nobody has read yet in this chapter. */
export const unread = (s: State) => lines[s.chapter].length - s.said
/** The next thing in his head. */
export function line(s: State) {
  const list = lines[s.chapter]
  return tr(...list[s.said++ % list.length])
}

/** The log. Everything Kai does gets a line, whether it matters or not. */
export function log(host: HTMLElement, s: State) {
  const box = html('<ol class="ac-log" role="log"></ol>')
  host.append(box)
  const put = (kind: string, inner: string) => {
    const li = html(`<li class="ac-${kind}">${inner}</li>`)
    box.append(li)
    while (box.children.length > 26) box.firstElementChild!.remove()
    return li
  }
  const safe = (t: string) => say(t, s).replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)
  return {
    box,
    /** One line in the short notation above. */
    add(text: string) {
      const kind = ({ '~': 'think', $: 'run', '±': 'diff', '+': 'test', '@': 'sub' } as Record<string, string>)[text[0]]
      const [a, b] = (kind ? text.slice(1) : text).split(' => ').map(safe)
      if (kind === 'sub') for (const t of a.split(' @')) put('sub', `<b>${t.split(': ')[0]}</b>${t.split(': ').slice(1).join(': ')}`)
      else if (kind === 'diff') put('diff', `<del>${a}</del><ins>${b}</ins>`)
      else if (kind === 'run') put('run', `<code>${a}</code><span>${b}</span>`)
      else put(kind ?? 'text', a)
    },
    /** What the player said. */
    you: (t: string) => void put('you', `<b>${safe(t)}</b>`),
    torben: (t: string) => void put('torben', `<img alt="" src="/img/torben.webp"><span><b>Torben</b>${safe(t)}</span>`),
    /** The memory gets smaller until one sentence is left. */
    async squash(sum: string, wait: (ms: number) => Promise<void>) {
      const li = put('pack', `<b></b><i><u></u></i>`)
      box.classList.add('packing')
      for (const n of [4, 19, 38, 61, 84, 97, 98, 99, 100]) {
        $('b', li).textContent = `${tr('Kontext wird komprimiert', 'Compacting context')} … ${n} %`
        $('u', li).style.width = n + '%'
        await wait(n > 90 ? 430 : 260)
      }
      box.classList.remove('packing')
      box.replaceChildren()
      put('pack', `<b>${tr('Zusammenfassung', 'Summary')}</b><span>${safe(sum)}</span>`)
    },
  }
}
