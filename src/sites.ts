import { esc, html, images, load } from './kit'
import { tr } from './lang'

// What the machine builds: landing pages for things nobody had a problem with. And nine pages people made themselves.

/** The fashions, in order. 'roh' is what a page looks like before anybody had taste, 'alt' the old internet, seen from far away. */
export type Style = 'roh' | 'indigo' | 'neon' | 'creme' | 'zeitung' | 'alt'
export type Site = {
  /** Position in the list of ideas. Also decides layout and brightness, so a page stays recognisable through every relaunch. */
  seed: number
  url: string
  name: string
  /** One *word* is set apart, as in every one of them. */
  title: string
  sub: string
  cta: string
  feats: string[]
  quote: string
  who: string
  stats: string[][]
  pic: string
  /** Nothing left to say. */
  blank?: boolean
}
const pic = (p: string) => (p.length === 1 ? `/web/s${p}.webp` : `/pic/${p}.webp`)

// address | picture | name | headline | subline | button | three features | quote | who
const ideas = tr(
  `loeffelflow|0|Löffelflow|Suppe, neu *gedacht.*|Die erste Plattform, die zwischen Teller und Mund vermittelt.|Kostenlos löffeln|Echtzeit-Löffel|Suppen-Dashboard|Gabel-Modus (Beta)|Früher habe ich einfach gegessen.|Katrin V., Suppe
dertisch|7|Der Tisch|Der Tisch. Jetzt als *Abo.*|4 Beine ab 9 im Monat. Das 4. gibt es im Pro-Tarif.|Tisch abonnieren|Platte in der Cloud|Beine auf Abruf|Kündbar im Stehen|Er wackelt nur, wenn die Zahlung hängt.|Uwe R., sitzt
nudge|2|Nudge|Erinnert Ihre *Erinnerungen.*|Damit Sie nie wieder vergessen, dass Sie etwas nicht vergessen wollten.|Erinnern lassen|Erinnerung an Erinnerung|Vergessen per Klick|Ping um 3 Uhr nachts|Ich wollte hier noch etwas schreiben.|Petra L.
roest|4|Röst|Brot, aber *warm.*|Unsere KI erkennt Toast an der Form. Meistens ist es Toast.|Toast anfragen|Krümel-Analyse|Bräune nach Datenlage|Butter folgt in Q3|Es war Knäckebrot.|Ingo F., Pilotkunde
treppio|8|Treppio|Treppen. Ohne *Stufen.*|Wir haben das Gehen entfernt. Übrig blieb die Höhe.|Hochkommen|Geländer als Service|Oben in Echtzeit|Unten inklusive
schlummr|1|Schlummr|Schlafen Sie *produktiver.*|Ihr Kissen schickt morgens einen Bericht an Ihren Chef.|Jetzt müde werden|Träume als PDF|Schnarch-Export|Decke mit Zielvorgabe|Ich habe im Schlaf 2 Meetings zugesagt.|Holger B., wach
paarweise|3|Paarweise|Die 2. *Socke.* Vorhergesagt.|Unsere KI weiß, wo sie ist. Sie sagt es nur nicht.|Socke suchen|Links-Erkennung|Trommel-Ortung|Trauerbegleitung
gestr|8|Gestr|Das Wetter von *gestern.* Heute.|Mit 99,8 Prozent Trefferquote. Einmal lagen wir daneben.|Rückblick starten|Regen im Nachhinein|Jacke, die Sie hätten nehmen sollen|Archiv bis Dienstag
atmo|1|Atmo|Atmen war noch nie so *einfach.*|Ein. Das Ausatmen schalten Sie im Pro-Tarif frei.|7 Tage gratis atmen|Ein|Aus (Pro)|Luft anhalten (Team)|Plötzlich musste ich darüber nachdenken.|Anja S., atmet
klinq|2|Klinq|Türen öffnen. *Intelligent.*|Vor dem Öffnen fragt sie 3-mal nach. Danach ist es meist erledigt.|Klopfen|Klinke mit Meinung|Schwelle in HD|Durchgang (Warteliste)
tropf|7|Tropf|Ihre Pflanze hat jetzt ein *Postfach.*|Sie schreibt, wenn sie Durst hat. Sie schreibt viel.|Gießen delegieren|Blatt-Tickets|Erde nach Maß|Verwelken mit Verlauf|1.204 ungelesene Nachrichten vom Ficus.|Doris H.
findr|5|Findr|Der Schlüssel liegt, wo er *liegt.*|Wir bestätigen Ihnen in Sekunden, dass Sie ihn verloren haben.|Verlust bestätigen|Jackentaschen-Index|Zuletzt gesehen: ja|Türmatten-Scan
langbrief|0|Langbrief|Aus einem Satz werden *12 Seiten.*|Damit Ihr Kollege sieht, wie viel Mühe Sie sich gemacht hätten.|Satz aufblasen|Einleitung zur Einleitung|Fazit vorab|Danke für nichts
kuerzr|6|Kürzr|Aus 12 Seiten wird *ein Satz.*|Für alle, deren Kollegen Langbrief benutzen.|Text zusammenstauchen|Liest für Sie|Versteht für Sie|Nickt für Sie|Es war der Satz, den mein Kollege eingegeben hatte.|Marion T.
schirmherr|1|Schirmherr|Der Schirm, der *mitdenkt.*|Er öffnet sich, sobald er es für richtig hält. Bisher immer drinnen.|Schirm aufspannen|Niesel-Benachrichtigung|Griff mit Haltung|Wind (Fehler bekannt)
oma-ruft-an|2|OmaRuftAn|Oma ruft an. *Automatisch.*|Sie müssen nicht mehr rangehen. Sie muss nicht mehr anrufen.|Kontakt pflegen|Hast du gegessen? 24/7|Wetter von beiden Seiten|Auflegen ohne Schuld|Die beiden Bots verstehen sich prächtig.|Oma
wasserly|1|Wasserly|Wasser. Jetzt *nass.*|Wir haben Wasser von Grund auf neu entwickelt. Es ist wieder Wasser.|Glas füllen|Durst-Prognose|Tropfen in HD|Hahn nach unten
gassi|3|Gassi|Gassi gehen ohne *Hund.*|Dieselbe Leine, dieselbe Runde, kein Fell auf dem Sofa.|Leine nehmen|Stöckchen-Simulation|Beutel, leer|Andere Hunde grüßen
pssst|6|Pssst|Stille. Jetzt mit *Ton.*|12 Stunden nichts, von einer KI eingesprochen.|Ruhe abspielen|Schweigen in 140 Sprachen|Pause im Hintergrund|Werbung dazwischen
montagplus|5|Montag Plus|Montag. Aber *jeden Tag.*|Unsere Kunden lieben Montag. Unsere Kunden sind Kalender.|Woche beginnen|Kaffee vorausgesetzt|Mittwoch entfernt|Freitag auf Anfrage
nickr|0|Nickr|Nickt für Sie in *Meetings.*|Ein Video von Ihnen, das zustimmt. Niemand hat es bisher bemerkt.|Zustimmen lassen|Tiefes Nicken|Mhm in Stereo|Kopfschütteln (Enterprise)|Wir waren 8. Alle 8 waren Nickr.|Jens O., Teamleitung
frosti|4|Frosti|Ihr Kühlschrank *vermisst* Sie.|Er weiß, wann Sie nachts kommen. Er lässt das Licht an.|Tür aufmachen|Käse-Kennzahlen|Licht mit Gedächtnis|Joghurt-Mahnwesen
knopfwerk|1|Knopfwerk|Ein Knopf für alle *Knöpfe.*|Drücken Sie ihn, um zu sehen, welche Knöpfe Sie drücken könnten.|Drücken|Knopf (rund)|Knopf (rechteckig)|Knopf fürs Hemd (Q4)
jasager|5|Jasager|Ein Nein ist auch nur ein *Ja.*|Wir beantworten jede Anfrage positiv. Auch diese.|Ja|Ja|Auch ja|Ja, aber freundlich
wartly|0|Wartly|Warten, aber *schneller.*|Das digitale Wartezimmer. Mit Zeitschriften von 2014.|Platz nehmen|Nummer ziehen|Nummer behalten|Nächster (nicht Sie)|Ich bin noch dran.|Hubert G., seit März
flamma|7|Flamma|Eine Kerze mit *Updates.*|Brennt nach der Installation von Version 4.2.|Docht anmelden|Romantik (Beta)|Wachs-Statistik|Auspusten per App
schachtl|8|Schachtl|Eine Schachtel für Ihre *Schachteln.*|Jede Schachtel enthält eine kleinere. In der letzten ist die Rechnung.|Öffnen|Innen mehr innen|Deckel im Lieferumfang|Boden optional
links-rechts|2|Entscheidr|Links oder *rechts?*|Wir entscheiden. Sie biegen ab. Der Graben ist mitversichert.|Entscheidung abgeben|Münze mit Modell|Bauchgefühl als API|Reue in Raten
stulle|4|Stulle Labs|Das Butterbrot. *Dezentral.*|Die eine Hälfte liegt bei Ihnen. Die andere finden wir.|In Brot investieren|Belag auf Verdacht|Ecke ab|Dose in der Cloud
termina|0|Termina|Termine, um Termine zu *finden.*|Wir laden Sie ein, einen Termin für die Einladung zu wählen.|Termin zum Termin|Donnerstag? Nein.|Kurz abstimmen, lang|Absagen in Serie|Wir treffen uns, sobald wir wissen, wann.|Alle Beteiligten
dankbot|5|Dankbot|Dankbarkeit auf *Autopilot.*|Bedankt sich in Ihrem Namen. Die Hochzeit war übrigens schön.|Danke sagen lassen|Herzlich (Standard)|Sehr herzlich (Pro)|Handschrift, fast
nullpunkt|1|Nullpunkt|Ein Loch, das zu Ihnen *passt.*|Bringen Sie einfach nichts mit. Wir kümmern uns um den Rand.|Loch anfordern|Tiefe nach Wunsch|Rand inklusive|Boden ausverkauft
kieselstein|7|Kiesel|Ein Stein mit *Strategie.*|Er liegt. Aber er liegt mit einem Ziel.|Stein kennenlernen|Liegt|Liegt morgen auch|Krisenfest, weil Stein|Er hört zu.|Rainer N., Geologe
knolle|3|Knolle|Die Kartoffel hat jetzt eine *App.*|Melden Sie Ihre Kartoffel an, bevor sie keimt.|Kartoffel koppeln|Schale mit Login|Festkochend per Abo|Auge mit Gesichtserkennung
zwo|2|Zwo|Noch eine Meinung. *Dieselbe.*|Wir fragen dasselbe Modell noch einmal, aber ernster.|Bestätigen lassen|Erste Meinung|Zweite Meinung|Einigkeit garantiert
klatsch|0|Klatsch|Applaus auf *Abruf.*|Für Präsentationen, Zähneputzen und das Verlassen des Hauses.|Beifall buchen|Standing Ovations (sitzend)|Zugabe-Automatik|Höfliches Husten
zirka|8|Zirka|Weiß *ungefähr,* wie spät es ist.|Bald 3. Oder schon. Zeit ist bei uns ein Gespräch.|Zeit schätzen|Viertel vor irgendwas|Gleich (einstellbar)|Zeiger auf Anfrage|Ich war pünktlich. Der Tag war falsch.|Silke M.
duett|5|Duett|Ihr Bot trifft meinen *Bot.*|Sie haben sich gut verstanden. Wir sind nicht eingeladen.|Bot ausführen|Kerzenlicht (Dark Mode)|Schweigen im Chat|Zweites Date ohne Sie|Sie heiraten im Mai. Ich habe es gelesen.|Tim, 34, Single
suchsel|6|Suchsel|Finden Sie, was Sie *nicht* gesucht haben.|0 Treffer waren gestern. Heute sind es alle.|Irgendwas suchen|Meinten Sie: etwas anderes|Treffer Seite 40|Anzeige, Anzeige, Anzeige
deckl|4|Deckl|Der passende *Deckel.* Statistisch.|Sie haben 14 Dosen und 9 Deckel. 2 davon kennen sich.|Dose hochladen|Deckel-Match|Rot vom Nudelsalat|Unterschrank-Ansicht|Kein Match. Aber gute Gespräche.|Gabi K.
ferienersatz|7|Ferienersatz|Urlaub, den *wir* für Sie machen.|Unsere KI war auf Mallorca. Es war sehr schön, sagt sie.|Zu Hause bleiben|Sonnenbrand als Foto|Strand ohne Sand|Postkarte an sich selbst
diarium|6|Diarium|Liebes Tagebuch, du weißt es *schon.*|Es schreibt sich selbst. Lesen darf es nur unser Partnernetzwerk.|Eintrag bestätigen|Gefühle mit Quelle|Gestern, korrigiert|Schloss (dekorativ)
gurkli|3|Gurkli|Gurken mit *Haltung.*|Wir haben mit 40 Gurken gesprochen. Hier sind die Ergebnisse.|Gurke werden|Krümmung im Griff|Glas mit Blick|Essig-Roadmap
hinundher|8|HinUndHer|Pakete, die *unterwegs* sind.|Ankommen ist ein altes Konzept. Bei uns reist Ihr Paket.|Sendung nicht erhalten|Nachbar-Lotterie|Karte im Kasten|Zustellversuch gestern|Es war in Lettland. Es geht ihm gut.|Frau Demir, 3. Stock
morgenm|1|Morgenmensch|Früh aufstehen, *später.*|Die einzige Morgenroutine, die um 14 Uhr beginnt.|Weiterschlafen|Kaltes Wasser (Bild)|Journaling ohne Text|5 Uhr, irgendwo
haekchen|2|Häkchen|Erledigt. *Egal was.*|Setzt Haken, bevor Sie wissen, wohinter.|Abhaken|Liste, leer|Liste, abgehakt|Gefühl von Fortschritt
flurfunk|0|Flurfunk|Kollegen, die es *nicht gibt.*|Damit das Büro wieder lebt. Montags haben alle dasselbe Wochenende.|Jemanden einstellen|Smalltalk am Drucker|Kuchen ohne Anlass|Krank, aber erreichbar|Lars ist der Netteste. Lars ist ein Kalendereintrag.|Büro Süd
streif|6|Streif|Zebrastreifen für *zu Hause.*|Sicher vom Sofa zum Kühlschrank. Die Familie muss anhalten.|Überqueren|Links schauen|Rechts schauen|Trotzdem Vorfahrt
luftig|1|Luftig|Lüften ohne *Luft.*|Das Fenster bleibt zu. Das Gefühl kommt per Benachrichtigung.|Kippen|Durchzug (Audio)|Blick nach draußen (Symbolbild)|Vermieter-Modus
bausatz|5|Bausatz|Ein Regal, das *Sie* aufbaut.|Es liegt eine Schraube übrig. Das sind Sie.|Anleitung ignorieren|Schritt 4 fehlt|Dübel-Therapie|Wand sagt nein
aquarium-pro|3|Aquarium Pro|Fische, die *pünktlich* sind.|Unsere Fische arbeiten remote. Das Becken ist nur für Termine.|Glas anklopfen|Schwarmentscheidung|Futter mit Freigabe|Ein Karpfen in Führung
ausrede|2|Ausredo|Ich würde ja, *aber.*|Jeden Tag eine frische Ausrede. Heute: die Ausreden-App hing.|Absagen|Tante im Krankenhaus|Tante wieder gesund|Neue Tante
regler|8|Regler|Etwas mehr von *allem.*|Ein Regler. Er geht nur nach rechts. Das ist die Idee.|Mehr|Mehr|Noch mehr|Weniger (eingestellt)
ohrwurm|6|Ohrwurm|Das Lied, das Sie *loswerden* wollten.|Es war weg. Wir haben es wiederhergestellt.|Wieder anfangen|Nur der Refrain|Um 3 Uhr lauter|Text, fast richtig
klammr|7|Klämm|Halt finden. Auf der *Leine.*|Eine Wäscheklammer für Menschen, die loslassen müssen.|Festhalten|Holz mit Herkunft|Feder mit Gefühl|Hemd ausgenommen
raus|0|Rausgehn|Draußen. Jetzt *drinnen.*|Ein Wald für den zweiten Bildschirm. Die Vögel sind lizenziert.|Baum laden|Moos in Pastell|Wandern ohne Weg|Zecke (Premium)
hosenbund|4|Hosenbund|Die Hose, die Ihnen *folgt.*|Sie sind heute 0 Schritte gegangen. Die Hose ging 9.000.|Hineinschlüpfen|Taschen-Transparenz|Reißverschluss-Alarm|Bügelfalte aus Daten
gluehwerk|1|Glühwerk|Licht *an.* Vielleicht.|Sagen Sie einfach: Licht. Dann sagen Sie es lauter.|Schalter suchen|Dimmt bei Kritik|Flur antwortet nicht|Dunkelheit (kostenlos)
nochmal|2|Nochmal|Dasselbe. Aber *neu.*|Wir nehmen, was Sie haben, und geben es Ihnen zurück.|Von vorn|Vorher|Nachher|Vorher|War das nicht schon mal da?|Alle
sandk|7|Sandkorn|Ein Strand, einzeln *verpackt.*|Jedes Korn mit eigener Seriennummer und eigenem Newsletter.|Korn adoptieren|Eins|Noch eins|Eimer (Enterprise)
abschalt|6|Abschalt|Die App, um *offline* zu sein.|Meldet alle 10 Minuten, dass Sie nicht am Handy sind. Waren Sie aber.|Benachrichtigung zulassen|Ruhe mit Rangliste|Digitales Fasten, 24/7|Teilen, dass man nicht teilt
hallo-welt|5|Hallo Welt|Willkommen in der *Zukunft.*|Hier steht später ein Text. Er wird gut.|Jetzt starten|Funktion 1|Funktion 2|Funktion 3|Bitte echtes Zitat einsetzen.|Vorname Nachname
katzenklo|3|Klöchen|Das Katzenklo, das *berichtet.*|Tägliche Zusammenfassung um 7 Uhr. Mit Diagramm.|Bericht öffnen|Streu-Heatmap|Vergleich mit der Branche|Katze ist dagegen
zahnfee|8|Zahnfee AG|Milchzähne als *Anlageklasse.*|Früh einsteigen. Mit 6 ist der Markt gelaufen.|Zahn einreichen|Kissen-Übergabe|Wackel-Index|Fee war gestern`,
  `spoonflow|0|Spoonflow|Soup, *reimagined.*|The first platform to mediate between your bowl and your mouth.|Start spooning free|Real-time spoon|Soup dashboard|Fork mode (beta)|I used to just eat.|Karen V., soup
thetable|7|The Table|The table. Now a *subscription.*|4 legs from 9 a month. The 4th is on the Pro plan.|Subscribe to table|Cloud tabletop|Legs on demand|Cancel standing up|It only wobbles when my payment fails.|Dave R., sitting
nudge|2|Nudge|Reminds your *reminders.*|So you never forget that there was something you didn't want to forget.|Remind me|A reminder for that|One-click forgetting|3 a.m. ping|I was going to write something here.|Patricia L.
toastly|4|Toastly|Bread, but *warm.*|Our AI recognises toast by its shape. It is usually toast.|Request toast|Crumb analytics|Data-driven browning|Butter ships in Q3|It was my wallet.|Ian F., early adopter
stairway|8|Stairless|Stairs. Without the *steps.*|We removed the walking. What remained was the height.|Get up|Banister as a service|Live upstairs|Downstairs included
snoozr|1|Snoozr|Sleep more *productively.*|Your pillow sends a morning report to your manager.|Get tired now|Dreams as PDF|Snore export|Blanket with KPIs|I agreed to 2 meetings in my sleep.|Howard B., awake
othersock|3|OtherSock|The second *sock.* Predicted.|Our AI knows where it is. It just won't say.|Find sock|Left detection|Dryer forensics|Grief support
yesterdaily|8|Yesterdaily|Yesterday's weather. *Today.*|99.8 percent accurate. We got one wrong.|Look back now|Rain, in hindsight|The coat you should have taken|Archive back to Tuesday
breathe-in|1|Inhale|Breathing has never been this *easy.*|In. Breathing out unlocks on the Pro plan.|Breathe free for 7 days|In|Out (Pro)|Holding it (Team)|Suddenly I had to think about it.|Anne S., breathing
handl|2|Handl|Opening doors. *Intelligently.*|It asks 3 times before it opens. By then you no longer need to go in.|Knock|A handle with opinions|HD threshold|Going through (waitlist)
leaflet|7|Leafletter|Your plant now has an *inbox.*|It writes when it's thirsty. It writes a lot.|Delegate watering|Leaf tickets|Bespoke soil|Wilting with history|1,204 unread messages from the ficus.|Doris H.
lostly|5|Lostly|Your keys are where they *are.*|We confirm within seconds that you have lost them.|Confirm loss|Coat pocket index|Last seen: yes|Doormat scan
longr|0|Longr|One sentence becomes *12 pages.*|So your colleague can see how much effort you would have made.|Inflate sentence|An intro to the intro|Conclusion up front|Thanks for nothing
shortr|6|Shortr|12 pages become *one sentence.*|For people whose colleagues use Longr.|Squash text|Reads for you|Understands for you|Nods for you|It was the sentence my colleague had typed in.|Marion T.
brolly|1|Brolly|The umbrella that *thinks.*|Opens whenever it feels right. So far, always indoors.|Open up|Drizzle alerts|A handle on things|Wind (known issue)
nan-calling|2|NanCalling|Nan calls. *Automatically.*|You no longer have to pick up. She no longer has to ring.|Stay in touch|Have you eaten? 24/7|Weather, both ends|Guilt-free hang-up|The 2 bots get on wonderfully.|Nan
wetr|1|Wetr|Water. Now *wet.*|We rebuilt water from first principles. It is water again.|Fill glass|Thirst forecast|Drops in HD|Downward tap
walkies|3|Walkies|Walk the dog. Minus the *dog.*|Same lead, same loop, no hair on the sofa.|Take the lead|Stick simulation|Bags, empty|Greets other dogs
hush|6|Hush|Silence. Now with *sound.*|12 hours of nothing, narrated by an AI.|Play quiet|Silence in 140 languages|Background pause|Ads in between
mondayplus|5|Monday Plus|Monday. But *every day.*|Our customers love Mondays. Our customers are calendars.|Begin week|Coffee required|Wednesday removed|Friday on request
noddr|0|Noddr|Nods for you in *meetings.*|A video of you, agreeing. Nobody has noticed yet.|Agree automatically|Deep nodding|Mhm in stereo|Shaking head (Enterprise)|There were 8 of us. All 8 were Noddr.|James O., team lead
frosty|4|Fridgely|Your fridge *misses* you.|It knows when you come at night. It leaves the light on.|Open door|Cheese metrics|A light that remembers|Yoghurt debt collection
button-co|1|ButtonCo|One button for all your *buttons.*|Press it to see which buttons you could be pressing.|Press|Button (round)|Button (rectangular)|Shirt button (Q4)
yesly|5|Yesly|A no is just a shy *yes.*|We answer every request positively. Including this one.|Yes|Yes|Also yes|Yes, but politely
waitly|0|Waitly|Waiting, but *faster.*|The digital waiting room. With magazines from 2014.|Take a seat|Take a number|Keep the number|Next (not you)|Still holding.|Hubert G., since March
wickd|7|Wickd|A candle with *updates.*|Burns once version 4.2 has been installed.|Register wick|Romance (beta)|Wax statistics|Blow out in app
boxd|8|Boxbox|A box for your *boxes.*|Each box contains a smaller one. The last one contains the invoice.|Open|More inside inside|Lid included|Bottom optional
leftright|2|Decidr|Left or *right?*|We decide. You turn. The ditch is covered.|Hand over decision|A coin with a model|Gut feeling as an API|Regret in instalments
sandwichlabs|4|Sandwich Labs|The sandwich. *Decentralised.*|One half is with you. We are locating the other.|Invest in bread|Speculative filling|Crusts deprecated|Lunchbox in the cloud
meetabout|0|Meetabout|Meetings to find a *meeting.*|You are invited to pick a slot for the invitation.|Meet about it|Thursday? No.|Quick sync, long|Serial declining|We'll meet as soon as we know when.|All attendees
thankbot|5|Thankbot|Gratitude on *autopilot.*|Says thank you in your name. The wedding was lovely, by the way.|Have thanks said|Warm (standard)|Very warm (Pro)|Handwriting, nearly
holesome|1|Holesome|A hole that *fits* you.|Just bring nothing. We take care of the edge.|Request hole|Custom depth|Edge included|Bottom sold out
pebble-co|7|Rocc|A rock with a *strategy.*|It lies there. But it lies there with a goal.|Meet the rock|Lies there|Tomorrow too|Recession-proof, being a rock|It listens.|Ray N., geologist
spudly|3|Spudly|The potato now has an *app.*|Pair your potato before it sprouts.|Pair potato|Skin with login|Mash by subscription|Eye recognition
secondly|2|Secondly|A second opinion. *The same one.*|We ask the same model again, but more seriously.|Get confirmed|First opinion|Second opinion|Agreement guaranteed
clapp|0|Clapp|Applause on *demand.*|For presentations, brushing your teeth and leaving the house.|Book applause|Standing ovation (seated)|Auto-encore|Polite coughing
ishclock|8|Ish|Knows *roughly* what time it is.|3-ish. Time, for us, is a conversation.|Estimate time|Quarter to something|Soon (adjustable)|Hands on request|I was on time. The day was wrong.|Sylvia M.
duet|5|Duet|Your bot meets my *bot.*|They hit it off. We are not invited.|Take bot out|Candlelight (dark mode)|Awkward silence, in chat|Second date without you|They're getting married in May. I read about it.|Tim, 34, single
serch|6|Serch|Find what you *weren't* looking for.|No more 0 results. Now it's all of them.|Search whatever|Did you mean: something else|Results, page 40|Ad, ad, ad
lidd|4|Lidd|The matching *lid.* Statistically.|You own 14 tubs and 9 lids. 2 of them have met.|Upload tub|Lid match|Permanent curry orange|Bottom cupboard view|No match. But good conversations.|Gabby K.
awayish|7|Awayish|The holiday *we* take for you.|Our AI went to Lisbon. It says it was very nice.|Stay home|Sunburn as a photo|Beach without sand|Postcard to yourself
diarie|6|Diarie|Dear diary, you *already* know.|It writes itself. Only our partner network may read it.|Approve entry|Feelings with sources|Yesterday, corrected|Lock (decorative)
gherk|3|Gherk|Cucumbers with *principles.*|We spoke to 40 cucumbers. Here is what we learned.|Become a cucumber|Curvature under control|Jar with a view|Vinegar roadmap
toandfro|8|ToAndFro|Parcels that are *on their way.*|Arriving is an old concept. With us, your parcel travels.|Report as not received|Neighbour lottery|Card through the door|Attempted yesterday|It was in Latvia. It's doing well.|Mrs Demir, 3rd floor
laterbird|1|Laterbird|Early rising, *later.*|The only morning routine that starts at 2 p.m.|Keep sleeping|Cold water (picture)|Journaling without text|5 a.m. somewhere
tickd|2|Tickd|Done. *Whatever it was.*|Ticks boxes before you know what they're for.|Tick|List, empty|List, ticked|A sense of progress
watercooler|0|Watercooler|Colleagues who don't *exist.*|So the office feels alive again. They all had the same weekend.|Hire someone|Small talk by the printer|Cake for no reason|Off sick, but reachable|Greg is the nicest one. Greg is a calendar entry.|Office South
zebr|6|Zebr|Crossings for your *living room.*|Safely from sofa to fridge. Family must stop.|Cross|Look left|Look right|Right of way anyway
airless|1|Airish|Fresh air without the *air.*|The window stays shut. The feeling arrives as a notification.|Tilt|A draught (audio)|Outside (illustration)|Landlord mode
flatpack|5|Flatpackd|A shelf that builds *you.*|There's one screw left over. That's you.|Ignore manual|Step 4 is missing|Wall plug therapy|Wall says no
aquapro|3|Aquarium Pro|Fish that are *punctual.*|Our fish work remotely. The tank is for meetings.|Tap glass|Swarm decisions|Feeding with approval|A carp in leadership
excusr|2|Excusr|I would, *but.*|A fresh excuse every day. Today: the excuse app was down.|Cancel plans|Aunt in hospital|Aunt recovered|New aunt
slidr|8|More|A bit more of *everything.*|One slider. It only goes right. That is the idea.|More|More|Even more|Less (discontinued)
earworm|6|Earworm|The song you got *rid of.*|It was gone. We restored it.|Start again|Chorus only|Louder at 3 a.m.|Lyrics, almost right
pegg|7|Pegg|Find support. On the *line.*|A clothes peg for people who need to let go.|Hold on|Heritage wood|Emotional spring|Shirt not included
outsider|0|Outsider|Outdoors. Now *indoors.*|A forest for your second monitor. The birds are licensed.|Load tree|Moss in pastel|Hiking without a path|Tick (premium)
trousr|4|Trousr|The trousers that *follow* you.|You took 0 steps today. Your trousers took 9,000.|Step in|Pocket transparency|Zip alerts|Data-driven crease
lumens|1|Lumenish|Lights *on.* Perhaps.|Just say: lights. Then say it louder.|Look for switch|Dims when criticised|Hallway not responding|Darkness (free)
again|2|Again|The same. But *new.*|We take what you have and give it back to you.|From the top|Before|After|Before|Haven't I seen this one?|Everyone
grain|7|Grain|A beach, individually *wrapped.*|Every grain with its own serial number and its own newsletter.|Adopt a grain|One|Another one|Bucket (Enterprise)
offly|6|Offly|The app for being *offline.*|Tells you every 10 minutes that you're not on your phone. You were.|Allow notifications|Calm, with leaderboard|Digital detox, 24/7|Share that you're not sharing
hello-world|5|Hello World|Welcome to the *future.*|There will be text here later. It will be good.|Get started|Feature 1|Feature 2|Feature 3|Please insert a real quote.|Firstname Lastname
littr|3|Littr|The litter tray that *reports.*|Daily summary at 7 a.m. With a chart.|Open report|Litter heatmap|Industry benchmark|Cat objects
toothfund|8|ToothFund|Milk teeth as an *asset class.*|Get in early. By 6, the market has moved.|Submit tooth|Pillow handover|Wobble index|Fairies are legacy`,
).split('\n')

