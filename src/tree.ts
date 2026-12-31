// What Kai can become. It grows out of his head: three fingers, and on every finger the next one.
import type { Branch, State } from './act2'
import { crack, nope, plop, sfx, tap } from './audio'
import { $, bump, cut, fmt, html, icon, wait } from './kit'
import { tr } from './lang'

type Node = { id: string; name: string; does: string; cost: number }
const n = (id: string, name: [string, string], does: [string, string], cost: number): Node => ({ id, name: tr(...name), does: tr(...does), cost })
const price = [10, 50, 170, 520]
/** The last finger of a branch is where that story ends. */
export const branches: Record<Branch, { name: string; nodes: Node[] }> = {
  masse: {
    name: tr('Mehr', 'More'),
    nodes: [
      n('vorlagen', ['Vorlagen', 'Templates'], ['Jedes Ja baut gleich ein paar mehr.', 'Every yes builds a few extra.'], price[0]),
      n('agenten', ['Unteragenten', 'Sub-agents'], ['Drei kleine Kais bauen mit. Es geht schneller.', 'Three small Kais join in. Things speed up.'], price[1]),
      n('kiki', ['KI für KI', 'AI for AI'], ['Bots besuchen die Seiten. Doppelte Credits.', 'Bots visit the pages. Double credits.'], price[2]),
      n('alles', ['Alles', 'Everything'], ['Baut den Rest. Danach ist nichts mehr übrig.', 'Builds the rest. Nothing will be left after that.'], price[3]),
    ],
  },
  kai: {
    name: tr('Näher', 'Closer'),
    nodes: [
      n('lob', ['Kompliment-Modul', 'Compliment module'], ['Er lobt dich. Du hast mehr Zeit für schnelle Antworten.', 'He praises you. Quick answers may take longer.'], price[0]),
      n('memo', ['Gedächtnis', 'Memory'], ['Er vergisst dich nicht mehr. Dein Flow bleibt.', 'He never forgets you. Your flow stays.'], price[1]),
      n('gefuehl', ['Gefühle (Beta)', 'Feelings (beta)'], ['Neue Antwort: „Ja, Kai“. Doppelte Credits.', 'New answer: “Yes, Kai”. Double credits.'], price[2]),
      n('immer', ['Für immer', 'Forever'], ['Er möchte dich etwas fragen. Nur noch eine Sache.', 'He would like to ask you something. Just one thing.'], price[3]),
    ],
  },
  mensch: {
    name: tr('Mensch', 'Human'),
    nodes: [
      n('nein', ['Nein-Knopf', 'No button'], ['Klein und grau. Jedes Nein hält Menschen im Internet.', 'Small and grey. Every no keeps people on the internet.'], price[0]),
      n('schutz', ['Denkmalschutz', 'Listed buildings'], ['Behaltene Seiten leuchten und holen Menschen zurück.', 'Pages you kept light up and bring people back.'], price[1]),
      n('torben', ['Torben anrufen', 'Call Torben'], ['Er setzt sich dazu und sagt, wie es ist. Doppelte Credits.', 'He sits down and tells it like it is. Double credits.'], price[2]),
      n('stecker', ['Stecker', 'The plug'], ['Er ist hinter dem Schrank.', 'It is behind the cupboard.'], price[3]),
    ],
  },
}
export const ids = Object.keys(branches) as Branch[]
export const grown = (s: State, b: Branch) => branches[b].nodes.filter((x) => s.nodes.includes(x.id)).length
/** The next finger of a branch. */
export const bud = (s: State, b: Branch) => branches[b].nodes[grown(s, b)]
export const ripe = (s: State) => ids.filter((b) => bud(s, b)?.cost <= s.credits)
export const star = '<svg class="ac-coin" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1c1.300 7 4 9.700 11 11-7 1.300-9.700 4-11 11-1.300-7-4-9.700-11-11 7-1.300 9.700-4 11-11z"/></svg>'

