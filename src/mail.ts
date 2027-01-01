// The people of the story, and what they write. Their messages arrive in the inbox of the apps and as a short note on the page.
import { decide, game, gift, has, income, open, rule, run, save, worth } from './kit'
import type { Run } from './eco'
import { tr } from './lang'

export type Who = 'mama' | 'horst' | 'marlene' | 'torben' | 'voss' | 'rita' | 'nele' | 'kevin' | 'oma' | 'kai'
export const folk: Record<Who, { name: string; role: string; face: string }> = {
  mama: { name: 'Mama', role: tr('Deine Mutter', 'Your mother'), face: '/scene/who-mama.webp' },
  horst: { name: 'Horst', role: tr('Karpfenfreund', 'Friend of carp'), face: '/scene/who-horst.webp' },
  marlene: { name: 'Marlene', role: tr('Illustratorin', 'Illustrator'), face: '/scene/who-marlene.webp' },
  torben: { name: 'Torben', role: tr('Kommentiert', 'Comments'), face: '/scene/who-torben.webp' },
  voss: { name: 'Dr. Voss', role: tr('Investor', 'Investor'), face: '/scene/who-voss.webp' },
  rita: { name: 'Rita', role: tr('Bürgermeisterin von Baggersee', 'Mayor of Little Puddle'), face: '/scene/who-rita.webp' },
  nele: { name: 'Nele', role: tr('Zeichnet Katzen', 'Draws cats'), face: '/scene/who-nele.webp' },
  kevin: { name: 'Kevin', role: tr('Praktikant im Keller', 'Intern in the cellar'), face: '/scene/who-kevin.webp' },
  oma: { name: tr('Oma', 'Grandma'), role: tr('Deine Oma', 'Your grandmother'), face: '/scene/who-oma.webp' },
  kai: { name: 'Kai', role: tr('Daumen', 'Thumb'), face: '/cut/kai.webp' },
}
export type Msg = { me?: boolean; text: string; pic?: string }
/** Something somebody wants to know. Answers may be given in the inbox or wherever the question is shown. */
export type Option = { id: string; text: string; reply?: string; axis?: Partial<Run['axis']>; leads?: string }
export type Question = { beat: string; options: Option[] }
export type Chat = { who: Who; msgs: Msg[]; unread: number; ask?: Question }
/** Kept with the run: newest conversation first. */
export const inbox = () => (run.store.inbox ??= []) as Chat[]
/** Whom the player has heard of by now. Everybody else turns up when they write for the first time. */
export const met = (who: Who) => {
  const since: Partial<Record<Who, boolean>> = { kevin: open('keller'), marlene: has('stil'), nele: has('finger3'), rita: false, voss: false }
  return since[who] !== false || inbox().some((c) => c.who === who)
}
const ears: ((c: Chat, m: Msg) => void)[] = []
export const onMail = (f: (c: Chat, m: Msg) => void) => void ears.push(f)
export const unread = () => inbox().reduce((a, c) => a + c.unread, 0)
export function write(who: Who, m: string | Msg, ask?: Question) {
  const list = inbox()
  let c = list.find((x) => x.who === who)
  if (c) list.splice(list.indexOf(c), 1)
  else c = { who, msgs: [], unread: 0 }
  list.unshift(c)
  const msg = typeof m === 'string' ? { text: m } : m
  c.msgs.push(msg)
  if (msg.me) c.unread = 0
  else c.unread++
  if (ask) c.ask = ask
  for (const f of ears) f(c, msg)
  save()
  return c
}
/** The player picks one of the answers. Turns it into a decision 'beat:id' and lets the other side reply. */
export function answer(who: Who, id: string) {
  const c = inbox().find((x) => x.who === who)
  const o = c?.ask?.options.find((x) => x.id === id)
  if (!c?.ask || !o) return
  const beat = c.ask.beat
  c.ask = undefined
  write(who, { me: true, text: o.text })
  decide(`${beat}:${o.id}`, o.axis)
  if (rule('fanpost')) game.earn(Math.max(gift(10), worth('bild', 20, 180), income() * 180), new DOMRect(innerWidth / 2, innerHeight / 2, 0, 0))
  if (o.reply) setTimeout(() => write(who, o.reply!), 1600)
}

