import { tr } from './lang'

let ctx: AudioContext | undefined
let out: GainNode
let effects: GainNode
let off = false
const samples = new Map<Clip, AudioBuffer>()

// Fetch before the first gesture. Decode once, without starting an audio device.
const loadBank = fetch('/sfx/foley.wav')
  .then(r => r.arrayBuffer())
  .then(bytes => new OfflineAudioContext(1, 1, 22050).decodeAudioData(bytes))
  .then(bank => {
    const pcm = bank.getChannelData(0)
    for (const id of Object.keys(clips) as Clip[]) {
      const [offset, length] = clips[id]
      const sample = new AudioBuffer({ numberOfChannels: 1, length, sampleRate: 22050 })
      sample.getChannelData(0).set(pcm.subarray(offset, offset + length))
      samples.set(id, sample)
    }
  })
  .catch(() => {})

export function unlock() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' })
    out = ctx.createGain()
    effects = ctx.createGain()
    effects.gain.value = 1.5 // as present as the voice
    effects.connect(out)
    out.gain.value = off ? 0 : 1
    const bus = ctx.createDynamicsCompressor()
    bus.threshold.value = -9
    bus.knee.value = 6
    bus.ratio.value = 5
    bus.attack.value = 0.002
    bus.release.value = 0.13
    // Round off exceptional peaks above -3 dB without changing quieter samples.
    const limit = ctx.createWaveShaper()
    limit.curve = Float32Array.from({ length: 4097 }, (_, i) => {
      const x = i / 2048 - 1
      return Math.abs(x) <= 0.7 ? x : Math.sign(x) * (0.7 + 0.24 * Math.tanh((Math.abs(x) - 0.7) / 0.24))
    })
    out.connect(bus).connect(limit).connect(ctx.destination)
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  if (wanted && !song) void play2()
}
export function toggle() {
  off = !off
  if (ctx) out.gain.setTargetAtTime(off ? 0 : 1, ctx.currentTime, 0.03)
  return off
}
document.addEventListener('visibilitychange', () => void (document.hidden ? ctx?.suspend() : ctx?.resume()))

// Offset and length in mono PCM frames at 22050 Hz.

const clips = {
  down0: [0, 2558],
  down1: [2668, 2558],
  down2: [5336, 2558],
  down3: [8004, 2558],
  down4: [10672, 2558],
  wet0: [13340, 3131],
  wet1: [16581, 3131],
  wet2: [19822, 3131],
  wet3: [23063, 3131],
  wet4: [26304, 3131],
  pad0: [29545, 1808],
  pad1: [31463, 1808],
  pad2: [33381, 1808],
  pad3: [35299, 1808],
  snap0: [37217, 2536],
  snap1: [39863, 2536],
  snap2: [42509, 2536],
  up: [45155, 1477],
  bubble: [46742, 4895],
  lick: [51747, 20506],
  slurp: [72363, 14002],
  burp: [86475, 7056],
  card: [93641, 3418],
  ink: [97169, 7056],
  kiss: [104335, 4190],
  tut: [108635, 5027],
  bell: [113772, 13781],
  slam: [127663, 11797],
  phone: [139570, 20727],
  horn: [160407, 9107],
  cork: [169624, 5733],
  paper: [175467, 4630],
  shine: [180207, 3241],
} as const

type Clip = keyof typeof clips
type Skin = 'plain' | 'flesh' | 'noodle' | 'gloss'
const voices = new Map<string, Set<AudioBufferSourceNode>>()
function play(id: string, buffer: AudioBuffer, gain: number, rate = 1, delay = 0) {
  if (!ctx || off) return
  const group = voices.get(id) ?? new Set<AudioBufferSourceNode>()
  voices.set(id, group)
  if (group.size >= 6) return
  const s = ctx.createBufferSource()
  s.buffer = buffer
  s.playbackRate.value = rate
  const g = ctx.createGain()
  g.gain.value = gain
  s.connect(g).connect(effects)
  group.add(s)
  s.onended = () => group.delete(s)
  s.start(ctx.currentTime + delay)
}

