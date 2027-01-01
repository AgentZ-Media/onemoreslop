// What only the pink one has: filters, reels, places, and people who recommend yoghurt.
import { heart, plop, pop, ready, sfx, tap } from '../audio'
import { $, any, bump, esc, fmt, has, html, next, rnd, save, wait } from '../kit'
import { tr } from '../lang'
import { captionOf, clipAt, clipOf } from './clips'
import { icon } from './icons'
import { dots, faceOf, love, share } from './menus'
import { move, rest } from './motion'
import { photo, profile } from './profile'
import { recent } from './recent'
import { found, kept, line, note, nudge, push } from './shell'
import { allPics, card, everyone, gone } from './who'

const app = 'kram'
const at = (e: Event, q: string) => (e.target as Element).closest<HTMLElement>(q)

// ---------------------------------------------------------------- filters
/** [name, css filter, what it says about itself, extra class] */
const looks = tr<[string, string, string, string?][]>([
  ['Ohne', 'none', 'Mutig.'],
  ['Malle', 'saturate(2.1) contrast(1.15) sepia(.25)', 'Riecht nach Sonnencreme.'],
  ['1987', 'sepia(.7) contrast(.9) brightness(1.08)', 'Damals war alles gelber.'],
  ['Torben', 'grayscale(1) contrast(1.35) brightness(.8)', 'Es ist immer noch AI Slop.'],
  ['Schön', 'blur(5px) brightness(1.15) saturate(1.2)', 'Man erkennt nichts mehr. Perfekt.'],
  ['Tiefsee', 'hue-rotate(165deg) saturate(1.3) brightness(.85)', 'Bitte Luft anhalten.'],
  ['Garnele', 'sepia(1) saturate(5) hue-rotate(-28deg)', 'Alles schmeckt jetzt danach.'],
  ['Kai', 'contrast(1.05)', 'Er wollte nur mit drauf.', 'ap-with-kai'],
  ['Falschrum', 'invert(1)', 'So sieht es der Karpfen.'],
], [
  ['None', 'none', 'Brave.'],
  ['Magaluf', 'saturate(2.1) contrast(1.15) sepia(.25)', 'Smells of sunscreen.'],
  ['1987', 'sepia(.7) contrast(.9) brightness(1.08)', 'Everything was yellower back then.'],
  ['Torben', 'grayscale(1) contrast(1.35) brightness(.8)', 'It is still AI slop.'],
  ['Flawless', 'blur(5px) brightness(1.15) saturate(1.2)', 'You cannot see a thing. Perfect.'],
  ['Deep Sea', 'hue-rotate(165deg) saturate(1.3) brightness(.85)', 'Please hold your breath.'],
  ['Shrimp', 'sepia(1) saturate(5) hue-rotate(-28deg)', 'Everything tastes of it now.'],
  ['Kai', 'contrast(1.05)', 'He just wanted to be in it.', 'ap-with-kai'],
  ['Inside Out', 'invert(1)', 'This is how the carp sees it.'],
])
export function create(done: (text: string, src: string, look: string) => void) {
  push(app, 'create', tr('Neuer Beitrag', 'New post'), (b) => {
    const pics = recent()
    if (!pics.length) {
      b.innerHTML = `<div class="ap-empty"><img alt="" src="/cut/up-kram.webp"><b>${tr('Noch kein Bild da', 'No picture yet')}</b><p>${tr('Der rote Knopf macht dir eins. Dann darfst du es hier verschlimmern.', 'The red button makes you one. Then you can make it worse in here.')}</p></div>`
      return
    }
    let src = pics[0].src
    let k = 0
    b.innerHTML = `<div class="ap-edit"><button class="ap-frame"><img alt="" src="${src}"></button><p class="ap-says" role="status">${looks[0][2]}</p><div class="ap-row-x ap-looks">${looks.map(([n, f, , c], i) => `<button data-look="${i}" class="${i ? '' : 'on'}"><span class="${c ?? ''}"><img alt="" src="${src}" style="filter:${f}"></span><small>${n}</small></button>`).join('')}</div><div class="ap-row-x ap-picks">${pics.map((p) => `<button data-src="${p.src}"><img alt="${esc(p.wish)}" src="${p.src}"></button>`).join('')}</div><form class="ap-form"><input maxlength="140" autocomplete="off" placeholder="${tr('Bildunterschrift …', 'Write a caption…')}" aria-label="${tr('Bildunterschrift', 'Caption')}"><div class="ap-btns"><button type="button" data-k="story">${tr('In die Story', 'Add to story')}</button><button class="ap-main-btn">${tr('Teilen', 'Share')}</button></div></form></div>`
    const frame = $('.ap-frame', b)
    const big = $('img', frame)
    const show = () => {
      big.setAttribute('src', src)
      big.style.filter = looks[k][1]
      frame.className = 'ap-frame ' + (looks[k][3] ?? '')
      $('.ap-says', b).textContent = looks[k][2]
    }
    b.onclick = (e) => {
      const l = at(e, '[data-look]')
      if (l) {
        k = +l.dataset.look!
        plop(k)
        found('look-' + k, l)
        b.querySelectorAll('[data-look]').forEach((x) => x.classList.toggle('on', x === l))
        return show()
      }
      const s = at(e, '[data-src]')
      if (s) {
        tap()
        src = s.dataset.src!
        b.querySelectorAll('.ap-looks img').forEach((i) => i.setAttribute('src', src))
        return show()
      }
      if (at(e, '.ap-frame')) return tap(), found('frame', frame), nudge(big), note(app, line('frame', tr(['Du hast es berührt. Es hat kurz geguckt.', 'Bitte nicht füttern.', 'Mehr Filter hilft nicht. Weniger auch nicht.'], ['You touched it. It looked at you for a second.', 'Please do not feed it.', 'More filter does not help. Neither does less.'])))
      if (at(e, '[data-k=story]')) {
        kept().at.story = src
        ready()
        found('ownstory', at(e, '[data-k=story]'))
        return note(app, tr('In deiner Story. Ganz links oben. Mama hat sie schon gesehen.', 'It is in your story. Top left. Mama has seen it already.'), 2400)
      }
    }
    $('form', b).onsubmit = (e) => {
      e.preventDefault()
      const text = $<HTMLInputElement>('input', b).value.trim()
      ready()
      kept().mine.unshift({ src, text, look: looks[k][1], app, likes: 1 })
      kept().mine.length = Math.min(kept().mine.length, 30)
      save()
      found('posted', b)
      done(text, src, looks[k][1])
    }
  })
}

