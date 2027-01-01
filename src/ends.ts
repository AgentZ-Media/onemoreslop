// 16 ways it can end. Every ending is a scene of its own in ./end; here is what they share: the silence before, the poster after, and the way to the next model.
import './ends.css'
import { done, hush, music, open as paper, shush, tap } from './audio'
import { clear } from './chats'
import * as eco from './eco'
import { modelName, train } from './gym'
import { $, ended, emit, finish, fmt, game, html, run, S, save, wait } from './kit'
import { tr } from './lang'
import { poster, tones } from './poster'
import { share } from './share'
import { rate } from './stats'
import { anim } from './stage'
import { way, ways } from './ways'

const scenes = import.meta.glob<{ play(root: HTMLElement): Promise<void> }>('./end/*.ts')
/** In these two the page itself goes dark or beige, so it stays visible at first. The scene switches it off. */
const onPage = ['strom', 'kollaps']
/** With test switches in the address nothing is saved, so nothing can be found again after a reload. */
const trial = import.meta.env.DEV && !!location.search
/** `over` is set once the scene has been seen: from then on a reload leads to the poster. */
type Mark = { id: string; over?: boolean }
const mark = (m?: Mark) => ((run.store.end = m), save())

const root = html('<div id="en"></div>')
// A mouse that grabs a picture would otherwise drag a file around.
root.ondragstart = () => false
let running = false

export async function finale(id: string) {
  if (running || !way(id)) return
  running = true
  game.paused = game.busy = true
  game.last ||= game.online || 1 // Nobody counts any more.
  mark({ id })
  clear()
  void music('')
  hush(false)
  root.className = 'en-' + id
  root.replaceChildren()
  document.body.append(root)
  document.body.classList.add(onPage.includes(id) ? 'en-page' : 'en-on')
  const skip = html(`<button class="en-skip">${tr('Überspringen', 'Skip')}</button>`)
  const skipped = new Promise<true>((ok) => (skip.onclick = () => (tap(), ok(true))))
  let over = false
  void wait(5000).then(() => over || root.after(skip))
  const scene = scenes[`./end/${id}.ts`]?.().then((m) => m.play(root)).catch((e) => console.error(e))
  const early = await Promise.race([scene, skipped])
  over = true
  finish(id)
  mark({ id, over: true })
  if (early) {
    shush()
    // Somewhere the scene is still waiting for its next line. A fresh page knows nothing of it.
    if (!trial) return location.reload()
  }
  skip.remove()
  await wait(early ? 0 : 500)
  await card(id)
  emit('ended', id)
}
/** After a reload: the poster, if the scene was over. Otherwise the door is still open and nothing is lost. */
export async function back() {
  const m = run.store.end as Mark | undefined
  // Whoever was in the gym already goes on there.
  if (!m?.over || running || run.store.gym) return
  running = true
  game.paused = game.busy = true
  game.last ||= 1
  document.body.append(root)
  await card(m.id)
}

/** The poster and what comes next. */
async function card(id: string) {
  const w = way(id)
  document.body.classList.add('en-on')
  document.body.classList.remove('en-page', 'en-back')
  const blob = await poster(id)
  const url = URL.createObjectURL(blob)
  const { paper: ground, ink } = tones[id]
  const found = ended()
  const kg = eco.weighs(run, S())
  const e = html(`<section class="ec" style="--paper:${ground};--ink:${ink}">
    <button class="ec-poster" aria-label="${tr('Plakat groß ansehen', 'View poster')}"><img alt="${w.name}" src="${url}"></button>
    <div class="ec-side">
      <p class="ec-count">${tr(`${found.length} von ${ways.length} Enden gefunden`, `${found.length} of ${ways.length} endings found`)}</p>
      <ol class="ec-doors" aria-hidden="true">${ways.map((x) => `<li class="${found.includes(x.id) ? 'on' : ''}${x.id === id ? ' here' : ''}"></li>`).join('')}</ol>
      <h1>${tr(`${modelName()} hat Feierabend.`, `${modelName()} is off duty.`)}</h1>
      <p>${kg ? tr(`Zurück bleiben ${fmt(kg)} kg Erfahrung. Damit trainierst du das nächste Modell. Es ist schneller.`, `What remains is ${fmt(kg)} kg of experience. You use it to train the next model. It will be faster.`) : tr('Du trainierst jetzt das nächste Modell. Es fängt bei 0 an, ist aber schneller.', 'Now you train the next model. It starts at 0, but it is faster.')}</p>
      <p class="ec-rate" hidden></p>
      <button class="ec-next">${tr('Neues Modell', 'New model')}</button>
      <div class="ec-more"><button class="ec-share">${tr('Plakat teilen', 'Share poster')}</button><a href="${url}" download="one-more-slop-${id}.png">${tr('Bild speichern', 'Save picture')}</a></div>
    </div></section>`)
  root.className = 'en-over'
  root.replaceChildren(e)
  paper()
  void anim($('.ec-poster', e), [{ transform: 'translateY(105vh) rotate(5deg)' }, { transform: 'none' }], 700, 'cubic-bezier(.2, .9, .3, 1.05)')
  $('.ec-poster', e).onclick = () => (tap(), $('.ec-poster', e).classList.toggle('ec-big'))
  const sharing = $('.ec-share', e)
  sharing.onclick = async () => {
    done(4)
    const got = await share({ kind: 'end', id, title: `${w.name}. One More Slop`, text: tones[id].line, image: blob })
    if (got === 'copied') sharing.textContent = tr('Link kopiert', 'Link copied')
    if (got === 'no') sharing.textContent = tr('Ging nicht. Bild speichern?', 'No luck. Save the picture?')
    await wait(2600)
    sharing.textContent = tr('Plakat teilen', 'Share poster')
  }
  const next = $<HTMLButtonElement>('.ec-next', e)
  next.onclick = async () => {
    tap()
    next.disabled = true
    document.body.classList.replace('en-on', 'en-gym')
    await train(id)
    // Whoever only had a look comes back to the poster.
    document.body.classList.replace('en-gym', 'en-on')
    next.disabled = false
  }
  // How many others ended up here, if enough people have been counted.
  void rate('ende', id).then((n) => {
    const line = $('.ec-rate', e)
    line.textContent = tr(`${fmt(n ?? 0, true)} % sind auch hier gelandet.`, `${fmt(n ?? 0, true)}% ended up here, too.`)
    line.hidden = !n
  })
}
