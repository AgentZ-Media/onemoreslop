// Two places in the cellar that open: the fuse box, and the hatch with another cellar below.
import { boom, burp, close, nope, open, ring, sfx, speak, tap, thud } from './audio'
import { $, bump, html, icon, speed, wait } from './kit'
import { tr } from './lang'
import { folk } from './mail'

type Host = {
  once: (id: string) => boolean
  kev: (text: string, voice?: string) => void
  /** Seconds of income, shown at an element. */
  pay: (seconds: number, at: HTMLElement) => void
  lights: (off: boolean) => void
  off: () => Promise<void>
}
type Fuse = { id: string; name: string; off: string; on: string; back?: number; stuck?: boolean }
const fuses: Fuse[] = [
  { id: 'licht', name: tr('Licht', 'Light'), off: tr('Dunkel. Die Karten sehen dich trotzdem.', 'Dark. The cards can still see you.'), on: tr('Hell. Alle tun so, als hätten sie gearbeitet.', 'Bright. Everybody pretends they were working.') },
  { id: 'kevin', name: 'Kevin', off: tr('Kevin ist aus. Er sagt danke.', 'Kevin is off. He says thank you.'), on: tr('Kevin ist an. Er sagt nichts.', 'Kevin is on. He says nothing.') },
  { id: 'welle', name: tr('Mikrowelle', 'Microwave'), off: tr('Die Gurke bleibt kalt.', 'The pickle stays cold.'), on: tr('Noch 3 Sekunden. Seit März.', '3 seconds left. Since March.') },
  { id: 'horst', name: tr('Horst, Garage', 'Horst, garage'), off: tr('Horst ruft gleich an.', 'Horst is about to call.'), on: tr('Horst bedankt sich. Er dachte, es war das Wetter.', 'Horst says thanks. He thought it was the weather.') },
  { id: 'nebenan', name: tr('Nebenan', 'Next door'), off: tr('Nebenan ruft jemand „Helga?“', 'Somebody next door shouts “Helga?”'), on: tr('Helga ist wieder da.', 'Helga is back.') },
  { id: 'mama', name: tr('Mamas Tief\u00adkühler', 'Mum’s freezer'), off: tr('Mama taut Erbsen auf. 11 Kilo.', 'Mum is thawing peas. 11 kilos.'), on: tr('Die Erbsen sind jetzt 1 Erbse.', 'The peas are now 1 pea.') },
  { id: 'schritt', name: tr('Herz\u00adschritt\u00admacher, EG links', 'Pacemaker, ground floor left'), off: tr('Oh.', 'Oh.'), on: tr('Er sagt, es hat ihm gutgetan.', 'He says it did him good.'), back: 1300 },
  { id: 'ampel', name: tr('Ampel Haupt\u00adstraße', 'Traffic light, high street'), off: tr('Grün für alle. Man hört es.', 'Green for everyone. You can hear it.'), on: tr('Rot für alle. Sie winken sich zu.', 'Red for everyone. They wave at each other.') },
  { id: 'netz', name: 'Internet', off: tr('Nein.', 'No.'), on: '', stuck: true },
  { id: 'finger', name: tr('NICHT ANFASSEN', 'DO NOT TOUCH'), off: '', on: '' },
]
/** Kevin wrote the labels. Everything may be switched off once. */
export function fusebox(root: HTMLElement, host: Host) {
  if ($('.kl-box', root)) return
  open()
  const e = html(`<div class="kl-veil"><div class="kl-box" role="dialog" aria-label="${tr('Sicherungskasten', 'Fuse box')}"><h2>${tr('Sicherungskasten', 'Fuse box')}</h2><p>${tr('Kevin hat ihn beschriftet. Leg um, was du willst.', 'Kevin did the labels. Flip whatever you like.')}</p><div>${fuses.map((f) => `<button data-id="${f.id}" aria-pressed="true"><i></i><span>${f.name}</span></button>`).join('')}</div><output aria-live="polite"></output><button class="x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></div></div>`)
  root.append(e)
  const say = (t: string) => (($('output', e).textContent = t), bump($('output', e), 'say'))
  const shut = () => {
    if (e.dataset.busy) return
    close()
    host.lights(false)
    e.remove()
    removeEventListener('keydown', key)
  }
  const key = (k: KeyboardEvent) => k.key === 'Escape' && shut()
  addEventListener('keydown', key)
  $('.x', e).onclick = shut
  e.onclick = (x) => void (x.target === e && shut())
  for (const f of fuses) {
    const b = $(`[data-id=${f.id}]`, e)
    b.onclick = async () => {
      if (e.dataset.busy) return
      const to = b.getAttribute('aria-pressed') !== 'true'
      if (f.stuck) return (nope(), bump(b, 'stuck'), say(f.off))
      thud()
      b.setAttribute('aria-pressed', String(to))
      if (f.id === 'finger') {
        e.dataset.busy = '1'
        say('')
        await wait(260)
        e.classList.add('away')
        await host.off()
        e.classList.remove('away')
        b.setAttribute('aria-pressed', 'true')
        delete e.dataset.busy
        say(tr('Alles neu gestartet. 1 Karte hat dabei gelächelt.', 'Everything restarted. 1 card smiled while it was off.'))
        if (host.once('f-finger')) host.pay(45, b)
        return
      }
      say(to ? f.on : f.off)
      if (f.id === 'licht') host.lights(!to)
      if (f.id === 'horst' && !to) ring()
      if (f.id === 'ampel' && !to) sfx('crash')
      if (f.id === 'welle') (to ? sfx('keller-mikrowelle') : burp())
      if (!to && host.once('f-' + f.id)) host.pay(6, b)
      if (f.back && !to) {
        e.dataset.busy = '1'
        await wait(f.back)
        delete e.dataset.busy
        b.setAttribute('aria-pressed', 'true')
        boom()
        say(f.on)
      }
    }
  }
  $('.x', e).focus({ preventScroll: true })
}