function hit(id: Clip, gain: number, rate = 1, delay = 0) {
  if (!ctx || off) return
  if (!samples.size) {
    const start = ctx.currentTime
    void loadBank.then(() => {
      if (samples.size && ctx!.currentTime - start < 0.1) hit(id, gain, rate, delay)
    })
    return
  }
  play(id.replace(/\d$/, ''), samples.get(id)!, gain * (0.95 + Math.random() * 0.1), rate, delay)
}
const vary = () => 0.97 + Math.random() * 0.06
const pitch = (steps: number) => 2 ** (steps / 12)
let last = -1
export function press(p: number, skin: Skin = 'plain') {
  if (!ctx || off) return
  // A cold network must never delay the first downstroke.
  if (!samples.size) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.08), ctx.sampleRate)
    const x = b.getChannelData(0)
    for (let i = 0; i < x.length; i++) {
      const t = i / ctx.sampleRate
      x[i] = Math.sin(780 * t - 2 * Math.exp(-480 * t)) * Math.exp(-68 * t)
        + (Math.random() - 0.5) * Math.exp(-550 * t)
    }
    play('down', b, 0.13, 1 + p * 0.45)
    return
  }
  last = (last + 1 + Math.floor(Math.random() * 4)) % 5
  const rate = (0.86 + p * 0.43) * vary()
  hit(`down${last}` as Clip, 0.23, rate)
  if (skin !== 'plain') hit(`wet${last}` as Clip, skin === 'noodle' ? 0.105 : 0.055, rate * (skin === 'flesh' ? 1.28 : 1))
  if (skin === 'gloss') hit('shine', 0.026, 1.18 * rate, 0.016)
}
export const release = (skin: Skin = 'plain') => hit('up', 0.042, vary() * (skin === 'plain' ? 1.12 : 0.92))
export function done(n: number) {
  const rate = pitch([0, 2, 4, 5, 7, 9, 11, 12][n % 8])
  hit('bubble', 0.06, rate * 1.14)
  hit('cork', 0.124, rate, 0.018)
}
export const toss = () => hit('paper', 0.04, 1.25 * vary())
export const thud = () => hit('card', 0.077, 0.89 * vary())
export const open = () => hit('paper', 0.16, 0.88 * vary())
export const close = () => hit('card', 0.13, 0.73 * vary())
export const mark = (i: number) => hit('ink', 0.117, pitch(i * 2 - 1))
export const lick = () => hit('lick', 0.3)
export const slurp = () => hit('slurp', 0.31)
export const burp = () => hit('burp', 0.25, 0.94 * vary())
export const crack = (i: number) => hit(`snap${i % 3}` as Clip, 0.2, vary())
export const drum = (i: number) => hit(`pad${i % 4}` as Clip, 0.15, 0.93 + i % 4 * 0.06)
export const heart = () => hit('kiss', 0.21, vary())
export const tap = () => hit('up', 0.12, vary() * 1.32)
export function letter(i: number) {
  const rate = (0.85 + i * 0.024) * vary()
  hit(`pad${i % 4}` as Clip, i % 4 === 0 ? 0.19 : 0.13, rate)
  hit('up', 0.064, rate * 1.33)
}
export const boom = () => hit('slam', 0.4, 0.92)
export function buy() {
  hit('wet2', 0.18)
  hit('bell', 0.135, 1.08, 0.095)
}
export const pop = () => hit('bubble', 0.017, 1.84 * vary())
export const plop = (i: number) => hit('bubble', 0.22, pitch(i * 2 - 5))
export function ready() {
  hit('cork', 0.098, 1.5)
  hit('shine', 0.084, 1, 0.08)
}
export const nope = () => hit('tut', 0.16, vary())
export const ring = () => hit('phone', 0.123, 1.16)
export function siren(n: number) {
  for (let i = 0; i < n * 2; i++) hit('horn', 0.105, i % 2 ? 0.91 : 1.21, i * 0.44)
}
/** Long noises never pile up: each one plays once at a time, and no more than two of them together. */
const long = new Set<string>()
export async function sfx(name: string, volume = 1) {
  if (!ctx || off || long.has(name)) return
  const b = await file(`/sfx/${name}.mp3`)
  if (!b) return
  if (b.duration > 1.2) {
    if (long.has(name) || long.size > 1) return
    long.add(name)
    setTimeout(() => long.delete(name), b.duration * 1000)
  }
  play(name, b, volume * 0.7)
}

