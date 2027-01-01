// The album: 120 places, 8 looks each. Whoever fills a row gets something for it.
import { close as shut, nope, open as rustle, plop, tap } from './audio'
import { $, bump, ever, fmt, game, html, icon, save, touch, worth } from './kit'
import { tr } from './lang'
import { acts, comboOf, idOf, looks, signs, titleOf, whos, type Combo } from './video-text'
import { faceOf, sign, still } from './video-parts'

export const total = whos.length * acts.length * looks.length
const sum = (l: { odds: number }[]) => l.reduce((a, x) => a + x.odds, 0)
/** One in how many spins this comes up. */
export const rarity = ([w, , l]: Combo) => Math.round((sum(whos) / whos[w].odds) * acts.length * (sum(looks) / looks[l].odds))
const have = () => new Set(ever.combos)
/** All ten actions with one person, or all twelve people with one action. The look does not matter. */
type Row = { key: string; name: string; places: [number, number][] }
export const rows: Row[] = [
  ...whos.map((x, w): Row => ({ key: 'va-' + x.id, name: tr(`Alle 10 Videos mit: ${x.name}`, `All 10 videos with: ${x.name}`), places: acts.map((_, a) => [w, a]) })),
  ...acts.map((x, a): Row => ({ key: 'va-' + x.id, name: tr(`Alle 12 Figuren. „… ${x.name}“`, `All 12 characters. “… ${x.name}”`), places: whos.map((_, w) => [w, a]) })),
]
const filled = (r: Row, h = have()) => r.places.filter(([w, a]) => looks.some((_, l) => h.has(idOf([w, a, l])))).length
/** Rows that are full and have not been paid out yet. */
export const waiting = () => {
  const h = have()
  return rows.filter((r) => !ever.seen.includes(r.key) && filled(r, h) === r.places.length)
}
export const bonus = () => (ever.combos.length * 0.5).toLocaleString(tr('de', 'en'), { maximumFractionDigits: 1 }) + tr(' %', '%')