// ---------------------------------------------------------------- reels
/** The same clips as next door, two weeks later. */
export function reels() {
  push(app, 'reels', 'Reels', (b, page) => {
    b.classList.add('ap-reel')
    let turn = 0
    let now: Element | null = null
    let last = 0
    const add = () => {
      const c = clipAt(rnd(120))
      const el = html(`<article data-src="${c.src}"><img class="ap-still" alt="" src="${c.src}"><aside><button data-a="like">${icon.love}<small>${fmt(900 + rnd(90_000))}</small></button><button data-a="talk">${icon.talk}<small>${fmt(40 + rnd(900))}</small></button><button data-a="send">${icon.plane}</button><button data-a="more">${icon.menu}</button></aside><footer><button data-a="by">${faceOf('clip:' + c.actor)}<b>${card('clip:' + c.actor).name}</b></button><p>${captionOf(c, turn++)}</p><small>${tr(`Zuerst auf TickTot, vor ${2 + rnd(9)} Wochen`, `First seen on TickRot, ${2 + rnd(9)} weeks ago`)}</small></footer></article>`)
      b.append(el)
      while (b.children.length > 14 && b.scrollTop > b.clientHeight * 6) (b.firstElementChild!.remove(), (b.scrollTop -= b.clientHeight))
    }
    const settle = () => {
      const el = b.children[Math.round(b.scrollTop / Math.max(1, b.clientHeight))] as HTMLElement | undefined
      if (!el || el === now) return
      now = el
      void move(app, el, el.dataset.src!, () => el.classList.contains('fd-held'))
      if (!el.nextElementSibling) add()
    }
    let timer = 0
    b.onscroll = () => (clearTimeout(timer), (timer = window.setTimeout(settle, 90)))
    add()
    add()
    setTimeout(settle, 260)
    page.off.push(rest)
    b.onclick = (e) => {
      const el = at(e, 'article')
      if (!el) return
      const c = clipOf(el.dataset.src!)
      const by = 'clip:' + c.actor
      const like = (x: number, y: number) => (heart(), el.querySelector('[data-a=like]')!.classList.add('on'), love(app, x, y), found('reellike', el))
      const a = at(e, '[data-a]')
      if (a) {
        switch (a.dataset.a) {
          case 'like': return a.classList.contains('on') ? (tap(), a.classList.remove('on')) : like(e.clientX - 60, e.clientY)
          case 'talk': return tap(), photo(app, c.src, by, captionOf(c))
          case 'send': return share(app, { src: c.src, by })
          case 'by': return tap(), profile(app, by)
          default: return dots(app, { src: c.src, by })
        }
      }
      const small = at(e, 'small')
      if (small) return tap(), found('watermark', small), void (small.textContent = tr('Das Wasserzeichen haben wir weggeschnitten. Mit ihm den Kopf.', 'We cropped out the watermark. And the head.'))
      const t = performance.now()
      if (t - last < 330) return (el.classList.remove('fd-held'), like(e.clientX, e.clientY))
      last = t
      setTimeout(() => last === t && el.classList.toggle('fd-held'), 340)
    }
  }, { flat: true, cls: 'ap-dark-page' })
}

