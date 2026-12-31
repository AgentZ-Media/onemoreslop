import type { Locale } from './i18n'

const events = [
  'first',
  'fingers',
  'mush',
  'pasta',
  'shrimp',
  'gloss',
  'next',
  'improved',
  'comments',
  'rice',
  'human',
  'think',
  'more',
] as const
const voices: Partial<Record<Locale, string>> = { de: '/audio/de' }
let current: AudioBufferSourceNode | undefined
let context: AudioContext | undefined
let sequence = 0
let player: HTMLAudioElement | undefined
export async function speak(lang: Locale, index: number) {
  stopVoice()
  // Use the context unlocked by the first tap, including for automatic events.
  const ctx = context
  const request = sequence
  const directory = voices[lang] ?? voices.de
  try {
    const url = directory + '/' + events[index] + '.mp3'
    if (!ctx) {
      player ??= new Audio()
      player.src = url
      player.volume = 0.63
      await player.play()
      return
    }
    const response = await fetch(url)
    if (!response.ok) return
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    if (request !== sequence || document.hidden || ctx.state !== 'running') return
    current = ctx.createBufferSource()
    current.buffer = buffer
    const volume = ctx.createGain()
    volume.gain.value = 0.63
    current.connect(volume).connect(ctx.destination)
    current.start()
  } catch {
    /* The localized caption is also shown if decoding fails. */
  }
}
export function stopVoice() {
  sequence++
  player?.pause()
  current?.stop()
  current = undefined
}
export function unlock() {
  if (!window.AudioContext) return
  try {
    context ??= new AudioContext()
  } catch {
    return
  }
  if (context.state !== 'running') void context.resume().catch(() => {})
}
export function blip(upgrade = false) {
  unlock()
  if (!context) return
  const start = context.currentTime
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.type = 'triangle'
  tone.frequency.setValueAtTime(upgrade ? 320 : 520, start)
  tone.frequency.exponentialRampToValueAtTime(upgrade ? 1420 : 810, start + (upgrade ? 0.16 : 0.065))
  gain.gain.setValueAtTime(0.09, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + (upgrade ? 0.32 : 0.11))
  tone.connect(gain).connect(context.destination)
  tone.start(start)
  tone.stop(start + 0.33)
}