export function album(host: HTMLElement, play: (c: Combo) => void, first = 0) {
  const e = html(`<div class="va" role="dialog" aria-label="Album"><div class="va-book">
    <header><h2>Album</h2><p></p><button class="va-x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></header>
    <nav class="va-who"></nav><nav class="va-act"></nav>
    <div class="va-row"><b></b><button hidden></button></div>
    <div class="va-page"></div>
    <footer><span></span></footer></div></div>`)
  const foot = $('footer span', e)
  const page = $('.va-page', e)
  let now = first
  const close = () => {
    removeEventListener('keydown', key, true)
    e.classList.add('off')
    shut()
    setTimeout(() => e.remove(), 200)
  }
  const key = (k: KeyboardEvent) => {
    if (k.key === 'Escape') close()
    else if (k.key === 'ArrowRight' || k.key === 'ArrowLeft') turn((now + (k.key === 'ArrowRight' ? 1 : rows.length - 1)) % rows.length)
    else return
    k.preventDefault()
    k.stopPropagation()
  }
  const tabs = rows.map((_, i) => {
    const b = html<HTMLButtonElement>(i < whos.length ? `<button aria-label="${whos[i].name}"><i style="${faceOf(i)}"></i><small></small></button>` : `<button>${acts[i - whos.length].name}<small></small></button>`)
    b.onclick = () => turn(i)
    $(i < whos.length ? '.va-who' : '.va-act', e).append(b)
    return b
  })
  const hint = () => (foot.textContent = tr('Jeder Punkt ist ein Stil. Tippe auf einen Punkt oder ein Bild, dann läuft das Video noch mal.', 'Every dot is a look. Tap a dot or a picture to watch that video again.'))
  function turn(i: number) {
    now = i
    tap()
    draw()
    bump(page, 'turn')
  }
  function draw() {
    const h = have()
    const row = rows[now]
    $('header p', e).textContent = tr(`${fmt(ever.combos.length)} von ${total} Videos. Jedes bringt für immer 0,5 % mehr Likes, zusammen ${bonus()}.`, `${fmt(ever.combos.length)} of ${total} videos. Each one earns 0.5% more likes forever, ${bonus()} so far.`)
    tabs.forEach((b, k) => {
      const n = filled(rows[k], h)
      b.classList.toggle('here', k === now)
      b.classList.toggle('full', n === rows[k].places.length)
      b.classList.toggle('gift', n === rows[k].places.length && !ever.seen.includes(rows[k].key))
      b.style.setProperty('--p', String(n / rows[k].places.length))
      $('small', b).textContent = `${n}/${rows[k].places.length}`
    })
    const n = filled(row, h)
    const done = n === row.places.length
    const paid = ever.seen.includes(row.key)
    $('.va-row b', e).textContent = `${row.name} · ${n}/${row.places.length}`
    const get = $<HTMLButtonElement>('.va-row button', e)
    get.hidden = false
    get.className = done && !paid ? 'go' : ''
    const prize = worth('video', 400, 420)
    get.innerHTML = paid ? tr('Prämie abgeholt', 'Reward collected') : `${done ? tr('Abholen', 'Collect') : tr('Prämie', 'Reward')} ${icon.heart}${fmt(prize)}`
    get.onclick = () => {
      if (!done || paid) return done ? undefined : nope()
      ever.seen.push(row.key)
      game.earn(prize, get.getBoundingClientRect())
      plop(6)
      save()
      draw()
    }
    page.className = `va-page ${row.places.length === 12 ? 'n12' : 'n10'}`
    page.innerHTML = row.places
      .map(([w, a]) => {
        const got = looks.map((_, l) => h.has(idOf([w, a, l])))
        const last = [...ever.combos].reverse().map(comboOf).find((c) => c && c[0] === w && c[1] === a)
        const all = got.every(Boolean)
        return `<figure class="${last ? 'got' : ''} ${all ? 'all' : ''}" data-w="${w}" data-a="${a}"><button class="va-pic" ${last ? `data-l="${last[2]}"` : 'disabled'} aria-label="${titleOf([w, a])}">${last ? still(w, a, 0.8, last[2]) : `<b>${w * acts.length + a + 1}</b>`}</button><figcaption>${last ? titleOf([w, a]) : `${sign(whos[w].sign)}${sign(acts[a].sign)}`}</figcaption><span class="va-dots">${looks.map((x, l) => `<button data-l="${l}" class="${got[l] ? 'on' : ''}" style="--c:${x.color}" aria-label="${titleOf([w, a])} ${x.name}"></button>`).join('')}</span></figure>`
      })
      .join('')
    hint()
  }
  const at = (t: EventTarget | null) => {
    const b = (t as HTMLElement)?.closest?.<HTMLElement>('[data-l]')
    const f = b?.closest('figure')
    return b && f ? { b, c: [+f.dataset.w!, +f.dataset.a!, +b.dataset.l!] as Combo } : undefined
  }
  const tell = (c: Combo) => {
    const got = have().has(idOf(c))
    const same = whos[c[0]].sign === acts[c[1]].sign && looks[c[2]].sign === acts[c[1]].sign
    foot.textContent = `${titleOf(c)} ${looks[c[2]].name}. ${tr(`Kommt in 1 von ${fmt(rarity(c))} Drehs.`, `Comes up in 1 of ${fmt(rarity(c))} spins.`)} ${same ? tr(`3 ${signs[whos[c[0]].sign].name}, also ×5.`, `3 ${signs[whos[c[0]].sign].name}, so ×5.`) : ''}${got ? '' : tr(' Fehlt noch.', ' Still missing.')}`
  }
  page.addEventListener('pointerover', (x) => {
    const y = at(x.target)
    if (y) tell(y.c)
  })
  page.addEventListener('click', (x) => {
    const y = at(x.target)
    if (!y) return
    tell(y.c)
    if (!have().has(idOf(y.c))) return nope()
    close()
    play(y.c)
  })
  $('.va-x', e).onclick = close
  e.addEventListener('pointerdown', (x) => x.target === e && close())
  addEventListener('keydown', key, true)
  draw()
  host.append(e)
  rustle()
  $<HTMLButtonElement>('.va-x', e).focus({ preventScroll: true })
}
/** Glues a video into the album. True if it was missing. */
export function collect(c: Combo) {
  const id = idOf(c)
  if (ever.combos.includes(id)) return false
  ever.combos.push(id)
  touch()
  save()
  return true
}
