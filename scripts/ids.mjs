// Writes server/ids.ts: everything the statistics may count, taken from the game itself. Part of `npm run build`.
import { readdir, writeFile } from 'node:fs/promises'
process.env.SLOP_LANG = 'de'
const { offers } = await import('../src/goods.ts')
const { skills } = await import('../src/skills.ts')
const { ways } = await import('../src/ways.ts')

const files = async (folder) => (await readdir(new URL(`../public/${folder}/`, import.meta.url)).catch(() => [])).filter((f) => f.endsWith('.webp')).map((f) => `${folder}/${f.slice(0, -5)}`)
const line = (name, list) => `export const ${name} = '${list.join(' ')}'.split(' ')\n`
await writeFile(
  new URL('../server/ids.ts', import.meta.url),
  '// Written by scripts/ids.mjs. Do not edit.\n' + line('endings', ways.map((w) => w.id)) + line('offers', offers.map((o) => o.id)) + line('skills', skills.map((s) => s.id)) + '/** folder/id, because every one of them can be shared. */\n' + line('pictures', [...(await files('pic')), ...(await files('clip'))].sort()),
)
