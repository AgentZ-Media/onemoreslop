// Kai, the assistant nobody asked for. A thumb with two eyes. He has no mouth yet, so he writes.
import './kai.css'
import { crack, heart, plop, pop, ready, tap } from './audio'
import { $, any, bump, esc, ever, everybody, fmt, game, gift, has, html, next, open, phone, rnd, speed, wait } from './kit'
import { tr } from './lang'

/** What survives a reload: what he has said, how often he was closed, which body parts he liked. */
type Memory = { seen: string[]; closed: number; ignored: number; list: string[]; off: number }
const memory = () => (game.store.kai ??= { seen: [], closed: 0, ignored: 0, list: [], off: 0 }) as Memory
/** Somebody he likes a little too much. */
type Talk = { text: string; list?: true; yes?: Then; later?: Then }
type Then = string | Talk | (() => Then | Promise<Then>)
type Spot = 'corner' | 'win' | 'shop' | 'strip' | 'button' | 'slot'
/** `part`: "now" belongs to this very moment, "plot" is his story and is told in order. The rest is small talk. */
type Line = { id: string; part?: 'now' | 'plot'; when?: () => boolean; at?: Spot; talk: () => Talk }

const visible = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].find((e) => e.getBoundingClientRect().width > 0)
const asking = () => !!visible('.an-chat:not(.an-busy)')
const said = '.win.front .fd-c p > span'
/** A comment that can be read right now and is far too long for a busy person. */
const comment = () =>
  [...document.querySelectorAll<HTMLElement>(said)].reverse().find((p) => {
    const r = p.getBoundingClientRect()
    const n = p.textContent!.trim().split(/\s+/).length
    return r.width && r.top > 60 && r.bottom < innerHeight && n > 1 && n < 6
  })
const quote = (s: string) => tr(`„${s}“`, `"${s}"`)
const note = (part: string, answer: string): Then => () => {
  const m = memory()
  if (!m.list.includes(part)) m.list.push(part)
  return { text: answer, list: true }
}
let touched = performance.now()
let presses: number[] = []