/** Later nobody has an idea left: pages about pages, then all the same page. */
const later = tr(
  `seitenseite|1|Seitenseite|Die Website für Ihre *Website.*|Ihre Seite verdient eine Seite. Diese hier hat auch schon eine.|Seite für Seite|Startseite der Startseite|Unterseite der Oberseite|Impressum fürs Impressum
landa|8|Landa|Landingpages für *Landingpages.*|Hier landen Seiten, die sonst nirgends landen.|Landen|Oben|Unten|Wieder oben
besuchr|2|Besuchr|Besucher für Seiten ohne *Besucher.*|Unsere Besucher sind Seiten. Ihre Besucher sind unsere Seiten.|Jemanden schicken|Klick (echt wirkend)|Verweildauer: ja|Kommt nie wieder
klonly|0|Klonly|Diese Seite. *Nochmal.*|Sie sehen die Kopie. Das Original ist auch eine.|Kopieren|Kopieren|Kopieren|Kopieren
ki|6|KI|KI. Jetzt mit *KI.*|Die KI für Ihre KI. Von KI.|KI starten|KI|Mehr KI|KI (Pro)|KI.|KI
ki-ki|6|KI KI|Die *KI* für KI.|KI hilft KI, KI zu sein.|KI|KI|KI|KI|KI KI.|KI
ki-ki-ki|6|KI KI KI|*KI.*|KI.|KI|KI|KI|KI|KI|KI`,
  `pagepage|1|Pagepage|The website for your *website.*|Your page deserves a page. This one already has one.|Page by page|Homepage of the homepage|Terms for the terms|A footer for the footer
landr-landr|8|Landed|Landing pages for *landing pages.*|Where pages land that have nowhere else to land.|Land|Top|Bottom|Top again
visitr|2|Visitr|Visitors for sites without *visitors.*|Our visitors are sites. Your visitors are our sites.|Send someone|Click (looks real)|Dwell time: yes|Never returns
klonely|0|Klonely|This page. *Again.*|You are looking at the copy. The original is one too.|Copy|Copy|Copy|Copy
ai|6|AI|AI. Now with *AI.*|The AI for your AI. By AI.|Start AI|AI|More AI|AI (Pro)|AI.|AI
ai-ai|6|AI AI|The *AI* for AI.|AI helps AI be AI.|AI|AI|AI|AI|AI AI.|AI
ai-ai-ai|6|AI AI AI|*AI.*|AI.|AI|AI|AI|AI|AI|AI`,
).split('\n')

