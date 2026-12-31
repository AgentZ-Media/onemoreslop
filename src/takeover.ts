import type { Locale } from './i18n'
import { icon } from './icons'

const copy = {
  de: {
    assistant: 'Dein KI-Assistent',
    headline: 'Gute Frage!',
    sub: 'Ich habe deinen Klick für dich zusammengefasst.',
    extra: 'Du möchtest also klicken. Hier sind 17 Gründe, warum das absolut richtig ist.',
    more: 'Soll ich tiefer eintauchen?',
    yes: 'Ja',
    review: 'War diese Antwort hilfreich?',
    thought: 'Denkt seit 0 Sekunden nach',
    done: '100 % authentisch',
    watch: 'LIVE · 0 Zuschauer',
    only: 'Nur für dich',
    share: 'Jetzt auch als Podcast',
    fake: 'Generieren?',
    again: 'Neu formulieren',
    bot: 'Kommentar-Bot',
    message: 'Endlich sagt es mal jemand. 🙏',
    close: 'Schließen',
    skip: 'Überspringen',
    memory: 'Kontextfenster voll',
    summary: 'Kurzfassung der Kurzfassung',
    quote: 'Ich habe geweint. Dann habe ich gelernt, wie ich Tränen skalieren kann.',
    reactions: 'Gefällt 8,2 Mrd. Bots',
    verified: 'KI-geprüft',
    next: 'Als Nächstes',
  },
  en: {
    assistant: 'Your AI assistant',
    headline: 'Great question!',
    sub: 'I summarized your click for you.',
    extra: 'So you want to click. Here are 17 reasons why you’re absolutely right.',
    more: 'Should I dive deeper?',
    yes: 'Yes',
    review: 'Was this answer helpful?',
    thought: 'Thought for 0 seconds',
    done: '100% authentic',
    watch: 'LIVE · 0 viewers',
    only: 'Just for you',
    share: 'Now also a podcast',
    fake: 'Generate?',
    again: 'Rewrite',
    bot: 'Comment bot',
    message: 'Finally someone said it. 🙏',
    close: 'Close',
    skip: 'Skip',
    memory: 'Context window full',
    summary: 'Summary of the summary',
    quote: 'I cried. Then I learned how to scale my tears.',
    reactions: 'Liked by 8.2B bots',
    verified: 'AI-verified',
    next: 'Up next',
  },
}

// Real buttons and privacy controls keep a clear path through the simulated spam.
// The layout is deterministic, including when a late-game save is reloaded.
export function takeover(root: HTMLElement, era: number, lang: Locale, dismiss: () => void) {
  root.replaceChildren()
  if (era < 4) return
  const t = copy[lang]
  const x = '<i class="exit">' + icon('close') + '</i>'
  const row = (title: string) => '<span class="byline">' + icon('stars') + title + x + '</span>'
  const add = (name: string, html: string) => {
    const b = document.createElement('button')
    b.className = 'intrusion ' + name
    b.innerHTML = html
    b.title = t.close
    b.onclick = () => {
      b.remove()
      dismiss()
    }
    root.append(b)
    return b
  }
  const image = (name: string, index: number, title: string, subtitle: string) =>
    add(
      'viral ' + name,
      row(title) +
        '<img alt="" src="/feed/' +
        era +
        '-' +
        index +
        '.webp"><span class="reactions">' +
        icon('heart') +
        subtitle +
        '</span>',
    )
  const pill = (name: string, text: string) => add('sticker ' + name, icon('stars') + text + x)
  image('recommended', 1, t.only, t.reactions)
  add(
    'reply',
    row(t.assistant) +
      '<strong>' +
      t.headline +
      '</strong><span>' +
      t.sub +
      '</span><span>' +
      t.more +
      '</span><span class="answers"><b>' +
      t.yes +
      '</b><b>' +
      t.yes +
      '</b></span>',
  )
  add('comment', row(t.bot + ' #847') + '<strong>' + t.message + '</strong>')
  pill('thinking', t.thought)
  if (era === 4) return

  image('stream', 4, t.watch, t.done)
  image('next', 2, t.next, t.verified)
  image('podcast', 3, t.share, t.reactions)
  add('review', row(t.review) + '<span class="stars">★★★★★</span>')
  add('essay', row(t.summary) + '<strong>' + t.extra + '</strong><span>' + t.quote + '</span>')
  pill('verified', t.verified)
  pill('fake', t.fake)
  pill('paraphrase', t.again)
  pill('memory', t.memory)
  const dodge = pill('dodge', t.skip)
  dodge.onpointerenter = (e) => {
    if (e.pointerType === 'mouse' && !document.body.classList.contains('still')) {
      dodge.classList.add('escaped')
      dodge.onpointerenter = null
    }
  }
}