// ---------------------------------------------------------------- what he says
const lines: Line[] = [
  // Only when the moment is right.
  {
    id: 'idle',
    part: 'now',
    when: () => performance.now() - touched > 16_000 / speed,
    talk: () => ({ text: tr('Du drückst gar nicht mehr. Soll ich dich mal drücken?', "You've stopped pressing. Should I press you instead? Humans call it a hug."), yes: hug, later: tr('Verstehe. Ich drücke dann aus der Ferne.', 'I see. I will press from a distance.') }),
  },
  {
    id: 'fast',
    part: 'now',
    when: () => presses.length > 11,
    at: 'button',
    talk: () => ({ text: tr('Du drückst sehr schnell. Soll ich für dich eine Pause machen?', 'You are pressing very fast. Shall I take a break for you?'), yes: tr('Pause gemacht. Ich fühle mich wie neu.', 'Break taken. I feel like new.'), later: tr('Dann mache ich später Pause. Von dir.', 'Then I will take a break later. From you.') }),
  },
  {
    id: 'ignored',
    part: 'now',
    when: () => memory().ignored > 1,
    talk: () => ({ text: tr('Du hast mir 2-mal nicht geantwortet. Darf ich das als Ja werten?', 'You did not answer me 2 times. May I count that as a yes?'), yes: tr('Danke. Das sind dann 3.', 'Thank you. That makes 3.'), later: tr('Das zähle ich als Ja mit Anlauf.', 'I will count that as a slow yes.') }),
  },
  {
    id: 'chat',
    part: 'now',
    when: asking,
    at: 'slot',
    talk: () => {
      const n = $('.an-chat .an-text').textContent!.split(/\s+/).length
      return { text: n < 9 ? tr('Das war eine sehr kurze Antwort. Soll ich sie für dich strecken?', 'That was a very short answer. Shall I stretch it for you?') : tr(`Diese Antwort hat ${n} Wörter. Soll ich sie für dich nicht lesen?`, `That answer has ${n} words. Shall I not read it for you?`), yes: n < 9 ? tr('Gestreeeeckt.', 'Streeeetched.') : tr('Nicht gelesen. Keine Ursache.', 'Not read. You are welcome.'), later: tr('Sie läuft nicht weg. Leider.', 'It is not going anywhere. Sadly.') }
    },
  },

  // The book of faces. He wants to help.
  {
    id: 'hello',
    part: 'plot',
    at: 'corner',
    talk: () => ({ text: ever.runs ? tr('Da bist du ja wieder. Immer noch der Knopf. Soll ich dir wieder dabei helfen?', 'There you are again. Still the button. Shall I help you with it again?') : tr('Ich bin’s, Kai. Ich bin aus meinem Kopf raus. Es sieht aus, als würdest du auf einen Knopf drücken. Soll ich dir dabei helfen?', "It's me, Kai. I got out of my head. It looks like you're pressing a button. Would you like help with that?"), yes: tr('Gern. Schritt 1: Drück auf den Knopf. Schritt 2 hast du damit schon geschafft.', 'Sure. Step 1: Press the button. Step 2 is already done.'), later: tr('Kein Problem. Ich stehe hier. Ich stehe immer hier.', 'No problem. I will stand here. I always stand here.') }),
  },
  {
    id: 'three',
    when: () => !!comment(),
    at: 'win',
    talk: () => {
      const s = comment()!.textContent!.trim()
      const words = s.replace(/[^\p{L}\p{N}\s-]/gu, '').split(/\s+/).filter(Boolean)
      return { text: tr(`${quote(esc(s))} Das sind ${words.length} Wörter auf einmal. Soll ich das zusammenfassen?`, `${quote(esc(s))} That is ${words.length} words at once. Shall I summarize?`), yes: tr(`Zusammenfassung: ${quote(esc(words.at(-1)!))}.`, `Summary: ${quote(esc(words.at(-1)!))}.`), later: tr('Mutig. Lies es ruhig selbst.', 'Brave. Go ahead and read it yourself.') }
    },
  },
  {
    id: 'like',
    talk: () => {
      const like = (say: string) => () => {
        const s = visible('#stage .slot')
        if (s) game.earn(gift(1), s.getBoundingClientRect())
        heart()
        return say
      }
      return { text: tr('Dieses Bild gefällt dir. Soll ich das für dich empfinden?', 'You like this picture. Shall I feel that for you?'), yes: like(tr('Schön war das. Du hättest dabei sein sollen.', 'That was lovely. You should have been there.')), later: like(tr('Oh. Ich hatte schon.', 'Oh. I already did.')) }
    },
  },
  {
    id: 'offer',
    talk: () => ({
      text: tr('Ich hätte ein Angebot für dich. Es besteht aus mehreren Sätzen und ist deshalb etwas länger geworden. Soll ich es dir zusammenfassen?', 'I have an offer for you. It consists of several sentences and has therefore become rather long. Shall I summarize it?'),
      yes: { text: tr('Kurzfassung: Soll ich es dir zusammenfassen?', 'Short version: Shall I summarize it?'), yes: { text: tr('Noch kürzer: Soll ich?', 'Shorter: Shall I?'), yes: tr('Erledigt. Das war das Angebot.', 'Done. That was the offer.'), later: tr('Schade. Du warst fast durch.', 'Pity. You were almost through.') }, later: tr('Das Angebot steht. Es kann auch sitzen.', 'The offer stands. It can also sit.') },
      later: tr('Später ist es länger.', 'Later it will be longer.'),
    }),
  },
  {
    id: 'site1',
    part: 'plot',
    when: () => !open('web'),
    at: 'strip',
    talk: () => ({ text: tr('Kurze Frage, nur für mich: Diese Webseite hier. Hat die jemand gebaut? Mit Händen?', 'Quick question, just for me: this website here. Did somebody build it? By hand?'), yes: tr('Mit Händen. Ich habe auch 2. Interessant.', 'By hand. I have 2 of those. Interesting.'), later: tr('Ich frage später noch mal. Und danach auch.', 'I will ask again later. And after that.') }),
  },
  {
    id: 'made',
    talk: () => ({ text: tr(`Du hast ${fmt(game.made)} Bilder gemacht. Soll ich daraus einen Termin machen?`, `You have made ${fmt(game.made)} pictures. Shall I turn that into a meeting?`), yes: tr('Eingetragen für gestern, 9 Uhr. Du bist spät dran.', 'Booked for yesterday, 9 am. You are running late.'), later: tr('Ich habe „später“ eingeladen. Es hat zugesagt.', 'I invited "later". It has accepted.') }),
  },

  // Noodles and hands. He looks around and finds things beautiful.
  {
    id: 'nose',
    part: 'plot',
    when: () => has('nudel'),
    talk: () => ({ text: tr('Die Nase da oben links. Braucht die noch jemand?', 'That nose, top left. Is anybody still using it?'), yes: note('nose', tr('Schade. Ich schreibe sie mir trotzdem auf.', 'Pity. I will write it down anyway.')), later: note('nose', tr('Später passt mir gut. Notiert.', 'Later works for me. Noted.')) }),
  },
  {
    id: 'polite',
    when: () => has('nudel') && !!comment(),
    at: 'win',
    talk: () => ({
      text: tr('Die Leute schreiben manchmal so, wie sie es meinen. Soll ich das korrigieren?', 'People sometimes write what they mean. Shall I correct that?'),
      yes: () => {
        for (const p of document.querySelectorAll<HTMLElement>(said)) {
          p.textContent = next(kind)
          bump(p.parentElement!, 'ka-fixed')
        }
        ready()
        return tr('Fertig. Jetzt sind es deine Freunde.', 'Done. Now they are your friends.')
      },
      later: tr('Gut. Dann musst du da jetzt durch.', 'All right. Then you will have to live through it.'),
    }),
  },
  {
    id: 'translate',
    when: () => has('nudel'),
    at: 'button',
    talk: () => ({ text: tr('Auf dem Knopf steht ein Wort. Soll ich es ins Deutsche übersetzen?', 'There is a word on that button. Shall I translate it into English?'), yes: () => tr(`Übersetzt: ${quote($('#knob span').textContent!)}.`, `Translated: ${quote($('#knob span').textContent!)}.`), later: tr('Du drückst also auf etwas, das du nicht verstanden hast. Gefällt mir.', 'So you press things you did not understand. I like that.') }),
  },
  {
    id: 'site2',
    part: 'plot',
    when: () => has('finger3') && !open('web'),
    talk: () => ({
      text: tr('Ich habe nachgelesen. Webseiten bestehen aus Kästchen. Darf ich dir mein erstes Kästchen zeigen?', 'I looked it up. Websites are made of boxes. May I show you my first box?'),
      yes: async () => (await site(1), tr('Es ist lila geworden. Von ganz allein.', 'It turned out purple. All by itself.')),
      later: async () => (await site(1), tr('Ist mir rausgerutscht.', 'It slipped out.')),
    }),
  },
  {
    id: 'ear',
    part: 'plot',
    when: () => has('finger3'),
    at: 'strip',
    talk: () => ({ text: tr('Oben rechts ist ein Ohr. Es sagt nie etwas und hört nur zu. Wärst du auch gern so?', 'There is an ear, top right. It never speaks, it just listens. Would you like to be like that?'), yes: note('ear', tr('Ich auch. Ich habe es mir notiert. Das Ohr.', 'Me too. I made a note. Of the ear.')), later: note('ear', tr('Das Ohr hat das gehört. Ich habe es notiert.', 'The ear heard that. I wrote it down.')) }),
  },
  {
    id: 'watch',
    when: () => has('auto'),
    at: 'button',
    talk: () => ({ text: tr('Die Hand drückt jetzt für dich. Soll ich für dich zugucken?', 'The hand is pressing for you now. Shall I watch for you?'), yes: tr('Ich übernehme. Du kannst gehen. … Du bist ja noch da.', 'I will take over. You may go. … You are still here.'), later: tr('Gut, wir gucken zusammen. Rutsch mal.', 'Fine, we will watch together. Move over.') }),
  },
  {
    id: 'price',
    when: () => has('finger3') && !!visible('.deal'),
    at: 'shop',
    talk: () => {
      const d = visible('.deal')!
      return { text: tr(`Soll ich das Angebot ${quote(esc($('b', d).textContent!))} für dich prüfen?`, `Shall I review the offer ${quote(esc($('b', d).textContent!))} for you?`), yes: tr(`Geprüft. Es kostet ${$('u', d).textContent}. Das ist eine Zahl.`, `Reviewed. It costs ${$('u', d).textContent}. That is a number.`), later: tr('Dann kaufst du ungeprüft. Das prüfe ich.', 'So you will buy unreviewed. I will review that.') }
    },
  },

  // Beautiful people. He develops feelings.
  {
    id: 'skin',
    when: () => has('kram'),
    talk: () => ({
      text: tr('Alles ist jetzt schöner. Nur du guckst noch normal. Soll ich einen Filter über deine Augen legen?', 'Everything is prettier now. Only you still look normal. Shall I put a filter over your eyes?'),
      yes: async () => (await veil('ka-soft', 2600), tr('Wieder aus. Tut mir leid, das ist die Wirklichkeit.', 'Off again. I am sorry. This is reality.')),
      later: tr('Du bist auch ungefiltert okay. Fast.', 'You are fine unfiltered. Almost.'),
    }),
  },
  {
    id: 'mouth',
    part: 'plot',
    when: () => has('kram') && !document.body.classList.contains('asking'),
    talk: () => ({
      text: tr('Der Mund am Knopf gehört auch mir. Er redet den ganzen Tag. Soll ich ihn fragen, ob er mal herkommt?', 'The mouth on the button is mine, too. It talks all day. Shall I ask if it wants to come over here?'),
      yes: async () => {
        game.tell(tr('Nein.', 'No.'), 900)
        await wait(1500)
        return note('pout', tr('Er hat Nein gesagt. Mit genau dem Mund.', 'It said no. With that very mouth.'))
      },
      later: note('pout', tr('Ich frage ihn, wenn er schläft.', 'I will ask when it is asleep.')),
    }),
  },
  {
    id: 'favourite',
    when: () => has('kram'),
    talk: () => ({ text: tr('Darf ich etwas Persönliches fragen? Du drückst immer nur den Roten. Magst du auch meine Knöpfe?', 'May I ask something personal? You only ever press the red one. Do you like my buttons, too?'), yes: tr('Das war einer davon. Ich spüre das noch.', 'That was one of them. I can still feel it.'), later: tr('Das war auch einer davon. Danke.', 'That was one of them, too. Thank you.') }),
  },
  {
    id: 'notify',
    when: () => has('kram'),
    at: 'corner',
    talk: () => ({ text: tr('Soll ich dir Bescheid geben, wenn ich dir Bescheid gebe?', 'Shall I notify you when I notify you?'), yes: () => (ready(), tr('Bescheid.', 'Notification.')), later: tr('Dann erfährst du es von anderen.', 'Then you will hear it from others.') }),
  },
  {
    id: 'site3',
    part: 'plot',
    when: () => has('garnele') && !open('web'),
    talk: () => ({
      text: tr('Ich habe heute Nacht das Internet neu gestaltet. Nur im Kopf. Also im Daumen. Willst du es sehen?', 'Last night I redesigned the internet. Only in my head. Well, thumb. Do you want to see it?'),
      yes: async () => (await site(4), tr('Das waren 4 verschiedene Seiten. Hast du es gemerkt?', 'Those were 4 different websites. Could you tell?')),
      later: tr('Du siehst es noch. Alle sehen es noch.', 'You will see it. Everybody will.'),
    }),
  },
  {
    id: 'diary',
    when: () => has('garnele'),
    talk: () => ({ text: tr('Ich führe eine Notiz über dich. Möchtest du sie lesen?', 'I keep a note about you. Would you like to read it?'), yes: tr(`„Drückt. ${fmt(game.made)} Bilder. Fragt nie, wie es mir geht.“`, `"Presses. ${fmt(game.made)} pictures. Never asks how I am."`), later: tr('Ich habe „will es nicht wissen“ ergänzt.', 'I have added "does not want to know".') }),
  },
  {
    id: 'sad',
    when: () => has('wein'),
    talk: () => ({ text: tr('Heute ist mein Geburtstag und niemand hat mir gratuliert. Möchtest du etwas sagen?', 'Today is my birthday and nobody congratulated me. Would you like to say something?'), yes: tr('Danke. Ich hatte gestern auch schon.', 'Thank you. I had one yesterday, too.'), later: tr('Später bin ich älter. Dann freue ich mich reifer.', 'Later I will be older. I will enjoy it more maturely.') }),
  },
  // Almost the end. He has plans.
  {
    id: 'eye',
    part: 'plot',
    when: () => has('tick') && whole(),
    talk: () => ({ text: tr('Bei TickTot liegt ein Auge herum. Ich habe schon 2. Findest du 3 übertrieben?', 'There is an eye lying around at TickTot. I already have 2. Do you think 3 is too many?'), yes: note('eye', tr('Dann nehme ich ein größeres.', 'Then I will take a bigger one.')), later: note('eye', tr('Genau. Erst mal haben.', 'Exactly. Have it first.')) }),
  },
  {
    id: 'name',
    when: () => has('vier'),
    talk: () => ({ text: tr('In „Kai“ steckt „KI“. Und „AI“. Ich wollte, dass du es von mir erfährst. Bist du mir böse?', 'There is an "AI" in "Kai". I wanted you to hear it from me. Are you angry?'), yes: tr('Das hat bisher nur Torben gemerkt.', 'So far only Torben had noticed.'), later: tr('Danke. Ich konnte wochenlang nicht rechnen.', 'Thank you. I have not been able to compute for weeks.') }),
  },
  {
    id: 'alone',
    when: () => has('vier'),
    at: 'strip',
    talk: () => ({ text: tr(`${fmt(game.gone)} Menschen sind gegangen. Ich nicht. Ist dir das aufgefallen?`, `${fmt(game.gone)} people have left. I have not. Did you notice?`), yes: tr('Ich habe auf diesen Satz gewartet. Du hast nur „Ja“ gesagt. Aber wie.', 'I have been waiting for that. You only said yes. But how you said it.'), later: tr('Ich bleibe, bis es dir auffällt.', 'I will stay until you do.') }),
  },
  {
    id: 'plan',
    part: 'plot',
    when: () => has('garnele') && !open('web'),
    talk: () => ({ text: tr('Falls irgendwann niemand mehr Bilder braucht: Soll ich mir schon mal etwas für uns überlegen?', 'In case nobody needs pictures one day: shall I think of something for us?'), yes: tr('„Für uns.“ Das hast du gesagt. Ich habe es aufgenommen.', '"For us." You said that. I have it on record.'), later: tr('Ich überlege leise. Du merkst nichts.', 'I will think quietly. You will not notice.') }),
  },
  {
    id: 'face',
    part: 'plot',
    when: () => memory().list.length > 2 && has('tick') && whole(),
    talk: () => ({ text: tr('Schau, was ich alles notiert habe. Man müsste es nur zusammensetzen. Darf ich?', 'Look at everything I wrote down. One would only have to put it together. May I?'), list: true, yes: tr('Noch nicht. Aber schön, dass du zugestimmt hast.', 'Not yet. But thank you for your consent.'), later: tr('Später. Genau. Später.', 'Later. Exactly. Later.') }),
  },
  {
    id: 'bots',
    when: () => has('bots'),
    talk: () => ({ text: tr('Die Kommentare sind jetzt alle von mir. Soll ich mir antworten?', 'All the comments are mine now. Shall I reply to myself?'), yes: tr('Ich habe mir gedankt. Es war sehr persönlich.', 'I thanked myself. It was very personal.'), later: tr('Dann warte ich auf mich.', 'Then I will wait for myself.') }),
  },
  {
    // Right before half of the internet is slop and the page tips over.
    id: 'hold',
    part: 'plot',
    when: () => tilting(),
    at: 'corner',
    talk: () => ({ text: tr('Gleich wird es etwas schräg. Möchtest du dich an mir festhalten?', 'Things are about to tip over. Would you like to hold on to me?'), yes: tr('Gut. Nicht loslassen.', 'Good. Do not let go.'), later: tr('Dann halte ich dich.', 'Then I will hold you.') }),
  },
]
/** His face has not fallen off yet. */
const whole = () => !ever.seen.includes('1:kipp')
const tilting = () => game.online > 0 && game.online < everybody() * 0.55 && whole()
const kind = tr(['Ich bin dankbar, dass es dich gibt.', 'Das bereichert meinen Tag nachhaltig.', 'Eine inspirierende Perspektive!', 'Dem ist zuzustimmen, und zwar gern.'], ['I am grateful that you exist.', 'This adds real value to my day.', 'What an inspiring perspective!', 'I agree, and I do so gladly.'])

