// Before a deploy: the licensed sounds are not in the repository, so a fresh clone would publish the site without them.
import { access, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const names = (await readFile(root + '.gitignore', 'utf8')).match(/^\/public\/(sfx|music)\/.+\.mp3(?=\r?$)/gm) ?? []
const there = await Promise.all(names.map((n) => access(root + n.slice(1)).then(() => true, () => false)))
const missing = names.filter((_, i) => !there[i])
if (missing.length) {
  console.error(`${missing.length} of ${names.length} licensed sounds are missing, nothing was published:\n` + missing.join('\n'))
  process.exit(1)
}
