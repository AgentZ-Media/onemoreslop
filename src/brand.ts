// Our own name stays on screen, whatever the machine does to the rest of the page. Streams and screenshots show where this is.
// It stands in the bottom corners: the top belongs to the numbers.
import { tap } from './audio'
import { $, ended, forget, html } from './kit'
import { lang, speakNext, tr } from './lang'

export const site = 'onemoreslop.com'
export const github = 'https://github.com/AgentZ-Media/onemoreslop'
/** One more finger than ordered. */
export const hand = '<img class="hand" alt="" src="/brand/hand.webp">'
const cat = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.530 15.590c.4.070.550-.170.550-.380l-.010-1.490c-2.230.480-2.700-1.070-2.700-1.070-.360-.920-.890-1.170-.890-1.170-.730-.500.060-.490.060-.490.800.060 1.230.830 1.230.830.710 1.220 1.870.870 2.330.660.070-.520.280-.870.500-1.070-1.770-.200-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.200-.360-1.020.080-2.120 0 0 .670-.210 2.200.820a7.600 7.600 0 0 1 4 0c1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480l-.010 2.200c0 .210.150.460.550.380A8 8 0 0 0 8 0z"/></svg>'

/** Required by law, one press away, at any time. */
const law = `<a href="${tr('/impressum/', '/en/impressum/')}" target="_blank">${tr('Impressum', 'Imprint')}</a><a href="${tr('/datenschutz/', '/en/datenschutz/')}" target="_blank">${tr('Datenschutz', 'Privacy')}</a>`
const e = html(`<div id="brand"><button class="who" aria-label="One More Slop: ${tr('Menü', 'menu')}">${hand}<b>${site}</b></button><nav class="law">${law}</nav><a class="gh" href="${github}" target="_blank" rel="noopener" aria-label="GitHub">${cat}</a></div>`)
document.body.append(e)
const flip = html<HTMLButtonElement>(`<button id="flip" aria-label="${tr('Sprache wechseln', 'Change language')}">${lang.toUpperCase()}</button>`)
$('#strip').append(flip)
flip.onclick = speakNext
/** Every ending somebody has found so far, by id. ends.ts fills in the names. */
const names: [string, string][] = [['gut', tr('Der Stift', 'The pencil')], ['viel', tr('Alles', 'Everything')], ['kai', tr('Die Hochzeit', 'The wedding')], ['weg', tr('Ersetzt', 'Replaced')]]
$('.who', e).onclick = () => {
  tap()
  const old = document.querySelector('#menu')
  if (old) return old.remove()
  const found = ended()
  const m = html(`<div id="menu"><div>${hand}<h2>One More Slop</h2><p>${tr('Ein Browserspiel über das Internet, solange es noch da ist.', 'A browser game about the internet, while it lasts.')}</p>
    <h3>${tr('Enden', 'Endings')} ${found.length}/${names.length}</h3><ul>${names.map(([id, n]) => `<li class="${found.includes(id) ? 'on' : ''}">${found.includes(id) ? n : '???'}</li>`).join('')}</ul>
    <button class="again">${tr('Von vorn anfangen', 'Start over')}</button><a href="${github}" target="_blank" rel="noopener">${cat}${tr('Quellcode auf GitHub', 'Source on GitHub')}</a>
    <small>${law}</small></div></div>`)
  m.onclick = (ev) => ev.target === m && m.remove()
  $('.again', m).onclick = forget
  document.body.append(m)
}
