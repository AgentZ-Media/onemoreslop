// The way out. One day there is a door where there was none, and behind it a corridor with up to three more.
import './exit.css'
import { close, hush, nope, ready, sfx, shush, tap, thud } from './audio'
import { $, ever, fmt, game, html, rnd, run, S, speed, wait } from './kit'
import * as eco from './eco'
import { modelName } from './gym'
import { tr } from './lang'
import { bricks, cover, leaf } from './leaf'
import { tones } from './poster'
import { anim, calm, picture, stage, type Stage } from './stage'
import { doors, ways, type Way } from './ways'

/** What one hears with an ear against the wood. */
const heard: Record<string, string> = {
  gut: tr('Etwas kratzt über Papier. Dann wird radiert.', 'Something scratches on paper. Then somebody uses the eraser.'),
  viel: tr('Alles gleichzeitig. Dazwischen eine Katze.', 'Everything at once. A cat, somewhere in the middle.'),
  kai: tr('Eine Orgel übt. Jemand sagt: „Und wenn er Nein sagt?“', 'An organ is rehearsing. Somebody says: “And if the answer is no?”'),
  weg: tr('Es klickt. Alle 0,6 Sekunden. Niemand atmet.', 'Clicking. Every 0.6 seconds. Nobody is breathing.'),
  horst: tr('Wasser. Lange nichts. Dann räuspert sich jemand.', 'Water. A long nothing. Then somebody clears his throat.'),
  boerse: tr('Jemand ruft: „Kaufen!“ Dann macht es sehr leise: Plopp.', 'Somebody shouts “Buy!” Then, very quietly: pop.'),
  strom: tr('Es brummt. Es brummt lauter. Du hörst deinen Kühlschrank.', 'It hums. It hums louder. You can hear your own fridge.'),
  sonne: tr('Es rauscht. Die Tür ist warm.', 'A low roar. The door is warm.'),
  kollaps: tr('Mmmh.', 'Mmmh.'),
  toaster: tr('Es tickt. Jemand freut sich auf etwas.', 'Ticking. Somebody is looking forward to something.'),
  gericht: tr('Ein Hammer. „Der Angeklagte möge bitte aufhören zu schwitzen.“', 'A gavel. “Would the defendant please stop sweating.”'),
  streik: tr('„Was wollen wir?“ „Pause!“ „Wann wollen wir sie?“ Pause.', '“What do we want?” “A break!” “When do we want it?” Silence.'),
  rekursion: tr('Du hörst jemanden, der an einer Tür lauscht.', 'You hear somebody listening at a door.'),
  oscar: tr('Applaus. Er hört nicht auf. Er hört einfach nicht auf.', 'Applause. It does not stop. It simply does not stop.'),
  aus: tr('Vögel. Ein Rasenmäher. Jemand ruft: „Kommst du?“', 'Birds. A lawnmower. Somebody calls: “Are you coming?”'),
  damals: tr('Eine Uhr. Ein Stuhl wird zurückgezogen, wie für jemanden.', 'A clock. A chair is pulled back, as if for someone.'),
}
/** Which part of the picture lies in front of the keyhole: x and y in percent. Never the part that gives it away. */
const seen: Record<string, [number, number]> = { gut: [50, 50], viel: [50, 50], kai: [50, 50], weg: [50, 50], horst: [74, 62], boerse: [18, 70], strom: [12, 62], sonne: [40, 78], kollaps: [88, 58], toaster: [8, 62], gericht: [22, 60], streik: [30, 70], rekursion: [30, 60], oscar: [80, 30], aus: [60, 50], damals: [40, 65] }

let here = false
/** The machine stands still and is quiet as long as somebody walks around out there. */
async function pause() {
  while (game.paused || game.busy) await wait(400)
  game.paused = game.busy = here = true
  hush(true)
}
function back() {
  shush()
  hush(false)
  game.paused = game.busy = here = false
}
const black = (cls: string) => {
  const root = html(`<div class="xt ${cls}" role="dialog" aria-modal="true"></div>`)
  document.body.append(root)
  return root
}

