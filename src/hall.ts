// The album: 16 doors in one wall. Behind the ones somebody has been through hangs a picture.
import './hall.css'
import { close, drum, nope, open, tap, thud } from './audio'
import { github, hand } from './brand'
import { $, ended, ever, fmt, forget, html, run } from './kit'
import { tr } from './lang'
import { cover, leaf } from './leaf'
import { long, tones } from './poster'
import { ways } from './ways'

export function hall(cat: string, law: string) {
  const found = ended()
  const view = (id: string) => `<img class="${cover[id] ? 'ha-thing' : ''}" style="background:${tones[id].pic === 0 ? tones[id].paper : '#e9dfca'}" alt="" src="${cover[id] ?? `/scene/end-${id}-2.webp`}">`
  const facts: [string, string][] = [
    [fmt(run.n), tr(run.n === 1 ? 'Modell' : 'Modelle', run.n === 1 ? 'model' : 'models')],
    [`${fmt(ever.kgAll)}&nbsp;kg`, tr('Erfahrung', 'experience')],
    [fmt(ever.combos.length), tr(ever.combos.length === 1 ? 'Video im Album' : 'Videos im Album', ever.combos.length === 1 ? 'video collected' : 'videos collected')],
    [long(ever.seconds), tr('Spielzeit', 'played')],
  ]
  const m = html(`<section id="menu" role="dialog" aria-label="${tr('Album', 'Album')}"><div class="ha">
    <header><div><h2>${tr(`${found.length} von ${ways.length} Enden`, `${found.length} of ${ways.length} endings`)}</h2><p>${found.length === ways.length ? tr('Alle gefunden. Mehr Türen gibt es nicht.', 'All found. There are no more doors.') : tr('Hinter jeder Tür hört das Spiel anders auf.', 'Behind every door the game ends differently.')}</p></div>
      <dl>${facts.map(([n, name]) => `<div><dt>${name}</dt><dd>${n}</dd></div>`).join('')}</dl></header>
    <ol>${ways.map((w, i) => {
      const on = found.includes(w.id)
      return `<li><button class="ha-door${on ? ' on' : ''}" data-id="${w.id}"><span class="ha-frame">${on ? view(w.id) : ''}<i>${leaf(w.id)}</i></span><b>${on ? w.name : tr(`Ende ${i + 1}`, `Ending ${i + 1}`)}</b>${on ? '' : `<small>${w.hint}</small>`}</button></li>`
    }).join('')}</ol>
    <footer><p>${hand}<span><b>One More Slop</b>${tr('Ein Browserspiel über das Internet, solange es noch da ist.', 'A browser game about the internet, while it lasts.')}</span></p>
      <nav><a href="${github}" target="_blank" rel="noopener">${cat}${tr('Quellcode auf GitHub', 'Source on GitHub')}</a>${law}</nav><button class="ha-wipe">${tr('Alles löschen', 'Delete everything')}</button></footer>
    </div><button class="ha-close" aria-label="${tr('Schließen', 'Close')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></section>`)
  const before = document.activeElement as HTMLElement | null
  const away = () => {
    close()
    m.remove()
    removeEventListener('keydown', key, true)
    before?.focus({ preventScroll: true })
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    e.stopPropagation()
    const top = m.querySelector('.ha-over')
    if (top) top.remove()
    else away()
  }
  addEventListener('keydown', key, true)
  $('.ha-close', m).onclick = away
  m.querySelectorAll<HTMLElement>('.ha-door').forEach((d) => (d.onclick = () => {
    const w = ways.find((x) => x.id === d.dataset.id)!
    if (!found.includes(w.id)) {
      // Locked. The hint below it is all there is.
      drum(1)
      nope()
      void d.animate([{ translate: '0' }, { translate: '-3px' }, { translate: '4px' }, { translate: '-2px' }, { translate: '0' }], 260)
      return
    }
    open()
    const card = html(`<button class="ha-over" aria-label="${tr('Zurück', 'Back')}"><span class="ha-card" style="background:${tones[w.id].paper};color:${tones[w.id].ink}">${view(w.id)}<b>${w.name}</b><span>${tones[w.id].line}</span></span></button>`)
    card.onclick = () => (tap(), card.remove(), d.focus())
    m.append(card)
    card.focus()
  }))
  $('.ha-wipe', m).onclick = () => {
    thud()
    const lost = [tr(`${fmt(run.n)} ${run.n === 1 ? 'Modell' : 'Modelle'}`, `${fmt(run.n)} ${run.n === 1 ? 'model' : 'models'}`), `${fmt(ever.kgAll)} kg`, tr(`${found.length} ${found.length === 1 ? 'Ende' : 'Enden'}`, `${found.length} ${found.length === 1 ? 'ending' : 'endings'}`), `${fmt(ever.combos.length)} ${ever.combos.length === 1 ? 'Video' : 'Videos'}`.replace('Video', tr('Video', 'video'))]
    const ask = html(`<div class="ha-over" role="alertdialog" aria-label="${tr('Alles löschen', 'Delete everything')}"><div class="ha-sure"><h3>${tr('Wirklich alles löschen?', 'Really delete everything?')}</h3><p>${tr('Für immer weg sind', 'Gone for good')}:</p><p class="ha-lost">${lost.join('<br>')}</p><p>${tr('Danach beginnt das Spiel wieder mit 1 Knopf.', 'After that the game starts again with 1 button.')}</p><button class="ha-keep">${tr('Behalten', 'Keep it all')}</button><button class="ha-gone">${tr('Alles löschen', 'Delete everything')}</button></div></div>`)
    m.append(ask)
    const keep = $('.ha-keep', ask)
    keep.onclick = () => (tap(), ask.remove())
    keep.focus()
    $('.ha-gone', ask).onclick = forget
  }
  open()
  document.body.append(m)
  $('.ha-close', m).focus({ preventScroll: true })
  return away
}