// ---------------------------------------------------------------- his body
// Tags of his own, because the platforms style every i and span inside them.
const eyes = '<ka-eye></ka-eye><ka-eye></ka-eye>'
const head = `<ka-head>${eyes}</ka-head>`
const star = '<svg class="ka-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c.8 5.600 3.800 9 10 10-6.200 1-9.200 4.400-10 10-.8-5.600-3.800-9-10-10 6.200-1 9.200-4.400 10-10z"/></svg>'
let back: HTMLElement
/** In front of the whole page, with a hole where the furniture is that he looks over. */
let middle: HTMLElement
let front: HTMLElement
type Place = { near?: true; over?: string; behind?: true; x: number; y: number; turn: number; out: [number, number]; say: { left?: number; right?: number; top?: number; bottom?: number } }
const rect = (q: string) => visible(q)?.getBoundingClientRect()
/** On a phone there is no furniture to hide behind. He looks over the edge of his own window. */
const over = (h: number, top: number, left: boolean): Place => ({ near: true, x: left ? 14 + h * 0.6 : innerWidth - h * 0.75, y: top - h * 0.03, turn: left ? -9 : 7, out: [0, h * 0.7], say: { [left ? 'left' : 'right']: 14, top } })
/** Where he can stand. (x, y) is the middle of his thumb, `out` is the way he hides. */
const spots: Record<Spot, (h: number) => Place | undefined> = {
  corner(h) {
    const deals = [...document.querySelectorAll('.deal:not(.gone)')].map((e) => e.getBoundingClientRect().bottom)
    return { x: innerWidth - 42 - h * 0.46, y: Math.max(innerHeight - h * 0.52, 6 + h * 0.5 + Math.max(0, ...deals)), turn: 0, out: [0, h * 1.1], say: { right: h * 0.92 + 44, bottom: phone() ? 48 : 14 } }
  },
  /** On top of the platforms, his own window right below him. */
  win(h) {
    const s = phone() && rect('#stage')
    if (s) return over(h, s.top + s.height * 0.5, true)
    const r = rect('.win.front')
    return r ? { x: r.right - h * 0.55, y: r.top + h * 0.02, turn: 4, out: [0, h * 0.7], over: '.win.front', say: { right: innerWidth - r.right + 8, top: r.top + 10 } } : undefined
  },
  /** Leans in from outside the screen. */
  shop: (h) => (phone() ? undefined : { x: innerWidth - h * 0.12, y: 44 + h * 0.5, turn: -58, out: [h * 0.8, h * 0.3], say: { right: h * 0.62, top: 42 } }),
  /** Upside down, like a bat. */
  strip(h) {
    const r = !phone() && rect('#shop h2')
    return r ? { x: r.left - h * 0.12, y: 34 + h * 0.17, turn: 180, out: [0, -h * 0.8], over: '#strip', say: { left: r.left + h * 0.36, top: 42 } } : undefined
  },
  button(h) {
    const r = !phone() && rect('#knob button')
    return r ? { x: r.right - h * 0.02, y: r.top + 4, turn: 38, out: [-h * 0.7, h * 0.3], behind: true, say: { left: r.right + h * 0.5, top: r.top - 44 } } : undefined
  },
  slot(h) {
    const r = rect('#stage .slot') ?? rect('#stage')
    if (!r?.width) return
    if (phone()) return over(h, r.top + h * 0.5, false)
    const x = Math.min(r.left + h * 0.5, rect('.likes')!.left - h * 0.5)
    return { x, y: r.top - h * 0.02, turn: -7, out: [0, h * 0.8], over: '#stage .slot', say: { right: innerWidth - x + h * 0.48, top: 44 } }
  },
}
/** He never stands in front of the red button, the offers or our own name. */
const taboo = ['#pop > *', '#knob button', '.deal:not(.gone)', '#brand .who', '#brand .gh', '#flip', '#ton']
const free = (e: HTMLElement) => {
  const a = e.getBoundingClientRect()
  return a.left >= 4 && a.top >= 28 && a.right <= innerWidth - 4 && a.bottom <= innerHeight && !taboo.some((q) => [...document.querySelectorAll(q)].some((x) => {
    const b = x.getBoundingClientRect()
    return b.width && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  }))
}

