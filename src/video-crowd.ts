// Who is watching: a test audience on the studio floor, and the screens that run by themselves.
import { rate } from './eco'
import { any, bump, fmt, game, html, open, phone, rnd, run, S } from './kit'
import { tr } from './lang'
import { acts, looks, whos } from './video-text'
import { still } from './video-parts'

type Mood = 'here' | 'asleep' | 'gone'
type Guest = { el: HTMLElement; face: number; mood: Mood; back: number }
/** Horst is one of the 32 people. He is the one with the carp. */
const horst = 1

export class Crowd {
  readonly el: HTMLElement
  private guests: Guest[] = []
  private said?: HTMLElement
  private quiet = 0
  constructor(host: HTMLElement) {
    this.el = html(`<div class="vd-crowd" aria-hidden="true"></div>`)
    host.append(this.el)
    const many = phone() ? 6 : 8
    for (let i = 0; i < many; i++) {
      const el = html('<span class="vd-guest"><img alt="" draggable="false"></span>')
      this.el.append(el)
      const g: Guest = { el, face: -1, mood: 'here', back: 0 }
      this.guests.push(g)
      this.seat(g)
      el.style.setProperty('--d', `-${rnd(3000)}ms`)
    }
  }
  private seat(g: Guest, face = -1) {
    const taken = this.guests.map((x) => x.face)
    if (face < 0) do face = rnd(32)
    while (taken.includes(face) || face === horst)
    g.face = face
    ;(g.el.firstElementChild as HTMLImageElement).src = `/folk/${face}.webp`
    g.mood = 'here'
    g.el.className = 'vd-guest'
    g.el.querySelector('.vd-own')?.remove()
  }
  /** Somebody in the audience says it. Horst if it is about carp. */
  say(text: string, who = -1, hold = 2.6) {
    if (who === horst && !this.guests.some((g) => g.face === horst && g.mood !== 'gone')) this.seat(this.guests[Math.floor(this.guests.length / 2)], horst)
    const all = this.guests.filter((g) => g.mood !== 'gone')
    const g = who === horst ? this.guests.find((x) => x.face === horst)! : any(all)
    if (!g) return
    this.said?.remove()
    this.said = html(`<q class="vd-says">${text}</q>`)
    const r = g.el.offsetLeft + g.el.offsetWidth / 2
    this.el.append(this.said)
    const w = this.said.offsetWidth / 2
    const x = Math.max(w + 2, Math.min(this.el.offsetWidth - w - 2, r))
    this.said.style.left = x + 'px'
    this.said.style.setProperty('--tip', `${Math.max(16, Math.min(w * 2 - 16, r - x + w))}px`)
    bump(g.el, 'talks')
    this.quiet = hold
  }
  clap() {
    for (const g of this.guests) if (g.mood === 'here') bump(g.el, 'claps')
  }
  /** `n` people have seen enough. They come back later, as somebody else. */
  leave(n: number) {
    for (const g of [...this.guests].sort(() => Math.random() - 0.5).filter((x) => x.mood !== 'gone').slice(0, n)) {
      g.mood = 'gone'
      g.back = 14 + Math.random() * 10
      g.el.className = 'vd-guest gone'
    }
  }
  /** Everybody gets a screen of their own. */
  screens() {
    for (const g of this.guests) {
      if (g.el.querySelector('.vd-own') || g.mood === 'gone') continue
      g.el.append(html(`<span class="vd-own">${still(rnd(whos.length), rnd(acts.length), 0.65, rnd(looks.length))}</span>`))
    }
  }
  sleep(share: number) {
    for (const g of this.guests) {
      if (g.mood === 'gone') continue
      g.mood = Math.random() < share ? 'asleep' : 'here'
      g.el.classList.toggle('asleep', g.mood === 'asleep')
    }
  }
  step(dt: number) {
    if (this.quiet > 0 && (this.quiet -= dt) <= 0) this.said?.remove()
    for (const g of this.guests) if (g.mood === 'gone' && (g.back -= dt) <= 0) this.seat(g)
  }
}

/** Every few cards that work for videos switch on another screen. They turn their own reels. */
export class Wall {
  readonly el: HTMLElement
  private sets: { el: HTMLElement; next: number }[] = []
  private count = -1
  private head: HTMLElement
  private shelf: HTMLElement
  private slow = 9
  constructor(host: HTMLElement) {
    this.el = html(`<section class="vd-wall"><p></p><div></div></section>`)
    host.append(this.el)
    this.head = this.el.firstElementChild as HTMLElement
    this.shelf = this.el.lastElementChild as HTMLElement
  }
  /** As many as fit below the offers, in full rows of 5. */
  private room() {
    const above = this.el.previousElementSibling as HTMLElement
    const free = this.el.parentElement!.clientHeight - above.offsetTop - above.offsetHeight - 58 - 78
    return Math.max(1, Math.min(3, Math.floor(free / 75))) * 5
  }
  private show(s: { el: HTMLElement }) {
    const w = rnd(whos.length)
    const a = rnd(acts.length)
    const l = rnd(looks.length)
    s.el.firstElementChild!.innerHTML = still(w, a, s.el.classList.contains('p') ? 0.6 : 1.25, l)
    bump(s.el, 'zap')
  }
  step(dt: number) {
    this.slow += dt
    if (this.slow > 0.5) {
      this.slow = 0
      const cards = run.cards.video
      const n = cards ? Math.min(phone() ? 8 : this.room(), 1 + Math.floor(Math.sqrt(cards) * 1.7)) : 0
      const r = rate(run, S(), 'video', true)
      const text = n ? tr(`${fmt(cards)} ${cards === 1 ? 'Karte dreht' : 'Karten drehen'} hier von selbst: +${fmt(r, true)} pro Sekunde`, `${fmt(cards)} ${cards === 1 ? 'card is' : 'cards are'} spinning by ${cards === 1 ? 'itself' : 'themselves'}: +${fmt(r, true)} per second`)
        : open('keller') ? tr('Stell im Keller Karten auf „Videos“. Dann laufen hier Bildschirme von selbst.', 'Put cards on “Videos” in the cellar. Then screens will run here by themselves.') : ''
      if (this.head.textContent !== text) this.head.textContent = text
      this.el.classList.toggle('empty', !n)
      if (n !== this.count) {
        this.count = n
        while (this.sets.length > n) this.sets.pop()!.el.remove()
        while (this.sets.length < n) {
          const i = this.sets.length
          const s = { el: html(`<span class="vd-set ${['t', 'p', 't b', 'p', 'p b', 't'][i % 6]}"><i></i><s></s></span>`), next: 0.3 + Math.random() * 4 }
          this.shelf.append(s.el)
          this.sets.push(s)
          this.show(s)
        }
      }
    }
    // The more is made, the faster they change. Nobody could follow it anyway.
    const pace = Math.max(1.3, 7 / Math.max(1, S().pace * (1 + run.cards.video / 40)))
    for (const s of this.sets) {
      s.next -= dt
      if (s.next > 0) continue
      s.next = pace * (0.7 + Math.random() * 0.9)
      this.show(s)
    }
  }
  onCards() {
    if (!run.cards.video && open('keller')) game.go('keller')
  }
}