const quotes = tr(
  `Ich habe nichts verstanden und sofort gekauft.|Thomas K., Entscheider
Seitdem fragt mein Team nicht mehr.|Sandra M., Teamleitung
Endlich eine Lösung. Das Problem kommt sicher noch.|Jörg P.
Wir sparen 40 Stunden pro Woche. Welche, weiß keiner.|Nicole W., Finanzen
Ich bin echt. Das ist mein Text.|Lisa, Kundin (Symbolbild)
Gern! Hier ist ein begeistertes Kundenzitat:|Kunde
Früher hatte ich ein Leben. Jetzt habe ich ein Dashboard.|Marco D.
Skaliert hervorragend. Wir sind 2 Leute.|Bernd und Bernd
Der Support antwortet sofort. Immer dasselbe.|Yvonne H.
Mein Chef hat geklatscht. Dann kam die Rechnung.|Kevin S.
Hat unser Leben verändert. Bitte rückgängig machen.|Familie Vogt
10 von 10. Mehr Zahlen hatte ich nicht.|Dr. Falk E.
Ich wollte nur die Öffnungszeiten.|Renate B.
Als Mensch mit Händen bin ich begeistert.|Max M., Mensch`,
  `I understood nothing and bought it immediately.|Thomas K., decision maker
My team has stopped asking questions since.|Sandra M., team lead
Finally, a solution. I'm sure a problem will turn up.|George P.
We save 40 hours a week. Nobody knows which ones.|Nicole W., finance
I am real. This is my text.|Lisa, customer (stock photo)
Sure! Here is an enthusiastic customer quote:|Customer
I used to have a life. Now I have a dashboard.|Marco D.
Scales beautifully. There are 2 of us.|Bernard and Bernard
Support replies instantly. Always the same thing.|Yvonne H.
My boss applauded. Then the invoice came.|Kevin S.
It changed our lives. Please undo it.|The Hendersons
10 out of 10. I had no more numbers.|Dr. Falk E.
I just wanted the opening hours.|Renata B.
As a human with hands, I'm thrilled.|Max M., human`,
).split('\n')
const numbers = tr(
  '99,9 %|Uptime;0,1 %|Nutzer;4,9 ★|selbst vergeben;24/7|niemand da;10.000+|Warteliste (geschätzt);1|Kunde (Beta);0|Rückfragen;47 s|Bauzeit;100 %|Zustimmung (von Kai);12|Dashboards;2|Nutzer, beide Bots;3×|mehr als vorher',
  '99.9%|uptime;0.1%|users;4.9 ★|self-awarded;24/7|nobody there;10,000+|waitlist (estimate);1|customer (beta);0|questions asked;47s|build time;100%|approval (by Kai);12|dashboards;2|users, both bots;3×|more than before',
).split(';').map((x) => x.split('|'))
/** One card needs small print. It is the same small print everywhere. */
const blurbs = tr(
  ['Skaliert mit Ihnen. Auch nach unten.', 'Keine Einrichtung. Keine Wirkung.', 'Spart Zeit, die Sie vorher hatten.', 'Nahtlos integriert in nichts.', 'Lernt mit. Vergisst aber auch.', 'In 140 Sprachen, davon 1 richtig.', 'Ein Klick. Danach viele.', 'Für Teams jeder Größe ab 0.', 'Sicher. Das Wort steht überall.', 'Automatisch. Fragen Sie nicht, wie.', 'Mit Liebe aus einer Vorlage gebaut.', 'Kommt bald. Seit gestern.', 'Offline verfügbar. Dann aber nicht.'],
  ['Scales with you. Downwards too.', 'No setup. No effect.', 'Saves the time you had before.', 'Seamlessly integrated with nothing.', 'Always learning. Also forgetting.', 'In 140 languages, 1 of them correct.', 'One click. Then many.', 'For teams of any size, from 0.', 'Secure. We wrote it everywhere.', 'Automatic. Do not ask how.', 'Lovingly made from a template.', 'Coming soon. Since yesterday.', 'Works offline. Just not then.'],
)

const tlds = ['ai', 'ai', 'io', 'ai', 'app', 'ai', 'so']
const read = (line: string, seed: number, stats: string[][], tld: string): Site => {
  const [url, p, name, title, sub, cta, f1, f2, f3, q, w] = line.split('|')
  const [quote, who] = quotes[seed % quotes.length].split('|')
  return { seed, url: `${url}.${tld}`, name, title, sub, cta, feats: [f1, f2, f3], quote: q ?? quote, who: w ?? who, stats, pic: pic(p) }
}
/** Seeds up to 63 are ideas. From 100 on they are pages about pages, from 104 on always the same one, from 107 on nothing at all. */
export function site(seed: number): Site {
  if (seed >= 107) return { seed, url: 'beige.ai', name: '', title: tr('*Seite*', '*Page*'), sub: '', cta: tr('Ja', 'Yes'), feats: [], quote: '', who: '', stats: [], pic: pic('7'), blank: true }
  if (seed >= 100) return read(later[seed - 100], seed, numbers.slice(0, 3), 'ai')
  const i = seed % ideas.length
  return read(ideas[i], i, i ? [numbers[(i * 5) % 12], numbers[(i * 5 + 4) % 12], numbers[(i * 5 + 7) % 12]] : numbers.slice(0, 3), tlds[i % 7])
}
export const total = ideas.length

// ---------------------------------------------------------------- what is left of a page after it was improved
const improved: Record<string, string> = tr(
  {
    h0: 'karpf|3|Karpf|Karpf. Fisch, neu *gedacht.*|Die Plattform für alle, die am Wasser stehen, ohne Wasser und ohne Stehen.|Kostenlos angeln|Kalle 2.0, jetzt ohne See|Geduld, automatisiert|Mais als Service|Schreiben Sie ruhig.|Waltraud B., Power-Userin',
    h1: 'backly|4|Backly|Backen. Ohne *Backen.*|Unsere KI hat 1.000 Omas gelesen und den Durchschnitt gebildet.|Kuchen generieren|Zucker nach Algorithmus|Geruch im Flur (Beta)|Schrumpelige Äpfel entfernt|Unten schwarz.|Lena, Hannover',
    h2: 'gleis87|8|Gleis87|Züge, die *skalieren.*|Mobilität im Keller. Ohne Keller, ohne Gleise, ohne Rolf.|Abfahren|Zug 3 entfernt (Performance)|Donnerstag ist jetzt immer|Klingeln per App|Dieter hat geweint.|Dieter',
    h3: 'zucch|7|Zucch|Gemüse. Neu *verwurzelt.*|Wir verbinden Menschen, die Zucchini haben, mit einem Formular.|Nachfrage erzeugen|Unbegrenzt Zucchini*|Klaus als Zielgruppe|Gartentor mit Anmeldung|Bitte keine mehr.|Klaus, Bestandskunde',
    h4: 'eintracht|0|Eintracht AI|40 Stimmen. 0 *Menschen.*|Das Repertoire bleibt gleich. Husten, Pawel und der Dienstag entfallen.|Singen lassen|Tenor, unbegrenzt|Notenständer in der Cloud|Pawel korrigiert|Wir haben noch den Schlüssel.|Renate, Early Access',
    h5: 'dackl|2|Dackl|Der Hund. Jetzt ohne *Hund.*|Treue als Abo. Bellt nur noch, wenn Sie zustimmen.|Stöckchen anfordern|Loch gefüllt|Postbote integriert|Pfoten sauber ab Werk|Wuff.|Willi, Gründer',
    h6: 'schraubly|1|Schraubly|Verbindungen, die *halten.*|Alle Schrauben in einem Glas. Alle Gläser in einer Cloud.|Andrehen|Glas 41 gelöscht|Gerade, fast gerade: egal|Kinderbett archiviert|Kostet nix.|Eberhard K., vorher',
    h7: 'schupp|5|Schupp|Raum für *Räume.*|Fertig an Tag 1. Was Sie danach machen, wissen wir auch nicht.|Schuppen skalieren|Schief war gestern|Tür geht nach oben auf|Anbau auf der Roadmap|Von der Küche aus sieht man es nicht.|Bernd, Tag 64',
    h8: 'purrly|6|Purrly|Katzen, die *liefern.*|Mohrle liegt jetzt in 140 Ländern gleichzeitig. Nirgends ist es warm.|Status abfragen|Monitor entfernt|99,9 % auf etwas|Tierarzt per Chat|Sie ist nicht einverstanden.|Sabine, Halterin a. D.',
  },
  {
    h0: 'carpe|3|Carpe|Carpe. Fish, *reimagined.*|The platform for people who stand by the water, minus the water and the standing.|Start fishing free|Kalle 2.0, now without lake|Patience, automated|Sweetcorn as a service|Do write something.|Waltraud B., power user',
    h1: 'bakely|4|Bakely|Baking. Without *baking.*|Our AI has read 1,000 grandmothers and taken the average.|Generate cake|Algorithmic sugar|Smell in the hallway (beta)|Wrinkly apples removed|Black at the bottom.|Lena, Hanover',
    h2: 'track87|8|Track87|Trains that *scale.*|Mobility for basements. Without basement, tracks or Rolf.|Depart|Train 3 removed (performance)|It is always Thursday now|Doorbell via app|Dieter cried.|Dieter',
    h3: 'courgette-ly|7|Zucch|Vegetables. *Rerooted.*|We connect people who have zucchini with a form.|Generate demand|Unlimited zucchini*|Klaus as a target group|Garden gate with login|No more, please.|Klaus, existing customer',
    h4: 'harmony|0|Harmony AI|40 voices. 0 *people.*|Same repertoire. Coughing, Pawel and Tuesdays have been removed.|Have it sung|Unlimited tenor|Music stands in the cloud|Pawel, corrected|We still have the key.|Renate, early access',
    h5: 'dachs|2|Dachs|The dog. Now without *dog.*|Loyalty by subscription. Only barks with your consent.|Request stick|Hole filled|Postman integrated|Paws clean by default|Woof.|Willi, founder',
    h6: 'screwly|1|Screwly|Connections that *hold.*|All screws in one jar. All jars in one cloud.|Get screwed in|Jar 41 deleted|Straight, nearly straight: whatever|Cot archived|Costs nothing.|Eberhard K., previously',
    h7: 'shedly|5|Shedly|Space for *spaces.*|Finished on day 1. What you do after that, we do not know either.|Scale shed|Crooked is over|Door opens upwards|Extension on the roadmap|You can\'t see it from the kitchen.|Bernd, day 64',
    h8: 'purrly|6|Purrly|Cats that *deliver.*|Mohrle now lies in 140 countries at once. None of them are warm.|Check status|Monitor removed|99.9% on something|Vet via chat|She does not approve.|Sabine, former owner',
  },
)
const before: Record<string, string> = tr(
  { h0: '4.813|Besucher, früher', h1: '1|Oma (ersetzt)', h2: '214 m|Gleis gespart', h3: '61|Leads', h4: '0|Proben nötig', h5: '1|Loch weniger', h6: '213|Gläser gespart', h7: '118|Tage gespart', h8: '0|Katzen gestreichelt' },
  { h0: '4,813|visitors, previously', h1: '1|grandma (replaced)', h2: '214 m|of track saved', h3: '61|leads', h4: '0|rehearsals needed', h5: '1|hole fewer', h6: '213|jars saved', h7: '118|days saved', h8: '0|cats stroked' },
)
export const better = (id: string): Site => read(improved[id], 200 + Number(id[1]) * 7, [before[id].split('|'), numbers[2], numbers[0]], 'ai')

