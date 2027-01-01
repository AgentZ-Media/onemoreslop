// What messengers show for a shared link. The page itself stays the same.
import { endings, folders } from './keys.ts'

const base = 'https://onemoreslop.com'
const words = {
  de: {
    ende: (n) => [`Jemand hat Ende ${n} von ${endings.length} gefunden.`, 'Mehr wird nicht verraten. Ein Knopf, eine KI, 8,3 Milliarden Menschen. Kostenlos im Browser, ohne Anmeldung.'],
    bild: () => ['Dieses Bild hat niemand gemacht.', 'Es hat trotzdem Likes. Ein Knopf, eine KI, 8,3 Milliarden Menschen. Kostenlos im Browser, ohne Anmeldung.'],
  },
  en: {
    ende: (n) => [`Somebody found ending ${n} of ${endings.length}.`, 'That is all we can say. One button, one AI, 8.3 billion people. Free in your browser, no account.'],
    bild: () => ['Nobody made this picture.', 'It got likes anyway. One button, one AI, 8.3 billion people. Free in your browser, no account.'],
  },
}
const names = { ende: ['de', 'ende'], end: ['en', 'ende'], bild: ['de', 'bild'], pic: ['en', 'bild'] }

/** The page with a preview of its own, or nothing if this is not a link to an ending or a picture. */
export async function card(env, url) {
  const name = Object.keys(names).find((k) => url.searchParams.has(k))
  if (!name) return
  const [lang, kind] = names[name]
  const id = url.searchParams.get(name)
  if (kind === 'ende' ? !endings.includes(id) : !folders.has(id)) return
  const [title, text] = words[lang][kind](endings.indexOf(id) + 1)
  const own = kind === 'ende' ? `/scene/end-${id}-2.webp` : `/${folders.get(id)}/${id}.webp`
  const found = await env.ASSETS.fetch(new Request(url.origin + own, { method: 'HEAD' }))
  const image = found.ok && found.headers.get('Content-Type')?.startsWith('image/') ? own : '/share.jpg'
  const page = await env.ASSETS.fetch(new Request(url, { headers: { Accept: 'text/html' } }))
  if (page.status !== 200) return page
  const headers = new Headers(page.headers)
  headers.delete('ETag') // It belongs to the page without a preview.
  const say = (content) => ({ element: (e) => void e.setAttribute('content', content) })
  const drop = { element: (e) => void (image === own && e.remove()) }
  return new HTMLRewriter()
    .on('meta[property="og:title"]', say(title))
    .on('meta[property="og:description"]', say(text))
    .on('meta[property="og:locale"]', say(lang === 'de' ? 'de_DE' : 'en_US'))
    .on('meta[property="og:url"]', say(`${base}/${lang}/?${name}=${id}`))
    .on('meta[property="og:image"]', say(base + image))
    .on('meta[property="og:image:alt"]', say(title))
    .on('meta[property="og:image:width"]', drop)
    .on('meta[property="og:image:height"]', drop)
    .on('meta[name="twitter:image"]', say(base + image))
    .transform(new Response(page.body, { status: 200, headers }))
}