// ---------------------------------------------------------------- places
export function place(name: string) {
  push(app, 'place:' + name, esc(name), (b) => {
    const pics = allPics()
    b.innerHTML = `<button class="ap-map" aria-label="${tr('Karte', 'Map')}"><svg viewBox="0 0 320 150" aria-hidden="true"><path fill="#e8e6df" d="M0 0h320v150H0z"/><path fill="#b9d9ec" d="M0 96c40-18 70 10 120-4s60-40 110-34 60 26 90 12v80H0z"/><path fill="#cfe3c0" d="M190 10h70v40h-70zM20 20h50v34H20z"/><g fill="none" stroke="#fff" stroke-width="7"><path d="M0 74c70-14 130 8 200-22S290 20 320 24M96 0l22 90M238 0l-14 62"/></g></svg><img alt="" src="/cut/finger-a.webp"></button><p class="ap-lead"><b>${esc(name)}</b>${tr('40.000 Leute waren hier. Der Raum ist 9 m² groß.', '40,000 people have been here. The room is 9 square metres.')}</p><div class="ap-btns"><button class="ap-main-btn">${tr('Hinfahren', 'Take me there')}</button></div><div class="ap-grid">${Array.from({ length: 9 }, (_, i) => pics[(name.length * 3 + i * 4) % pics.length].src).map((s) => `<button data-pic="${s}"><img alt="" loading="lazy" src="${s}"></button>`).join('')}</div>`
    b.onclick = async (e) => {
      const p = at(e, '[data-pic]')
      if (p) return tap(), photo(app, p.dataset.pic!, 'mia')
      const map = at(e, '.ap-map')
      if (map) {
        plop(rnd(6))
        found('map', map)
        const pin = $('img', map)
        pin.style.left = 12 + rnd(72) + '%'
        pin.style.top = 6 + rnd(38) + '%'
        return note(app, line('map', tr(['Hier auch.', 'Da ist es auch schön. Auch Studio 4.', 'Baggersee. Horst winkt nicht.'], ['Here, too.', 'Lovely there as well. Also Studio 4.', 'Little Puddle. Horst is not waving.'])))
      }
      const go = at(e, '.ap-main-btn')
      if (!go || go.classList.contains('on')) return
      go.classList.add('on')
      found('drive', go)
      for (const t of tr(['Route wird berechnet …', 'In 200 Metern: umdrehen', 'Du bist da. Es war ein Greenscreen.'], ['Finding a route…', 'In 200 metres: turn around', 'You have arrived. It was a green screen.'])) ((go.textContent = t), pop(), await wait(1300))
      go.classList.remove('on')
    }
  })
}