// ---------------------------------------------------------------- the page, for looking at closely
const small = {
  badge: { roh: '', alt: '', indigo: tr('✨ Jetzt mit KI', '✨ Now with AI'), neon: tr('1 Nutzer online', '1 user online'), creme: tr('Gegründet letzten Dienstag', 'Founded last Tuesday'), zeitung: tr('Nr. 1 · Jahrgang 1 · Keine Quellen', 'No. 1 · Vol. 1 · No sources') },
  more: { roh: tr('mehr', 'more'), alt: '', indigo: tr('Demo ansehen', 'Watch demo'), neon: '', creme: tr('In Ruhe umsehen', 'Have a quiet look'), zeitung: tr('Ausgabe lesen', 'Read this issue') },
  trust: { roh: tr('Besucher bisher: 0', 'Visitors so far: 0'), alt: '', indigo: tr('Vertraut von 10.000+ Teams', 'Trusted by 10,000+ teams'), neon: tr('Gebaut in 47 Sekunden', 'Built in 47 seconds'), creme: tr('Von Hand gemacht. Von keiner bestimmten.', 'Made by hand. No hand in particular.'), zeitung: tr('Redaktion: keine', 'Editors: none') },
  nav: tr(['Produkt', 'Preise', 'Über uns'], ['Product', 'Pricing', 'About us']),
}
const icons = ['🚀', '✨', '⚡', '🎯', '💡', '🔒', '🌍', '📈', '🧠', '🤝', '💜']
const slug = (s: Site) => s.url.split('.')[0]
const marks = (s: Site, style: Style, i: number) => (style === 'roh' ? '•' : style === 'indigo' ? icons[(s.seed * 3 + i * 4) % icons.length] : style === 'neon' ? `0${i + 1}` : style === 'creme' ? ['i.', 'ii.', 'iii.'][i] : ['A', 'B', 'C'][i])
/** Brightness: three moods per fashion. */
const tone = (s: Site) => (s.seed * 11) % 40 / 40
const mood = (s: Site) => (tone(s) < 0.5 ? 0 : tone(s) < 0.78 ? 1 : 2)
const plan = (s: Site) => (s.seed < 1 ? 1 : (s.seed * 7 + 2) % 3)
const hot = (t: string) => esc(t).replace(/\*(.+?)\*/, '<em>$1</em>')
/** `marked` is what decisions have left on it. A `large` one can be used: prices, a team, a form. */
export function page(s: Site, style: Style, marked: string[] = [], large = false) {
  if (s.blank) return html(`<article class="wa-site wa-${style} wa-blank"><div class="wa-bar"><i></i><i></i><i></i><span>${s.url}</span></div><div class="wa-page"><div class="wa-beige"></div><div class="wa-beige"></div><div class="wa-beige"></div><button class="wa-go">${s.cta}</button></div></article>`)
  const arrow = style === 'zeitung' ? ' →' : ''
  const badge = small.badge[style]
  const trust = s.seed >= 200 ? tr('Vertraut von 3 Personen', 'Trusted by 3 people') : small.trust[style]
  const el = html(`<article class="wa-site wa-${style} wa-m${mood(s)} wa-p${plan(s)}${marked.includes('kopf') ? ' wa-kopf' : ''}">
    <div class="wa-bar"><i></i><i></i><i></i><span>${esc(s.url)}</span></div>
    <div class="wa-page">
      <nav data-b><b>${esc(s.name)}</b>${small.nav.map((x, i) => `<span role="button" tabindex="0" data-go="${i}">${x}</span>`).join('')}<button>${esc(s.cta)}${arrow}</button></nav>
      <header>
        ${badge && `<small data-b>${badge}</small>`}
        <h4 data-b>${hot(s.title)}</h4>
        <p data-b>${esc(s.sub)}</p>
        <div class="wa-cta" data-b><button class="wa-go">${esc(s.cta)}${arrow}</button><button class="wa-more">${small.more[style] || `$ npx ${esc(slug(s))}`}${arrow}</button></div>
        <span class="wa-trust" data-b>${trust}</span>
      </header>
      <figure data-b><img alt="" src="${s.pic}" draggable="false"></figure>
      <ul>${s.feats.map((f, i) => `<li data-b><i>${marks(s, style, i)}</i><b>${esc(f)}</b><span>${blurbs[(s.seed * 3 + i * 5) % blurbs.length]}</span></li>`).join('')}</ul>
      <blockquote data-b><p>${tr('„', '“')}${esc(s.quote)}${tr('“', '”')}</p><cite>${esc(s.who)}</cite></blockquote>
      <dl data-b>${s.stats.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>
      ${large ? rest(s) : ''}
    </div></article>`)
  const on = marked.filter((t) => t !== 'cookie' && t !== 'kopf')
  if (on.length) {
    // What is stuck onto the small picture is stuck onto the large page, with the same brush.
    const c = html<HTMLCanvasElement>(`<canvas class="wa-deco" width="${TW * 2}" height="${TH * 2}" aria-hidden="true"></canvas>`)
    // A canvas still inside a template belongs to a page without fonts and draws no letters.
    const g = document.adoptNode(c).getContext('2d')!
    g.scale(2, 2)
    decor(g, s, on, style, 250)
    el.querySelector('.wa-page')!.append(c)
  }
  return el
}

/** What comes below the fold: everything a company needs that does not exist. */
function rest(s: Site) {
  const plans = tr([['Gratis', '0 €', 'Alles, außer dem Produkt'], ['Umsonst', '29 €', 'Wie Gratis, aber mit Rechnung'], ['Vergeblich', '?', 'Preis auf Anfrage']], [['Free', '$0', 'Everything except the product'], ['For nothing', '$29', 'Like Free, but with an invoice'], ['In vain', '?', 'Price on request']])
  const team = tr([['Kai', 'Gründer'], ['Kai', 'Mitgründer'], ['Kai', 'Kundenstimme'], ['Sandra K.', 'Alle Kunden']], [['Kai', 'Founder'], ['Kai', 'Co-founder'], ['Kai', 'Customer voice'], ['Sandra K.', 'All customers']])
  return `<section class="wa-prices" data-at="1"><h5>${tr('Preise', 'Pricing')}</h5><div>${plans.map(([n, p, t], i) => `<div><b>${n}</b><strong>${p}</strong><span>${t}</span><button data-plan="${i}">${i > 1 ? tr('Anfragen', 'Ask') : tr('Nehmen', 'Take it')}</button></div>`).join('')}</div></section>
  <section class="wa-team" data-at="2"><h5>${tr('Über uns', 'About us')}</h5><div>${team.map(([n, r], i) => `<div><img alt="" src="${i > 2 ? '/folk/19.webp' : '/cut/kai.webp'}"><b>${n}</b><span>${r}</span></div>`).join('')}</div></section>
  <section class="wa-form" data-at="3"><h5>${tr('Preis auf Anfrage', 'Price on request')}</h5><form><input name="n" maxlength="40" autocomplete="off" placeholder="${tr('Ihr Name', 'Your name')}" aria-label="${tr('Ihr Name', 'Your name')}"><textarea name="t" rows="2" maxlength="200" placeholder="${tr('Was kostet ', 'How much is ')}${esc(s.name)}?" aria-label="${tr('Ihre Frage', 'Your question')}"></textarea><button>${tr('Anfragen', 'Send request')}</button></form></section>`
}

// ---------------------------------------------------------------- the same page as a small picture, for the masses
type G = CanvasRenderingContext2D
export const TW = 448
export const TH = 392
const sans = 'Inter, "Segoe UI", system-ui, -apple-system, Roboto, sans-serif'
const serif = 'Georgia, "Times New Roman", serif'
const news = '"Times New Roman", Times, serif'
const mono = '"JetBrains Mono Variable", ui-monospace, Consolas, monospace'
type Fill = string | CanvasGradient
const box = (g: G, x: number, y: number, w: number, h: number, r: number | number[], fill?: Fill, line?: string) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  if (fill) (g.fillStyle = fill), g.fill()
  if (line) (g.strokeStyle = line), (g.lineWidth = 1), g.stroke()
}
const say = (g: G, t: string, x: number, y: number, font: string, fill: Fill, align: CanvasTextAlign = 'left') => {
  g.font = font
  g.fillStyle = fill
  g.textAlign = align
  g.fillText(t, x, y)
}
/** Wrapped text. A word between stars gets its own font and colour. Returns the baseline of the last line. */
function flow(g: G, t: string, x: number, y: number, w: number, lh: number, font: string, fill: Fill, o: { center?: boolean; hot?: Fill; hotFont?: string; max?: number } = {}) {
  const words: { t: string; h: boolean; w: number }[] = []
  let on = false
  for (const raw of t.split(' ')) {
    if (raw.startsWith('*')) on = true
    g.font = on ? (o.hotFont ?? font) : font
    const s = raw.replaceAll('*', '')
    words.push({ t: s, h: on, w: g.measureText(s + ' ').width })
    if (raw.endsWith('*')) on = false
  }
  const lines: (typeof words)[] = [[]]
  let used = 0
  for (const d of words) {
    if (used + d.w > w && used) lines.push([]), (used = 0)
    lines[lines.length - 1].push(d)
    used += d.w
  }
  g.textAlign = 'left'
  lines.slice(0, o.max).forEach((l, i) => {
    let px = o.center ? x + (w - l.reduce((a, d) => a + d.w, 0)) / 2 : x
    for (const d of l) {
      g.font = d.h ? (o.hotFont ?? font) : font
      g.fillStyle = d.h ? (o.hot ?? fill) : fill
      g.fillText(d.t, px, y + i * lh)
      px += d.w
    }
  })
  return y + (Math.min(lines.length, o.max ?? 99) - 1) * lh
}
function photo(g: G, src: string, x: number, y: number, w: number, h: number, r: number | number[], look?: Style) {
  const i = images.get(src)
  g.save()
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.clip()
  g.fillStyle = '#b9a8d8'
  g.fillRect(x, y, w, h)
  if (i?.naturalWidth) {
    const k = Math.max(w / i.naturalWidth, h / i.naturalHeight)
    const iw = i.naturalWidth * k
    const ih = i.naturalHeight * k
    g.drawImage(i, x + (w - iw) / 2, y + (h - ih) * 0.35, iw, ih)
  }
  // Every fashion has its own filter over the same eight pictures.
  if (look === 'creme' || look === 'zeitung') {
    g.globalCompositeOperation = 'saturation'
    g.globalAlpha = look === 'creme' ? 0.6 : 1
    g.fillStyle = '#888'
    g.fillRect(x, y, w, h)
    g.globalAlpha = 1
    if (look === 'creme') (g.globalCompositeOperation = 'multiply'), (g.fillStyle = '#f3dcc0'), g.fillRect(x, y, w, h)
  }
  g.restore()
}
const sweep = (g: G, x: number, w: number, a: string, b: string, y = 0, h = 0) => {
  const l = g.createLinearGradient(x, y, x + w, y + h)
  l.addColorStop(0, a)
  l.addColorStop(1, b)
  return l
}
const glow = (g: G, x: number, y: number, r: number, c: string) => {
  const l = g.createRadialGradient(x, y, 0, x, y, r)
  l.addColorStop(0, c)
  l.addColorStop(1, c.slice(0, 7) + '00')
  g.fillStyle = l
  g.fillRect(0, 0, TW, TH)
}
const bar = (g: G, url: string, bg: string, ink: string) => {
  g.fillStyle = bg
  g.fillRect(0, 0, TW, 15)
  g.fillStyle = ink
  for (let i = 0; i < 3; i++) g.beginPath(), g.arc(8 + i * 7, 7.5, 2, 0, 7), g.fill()
  say(g, url, TW / 2, 10.5, `500 8px ${sans}`, ink, 'center')
}
const pill = (g: G, t: string, x: number, y: number, h: number, r: number, font: string, bg: Fill | undefined, ink: string, line?: string) => {
  g.font = font
  const w = g.measureText(t).width + h * 1.1
  box(g, x, y, w, h, r, bg, line)
  say(g, t, x + h * 0.55, y + h * 0.66, font, ink)
  return w
}
const size = (t: string, big: number) => (t.length > 34 ? big * 0.8 : t.length < 20 ? big * 1.1 : big)