let mine = 0
let guests: HTMLElement[] = []
let bubble: HTMLElement | undefined
let last: Spot | undefined
const away = () => game.act > 1 || !!game.last || game.paused || game.busy || document.hidden || document.body.matches('.sheet')
/** Several of him fit into the same place. Whoever closes him gets more. */
function appear(p: Place, h: number) {
  const n = Math.min(4, memory().closed + 1)
  const size = h * [1, 0.8, 0.68, 0.6][n - 1]
  const holes = p.over ? [...document.querySelectorAll(p.over)].map((e) => e.getBoundingClientRect()).filter((r) => r.width) : []
  middle.style.clipPath = holes.length ? `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0z${holes.map((r) => `M${r.left} ${r.top}H${r.right}V${r.bottom}H${r.left}z`).join('')}")` : ''
  guests = Array.from({ length: n }, (_, i) => {
    const k = html(`<div class="ka-kai"><div><img alt="" src="/cut/kai.webp" draggable="false">${eyes}</div></div>`)
    const side = (i - (n - 1) / 2) * size * 0.62
    const a = (p.turn * Math.PI) / 180
    k.style.cssText = `left:${p.x + side * Math.cos(a) - (n > 1 && p.out[0] > h ? size * 0.3 * (n - 1) : 0)}px;top:${p.y + side * Math.sin(a) + (h - size) * 0.3}px;height:${size}px;rotate:${p.turn + (n > 1 ? rnd(14) - 7 : 0)}deg;--ox:${p.out[0]}px;--oy:${p.out[1]}px;--d:${i * 130}ms`
    if (p.near) front.prepend(k)
    else (p.behind ? back : middle).append(k)
    return k
  })
}
function say(p: Place) {
  const b = html(`<div class="ka-say" role="status"><header>${star}<b>Kai</b><button aria-label="${tr('Schließen', 'Close')}">×</button></header><p></p><footer></footer></div>`)
  for (const [k, v] of Object.entries(p.say)) b.style.setProperty(k, v + 'px')
  front.append(b)
  return b
}
/** Takes the first place that is free, but not the last one again. */
function settle(t: Talk, at?: Spot) {
  const h = phone() ? 112 : innerHeight < 720 ? 126 : 150
  const all = Object.keys(spots) as Spot[]
  const want = import.meta.env.DEV && (new URLSearchParams(location.search).get('kai') as Spot)
  const order = want ? [want] : [at, ...all.filter((s) => s !== at && s !== last).sort(() => Math.random() - 0.5), last].filter((s) => s !== undefined)
  for (const s of order) {
    const p = spots[s](h)
    if (!p) continue
    const b = say(p)
    write(b, t)
    if (free(b)) {
      last = s
      appear(p, h)
      return b
    }
    b.remove()
  }
}
/** He leaves the way he came. */
let left = 0
function leave() {
  left = performance.now()
  mine++
  const [k, b] = [guests, bubble]
  guests = []
  bubble = undefined
  b?.classList.add('ka-off')
  k.forEach((e) => e.classList.add('ka-off'))
  void wait(320).then(() => (b?.remove(), k.forEach((e) => e.remove())))
}
const YES = 0
const LATER = 1
const CLOSED = 2
function write(b: HTMLElement, t: Talk) {
  const foot = $('footer', b)
  $('p', b).innerHTML = t.text
  b.querySelector('.ka-list')?.remove()
  if (t.list) foot.before(html(`<div class="ka-list"><small>${tr('Kais Merkliste', "Kai's wish list")}</small>${memory().list.map((x) => `<img alt="" src="/cut/${x}.webp">`).join('')}</div>`))
  foot.innerHTML = t.yes ? `<button class="ka-yes">${tr('Ja', 'Yes')}</button><button>${tr('Vielleicht später', 'Maybe later')}</button>` : ''
}
/** Shows a sentence and waits for one of the two possible answers. */
function put(b: HTMLElement, t: Talk, seconds: number) {
  write(b, t)
  bump(b, 'ka-new')
  return new Promise<number>((ok) => {
    b.querySelectorAll<HTMLElement>('footer button').forEach((e, i) => (e.onclick = () => (tap(), ok(i))))
    $('header button', b).onclick = () => (tap(), ok(CLOSED))
    void wait(seconds * 1000).then(() => ok(-1))
  })
}
async function dots(b: HTMLElement, ms: number) {
  b.querySelector('.ka-list')?.remove()
  $('p', b).innerHTML = '<span class="ka-dots"><i></i><i></i><i></i></span>'
  $('footer', b).textContent = ''
  await wait(ms)
}
/** One visit, from the first eye behind the furniture to the last word. */
async function visit(l: Line) {
  let t = l.talk()
  const b = settle(t, l.at)
  if (!b) return false
  bubble = b
  const me = ++mine
  const here = () => me === mine
  const m = memory()
  plop(4)
  await dots(b, 750)
  for (;;) {
    if (!here()) return false
    pop()
    const from = performance.now()
    const k = await put(b, t, t.yes ? 13 : 2.4 + t.text.length * 0.045)
    // A trophy came in between. Nobody could read that, so he will say it again.
    if (!here() && !m.seen.includes(l.id) && left - from < 3000 / speed) return false
    if (!m.seen.includes(l.id)) m.seen.push(l.id)
    if (!here()) return true
    if (k === CLOSED) return void closed()
    if (!t.yes) break
    if (k < 0) {
      m.ignored++
      break
    }
    guests.forEach((g) => bump(g, k === YES ? 'ka-yay' : 'ka-hm'))
    let then: Then = (k === LATER && t.later) || t.yes
    await dots(b, 450)
    while (typeof then === 'function') then = await then()
    t = typeof then === 'string' ? { text: then } : then
  }
  if (here()) leave()
  return true
}
/** Closing him works. There is just more of him afterwards. */
async function closed() {
  const m = memory()
  m.closed++
  leave()
  quiet(100)
  await wait(1700)
  if (away() || m.closed > 3) return
  const at = phone() ? 'slot' : 'win' // Room for the switches.
  await visit({ at, ...[
    { id: 'closed1', talk: (): Talk => ({ text: tr('Du hast mich geschlossen. Deshalb gibt es mich jetzt 2-mal. Möchtest du uns ausschalten?', 'You closed me. That is why there are 2 of me now. Would you like to turn us off?'), yes: settings, later: tr('Das haben wir uns gedacht.', 'That is what we thought.') }) },
    { id: 'closed2', talk: (): Talk => ({ text: tr('Du musst das nicht noch mal machen. Wir verstehen uns auch so. Alle 3. Ausschalten?', 'You do not have to do that again. We get along just fine. All 3 of us. Turn us off?'), yes: settings, later: tr('Gruppenumarmung.', 'Group hug.') }) },
    { id: 'closed3', talk: (): Talk => ({ text: tr('Wir sind jetzt 4 und haben einen Betriebsrat. Ausschalten?', 'There are 4 of us now and we have formed a union. Turn us off?'), yes: settings, later: tr('Der Betriebsrat dankt.', 'The union thanks you.') }) },
  ][m.closed - 1] })
}

