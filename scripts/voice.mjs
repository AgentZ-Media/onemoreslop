// Records the spoken lines with Higgsfield, 14 per job (2 credits), and cuts them apart.
// node scripts/voice.mjs            German, into public/say
// SLOP_LANG=en node scripts/voice.mjs   English, into public/say/en
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { eras, spoken, voice as narrator } from '../src/data.ts'
import { lines } from './lines.mjs'

const en = process.env.SLOP_LANG === 'en'
const dir = en ? 'public/say/en' : 'public/say'
const cli = join(process.env.APPDATA ?? homedir(), 'npm/node_modules/@higgsfield/cli/bin/higgsfield.js')
const pics = Object.values(eras).flat()
const voice = { ...narrator, ...Object.fromEntries(spoken.map((n) => ['bild-' + n, pics.find((p) => p.src.endsWith(`/${n}.webp`)).reply])) }
for (const id in lines) if (lines[id][+en]) voice[id] = lines[id][+en]
// Everything written since lives next to the part of the game it belongs to. The other characters have voices of their own.
for (const f of readdirSync('scripts/lines').filter((f) => f.endsWith('.json')))
  for (const [id, l] of Object.entries(JSON.parse(readFileSync(`scripts/lines/${f}`, 'utf8')))) if (l.who === 'kai') voice[id] = l[en ? 'en' : 'de']
// Only lines without a clip are recorded. Move a clip out of the folder to record it again.
const todo = Object.keys(voice).filter((id) => !existsSync(`${dir}/${id}.mp3`))
mkdirSync(dir, { recursive: true })
if (process.argv.includes('--list')) {
  for (const id of todo) console.log(id, '|', voice[id])
  process.exit()
}
async function record(ids) {
  const raw = `.media/voice-${en ? 'en-' : ''}${ids[0]}-${ids.length}.wav`
  if (!existsSync(raw)) {
    // What the voice gets wrong when it is spelled correctly. Long numbers are written out.
    const loud = (t) => (en ? t.replace('648,211', 'six hundred forty-eight thousand, two hundred eleven') : t.replace('Cyan', 'Zyan').replace('Probemonat', 'Probe-Monat').replace('648.211', 'sechshundertachtundvierzigtausend zweihundertelf').replace('28:97 Uhr', 'achtundzwanzig Uhr siebenundneunzig').replace('212 Zähne', 'zweihundertzwölf Zähne'))
    const prompt = ids.map((id) => loud(voice[id])).join(' <break time="2s"/> ')
    const { stdout } = await promisify(execFile)(process.execPath, [cli, 'generate', 'create', 'inworld_text_to_speech', '--prompt', prompt, '--voice', en ? 'Victoria (en)' : 'Johanna (de)', '--wait', '--json'], { encoding: 'utf8' })
    writeFileSync(raw, Buffer.from(await (await fetch(stdout.match(/"result_url":\s*"([^"]+)"/)[1])).arrayBuffer()))
  }
  const log = spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'silencedetect=n=-38dB:d=1.35', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1])
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1])
  const total = log.match(/Duration: (\d+):(\d+):([\d.]+)/).slice(1).reduce((a, v) => a * 60 + +v, 0)
  const cuts = []
  let from = 0
  starts.forEach((s, i) => {
    if (s - from > 0.15) cuts.push([from, s])
    from = ends[i] ?? total
  })
  if (total - from > 0.15) cuts.push([from, total])
  console.log(cuts.length, 'clips for', ids.length, 'lines:', cuts.map((c) => (c[1] - c[0]).toFixed(1)).join(' '))
  if (cuts.length !== ids.length) return
  cuts.forEach(([a, b], i) =>
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.max(0, a - 0.05)), '-to', String(b + 0.12), '-i', raw, '-ac', '1', '-ar', '44100', '-af', 'loudnorm=I=-17', '-b:a', '56k', `${dir}/${ids[i]}.mp3`]),
  )
}
const jobs = []
while (todo.length) jobs.push(todo.splice(0, 14))
// Two at a time is what the plan allows.
await Promise.all([0, 1].map(async () => { for (let j; (j = jobs.shift()); ) await record(j).catch((e) => console.log('FAILED', j[0], String(e).slice(0, 200))) }))
