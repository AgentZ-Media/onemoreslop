// Voice messages: what is said, and which recording it is. scripts/lines/apps.json holds the same lines for the studio.
import { tr } from '../lang'
import type { Who as Folk } from '../mail'

export const voices: Record<Folk, [id: string, text: string, seconds: number][]> = {
  mama: [['app-mama1', tr('Ist das schon an? Hallo? Ich glaube, das ist noch nicht an.', 'Is this on? Hello? I do not think this is on yet.'), 5], ['app-mama2', tr('So, ich lege jetzt auf. Wo lege ich denn auf?', 'Right, I am hanging up now. Where do I hang up?'), 4]],
  horst: [['app-horst1', tr('So. Hör mal. … Genau.', 'Right. Listen. … Exactly.'), 6], ['app-horst2', tr('Er hat gebissen. War ein Ast. Schöner Ast.', 'Got a bite. It was a branch. Nice branch.'), 5]],
  marlene: [['app-marlene1', tr('Ich nehme das auf, weil meine Finger blau sind.', 'I am recording this because my fingers are blue.'), 4], ['app-marlene2', tr('Version 21 ist fertig. Es ist wieder Version 1.', 'Version 21 is done. It is version 1 again.'), 4]],
  torben: [['app-torben1', tr('Test, Test. AI Slop.', 'Testing, testing. AI slop.'), 3], ['app-torben2', tr('Ich wollte nur sagen … ach, egal.', 'I just wanted to say… oh, never mind.'), 4]],
  voss: [['app-voss1', tr('Ich spreche doppelt so schnell. Das spart dir ein Leben.', 'I am talking at double speed. It saves you a lifetime.'), 3], ['app-voss2', tr('Kurze Frage: Wem gehört eigentlich dein Gesicht?', 'Quick question: who owns your face?'), 3]],
  rita: [['app-rita1', tr('Hier spricht die Bürgermeisterin. Das war die ganze Durchsage.', 'This is your mayor speaking. That was the whole announcement.'), 5]],
  nele: [['app-nele1', tr('Pst. Sie schnurrt gerade. Hörst du das?', 'Shh. She is purring right now. Can you hear it?'), 5]],
  kevin: [['app-kevin1', tr('Ich flüstere, weil Server 4 einen leichten Schlaf hat.', 'I am whispering because server 4 is a light sleeper.'), 4]],
  oma: [['app-oma1', tr('Hallo? Ich spreche jetzt in die Lupe.', 'Hello? I am talking into the magnifying glass now.'), 4]],
  kai: [['app-kai1', tr('Ich habe keinen Mund. Das hier ist deine Stimme, nur tiefer.', 'I have no mouth. This is your voice, only lower.'), 5], ['app-kai2', tr('Das war 1 Sekunde Stille. Ich habe sie für dich gemacht.', 'That was 1 second of silence. I made it for you.'), 4]],
}
export const voiceOf = (text: string) => Object.values(voices).flat().find((v) => v[1] === text)
/** What the player says when they hold the microphone. */
export const mine = tr(['(Atmen)', '(Ein Stuhl. Dann nichts.)', '(Jemand sagt im Hintergrund „noch eins“.)', '(Rascheln. Vermutlich Nudeln.)'], ['(Breathing)', '(A chair. Then nothing.)', '(Somebody in the background says “one more”.)', '(Rustling. Probably noodles.)'])
