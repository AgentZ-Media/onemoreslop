// Shrinks the era pictures (880 px originals) for the one-page game.
// node scripts/pics.mjs
import { mkdirSync, readdirSync } from 'node:fs'
import sharp from 'sharp'

const from = '.media/old-public/feed/'
mkdirSync('public/pic', { recursive: true })
await Promise.all(
  readdirSync(from)
    .filter((f) => /^[1-4]-/.test(f))
    .map((f) => sharp(from + f).resize(600, 600).webp({ quality: 74 }).toFile('public/pic/' + f)),
)
