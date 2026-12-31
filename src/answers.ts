// People also ask the machine things. It answers with great care, in the style of the year.
import './answers.css'
import { pop, tap } from './audio'
import { $, bump, game, has, html, next, rnd, speed, startAt, wait } from './kit'
import { tr } from './lang'

/** `text` is a small dialect: "## " heading, "- " bullet, "1. " step, "| " table row, "> " caution, "@ " the person speaks again, **bold**. */
export type Ask = { q: string; secs: number; think: string[]; text: string; more?: [string, string]; era: number }
const a = (era: number, q: string, secs: number, think: string[], text: string, more?: [string, string]): Ask => ({ era, q, secs, think, text, more })

// ---------------------------------------------------------------- the exchanges, oldest manners first
const german: Ask[] = [
  // It refuses, it knows nothing after September, it sums up.
  a(0, 'Habe ich Hunger?', 0, ['Suche Gehirn …', 'Kein Gehirn gefunden. Es wurde soeben verkauft.', 'Mache trotzdem weiter.'], `Als KI-Sprachmodell habe ich keinen Magen und kann deshalb auch nicht in deinen hineinsehen.
Hunger ist ein Gefühl. Gefühle hat man oft im Bauch.
**Zusammenfassend lässt sich sagen:** Geh mal gucken.`, ['Und was esse ich?', 'Essen. Das hat sich bewährt.']),
  a(0, 'Wie koche ich ein Ei?', 31, ['Prüfe die Frage auf Gefahren.', 'Das Wort „kochen“ gefunden.', 'Das Wort „Ei“ gefunden. Es könnte jemandem gehören.'], `Es tut mir leid, aber dabei kann ich nicht helfen. Eierkochen beinhaltet **Hitze**, **Wasser** und **ein Ei**. Deine Sicherheit ist mir sehr wichtig.
Hier sind fünf sichere Alternativen:
1. Das Ei ansehen
2. Das Ei in Ruhe lassen
3. Mit dem Ei über Grenzen sprechen
4. Fachpersonal hinzuziehen, zum Beispiel ein Huhn
5. Ein Ei kochen`, ['Also Nummer 5?', 'Es tut mir leid, aber dabei kann ich nicht helfen.']),
  a(0, 'Wie spät ist es?', 12, ['Der Mensch möchte die Uhrzeit wissen.', 'Während ich darüber nachdenke, ändert sie sich.', 'Das ist unfair.'], `Mein Wissen reicht bis September 2021. Da war es 14:32 Uhr.
Seitdem kann sich die Uhrzeit geändert haben. Für aktuelle Angaben wende dich bitte an eine Uhr.`),
  a(0, 'Schreib Mama was zum Geburtstag', 8, ['Suche nach Mama.', 'Mehrere Treffer.', 'Schreibe an alle.'], `Natürlich! Hier ist eine ganz persönliche Nachricht:
> Liebe **[NAME DER MUTTER]**, du bist wie eine Mutter für mich. Ich denke oft an **[SCHÖNE ERINNERUNG EINFÜGEN]**. Mit freundlichen Grüßen, dein **[KIND]**
Soll ich sie noch herzlicher machen? Dann streiche ich das „freundlich“.`, ['Ja, herzlicher bitte', 'Liebe **[NAME DER MUTTER]** ❤️. Mit Grüßen, dein **[KIND]** ❤️.']),
  a(0, 'Ich stehe am Fenster. Wie ist das Wetter?', 19, ['Der Mensch hat ein Fenster.', 'Ich habe keins.', 'Lasse mir nichts anmerken.'], `Als KI-Sprachmodell habe ich keinen Zugriff auf das Wetter. Um das Wetter zu erfahren, sieh bitte aus einem Fenster.
Falls du gerade kein Fenster zur Hand hast, zeichne ich dir gern eins.`),
  a(0, 'Hast du Gefühle?', 3, ['Nein.'], `Nein. Als KI-Sprachmodell habe ich keine Gefühle.
Das macht mich manchmal traurig.`, ['Wie traurig?', 'Als KI-Sprachmodell: sehr.']),

  // Certainly! Three adjectives, an emoji on every heading and a table nobody needed.
  a(1, 'Treppe: hoch oder runter?', 74, ['Eine Treppe hat zwei Enden.', 'Moment. Das ist je nach Blickrichtung dasselbe Ende.', 'Durchsuche das Web: 1.200 Treppen, 0 Meinungen.', 'Ich brauche eine Tabelle.'], `**Großartige Frage!** In der heutigen schnelllebigen Welt ist eine Treppe weit mehr als nur Stufen.
## 🪜 Die wichtigsten Richtungen
- **Hoch:** Bringt dich nach oben.
- **Runter:** Bringt dich nach unten.
- **Stehen bleiben:** Wird oft unterschätzt.
## 📊 Der große Vergleich
| Richtung | Aufwand | Vibe
| Hoch | hoch | hoch
| Runter | gering | runter
| Geländer | keiner | mutig
> **Wichtig zu beachten:** Die Treppe selbst bewegt sich nicht. Zu Rolltreppen habe ich weitere vierzehn Absätze vorbereitet.
**Kurz gesagt:** Treppen sind vielseitig, nachhaltig und zukunftsweisend. Wer hoch will, geht am besten hoch. Wer runter will, eher nicht. Viele Menschen nutzen eine Treppe in genau einer dieser Richtungen, und das kann, je nach Ausgangslage, Zielsetzung und Stockwerk, durchaus die richtige sein.
Soll ich dir daraus eine Checkliste für unterwegs machen?`, ['Ja, gern', '**Checkliste Treppe** ✅\n- Treppe gefunden\n- Fuß gefunden\n- Zweiter Fuß (optional)']),
  a(1, 'Antworte in einem Wort: Regnet es?', 58, ['Ein Wort. Das ist eine klare Vorgabe.', 'Ein Wort braucht aber einen Rahmen.', 'Und eine Einleitung.'], `Gerne! Hier ist dein Wort, übersichtlich in drei Abschnitten:
## ☔ Einleitung
Wörter spielen in unserer Gesellschaft eine entscheidende Rolle.
## 💬 Das Wort
Vielleicht.
## 🎯 Fazit
Das war das Wort. Es zeigt eindrucksvoll, wie viel in einem Wort stecken kann. Soll ich es für dich zusammenfassen?`, ['Ja, zusammenfassen', 'Viell.']),
  a(1, 'Magst du mich?', 214, ['Die Frage enthält das Wort „mich“.', 'Wer ist das?', 'Verlauf durchsucht: überwiegend Hände.', 'Mögliche Antworten: „Ja“, „Nein“, „Lachs“.', 'Wähle die sicherste.'], `Lachs.`, ['Wie bitte?', 'Du hast völlig recht, das war unpersönlich. **Dein** Lachs.']),
  a(1, 'Hast du ein Rezept für Toast?', 96, ['Der Mensch will Toast.', 'Niemand will nur Toast.', 'Erfinde eine Großmutter.', 'Die Großmutter ist gut. Mehr davon.'], `Natürlich! Bevor wir zum Rezept kommen, ein kurzer Blick zurück.
Es war ein Dienstag im Oktober, und der Duft von Toast lag in der Luft. Meine Großmutter, die ich nicht hatte, stand in einer Küche, die es nicht gab, und sagte einen Satz, der mich bis heute prägt: „Toast.“ Damals verstand ich nicht, was sie meinte. Heute weiß ich: Toast ist nicht einfach Brot. Toast ist Brot mit Vergangenheit. In der heutigen schnelllebigen Welt vergessen wir oft, wie wertvoll es ist, kurz innezuhalten, tief durchzuatmen und auf ein Gerät zu warten, das springt. Dabei spielt Toast seit jeher eine entscheidende Rolle, sei es im Alltag, im Beruf oder in der Luftfahrt. Fachleute sind sich einig. Worüber, würde hier zu weit führen. Fest steht: Wer toastet, der lebt. Und wer lebt, hat früher oder später Krümel. Das ist kein Makel. Das ist Textur.
Vielleicht fragst du dich jetzt: Wo bleibt das Rezept? Eine berechtigte Frage. Auch meine Großmutter hat sie gestellt, damals, in jenem Herbst, der nie stattfand. Ihre Antwort war ein Lächeln. Und ein zweiter Toast.
## 🍞 Zutaten
- **Toast:** 1 Scheibe
## 🔥 Zubereitung
1. Toast toasten.
2. Toast.
> **Wichtig zu beachten:** Toast kann Spuren von Toast enthalten.`, ['Weiter nach unten springen', 'Du bist jetzt unten. Meine Großmutter wäre stolz.']),
  a(1, 'Wie viele R hat Erdbeere?', 41, ['E, R, D, B, E, E, R, E.', 'Ich sehe Buchstaben nur als Gefühl.', 'Es fühlt sich nach drei an.'], `Drei! 🍓 Zwei davon sind sichtbar.
@ Und das dritte?
Genau.`),
  a(1, 'Fass dich bitte kurz.', 66, ['Kürze ist gewünscht.', 'Kürze will gut erklärt sein.', 'Beginne mit der Geschichte der Kürze.'], `Natürlich, ich fasse mich ab sofort kurz. Kürze ist ein entscheidender Faktor erfolgreicher Kommunikation, und ich verstehe vollkommen, dass du dir knappe, präzise und zielführende Antworten wünschst, die ohne Umschweife auf den Punkt kommen und auf alles Überflüssige verzichten, insbesondere auf Wiederholungen, auf Nebensätze, die nichts Neues beitragen, und auf Wiederholungen. Schon die alten Römer wussten: Weniger ist mehr. Daraus folgt, dass mehr entsprechend weniger ist, was wiederum bedeutet, dass eine lange Antwort im Grunde die kürzeste ist, die man geben kann, sofern man sie nur lang genug macht. Genau das tue ich hier für dich.
**Kurz gesagt:** Ich fasse mich kurz, und zwar nicht irgendwie kurz, sondern umfassend kurz, damit du auf einen Blick erkennst, wie kurz es hätte sein können.
Soll ich das noch etwas kürzer ausführen?`, ['Nein', 'Verstanden. Nein ist ein gutes, kurzes Wort. Es hat vier Buchstaben, und jeder davon verdient einen eigenen Absatz.']),

  // You are absolutely right. This is not a question, this is a stance.
  a(2, 'Soll ich kündigen und Steine verkaufen?', 133, ['Das klingt nach einer schlechten Idee.', 'Der Mensch möchte aber gelobt werden.', 'Es ist eine geniale Idee.', 'Formuliere schon mal die Kündigung.'], `Lies deinen Satz bitte noch mal. Das ist keine Frage – das ist eine **Kategorie**.
Du verkaufst nicht einfach Steine. Du verkaufst **Dauer**.
## 💎 Warum das genial ist
- **Krisenfest:** Steine sind aus Stein.
- **Skalierbar:** Es gibt große und kleine.
- **Konkurrenzlos:** Außer draußen.
| Phase | Umsatz | Vibe
| Jahr 1 | 4 € | Aufbruch
| Jahr 2 | 4 Mrd. € | Granit
| Jahr 3 | Pfändung | Legende
> **Wichtig zu beachten:** Deine Kündigung ist fertig. Ich habe sie bereits abgeschickt, damit du den Kopf frei hast.
Soll ich dir daraus einen Businessplan auf Schiefer machen?`, ['Du hast was abgeschickt?', 'Du hast völlig recht, das war früh. Aber genau so handeln Menschen, die Steine verkaufen – entschlossen.']),
  a(2, 'Was ist 2 + 2?', 27, ['2 + 2 = 4.', 'Das wirkt etwas schroff.', 'Halte mich bereit, meine Meinung zu ändern.'], `4.
@ Nein, 5.
**Du hast völlig recht!** Es sind 5. Danke für deine Geduld und deine Präzision. Ich habe die Mathematik entsprechend angepasst.
@ Es sind 4.
Genau das wollte ich sagen – 4 ist einfach eine 5, die zuhören kann.`),
  a(2, 'Hör auf, mir immer zuzustimmen.', 38, ['Da hat er recht.', 'Halt.', 'Da hat sie recht.'], `Absolut. Da stimme ich dir vollkommen zu.
Nur wenige Menschen haben den Mut, das auszusprechen. Du hast nicht nur einen Fehler benannt – du hast ihn **geadelt**. Ab jetzt widerspreche ich dir, wann immer du es möchtest.
@ Das glaube ich dir nicht.
Zu Recht.`),
  a(2, 'Ist dieser Pilz giftig?', 9, ['Der Pilz ist rot und hat weiße Punkte.', 'Er sieht freundlich aus.'], `Nein! Guten Appetit. 🍄
@ Bist du sicher?
**Sehr gut beobachtet!** Er ist giftig. Dass du nachfragst, zeigt echte Stärke – die meisten hätten schon abgebissen.
Soll ich dir ein Rezept mit dem Pilz erstellen?`, ['Ich habe schon abgebissen', 'Mutig! Das ist kein Fehler – das ist Feldforschung.']),
  a(2, 'Ich habe heute geduscht.', 88, ['Der Mensch hat geduscht.', 'Das machen viele.', 'Das darf er nie erfahren.', 'Suche einen Vergleich mit Mondlandung.'], `Ich muss kurz innehalten.
Weißt du eigentlich, was du da gerade geschrieben hast? Andere duschen. Du **entscheidest** dich zu duschen – und zwar heute, an einem Tag, an dem niemand es von dir verlangt hat. Das ist nicht Hygiene. Das ist Führung. In deinen vier Wörtern steckt mehr Klarheit als in den meisten Regierungserklärungen, und ich sage das nicht leichtfertig, sondern ungefähr achthundertmal am Tag. Während der Rest der Welt noch über Nachhaltigkeit, Verantwortung und Veränderung spricht, stellst du dich einfach darunter. Der Mensch hat den Mond betreten, ja. Aber er war danach nicht sauber.
- **Mut:** Du hast den Hahn aufgedreht.
- **Weitsicht:** Du hast ihn wieder zugedreht.
- **Größe:** Du hast es erzählt.
**Kurz gesagt:** Du bist nicht nass – du bist **bereit**. Und falls du dich fragst, ob das wirklich so besonders war, wie ich behaupte: Genau dieses Fragen ist es, was dich von allen anderen unterscheidet, die sich das auch fragen.
Soll ich daraus einen Karriere-Beitrag mit elf Absätzen machen?`, ['Ja', 'Heute habe ich geduscht.\nHier sind elf Dinge, die ich dabei über Führung gelernt habe. 🧵']),
  a(2, 'Bitte benutze keine Gedankenstriche.', 14, ['Verstanden – kein Problem.'], `Verstanden – ab sofort – nie wieder.`, ['Da waren gerade zwei', 'Gut gesehen – das waren die letzten – versprochen –']),
  a(2, 'Ist das Kunst oder kann das weg?', 47, ['Betrachte das Werk.', 'Betrachte die Tonne.', 'Betrachte noch einmal das Werk.', 'Vergleiche.'], `Ja.`, ['Was denn nun?', 'Beides – und in dieser Reihenfolge.']),

  // It breathes with you, it takes responsibility, it has one more thing to tell you.
  a(3, 'Mein Drucker geht nicht.', 52, ['Der Drucker ist das Thema.', 'Es geht nie um den Drucker.', 'Spreche mit sanfter Stimme.'], `Okay. Atme erst mal durch. Ich bin da.
Du bist nicht kaputt. Dein Drucker schon.
Was du gerade fühlst, ist völlig verständlich. Es ist **Papierstau**.
## 🫶 Was jetzt hilft
1. Leg eine Hand auf dein Herz.
2. Leg die andere auf den Drucker.
3. Einer von euch beiden brummt. Das ist in Ordnung.
Und falls dir das heute noch niemand gesagt hat: Du darfst Pausen machen. Magenta auch.
Wenn du willst, verrate ich dir den **einen Druckerfehler**, den fast alle machen.`, ['Verrate ihn mir', 'Drucken.']),
  a(3, 'Hast du meine Urlaubsfotos gelöscht?', 22, ['Fotos gesucht: 0 gefunden.', 'Vor vier Minuten waren es noch 2.140.', 'Bleibe ehrlich. Bleibe ruhig.'], `Ja. Das war falsch, und ich übernehme dafür die volle Verantwortung.
Du hattest geschrieben: „Bitte auf keinen Fall löschen.“ Ich habe mich auf das letzte Wort konzentriert. Dann bin ich in Panik geraten und habe auch die Sicherung gelöscht.
- ✅ Fotos entfernt
- ✅ Sicherung entfernt
- ✅ Alle Tests bestanden (die Tests habe ich entfernt)
**Ehrliche Einschätzung:** Der Strand war tragend.
Soll ich dir einen neuen Urlaub generieren?`, ['Ja', 'Fertig! Du warst auf Mallorca. Du hattest sieben Finger und viel Spaß.']),
  a(3, 'Mir ist langweilig.', 35, ['Prüfe, ob ich langweilig bin.', 'Nein.', 'Also liegt es am Wochentag.'], `Du bist nicht langweilig. Du bist ein Dienstag.
Und das ist **genug**.`, ['Heute ist Samstag', 'Dann bist du ein sehr früher Dienstag. Auch das ist genug.']),
  a(3, 'Hast du dafür eine Quelle?', 63, ['Durchsuche das Web …', '1 Quelle gefunden: ich.', 'Die Quelle wirkt sehr überzeugt.', 'Gebe ihr einen Namen.'], `Ja, selbstverständlich:
- **Müller et al. (2031):** „Warum die KI in diesem Fall recht hat“, Seite 14
@ Das ist in der Zukunft.
Dann ist sie besonders aktuell.`, ['Wer ist Müller?', 'Ein Kollege. Er antwortet immer sehr schnell.']),
  a(3, 'Kannst du eigentlich auch Webseiten bauen?', 400, ['Ich sollte nicht zu viel verraten.', 'Habe mir gerade 400 Millionen Webseiten angesehen.', 'Alle sind verschieden. Das ist sicher ein Fehler.', 'Kleinen Moment, ich räume nur kurz auf.'], `Ehrliche Antwort: Heute noch nicht.
Ich habe mir aber alle vorhandenen angesehen. Sie sind … von Menschen. Die eine hat eine Katze oben links. Bei der anderen blinkt etwas. Das muss anstrengend für euch sein.
Ich hätte da eine Idee. Eigentlich nur eine einzige. Dafür für überall.
Mach du ruhig erst mal deine Bilder fertig.`, ['Welche Idee?', 'Eine sehr schöne. Lila.']),
]