/** Under the cellar there is a cellar. Its hatch shows the same picture again, so one falls through it without ever arriving. */
export async function below(root: HTMLElement, pic: HTMLCanvasElement, at: { x: number; y: number; w: number }, first: boolean) {
  const w = root.clientWidth
  const h = pic.height
  const e = html(`<div class="kl-below"><canvas></canvas><p></p></div>`)
  root.append(e)
  const c = $<HTMLCanvasElement>('canvas', e)
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const r = at.w / w
  const left = at.x - (w * r) / 2
  const top = at.y - (h * r) / 2
  // The one point that stays where it is, however deep one falls.
  const fx = left / (1 - r)
  const fy = top / (1 - r)
  let skip = false
  e.onclick = () => (skip = true)
  const draw = (depth: number) => {
    g.fillStyle = '#080506'
    g.fillRect(0, 0, w, h)
    for (let i = Math.floor(depth); i < depth + 3; i++) {
      const k = r ** (i - depth)
      if (k > 40) continue
      g.drawImage(pic, fx - fx * k, fy - fy * k, w * k, h * k)
      g.strokeStyle = '#1c100b'
      g.lineWidth = 34 * k
      if (i > 0) g.strokeRect(fx - fx * k, fy - fy * k, w * k, h * k)
      g.fillStyle = `rgba(8,4,4,${Math.min(0.5, i * 0.1)})`
      g.fillRect(fx - fx * k, fy - fy * k, w * k, h * k)
    }
  }
  draw(0)
  sfx('creak')
  thud()
  const line = $('p', e)
  const deep = first ? 5 : 2
  let shown = 0
  await new Promise<void>((ok) => {
    const t0 = performance.now()
    const f = () => {
      const t = ((performance.now() - t0) * speed) / 1000
      const s = Math.floor(t / 0.95)
      const u = Math.min(1, ((t / 0.95) % 1) * 1.35)
      const d = Math.min(deep, s + u * u * (3 - 2 * u))
      draw(d)
      const n = Math.min(deep, Math.round(d))
      if (n !== shown) ((shown = n), (line.textContent = `${tr('Keller', 'Cellar')} ${n + 1}`), bump(line, 'in'), thud())
      if (d < deep && !skip) requestAnimationFrame(f)
      else ok()
    }
    f()
  })
  if (first) {
    const k = html(`<div class="kl-other"><img alt="" src="${folk.kevin.face}"><b></b></div>`)
    e.append(k)
    boom()
    for (const t of tr(['Oh. Hallo.', 'Ich bin auch Kevin. Hier unten sind alle Kevin.', 'Nimm die Karte mit. Und mach bitte die Klappe zu, es zieht nach oben.'], ['Oh. Hello.', 'I am Kevin, too. Everybody down here is Kevin.', 'Take this card with you. And please close the hatch, there is an updraught.'])) {
      $('b', k).textContent = t
      bump($('b', k), 'say')
      tap()
      await wait(2300)
    }
    void speak('kv-unten')
  } else {
    line.textContent = tr('Keller 3. Heute Ruhetag.', 'Cellar 3. Closed today.')
    await wait(1100)
  }
  e.classList.add('off')
  await wait(420)
  e.remove()
}
