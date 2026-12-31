// Turns the originals in .media/new into what the page loads: cutouts with alpha, small faces, clips, sounds.
// node scripts/pack.mjs
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import sharp from 'sharp'

const from = '.media/new/'
for (const d of ['crowd', 'cut', 'pic', 'video', 'sfx']) mkdirSync('public/' + d, { recursive: true })
const files = readdirSync(from)
const run = (...a) => new Promise((ok, no) => execFile('ffmpeg', ['-v', 'error', '-y', ...a], (e) => (e ? no(e) : ok())))

/** Green screen to alpha, with the green light taken off the edges. */
async function key(input) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 4) {
    const top = Math.max(data[i], data[i + 2])
    const d = data[i + 1] - top
    if (d <= 8) continue
    data[i + 3] = Math.round(255 * Math.max(0, 1 - (d - 8) / 62))
    data[i + 1] = top
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
}
const size = { 'cut-shrimp': 1500, 'cut-jesus': 900, 'cut-fork': 1400, 'cut-arm': 1300, 'cut-ball': 240, 'cut-brain': 260, 'cut-pug': 360, 'cut-tangle-a': 420, 'cut-tangle-b': 420, 'cut-tongue': 1300, 'cut-ear': 200, 'cut-ear-shut': 200, 'cut-nose': 240, 'cut-pout': 260, 'cut-eye': 240, 'cut-trophy': 620 }

await Promise.all([
  ...['a', 'b'].filter((s) => files.includes(`faces-${s}.png`)).map(async (s) => {
    const img = sharp(from + `faces-${s}.png`)
    const { width } = await img.metadata()
    const c = width / 4
    await Promise.all(
      Array.from({ length: 16 }, (_, i) =>
        sharp(from + `faces-${s}.png`)
          .extract({ left: Math.round((i % 4) * c) + 6, top: Math.round(Math.floor(i / 4) * c) + 6, width: Math.floor(c) - 12, height: Math.floor(c) - 12 })
          .resize(144, 144)
          .webp({ quality: 80 })
          .toFile(`public/crowd/${s}${i}.webp`),
      ),
    )
  }),
  ...files.filter((f) => /^[kb]-/.test(f)).map((f) => sharp(from + f).resize(600, 600).webp({ quality: 76 }).toFile('public/pic/' + f.replace('png', 'webp'))),
  ...files.filter((f) => /^(cut|up)-/.test(f)).map(async (f) => {
    const id = f.replace('.png', '')
    let img = sharp(await key(from + f))
    if (id === 'cut-mouth') img = img.resize(640, 640)
    else {
      img = sharp(await img.trim({ threshold: 12 }).png().toBuffer())
      const s = size[id] ?? (id.startsWith('up-') ? 420 : 380)
      img = img.resize(s, s, { fit: 'inside', withoutEnlargement: true })
    }
    await img.webp({ quality: 82, alphaQuality: 90 }).toFile(`public/cut/${id.replace(/^cut-/, '')}.webp`)
  }),
  ...files.filter((f) => f.endsWith('.mp4')).filter((f) => !existsSync('public/video/' + f)).map(async (f) => {
    await run('-i', from + f, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', 'public/video/' + f)
    await run('-i', from + f, '-frames:v', '1', '-vf', 'scale=300:-2', 'public/video/' + f.replace('mp4', 'webp'))
  }),
  ...files.filter((f) => f.endsWith('.wav')).map((f) =>
    run('-i', from + f, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-16', '-ac', '1', '-ar', '44100', '-b:a', '80k', 'public/sfx/' + f.replace(/^fx-/, '').replace('wav', 'mp3')),
  ),
])
console.log('packed')
