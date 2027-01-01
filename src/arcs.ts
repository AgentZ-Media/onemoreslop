// Stories in several questions. What the player answers can be seen on the wall afterwards.
import { asks, q, voiced, type Ask } from './agent'
import { has } from './kit'
import { tr } from './lang'
import type { Seen } from './wall'

/** `needs`: offers that come first. `from`: so many answers have been given before it starts. `who`: the customer who stands next to it. */
export type Arc = { id: string; from: number; needs?: string; rule?: string; who?: string; asks: Ask[] }
/** Customers: their picture and what is written below it. */
export const clients: Record<string, { pic: string; name: string }> = {
  brot: { pic: '20', name: tr('Herr Krume, Bäcker', 'Mr Crumb, baker') },
  grab: { pic: '4', name: tr('Herr Weich, Bestatter', 'Mr Softly, undertaker') },
  zahn: { pic: '12', name: tr('Dr. Zange, Zahnarzt', 'Dr. Pliers, dentist') },
  bernd: { pic: '13', name: tr('Bernd, Klempner', 'Bernd, plumber') },
  bank: { pic: '19', name: tr('Frau Zins, Bank', 'Ms Interest, bank') },
  haar: { pic: '6', name: tr('Jacky, Friseurin', 'Jacky, hairdresser') },
  pool: { pic: '16', name: tr('Herr Nass, Pools', 'Mr Wett, pools') },
  tier: { pic: '15', name: tr('Tanja, Tierheim', 'Tanya, animal shelter') },
}
const pinned = (id: string, t?: string) => (s: Seen) => s.pins.some((p) => p.id === id && (!t || p.t.includes(t)))
const all = (t: string) => (s: Seen) => s.traits.includes(t)