// ---------------------------------------------------------------- what stands between the posts
let turn = -1
export function between(): HTMLElement | undefined {
  turn++
  return [suggest, advert, caught, advert][turn % 4]()
}
function suggest() {
  const alive = has('bots') ? ['Mia 8841', 'Alex 100% echt', 'John xx19'] : everyone().filter((w) => !gone(w) && !kept().follow[w]).sort(() => Math.random() - 0.5).slice(0, 5)
  const why = tr(['Weil du geatmet hast', 'Weil ihr beide Augen habt', 'Mama kennt sie', 'Wegen neulich', 'Bezahlt'], ['Because you breathed', 'Because you both have eyes', 'Mama knows them', 'Because of the other day', 'Paid'])
  const e = html(`<div class="ap-between ap-b-know"><h5>${tr('Vorschläge für dich', 'Suggested for you')}</h5><div class="ap-row-x">${alive.map((w, i) => `<div data-w="${w}"><button data-k="open">${faceOf(w)}</button><b>${card(w).name}</b><small>${why[i % 5]}</small><button class="ap-main-btn" data-k="add">${tr('Folgen', 'Follow')}</button><button class="ap-x" data-k="x" aria-label="${tr('Entfernen', 'Remove')}">${icon.close}</button></div>`).join('')}</div></div>`)
  e.onclick = (ev) => {
    const w = at(ev, '[data-w]')
    const k = at(ev, '[data-k]')
    if (!w || !k) return
    tap()
    if (k.dataset.k === 'open') return profile(app, w.dataset.w!)
    if (k.dataset.k === 'x') return found('unsuggest', w), w.remove(), note(app, tr('Entfernt. Wir schlagen dich dafür dort vor.', 'Removed. We will suggest you to them instead.'))
    const on = k.classList.toggle('on')
    kept().follow[w.dataset.w!] = on ? 1 : 0
    k.textContent = on ? tr('Gefolgt', 'Following') : tr('Folgen', 'Follow')
    found('suggest', w)
  }
  return e
}
const ads = tr<[string, string, string, string, string][]>([
  ['Nudel-Serum', '/pic/k-4.webp', 'Für Haut, die al dente bleibt.', 'Auftragen', 'Bitte 8 Minuten einwirken lassen. Dann abgießen.'],
  ['Der 11. Finger', '/img/hand2.webp', 'Weil 10 so gewöhnlich sind.', 'Jetzt anlegen', 'Er passt nur links.'],
  ['Atmen Plus', '/pic/k-6.webp', 'Atmen, aber mit Abo.', 'Einatmen', 'Ausatmen ist im Paket „Pro“ enthalten.'],
], [
  ['Noodle Serum', '/pic/k-4.webp', 'For skin that stays al dente.', 'Apply', 'Leave on for 8 minutes. Then drain.'],
  ['The 11th Finger', '/img/hand2.webp', 'Because 10 is so ordinary.', 'Put it on', 'It only fits on the left.'],
  ['Breathing Plus', '/pic/k-6.webp', 'Breathing, but as a subscription.', 'Breathe in', 'Breathing out is included in “Pro”.'],
])
function advert() {
  const [name, pic, text, go, back] = next(ads)
  const e = html(`<div class="ap-between ap-b-ad"><div class="ap-ad-top"><button data-k="by"><b>${name}</b><small>${tr('Gesponsert', 'Sponsored')}</small></button><button data-k="dots" aria-label="${tr('Mehr', 'More')}">···</button></div><img alt="" src="${pic}"><button class="ap-ad-bar" data-k="go"><span>${go}</span>${icon.share}</button><p><b>${name}</b> ${text}</p></div>`)
  e.onclick = (ev) => {
    const k = at(ev, '[data-k]')?.dataset.k ?? (at(ev, 'img') ? 'pic' : '')
    if (!k) return
    tap()
    found('kad-' + k + name, e)
    if (k === 'go') return ready(), bump(e, 'ap-nudge'), void ($('.ap-ad-bar span', e).textContent = back)
    if (k === 'by') return note(app, tr('Gesponsert von jemandem, der dich lange angesehen hat.', 'Sponsored by somebody who has been looking at you for a while.'), 2200)
    if (k === 'pic') return photo(app, pic, 'mia', text)
    dots(app, { src: pic, by: 'mia', el: e })
  }
  return e
}
function caught() {
  const e = html(`<div class="ap-between ap-b-done"><i>${icon.check}</i><b>${tr('Du hast alles gesehen', 'You’re all caught up')}</b><p>${tr('Wirklich alles. Seit 0,2 Sekunden.', 'Everything. For the last 0.2 seconds.')}</p><button>${tr('Dann höre ich auf', 'I will stop, then')}</button></div>`)
  $('button', e).onclick = async () => {
    const b = $('button', e)
    if (b.classList.contains('on')) return
    b.classList.add('on')
    found('caughtup', b)
    void sfx('sad', 0.2)
    b.textContent = tr('Gut. Tschüss!', 'Good. Bye!')
    await wait(1600)
    $('b', e).textContent = tr('1 neuer Beitrag', '1 new post')
    $('p', e).textContent = tr('Entschuldige. Der kam gerade erst rein. Und der dahinter auch.', 'Sorry. That one just came in. So did the one after it.')
    b.textContent = tr('Na gut', 'Oh, all right')
    pop()
    b.classList.remove('on')
  }
  return e
}
/** What people have marked on a picture. Comes up after a single press. */
export function tags(pic: HTMLElement, words: readonly string[]) {
  const old = pic.querySelectorAll('.ap-tag')
  if (old.length) return old.forEach((x) => x.remove())
  tap()
  const from = rnd(words.length)
  for (let i = 0; i < Math.min(3, words.length); i++) {
    const t = html(`<button class="ap-tag" style="left:${12 + ((i * 31 + rnd(14)) % 62)}%;top:${16 + i * 25 + rnd(8)}%;animation-delay:${i * 70}ms">${words[(from + i) % words.length]}</button>`)
    t.onclick = (e) => (e.stopPropagation(), pop(), found('tagged-on', t), (t.textContent = any(tr(['Das bin ich nicht', 'Markierung entfernt sich selbst', 'möchte nicht genannt werden', 'folgt dir jetzt'], ['That is not me', 'removed its own tag', 'wishes to stay anonymous', 'is following you now']))))
    pic.append(t)
  }
  found('tags', pic)
}