const files = new Map<string, Promise<AudioBuffer | undefined>>()
function file(url: string) {
  let p = files.get(url)
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer().then((b) => ctx!.decodeAudioData(b)) : undefined))
      .catch(() => undefined)
    files.set(url, p)
  }
  return p
}

// ---------------------------------------------------------------- one voice at a time
type Words = { url: string; robot: boolean; must: boolean; at: number; ok: () => void }
let talk: { node: AudioBufferSourceNode; gain: GainNode } | undefined
let line: Words[] = []
let speaking = false
/**
 * Nobody is ever interrupted and nobody talks over anybody. Whoever comes while somebody speaks has to wait.
 * Small talk that would come too late is dropped; with `must` it waits as long as it takes (story, phone calls).
 * Resolves when the last word has been spoken, at once if there is no sound or no such clip.
 * A line is /say/<line>.mp3 (English: /say/en/<line>.mp3). A path with a slash in front is taken as it is.
 * The early model sounds like a telephone (`robot`), the later one like a person.
 */
export function speak(what: string, robot = false, must = false) {
  if (!ctx || off) return Promise.resolve()
  return new Promise<void>((ok) => {
    // Of the small talk only the latest remark waits.
    if (!must) line = line.filter((x) => x.must || (x.ok(), false))
    line.push({ url: what[0] === '/' ? what : `/say/${tr('', 'en/')}${what}.mp3`, robot, must, at: performance.now(), ok })
    void talkOn()
  })
}
async function talkOn() {
  if (speaking) return
  speaking = true
  for (let w = line.shift(); w; w = line.shift()) {
    if (w.must || performance.now() - w.at < 3500) await utter(w)
    w.ok()
  }
  speaking = false
}
async function utter({ url, robot }: Words) {
  const b = await file(url)
  if (!b || !ctx) return
  const s = ctx.createBufferSource()
  const g = ctx.createGain()
  s.buffer = b
  g.gain.value = robot ? 2 : 1
  if (robot) {
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1400
    f.Q.value = 0.9
    s.playbackRate.value = 0.95
    s.connect(f).connect(g)
  } else s.connect(g)
  g.connect(out)
  talk = { node: s, gain: g }
  effects.gain.setTargetAtTime(1.05, ctx.currentTime, 0.025)
  duck()
  await new Promise<void>((ok) => {
    s.onended = () => ok()
    s.start()
    // A tab in the background may never report the end.
    setTimeout(ok, b.duration * 1100 + 4000)
  })
  talk = undefined
  effects.gain.setTargetAtTime(1.5, ctx.currentTime, 0.18)
  duck()
}
/** Somebody is talking right now. */
export const talking = () => speaking
/** The scene is over: the voice fades out, whoever was waiting goes home. */
export function shush() {
  for (const w of line) w.ok()
  line = []
  if (!talk || !ctx) return
  talk.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06)
  talk.node.stop(ctx.currentTime + 0.3)
}

// ---------------------------------------------------------------- music
let quiet = false
/** What should be playing. It is remembered until there is a gesture that allows sound at all. */
let wanted: { url: string; level: number } | undefined
let song: { url: string; gain: GainNode; node: AudioBufferSourceNode; level: number } | undefined
const duck = () => {
  if (ctx) song?.gain.gain.setTargetAtTime(quiet ? 0 : song.level * (talk ? 0.35 : 1), ctx.currentTime, quiet || talk ? 0.12 : 0.5)
}
/** Takes the music away while something bigger happens. */
export function hush(on: boolean) {
  quiet = on
  duck()
}
/** Plays in a loop until another one is wanted. '' is silence. May be called at any time, also before the first click. */
export function music(url: string, level = 0.1) {
  wanted = { url, level }
  return play2()
}
async function play2() {
  const w = wanted
  if (!ctx || !w || song?.url === w.url) return
  const b = w.url ? await file(w.url) : undefined
  // Somebody has asked for something else in the meantime, or the same song was started twice.
  if (wanted !== w || song?.url === w.url) return
  const old = song
  old?.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
  if (old) setTimeout(() => old.node.stop(), 2500)
  song = undefined
  if (!b) return
  const node = ctx.createBufferSource()
  const gain = ctx.createGain()
  node.buffer = b
  node.loop = true
  gain.gain.value = 0
  node.connect(gain).connect(out)
  node.start()
  song = { url: w.url, gain, node, level: w.level }
  duck()
}