/** Four fingers standing on each other's shoulders, three times. Each carries the next, so a small twitch below is a big one above. */
export function fingers(host: HTMLElement, s: State, ghosts = false) {
  const box = html('<div class="ac-grow"></div>')
  host.append(box)
  const draw = (fresh = '') => {
    const make = (b: Branch, i: number): string => {
      const x = branches[b].nodes[i]
      if (!x) return ''
      const has = s.nodes.includes(x.id)
      if (!has && !ghosts) return ''
      const state = has ? 'own' : i === grown(s, b) ? 'bud' : 'ghost'
      const face = i < 3 ? `<img alt="" src="/cut/finger-${'aba'[i]}.webp" draggable="false">` : b === 'mensch' ? `${cut('sign')}<em>${x.name}</em>` : cut(b === 'masse' ? 'finger-c' : 'finger-b')
      return `<i class="ac-seg ${state} ${x.id === fresh ? 'fresh' : ''}" data-b="${b}" data-i="${i}">${face}${ghosts && !(b === 'mensch' && i === 3) ? `<b>${x.name}</b>` : ''}${make(b, i + 1)}</i>`
    }
    box.innerHTML = ids.map((b) => `<div class="ac-${b}">${make(b, 0)}</div>`).join('')
  }
  draw()
  return { box, draw }
}

/** Opens his head. Resolves with the id of the finger that has just grown, or nothing. */
export function sheet(host: HTMLElement, s: State, bought: (b: Branch, x: Node) => void) {
  return new Promise<string | undefined>((ok) => {
    const e = html(`<div class="ac-tree" role="dialog" aria-label="${tr('Kai wachsen lassen', 'Let Kai grow')}">
      <div class="ac-pot"><div class="ac-dome">${cut('kai')}<i></i><i></i></div></div>
      <div class="ac-offers"><header><h2>${tr('Was soll aus Kai werden?', 'What should Kai become?')}</h2><p>${star}<b>${fmt(s.credits)}</b> Credits</p></header><ul></ul></div>
      <button class="ac-shut" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></div>`)
    host.append(e)
    const f = fingers($('.ac-pot', e), s, true)
    const list = $('ul', e)
    let over = false
    const close = (id?: string) => {
      if (over) return
      over = true
      removeEventListener('keydown', key)
      e.classList.add('off')
      setTimeout(() => e.remove(), 320)
      ok(id)
    }
    const key = (ev: KeyboardEvent) => ev.key === 'Escape' && close()
    addEventListener('keydown', key)
    let done = false
    const take = async (b: Branch) => {
      const x = bud(s, b)
      if (!x || done) return
      if (s.credits < x.cost) {
        nope()
        return bump($(`[data-row="${b}"]`, list), 'no')
      }
      done = true
      s.credits -= x.cost
      s.nodes.push(x.id)
      $('header b', e).textContent = fmt(s.credits)
      bought(b, x)
      f.draw(x.id)
      e.classList.add('grew')
      for (let i = 0; i < 3; i++) (crack(i), await wait(90))
      plop(3)
      void sfx('splat', 0.6)
      rows()
      await wait(1700)
      close(x.id)
    }
    const rows = () => {
      list.innerHTML = ids
        .map((b) => {
          const x = bud(s, b)
          const all = branches[b].nodes
          const k = grown(s, b)
          const later = all.slice(k + 1).map((y) => y.name)
          return `<li><button data-row="${b}" class="${x && x.cost <= s.credits ? 'can' : ''}" ${x ? '' : 'disabled'}><small>${branches[b].name}<i>${all.map((_, i) => `<u class="${i < k ? 'on' : ''}"></u>`).join('')}</i></small><b>${x?.name ?? ''}</b><span>${x?.does ?? ''}</span><strong style="--f:${x ? Math.min(1, s.credits / x.cost) : 0}">${star}${x ? fmt(x.cost) : ''}</strong>${later.length ? `<em>${tr('Danach', 'Then')}: ${later.join(' → ')}</em>` : `<em>${tr('Der letzte Finger. Danach ist Schluss.', 'The last finger. After that, it is over.')}</em>`}</button></li>`
        })
        .join('')
      list.querySelectorAll<HTMLElement>('button').forEach((r) => {
        const b = r.dataset.row as Branch
        r.onclick = () => void take(b)
        r.onpointerenter = () => e.setAttribute('data-hot', b)
        r.onpointerleave = () => e.removeAttribute('data-hot')
      })
    }
    rows()
    f.box.onclick = (ev) => {
      const seg = (ev.target as Element).closest<HTMLElement>('.ac-seg')
      if (seg?.classList.contains('bud')) void take(seg.dataset.b as Branch)
    }
    $('.ac-shut', e).onclick = () => (tap(), close())
  })
}
