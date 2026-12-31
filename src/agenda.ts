// The inbox follows progress within each era. A choice can be deferred and replayed.
export type Kind = 'network' | 'scene' | 'proof' | 'short' | 'viral' | 'release' | 'explain' | 'deal'
export type Beat = { era: number; at: number; kind: Kind; index: number; key: string }
const beats: Beat[] = []
function add(era: number, kind: Kind, ...points: number[]) {
  points.forEach((at, index) => beats.push({ era, kind, index, at, key: [era, kind, index].join('-') }))
}
for (let e = 1; e <= 5; e++) {
  add(
    e,
    'scene',
    ...(e === 1 ? [0.046, 0.36, 0.63, 0.88] : e === 5 ? [0.07, 0.26, 0.45, 0.69] : [0.06, 0.31, 0.59, 0.9]),
  )
  add(e, 'proof', e === 5 ? 0.78 : 0.49)
  add(e, 'deal', ...(e === 1 ? [0.22, 0.77] : e === 5 ? [0.17, 0.54] : [0.14, 0.42, 0.76]))
  if (e > 1) add(e, 'explain', e === 4 ? 0.86 : 0.68)
}
add(3, 'short', 0.21, 0.52, 0.83)
add(4, 'viral', 0.02, 0.19, 0.34, 0.54, 0.67, 0.95)
add(4, 'network', 0.255, 0.81)
add(5, 'network', 0.21)
add(3, 'release', 0.37)
add(4, 'release', 0.61)
add(5, 'release', 0.37)
export const agenda = beats.sort((a, b) => a.era - b.era || a.at - b.at)

