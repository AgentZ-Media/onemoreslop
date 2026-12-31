// Two languages, side by side in the code: tr('Deutsch', 'English'). Switching reloads the page; the game resumes from its save.
declare const process: { env: Record<string, string | undefined> }
const browser = typeof location !== 'undefined'
const pick = () => {
  if (!browser) return process.env.SLOP_LANG // scripts read the same texts
  // /de/ and /en/ are pages of their own. Everywhere else the last choice counts, then the browser.
  const asked = new URLSearchParams(location.search).get('lang') ?? location.pathname.match(/^\/(de|en)\b/)?.[1]
  try {
    return asked ?? localStorage.getItem('slop-lang') ?? navigator.language
  } catch {
    return asked ?? navigator.language
  }
}
/** The switch walks through these in order. */
export const langs = ['de', 'en'] as const
export const lang: (typeof langs)[number] = (pick() ?? 'de').startsWith('de') ? 'de' : 'en'
export const tr = <T>(de: T, en: T): T => (lang === 'en' ? en : de)
export function speakNext() {
  const to = langs[(langs.indexOf(lang) + 1) % langs.length]
  try {
    localStorage.setItem('slop-lang', to)
  } catch {
    // The address says it as well.
  }
  const next = new URL(location.href)
  next.searchParams.delete('lang')
  next.pathname = `/${to}/`
  location.href = next.href
}