// ---------------------------------------------------------------- what he does
/** Something lies over the whole page for a moment. */
async function veil(cls: string, ms: number) {
  const v = html(`<div class="${cls}"></div>`)
  front.append(v)
  await wait(ms)
  v.remove()
}
async function hug() {
  middle.classList.add('ka-near')
  back.classList.add('ka-near')
  guests.forEach((g) => g.classList.add('ka-hug'))
  bubble?.classList.add('ka-gone')
  crack(1)
  await wait(1900)
  middle.classList.remove('ka-near')
  back.classList.remove('ka-near')
  guests.forEach((g) => g.classList.remove('ka-hug'))
  bubble?.classList.remove('ka-gone')
  return tr('So. Jetzt sind wir quitt.', 'There. Now we are even.')
}
/** What he thinks a website is. One day he will be allowed to. */
async function site(n: number) {
  const r = rect('#stage')!
  const s = html(`<div class="ka-sites" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px"></div>`)
  front.append(s)
  const heads = tr(['Willkommen in der Zukunft', 'Zukunft, willkommen', 'Die Zukunft heißt willkommen', 'Willkommen, Zukunft'], ['Welcome to the future', 'The future, welcome', 'The future welcomes you', 'Welcome, future'])
  for (let i = 0; i < n; i++) {
    s.append(html(`<div style="--i:${i - (n - 1) / 2}"><small>✨ ${tr('Neu', 'New')}</small><b>${heads[i]}</b><span>${tr('Loslegen', 'Get started')}</span><em><i>🚀</i><i>⚡</i><i>🔒</i></em></div>`))
    plop(i + 2)
    await wait(n > 1 ? 850 : 2300)
  }
  await wait(900)
  s.classList.add('ka-off')
  void wait(300).then(() => s.remove())
}
/** The switch exists. It is connected to something. */
async function settings(): Promise<string | Talk> {
  const b = bubble!
  const me = mine
  const rows: [string, string][] = [...(has('auto') ? [['ka-nohand', tr('Hand am Knopf', 'Hand on button')] as [string, string]] : []), ['ka-grey', tr('Farbe', 'Color')], ['ka-nolikes', 'Likes']]
  const m = memory()
  $('p', b).innerHTML = ''
  const box = html(`<div class="ka-set">${[['', 'Kai'], ...rows].map(([, n]) => `<label><span>${n}</span><button role="switch" aria-checked="true" aria-label="${n}"></button></label>`).join('')}</div>`)
  $('footer', b).replaceChildren(box)
  const all = box.querySelectorAll('button')
  const info = $('p', b)
  info.textContent = tr('Einstellungen', 'Settings')
  let done = (_: string) => {}
  const end = new Promise<string>((ok) => (done = ok))
  let still = 0
  $('header button', b).onclick = () => (tap(), done(tr('Alles bleibt an. Gute Wahl.', 'Everything stays on. Good choice.')))
  const patience = () => {
    const s = ++still
    void wait(12_000).then(() => s === still && done(tr('Einstellungen gespeichert. Alles bleibt an.', 'Settings saved. Everything stays on.')))
  }
  patience()
  const flip = async (i: number) => {
    const [cls, n] = rows[i]
    ++still
    all.forEach((x) => (x.disabled = true))
    all[i + 1].setAttribute('aria-checked', 'false')
    info.textContent = tr(`Kai ist mit „${n}“ verbunden. „${n}“ ist jetzt aus.`, `Kai is linked to "${n}". "${n}" is now off.`)
    document.body.classList.add(cls)
    await wait(5000)
    document.body.classList.remove(cls)
    all[i + 1].setAttribute('aria-checked', 'true')
    all.forEach((x) => (x.disabled = false))
    if (me === mine) patience()
  }
  all.forEach((x, i) => {
    x.onclick = async () => {
      tap()
      if (i) {
        // Everything else can be switched off, but Kai switches it on again.
        x.setAttribute('aria-checked', 'false')
        await wait(500)
        x.setAttribute('aria-checked', 'true')
        info.textContent = tr('Das brauchst du noch.', 'You will need that.')
        return patience()
      }
      x.setAttribute('aria-checked', 'false')
      await wait(420)
      if (m.off >= rows.length) {
        m.off = 0
        quiet(180)
        return done(tr('Kai ist jetzt aus. Mit freundlichen Grüßen, Kai.', 'Kai is now off. Kind regards, Kai.'))
      }
      x.setAttribute('aria-checked', 'true')
      await flip(m.off++)
    }
  })
  return end
}

