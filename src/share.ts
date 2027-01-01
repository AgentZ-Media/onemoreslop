// Sharing. Every ending and every picture has an address of its own; stats.ts counts who arrives there.
import { lang } from './lang'
import { count, linkNames, type Kind } from './stats'

export type Shared = { kind: Kind; id: string; title: string; text: string; image?: Blob }
const idOf = (kind: Kind, id: string) => (kind === 'page' ? '1' : id)
export const shareUrl = (kind: Kind, id: string) => `https://onemoreslop.com/${lang}/?${linkNames[kind][lang === 'de' ? 0 : 1]}=${encodeURIComponent(idOf(kind, id))}`
/** Opens the share sheet of the device, otherwise copies the link. Says which of the two happened. */
export async function share(s: Shared): Promise<'shared' | 'copied' | 'no'> {
  const url = shareUrl(s.kind, s.id)
  const done = <T>(how: T) => (count(`teilen:${linkNames[s.kind][0]}:${idOf(s.kind, s.id)}`), how)
  try {
    const files = s.image ? [new File([s.image], `${s.id}.png`, { type: s.image.type })] : undefined
    if (navigator.share) return await navigator.share(files && navigator.canShare?.({ files }) ? { files, title: s.title, text: `${s.text} ${url}` } : { title: s.title, text: s.text, url }), done('shared')
    await navigator.clipboard.writeText(`${s.text} ${url}`)
    return done('copied')
  } catch {
    return 'no'
  }
}
