import { defineConfig } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// The page is written in German. /de/ and /en/ are the same page with an address of their own, for links and search engines.
const english = [
  ['<html lang="de">', '<html lang="en">'],
  ['de_DE', 'en_US'],
  ['Das KI-Slop-Spiel', 'The AI Slop Game'],
  [
    'Ein Knopf, eine KI, 8,3 Milliarden Menschen. Kostenloses Browserspiel über das Internet, solange es noch da ist. Vier Enden, ohne Anmeldung.',
    'One button, one AI, 8.3 billion people. A free browser game about the internet, while it lasts. Four endings, no account needed.',
  ],
]
export default defineConfig({
  plugins: [
    {
      name: 'language-pages',
      apply: 'build',
      async closeBundle() {
        const page = await readFile('dist/index.html', 'utf8')
        for (const lang of ['de', 'en']) {
          let html = page.replaceAll(/(canonical" href="|og:url" content=")https:\/\/onemoreslop.com\//g, '$1https://onemoreslop.com/' + lang + '/')
          if (lang === 'en') for (const [a, b] of english) html = html.replaceAll(a, b)
          await mkdir('dist/' + lang, { recursive: true })
          await writeFile('dist/' + lang + '/index.html', html)
        }
      },
    },
  ],
})