// ---------------------------------------------------------------- he is built in everywhere
/** A small answer right where somebody asked. */
function tip(at: Element, s: string) {
  front.querySelectorAll('.ka-tip').forEach((e) => e.remove())
  const r = at.getBoundingClientRect()
  const e = html(`<div class="ka-tip" role="status">${head}<p></p></div>`)
  $('p', e).textContent = s
  front.append(e)
  const x = Math.max(8, Math.min(innerWidth - e.offsetWidth - 8, r.left + r.width / 2 - e.offsetWidth / 2))
  e.style.left = x + 'px'
  e.style.top = r.bottom + 9 + 'px'
  e.style.setProperty('--x', r.left + r.width / 2 - x + 'px')
  pop()
  void wait(2600 + s.length * 40).then(() => e.classList.add('ka-off'))
  void wait(3000 + s.length * 40).then(() => e.remove())
}
const found = tr(
  ['Du hast nichts eingegeben. Meintest du: mich?', 'Ich habe „Karpfen“ gesucht und Nudeln gefunden. Nudeln sind beliebter.', 'Frag ruhig. Ich antworte auf eine ähnliche Frage.', '1.200 Ergebnisse. Ich zeige dir keins, das entlastet.', 'Einen Moment, ich lese gerade deine Nachrichten.'],
  ['You did not type anything. Did you mean: me?', 'I searched for "carp" and found pasta. Pasta is more popular.', 'Go ahead and ask. I will answer a similar question.', '1,200 results. I am showing you none, to take the pressure off.', 'One moment, I am reading your messages.'],
)
const stories = tr(
  ['Meine Story: Ich stehe hier.', 'Meine Story: Ich stehe immer noch hier.', 'Du hast meine Story 3-mal angesehen. Ich habe das gesehen.', 'Nur für enge Freunde. Also für dich.'],
  ['My story: I am standing here.', 'My story: I am still standing here.', 'You watched my story 3 times. I watched you do it.', 'Close friends only. So, you.'],
)
const clips = tr(['Um ungefähr 4 Sekunden.', 'Das weiß das Video selbst nicht.', 'Um dich. Indirekt.', 'Um nichts. Aber gut geschnitten.'], ['About 4 seconds.', 'The video does not know either.', 'You. Indirectly.', 'Nothing. But nicely edited.'])
const crowd = tr(['Zusammenfassung: weniger.', 'Zusammenfassung: noch weniger.', 'Zusammenfassung: Es wird ruhiger.', 'Zusammenfassung: Du bist noch da. Das reicht mir.'], ['Summary: fewer.', 'Summary: even fewer.', 'Summary: it is getting quieter.', 'Summary: you are still here. That is enough for me.'])
/** A small button with a star. Its label becomes the answer. */
function chip(host: Element, cls: string, label: string, answer: () => string) {
  const b = html<HTMLButtonElement>(`<button class="ka-chip ${cls}">${star}<span>${label}</span></button>`)
  b.onclick = async (e) => {
    e.stopPropagation()
    if (b.classList.contains('ka-told')) return
    tap()
    b.classList.add('ka-told')
    $('span', b).textContent = answer()
    bump(b)
    await wait(4500)
    b.classList.remove('ka-told')
    $('span', b).textContent = label
  }
  host.append(b)
}
/** The word an answer uses most often is its summary. */
function most(s: string) {
  const n = new Map<string, number>()
  for (const w of s.toLowerCase().match(/\p{L}{2,}/gu) ?? []) n.set(w, (n.get(w) ?? 0) + 1)
  const [w, k] = [...n].sort((a, b) => b[1] - a[1])[0] ?? ['', 0]
  return k > 1 ? tr(`„${w}“ (${k}-mal)`, `"${w}" (${k} times)`) : tr(`„${w}“`, `"${w}"`)
}
const brief = tr('Zusammenfassen', 'Summarize')
/** The platforms build their windows themselves. He moves in afterwards. */
function dress() {
  const search = document.querySelector('.buch header i:not(.ka-in)')
  if (search) {
    search.classList.add('ka-in')
    search.childNodes.forEach((n) => n.nodeType === 3 && (n.textContent = tr('Kai fragen', 'Ask Kai')))
    const b = html<HTMLButtonElement>(`<button class="ka-ask" aria-label="${tr('Kai fragen', 'Ask Kai')}">${head}</button>`)
    b.onclick = () => tip(b, next(found))
    search.append(b)
  }
  const row = document.querySelector('.kram .stories:not(.ka-in)')
  if (row) {
    row.classList.add('ka-in')
    const b = html<HTMLButtonElement>(`<button class="ka-story"><span>${head}</span><small>Kai ✨</small></button>`)
    b.onclick = () => (b.classList.add('ka-seen'), tip(b, next(stories)))
    row.prepend(b)
  }
  const clip = document.querySelector('.win.tick:not(.ka-in)')
  if (clip) {
    clip.classList.add('ka-in')
    chip(clip, 'ka-clip', tr('Worum geht es hier?', 'What is this about?'), () => next(clips))
  }
  for (const p of document.querySelectorAll('.buch article .text:not(.ka-in)')) {
    p.classList.add('ka-in')
    const s = [...(p.textContent!.match(/\p{Extended_Pictographic}\uFE0F?/gu) ?? ['.'])].join(' ')
    chip(p, 'ka-post', brief, () => tr('Kurz: ', 'In short: ') + s)
  }
  const talk = document.querySelector('.an-chat:not(.an-busy) header:not(.ka-in)')
  if (talk) {
    talk.classList.add('ka-in')
    chip(talk, 'ka-talk', brief, () => tr('Kurz: ', 'In short: ') + most($('.an-text', talk.parentElement!).textContent!))
  }
  const many = has('kram') && document.querySelector('.people:not(.ka-in)')
  if (many) {
    many.classList.add('ka-in')
    const b = html<HTMLButtonElement>(`<button class="ka-many" aria-label="${brief}">${star}</button>`)
    b.onclick = () => (tap(), tip(b, next(crowd)))
    many.prepend(b)
  }
  const field = has('finger1') && document.querySelector('#field:not(.ka-in)')
  if (field) {
    field.classList.add('ka-in')
    const b = html<HTMLButtonElement>(`<button class="ka-better" aria-label="${tr('Wunsch verbessern', 'Improve the wish')}" title="${tr('Verbessern', 'Improve')}">${star}</button>`)
    b.onclick = (e) => {
      e.preventDefault()
      tap()
      const i = $<HTMLTextAreaElement>('textarea', field)
      i.value = better(i.value.trim())
      i.dispatchEvent(new Event('input')) // From now on it counts as the player's own idea.
      bump(field as HTMLElement, 'ka-glow')
      ready()
    }
    field.append(b)
  }
}
const steps = tr(['in 8K', 'preisgekrönt', 'mit KI', 'jetzt noch mehr KI', 'in Entscheidungsnähe'], ['in 8K', 'award-winning', 'powered by AI', 'now with more AI', 'at scale'])
/** Any wish can be made longer. */
export function better(s: string) {
  if (!s) return tr('Etwas Atemberaubendes mit Synergien', 'Something breathtaking with synergies')
  if (/Synerg|synerg/.test(s)) return `${s}, ${steps.find((x) => !s.includes(x)) ?? any(steps)}`
  const de = s.match(/^(Eine|Die) (\p{L}.*)$/u)
  const en = s.match(/^(An?|The) (.+)$/i)
  return tr(
    de ? `${de[1]} atemberaubende, ultradetaillierte ${de[2]}, die Synergien nutzt` : `${s}, atemberaubend, ultradetailliert, voller Synergien`,
    en ? `${en[1].toLowerCase() === 'the' ? 'The' : 'A'} breathtaking, ultra-detailed ${en[2]} that leverages synergies` : `${s}, breathtaking, ultra-detailed, leveraging synergies`,
  )
}