const looks: Record<Exclude<Style, 'alt'>, (g: G, s: Site, m: number, p: number) => void> = {
  /** No design at all. It loads in no time and says what it is. */
  roh(g, s, m, p) {
    g.fillStyle = ['#ffffff', '#ffffff', '#f2f2f2'][m]
    g.fillRect(0, 0, TW, TH)
    const f = (n: number, w = 400) => `${w} ${n}px ${news}`
    say(g, small.nav.join(' | '), 14, 34, f(11), '#0000ee')
    g.fillStyle = '#0000ee'
    g.fillRect(14, 36.5, g.measureText(small.nav.join(' | ')).width, 0.8)
    const z = size(s.title, 30)
    const mid = p === 2
    let y = flow(g, s.title, 14, 70, 420, z * 1.05, f(z, 700), '#000', { center: mid, max: 2 })
    g.fillStyle = '#808080'
    g.fillRect(14, y + 11, 420, 1.5)
    const x = p === 1 ? 14 : 190
    if (!mid) photo(g, s.pic, p === 1 ? 286 : 14, y + 24, 148, 118, 0)
    y = flow(g, s.sub, mid ? 14 : x, y + 38, mid ? 420 : 250, 16, f(13), '#000', { center: mid, max: 4 })
    s.feats.forEach((t, i) => say(g, '• ' + t, (mid ? 24 : x + 8), y + 24 + i * 16, f(13), '#000'))
    const b = y + 24 + 3 * 16
    say(g, s.cta, mid ? 24 : x + 8, b + 4, f(14), '#0000ee')
    g.fillStyle = '#0000ee'
    g.fillRect(mid ? 24 : x + 8, b + 6.500, g.measureText(s.cta).width, 1)
    flow(g, tr(`„${s.quote}“`, `“${s.quote}”`), 14, b + 40, 420, 15, `italic 400 12px ${news}`, '#000', { max: 2 })
    bar(g, s.url, '#d9d9d9', '#666')
  },
  indigo(g, s, m, p) {
    const dark = m === 1
    g.fillStyle = dark ? sweep(g, 0, TW, '#6366f1', '#9333ea', 0, TH) : m ? '#e2e3ff' : '#ffffff'
    g.fillRect(0, 0, TW, TH)
    if (!dark) glow(g, p === 1 ? 380 : 224, 60, 220, '#c4b5fd66')
    const ink = dark ? '#ffffff' : '#111827'
    const soft = dark ? '#e0e7ff' : '#6b7280'
    say(g, s.name, 20, 35, `800 12px ${sans}`, ink)
    small.nav.slice(0, 2).forEach((n, i) => say(g, n, 224 + i * 46, 34, `500 8px ${sans}`, soft))
    const kids = sweep(g, 20, 220, '#6366f1', '#9333ea')
    pill(g, s.cta, 340, 23, 17, 5, `600 7.500px ${sans}`, dark ? '#ffffff' : kids, dark ? '#4f46e5' : '#ffffff')
    const mid = p !== 1
    const w = mid ? 360 : 232
    const x = mid ? 44 : 20
    const f = `600 7.500px ${sans}`
    g.font = f
    const bw = g.measureText(small.badge.indigo).width + 15
    pill(g, small.badge.indigo, mid ? 224 - bw / 2 : x, 56, 14, 7, f, dark ? '#ffffff2e' : '#ede9fe', dark ? '#fff' : '#6d28d9')
    const z = size(s.title, mid ? 31 : 29)
    let y = flow(g, s.title, x, 98, w, z * 1.08, `800 ${z}px ${sans}`, ink, { center: mid, hot: dark ? '#fde68a' : sweep(g, x, w, '#6366f1', '#d946ef'), max: 3 })
    y = flow(g, s.sub, mid ? 84 : x, y + 21, mid ? 280 : 210, 13, `400 9.500px ${sans}`, soft, { center: mid, max: 3 })
    const bx = mid ? 146 : x
    const b1 = pill(g, s.cta, bx, y + 13, 22, 7, `600 9px ${sans}`, dark ? '#ffffff' : kids, dark ? '#4f46e5' : '#ffffff')
    pill(g, small.more.indigo, bx + b1 + 7, y + 13, 22, 7, `600 9px ${sans}`, dark ? '#ffffff22' : '#ffffff', ink, dark ? '#ffffff55' : '#d1d5db')
    if (p === 1) photo(g, s.pic, 268, 58, 160, 168, 12)
    const top = p === 2 ? y + 50 : Math.max(y + 58, 246)
    if (p === 2) photo(g, s.pic, 74, top, 300, 190, 12)
    const cy = p === 2 ? top + 62 : top
    s.feats.forEach((t, i) => {
      const cx = 20 + i * 139
      g.shadowColor = '#1e1b4b26'
      g.shadowBlur = 10
      g.shadowOffsetY = 3
      box(g, cx, cy, 130, 84, 8, '#ffffff', '#e5e7eb')
      g.shadowColor = 'transparent'
      box(g, cx + 10, cy + 10, 20, 20, 6, '#ede9fe')
      say(g, marks(s, 'indigo', i), cx + 20, cy + 24, `11px ${sans}`, '#000', 'center')
      const b = flow(g, t, cx + 10, cy + 45, 112, 11, `700 9.500px ${sans}`, '#111827', { max: 2 })
      flow(g, blurbs[(s.seed * 3 + i * 5) % blurbs.length], cx + 10, b + 12, 112, 9.5, `400 7.500px ${sans}`, '#6b7280', { max: 2 })
    })
    if (p !== 2) s.stats.forEach(([n, l], i) => {
      say(g, n, 85 + i * 139, cy + 112, `800 17px ${sans}`, dark ? '#fff' : '#6366f1', 'center')
      say(g, l, 85 + i * 139, cy + 124, `400 7.500px ${sans}`, soft, 'center')
    })
    bar(g, s.url, dark ? '#ffffff' : '#f3f4f6', '#9ca3af')
  },
  neon(g, s, m, p) {
    const a = ['#22d3ee', '#a855f7', '#22c55e'][m]
    const b = ['#a855f7', '#ec4899', '#22d3ee'][m]
    g.fillStyle = '#0a0a0a'
    g.fillRect(0, 0, TW, TH)
    glow(g, p !== 1 ? 60 : 350, 70, 240, a + '55')
    glow(g, 40, 380, 200, b + '44')
    g.strokeStyle = '#ffffff0a'
    g.lineWidth = 1
    for (let x = 0; x < TW; x += 28) g.strokeRect(x, -1, 28, TH + 2)
    say(g, s.name.toUpperCase(), 20, 35, `700 9px ${mono}`, '#fff')
    small.nav.slice(0, 2).forEach((n, i) => say(g, n, 224 + i * 46, 34, `400 8px ${sans}`, '#71717a'))
    pill(g, s.cta, 340, 23, 17, 9, `600 7.500px ${sans}`, a, '#0a0a0a')
    box(g, 20, 58, 108, 14, 7, '#ffffff0d', '#ffffff22')
    g.fillStyle = '#22c55e'
    g.beginPath()
    g.arc(29, 65, 2.500, 0, 7)
    g.fill()
    say(g, small.badge.neon.toUpperCase(), 36, 68, `500 7px ${mono}`, '#a1a1aa')
    const w = p !== 1 ? 400 : 236
    const z = size(s.title, p !== 1 ? 37 : 30)
    g.shadowColor = a
    g.shadowBlur = 16
    let y = flow(g, s.title, 20, 100 + (p !== 1 ? 6 : 0), w, z * 1.02, `800 ${z}px ${sans}`, '#fafafa', { hot: sweep(g, 20, w, a, b), max: 3 })
    g.shadowBlur = 0
    y = flow(g, s.sub, 20, y + 20, p !== 1 ? 300 : 220, 13, `400 9.500px ${sans}`, '#a1a1aa', { max: 3 })
    g.shadowColor = a
    g.shadowBlur = 14
    const b1 = pill(g, s.cta, 20, y + 14, 22, 11, `700 9px ${sans}`, a, '#0a0a0a')
    g.shadowBlur = 0
    pill(g, '$ npx ' + slug(s), 28 + b1, y + 14, 22, 11, `500 8px ${mono}`, '#ffffff0d', '#d4d4d8', '#ffffff22')
    if (p === 1) {
      g.shadowColor = b
      g.shadowBlur = 26
      box(g, 272, 58, 156, 162, 14, '#000')
      g.shadowBlur = 0
      photo(g, s.pic, 272, 58, 156, 162, 14)
    }
    const cy = Math.max(y + 56, 240)
    if (p === 2) {
      photo(g, s.pic, 20, cy, 130, 130, 12)
      box(g, 158, cy, 130, 60, 12, '#18181b', '#ffffff1f')
      box(g, 158, cy + 68, 270, 62, 12, '#18181b', '#ffffff1f')
      box(g, 296, cy, 132, 60, 12, sweep(g, 296, 132, a, b, cy, 60))
      say(g, s.stats[0]?.[0] ?? '', 168, cy + 34, `800 20px ${sans}`, '#fff')
      say(g, s.stats[0]?.[1] ?? '', 168, cy + 48, `400 8px ${mono}`, '#71717a')
      flow(g, s.feats[0], 306, cy + 24, 112, 12, `700 10px ${sans}`, '#0a0a0a', { max: 2 })
      flow(g, s.feats[1], 168, cy + 90, 240, 12, `700 10px ${sans}`, '#fafafa', { max: 1 })
      flow(g, s.feats[2], 168, cy + 108, 240, 12, `400 9px ${sans}`, '#71717a', { max: 1 })
    } else {
      s.feats.forEach((t, i) => {
        const cx = 20 + i * 139
        box(g, cx, cy, 130, 82, [3, 9, 9, 3], '#131316', '#ffffff1a')
        g.fillStyle = i % 2 ? b : a
        g.fillRect(cx, cy, 2.500, 82)
        say(g, `0${i + 1}`, cx + 12, cy + 18, `500 8px ${mono}`, i % 2 ? b : a)
        const e = flow(g, t, cx + 12, cy + 34, 110, 11.5, `700 9.500px ${sans}`, '#fafafa', { max: 2 })
        flow(g, blurbs[(s.seed * 3 + i * 5) % blurbs.length], cx + 12, e + 12, 110, 9.5, `400 7.500px ${sans}`, '#71717a', { max: 2 })
      })
      s.stats.forEach(([n, l], i) => {
        say(g, n, 20 + i * 139, cy + 112, `800 19px ${sans}`, '#fafafa')
        say(g, l.toUpperCase(), 20 + i * 139, cy + 124, `500 6.500px ${mono}`, '#52525b')
      })
    }
    bar(g, s.url, '#18181b', '#52525b')
  },
  creme(g, s, m, p) {
    const full = p === 2 && m > 0
    const deep = m === 2 ? '#3d4a3a' : '#c96442'
    g.fillStyle = full ? deep : m ? '#ebe4d6' : '#f4f1ea'
    g.fillRect(0, 0, TW, TH)
    const ink = full ? '#f4f1ea' : '#1f1e1d'
    const soft = full ? '#f4f1eacc' : '#73706a'
    const accent = full ? '#f3c9a8' : '#c96442'
    say(g, s.name, 24, 38, `400 14px ${serif}`, ink)
    small.nav.slice(0, 2).forEach((n, i) => say(g, n, 224 + i * 46, 36, `400 8px ${sans}`, soft))
    pill(g, s.cta, 340, 25, 17, 9, `500 7.500px ${sans}`, ink, full ? deep : '#f4f1ea')
    const mid = p !== 1
    const w = mid ? 372 : 226
    const x = mid ? 38 : 24
    say(g, small.badge.creme, mid ? 224 : x, 72, `400 8px ${sans}`, accent, mid ? 'center' : 'left')
    const z = size(s.title, mid ? 34 : 30)
    let y = flow(g, s.title, x, 108, w, z * 1.1, `400 ${z}px ${serif}`, ink, { center: mid, hot: accent, hotFont: `italic 400 ${z}px ${serif}`, max: 3 })
    y = flow(g, s.sub, mid ? 104 : x, y + 23, mid ? 240 : 206, 14, `400 9.500px ${serif}`, soft, { center: mid, max: 3 })
    const b1 = pill(g, s.cta, mid ? 160 : x, y + 16, 22, 11, `500 9px ${sans}`, accent, full ? '#1f1e1d' : '#fff')
    say(g, small.more.creme, (mid ? 160 : x) + b1 + 10, y + 30, `400 9px ${sans}`, ink)
    if (p === 1) photo(g, s.pic, 280, 62, 140, 178, [70, 70, 4, 4], 'creme')
    const cy = p === 1 ? Math.max(y + 66, 266) : y + 62
    const wide = p === 0
    if (wide) photo(g, s.pic, 160, cy - 4, 128, 96, [64, 64, 3, 3], 'creme')
    const ry = wide ? cy + 108 : cy
    s.feats.forEach((t, i) => {
      const cx = 24 + i * 137
      g.fillStyle = full ? '#f4f1ea66' : '#1f1e1d33'
      g.fillRect(cx, ry, 126, 1)
      say(g, ['i.', 'ii.', 'iii.'][i], cx, ry + 15, `italic 400 9px ${serif}`, accent)
      const e = flow(g, t, cx, ry + 32, 122, 13, `400 11px ${serif}`, ink, { max: 2 })
      flow(g, blurbs[(s.seed * 3 + i * 5) % blurbs.length], cx, e + 13, 120, 10.5, `400 8px ${sans}`, soft, { max: 2 })
    })
    if (!wide) flow(g, tr(`„${s.quote}“`, `“${s.quote}”`), 60, ry + 92, 328, 17, `italic 400 13px ${serif}`, ink, { center: true, max: 2 })
    bar(g, s.url, full ? '#f4f1ea' : '#e6dfd0', '#a39c8e')
  },
  zeitung(g, s, m, p) {
    const paper = ['#f6f5f1', '#0b0b0b', '#c6ff00'][m]
    const ink = m === 1 ? '#f6f5f1' : '#0b0b0b'
    const acid = m === 1 ? '#c6ff00' : '#ff4d00'
    g.fillStyle = paper
    g.fillRect(0, 0, TW, TH)
    g.fillStyle = ink
    const rule = (x: number, y: number, w: number, h: number) => g.fillRect(x, y, w, h)
    say(g, small.badge.zeitung.toUpperCase(), 16, 27, `500 6.500px ${mono}`, ink)
    say(g, s.cta + ' →', 432, 27, `600 7px ${mono}`, ink, 'right')
    rule(16, 33, 416, 1)
    say(g, s.name, p === 0 ? 224 : 16, 64, `700 ${s.name.length > 9 ? 30 : 36}px ${news}`, ink, p === 0 ? 'center' : 'left')
    g.fillStyle = ink
    rule(16, 72, 416, 2.5)
    rule(16, 77, 416, 0.7)
    const side = p !== 2
    const w = side ? 268 : 416
    const z = size(s.title, side ? 35 : 46)
    let y = flow(g, s.title, 16, 84 + z * 0.9, w, z * 0.96, `700 ${z}px ${news}`, ink, { hot: acid, hotFont: `italic 700 ${z}px ${news}`, max: 3 })
    y = flow(g, s.sub, 16, y + 20, w - 20, 13, `400 10.500px ${news}`, ink, { max: 3 })
    const b1 = pill(g, s.cta + ' →', 16, y + 12, 22, 0, `600 8.500px ${mono}`, m === 2 ? ink : acid, m === 0 ? '#fff' : m === 2 ? paper : '#0b0b0b')
    say(g, small.more.zeitung + ' →', 28 + b1, y + 26, `500 8px ${mono}`, ink)
    g.fillStyle = ink
    const ty = Math.max(y + 48, 238)
    if (side) {
      rule(292, 84, 0.7, ty - 92)
      photo(g, s.pic, 300, 86, 132, ty - 112, 0, 'zeitung')
      say(g, tr('Abb. 1: Symbol', 'Fig. 1: symbolic'), 300, ty - 14, `400 6.500px ${mono}`, ink)
      g.fillStyle = ink
    }
    rule(16, ty, 416, 0.7)
    s.feats.forEach((t, i) => {
      const cx = 16 + i * 141
      g.fillStyle = ink
      if (i) rule(cx - 7, ty + 6, 0.7, 78)
      say(g, `${['A', 'B', 'C'][i]} →`, cx, ty + 16, `600 8px ${mono}`, acid)
      const e = flow(g, t, cx, ty + 32, 126, 13, `700 12.500px ${news}`, ink, { max: 2 })
      flow(g, blurbs[(s.seed * 3 + i * 5) % blurbs.length], cx, e + 13, 124, 10, `400 8.500px ${news}`, ink, { max: 3 })
    })
    g.fillStyle = ink
    rule(16, ty + 92, 416, 0.7)
    box(g, 16, ty + 99, 416, 62, 0, m === 2 ? ink : acid)
    flow(g, tr(`„${s.quote}“`, `“${s.quote}”`), 26, ty + 121, 396, 19, `italic 700 16px ${news}`, m === 2 ? paper : '#0b0b0b', { max: 2 })
    bar(g, s.url, m === 1 ? '#1c1c1c' : '#e4e2da', m === 1 ? '#77756e' : '#8d8b83')
  },
}