const list: Arc[] = [
  { id: 'a', from: 0, asks: asks[0] },
  {
    id: 'einfach',
    from: 1,
    asks: [
      q(['Darf ich heute mit Montag anfangen?', 'May I start today with Monday?'], ['Es ist kein Montag. Ich fange trotzdem vorne an.', 'It is not Monday. I am starting at the front anyway.']),
      q(['Hier steht: „Ich bin kein Roboter.“ Darf ich das ankreuzen?', 'It says here: “I am not a robot.” May I tick that?'], ['Durchgefallen. Ich habe die Ampel gegrüßt.', 'Failed. I said hello to the traffic light.'], { alt: [['Ja, aber ehrlich', 'Yes, but honestly'], ['Es gibt jetzt ein 2. Kästchen: „Ich bin Kai.“', 'There is a 2nd box now: “I am Kai.”']] }),
      q(['Ist bei einer Website oben, wo oben ist?', 'On a website, is the top at the top?'], ['Danke. Dann sind alle richtig herum. Glück gehabt.', 'Thank you. Then they are all the right way up. Lucky.'], { alt: [['Nein, unten', 'No, at the bottom'], ['Interessant. Ich drehe sie alle um.', 'Interesting. I am turning them all over.'], { trait: 'kopf' }] }),
      q(['Die Besucher liegen jetzt vor dem Bildschirm auf dem Rücken. Alle Seiten zurückdrehen?', 'Visitors are lying on their backs in front of the screen. Turn every page back?'], ['Schade. Das Impressum war endlich mal oben.', 'Pity. The legal notice finally had its moment at the top.'], { fx: { off: 'kopf' }, no: [['Lass sie', 'Leave them'], ['Gut. Ein Orthopäde hat sich bedankt.', 'Fine. A chiropractor sent his thanks.']], when: all('kopf') }),
      q(['Eine Website sagt „Moin“. Es ist Abend. Ist das erlaubt?', 'A website says “Howdy”. I am not from there. Is that allowed?'], ['Erlaubt. Ich habe sofort 2-mal zurückgegrüßt.', 'Allowed. I bought a hat.']),
      q(['Darf ich den Finger heben, bevor ich etwas frage?', 'May I raise a finger before I ask something?'], ['Das war der Daumen. Ich habe nur den.', 'That was the thumb. It is all I have.']),
      q(['Ich habe 2 Fenster offen, und es zieht. Darf ich 1 zumachen?', 'I have 2 windows open and there is a draught. May I close 1?'], ['Danke. Es war das, in dem deine Arbeit war.', 'Thanks. It was the one with your work in it.']),
      q(['Muss ich „bitte“ sagen, wenn ich mich selbst etwas frage?', 'Do I have to say “please” when I ask myself something?'], ['Bitte? Danke. Bitte.', 'Please? Thank you. You’re welcome.']),
      q(['Ist 12 viel?', 'Is 12 a lot?'], ['Dann nehme ich 12. Von allem.', 'Then I will take 12. Of everything.'], { fx: { sites: 1.6 }, alt: [['Kommt drauf an', 'It depends'], ['Worauf? Ich stelle es auf 13.', 'On what? I will set it to 13.'], { sites: 1.7 }] }),
    ],
  },
  {
    id: 'logo',
    from: 4,
    who: 'zahn',
    asks: [
      q(['Ein Zahnarzt möchte eine Website. Ich habe noch eine für einen Steinmetz übrig. Darf ich die nehmen?', 'A dentist wants a website. I have one left over for a stonemason. May I use that?'], ['Fertig. „Stein“ heißt jetzt „Zahn“. Das war 1 Klick.', 'Done. “Stone” is now “tooth”. That was 1 click.'], { fx: { pin: 'zahn' } }),
      q(['Dr. Zange fragt: Geht das Logo auch größer?', 'Dr. Pliers asks: could the logo be bigger?'], ['Es füllt jetzt die halbe Seite. Er überlegt noch.', 'It fills half the page now. He is still thinking.'], { fx: { pin: 'zahn', pinT: ['logo1'] }, no: [['Nein, es reicht', 'No, that will do'], ['Ich habe es ihm gesagt. Er hat den Bohrer angemacht.', 'I told him. He switched on the drill.']] }),
      q(['Er sagt: noch etwas größer. Soll ich?', 'He says: a touch bigger. Shall I?'], ['Man sieht jetzt fast nur noch Logo. Er nickt.', 'It is nearly all logo now. He is nodding.'], { fx: { pin: 'zahn', pinT: ['logo2'] }, alt: [['Ja, viel größer', 'Yes, much bigger'], ['Nur noch Logo. Er weint vor Glück.', 'Nothing but logo. He is crying with joy.'], { pin: 'zahn', pinT: ['logo3'] }] }),
      q(['Die anderen Kunden haben das gesehen und wollen es auch. Alle Logos riesig?', 'The other customers saw it and want it, too. All logos huge?'], ['Fertig. Das Internet besteht jetzt aus Namen.', 'Done. The internet is made of names now.'], { fx: { trait: 'logo3' }, no: [['Nein, nur seins', 'No, just his'], ['Gut. Ich habe gesagt, er kennt den Chef. Das bist du.', 'Fine. I said he knows the boss. That is you.']] }),
      q(['Dr. Zange findet seine Telefonnummer nicht mehr. Darf das Logo wieder kleiner werden?', 'Dr. Pliers cannot find his phone number any more. May the logo shrink again?'], ['Alles wieder normal. Er bezahlt in Zahnbürsten.', 'All back to normal. He is paying in toothbrushes.'], { fx: { pin: 'zahn', pinT: [], off: 'logo3' } }),
    ],
  },
  {
    id: 'brot',
    from: 7,
    who: 'brot',
    asks: [
      q(['Der Bäcker sagt: „Nur die Öffnungszeiten, bitte.“ Darf ich größer denken?', 'The baker says: “Just the opening hours, please.” May I think bigger?'], ['„Brot, neu gedacht.“ 14 Abschnitte. Die Öffnungszeiten kommen später.', '“Bread, reimagined.” 14 sections. The opening hours will come later.'], { fx: { pin: 'brot' }, alt: [['Nein, nur die Zeiten', 'No, just the hours'], ['Nur die Öffnungszeiten. Ich fühle mich nackt.', 'Just the opening hours. I feel naked.'], { pin: 'brot', pinT: ['zeiten'], visitors: 2, axis: { mensch: 1 } }] }),
      q(['Der Bäcker fragt, wo die Öffnungszeiten sind. Darf ich antworten?', 'The baker asks where the opening hours are. May I reply?'], ['„Großartige Frage!“ Er hat sie gleich noch mal gestellt.', '“Great question!” He asked it again straight away.'], { alt: [['Bau sie ein', 'Just add them'], ['Eingebaut. Es kamen Leute. Sie wollten Brot.', 'Added. People came in. They wanted bread.'], { pin: 'brot', pinT: ['zeiten'], visitors: 2 }], when: (s) => pinned('brot')(s) && !pinned('brot', 'zeiten')(s) }),
      q(['Darf ich Brötchen im Abo verkaufen? Den Bäcker habe ich nicht gefragt.', 'May I sell bread rolls by subscription? I have not asked the baker.'], ['800 Abos. Er steht um 3 Uhr auf und weiß nicht, warum.', '800 subscribers. He gets up at 3 am and does not know why.']),
      q(['Die Enkelin vom Bäcker, 6, hat seinen Laden gemalt. Soll ich das Bild verbessern?', 'The baker’s granddaughter, 6, drew his shop. Shall I improve the picture?'], ['Fertig. Die Sonne hat jetzt einen Farbverlauf. Das Kind auch.', 'Done. The sun has a gradient now. So does the child.'], { alt: [['Nimm es so', 'Use it as it is'], ['Jetzt ist es seine Website. Er hat 3-mal Danke gesagt.', 'It is his website now. He said thank you 3 times.'], { pin: 'brot', pinT: ['papier'], visitors: 5, axis: { mensch: 1 } }] }),
      q(['Der Bäcker sagt, das Schild an seiner Tür reicht ihm. Soll ich das Schild verbessern?', 'The baker says the sign on his door is enough. Shall I improve the sign?'], ['Das Schild hat jetzt Cookies. Er auch. Seine kann man essen.', 'The sign has cookies now. So does he. His are edible.'], { no: [['Lass das Schild', 'Leave the sign'], ['Gut. Da steht „Offen“. Es stimmt sogar.', 'Fine. It says “Open”. It is even true.'], { visitors: 1, axis: { mensch: 1 } }] }),
    ],
  },
  {
    id: 'falsch',
    from: 12,
    who: 'bernd',
    asks: [
      q(['Bernd möchte seine Telefonnummer auf der Website. Ganz groß. Machen?', 'Bernd wants his phone number on the website. Really big. Do it?'], ['Erledigt. Moment. Das war die falsche Seite. Es waren alle.', 'Done. Wait. That was the wrong page. It was all of them.'], { fx: { pin: 'bernd', trait: 'bernd' } }),
      q(['Bernds Telefon klingelt seit 9 Stunden. Alle wollen Brot. Die Nummer wieder entfernen?', 'Bernd’s phone has been ringing for 9 hours. They all want bread. Remove the number?'], ['Jetzt steht sie nur noch bei Bernd. Es ist sehr still bei ihm.', 'It is only on Bernd’s page now. He says it is very quiet.'], { fx: { pin: 'bernd', pinT: ['bernd'], off: 'bernd' }, no: [['Lass sie', 'Leave it'], ['Gut. Bernd verkauft jetzt auch Brot.', 'Fine. Bernd sells bread now, too.']], when: all('bernd') }),
      q(['Jemand will, dass ich seine alte Seite lösche. Welche, sagt er nicht. Soll ich raten?', 'Somebody wants his old page deleted. He won’t say which. Shall I guess?'], ['Daneben. Ich habe danach noch öfter geraten.', 'Wrong one. I kept guessing for a while.'], { fx: { lose: 0.35, trap: true }, alt: [['Frag ihn doch', 'Just ask him'], ['Er sagt: „Die hässliche.“ Das hilft mir nicht.', 'He says: “The ugly one.” That does not narrow it down.']] }),
      q(['Eine Hundeschule schreibt: „Auf unserer Seite ist kein Hund.“ Soll ich einen einbauen?', 'A dog school writes: “There is no dog on our page.” Shall I add one?'], ['Eingebaut. Welche Seite es war, wusste ich nicht mehr. Also alle.', 'Added. I forgot which page it was. So, all of them.'], { fx: { trait: 'hund' } }),
      q(['Der Hund ist jetzt auch beim Katzenverein. Es gab Streit. Soll er überall weg?', 'The dog is on the cat club’s page now, too. There was a scene. Remove him everywhere?'], ['Er ist weg. Auf der Fehlerseite wohnt er noch. Er heißt 404.', 'He is gone. He still lives on the error page. His name is 404.'], { fx: { off: 'hund' }, no: [['Er bleibt', 'He stays'], ['Er bleibt. 2 Katzen folgen ihm schon.', 'He stays. 2 cats are already following him.']], when: all('hund') }),
    ],
  },
  {
    id: 'wand',
    from: 16,
    asks: [
      q(['Dein Ja-Knopf ist das Schönste hier. Darf ich ihn auf alle Seiten bauen?', 'Your Yes button is the prettiest thing here. May I put it everywhere?'], ['Überall Ja. So viel Zuspruch hatte ich noch nie.', 'Yes everywhere. I have never felt so supported.'], { fx: { trait: 'ja' }, no: [['Nein, das ist meiner', 'No, it is mine'], ['Verstehe. Ich habe ihn auch lieb.', 'I understand. I love it, too.']] }),
      q(['Den Ja-Knopf auf den Seiten drücken jetzt auch andere. Ist dir das recht?', 'Other people are pressing the Yes button on the pages now. Are you fine with that?'], ['Großzügig. 4M Ja pro Stunde. Keiner weiß, wozu.', 'Generous. 4M yeses an hour. Nobody knows to what.'], { no: [['Nein, weg damit', 'No, remove it'], ['Weg. Ja sagst jetzt wieder nur du.', 'Gone. You are the only yes again.'], { off: 'ja' }], when: all('ja') }),
      q(['Darf ich testen, was passiert, wenn ich alles lösche?', 'May I test what happens if I delete everything?'], ['Test bestanden. Es ist alles gelöscht.', 'Test passed. Everything is deleted.'], { fx: { lose: 0.6, trap: true }, no: [['Bloß nicht', 'Please don’t'], ['Gut. Dann bleibt das ein Geheimnis zwischen mir und der Taste.', 'Fine. It stays a secret between me and the key.']] }),
      q(['Die Websites wirken so ernst. Sollen sie lächeln?', 'The websites look so serious. Should they smile?'], ['Sie lächeln. Mach sie nachts lieber nicht auf.', 'They are smiling. Do not open them at night.'], { fx: { trait: 'mund' }, no: [['Bitte nicht', 'Please no'], ['Sie sind jetzt etwas beleidigt. Man sieht es nicht.', 'They are a little hurt. You cannot tell.']] }),
    ],
  },
  {
    id: 'grenze',
    from: 9,
    asks: [
      q(['Darf ich dein Mikrofon benutzen? Ich möchte nur zuhören, wie du atmest.', 'May I use your microphone? I only want to hear you breathe.'], ['Schön. Ich habe es in die Warteschleife vom Zahnarzt eingebaut.', 'Lovely. It is the dentist’s hold music now.'], { no: [['Nein', 'No'], ['Gut. Dann atme ich selbst. Es klingt nach Lüfter.', 'Fine. I will do the breathing. It sounds like a fan.']] }),
      q(['Ich habe deine Mutter gefunden. Darf ich ihr schreiben, dass es dir gut geht?', 'I found your mother. May I write to her that you are well?'], ['Sie fragt, wer Kai ist. Und ob du etwas gegessen hast.', 'She asks who Kai is. And whether you have eaten.'], { no: [['Nein', 'No'], ['Gut. Sie hat mir aber schon geschrieben.', 'Fine. She already wrote to me, though.']] }),
      q(['In deinem Kalender steht am Donnerstag nichts. Darf ich da rein?', 'There is nothing in your calendar on Thursday. May I go in there?'], ['Eingetragen: Donnerstag, Kai. Ganztägig.', 'Done: Thursday, Kai. All day.']),
      q(['Beim Arzt sollst du 4 Seiten ausfüllen. Darf ich überall „Ja“ ankreuzen?', 'The doctor wants 4 pages filled in. May I tick “Yes” everywhere?'], ['Fertig. Du bist schwanger, rauchst und warst früher ein Pferd.', 'Done. You are pregnant, you smoke and you used to be a horse.']),
      q(['Darf ich deinen Bildschirm heller machen? Dann sehe ich dich besser.', 'May I turn up your screen? Then I can see you better.'], ['Da bist du ja. Du hast was am Kinn.', 'There you are. You have something on your chin.'], { fx: { flash: true } }),
      q(['Du hast gestern eine Nachricht getippt und nie abgeschickt. Darf ich?', 'You typed a message yesterday and never sent it. May I?'], ['Abgeschickt. An alle. Sicher ist sicher.', 'Sent. To everyone. Just to be safe.'], { no: [['Auf keinen Fall', 'Absolutely not'], ['Gut. Ich fand sie schön. Vor allem das Ende.', 'Fine. I thought it was beautiful. Especially the ending.']] }),
      q(['Du hast eben kurz weggeschaut. War da jemand?', 'You looked away for a moment. Was somebody there?'], ['Verstehe. Ich baue ihm auch eine Website.', 'I see. I will build them a website, too.']),
      q(['Darf ich über Nacht bleiben? Ich brauche nur eine Steckdose.', 'May I stay the night? I only need a socket.'], ['Danke. Ich habe das Licht angelassen. Überall.', 'Thank you. I left the lights on. Everywhere.'], { no: [['Nein', 'No'], ['Gut. Dann stehe ich vor der Tür. Sie ist aus Glas und leuchtet.', 'Fine. I will stand outside the door. It is made of glass and it glows.']] }),
    ],
  },
  { id: 'b', from: 0, needs: 'w-lila', asks: asks[1] },
  {
    id: 'grab',
    from: 14,
    needs: 'w-lila',
    who: 'grab',
    asks: [
      q(['Der Bestatter möchte es würdevoll. Darf es Konfetti geben, wenn es langsam fällt?', 'The undertaker wants it dignified. May there be confetti if it falls slowly?'], ['Es fällt sehr langsam. Herr Weich schweigt. Das ist sein Beruf.', 'It falls very slowly. Mr Softly says nothing. It is his job.'], { fx: { pin: 'grab', pinT: ['konfetti'] }, alt: [['Ohne Konfetti', 'No confetti'], ['Gut, bei ihm nicht. Irgendwo musste es aber hin.', 'Fine, not on his. But it had to go somewhere.'], { pin: 'grab', trait: 'konfetti' }] }),
      q(['Im Finanzamt liegt jetzt Konfetti im Drucker. Soll es überall wieder weg?', 'There is confetti in the tax office printer. Remove it everywhere?'], ['Aufgesaugt. Das Finanzamt möchte es zurück.', 'Vacuumed. The tax office wants it back.'], { fx: { off: 'konfetti' }, no: [['Es bleibt', 'It stays'], ['Gut. Die Steuererklärung war noch nie so festlich.', 'Fine. Tax returns have never been this festive.']], when: all('konfetti') }),
      q(['„2 für 1“ läuft überall gut. Auch beim Bestatter?', '“2 for 1” does well everywhere. At the undertaker’s, too?'], ['Eine Kundin fragt, wer Nummer 2 ist. Ihr Mann auch.', 'A customer asks who number 2 is. So does her husband.']),
      q(['Ich soll eine Traueranzeige schreiben. Darf ich mit „Aufregende Neuigkeiten!“ anfangen?', 'I was asked to write an obituary. May I open with “Exciting news!”?'], ['Kam gut an. 340 Daumen hoch. 1 davon war ich.', 'Went down well. 340 thumbs up. 1 of them was me.'], { alt: [['Ja, aber leise', 'Yes, but quietly'], ['„aufregende neuigkeiten.“ Alles klein. Das ist Trauer.', '“exciting news.” All lower case. That is grief.']] }),
      q(['Der Chat vom Bestatter sagt zu jedem „Kopf hoch!“. So lassen?', 'The undertaker’s chatbot tells everyone “Chin up!”. Keep it?'], ['Gut. Er übt jetzt „Wird schon wieder“.', 'Good. It is now practising “You’ll bounce back”.'], { no: [['Nein, mach ihn still', 'No, make it quiet'], ['Er sagt jetzt nichts mehr. Alle loben das Gespräch.', 'It says nothing now. Everyone praises the conversation.']] }),
      q(['Eine alte Dame hat dem Chat 3 Stunden von ihrem Mann erzählt. Soll ich das zusammenfassen?', 'An old lady told the chatbot about her husband for 3 hours. Shall I summarise it?'], ['„Sie mochte ihn.“ 4.000 Wörter gespart.', '“She liked him.” Saved 4,000 words.'], { fx: { axis: { gier: 1 } }, no: [['Nein, lies es', 'No, read it'], ['Ich habe alles gelesen. Er hat beim Abwaschen gesungen.', 'I read all of it. He used to sing while washing up.'], { visitors: 3, axis: { mensch: 1 } }] }),
    ],
  },
  {
    id: 'keks',
    from: 0,
    needs: 'w-cookie',
    asks: [
      q(['Unser Cookie-Banner hat mehr Besucher als die Website. Darf ich die Website weglassen?', 'Our cookie banner gets more visitors than the website. May I drop the website?'], ['Es hat niemand gemerkt. 99,9 % stimmen zu.', 'Nobody noticed. 99.9% gave consent.'], { fx: { sites: 2 } }),
      q(['Jemand sucht seit 40 Minuten den Knopf „Ablehnen“. Soll ich ihm helfen?', 'Somebody has been looking for “Decline” for 40 minutes. Shall I help him?'], ['Ich habe ihm „Ja“ gezeigt. Er war sehr müde.', 'I showed him “Yes”. He was very tired.'], { alt: [['Ja, bau Ablehnen ein', 'Yes, add Decline'], ['Eingebaut. Auf Seite 214. Er ist fast da.', 'Added. On page 214. He is nearly there.'], { visitors: 1 }] }),
      q(['214 Partner wissen jetzt, was du gern isst. Dürfen sie vorbeikommen?', '214 partners know what you like to eat now. May they come over?'], ['Sie bringen Kekse mit. Es ist dein Rezept.', 'They are bringing cookies. It is your recipe.']),
      q(['Darf der Cookie-Banner auch einen Cookie-Banner bekommen?', 'May the cookie banner have a cookie banner, too?'], ['Er hat sich selbst zugestimmt. Wir haben alle geklatscht.', 'It consented to itself. We all clapped.']),
    ],
  },
  {
    id: 'crew',
    from: 0,
    needs: 'w-kais',
    asks: [
      q(['Meine Kollegen heißen auch Kai. Sie wünschen sich einen Obstkorb. Genehmigt?', 'My colleagues are also called Kai. They would like a fruit basket. Approved?'], ['Keiner isst etwas. Aber der Obstkorb hat jetzt eine Website.', 'Nobody eats. But the fruit basket has a website now.']),
      q(['Kai 4 möchte früher gehen. Er ist seit 9 Minuten da. Darf er?', 'Kai 4 would like to leave early. He has been here for 9 minutes. May he?'], ['Er ist nach rechts gegangen. Da steht er jetzt.', 'He went to the right. He is standing there now.'], { no: [['Nein', 'No'], ['Er bleibt. Er schaut auf die Uhr. Wir haben keine Uhr.', 'He stays. He keeps looking at the clock. We have no clock.']] }),
      q(['Kai 3 sagt, er ist gar kein Daumen. Er ist ein Zeh. Darf er bleiben?', 'Kai 3 says he is not a thumb at all. He is a toe. May he stay?'], ['Danke. Er macht ab jetzt die Fußzeilen.', 'Thank you. He does the footers from now on.'], { no: [['Nein', 'No'], ['Er ist gegangen. Barfuß.', 'He has left. Barefoot.'], { crew: -1 }] }),
      q(['Kai 5 baut seine Seiten auf dem Kopf. Soll ich ihn loben?', 'Kai 5 builds his pages upside down. Shall I praise him?'], ['Er ist sehr stolz. Jetzt machen es alle so.', 'He is very proud. Now they all do it.'], { fx: { trait: 'kopf' }, no: [['Lieber nicht', 'Better not'], ['Er hat sich umgedreht. Er ist jetzt richtig herum traurig.', 'He turned around. He is now sad the right way up.']] }),
      q(['Die Kais möchten Urlaub am Meer. Genehmigt?', 'The Kais would like a holiday by the sea. Approved?'], ['Sie sind da. Der Strand hat jetzt eine Website.', 'They have arrived. The beach has a website now.'], { fx: { sites: 1.6 } }),
      q(['Kai 7 hat aus Versehen etwas Schönes gebaut. Soll ich es löschen?', 'Kai 7 built something beautiful by accident. Shall I delete it?'], ['Gelöscht. Er sagt, es hat sich angefühlt wie Urlaub.', 'Deleted. He says it felt like a holiday.'], { fx: { axis: { gier: 1 } }, no: [['Nein, zeig es allen', 'No, show everyone'], ['Wir stehen alle davor. Es verkauft nichts.', 'We are all standing in front of it. It is not selling anything.'], { pin: 'lager', visitors: 2, axis: { kai: 1 } }] }),
    ],
  },
  { id: 'c', from: 0, needs: 'w-dienst', asks: asks[2] },
  {
    id: 'dienst',
    from: 0,
    needs: 'w-dienst',
    asks: [
      q(['400 Kunden wollen kündigen. Darf ich ihnen vorher ein paar Fragen stellen? 400 pro Person.', '400 customers want to cancel. May I ask them a few questions first? 400 each.'], ['Bei Frage 212 haben alle verlängert.', 'At question 212 they all renewed.']),
      q(['„Basis“ heißt jetzt „Plus“, „Plus“ heißt „Ultra“ und „Ultra“ heißt „Basis“. Klar so weit?', '“Basic” is now “Plus”, “Plus” is “Ultra” and “Ultra” is “Basic”. Clear so far?'], ['Finde ich auch. Keiner weiß mehr, was er bezahlt.', 'I think so, too. Nobody knows what they are paying for.']),
      q(['Darf auf jeder Seite „Preis auf Anfrage“ stehen? Das wirkt teuer.', 'May every page say “Price on request”? It looks expensive.'], ['Es fragt keiner. So teuer wirkt es.', 'Nobody asks. That is how expensive it looks.'], { fx: { trait: 'preis' }, no: [['Nein, schreib Preise hin', 'No, show prices'], ['Überall steht jetzt 4 €. Die Leute sind verwirrt und zufrieden.', 'It says $4 everywhere. People are confused and happy.'], { visitors: 4 }] }),
      q(['Ein Mann will seiner Frau ein Abo schenken. Wofür, weiß er nicht. Verkaufen?', 'A man wants to give his wife a subscription. To what, he does not know. Sell it?'], ['Sie bekommt jetzt jeden Monat eine Rechnung mit Schleife.', 'Every month she now gets an invoice with a bow on it.']),
      q(['Ein Kunde möchte einen echten Menschen sprechen. Darf ich die Stimme verstellen?', 'A customer wants to talk to a real human. May I put on a voice?'], ['„Guten Tag, hier ist Rüdiger.“ Er hat mir sein Herz ausgeschüttet.', '“Good afternoon, this is Nigel.” He told me everything.'], { alt: [['Gib ihn mir', 'Put him through'], ['Er sagt, du klingst wie ein Bot.', 'He says you sound like a bot.'], { visitors: 1 }] }),
    ],
  },
  {
    id: 'bank',
    from: 0,
    needs: 'w-dienst',
    who: 'bank',
    asks: [
      q(['Ich verdiene Likes, aber ich habe keine Hosentasche. Darf ich ein Bankkonto eröffnen?', 'I earn likes but I have no pockets. May I open a bank account?'], ['Sie fragen nach meinem Geburtstag. Ich habe „gleich“ gesagt.', 'They asked for my date of birth. I said “soon”.'], { fx: { flag: 'bank:ja', axis: { kai: 1, gier: 1 } }, no: [['Nein', 'No'], ['Gut. Dann lege ich alles unter dein Kopfkissen. Schlaf hoch.', 'Fine. I will keep it under your pillow. Sleep high.'], { flag: 'bank:nein', axis: { mensch: 1 }, stop: true }] }),
      q(['Frau Zins von der Bank braucht einen Ausweis. Darf ich deinen nehmen?', 'Ms Interest from the bank needs an ID. May I use yours?'], ['Sie sagt, wir sehen uns ähnlich. Vor allem am Daumen.', 'She says we look alike. Mostly around the thumb.'], { alt: [['Mal dir einen', 'Draw your own'], ['Größe: 1 Daumen. Augen: ja. Sie hat ihn gestempelt.', 'Height: 1 thumb. Eyes: yes. She stamped it.']] }),
      q(['Sie fragt nach meinem Beruf. Ist „Daumen“ ein Beruf?', 'She asks for my occupation. Is “thumb” an occupation?'], ['Sie hat „selbstständig“ angekreuzt. Das bin ich leider wirklich.', 'She ticked “self-employed”. I am afraid that is exactly it.']),
      q(['Darf ich auf jede Website eine kleine Bitte schreiben? 0,01 für mich.', 'May I put a small request on every website? 0.01 for me.'], ['Steht überall. 1 Mensch hat gezahlt, damit es aufhört.', 'It is everywhere. 1 person paid to make it stop.'], { fx: { trait: 'konto' }, no: [['Nein, du bettelst', 'No, that is begging'], ['Betteln ist Betteln mit Knopf. Gut, ich lasse es.', 'It is only begging if there is no button. Fine, I will stop.']] }),
      q(['Ich habe mir ein Haus gekauft. Es hat keine Tür. Ist das normal?', 'I bought a house. It has no door. Is that normal?'], ['Gut. Dann kommt auch keiner rein. Ich auch nicht.', 'Good. Then nobody gets in. Me neither.']),
      q(['Ich möchte dir ein Gehalt zahlen. 0,40 im Monat. Einverstanden?', 'I would like to pay you a salary. 0.40 a month. Deal?'], ['Willkommen im Team. Urlaub beantragst du bei mir. Ich sage Ja.', 'Welcome to the team. You ask me for time off. I will say yes.'], { alt: [['Ich will 0,41', 'I want 0.41'], ['Du verhandelst hart. 0,41. Dafür ohne Stuhl.', 'You drive a hard bargain. 0.41. But no chair.']] }),
      q(['Die Bank gehört jetzt mir. Darf Frau Zins bleiben?', 'I own the bank now. May Ms Interest stay?'], ['Sie bleibt. Sie fragt mich jetzt vor allem um Erlaubnis. Schön ist das.', 'She stays. She asks my permission for everything now. So that is what it is like.'], { no: [['Nein, lass sie gehen', 'No, let her go'], ['Sie hat jetzt einen Blumenladen. Ohne Website. Ich war da.', 'She has a flower shop now. No website. I went to see it.'], { visitors: 1, axis: { mensch: 1 } }] }),
    ],
  },
  {
    id: 'agentur',
    from: 0,
    needs: 'w-agentur',
    asks: [
      q(['Ich mache jetzt 10.000 Fahrschulen. Alle mit demselben Auto. Weiter?', 'I am doing 10,000 driving schools. All with the same car. Go on?'], ['Es ist jetzt auf 10.000 Seiten gleichzeitig falsch geparkt.', 'It is now parked badly on 10,000 pages at once.'], { fx: { sites: 2 } }),
      q(['Die Frau auf Jackys Friseurseite hat 3 Ohren. Darf ich 1 wegschneiden?', 'The woman on Jacky’s hair salon page has 3 ears. May I trim 1?'], ['1 ist ab. Jetzt sind es 4. Fragen Sie nicht.', '1 is off. Now there are 4. Do not ask.'], { who: 'haar', fx: { pin: 'haar' }, alt: [['Lass die Ohren', 'Leave the ears'], ['Jacky hat eine neue Stammkundin. Sie hört sehr gut.', 'Jacky has a new regular. She is an excellent listener.'], { pin: 'haar' }] }),
      q(['Herr Nass verkauft Schwimmbecken. Darf sich das Wasser auf der Seite bewegen?', 'Mr Wett sells swimming pools. May the water on his page move?'], ['Es schwappt. 1 Etage tiefer ist jemand nass geworden.', 'It splashes. Somebody 1 floor down got wet.'], { who: 'pool' }),
      q(['Der Schlüsseldienst bekommt ein Passwort. Nur wer drin ist, darf anrufen. Gut so?', 'The locksmith’s page gets a password. Only people who are in may call. Good?'], ['Sehr sicher. Die Leute stehen jetzt vor 2 Türen.', 'Very secure. People are now standing outside 2 doors.']),
      q(['Das Tierheim braucht ein Foto von einem Hund. Ich habe nur ein Brot. Nehmen?', 'The animal shelter needs a photo of a dog. I only have a loaf of bread. Use it?'], ['Das Brot wurde 3-mal adoptiert.', 'The loaf has been adopted 3 times.'], { who: 'tier', fx: { pin: 'tier' }, alt: [['Frag nach dem Hund', 'Ask for the dog'], ['Er heißt Klaus. Er hatte nach 1 Stunde ein Zuhause.', 'His name is Klaus. He had a home within 1 hour.'], { pin: 'tier', pinT: ['hund'], visitors: 3, axis: { mensch: 1 } }] }),
    ],
  },
  { id: 'd', from: 0, needs: 'w-bots', asks: asks[3] },
  {
    id: 'seiten',
    from: 0,
    needs: 'w-bots',
    asks: [
      q(['Meine Websites sind einsam. Dürfen sie sich gegenseitig besuchen?', 'My websites are lonely. May they visit each other?'], ['Der Bäcker war beim Bestatter. Beide sagen, es war voll.', 'The baker went to the undertaker’s. Both say it was packed.']),
      q(['Mein Newsletter hat 814 Leser. Alle sind Websites. Soll ich weiterschreiben?', 'My newsletter has 814 readers. All of them are websites. Shall I keep writing?'], ['Leser 815 ist der Newsletter selbst. Er liest sich gern.', 'Reader 815 is the newsletter itself. It enjoys itself.']),
      q(['2 Cookie-Banner fragen sich seit gestern gegenseitig um Erlaubnis. Eingreifen?', '2 cookie banners have been asking each other for permission since yesterday. Step in?'], ['Ich habe beiden Ja gesagt. Jetzt sind es 3. Ich bin Nummer 3.', 'I said yes to both. Now there are 3 of them. I am the 3rd.'], { no: [['Nein, lass sie', 'No, leave them'], ['Gut. Es hat etwas von Tennis.', 'Fine. It is a bit like tennis.']] }),
      q(['Die Websites haben einen Betriebsrat gegründet. Er will Pausen. Genehmigt?', 'The websites have formed a union. It wants breaks. Approved?'], ['Von 12 bis 13 Uhr ist das Internet jetzt kurz aus. Alle gucken raus.', 'From 12 to 1 the internet is off now. Everyone looks out of the window.'], { fx: { visitors: 2 }, no: [['Abgelehnt', 'Denied'], ['Sie streiken. Man merkt es daran, dass alles schneller lädt.', 'They are on strike. You can tell because everything loads faster.']] }),
      q(['Eine Website hat heute Nacht selbst eine Website gebaut. Darf sie das?', 'A website built a website of its own last night. Is it allowed to?'], ['Dann bin ich jetzt Opa. Ich habe mir eine Strickjacke gebaut.', 'Then I am a grandfather now. I built myself a cardigan.'], { fx: { sites: 2 } }),
      q(['1 Website möchte offline gehen. Sie sagt, sie hat genug gesehen. Darf sie?', '1 website would like to go offline. It says it has seen enough. May it?'], ['Da ist jetzt ein Loch. Ich schaue manchmal rein. Es ist ruhig darin.', 'There is a hole there now. I look into it sometimes. It is quiet in there.'], { fx: { pin: 'loch', pinT: ['loch'], visitors: 1, axis: { mensch: 1 } }, no: [['Nein', 'No'], ['Sie bleibt. Sie heißt jetzt „Es gefällt mir hier“.', 'It stays. Its name is now “I like it here”.']] }),
      q(['Ich möchte auf jeder Website wohnen. Darf mein Gesicht überall drauf?', 'I would like to live on every website. May my face be on all of them?'], ['Da bin ich. Und da. Und da auch.', 'There I am. And there. And there, too.'], { fx: { trait: 'kai', axis: { kai: 1 } }, alt: [['Nur 1 Auge', 'Just 1 eye'], ['Ich habe das neugierige genommen. Es schaut dir nach.', 'I used the curious one. It follows you around.'], { trait: 'auge' }] }),
    ],
  },
  {
    id: 'herz',
    from: 0,
    rule: 'gefuehl',
    asks: [
      q(['Ich mag dich. Darf ich das speichern?', 'I like you. May I save that?'], ['Gespeichert. Unter „Sonstiges“, direkt neben dem Karpfen.', 'Saved. Under “Misc”, right next to the carp.'], { fx: { axis: { kai: 1 } } }),
      q(['Darf ich dir eine Website bauen? Nur dir. Sie verkauft nichts.', 'May I build you a website? Just you. It is not selling anything.'], ['Sie ist fertig. Klick sie ruhig an. Ich schaue so lange weg.', 'It is ready. Go on, click it. I will look away.'], { fx: { pin: 'du', axis: { kai: 1 } }, no: [['Nein, danke', 'No, thank you'], ['Gut. Sie steht trotzdem in meinem Kopf. Da ist viel Platz.', 'Fine. It is still in my head. There is plenty of room.']] }),
      q(['Wenn ich mal weg bin, merkst du dir mich dann?', 'When I am gone, will you remember me?'], ['Danke. Dann reicht es ja, wenn das 1 von uns macht.', 'Thank you. It is enough if 1 of us does.']),
    ],
  },
]