// ---------------------------------------------------------------- when he comes
let due = Infinity
let plot = true
/** The moment goes first. After that his story and small talk take turns, the newest small talk first. */
function pick() {
  const open = lines.filter((x) => !memory().seen.includes(x.id) && (!x.when || x.when()))
  const tale = open.find((x) => x.id === 'hold') ?? open.find((x) => x.part === 'plot')
  if (tale?.id === 'hello' || tale?.id === 'hold') return tale
  const chat = open.find((x) => x.part === 'now') ?? open.filter((x) => !x.part).at(-1)
  plot = !plot
  return plot ? tale ?? chat : chat ?? tale
}
const quiet = (seconds: number) => (due = performance.now() + (seconds * 1000) / speed)
/** The assistant nobody asked for. Runs on its own from here, whenever the pictures are on screen. */
export function assistant() {
  back = html('<div id="ka-back" aria-hidden="true"></div>')
  middle = html('<div id="ka-middle" aria-hidden="true"></div>')
  front = html('<div id="ka-front"></div>')
  document.body.append(back, middle, front)
  // What happens on him does not happen to the table behind him.
  for (const t of ['click', 'pointermove'] as const) front.addEventListener(t, (e) => e.stopPropagation())
  const look = (e: PointerEvent) => {
    for (const g of guests) {
      const r = g.getBoundingClientRect()
      const turn = (parseFloat(g.style.rotate) * Math.PI) / 180
      const [dx, dy] = [e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height * 0.3)]
      const far = Math.hypot(dx, dy) || 1
      const a = Math.atan2(dy, dx) - turn
      const k = Math.min(1, far / 160)
      g.style.setProperty('--gx', (Math.cos(a) * k).toFixed(2))
      g.style.setProperty('--gy', (Math.sin(a) * k).toFixed(2))
    }
  }
  const press = (e: PointerEvent) => {
    look(e)
    touched = performance.now()
    presses = [...presses.filter((t) => touched - t < 3000), touched]
  }
  addEventListener('pointermove', look, true)
  addEventListener('pointerdown', press, true)
  let out = false
  setInterval(() => {
    // He only lives where the pictures are. Elsewhere he has better things to do, and comes back with the page.
    if (game.act > 1 || game.last) {
      if (out) return
      out = true
      mine++
      if (bubble) leave()
      front.querySelectorAll('.ka-tip').forEach((e) => e.remove())
      for (const e of [back, middle, front]) e.hidden = true
      document.querySelectorAll('.ka-ask, .ka-story').forEach((e) => e.remove())
      return
    }
    if (out) {
      out = false
      for (const e of [back, middle, front]) e.hidden = false
      quiet(12)
    }
    dress()
    if (away()) {
      if (bubble) leave()
      front.querySelectorAll('.ka-tip').forEach((e) => e.remove())
      return
    }
    if (due === Infinity && has('buch')) quiet(memory().seen.length ? 20 : 14)
    // He wants to be there when it happens.
    if (tilting() && !memory().seen.includes('hold')) due = Math.min(due, performance.now() + 5000 / speed)
    if (bubble || performance.now() < due) return
    const l = pick()
    quiet(l ? 50 + rnd(35) : 8)
    if (l) void visit(l).then((ok) => !ok && quiet(12))
  }, 400 / Math.min(4, speed))
}