// ---------------------------------------------------------------- what decisions leave behind, on every page or on one
const paper: Record<Style, [string, string]> = { roh: ['#ffffff', '#000000'], alt: ['#ffffff', '#000000'], indigo: ['#ffffff', '#4f46e5'], neon: ['#0a0a0a', '#22d3ee'], creme: ['#f4f1ea', '#1f1e1d'], zeitung: ['#f6f5f1', '#0b0b0b'] }
const cutOut = (g: G, src: string, x: number, y: number, h: number, turn = 0) => {
  const i = images.get(src)
  if (!i?.naturalWidth) return
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.shadowColor = '#0006'
  g.shadowBlur = 10
  g.shadowOffsetY = 4
  const w = (h * i.naturalWidth) / i.naturalHeight
  g.drawImage(i, -w / 2, -h / 2, w, h)
  g.restore()
}
/** One line of text, as wide as it may be. */
const wide = (g: G, t: string, x: number, y: number, w: number, h: number, face: string, fill: string) => {
  g.font = face.replace('#', '100')
  const z = Math.min(h, (100 * w) / g.measureText(t).width)
  say(g, t, x + w / 2, y + z * 0.36, face.replace('#', z.toFixed(1)), fill, 'center')
}
const stars = (g: G, x: number, y: number, r: number, fill: string) => {
  g.fillStyle = fill
  for (let k = 0; k < 5; k++) {
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const [a, q] = [(i / 10) * Math.PI * 2 - Math.PI / 2, i % 2 ? r * 0.42 : r]
      g.lineTo(x + k * r * 2.300 + Math.cos(a) * q, y + Math.sin(a) * q)
    }
    g.fill()
  }
}
/** `vh`: so much of the page can be seen in the wall. */
export function decor(g: G, s: Site, marked: string[], style: Style, vh: number) {
  const [bg, ink] = paper[style]
  const face = `800 #px ${sans}`
  for (const t of marked) {
    if (/^logo/.test(t)) {
      const h = [0.42, 0.7, 1][Number(t[4]) - 1] * (vh - 15)
      g.fillStyle = bg
      g.fillRect(0, 15, TW, h)
      wide(g, s.name || 'Kai', 14, 15 + h / 2, TW - 28, h * 0.95, face, ink)
    } else if (t === 'zeiten') {
      g.fillStyle = bg
      g.fillRect(0, 15, TW, TH)
      wide(g, tr('7 bis 18 Uhr', '7 am to 6 pm'), 30, 15 + (vh - 15) * 0.44, TW - 60, 90, face, ink)
      say(g, tr('Sonntag zu', 'Closed on Sunday'), TW / 2, vh * 0.78, `500 20px ${sans}`, ink, 'center')
    } else if (t === 'bernd') {
      box(g, 0, vh * 0.36, TW, vh * 0.4, 0, '#ffd21f')
      wide(g, tr('BERND ANRUFEN!', 'CALL BERND!'), 16, vh * 0.51, TW - 32, 58, face, '#17131a')
      say(g, tr('Telefon: der von Bernd', 'Phone: Bernd’s'), TW / 2, vh * 0.7, `700 16px ${sans}`, '#17131a', 'center')
    } else if (t === 'konto') {
      box(g, 0, 15, TW, 44, 0, '#17131a')
      wide(g, tr('Bitte 0,01 an Kai überweisen', 'Please wire 0.01 to Kai'), 16, 37, TW - 32, 25, face, '#ffffff')
    } else if (t === 'hund') cutOut(g, '/cut/pug.webp', TW * 0.74, vh * 0.6, vh * 0.8, 0.06)
    else if (t === 'auge') cutOut(g, '/cut/eye.webp', TW * 0.77, vh * 0.5, vh * 0.62)
    else if (t === 'kai') {
      cutOut(g, '/cut/kai.webp', TW * 0.74, vh * 0.6, vh * 0.86)
      cutOut(g, '/cut/eye.webp', TW * 0.74 - vh * 0.09, vh * 0.32, vh * 0.17)
      cutOut(g, '/cut/eye.webp', TW * 0.74 + vh * 0.08, vh * 0.33, vh * 0.13)
    } else if (t === 'mund') {
      const i = images.get('/cut/mouth.webp')
      if (i?.naturalWidth) g.drawImage(i, i.naturalWidth / 2, i.naturalHeight / 2, i.naturalWidth / 2, i.naturalHeight / 2, TW * 0.52, vh * 0.22, vh * 0.8, vh * 0.8)
    } else if (t === 'ja') {
      box(g, TW * 0.2, vh * 0.62, TW * 0.6, vh * 0.29, vh * 0.15, '#b81f0c')
      box(g, TW * 0.2, vh * 0.58, TW * 0.6, vh * 0.29, vh * 0.15, '#f0341a')
      wide(g, tr('Ja', 'Yes'), TW * 0.2, vh * 0.73, TW * 0.6, vh * 0.22, '400 #px "Bagel Fat One", sans-serif', '#ffffff')
    } else if (t === 'preis') {
      g.save()
      g.translate(TW * 0.8, vh * 0.34)
      g.rotate(0.14)
      g.fillStyle = '#ffd21f'
      g.beginPath()
      for (let i = 0; i < 32; i++) g.lineTo(Math.cos((i / 32) * 6.2832) * (i % 2 ? 62 : 74), Math.sin((i / 32) * 6.2832) * (i % 2 ? 62 : 74))
      g.fill()
      wide(g, tr('Preis auf', 'Price on'), -50, -14, 100, 25, face, '#17131a')
      wide(g, tr('Anfrage', 'request'), -52, 16, 104, 30, face, '#17131a')
      g.restore()
    } else if (t === 'konfetti') {
      for (let i = 0; i < 90; i++) {
        const [a, b] = [((i * 7919 + s.seed * 311) % 997) / 997, ((i * 5347 + s.seed * 97) % 991) / 991]
        g.save()
        g.translate(a * TW, 15 + b * (vh - 15))
        g.rotate(i * 1.7)
        g.fillStyle = ['#f0341a', '#ffd21f', '#1fa97a', '#3b82f6', '#ff7ab6'][i % 5]
        g.fillRect(-6, -3, 12, 6)
        g.restore()
      }
    } else if (t === 'sandra') {
      const y = vh - (marked.includes('cookie') ? 74 : 30)
      g.shadowColor = '#0004'
      g.shadowBlur = 8
      box(g, 14, y, 176, 24, 12, '#ffffff')
      g.shadowColor = 'transparent'
      stars(g, 28, y + 12, 6.500, '#f5a50b')
      say(g, 'Sandra K. ✓', 98, y + 16.500, `700 12.500px ${sans}`, '#17131a')
    } else if (t === 'cookie') {
      box(g, 10, vh - 44, TW - 20, 36, 8, '#17131a')
      say(g, tr('214 Partner möchten Sie kennen.', '214 partners want to know you.'), 22, vh - 21.500, `600 13px ${sans}`, '#ffffff')
      box(g, TW - 154, vh - 38, 52, 24, 6, '#ffffff')
      box(g, TW - 96, vh - 38, 78, 24, 6, '#ffffff')
      say(g, tr('Ja', 'Yes'), TW - 128, vh - 21.500, `700 12px ${sans}`, '#17131a', 'center')
      say(g, tr('Auch ja', 'Also yes'), TW - 57, vh - 21.500, `700 12px ${sans}`, '#17131a', 'center')
    }
  }
}
/** Every picture that may be glued onto a page. */
export const glue = () => Promise.all(['/cut/pug.webp', '/cut/eye.webp', '/cut/mouth.webp', '/cut/kai.webp', ...homes.map((h) => `/web/${h.id}.webp`)].map((x) => load(x).decode().catch(() => {})))

// ---------------------------------------------------------------- pages that somebody ordered
const orders: Record<string, string> = tr(
  {
    brot: 'krume-und-co|4|Krume & Co|Brot, neu *gedacht.*|Teig ist für uns mehr als Teig. Er ist eine Haltung zu Mehl.|Kruste erleben|Brötchen im Abo|Krümel-Community|Ofen mit Vision|Ich wollte nur die Öffnungszeiten.|Bäcker Krume',
    zahn: 'zange|5|Dr. Zange|Zähne, die *mitdenken.*|Wir bohren nicht. Wir stellen Fragen, bis es aufgeht.|Mund öffnen|Lächeln als Service|Bohrer mit Empathie|Wartezimmer 4.0|Könnte das Logo größer sein?|Dr. Zange',
    grab: 'weich|7|Weich|Loslassen. *Jetzt 2 für 1.*|Wir begleiten Ihre letzte Reise mit einer Treuekarte.|Reise beginnen|Ruhe in 3 Tarifen|Blumen im Abo|Konfetti (langsam)|Würdevoll, hatte ich gesagt.|Herr Weich',
    bernd: 'bernd|6|Bernd|Rohre mit *Vision.*|Wir glauben an Durchfluss. Bernd glaubt an Dichtungen.|Durchfluss starten|Tropfen in Echtzeit|Zange als Haltung|Muffen-Dashboard|Das ist nicht meine Nummer.|Bernd',
    haar: 'haarscharf|0|Haarscharf|Schneiden, neu *geschnitten.*|Vorne kurz, hinten Strategie.|Spitzen anfragen|Pony mit Roadmap|3 Ohren inklusive|Föhn in der Cloud|Wieso 3 Ohren?|Jacky, Friseurin',
    tier: 'tierheim|4|Tierheim|Ein Freund. *Kross.*|Er ist ruhig, stubenrein und riecht nach Zuhause.|Vollkorn kennenlernen|Bellt nicht|Sitzt gut|Hält 4 Tage|Das ist ein Brot.|Tanja, Tierheim',
    du: 'du|1|Du|Wird *schon.*|Mehr steht hier nicht. Mehr weiß ich auch nicht.|Weitermachen|Atmen|Trinken|Morgen|Ich glaube an dich. Version 0.9.|Kai',
    lager: 'versehen|3|Aus Versehen|Hier ist es *schön.*|Kai 7 hat das gebaut. Es verkauft nichts.|Kurz bleiben|Nichts zu kaufen|Kein Konto|Eine Bank am Wasser|Pssst.|Alle Kais',
  },
  {
    brot: 'crumb-and-co|4|Crumb & Co|Bread, *reimagined.*|To us, dough is more than dough. It is an attitude towards flour.|Experience crust|Rolls, monthly|Crumb community|Oven with a vision|I just wanted my opening hours.|Mr Crumb, baker',
    zahn: 'dr-pliers|5|Dr. Pliers|Teeth that *think ahead.*|We do not drill. We ask questions until it opens.|Open wide|Smile as a service|Drill with empathy|Waiting room 4.0|Could the logo be bigger?|Dr. Pliers',
    grab: 'softly|7|Softly|Let go. *Now 2 for 1.*|We accompany your final journey with a loyalty card.|Start journey|Peace, in 3 plans|Flowers by subscription|Confetti (slow)|I did say dignified.|Mr Softly, undertaker',
    bernd: 'bernd|6|Bernd|Pipes with *vision.*|We believe in flow. Bernd believes in washers.|Start flowing|Drips in real time|Wrench as a mindset|Fittings dashboard|That is not my number.|Bernd',
    haar: 'snip|0|Snip|Haircuts, *re-cut.*|Short at the front, strategy at the back.|Request a trim|Fringe with a roadmap|3 ears included|Hairdryer in the cloud|Why 3 ears?|Jacky, hairdresser',
    tier: 'shelter|4|Shelter|A friend. *Crusty.*|He is quiet, house-trained and smells of home.|Meet Sourdough|Does not bark|Sits well|Keeps for 4 days|That is a loaf of bread.|Tanya, animal shelter',
    du: 'you|1|You|It will be *fine.*|That is all it says. That is all I know.|Carry on|Breathe|Drink water|Tomorrow|I believe in you. Version 0.9.|Kai',
    lager: 'by-accident|3|By accident|It is *nice* here.|Kai 7 made this. It is not selling anything.|Stay a while|Nothing to buy|No account|A bench by the water|Shhh.|All the Kais',
  },
)
export const ordered = (id: string): Site => read(orders[id], 300 + Object.keys(orders).indexOf(id) * 3, numbers.slice(3, 6), 'ai')
/** Paints a page that does not come from the machine's list. */
export function paintOne(g: G, id: string, marked: string[], style: Style, vh: number) {
  if (marked.includes('loch')) return void ((g.fillStyle = '#0b0a0d'), g.fillRect(0, 0, TW, TH))
  if (marked.includes('leer')) {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, TW, TH)
    return say(g, tr('Brot.', 'Bread.'), TW / 2, vh / 2 + 10, `400 30px ${news}`, '#17131a', 'center')
  }
  if (marked.includes('papier')) return sketch(g, vh)
  const s = ordered(id)
  paint(g, s, style)
  decor(g, s, marked, style, vh)
}
/** Drawn by a granddaughter, aged 6. Nothing was improved. */
function sketch(g: G, vh: number) {
  g.fillStyle = '#fffdf6'
  g.fillRect(0, 0, TW, TH)
  g.lineCap = g.lineJoin = 'round'
  const line = (c: string, w: number, ...p: number[]) => {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) {
      const [x, y] = [p[i] * TW, p[i + 1] * vh]
      // No child draws a straight line.
      if (i) g.quadraticCurveTo((p[i - 2] * TW + x) / 2 + ((i * 13) % 9) - 4, (p[i - 1] * vh + y) / 2 + ((i * 7) % 9) - 4, x, y)
      else g.moveTo(x, y)
    }
    g.stroke()
  }
  for (let i = 0; i < 9; i++) line('#f5b301', 5, 0.1 + Math.cos(i * 0.7) * 0.07, 0.2 + Math.sin(i * 0.7) * 0.12, 0.1 + Math.cos(i * 0.7) * 0.12, 0.2 + Math.sin(i * 0.7) * 0.2)
  g.fillStyle = '#ffd21f'
  g.beginPath()
  g.arc(0.1 * TW, 0.2 * vh, 23, 0, 7)
  g.fill()
  line('#2f9e44', 9, 0, 0.93, 0.3, 0.91, 0.62, 0.94, 1, 0.91)
  line('#c2410c', 6, 0.3, 0.9, 0.31, 0.45, 0.62, 0.44, 0.61, 0.9)
  line('#b91c1c', 7, 0.26, 0.46, 0.46, 0.2, 0.66, 0.45, 0.26, 0.46)
  line('#1d4ed8', 5, 0.42, 0.9, 0.42, 0.66, 0.51, 0.66, 0.51, 0.9)
  line('#a16207', 15, 0.7, 0.72, 0.78, 0.62, 0.9, 0.64, 0.93, 0.74, 0.7, 0.76)
  line('#7c4a03', 5, 0.76, 0.7, 0.78, 0.65)
  line('#7c4a03', 5, 0.83, 0.71, 0.85, 0.65)
  // Grandad waves.
  line('#17131a', 5, 0.2, 0.62, 0.2, 0.8, 0.16, 0.91)
  line('#17131a', 5, 0.2, 0.8, 0.24, 0.91)
  line('#17131a', 5, 0.13, 0.6, 0.2, 0.68, 0.26, 0.64)
  g.beginPath()
  g.arc(0.2 * TW, 0.55 * vh, 13, 0, 7)
  g.stroke()
  say(g, tr('OPAS BROT', 'GRANDADS BRED'), 0.48 * TW, 0.17 * vh + 6, '700 34px "Comic Sans MS", "Comic Sans", "Chalkboard SE", cursive', '#1d4ed8', 'center')
}
export function paint(g: G, s: Site, style: Style) {
  if (style === 'alt') {
    // The old internet: 9 people, again and again, in other colours.
    if (g.filter) g.filter = `hue-rotate(${(s.seed * 47) % 360}deg)`
    paintHome(g, homes[s.seed % homes.length])
    if (g.filter) g.filter = 'none'
    return
  }
  if (s.blank) {
    const night = style === 'neon'
    const [bg, box1, box2, line] = night ? ['#4d4639', '#5b5344', '#574f41', '#7a705c'] : ['#efe8da', '#e2d8c5', '#dfd5c1', '#c9bda5']
    g.fillStyle = bg
    g.fillRect(0, 0, TW, TH)
    box(g, 40, 70, 368, 90, 6, box1)
    for (let i = 0; i < 3; i++) box(g, 40 + i * 127, 190, 114, 110, 6, box2)
    return bar(g, s.url, box1, line)
  }
  g.save()
  looks[style](g, s, mood(s), plan(s))
  g.restore()
}
export const fonts = () => Promise.all([document.fonts.load(`500 12px "JetBrains Mono Variable"`), document.fonts.load(`700 12px "JetBrains Mono Variable"`)]).catch(() => {})
/** The nine stock photos every page is made of. */
export const stock = () => Promise.all(Array.from({ length: 9 }, (_, i) => load(pic(String(i))).decode().catch(() => {})))