// Headline, proposition, two choices, two consequences. The choices change either
// the number of copies sold or the audience for the next set of manual posts.
type Deal = [string, string, string, string, string, string]
export const deals: Record<'de' | 'en', Deal[][]> = {
  de: [
    [
      [
        'Bild korrigieren?',
        'Eine Person hat das fünfte Bein gemeldet. Die anderen haben genau dort am längsten hingeschaut.',
        'Bein entfernen',
        'Als Serie posten',
        'Das Bein ist weg. Wir haben die Lücke mit einem weiteren Bein gefüllt.',
        'Aus einem anatomischen Fehler ist eine Kategorie geworden.',
      ],
      [
        'Dein erster Großauftrag',
        'Ein Tierkalender sucht zwölf verschiedene Katzen. Die Abgabe war gestern.',
        'Zwölf Katzen',
        'Eine Katze, zwölf Monate',
        'Dezember ist rückwirkend ausverkauft.',
        'Der Kunde möchte dieselbe Katze noch als Hund.',
      ],
    ],
    [
      [
        'Verbesserung verfügbar',
        'Ein Nutzer hat „Danke“ geschrieben. Soll ich darauf eingehen?',
        'Gern geschehen',
        'Ausführlich bedanken',
        'Er hat noch mal Danke geschrieben.',
        'Ihre beiden Assistenten bedanken sich jetzt seit sechs Stunden.',
      ],
      [
        'Kundenstimme gesucht',
        'Dein Shop hat noch keinen Kunden. Ohne Bewertungen bestellt aber niemand.',
        'Erste Bewertung schreiben',
        'Rezension übersetzen',
        '„Schneller Versand. Noch nicht ausprobiert.“',
        'Die Bewertung ist jetzt in 41 Ländern verifiziert.',
      ],
      [
        'Die perfekte Hand',
        'Wir haben die Anatomie verbessert. Die neue Hand kann jede alte Hand gleichzeitig schütteln.',
        'Zurück zur alten Hand',
        'In Meetings verwenden',
        'Eine Sicherungskopie hat bereits gewunken.',
        'Das erste Meeting endete beim Begrüßen.',
      ],
    ],
    [
      [
        'Ein Zuschauer ist eingeschlafen',
        'Das Video läuft seit 47 Minuten in seiner Tasche. Die Uhr zählt mit.',
        'Als Fan begrüßen',
        'Ähnliche Leute finden',
        'Die Tasche ist jetzt dein treuester Fan.',
        'Wir haben 12.000 weitere Taschen gefunden.',
      ],
      [
        'Die Kommentare wollen Teil 2',
        'In Teil 1 ist noch nichts passiert. Wir könnten diese Spannung retten.',
        'Teil 1 verlängern',
        'Mit Teil 3 anfangen',
        'Eine Minute vor dem eigentlichen Inhalt liegt jetzt eine weitere Minute.',
        'Die Suche nach Teil 2 hat unsere Aufrufe verdoppelt.',
      ],
      [
        'Wichtige Korrektur',
        'Ein Zuschauer schreibt, das Video sei rückwärts abgespielt.',
        'Fehler zugeben',
        'Rückwärts hochladen',
        'Die Entschuldigung braucht eine eigene Entschuldigung.',
        'Beide Versionen gelten jetzt als Beweis.',
      ],
    ],
    [
      [
        'Das erste Bewerbungsgespräch',
        'Ich habe die Stelle nicht bekommen. Deshalb habe ich sie selbst ausgeschrieben. Was habe ich gelernt?',
        'Demut',
        'Personalführung',
        'Ich habe mich erneut beworben. Dieses Mal wurde ich nicht einmal eingeladen.',
        'Ich habe mich selbst abgelehnt. Die Entscheidung war nicht leicht.',
      ],
      [
        'Das Rezept ist in den Kommentaren',
        'Der Link führt zu einem zweiten Beitrag. Dort steht, der Link sei im ersten Beitrag.',
        'Kreis schließen',
        'Dritten Beitrag einfügen',
        'Die durchschnittliche Verweildauer ist nicht mehr messbar.',
        'Drei Beiträge. Keine Zutaten. Guten Appetit.',
      ],
      [
        'Hund vermisst',
        'Das Foto ist sechs Jahre alt. Der Hund sitzt neben der Besitzerin. Was machen wir mit den 13.000 Suchenden?',
        'Entwarnung posten',
        'Neues Foto teilen',
        'Unter der Entwarnung wird weitergesucht.',
        'Ein Hund hat sich selbst wiedererkannt.',
      ],
    ],
    [
      [
        'Dein Gesicht ist im Weg',
        'In der letzten Umfrage schnitt das leere Studio besser ab als sein Moderator.',
        'Moderator entfernen',
        'Studio klonen',
        'Der Moderator hat das Video gelikt.',
        'Zwei leere Studios schalten live zueinander.',
      ],
      [
        'Zielgruppe zu klein',
        'Deine letzte Anzeige hat jeden Menschen erreicht, der sie sehen wollte. Beide haben widersprochen.',
        'Zielgruppe erzeugen',
        'Kunden simulieren',
        'Die neuen Zuschauer liefern ihre eigenen Erinnerungen mit.',
        'Der erste Kunde möchte mit einem Menschen sprechen. Ich habe ihn auf die Warteliste gesetzt.',
      ],
    ],
  ],
  en: [
    [
      [
        'Fix the photo?',
        'One person reported the fifth leg. Everyone else spent the longest looking right there.',
        'Remove it',
        'Make a series',
        'We filled the gap with another leg.',
        'An anatomical error just became a category.',
      ],
      [
        'Your first big order',
        'A pet calendar needs twelve different cats. The deadline was yesterday.',
        'Twelve cats',
        'One cat, twelve months',
        'December sold out retroactively.',
        'They want the same cat as a dog.',
      ],
    ],
    [
      [
        'Upgrade available',
        'A user wrote “thanks”. Should I respond?',
        'You’re welcome',
        'Thank them at length',
        'They said thanks again.',
        'Your assistants have been thanking each other for six hours.',
      ],
      [
        'Customer review needed',
        'You have no customers yet. But nobody will buy without reviews.',
        'Write the first review',
        'Translate a review',
        '“Fast shipping. Haven’t tried it yet.”',
        'The review is now verified in 41 countries.',
      ],
      [
        'The perfect hand',
        'We improved the anatomy. The new hand can shake all previous hands at once.',
        'Roll back',
        'Use in meetings',
        'A backup copy has already waved.',
        'The first meeting ended during introductions.',
      ],
    ],
    [
      [
        'Someone fell asleep',
        'Your video has been playing in their pocket for 47 minutes. The clock is ticking.',
        'Welcome a fan',
        'Find similar people',
        'The pocket is now your biggest fan.',
        'We found another 12,000 pockets.',
      ],
      [
        'Everyone wants part two',
        'Nothing happened in part one. We could preserve the suspense.',
        'Extend part one',
        'Start with part three',
        'The minute before the story now has a minute of its own.',
        'The search for part two doubled our views.',
      ],
      [
        'Important correction',
        'Someone says the video is playing backwards.',
        'Apologize',
        'Reverse it',
        'The apology requires its own apology.',
        'Both versions are now considered proof.',
      ],
    ],
    [
      [
        'My first job interview',
        'I didn’t get the job. So I posted it myself. What did I learn?',
        'Humility',
        'Leadership',
        'I reapplied. This time I didn’t even get an interview.',
        'I turned myself down. It wasn’t easy.',
      ],
      [
        'Recipe in the comments',
        'The link points to a second post. The second post links to the first.',
        'Close the loop',
        'Insert a third post',
        'Average time on site is no longer measurable.',
        'Three posts. No ingredients. Enjoy.',
      ],
      [
        'Missing dog',
        'The photo is six years old. The dog is sitting beside its owner. What about the 13,000 people still looking?',
        'Post an update',
        'Share a new photo',
        'Everyone is still searching under the update.',
        'A dog recognized itself.',
      ],
    ],
    [
      [
        'Your face is in the way',
        'The empty studio outperformed its presenter in a recent poll.',
        'Remove presenter',
        'Clone studio',
        'The presenter liked the video.',
        'Two empty studios go live to each other.',
      ],
      [
        'Your audience is too small',
        'Your last ad reached every human who wanted to see it. Both objected.',
        'Generate an audience',
        'Simulate customers',
        'The new viewers come with their own memories.',
        'The first customer wants to speak to a human. I put them on the waiting list.',
      ],
    ],
  ],
}