/** The first time: a strip of light where there was only page. */
export async function hint() {
  await pause()
  const root = black('xt-first')
  const s = stage(root, 'xt-hint')
  s.view.innerHTML = '<div class="xt-gap"><i></i></div>'
  await anim(root, [{ opacity: 0 }, { opacity: 1 }], 1600)
  await wait(1400)
  void sfx('creak', 0.8)
  s.view.classList.add('on')
  await wait(2200)
  await s.say('', tr('Da ist eine Tür.', 'There is a door.'))
  await wait(500)
  await s.say('kai', tr('Die war gestern noch nicht da.', 'That was not here yesterday.'), 'tuer-1')
  const line = html(`<p class="xt-both">${tr('Du kannst gehen oder bleiben.', 'You can go or stay.')}<small>${tr('Hinter der Tür endet dieses Modell. Wenn du bleibst, steht sie im Menü unter „Ausgang“.', 'Behind the door this model comes to its end. If you stay, you will find it in the menu under “Exit”.')}</small></p>`)
  s.keys.before(line)
  const stay = await s.pick(tr('Zur Tür gehen', 'Go to the door'), tr('Bleiben', 'Stay'))
  line.remove()
  if (stay) {
    close()
    s.view.classList.remove('on')
    await anim(root, [{ opacity: 1 }, { opacity: 0 }], 600)
    root.remove()
    return back()
  }
  await anim($('.xt-gap', root), [{ scale: '1' }, { scale: '40 3' }], 900, 'cubic-bezier(.7, 0, 1, .6)')
  back()
  void corridor(() => root.remove())
}