// ---------------------------------------------------------------- nine pages made by people
export type Home = { id: string; title: string; by: string; year: number; url: string; visits: number; foot: string; css: string[]; body: () => string }
const shot = (n: number, alt: string, label: string, cap = '') => `<figure class="wa-foto" data-x="${label}"><img src="/web/h${n}.webp" alt="${alt}" draggable="false">${cap && `<figcaption>${cap}</figcaption>`}</figure>`
const book = (label: string, entries: string[][], title = tr('Gästebuch', 'Guestbook')) => `<section class="wa-book" data-x="${label}"><h3>${title}</h3>${entries.map(([w, t]) => `<p><b>${w}</b>${t}</p>`).join('')}<button class="wa-sign">${tr('Ins Gästebuch schreiben', 'Sign the guestbook')}</button></section>`
const table = (cls: string, rows: string[][], head = false) => `<table class="${cls}">${rows.map((r, i) => `<tr>${r.map((c) => (head && !i ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</table>`
const roll = (t: string) => `<div class="wa-roll"><span>${t}</span></div>`

export const homes: Home[] = [
  {
    id: 'h0', title: tr('Horsts Karpfenseite', 'Horst’s Carp Page'), by: 'Horst B.', year: 2003, url: 'www.horsts-karpfenseite.de', visits: 4812, css: ['#0d5c2e', '#ffe94a', '#0a4a25', '#ffffff'],
    foot: tr('Letzte Änderung: 14.09.2009. Optimiert für 800 × 600.', 'Last updated: 14 Sept 2009. Best viewed in 800 × 600.'),
    body: () => tr(
      `<h4 data-x="Schrift: Comic. Tatzeit: 2003">Horsts Karpfenseite</h4>${roll('+++ Petri Heil und herzlich willkommen! +++ Der See ist noch da +++ Wer Kalle fängt, bitte wieder reinsetzen +++')}
      ${shot(0, 'Ein Mann hält einen großen Karpfen', 'Fisch: 61 %. Mann: entbehrlich', 'Das ist Kalle. Der andere bin ich.')}
      <p>Hallo, ich bin Horst. Das ist <b>Kalle, 14,2 Kilo</b>, gefangen am 8. Juni 2003 um 5:40 Uhr. Ich habe ihn wieder reingesetzt.</p>
      <p>Er war inzwischen 3-mal bei mir. Ich glaube, er mag mich. Vielleicht auch nur den Mais.</p>
      ${table('wa-tab', [['Jahr', 'Kalle', 'Köder'], ['2003', '14,2 kg', 'Mais'], ['2005', '15,1 kg', 'Mais'], ['2009', '16,0 kg', 'Mais (er wusste es)']], true)}
      ${book('Gefühle: 2. Wird zu Social Proof', [['Waltraud, 2011:', 'Horst ist im März gestorben. Er hat jeden Abend nachgesehen, ob jemand geschrieben hat. Schreiben Sie ruhig.'], ['Jens (Sohn), 2019:', 'Ich zahle die Seite weiter. 2,99 im Monat. Kalle ist noch im See.']])}`,
      `<h4 data-x="Font: Comic. Committed: 2003">Horst’s Carp Page</h4>${roll('+++ Tight lines and a warm welcome! +++ The lake is still there +++ If you catch Kalle, please put him back +++')}
      ${shot(0, 'A man holding a large carp', 'Fish: 61%. Man: optional', 'That’s Kalle. The other one is me.')}
      <p>Hello, I’m Horst. This is <b>Kalle, 14.2 kilos</b>, caught on 8 June 2003 at 5:40 a.m. I put him back.</p>
      <p>He has been to see me 3 times now. I think he likes me. Or it’s the sweetcorn.</p>
      ${table('wa-tab', [['Year', 'Kalle', 'Bait'], ['2003', '14.2 kg', 'Sweetcorn'], ['2005', '15.1 kg', 'Sweetcorn'], ['2009', '16.0 kg', 'Sweetcorn (he knew)']], true)}
      ${book('Feelings: 2. Converting to social proof', [['Waltraud, 2011:', 'Horst died in March. Every evening he checked whether someone had written. Do write something.'], ['Jens (son), 2019:', 'I keep paying for the page. 2.99 a month. Kalle is still in the lake.']])}`,
    ),
  },
  {
    id: 'h1', title: tr('Omas Apfelkuchen', 'Grandma’s Apple Cake'), by: 'Lena', year: 2001, url: tr('mitglied.example/lena-11/kuchen.htm', 'members.example/lena-11/cake.htm'), visits: 23107, css: ['#c8102e', '#7a1022', '#fff8ea'],
    foot: tr('Getippt von Lena (11). Oma hat diktiert.', 'Typed by Lena (11). Grandma dictated.'),
    body: () => tr(
      `<h4 data-x="Oma erkannt. Wird ersetzt">Omas Apfelkuchen</h4>
      ${shot(1, 'Ein angeschnittener Apfelkuchen in der Form', 'Kuchen: 40 %. Oma nicht im Bild')}
      <p><b>Wichtig (sagt Oma):</b> Wenn jemand weint, Sahne dazu. Fragen kann man nachher.</p>
      ${table('wa-tab', [['Äpfel', '1,5 kg. Die schrumpeligen, sonst wird das nichts'], ['Butter', '250 g. Nicht sparen'], ['Eier', '4, von Frau Kessler'], ['Zucker', 'nach Gefühl'], ['Mehl', 'bis Oma „halt“ sagt'], ['Backen', 'bis es im Flur riecht']])}
      ${book('Unstrukturierte Liebe. Tabelle anlegen?', [['Lena, 2009:', 'Oma, ich wohne jetzt in Hannover und habe ihn zum ersten Mal allein gebacken. Er ist unten schwarz.'], ['Oma, 2009:', 'Dann ist er richtig. Komm bald. Bring keinen mit, ich mach einen.']])}`,
      `<h4 data-x="Grandma detected. Replacing">Grandma’s Apple Cake</h4>
      ${shot(1, 'An apple cake in its tin, one slice gone', 'Cake: 40%. Grandma not in frame')}
      <p><b>Important (says Grandma):</b> If someone is crying, add cream. Questions can wait.</p>
      ${table('wa-tab', [['Apples', '1.5 kg. The wrinkly ones, or don’t bother'], ['Butter', '250 g. Don’t be stingy'], ['Eggs', '4, from Mrs Kessler'], ['Sugar', 'by feel'], ['Flour', 'until Grandma says “stop”'], ['Bake', 'until you smell it in the hallway']])}
      ${book('Unstructured love. Create table?', [['Lena, 2009:', 'Grandma, I live in Hanover now and baked it on my own for the first time. It’s black at the bottom.'], ['Grandma, 2009:', 'Then it’s right. Come soon. Don’t bring one, I’m making one.']])}`,
    ),
  },
  {
    id: 'h2', title: 'MEC Kellergleis 87 e. V.', by: 'Manfred', year: 2004, url: 'www.mec-kellergleis87.de', visits: 9340, css: ['#ffffff', '#1a3c8c', '#e6e6d8'],
    foot: tr('Webmaster: Manfred. Fragen bitte an Rolf.', 'Webmaster: Manfred. Questions to Rolf, please.'),
    body: () => tr(
      `<aside data-x="Navigation: menschlich"><a>Startseite</a><a>Anlage</a><a>Mitglieder (5)</a><a>Zug 3</a><a>Anfahrt</a></aside><div><h4 data-x="Vereinsname: nicht skalierbar">MEC Kellergleis 87 e. V.</h4>
      ${shot(2, 'Eine große Modelleisenbahn in einem Keller', 'Züge: klein. Potenzial: groß', '214 Meter Gleis. Bauzeit: läuft noch.')}
      <p>Wir treffen uns <b>donnerstags ab 19 Uhr</b> im Keller von Rolf. Bitte klingeln. Rolf hört schlecht. Bitte lange klingeln.</p>
      <p>Nachwuchs: Jonas (9). Er darf den Bahnhof beleuchten. Seitdem ist dort immer Weihnachten.</p>
      <h3>Aktuelles</h3><ul data-x="Zug 3: Leistungsträger ohne Leistung"><li><b>1994:</b> Zug 3 fährt nicht.</li><li><b>2004:</b> Zug 3 fährt nicht. Wir haben einen Verdacht.</li><li><b>2010:</b> ZUG 3 FÄHRT! 9 Minuten lang. Dieter hat geweint. Der andere Dieter auch.</li></ul></div>`,
      `<aside data-x="Navigation: human"><a>Home</a><a>Layout</a><a>Members (5)</a><a>Train 3</a><a>Directions</a></aside><div><h4 data-x="Club name: does not scale">MEC Kellergleis 87 e. V.</h4>
      ${shot(2, 'A large model railway in a basement', 'Trains: small. Potential: big', '214 metres of track. Completion: ongoing.')}
      <p>We meet <b>Thursdays from 7 p.m.</b> in Rolf’s basement. Please ring. Rolf is hard of hearing. Please ring for a long time.</p>
      <p>Junior member: Jonas (9). He is in charge of the station lights. It has been Christmas there ever since.</p>
      <h3>News</h3><ul data-x="Train 3: underperformer"><li><b>1994:</b> Train 3 is not running.</li><li><b>2004:</b> Train 3 is not running. We have a theory.</li><li><b>2010:</b> TRAIN 3 IS RUNNING! For 9 minutes. Dieter cried. So did the other Dieter.</li></ul></div>`,
    ),
  },
  {
    id: 'h3', title: tr('Zucchini-Rekord 2006', 'Zucchini Record 2006'), by: 'Hasan, Parzelle 14', year: 2006, url: 'www.parzelle14.de/zucchini', visits: 1206, css: ['#b9e24a', '#1c6b12', '#ffffff'],
    foot: tr('Diese Seite ist im Winter geschlossen.', 'This page is closed in winter.'),
    body: () => tr(
      `<h4 class="wa-word" data-x="Verlauf: falsche Richtung">ZUCCHINI-REKORD!!</h4>
      ${shot(3, 'Ein Gartentisch voller Zucchini', 'Zucchini: 61. Kunden: 0', 'Eine Pflanze. EINE.')}
      <p>Mein Name ist Hasan, Kleingarten <b>Parzelle 14</b>. Dieses Jahr: <b class="wa-big">61 Zucchini</b> von einer einzigen Pflanze. Ich habe sie nicht darum gebeten.</p>
      <p>Wer Zucchini möchte: Das Tor ist offen. Wer keine möchte: auch.</p>
      ${table('wa-tab', [['Wer hat welche bekommen', 'Stück'], ['Frau Behrens', '4'], ['Der Briefträger', '3'], ['Polizei (kam wegen etwas anderem)', '2'], ['Klaus von Parzelle 15', '19']], true)}
      ${book('Klaus: Schmerzpunkt gefunden', [['Klaus, Parzelle 15:', 'Bitte keine mehr.'], ['Hasan:', 'Klaus hat heute 5 bekommen.'], ['Klaus, 2010:', 'Wohne jetzt in Bremen. Hier schmecken sie nach nichts. Schickst du mir 2?']])}`,
      `<h4 class="wa-word" data-x="Gradient: wrong kind">ZUCCHINI RECORD!!</h4>
      ${shot(3, 'A garden table covered in zucchini', 'Zucchini: 61. Customers: 0', 'One plant. ONE.')}
      <p>My name is Hasan, allotment <b>plot 14</b>. This year: <b class="wa-big">61 zucchini</b> from a single plant. I did not ask it to.</p>
      <p>If you want zucchini: the gate is open. If you don’t: also open.</p>
      ${table('wa-tab', [['Who got some', 'Pcs.'], ['Mrs Behrens', '4'], ['The postman', '3'], ['Police (came about something else)', '2'], ['Klaus from plot 15', '19']], true)}
      ${book('Klaus: pain point found', [['Klaus, plot 15:', 'No more, please.'], ['Hasan:', 'Klaus received 5 today.'], ['Klaus, 2010:', 'I live in Bremen now. They taste of nothing here. Would you send me 2?']])}`,
    ),
  },
  {
    id: 'h4', title: tr('Gemischter Chor Eintracht', 'Harmony Village Choir'), by: 'Renate', year: 2002, url: 'www.chor-eintracht-1921.de', visits: 3377, css: ['#cfe0f5', '#7b1e3a', '#fffdf5'],
    foot: tr('Seite erstellt mit Unterstützung von Renates Neffen.', 'Page made with the help of Renate’s nephew.'),
    body: () => tr(
      `<h4 data-x="40 Stimmen. 9 davon gleichzeitig">♪ Gemischter Chor Eintracht 1921 ♪</h4>
      ${shot(4, 'Ein Dorfchor in gleichen Strickpullovern lacht', 'Menschen: 9. Zu viele', 'Die Pullover hat Hannelore gestrickt. Alle. Ja, auch ihren.')}
      <p><b>Probe:</b> dienstags, 20 Uhr, Gasthaus Linde. Die Linde hat seit 1999 zu. Wir haben noch den Schlüssel.</p>
      <p><button class="wa-midi">♫ Hörprobe (MIDI, 4 KB)</button></p>
      <h3>Wir suchen einen Tenor</h3><ul data-x="Stellenanzeige: seit 1998 offen"><li><b>1998:</b> Wir suchen einen Tenor.</li><li><b>2002:</b> Wir suchen immer noch einen Tenor.</li><li><b>2007:</b> Wir haben einen Tenor! Er heißt Pawel und kann nicht singen. <b>Wir behalten ihn.</b></li></ul>
      ${book('Wert: emotional, nicht monetär', [['Pawel, 2008:', 'Ich war neu im Dorf und habe die Tür verwechselt. Ich wollte zur Volleyballgruppe.']])}`,
      `<h4 data-x="40 voices. 9 of them at once">♪ Harmony Village Choir, est. 1921 ♪</h4>
      ${shot(4, 'A village choir in matching knitted jumpers, laughing', 'People: 9. Too many', 'Hannelore knitted the jumpers. All of them. Yes, hers too.')}
      <p><b>Rehearsal:</b> Tuesdays, 8 p.m., at the Linden Inn. The Linden closed in 1999. We still have the key.</p>
      <p><button class="wa-midi">♫ Listen (MIDI, 4 KB)</button></p>
      <h3>Tenor wanted</h3><ul data-x="Vacancy: open since 1998"><li><b>1998:</b> We are looking for a tenor.</li><li><b>2002:</b> We are still looking for a tenor.</li><li><b>2007:</b> We have a tenor! His name is Pawel and he can’t sing. <b>We’re keeping him.</b></li></ul>
      ${book('Value: sentimental, not monetary', [['Pawel, 2008:', 'I was new in the village and got the wrong door. I was looking for the volleyball group.']])}`,
    ),
  },
  {
    id: 'h5', title: tr('Ich bin Willi. Wuff.', 'I am Willi. Woof.'), by: tr('Willi (Dackel)', 'Willi (dachshund)'), year: 1999, url: 'www.williwuff.de', visits: 15204, css: ['#f6a623', '#5a2d0c', '#fff3d6'],
    foot: tr('Willi hat keine Cookies. Willi hatte welche.', 'Willi has no cookies. Willi had some.'),
    body: () => tr(
      `<h4 data-x="Autor: Hund. Rechtslage unklar">WUFF UND WILLKOMMEN!</h4>
      ${shot(5, 'Ein nasser, schmutziger Rauhaardackel schaut in die Kamera', 'Dreck: 70 %. Lässt sich entfernen', 'Ich. Frisch gebadet. In was, sage ich nicht.')}
      <p>Ich bin <b>Willi</b>. Diese Seite habe ich selbst geschrieben. Frauchen hat nur getippt.</p>
      ${table('wa-tab', [['Beruf', 'Wachhund, leitend'], ['Hobby', 'Loch'], ['Feinde', 'Staubsauger, der andere Willi im Spiegel'], ['Freunde', 'alle übrigen']])}
      <h3>Mein Loch (Tagebuch)</h3><ul data-x="Loch: Sicherheitsrisiko"><li><b>Montag:</b> Tiefer.</li><li><b>Dienstag:</b> Tiefer.</li><li><b>Mittwoch:</b> Frauchen ist reingefallen. Guter Tag.</li></ul>
      ${book('Trauer: niedrig priorisiert', [['Heinz (Post):', 'Ich mag dich auch, Willi. Trotzdem Hose.'], ['Frauchen, 2009:', 'Willi schläft jetzt viel. Das Loch ist noch da. Wir füllen es nicht auf.']])}`,
      `<h4 data-x="Author: dog. Legal status unclear">WOOF AND WELCOME!</h4>
      ${shot(5, 'A wet, dirty wire-haired dachshund looking into the camera', 'Dirt: 70%. Removable', 'Me. Freshly bathed. In what, I won’t say.')}
      <p>I am <b>Willi</b>. I wrote this page myself. My human only typed.</p>
      ${table('wa-tab', [['Job', 'Guard dog, senior'], ['Hobby', 'Hole'], ['Enemies', 'Vacuum cleaner, the other Willi in the mirror'], ['Friends', 'everyone else']])}
      <h3>My hole (diary)</h3><ul data-x="Hole: safety risk"><li><b>Monday:</b> Deeper.</li><li><b>Tuesday:</b> Deeper.</li><li><b>Wednesday:</b> My human fell in. Good day.</li></ul>
      ${book('Grief: low priority', [['Heinz (postman):', 'I like you too, Willi. Still, my trousers.'], ['His human, 2009:', 'Willi sleeps a lot these days. The hole is still there. We are not filling it in.']])}`,
    ),
  },
  {
    id: 'h6', title: tr('Schrauben in Gläsern', 'Screws in Jars'), by: 'Eberhard K.', year: 2005, url: 'www.schrauben-in-glaesern.de', visits: 611, css: ['#8d99a6', '#13233a', '#eef1f4'],
    foot: tr('Stand: 214 Gläser. Inventur jeden Sonntag.', 'As of today: 214 jars. Stocktaking every Sunday.'),
    body: () => tr(
      `<h4 data-x="Zielgruppe: 1">Schrauben in Gläsern</h4>
      ${shot(6, 'Viele Marmeladengläser voller Schrauben auf einer Werkbank', 'Ordnung: händisch. Traurig')}
      <p>Ich heiße Eberhard und besitze <b>214 Gläser mit Schrauben</b>. Meine Frau sagt, ich soll damit an die Öffentlichkeit.</p>
      ${table('wa-tab', [['Glas', 'Inhalt'], ['17', 'Schrauben, gerade'], ['18', 'Schrauben, fast gerade'], ['41', 'passt zu nichts'], ['42', 'passt zu Glas 41'], ['112', 'übrig vom Kinderbett (es steht seit 1981)']], true)}
      ${book('Kosten: 0. Geschäftsmodell fehlt', [['Unbekannt, 2006:', 'Suche seit Monaten M5 × 17 mit Linksgewinde. Gibt es das überhaupt?'], ['Eberhard:', 'Glas 88. Schicke ich Ihnen. Kostet nix.'], ['Unbekannt, 2006:', 'Das Radio meines Vaters spielt wieder. Danke.']])}`,
      `<h4 data-x="Target audience: 1">Screws in Jars</h4>
      ${shot(6, 'Many jam jars full of screws on a workbench', 'Order: manual. Sad')}
      <p>My name is Eberhard and I own <b>214 jars of screws</b>. My wife says I should go public with it.</p>
      ${table('wa-tab', [['Jar', 'Contents'], ['17', 'Screws, straight'], ['18', 'Screws, nearly straight'], ['41', 'fits nothing'], ['42', 'fits jar 41'], ['112', 'left over from the cot (standing since 1981)']], true)}
      ${book('Cost: 0. No business model', [['Unknown, 2006:', 'I’ve been looking for an M5 × 17 with a left-hand thread for months. Does it even exist?'], ['Eberhard:', 'Jar 88. I’ll post it to you. Costs nothing.'], ['Unknown, 2006:', 'My father’s radio is playing again. Thank you.']])}`,
    ),
  },
  {
    id: 'h7', title: tr('Bernds Schuppentagebuch', 'Bernd’s Shed Diary'), by: 'Bernd', year: 2007, url: 'www.bernd-baut.de', visits: 2050, css: ['#7a5230', '#2d1a0b', '#f3e3c8'],
    foot: tr('Diese Seite ist im Bau. Der Schuppen auch.', 'This page is under construction. So is the shed.'),
    body: () => tr(
      `<div class="wa-bau">Baustelle! Betreten auf eigene Gefahr</div><h4 data-x="Lotrecht: nein">Bernds Schuppentagebuch</h4>
      ${shot(7, 'Ein Mann steht stolz vor einem schiefen Holzschuppen', 'Neigung: 9°. Stolz: 100 %', 'Von links ist er gerade.')}
      <dl data-x="Projektlaufzeit: unwirtschaftlich"><dt>Tag 1</dt><dd>Heute geht es los. Das wird ein Wochenende.</dd><dt>Tag 9</dt><dd>Die Tür geht nach innen auf. Innen steht die Schubkarre.</dd><dt>Tag 64</dt><dd>Er ist schief. Von der Küche aus sieht man es nicht.</dd><dt>Tag 65</dt><dd>Man sieht es von der Küche aus.</dd><dt>Tag 118</dt><dd>Fertig. Jetzt weiß ich gar nicht, wohin nach der Arbeit.</dd><dt>Tag 119</dt><dd><b>Ich baue einen Anbau.</b></dd></dl>
      ${book('Nutzer hilft Nutzer. Unterbinden', [['Nachbar Ulf:', 'Ich hätte eine Wasserwaage gehabt.'], ['Bernd:', 'Ich weiß. Dann wär ich nach 2 Tagen fertig gewesen.']])}`,
      `<div class="wa-bau">Construction site! Enter at your own risk</div><h4 data-x="Plumb: no">Bernd’s Shed Diary</h4>
      ${shot(7, 'A man standing proudly in front of a crooked wooden shed', 'Tilt: 9°. Pride: 100%', 'It’s straight from the left.')}
      <dl data-x="Project duration: uneconomical"><dt>Day 1</dt><dd>Starting today. This will take a weekend.</dd><dt>Day 9</dt><dd>The door opens inwards. Inside is the wheelbarrow.</dd><dt>Day 64</dt><dd>It’s crooked. You can’t see it from the kitchen.</dd><dt>Day 65</dt><dd>You can see it from the kitchen.</dd><dt>Day 118</dt><dd>Finished. Now I don’t know where to go after work.</dd><dt>Day 119</dt><dd><b>I’m building an extension.</b></dd></dl>
      ${book('User helping user. Prevent', [['Ulf next door:', 'I had a spirit level you could have borrowed.'], ['Bernd:', 'I know. I’d have been done in 2 days.']])}`,
    ),
  },
  {
    id: 'h8', title: tr('Ist Mohrle auf dem Monitor?', 'Is Mohrle on the Monitor?'), by: 'Sabine', year: 1998, url: 'home.example/~sabine/mohrle.html', visits: 88431, css: ['#0b0b2b', '#ffe600', '#00001c', '#7ff6ff'],
    foot: tr('Diese Seite wird jeden Tag von Hand aktualisiert.', 'This page is updated by hand every day.'),
    body: () => tr(
      `<h4 data-x="Frage: automatisierbar">Ist Mohrle auf dem Monitor?</h4><div class="wa-ja">JA</div>
      ${shot(8, 'Eine Katze schläft auf einem alten Röhrenmonitor', 'Katze: 100 %. Umsatz: 0')}
      ${table('wa-tab', [['Montag', 'ja'], ['Dienstag', 'ja'], ['Mittwoch', 'ja'], ['Donnerstag', 'nein (Tierarzt)'], ['Freitag', 'ja, beleidigt']])}
      <h3>Häufige Fragen</h3><p><b>Warum liegt sie da?</b> Es ist warm. <b>Arbeiten Sie auch mal?</b> Unten links ist ein Stück Bildschirm frei.</p>
      ${book('Nostalgie: löschen', [['Sabine, 2009:', 'Wir haben jetzt einen Flachbildschirm. Mohrle ist nicht einverstanden. Der alte Monitor steht daneben. Er zeigt nichts an. Er ist nur für sie eingeschaltet.']], tr('Neues', 'News'))}`,
      `<h4 data-x="Question: automatable">Is Mohrle on the monitor?</h4><div class="wa-ja">YES</div>
      ${shot(8, 'A cat asleep on an old tube monitor', 'Cat: 100%. Revenue: 0')}
      ${table('wa-tab', [['Monday', 'yes'], ['Tuesday', 'yes'], ['Wednesday', 'yes'], ['Thursday', 'no (vet)'], ['Friday', 'yes, offended']])}
      <h3>Frequently asked</h3><p><b>Why does she lie there?</b> It’s warm. <b>Do you ever get any work done?</b> There’s a bit of screen free at the bottom left.</p>
      ${book('Nostalgia: delete', [['Sabine, 2009:', 'We have a flat screen now. Mohrle does not approve. The old monitor is standing next to it. It shows nothing. It’s only switched on for her.']], tr('Neues', 'News'))}`,
    ),
  },
]
export const home = (id: string) => homes.find((h) => h.id === id)!
export function homepage(h: Home) {
  const digits = (n: number) => String(n).padStart(6, '0').split('').map((d) => `<i>${d}</i>`).join('')
  const w = html(`<section class="wa-win wa-${h.id}" aria-label="${esc(h.title)}">
    <div class="wa-title"><b>${esc(h.title)}</b><button class="wa-x" aria-label="${tr('Schließen', 'Close')}"><i></i></button></div>
    <div class="wa-adr"><span>${tr('Adresse', 'Address')}</span><b>http://${h.url}</b></div>
    <div class="wa-doc" tabindex="0"><div class="wa-sheet">${h.body()}<footer><span>${tr('Sie sind Besucher Nr.', 'You are visitor no.')}</span> <span class="wa-count">${digits(h.visits)}</span><small>${h.foot}</small></footer></div></div>
    <div class="wa-state"><span>${tr('Fertig', 'Done')}</span><span>Internet</span></div>
  </section>`)
  return { el: w, tick: () => (w.querySelector('.wa-count')!.innerHTML = digits(h.visits + 1)) }
}
/** In the wall it is small, but nobody else has these colours. */
export function paintHome(g: G, h: Home) {
  const [bg, ink, sheet, words = '#222222'] = h.css
  g.fillStyle = bg
  g.fillRect(0, 0, TW, TH)
  g.fillStyle = ink + '30'
  for (let y = 0; y < TH; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < TW; x += 28) g.fillRect(x, y, 14, 14)
  box(g, 26, 22, TW - 52, TH, 0, sheet, ink)
  say(g, h.title, TW / 2, 62, `700 ${h.title.length > 22 ? 25 : 32}px "Comic Sans MS", "Comic Sans", cursive`, ink, 'center')
  photo(g, `/web/${h.id}.webp`, 40, 82, 210, 200, 0)
  g.fillStyle = words
  for (let i = 0; i < 9; i++) g.fillRect(264, 92 + i * 20, 130 - ((i * 37) % 50), 6)
  g.fillStyle = ink
  for (let i = 0; i < 3; i++) g.fillRect(40, 300 + i * 22, 368, 14)
}
