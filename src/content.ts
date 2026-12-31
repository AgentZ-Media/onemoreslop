import { reply, retries } from './reactions'
import type { Locale } from './i18n'
import { captions, captionsEn } from './captions'
import { copy, prompts } from './extra'
import { more } from './more'
import { questions } from './stories'
import { icon } from './icons'

export type Post = { era: number; id: number; serial: number; variation?: number; custom?: string }
export const pic = (p: Post) => '/feed/' + p.era + '-' + (p.id % 12) + '.webp'
export const movie = (p: Post) =>
  p.era === 3 && p.id <= 1 ? ['/pasta.mp4', '/cat.mp4'][p.id] : p.era === 4 && p.id === 0 ? '/rescue.mp4' : ''
export const question = (p: Post, lang: Locale) =>
  p.id >= 12 ? questions[lang][p.era - 1][p.id - 12] : undefined
export function promptFor(p: Post, lang: Locale) {
  if (p.custom) return p.custom
  const q = question(p, lang)
  if (q) return q.prompt
  if (p.variation !== undefined) return retries[lang][p.era - 1][p.variation]
  if (movie(p)) return copy[lang].videos[p.era === 4 ? 2 : p.id]
  if (p.id < 6) return prompts[lang][p.era - 1][p.id]
  return more[p.era - 1][p.id - 6][lang]
}
export function alt(p: Post, lang: Locale) {
  if (p.id >= 12) return promptFor(p, lang)
  if (p.id < 6) return (lang === 'de' ? captions : captionsEn)[p.era - 1][p.id]
  return more[p.era - 1][p.id - 6][lang === 'de' ? 'altDe' : 'altEn']
}
const order = [0, 1, 6, 2, 12, 3, 7, 13, 4, 8, 14, 5, 9, 15, 10, 16, 11, 17, 18]
export function sample(era: number, n: number, serial: number): Post {
  const ix = ((n % order.length) + order.length) % order.length
  const id = order[ix]
  // Every set includes all of the motifs. Vary their order on subsequent passes.
  const offset = Math.max(0, Math.floor(n / order.length))
  return {
    era,
    variation: offset > 0 && ix % 2 === 0 ? (ix + offset + id) % 4 : undefined,
    id: id < 12 ? (id + offset * 5) % 12 : 12 + ((id - 12 + offset * 3) % 7),
    serial,
  }
}
export function match(base: Post, value: string, lang: Locale) {
  if (!value.trim() || value === promptFor(base, lang)) return base
  const tokens = (s: string) => s.toLowerCase().match(/\p{L}{4,}/gu) ?? []
  const terms = tokens(value)
  let id = base.id,
    best = 0
  for (let i = 0; i < 19; i++) {
    const p = { ...base, id: i, variation: undefined }
    const words = tokens(promptFor(p, lang) + ' ' + alt(p, lang))
    const score = terms.reduce((s, w) => s + (words.some((t) => t.includes(w)) ? w.length : 0), 0)
    if (score > best) {
      best = score
      id = i
    }
  }
  return { ...base, id, custom: value.trim() }
}
export const escapeText = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export const names = [
  'Toni',
  'Sam',
  'Minka',
  'Andrea',
  'Udo',
  'Renate',
  'Luna',
  'Andi',
  'Lina',
  'Rolf',
  'Abendrot',
  'Katrin',
  'Meryem',
  'Leo',
  'Ina',
  'Chris',
]
export function avatar(id: number) {
  return id === 16
    ? '<i class="avatar bot">' + icon('stars') + '</i>'
    : '<img width="34" height="34" alt="" class="avatar" src="/faces/' + id + '.webp">'
}
export function comment(p: Post, lang: Locale, bots: number, index = 0) {
  const t = copy[lang],
    n = p.serial + index
  const q = question(p, lang)
  const isBot =
    p.era === 5
      ? index !== 4 || p.serial % 3 !== 0
      : p.era === 4
        ? index > 0 || n % 3 === 0
        : p.era === 3
          ? index % 3 !== 0 || n % 4 === 0
          : bots > 0 && n % 4 === 0
  const id = isBot ? 16 : 2 + ((n * 5) % 14)
  let text = isBot ? t.bots[n % t.bots.length] : t.humans[n % t.humans.length]
  if (index === 0 && !q) text = reply(p.era, p.id, lang)
  if (index === 0 && q) text = q.comment
  if (p.era === 5 && index === 4 && !isBot) text = t.humans[7]
  if (p.era >= 4 && isBot && index > 0 && index % 3 === 2)
    text = '@' + ['Mia', 'Alex', 'Sofia', 'Udo', 'Toni', 'Sam'][(n - 1) % 6] + ' ' + t.bots[index % 2 ? 3 : 8]
  const author = isBot
    ? ['Mia', 'Alex', 'Sofia', 'Udo', 'Toni', 'Sam'][n % 6] + ' · Auto ' + (100 + ((n * 71) % 900))
    : names[id]
  return (
    '<span class="comment">' +
    avatar(id) +
    '<span><b>' +
    author +
    '</b> ' +
    escapeText(text) +
    '</span></span>'
  )
}
export function card(p: Post, lang: Locale, bots: number, story: boolean, network: boolean) {
  const t = copy[lang],
    q = question(p, lang)
  const channel = p.era === 3 ? 0 : p.era >= 4 && (!network || p.serial % 2) ? 1 : 2
  const title = t.platforms[channel]
  const summary =
    (story ? (lang === 'de' ? 'Ich habe geweint. ' : 'I cried. ') : '') + (q ? q.prompt : t.sub[channel])
  return (
    '<article class="social ch' +
    channel +
    '"><div class="mast">' +
    title +
    '<small>' +
    t.only +
    '</small></div><p>' +
    escapeText(summary) +
    '</p>' +
    (q
      ? '<p>' + q.answer.join(' ') + '</p>'
      : '<img class="thumb" src="' +
        pic(p) +
        '" alt="' +
        escapeText(alt(p, lang)).replaceAll('"', '&quot;') +
        '">') +
    comment(p, lang, bots) +
    '</article>'
  )
}