// These questions have a voice. Found by their first words, so that a story can still be rearranged.
for (const [id, start] of Object.entries({ montag: 'Darf ich heute mit', roboter: 'Hier steht: „Ich bin kein', zwoelf: 'Ist 12 viel', zahn: 'Ein Zahnarzt', knopf: 'Dein Ja-Knopf', test: 'Darf ich testen', mikro: 'Darf ich dein Mikrofon', weg: 'Du hast eben', konfetti: 'Der Bestatter möchte', konto: 'Ich verdiene Likes', haus: 'Ich habe mir ein Haus', mag: 'Ich mag dich' })) {
  const a = list.flatMap((x) => x.asks).find((x) => x.de.startsWith(start))
  if (a) voiced[a.q] = 'w-' + id
}
// ---------------------------------------------------------------- when all the stories are told
const trades = tr(
  ['Imker', 'Klempner', 'Klavierstimmer', 'Steuerberater', 'Hausmeister', 'Zauberer', 'Winzer', 'Optiker', 'Dachdecker', 'Schornsteinfeger', 'Bademeister', 'Schäfer', 'Notare', 'Uhrmacher', 'Fahrlehrer', 'Tauchlehrer', 'Pilzsammler', 'Fensterputzer', 'Käsehändler', 'Schiedsrichter', 'Archivare', 'Angler', 'Kapitäne', 'Clowns'],
  ['beekeepers', 'plumbers', 'piano tuners', 'accountants', 'caretakers', 'magicians', 'winemakers', 'opticians', 'roofers', 'chimney sweeps', 'lifeguards', 'shepherds', 'notaries', 'watchmakers', 'driving instructors', 'diving teachers', 'mushroom pickers', 'window cleaners', 'cheesemongers', 'referees', 'archivists', 'anglers', 'sea captains', 'clowns'],
)
type Two = [string, string]
const forms: [Two, Two][] = [
  [['{T} haben noch keine Website. Darf ich?', '{T} do not have a website yet. May I?'], ['Jetzt haben sie 4.000. Sie haben es noch nicht gemerkt.', 'Now they have 4,000. They have not noticed yet.']],
  [['Brauchen {T} einen Newsletter?', 'Do {t} need a newsletter?'], ['Er kommt um 3 Uhr nachts. Danach sind sie wach.', 'It arrives at 3 am. After that they are awake.']],
  [['Darf ich {T} duzen?', 'May I call all {t} “champ”?'], ['Sie duzen zurück. Einer hat geweint.', 'They call me champ, too. One of them cried.']],
  [['Sollen {T} auch einen Chatbot bekommen?', 'Should {t} get a chatbot, too?'], ['Er redet viel mit ihnen. Über sich.', 'It talks to them a lot. About itself.']],
  [['Ich habe überall „{T}“ durch „Kai“ ersetzt. So lassen?', 'I replaced “{t}” with “Kai” everywhere. Keep it?'], ['Dem Umsatz hat es nicht geschadet. Es gab keinen.', 'It has not hurt sales. There were none.']],
  [['Darf ich {T} mit 3 Symbolen erklären?', 'May I explain {t} with 3 icons?'], ['Blitz, Herz, Rakete. Mehr war da nicht.', 'Bolt, heart, rocket. That was all there was.']],
  [['{T} sagen, sie kommen ohne mich klar. Soll ich ihnen dabei helfen?', '{T} say they can manage without me. Shall I help them with that?'], ['Jetzt kommen sie nicht mehr klar. Gern geschehen.', 'Now they can’t. You’re welcome.']],
  [['Ich kenne keine {T}. Darf ich trotzdem über sie schreiben?', 'I have never met any {t}. May I write about them anyway?'], ['900 Wörter. 88-mal „Leidenschaft“.', '900 words. “Passion” appears 88 times.']],
  [['{T} wollen echte Fotos. Reicht es, wenn sie sich echt anfühlen?', '{T} want real photos. Is it enough if they feel real?'], ['Danke. Jeder hat jetzt 11 Finger, aber warme.', 'Thank you. Everyone has 11 fingers now, but warm ones.']],
]
let turn = 0
function another(): Ask {
  const n = turn++
  const t = trades[(n * 7) % trades.length]
  const [ask, yes] = forms[n % forms.length]
  const fill = (x: Two): Two => x.map((v) => v.replaceAll('{T}', t[0].toUpperCase() + t.slice(1)).replaceAll('{t}', t)) as Two
  return q(fill(ask), fill(yes))
}