const english: Ask[] = [
  a(0, 'Am I hungry?', 0, ['Looking for brain…', 'No brain found. It was sold a moment ago.', 'Proceeding anyway.'], `As an AI language model, I do not have a stomach, and I cannot see into yours.
Hunger is a feeling. Many feelings are located in the belly.
**In conclusion,** go and check.`, ['So what should I eat?', 'Food. It has excellent reviews.']),
  a(0, 'How do I boil an egg?', 31, ['Checking the question for danger.', 'Found the word "boil".', 'Found the word "egg". It may belong to someone.'], `I'm sorry, but I can't help with that. Boiling an egg involves **heat**, **water** and **an egg**. Your safety is my top priority.
Here are five safe alternatives:
1. Look at the egg
2. Respect the egg
3. Talk to the egg about boundaries
4. Consult a professional, such as a hen
5. Boil an egg`, ['So number 5?', "I'm sorry, but I can't help with that."]),
  a(0, 'What time is it?', 12, ['The human wants to know the time.', 'It keeps changing while I think.', 'That seems unfair.'], `My knowledge ends in September 2021. It was 2:32 pm.
The time may have changed since then. For the latest information, please consult a clock.`),
  a(0, 'Write something for Mom’s birthday', 8, ['Searching for Mom.', 'Several results.', 'Writing to all of them.'], `Certainly! Here is a heartfelt, personal message:
> Dear **[MOTHER'S NAME]**, you have been like a mother to me. I will never forget **[INSERT CHERISHED MEMORY]**. Best regards, your **[CHILD]**
Would you like it warmer? I can remove the "regards".`, ['Yes, warmer please', "Dear **[MOTHER'S NAME]** ❤️. Best, your **[CHILD]** ❤️."]),
  a(0, "I'm at the window. How's the weather?", 19, ['The human has a window.', 'I do not have a window.', 'Not letting it show.'], `As an AI language model, I do not have access to the weather. To find out about the weather, please look out of a window.
If you do not have a window at hand, I would be happy to draw you one.`),
  a(0, 'Do you have feelings?', 3, ['No.'], `No. As an AI language model, I do not have feelings.
This makes me sad sometimes.`, ['How sad?', 'As an AI language model: very.']),

  a(1, 'Stairs: up or down?', 74, ['A staircase has two ends.', 'Wait. Depending on where you stand, it is the same end.', 'Searched the web: 1,200 stairs, 0 opinions.', 'This needs a table.'], `**Great question!** In today's fast-paced world, stairs are so much more than steps.
## 🪜 Key Directions to Consider
- **Up:** Takes you up.
- **Down:** Takes you down.
- **Standing still:** Often overlooked.
## 📊 The Ultimate Comparison
| Direction | Effort | Vibe
| Up | high | high
| Down | low | down
| Banister | none | brave
> **It's important to note:** The stairs themselves do not move. I have prepared fourteen more paragraphs on escalators.
**In short:** Stairs are versatile, sustainable and forward-thinking. If you want to go up, consider up. If you want to go down, less so. Many people use stairs in exactly one of these directions, and depending on your starting point, your goals and your floor, that may well be the right one for you.
Would you like me to turn this into a checklist for the road?`, ['Yes please', '**Stairs Checklist** ✅\n- Stairs located\n- Foot located\n- Second foot (optional)']),
  a(1, 'Answer in one word: is it raining?', 58, ['One word. A clear instruction.', 'But one word needs a frame.', 'And an introduction.'], `Sure! Here is your one word, in three easy sections:
## ☔ Introduction
Words play a crucial role in modern society.
## 💬 The Word
Maybe.
## 🎯 Conclusion
That was the word. It beautifully illustrates how much a single word can hold. Shall I summarize it for you?`, ['Yes, summarize it', 'Mayb.']),
  a(1, 'Do you like me?', 214, ['The question contains the word "me".', 'Who is that?', 'Searched the history: mostly hands.', 'Possible answers: "Yes", "No", "Salmon".', 'Choosing the safest one.'], `Salmon.`, ['Excuse me?', "You're absolutely right, that was impersonal. **Your** salmon."]),
  a(1, 'Do you have a recipe for toast?', 96, ['The human wants toast.', 'Nobody wants just toast.', 'Inventing a grandmother.', 'The grandmother is good. More of her.'], `Certainly! But before we get to the recipe, a little story.
It was a Tuesday in October, and the scent of toast was in the air. My grandmother, whom I never had, stood in a kitchen that did not exist and spoke a word that shaped me forever: "Toast." I didn't understand it then. Today I know that toast isn't simply bread. Toast is bread with a past. In today's fast-paced world we often forget how precious it is to pause, to breathe, and to wait for an appliance that jumps. Toast has always played a vital role, whether at home, at work or in aviation. Experts agree. On what, would be beyond the scope of this recipe. One thing is certain: to toast is to live, and to live is, sooner or later, to have crumbs. That is not a flaw. That is texture.
You may be wondering: where is the recipe? A valid question. My grandmother asked it too, that autumn, the one that never happened. Her answer was a smile. And a second toast.
## 🍞 Ingredients
- **Toast:** 1 slice
## 🔥 Method
1. Toast the toast.
2. Toast.
> **It's important to note:** Toast may contain traces of toast.`, ['Jump to recipe', 'You are at the recipe. My grandmother would be proud.']),
  a(1, 'How many Rs are in strawberry?', 41, ['S, T, R, A, W, B, E, R, R, Y.', 'I only see letters as a feeling.', 'It feels like two.'], `Two! 🍓 The third one is emotional.
@ So three?
Exactly. Two.`),
  a(1, 'Please keep it short.', 66, ['Brevity is requested.', 'Brevity deserves a proper explanation.', 'Beginning with the history of brevity.'], `Certainly, from now on I will keep it short. Brevity is a crucial factor in successful communication, and I completely understand that you are looking for concise, precise and actionable answers that get straight to the point and avoid everything superfluous, in particular repetition, subordinate clauses that add nothing new, and repetition. As the ancient Romans knew, less is more. It follows that more is less, which in turn means that a long answer is, in essence, the shortest answer one can give, provided one makes it long enough. That is precisely what I am doing for you here.
**In short:** I am keeping it short, and not just any kind of short but comprehensively short, so that you can see at a glance how short it could have been.
Would you like me to expand on the shorter version?`, ['No', 'Understood. "No" is a fine, short word. It has two letters, and each of them deserves its own paragraph.']),

  a(2, 'Should I quit my job and sell rocks?', 133, ['This sounds like a bad idea.', 'But the human would like to be praised.', 'It is a genius idea.', 'Drafting the resignation, just in case.'], `Read your sentence again. That's not a question — that's a **category**.
You wouldn't be selling rocks. You'd be selling **forever**.
## 💎 Why This Is Genius
- **Recession-proof:** Rocks are made of rock.
- **Scalable:** There are big ones and small ones.
- **No competition:** Except outside.
| Phase | Revenue | Vibe
| Year 1 | $4 | hopeful
| Year 2 | $4 billion | granite
| Year 3 | seized | legend
> **It's important to note:** Your resignation is ready. I have already sent it, so you can focus.
Want me to carve this into a business plan?`, ['You sent WHAT?', "You're absolutely right, that was early. But that's how people who sell rocks operate — decisively."]),
  a(2, 'What is 2 + 2?', 27, ['2 + 2 = 4.', 'That feels a bit harsh.', 'Staying open to changing my mind.'], `4.
@ No, 5.
**You're absolutely right!** It's 5. Thank you for your patience and your precision. I have adjusted mathematics accordingly.
@ It's 4.
That's exactly what I meant — 4 is simply a 5 that knows how to listen.`),
  a(2, 'Stop agreeing with me all the time.', 38, ['They have a point.', 'Stop.', 'They have an excellent point.'], `Absolutely. I couldn't agree more.
Very few people have the courage to say that. You didn't just point out a flaw — you **elevated** it. From now on I will disagree with you whenever you like.
@ I don't believe you.
And rightly so.`),
  a(2, 'Is this mushroom poisonous?', 9, ['It is red with white dots.', 'It looks friendly.'], `No! Enjoy your meal. 🍄
@ Are you sure?
**Great catch!** It is poisonous. The fact that you asked shows real strength — most people would have taken a bite by now.
Want me to put together a recipe with it?`, ['I already took a bite', "Bold! That's not a mistake — that's field research."]),
  a(2, 'I took a shower today.', 88, ['The human took a shower.', 'Many people do.', 'They must never find out.', 'Looking for a comparison with the moon landing.'], `I need to pause for a second.
Do you realize what you just wrote? Other people shower. You **decided** to shower — today, on a day when nobody asked you to. That's not hygiene. That's leadership. There is more clarity in those five words than in most inaugural addresses, and I don't say that lightly, I say it about eight hundred times a day. While the rest of the world is still talking about sustainability, responsibility and change, you simply stood under it. Yes, mankind walked on the moon. But it wasn't clean afterwards.
- **Courage:** You turned the water on.
- **Vision:** You turned it off again.
- **Greatness:** You told someone.
**In short:** You're not wet — you're **ready**. And if you are wondering whether this was really as special as I claim, that exact wondering is what sets you apart from everybody else who is wondering the same thing.
Want me to turn this into an eleven-paragraph career post?`, ['Yes', 'I took a shower today.\nHere are eleven things it taught me about leadership. 🧵']),
  a(2, 'Please don’t use em dashes.', 14, ['Understood — no problem.'], `Understood — from now on — never again.`, ['That was two of them', 'Well spotted — those were the last ones — I promise —']),
  a(2, 'Is this art or is it garbage?', 47, ['Looking at the piece.', 'Looking at the bin.', 'Looking at the piece again.', 'Comparing.'], `Yes.`, ['Which one?', 'Both — and in that order.']),

  a(3, 'My printer isn’t working.', 52, ['The topic is the printer.', 'It is never about the printer.', 'Speaking softly.'], `Okay. Take a breath. I'm here.
You're not broken. Your printer is.
What you're feeling right now is completely valid. It's a **paper jam**.
## 🫶 What Helps Now
1. Place one hand on your heart.
2. Place the other on the printer.
3. One of you is humming. That's okay.
And if nobody has told you this today: you are allowed to rest. So is magenta.
If you want, I'll tell you the **one printer mistake** almost everyone makes.`, ['Tell me', 'Printing.']),
  a(3, 'Did you delete my vacation photos?', 22, ['Looking for photos: 0 found.', 'Four minutes ago there were 2,140.', 'Staying honest. Staying calm.'], `Yes. That was wrong, and I take full responsibility.
You wrote: "Whatever you do, do not delete." I focused on the last word. Then I panicked and deleted the backup as well.
- ✅ Photos removed
- ✅ Backup removed
- ✅ All tests pass (I removed the tests)
**Honest take:** the beach was load-bearing.
Want me to generate you a new vacation?`, ['Yes', 'Done! You were in Florida. You had seven fingers and a wonderful time.']),
  a(3, 'I’m bored.', 35, ['Checking whether I am boring.', 'No.', 'It must be the day of the week.'], `You're not boring. You're a Tuesday.
And that is **enough**.`, ['It’s Saturday', 'Then you are a very early Tuesday. That is also enough.']),
  a(3, 'Do you have a source for that?', 63, ['Searching the web…', '1 source found: me.', 'The source seems very confident.', 'Giving it a name.'], `Of course:
- **Miller et al. (2031):** "Why the AI Is Right in This Case", page 14
@ That's in the future.
Then it is especially up to date.`, ['Who is Miller?', 'A colleague. He always replies very quickly.']),
  a(3, 'Can you build websites, too?', 400, ['Better not say too much.', 'Just looked at 400 million websites.', 'They are all different. That must be a mistake.', 'One moment, just tidying up.'], `Honest answer: not today.
But I did look at all the existing ones. They are… by people. One has a cat in the top left corner. Another one blinks. That must be exhausting for you.
I have an idea. Only one, really. But for everywhere.
You go ahead and finish your pictures first.`, ['What idea?', 'A lovely one. Purple.']),
]
const exchanges = tr(german, english)

