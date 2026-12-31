// First replies and the revisions requested when a picture comes around again.
const lines = [
  [
    ['Wie viele Pfoten hat die denn?', 'How many paws does it have?'],
    [
      'Ich sollte öfter in den Himmel schauen. Oder seltener.',
      'I should look at the sky more often. Or less.',
    ],
    ['Der Berg hat gerade geblinzelt.', 'The mountain just blinked.'],
    ['Der hier guckt mich sogar von hinten an.', 'It’s staring at me with its back turned.'],
    ['Wer von euch hat meinen Hund hochgeladen?', 'Who uploaded my dog?'],
    ['Ich wohne da. Das sind keine Hunde.', 'I live there. Those aren’t dogs.'],
    ['Der hat zuerst gebissen.', 'It bit me first.'],
    [
      'Bei uns am Strand sind Hunde verboten. Gilt das auch für die Wellen?',
      'Dogs aren’t allowed on our beach. Does that include the waves?',
    ],
    ['Auf „Sitz“ hält er an.', 'It stops when you say “sit”.'],
    [
      'Ich hab denen gestern beim Gießen aus Versehen Seife ins Auge gekippt.',
      'I got soap in their eyes when I watered them.',
    ],
    ['Hat sich eben in der Leine vom Baum verheddert.', 'The tree got tangled in its leash again.'],
    ['Einmal ohne Hund, zum Mitnehmen.', 'One to go, hold the dog.'],
  ],
  [
    ['Der Vermieter hat das Erdgeschoss aufgegessen.', 'The landlord ate the ground floor.'],
    ['Meine Gabeln kommen direkt vom Hof.', 'My forks are farm to table.'],
    [
      'Genau der hat mir letzte Woche eine Versicherung verkauft.',
      'That’s the guy who sold me insurance last week.',
    ],
    ['Berlin und Paris liegen in derselben Zeitzone.', 'Berlin and Paris are in the same time zone.'],
    [
      'Ich glaube, der Linke hätte seine Hand gern zurück.',
      'I think the guy on the left wants his hand back.',
    ],
    ['Hält der auch am Obstmarkt?', 'Does it stop at the fruit market?'],
    [
      'Wir sind seit 1987 verheiratet. So viele Finger hatte sie noch nie.',
      'Married since 1987. She’s never had that many fingers.',
    ],
    ['Das Schild hängt schon. Was heißt das zweite Wort?', 'We put the sign up. What’s the second word?'],
    ['Oma versucht immer noch die Löffel auszupusten.', 'Grandma is still trying to blow out the spoons.'],
    [
      'Mein Klavierlehrer sagt, ich muss die andere Hand auch benutzen.',
      'My piano teacher says I have to use the other hand too.',
    ],
    ['Ich zahl doch nicht zweimal Hundesteuer.', 'I’m not paying two dog license fees.'],
    ['28:97 ist bei uns schon der frühere Zug.', '28:97 is the early train where I live.'],
  ],
  [
    ['Das Stück Gabel hat er einfach mitgegessen.', 'He just ate part of the fork.'],
    ['Bei Sekunde drei hab ich plötzlich zwei Katzen mehr.', 'I counted two extra cats at three seconds.'],
    ['Sind die Hände in der Zutatenliste?', 'Are the hands on the ingredients list?'],
    ['Weiß jemand ob man die Kilometer dann noch eintragen kann?', 'Can I still log the miles?'],
    [
      'Druckauftrag hängt bei 98 %. Bitte Parmesan nachlegen.',
      'Print job stuck at 98%. Please refill parmesan.',
    ],
    ['So bin ich damals nach Venedig gekommen.', 'That’s how I got to Venice.'],
    [
      'Meine Oma macht den auch. Läuft beim Waschen auf al dente ein.',
      'Gran makes these too. Shrinks to al dente in the wash.',
    ],
    ['Bindend ab Unterzeichnung.', 'Binding upon signature.'],
    ['Aus! AUS! Das ist noch heiß!', 'Drop it! DROP IT! That’s still hot!'],
    [
      'Der Schiedsrichter hat die Wiederholung bestellt. Mit extra Soße.',
      'The umpire ordered a replay. Extra sauce.',
    ],
    ['Zweite Geige bitte zwei Minuten länger kochen.', 'Give the second violin two more minutes.'],
    ['Hab dieselben. Links hört man nur Kaugeräusche.', 'I have those. All I get on the left is chewing.'],
  ],
  [
    ['Der kleine lebt noch 🙏 Danke für die Rettung ❤️', 'The little guy is alive 🙏 Thank you ❤️'],
    [
      'Alles Liebe zum Geburtstag liebe Ingrid. Du hast mich bei WhatsApp blockiert.',
      'Happy birthday Ingrid. You blocked me on WhatsApp.',
    ],
    [
      'Stark! Ich nehme vor allem die Haltung mit. Darf ich die Folien haben?',
      'Powerful. Love the mindset. Can I get the slides?',
    ],
    [
      'Bitte informiert euch BEVOR ihr euch so ein Tier anschafft.',
      'Please do your research BEFORE adopting one of these.',
    ],
    [
      'Hochachtung. Mein Mann schafft nicht mal die Leiste in der Küche.',
      'Amazing. My husband still hasn’t put the shelf up.',
    ],
    [
      'Gottes Segen ihr zwei. Wer von beiden ist jetzt unser Patrick?',
      'Bless you both. Which one’s our Patrick?',
    ],
    ['Schön. Aber das Pfand ist weg.', 'Beautiful. You won’t get that deposit back though.'],
    [
      'Hab es an alle weitergeschickt auch an den Pfarrer 🙏',
      'Forwarded to everyone including our pastor 🙏',
    ],
    [
      'Ich weine. Hoffentlich haben die beiden den Besitzer gefunden.',
      'In tears. I hope they found the owner.',
    ],
    ['So tolles Handwerk. Haben Sie auch glutenfrei?', 'Such talent. Do you have a gluten-free option?'],
    [
      'Das schicke ich meinem Schatz auf die Pinnwand. Wie geht das?',
      'Sharing to my sweetheart’s wall. How do I do that?',
    ],
    [
      'Endlich jemand der seine Mutter noch zu schätzen weiß ❤️',
      'Finally someone who appreciates their mother ❤️',
    ],
  ],
  [
    ['Gibt es sie auch in Roségold?', 'Does this come in rose gold?'],
    ['Endlich eine Garnele, die zu meinem Branding passt.', 'Finally a shrimp that matches my branding.'],
    ['Ich rieche es durch den Bildschirm.', 'I can smell this through the screen.'],
    ['Ich habe das Loch separat bestellt.', 'I ordered the hole separately.'],
    ['Wir haben exakt den gleichen. Sogar die Spiegelung stimmt.', 'Ours is identical. Even the reflection.'],
    ['Einzigartig. Ich habe vier davon.', 'One of a kind. I have four.'],
    ['Knuspert beim Scrollen.', 'Crunches when I scroll.'],
    [
      'Danke für die persönliche Auszeichnung an alle Empfänger.',
      'Thank you for the personal award to all recipients.',
    ],
    [
      'Für die besonderen Momente, die man für sich behält.',
      'For those special moments you keep to yourself.',
    ],
    ['Benötigt weder Wasser noch einen Standort.', 'Needs neither water nor a location.'],
    ['Perfekt für den neuen Song von VØRN.', 'Perfect for the new VØRN single.'],
    ['Meine wurde ohne Bad geliefert.', 'Mine arrived without the bath.'],
  ],
]
export function reply(era: number, id: number, lang: 'de' | 'en') {
  return lines[era - 1][id][lang === 'de' ? 0 : 1]
}
export const retries = {
  de: [
    [
      'Diesmal bitte ohne Hund.',
      'Genau so lassen. Nur die Augen raus.',
      'Mach es so, dass es mich nicht anschaut.',
      'Kannst du die Tiere ganz weglassen?',
    ],
    [
      'Bitte prüf das vor dem Abschicken.',
      'Nimm dir Zeit und zähl noch einmal nach.',
      'Ich habe das schon in der Druckerei. Bitte jetzt richtig.',
      'Der Kunde steht neben mir. Keine Experimente.',
    ],
    [
      'Ohne Nudeln. Das ist wirklich wichtig.',
      'Bitte alles Essbare entfernen.',
      'Kannst du das Besteck separat liefern?',
      'Der Kunde ist glutenfrei.',
    ],
    [
      'Nimm ein Bild, das man nicht schon überall gesehen hat.',
      'Diesmal bitte mit einer echten Quelle.',
      'Meine Tante fragt, ob das echt ist. Zeig ihr das Original.',
      'Etwas, das man guten Gewissens in die Familiengruppe schicken kann.',
    ],
    [
      'Mach es weniger glänzend.',
      'Bitte ganz natürlich und ungestellt.',
      'Mein Kunde möchte sich von der Masse abheben.',
      'Irgendeine andere Farbe. Egal welche.',
    ],
  ],
  en: [
    [
      'No dogs this time.',
      'Keep everything except the eyes.',
      'Make it stop looking at me.',
      'Could you leave the animals out entirely?',
    ],
    [
      'Please check before you send it.',
      'Take your time and count again.',
      'It’s already at the print shop. Please get it right this time.',
      'The client is standing right here. No experiments.',
    ],
    [
      'No pasta. This is really important.',
      'Please remove everything edible.',
      'Can you supply the cutlery separately?',
      'The client is gluten free.',
    ],
    [
      'Use a picture people haven’t seen everywhere.',
      'With a real source this time.',
      'My aunt just asked if this is real. Show her the original.',
      'Something safe to send to the family group chat.',
    ],
    [
      'Make it less shiny.',
      'Keep it natural and candid.',
      'My client wants to stand out from the crowd.',
      'Any other color. Literally any.',
    ],
  ],
}