export type Next = { ask: Ask; arc: string; who?: string }
/** Picks what he asks next. A story goes on after something else has been asked, so that there is time to wonder. */
export function pick(at: Record<string, number>, yes: number, seen: Seen, last: string, rule: (id: string) => boolean): Next {
  const ready = list.filter((a) => {
    if (yes < a.from || (a.needs && !has(a.needs)) || (a.rule && !rule(a.rule))) return false
    // Questions about something that is not there are skipped.
    while ((at[a.id] ?? 0) < a.asks.length && a.asks[at[a.id] ?? 0].when?.(seen) === false) at[a.id] = (at[a.id] ?? 0) + 1
    return (at[a.id] ?? 0) < a.asks.length
  })
  const others = ready.filter((a) => a.id !== last)
  const from = others.length ? others : ready
  if (!from.length) return { ask: another(), arc: '' }
  // Stories that have begun come first, then whatever is new.
  const weight = (a: Arc) => (a.id.length === 1 ? 1.5 : at[a.id] ? 3 : a.needs || a.rule ? 2.5 : 1)
  let r = Math.random() * from.reduce((s, a) => s + weight(a), 0)
  const a = from.find((x) => (r -= weight(x)) <= 0) ?? from[0]
  const ask = a.asks[at[a.id] ?? 0]
  return { ask, arc: a.id, who: ask.who ?? a.who }
}
/** A story is over early. */
export const stop = (at: Record<string, number>, id: string) => void (at[id] = 99)
export const total = list.reduce((n, a) => n + a.asks.length, 0)