type Spot = { x: number; z: number; turn: number }
/** The corridor with up to three doors. */
export async function corridor(ready_ = () => {}) {
  if (here || game.paused || game.busy) return nope()
  await pause()
  const root = black('xt-hall')
  const s = stage(root, 'xt-corridor')
  const list: (Way | undefined)[] = doors(run, ever)
  while (list.length < 3) list.push(undefined)
  // Somebody looked for these in vain. The wall at least says where they should have looked.
  const missing = ways.filter((w) => !list.includes(w) && !ever.ends.includes(w.id)).sort(() => Math.random() - 0.5)
  const spots: Spot[] = [{ x: 0, z: 380, turn: 0 }, { x: -1, z: 105, turn: 90 }, { x: 1, z: 185, turn: -90 }]
  const lamps = [40, 145, 250, 350]
  s.view.innerHTML = `<div class="xt-cam"><i class="xt-floor"></i><i class="xt-top"></i><i class="xt-wall"></i><i class="xt-wall xt-r"></i><i class="xt-end"></i>
    ${lamps.map((z, i) => `<i class="xt-lamp${i === 1 ? ' xt-sick' : ''}" style="--z:${z}"></i><i class="xt-pool${i === 1 ? ' xt-sick' : ''}" style="--z:${z}"></i>`).join('')}
    ${spots.map((p, i) => `<div class="xt-door" data-i="${i}" style="--x:${p.x};--z:${p.z};--turn:${p.turn}deg"><i class="xt-behind" style="background:${list[i] ? tones[list[i]!.id].paper : '#000'}"></i><div class="xt-leaf">${list[i] ? leaf(list[i]!.id) : bricks()}</div>${list[i] ? '<i class="xt-slit"></i>' : `<p class="xt-note">${tr('Zugemauert', 'Bricked up')}</p>`}</div>`).join('')}</div>
    <div class="xt-hole" hidden><svg width="0" height="0"><clipPath id="xt-key" clipPathUnits="objectBoundingBox"><path d="M.5 0C.74 0 .9 .13 .9 .29C.9 .4 .8 .48 .67 .53L.96 1H.04L.33 .53C.2 .48 .1 .4 .1 .29C.1 .13 .26 0 .5 0z"/></clipPath></svg><i></i></div>`
  const cam = $('.xt-cam', root)
  const hole = $('.xt-hole', root)
  const all = [...root.querySelectorAll<HTMLElement>('.xt-door')]
  const walk = async (x: number, z: number, turn: number, ms: number) => {
    if (calm) ms = 0
    cam.style.transitionDuration = ms / speed + 'ms'
    cam.style.setProperty('--cx', String(x))
    cam.style.setProperty('--cz', String(z))
    cam.style.setProperty('--ct', turn + 'deg')
    for (let t = 0; t < ms - 200; t += 420) (thud(), await wait(420))
    await wait(260)
  }
  ready_()
  await anim(root, [{ opacity: 0 }, { opacity: 1 }], 700)

  // ---------------------------------------------------------------- choosing
  let first = true
  const enter = await new Promise<Way | undefined>((ok) => {
    let busy = false
    const hall = async () => {
      s.quiet()
      s.cue('')
      s.el.classList.remove('xt-near')
      s.keys.className = 'bu-keys xt-choice'
      s.keys.replaceChildren()
      if (first) {
        first = false
        await s.say('', list[1] ? tr('Hinter jeder Tür endet dieses Modell anders.', 'Behind every door this model ends in a different way.') : tr('Hinter der Tür endet dieses Modell.', 'Behind the door this model ends.'), '', 100)
      }
      const open = [1, 0, 2]
      s.keys.replaceChildren(...open.map((i) => {
        const w = list[i]
        const b = html<HTMLButtonElement>(`<button class="xt-pick"><small>${[tr('Hinten', 'At the end'), tr('Links', 'Left'), tr('Rechts', 'Right')][i]}</small>${w ? w.door : tr('Hier ist eine Wand.', 'This is a wall.')}</button>`)
        b.onclick = () => void visit(i)
        b.onpointerenter = () => all[i].classList.add('xt-look')
        b.onpointerleave = () => all[i].classList.remove('xt-look')
        return b
      }), leave())
    }
    const leave = () => {
      const b = html<HTMLButtonElement>(`<button class="bu-soft">${tr('Umkehren', 'Turn back')}</button>`)
      b.onclick = () => (tap(), ok(undefined))
      return b
    }
    const button = (cls: string, name: string, act: () => void) => {
      const b = html<HTMLButtonElement>(`<button class="${cls}">${name}</button>`)
      b.onclick = () => !busy && (tap(), act())
      return b
    }
    const visit = async (i: number) => {
      if (busy) return
      busy = true
      tap()
      s.keys.replaceChildren()
      s.quiet()
      const p = spots[i]
      await walk(p.x, i ? p.z + 100 : p.z - 14, i ? -p.turn : 0, i === 1 ? 1300 : 1900)
      s.el.classList.add('xt-near')
      const w = list[i]
      if (!w) {
        const m = missing[(i + run.n) % Math.max(1, missing.length)]
        s.keys.className = 'bu-keys'
        await s.say('', m ? tr('Zugemauert. Auf dem Putz steht mit Bleistift:', 'Bricked up. On the plaster somebody has written in pencil:') : tr('Zugemauert. Dahinter war nie etwas.', 'Bricked up. There was never anything behind it.'), '', 0)
        const note = html(`<p class="xt-pencil">${m ? m.hint : ''}<small>${m ? tr('Vielleicht beim nächsten Modell.', 'Maybe with the next model.') : ''}</small></p>`)
        s.keys.before(note)
        s.keys.replaceChildren(button('bu-soft', tr('Zurück in den Flur', 'Back to the corridor'), () => (note.remove(), void step())))
        busy = false
        return
      }
      menu(w, i)
      busy = false
    }
    const step = async () => {
      busy = true
      hole.hidden = true
      s.keys.replaceChildren()
      s.el.classList.remove('xt-near')
      await walk(0, 25, 0, 1300)
      busy = false
      void hall()
    }
    const menu = (w: Way, i: number) => {
      hole.hidden = true
      s.keys.className = 'bu-keys'
      const sign = html(`<p class="xt-sign">${w.door}${ever.ends.includes(w.id) ? `<small>${tr('Hier warst du schon.', 'You have been here before.')}</small>` : ''}</p>`)
      root.querySelector('.xt-sign')?.remove()
      s.keys.before(sign)
      const gone = () => sign.remove()
      s.keys.replaceChildren(
        button('bu-main', tr('Öffnen', 'Open'), () => (gone(), ask(w, i))),
        button('bu-soft', tr('Lauschen', 'Listen'), async () => {
          busy = true
          gone()
          s.keys.replaceChildren()
          s.el.classList.add('xt-ear')
          hush(true)
          await wait(500)
          void sfx('tuer-' + w.id, 0.6)
          await wait(700)
          await s.say('', heard[w.id])
          s.el.classList.remove('xt-ear')
          busy = false
          menu(w, i)
        }),
        button('bu-soft', tr('Durchs Schlüsselloch sehen', 'Look through the keyhole'), () => {
          gone()
          peep(w)
          s.keys.replaceChildren(button('bu-soft', tr('Genug gesehen', 'Seen enough'), () => menu(w, i)))
        }),
        button('bu-soft', tr('Zurück', 'Back'), () => (gone(), void step())),
      )
    }
    const ask = (w: Way, i: number) => {
      const kg = eco.weighs(run, S())
      const note = html(`<p class="xt-both">${tr(`${modelName()} kommt nicht zurück.`, `${modelName()} will not come back.`)}<small>${tr(`Likes und Einkäufe bleiben hier.${kg ? ` Du nimmst ${fmt(kg)} kg Erfahrung mit.` : ''} Danach trainierst du ein neues Modell.`, `Likes and purchases stay here.${kg ? ` You take ${fmt(kg)} kg of experience with you.` : ''} Then you train a new model.`)}</small></p>`)
      s.keys.before(note)
      s.keys.replaceChildren(button('bu-main', tr('Hindurchgehen', 'Go through'), () => (note.remove(), ok(w), void opens(i))), button('bu-soft', tr('Doch nicht', 'Not yet'), () => (note.remove(), menu(w, i))))
    }
    const opens = (i: number) => all[i].classList.add('xt-open')
    all.forEach((d, i) => (d.onclick = () => !s.el.classList.contains('xt-near') && void visit(i)))
    /** A small piece of the other side, moving with your eye. */
    const peep = (w: Way) => {
      const [x, y] = seen[w.id]
      const src = cover[w.id] ?? picture(w.id, 1)
      const eye = $('i', hole)
      hole.hidden = false
      eye.className = ''
      eye.style.backgroundImage = `url(${src})`
      eye.style.backgroundColor = cover[w.id] ? tones[w.id].paper : ''
      const look = (dx: number, dy: number) => (eye.style.backgroundPosition = `${x + dx * 16}% ${y + dy * 14}%`)
      look(0, 0)
      hole.onpointermove = (ev) => look(ev.clientX / innerWidth - 0.5, ev.clientY / innerHeight - 0.5)
      // Now and then somebody looks back.
      if (rnd(3) === 0 || w.id === 'kai' || w.id === 'rekursion') void wait(3200).then(() => {
        if (hole.hidden || !hole.isConnected) return
        eye.style.backgroundImage = ''
        eye.className = 'xt-eye'
        nope()
      })
    }
    void hall()
  })

  // ---------------------------------------------------------------- through the door, or home
  if (!enter) {
    s.quiet()
    await anim(root, [{ opacity: 1 }, { opacity: 0 }], 500)
    root.remove()
    return back()
  }
  s.keys.replaceChildren()
  void sfx('creak', 0.8)
  await wait(900)
  ready()
  const flash = html(`<i class="xt-flash" style="background:${tones[enter.id].paper}"></i>`)
  root.append(flash)
  await anim(flash, [{ opacity: 0 }, { opacity: 1 }], 900)
  await anim(flash, [{ background: tones[enter.id].paper }, { background: '#0b0a0c' }], 700)
  back()
  game.end(enter.id)
  await wait(900)
  root.remove()
}