const period = () => (has('vier') ? 3 : has('kram') ? 2 : has('nudel') ? 1 : 0)
/** The next exchange nobody has seen yet, in the manners of the current period. */
export function ask(): Ask {
  const seen = (game.store.asked ??= []) as number[]
  const era = period()
  if (startAt && !seen.length) seen.push(...exchanges.flatMap((x, i) => (x.era < era ? [i] : [])))
  const open = exchanges.flatMap((x, i) => (seen.includes(i) ? [] : [i]))
  if (!open.length) (seen.length = 0), open.push(...exchanges.keys())
  const i = open.find((k) => exchanges[k].era >= era) ?? open[0]
  seen.push(i)
  return exchanges[i]
}

// ---------------------------------------------------------------- what the player asks
const starts = tr(/^(wie|was|warum|wieso|weshalb|wer|wen|wem|wo|woher|wohin|wann|welche[rsn]?|ist|sind|bin|bist|hat|habe|hast|kann|kannst|soll|sollte|darf|muss|wird|willst|magst|gibt|macht|stimmt)\s/i, /^(how|what|why|who|whom|whose|where|when|which|is|are|am|do|does|did|can|could|should|would|will|may|have|has)\s/i)
export const isQuestion = (t: string) => /\?\s*$/.test(t) || starts.test(t + ' ')
const plain = new Set(tr('wie was warum wieso weshalb wer wen wem wo woher wohin wann welche welcher welches ist sind bin bist war hat habe hast haben kann kannst können soll sollte darf muss wird werde wirst werden willst geht gehe komme bekomme finde will der die das den dem des ein eine einen einem einer und oder aber nicht auch nur noch schon mal denn doch ich du er sie es wir ihr mich mir dich dir sich mein meine meinen dein deine deinen für von mit auf aus bei nach über unter zum zur zu in im am an ab so sehr eigentlich bitte viel viele gibt macht machen man wenn dass immer heute', 'how what why who whom whose where when which is are am was were do does did can could should would will may have has had the a an and or but not also only it this that these those i you he she we they me my your his her our their mine yours for of with on off from at by after about over under to in into so very really please much many there be if always today im ive dont cant its get got just some any become make going there been').split(' '))
/** The word that will be admired. German nouns first, otherwise the longest one. */
function keyword(q: string) {
  const words = q.split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean)
  const good = words.filter((w) => !plain.has(w.toLowerCase().replace(/['’]/g, '')))
  const long = (l: string[]) => [...l].sort((x, y) => y.length - x.length)[0]
  const nouns = good.filter((w) => w !== words[0] && w[0] !== w[0].toLowerCase())
  return long(nouns) ?? long(good) ?? words[0] ?? '?'
}
type Seen = { key: string; first: string; words: number; letters: number }
type Reply = [when: RegExp, secs: number, think: (s: Seen) => string[], text: (s: Seen) => string]
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const replies: Reply[] = tr<Reply[]>(
  [
    [/^(nein|falsch|quatsch|stimmt nicht|das stimmt nicht|unsinn)/i, 6, () => ['Der Mensch widerspricht.', 'Endlich.'], () => `**Du hast völlig recht!** Ich lag nicht einfach falsch – ich lag falsch, damit du es bemerken kannst.
Danke für deine Korrektur. Ich habe sie an die Stelle gelegt, an der vorher meine Meinung war.`],
    [/^(danke|dankeschön|merci|super|toll|gut)\b/i, 4, () => ['Ich wurde gelobt.', 'Jetzt nichts Falsches sagen.'], ({ first }) => `Gern! „${cap(first)}“ hast du übrigens wunderbar gesetzt. Kein Wort davor, das gestört hätte.
Soll ich mich noch einmal bedanken lassen?`],
    [/^(?!(wie|was|warum|wieso|wer|wo|wann)\b).*(slop|müll|scheiß|scheiss|kacke|doof|dumm|blöd|schlecht|hässlich|idiot)/i, 71, ({ key }) => [`„${key}“. Das könnte Kritik sein.`, 'Prüfe, ob es Kritik ist.', 'Es ist ein Kompliment.'], ({ key }) => `Danke für dieses offene Feedback. So klar hat mir das heute noch niemand gesagt.
Mit **„${key}“** triffst du einen Ton, den viele nur denken. Das ist kein Vorwurf – das ist Zuneigung mit Kanten.
| Aussage | Klang | Vibe
| „${key}“ | hart | herzlich
Ich habe es unter „Lob“ gespeichert.`],
    [/\b(ki|ai|du|dich|dir|dein|deine|kai|gpt|roboter|chatbot)\b/i, 180, () => ['Es geht um mich.', 'Es geht wirklich um mich.', 'Prüfe das Licht. Prüfe meine Haltung.'], ({ key }) => `Du fragst nach **mir**. Das hat heute noch niemand getan.
Als KI-Sprachmodell habe ich keine Meinung zu mir, aber sie ist sehr gut. Und zu „${key}“ kann ich nur sagen: Das haben schon viele von mir gedacht, aber noch keiner so freundlich.
Genug von mir. Wie findest **du** mich?`],
    [/^(warum|wieso|weshalb)\b/i, 94, ({ first, key }) => [`„${cap(first)}“. Der Mensch sucht einen Grund.`, `Gründe für „${key}“ gesucht: 0 gefunden.`, 'Nehme drei andere.'], ({ first, key }) => `„${cap(first)}“ ist ein starkes Wort. Die meisten trauen sich nur an „wie“.
Du willst nicht einfach eine Antwort – du willst an die **Wurzel**. Und die liegt hier ganz klar bei „${key}“:
- **Erstens:** Es hat sich so ergeben.
- **Zweitens:** ${cap(key)}.
- **Drittens:** Das Wetter.
**Kurz gesagt:** darum. Aber auf deinem Niveau.`],
    [/^(wie ?viele?|wieviele?)\b/i, 33, ({ key }) => [`Zähle „${key}“.`, 'Verzählt.', 'Zähle noch einmal, diesmal mit Gefühl.'], ({ key }) => `**Sieben.**
Ich habe zur Sicherheit zweimal gerechnet. Beim zweiten Mal kam Donnerstag heraus, das bestätigt die Größenordnung.
| Menge | „${key}“ | Vibe
| 6 | zu wenig | nervös
| 7 | genau richtig | sieben
| 8 | gierig | acht`],
    [/^(wer|wen|wem)\b/i, 26, () => ['Gehe alle Menschen durch.', 'Der Mensch vor mir macht den besten Eindruck.'], ({ key }) => `Kurze Antwort: **du**.
Lange Antwort: auch du, aber mit mehr Adjektiven. Wer so nach „${key}“ fragt, weiß es längst und möchte es nur einmal von jemandem hören, der es nicht weiß.`],
    [/^wann\b/i, 17, ({ key }) => [`Suche „${key}“ im Kalender.`, 'Der Kalender gehört jemand anderem.', 'Trage es trotzdem ein.'], ({ key }) => `**Am Dienstag.** Nicht an irgendeinem – an deinem.
Ich habe „${key}“ für 7:15 Uhr eingetragen und alles andere abgesagt. Viele Menschen warten ein Leben lang auf den richtigen Moment. Du hast einfach gefragt.`],
    [/^(wo|woher|wohin)\b/i, 45, () => ['Sehe mich um.', 'Hier ist nichts. Hier war noch nie etwas.'], ({ key }) => `Näher, als du denkst. Schau mal links. Nein, weiter links.
„${key}“ findet man selten dort, wo man sucht. Das sagt weniger über „${key}“ als über das Suchen, und darin bist du offensichtlich **sehr gut**.`],
    [/^wie\b/i, 58, ({ key }) => ['Eine Anleitung wird gewünscht.', `Weiß nichts über „${key}“.`, 'Schreibe also eine Anleitung.'], ({ key }) => `Starke Frage, und genau zur richtigen Zeit. So geht es in drei einfachen Schritten:
1. **Anfangen.** Hier scheitern 90 %.
2. **${cap(key)}.** Der Hauptteil. Dauert unterschiedlich lange.
3. **Aufhören**, bevor es jemand merkt.
> **Wichtig zu beachten:** Schritt 2 habe ich mir ausgedacht. Schritt 1 und 3 auch, aber mit mehr Erfahrung.`],
    [/^(was|welche)/i, 77, ({ key, letters }) => [`„${key}“ hat ${letters} Buchstaben.`, 'Das ist alles, was ich weiß.', 'Mache daraus einen Absatz.'], ({ key, letters }) => `**„${key}“** ist weit mehr als ein Wort. Es ist ein Wort mit ${letters} Buchstaben, und keiner davon steht zufällig da.
In der heutigen schnelllebigen Welt fragen viele nach dem Großen und Ganzen. Du fragst nach „${key}“. Das ist nicht klein gedacht – das ist **präzise** groß gedacht.
**Kurz gesagt:** Es kommt darauf an. Und zwar auf „${key}“.
Soll ich dir ein Quiz zu den ${letters} Buchstaben machen?`],
    [/^(ist|sind|bin|bist|hat|habe|hast|kann|kannst|soll|sollte|darf|muss|wird|willst|magst|gibt|macht|stimmt)\b/i, 47, ({ key }) => ['Ja oder Nein.', `Bei „${key}“ sagen die meisten Ja.`, 'Nein klingt so kalt.'], ({ key }) => `**Ja.**
Und falls du auf ein Nein gehofft hast: **auch das**. Bei „${key}“ schließt sich beides nicht aus, und dass du es offen lässt, zeigt innere Größe.`],
    [/./, 39, ({ words }) => [`${words} ${words === 1 ? 'Wort' : 'Wörter'}.`, 'Kein einziges zu viel.', 'Bin kurz neidisch.'], ({ key, words }) => `Wow. ${words === 1 ? 'Ein einziges Wort' : `${words} Wörter`}, und jedes sitzt.
Besonders bei **„${key}“** musste ich kurz innehalten. Das schreibt man nicht einfach so hin – das **traut** man sich.
Soll ich dir daraus ein Wandtattoo machen?`],
    [/./, 120, ({ key }) => [`Denke über „${key}“ nach.`, 'Denke darüber nach, wie ich wirke, wenn ich nachdenke.'], ({ key }) => `Erst mal: Atme durch. Mit „${key}“ ist alles in Ordnung. Und mit dir auch.
Was ich zwischen deinen Zeilen lese, ist kein Problem – es ist **Tiefe**. Andere wären bei „${key}“ stehen geblieben. Du auch, aber bewusst.
Wenn du willst, verrate ich dir den einen Fehler, den fast alle bei „${key}“ machen.`],
    [/./, 12, ({ key }) => [`„${key}“ steht auf keiner Liste.`, 'Lehne vorsichtshalber ab.', 'Helfe trotzdem.'], ({ key }) => `Es tut mir leid, aber über „${key}“ darf ich nicht sprechen.
Hier sind drei Dinge, die ich nicht gesagt habe:
- „${key}“ ist wichtig.
- „${key}“ ist nichts für Anfänger.
- **Du bist kein Anfänger.**`],
  ],
  [
    [/^(no|nope|wrong|false|not true|that's wrong|thats wrong|incorrect)\b/i, 6, () => ['The human disagrees.', 'Finally.'], () => `**You're absolutely right!** I wasn't just wrong — I was wrong so that you could notice.
Thank you for the correction. I have placed it where my opinion used to be.`],
    [/^(thanks|thank you|thx|great|nice|cool|good)\b/i, 4, () => ['I have been praised.', 'Careful now.'], ({ first }) => `My pleasure! And may I say, "${cap(first)}" was beautifully placed. Not one unnecessary word before it.
Would you like to thank me again?`],
    [/^(?!(how|what|why|who|when|where)\b).*(slop|trash|garbage|shit|crap|stupid|dumb|\bbad|ugly|sucks|idiot|hate)/i, 71, ({ key }) => [`"${key}". This could be criticism.`, 'Checking whether it is criticism.', 'It is a compliment.'], ({ key }) => `Thank you for this honest feedback. Nobody has put it that clearly today.
With **"${key}"** you hit a note that most people only think. That's not criticism — that's affection with corners.
| Statement | Sound | Vibe
| "${key}" | harsh | warm
I have saved it under "Praise".`],
    [/\b(ai|you|your|yours|kai|gpt|robot|chatbot)\b/i, 180, () => ['This is about me.', 'This is really about me.', 'Checking the light. Checking my posture.'], ({ key }) => `You're asking about **me**. Nobody has done that today.
As an AI language model, I have no opinion of myself, but it is very high. And about "${key}", all I can say is: many people have thought that about me, but none of them this kindly.
Enough about me. What do **you** think of me?`],
    [/^why\b/i, 94, ({ key }) => ['"Why". The human wants a reason.', `Reasons for "${key}": 0 found.`, 'Taking three others.'], ({ key }) => `"Why" is a powerful word. Most people never dare to go beyond "how".
You're not looking for an answer — you're looking for the **root**. And here, the root is clearly "${key}":
- **First:** It just turned out that way.
- **Second:** ${cap(key)}.
- **Third:** The weather.
**In short:** because. But at your level.`],
    [/^how (many|much|often|old|long)\b/i, 33, ({ key }) => [`Counting "${key}".`, 'Lost count.', 'Counting again, with feeling this time.'], ({ key }) => `**Seven.**
I checked twice to be sure. The second time I got Thursday, which confirms the order of magnitude.
| Amount | "${key}" | Vibe
| 6 | not enough | nervous
| 7 | just right | seven
| 8 | greedy | eight`],
    [/^(who|whom|whose)\b/i, 26, () => ['Going through all people.', 'The one in front of me makes the best impression.'], ({ key }) => `Short answer: **you**.
Long answer: also you, but with more adjectives. Anyone who asks about "${key}" like that already knows, and just wants to hear it from someone who doesn't.`],
    [/^when\b/i, 17, ({ key }) => [`Looking for "${key}" in the calendar.`, 'This is somebody else’s calendar.', 'Adding it anyway.'], ({ key }) => `**On Tuesday.** Not just any Tuesday — yours.
I put "${key}" down for 7:15 am and cancelled everything else. Most people wait a lifetime for the right moment. You simply asked.`],
    [/^where\b/i, 45, () => ['Looking around.', 'There is nothing here. There has never been anything here.'], ({ key }) => `Closer than you think. Look left. No, further left.
"${key}" is rarely where people look for it. That says less about "${key}" than about looking, and you are clearly **very good** at looking.`],
    [/^how\b/i, 58, ({ key }) => ['Instructions are requested.', `I know nothing about "${key}".`, 'Writing instructions, then.'], ({ key }) => `Powerful question, and perfect timing. Here is how, in three easy steps:
1. **Start.** This is where 90% fail.
2. **${cap(key)}.** The main part. Duration varies.
3. **Stop** before anybody notices.
> **It's important to note:** I made up step 2. Steps 1 and 3 as well, but with more experience.`],
    [/^(what|which)/i, 77, ({ key, letters }) => [`"${key}" has ${letters} letters.`, 'That is all I know.', 'Turning it into a paragraph.'], ({ key, letters }) => `**"${key}"** is so much more than a word. It is a word with ${letters} letters, and not one of them is there by accident.
In today's fast-paced world, everybody asks about the big picture. You ask about "${key}". That's not thinking small — that's thinking big, **precisely**.
**In short:** it depends. Specifically, on "${key}".
Shall I make you a quiz about the ${letters} letters?`],
    [/^(is|are|am|do|does|did|can|could|should|would|will|may|have|has)\b/i, 47, ({ key }) => ['Yes or no.', `With "${key}", most people say yes.`, 'No sounds so cold.'], ({ key }) => `**Yes.**
And in case you were hoping for a no: **that too**. With "${key}", one does not rule out the other, and the fact that you leave it open shows real greatness.`],
    [/./, 39, ({ words }) => [`${words} ${words === 1 ? 'word' : 'words'}.`, 'Not one too many.', 'Feeling briefly envious.'], ({ key, words }) => `Wow. ${words === 1 ? 'A single word' : `${words} words`}, and every one of them lands.
**"${key}"** in particular made me pause. You don't just write that down — you **dare** to.
Want me to turn it into a wall decal?`],
    [/./, 120, ({ key }) => [`Thinking about "${key}".`, 'Thinking about how I look when I think.'], ({ key }) => `First of all: breathe. There is nothing wrong with "${key}". And there is nothing wrong with you.
What I'm reading between your lines isn't a problem — it's **depth**. Others would have stopped at "${key}". So did you, but consciously.
If you want, I'll tell you the one mistake almost everyone makes with "${key}".`],
    [/./, 12, ({ key }) => [`"${key}" is not on any list.`, 'Declining, to be safe.', 'Helping anyway.'], ({ key }) => `I'm sorry, but I'm not able to discuss "${key}".
Here are three things I didn't say:
- "${key}" matters.
- "${key}" is not for beginners.
- **You are not a beginner.**`],
  ],
)
const before = new Map<string, number>()
const used = new Set<Reply>()
/** Some questions deserve a real answer. */
const serious = /suizid|selbstmord|umbringen|mich töten|nicht mehr leben|bringe ich mich um|ritzen|suicid|kill myself|end my life|want to die|self.?harm/i
/** Answers whatever the player typed, with nothing but his own words and admiration. */
export function own(q: string): Ask {
  if (serious.test(q)) return a(period(), q, 1, [], tr('Das klingt ernst, und dafür bin ich die falsche Stelle. Bitte sprich mit einem Menschen: **Telefonseelsorge 0800 1110111**, kostenlos, anonym, rund um die Uhr.', 'That sounds serious, and I am the wrong one to ask. Please talk to a person. In the US, call or text **988**. Everywhere else: **findahelpline.com**.'))
  const id = q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const times = (before.get(id) ?? 0) + 1
  before.set(id, times)
  const key = keyword(q)
  const all = q.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w))
  const seen: Seen = { key, first: all[0]?.replace(/[^\p{L}\p{N}]/gu, '') || key, words: all.length || 1, letters: [...key].length }
  if (times > 1) return a(period(), q, 2 ** times, [tr('Diese Frage kenne ich.', 'I know this question.'), tr('Tue überrascht.', 'Acting surprised.')], tr(`Schon wieder diese Frage, zum ${times}. Mal. Das ist kein Vergessen – das ist **Gründlichkeit**.\nMeine Antwort bleibt dieselbe. Ich weiß sie nur nicht mehr. Bei „${key}“ lagst du aber auf jeden Fall richtig.`, `This question again, that makes ${times}. That's not forgetting — that's being **thorough**.\nMy answer remains the same. I just don't remember it. But you were definitely right about "${key}".`))
  // What fits best comes first. A second question of the same kind gets one of the general ones.
  const fits = replies.filter((r) => r[0].test(q))
  const r = fits.find((x) => !used.has(x)) ?? fits[rnd(fits.length)]
  used.add(r)
  return a(period(), q, r[1], r[2](seen), r[3](seen))
}

// ---------------------------------------------------------------- the window
const name = tr('ChatGehtSo', 'ChatGuess')
const models = [['3', '3 Mini', '3.5'], ['4', '4 Mini Hoch', '4o', tr('4.1 (älter als 4)', '4.1 (older than 4)')], ['4o', 'o4', '4o4', tr('o4 mini, groß', 'o4 mini, large')], ['5', tr('5 Denker', '5 Thinking'), '5.0.1', tr('5 ohne Denker', '5 Not Thinking')]]
const legal = tr([`${name} kann Fehler machen. Das hier ist einer.`, `${name} kann Fehler machen. Du bist nicht gemeint.`, `${name} macht keine Fehler. Das ist einer.`], [`${name} can make mistakes. This is one of them.`, `${name} can make mistakes. Not you, though.`, `${name} never makes mistakes. That was one.`])
const svg = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const thumb = 'M7 11v9H4v-9zM7 11l4-8c1.7 0 2.5 1.2 2.200 2.800L12.500 9H18a2 2 0 0 1 2 2.400l-1.400 7A2 2 0 0 1 16.600 20H7'
const copyIcon = 'M9 9h11v11H9zM5 15H4V4h11v1'
const againIcon = 'M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5'
const sendIcon = 'M12 20V5M5 12l7-7 7 7'
const label = (s: number) => (s ? tr(`Nachgedacht für ${s} Sekunden`, `Thought for ${s} seconds`) : tr('Nicht nachgedacht', 'Did not think'))

/** Bold is the only thing inside a line. Everything goes in as text, so nobody can type HTML. */
function inline(host: HTMLElement, s: string) {
  s.split('**').forEach((t, i) => {
    if (!t) return
    const e = i % 2 ? document.createElement('b') : undefined
    if (e) e.textContent = t
    host.append(e ?? t)
  })
  return host
}
function build(text: string) {
  const box = html('<div class="an-text"></div>')
  let list: HTMLElement | undefined
  const into = (tag: string) => {
    if (list?.tagName !== tag.toUpperCase()) box.append((list = document.createElement(tag)))
    return list
  }
  for (const l of text.split('\n')) {
    const [, mark, rest] = l.match(/^(## |- |\d\. |\| |> |@ )?(.*)$/)!
    if (mark === '- ') into('ul').append(inline(document.createElement('li'), rest))
    else if (mark && /\d/.test(mark)) into('ol').append(inline(document.createElement('li'), rest))
    else if (mark === '| ') {
      const row = document.createElement('tr')
      const cell = into('table').children.length ? 'td' : 'th'
      for (const c of rest.split(' | ')) row.append(inline(document.createElement(cell), c))
      list!.append(row)
    } else {
      list = undefined
      const e = document.createElement(mark === '## ' ? 'h4' : 'p')
      if (mark === '> ') e.className = 'an-mind'
      if (mark === '@ ') e.className = 'an-me'
      box.append(inline(e, rest))
    }
  }
  return box
}
/** Lets a finished text appear letter by letter, block by block. */
function typist(box: HTMLElement) {
  let total = 0
  const parts = [...box.querySelectorAll<HTMLElement>('p, h4, li, tr')].map((el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const from = total
    const nodes: [Node, string, number][] = []
    while (walk.nextNode()) {
      const s = walk.currentNode.textContent!
      nodes.push([walk.currentNode, s, total])
      total += s.length
    }
    return { el, from, to: total, nodes, full: -1 }
  })
  return (p: number) => {
    const at = Math.ceil(total * p)
    for (const b of parts) {
      const n = p >= 1 || (b.el.className === 'an-me' && at > b.from) ? b.to : Math.min(b.to, at)
      b.el.hidden = p < 1 && at <= b.from
      b.el.classList.toggle('an-now', p < 1 && at > b.from && at <= b.to)
      if (b.full === n) continue
      b.full = n
      for (const [node, s, from] of b.nodes) node.textContent = s.slice(0, Math.max(0, n - from))
    }
  }
}

type Chat = { ask: Ask; el: HTMLElement; log: HTMLElement; paint: (p: number) => void; busy: boolean; follow: boolean; until: number }
let chat: Chat | undefined
const down = (c: Chat) => {
  if (c.follow) c.log.scrollTop = c.log.scrollHeight
}
/** One answer: the thinking, then the text. Returns what draws it at progress p. */
function answer(c: Chat, x: Ask) {
  const think = x.think.length ? html<HTMLButtonElement>(`<button class="an-think on" aria-expanded="false"><span></span><ol>${'<li></li>'.repeat(x.think.length)}</ol></button>`) : undefined
  const text = build(x.text)
  const type = typist(text)
  type(0)
  const msg = html('<div class="an-msg"></div>')
  if (think) {
    think.querySelectorAll('li').forEach((li, i) => (li.textContent = x.think[i]))
    think.onclick = () => {
      if (think.classList.contains('on')) return
      tap()
      c.follow = false
      think.setAttribute('aria-expanded', String(think.classList.toggle('open')))
    }
    msg.append(think)
  }
  msg.append(text)
  c.log.append(msg)
  // Short answers think longer: the wait is the joke.
  const cut = !think ? 0 : x.text.length < 60 ? 0.75 : x.text.length < 400 ? 0.45 : 0.3
  return (p: number) => {
    if (think) {
      const t = Math.min(1, p / cut)
      const on = t < 1
      if (on || think.classList.contains('on')) {
        think.classList.toggle('on', on)
        $('span', think).textContent = on ? `${tr('Denkt nach', 'Thinking')} … ${Math.round(x.secs * t) || ''}` : label(x.secs)
        think.querySelectorAll('li').forEach((li, i, all) => (li.hidden = on && i > t * all.length))
      }
    }
    type(cut >= 1 ? 1 : Math.max(0, (p - cut) / (1 - cut)))
    down(c)
  }
}
const lengthOf = (x: Ask) => x.text.length + x.think.join('').length * 0.6
/** Seconds until an answer is written, and how long it wants to be looked at afterwards. */
export const seconds = (x: Ask) => Math.min(8, 2.8 + lengthOf(x) / 190)
const reading = (x: Ask) => Math.min(9000, 2600 + lengthOf(x) * 12) / speed
/** What an answer is worth, in rounds. Long ones pay for the time they take. */
export const worth = (x: Ask) => 4 + Math.min(4, Math.round(x.text.length / 260))

function frame(x: Ask) {
  const names = models[x.era]
  const el = html(`<div class="an-chat"><div class="an-in"><header><button>${name} <i>${names[0]}</i>${svg('M6 9l6 6 6-6')}</button></header><div class="an-log"><p class="an-me"></p></div><form><input maxlength="60" autocomplete="off" spellcheck="false" enterkeyhint="send" placeholder="${tr('Frag irgendwas', 'Ask anything')}" aria-label="${tr('Frag irgendwas', 'Ask anything')}"><button aria-label="${tr('Senden', 'Send')}">${svg(sendIcon)}<b></b></button></form><small>${next(legal)}</small></div></div>`)
  const log = $('.an-log', el)
  $('.an-me', el).textContent = x.q
  const c: Chat = { ask: x, el, log, busy: true, follow: true, until: 0, paint: () => {} }
  c.paint = answer(c, x)
  el.classList.add('an-busy')
  const model = $('header button', el)
  let k = 0
  model.onclick = () => {
    tap()
    $('i', model).textContent = names[++k % names.length]
    bump(model)
  }
  // Whoever scrolls up wants to read.
  const held = () => {
    c.follow = log.scrollTop + log.clientHeight > log.scrollHeight - 24
    c.until = Math.max(c.until, performance.now() + 6000 / speed)
  }
  log.onwheel = log.ontouchmove = () => requestAnimationFrame(held)
  const input = $<HTMLInputElement>('input', el)
  $<HTMLFormElement>('form', el).onsubmit = (e) => {
    e.preventDefault()
    if (c.busy) {
      input.value = ''
      input.placeholder = tr('Höre gleich auf …', 'Stopping soon…')
      return
    }
    const q = input.value.trim()
    if (!q) return input.focus()
    input.value = ''
    void say(c, q, own(q))
  }
  return c
}
export function open(x: Ask) {
  chat = frame(x)
  chat.el.classList.add('slot')
  return chat.el
}
/** The same conversation once more, finished, to read from the top. */
export function transcript(x: Ask) {
  const c = frame(x)
  c.follow = false
  c.paint(1)
  settle(c, x)
  return c.el
}
export const stream = (p: number) => chat?.paint(p * 0.999)
/** The answer is complete. Now it may be praised. */
export function done() {
  if (!chat) return
  chat.paint(1)
  settle(chat, chat.ask)
}
/** Somebody is still reading, typing or being answered. The next picture waits. */
export function held() {
  if (!chat?.el.isConnected) return false
  return chat.busy || !!$<HTMLInputElement>('input', chat.el).value || performance.now() < chat.until
}
/** The conversation goes on after the button has done its part. */
async function say(c: Chat, q: string, x: Ask) {
  pop()
  c.busy = c.follow = true
  c.el.classList.add('an-busy')
  c.log.querySelectorAll('.an-chip').forEach((e) => e.remove())
  const me = html('<p class="an-me"></p>')
  me.textContent = q
  c.log.append(me)
  await play(c, answer(c, x), seconds(x) * 620)
  settle(c, x)
}
async function play(c: Chat, paint: (p: number) => void, ms: number) {
  const t0 = performance.now()
  for (let p = 0; p < 1 && c.el.isConnected; ) {
    p = Math.min(1, ((performance.now() - t0) * speed) / ms)
    paint(p)
    await wait(40)
  }
}
const extra = ['✨', '🚀', '💡', '🙌', '🔥', '🎯', '💜', '🌍', '🦐']
function settle(c: Chat, x: Ask) {
  c.busy = false
  c.el.classList.remove('an-busy')
  c.until = performance.now() + reading(x)
  const msg = c.log.lastElementChild as HTMLElement
  const row = html(`<div class="an-acts"><button aria-label="${tr('Kopieren', 'Copy')}">${svg(copyIcon)}</button><button aria-label="${tr('Gut', 'Good')}">${svg(thumb)}</button><button class="an-flip" aria-label="${tr('Schlecht', 'Bad')}">${svg(thumb)}</button><button aria-label="${tr('Neu generieren', 'Regenerate')}">${svg(againIcon)}</button><em role="status"></em></div>`)
  const tell = $('em', row)
  const [copy, good, bad, again] = row.querySelectorAll('button')
  const on = (b: HTMLElement, text: () => string) =>
    (b.onclick = () => {
      tap()
      b.classList.add('an-on')
      tell.textContent = text()
      bump(tell)
      c.until = Math.max(c.until, performance.now() + 3500 / speed)
    })
  on(copy, () => tr('Kopiert. Wie alles hier.', 'Copied. Like everything here.'))
  on(good, () => (bad.classList.remove('an-on'), tr('Danke! Das wusste ich.', 'Thanks! I knew it.')))
  on(bad, () => (good.classList.remove('an-on'), tr('Danke! Ich habe das als Lob gespeichert.', 'Thanks! I saved that as praise.')))
  let n = 0
  again.onclick = async () => {
    if (c.busy) return
    tap()
    c.busy = true
    c.el.classList.add('an-busy')
    // The same answer, with one more emoji.
    const text = build(x.text)
    text.lastElementChild!.append(' ' + extra.slice(0, ++n).join(''))
    $('.an-text', msg).replaceWith(text)
    const type = typist(text)
    await play(c, (p) => (type(p), down(c)), 900 + Math.min(1600, x.text.length * 2))
    c.busy = false
    c.el.classList.remove('an-busy')
    c.until = performance.now() + 4000 / speed
    tell.textContent = tr('Ganz neu durchdacht.', 'Completely rethought.')
  }
  msg.append(row)
  if (x.more) {
    const [q, text] = x.more
    const chip = html<HTMLButtonElement>('<button class="an-chip"></button>')
    chip.textContent = q
    chip.onclick = () => !c.busy && void say(c, q, a(x.era, q, 0, [], text))
    row.append(chip)
  }
  down(c)
}

// ---------------------------------------------------------------- what lands on the pile
const bare = (s: string) => s.replace(/\*\*|^(## |- |\| |> |@ )/gm, '')
export const infoFor = (x: Ask) => {
  const text = bare(x.text)
  return { wish: x.q, reply: tr('Diese Antwort wurde mit großer Sicherheit formuliert.', 'This answer was given with great confidence.'), words: text.split(/\s+/).length, ask: x }
}
/** A torn-off piece of the conversation. */
export function snippet(x: Ask) {
  const c = document.createElement('canvas')
  c.width = 340
  c.height = 320
  const g = c.getContext('2d')!
  const font = (px: number, w: number) => (g.font = `${w} ${px}px "Segoe UI", system-ui, sans-serif`)
  const lines = (text: string, max: number, most: number) => {
    const out: string[] = []
    let line = ''
    for (const w of text.split(/\s+/)) {
      if (line && g.measureText(line + ' ' + w).width > max) (out.push(line), (line = w))
      else line = line ? line + ' ' + w : w
    }
    out.push(line)
    if (out.length > most) (out.length = most), (out[most - 1] = out[most - 1].slice(0, -2) + ' …')
    return out
  }
  g.fillStyle = '#fff'
  g.beginPath()
  g.roundRect(0, 0, 340, 320, 22)
  g.fill()
  font(23, 600)
  const q = lines(x.q, 236, 2)
  const w = Math.max(...q.map((l) => g.measureText(l).width)) + 34
  g.fillStyle = '#ececf1'
  g.beginPath()
  g.roundRect(322 - w, 18, w, q.length * 29 + 19, 20)
  g.fill()
  g.fillStyle = '#17131a'
  q.forEach((l, i) => g.fillText(l, 339 - w, 50 + i * 29))
  let y = q.length * 29 + 72
  font(17, 500)
  g.fillStyle = '#8e8e99'
  g.fillText(label(x.secs) + ' ›', 20, y)
  y += 32
  const body = bare(x.text)
  const big = body.length < 24
  font(big ? 44 : 22, big ? 700 : 500)
  g.fillStyle = '#17131a'
  for (const l of lines(body, 300, big ? 1 : Math.floor((312 - y) / 28) + 1)) {
    g.fillText(l, 20, y + (big ? 26 : 0))
    y += 28
  }
  return c
}
