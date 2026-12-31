import { defineConfig } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Emit crawlable language URLs from the very same markup as the auto-detect entry.
const german = [
  ['<html lang="en">', '<html lang="de">'],
  ['en_US', 'de_DE'],
  ['AI Slop Clicker Game', 'Das KI-Slop-Klickspiel'],
  [
    'Generate absurd AI posts, earn likes and take over the internet in five eras of AI slop. A free browser clicker with a real ending. No account needed.',
    'Erzeuge absurde KI-Posts, sammle Likes und übernimm das Internet in fünf Phasen. Ein kostenloses Klickspiel mit echtem Ende, direkt im Browser ohne Anmeldung.',
  ],
  [
    'Generate slop. Collect likes. Take over the internet.',
    'Generiere Slop. Sammle Likes. Übernimm das Internet.',
  ],
  ['Take a photo of a cat for me.', 'Mach mir ein Foto von einer Katze.'],
  ['>Generate<', '>Generieren<'],
  ['>EN<', '>DE<'],
  ['Internet slop', 'Internet-Slop'],
  ['/en/impressum/', '/impressum/'],
  ['/en/datenschutz/', '/datenschutz/'],
  ['Legal notice', 'Impressum'],
  ['>Privacy<', '>Datenschutz<'],
]
export default defineConfig({
  plugins: [
    {
      name: 'language-pages',
      apply: 'build',
      async closeBundle() {
        const page = await readFile('dist/index.html', 'utf8')
        for (const lang of ['en', 'de']) {
          let html = page.replaceAll(
            /(canonical" href="|og:url" content=")https:\/\/onemoreslop.com\//g,
            '$1https://onemoreslop.com/' + lang + '/',
          )
          if (lang === 'de') for (const [a, b] of german) html = html.replaceAll(a, b)
          await mkdir('dist/' + lang, { recursive: true })
          await writeFile('dist/' + lang + '/index.html', html)
        }
      },
    },
  ],
})
