// Nobody needs you.
import { done, heart, nope, pop, press, speak, thud, toss } from '../audio'
import { creature } from '../creature'
import { $, any, bump, fmt, html, icon, phone, rnd, run as now, speed, wait } from '../kit'
import { tr } from '../lang'
import { me, numbers, waver } from '../poster'
import { anim as run, click, set, title } from '../stage'

let root: HTMLElement
export async function play(stage: HTMLElement) {
  root = stage
  const stock = numbers(9, (i) => `/web/s${i}.webp`)
  const e = set('en-void', `<div class="en-game"><header><i></i><i></i><i></i><span>onemoreslop.com</span></header><div class="en-host"></div><div class="en-sites"></div><p class="en-got">${icon.heart}<b></b></p><button class="en-red">${tr('Ja, immer', 'Yes, always')}</button><img class="en-arrow" alt="" src="${phone() ? '/cut/finger-a.webp' : arrow}"></div><p class="en-note"></p>`)
  const win = $('.en-game', e)
  const sites = $('.en-sites', e)
  const got = $('.en-got b', e)
  const button = $<HTMLButtonElement>('.en-red', e)
  const mouse = $('.en-arrow', e)
  const note = $('.en-note', e)
  const kai = creature($('.en-host', e))
  kai.mood('work')
  let likes = Math.max(859e6, now.likes)
  let on = true
  const build = () => {
    likes *= 1 + (3 + rnd(40)) / 1e4
    got.textContent = fmt(likes)
    sites.prepend(html(`<i style="--c:${any(['#5b3df5', '#8b5cf6', '#c9b79c', '#0f172a', '#d8573a'])}"><img alt="" src="${any(stock)}"></i>`))
    while (sites.children.length > 40) sites.lastElementChild!.remove()
  }
  numbers(40, () => '').forEach(build)
  // The button no longer waits for anybody.
  const self = async () => {
    while (on) {
      bump(button, 'en-auto')
      if (scale > 0.5) press(0.3)
      build()
      await wait(620)
    }
  }
  let scale = 1
  void self()
  await wait(2600)

  // ---- it steps aside, politely
  const polite = tr(['Schon erledigt.', 'Danke, passt.', 'Lass ruhig.', 'Wir melden uns.'], ['Already done.', 'All good, thanks.', 'No need.', 'We will be in touch.'])
  const spots = phone() ? [[0, -170], [-44, 50], [44, -90], [0, 0]] : [[-300, -40], [330, -150], [-120, -260], [0, 0]]
  let tries = 0
  await new Promise<void>((ok) => {
    let resting = false
    const away = () => {
      if (resting || tries >= 4) return
      resting = true
      button.style.translate = `${spots[tries][0]}px ${spots[tries][1]}px`
      button.textContent = polite[tries++]
      toss()
      void wait(900).then(() => ((resting = false), tries === 4 && ok()))
    }
    e.onpointermove = (ev) => {
      const r = button.getBoundingClientRect()
      if (Math.abs(ev.clientX - r.left - r.width / 2) < r.width / 2 + 34 && Math.abs(ev.clientY - r.top - r.height / 2) < r.height / 2 + 30) away()
      mouse.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`
    }
    e.onpointerdown = (ev) => (e.onpointermove!(ev), nope())
    // Whoever does not even try is not needed either.
    void (async () => {
      while (tries < 4) (await wait(8000), away())
    })()
  })
  e.onpointermove = e.onpointerdown = null
  await wait(500)

  // ---- your hand has a new job
  button.textContent = tr('Ja, immer', 'Yes, always')
  win.classList.add('en-hired')
  const r = button.getBoundingClientRect()
  mouse.style.transition = `transform ${900 / speed}ms cubic-bezier(.5, 0, .2, 1)`
  mouse.style.transform = `translate(${r.left + r.width * 0.62}px, ${r.top + r.height * 0.6}px)${phone() ? ' rotate(-16deg)' : ''}`
  await wait(1000)
  await kai.say(phone() ? tr('Dein Finger arbeitet jetzt hier.', 'Your finger works here now.') : tr('Dein Mauszeiger arbeitet jetzt hier.', 'Your cursor works here now.'), 1300, 'e-weg-1')

  // ---- and it gets smaller
  e.append(html(`<p class="en-one"><b>1</b> ${tr('echter Mensch online', 'real person online')}</p>`))
  const lines = tr(['Es geht auch ohne dich.', 'Es geht sogar schneller.', 'Bitte nicht warten.'], ['It works without you.', 'It is even faster.', 'Please do not wait.'])
  for (const [i, s] of [0.62, 0.36, 0.15].entries()) {
    scale = s
    win.style.setProperty('--s', String(s))
    win.classList.add('en-window')
    thud()
    await wait(1100)
    note.textContent = lines[i]
    await wait(2200)
    note.textContent = ''
  }
  const you = html(`<div class="en-you en-me en-shade">${me}</div>`)
  e.append(html('<i class="en-glow"></i>'), you)
  await wait(1600)
  void speak('e-weg-2', false, true)
  const go = html(`<p class="en-title en-go">${tr('Du kannst jetzt gehen.', 'You can go now.')}</p>`)
  e.append(go)
  await wait(5200)
  go.classList.add('off')
  await wait(1500)

  // ---- the last thing you do here
  you.classList.remove('en-shade')
  const last = html(`<div class="en-answer en-last"><button>${tr('Gehen', 'Leave')}</button><button>${tr('Winken', 'Wave')}</button></div>`)
  e.append(last)
  const [leave, wave] = last.querySelectorAll('button')
  const stays = await Promise.race([click(leave).then(() => false), click(wave).then(() => true), click(you).then(() => true)])
  last.remove()
  if (stays) you.classList.add('en-waves')
  else {
    you.classList.add('en-going')
    await run(you, [{ translate: '0' }, { translate: `${-innerWidth * 0.3}px` }], 4200, 'linear')
    you.classList.remove('en-going')
    await wait(1400)
    you.classList.add('en-waves')
  }
  await wait(3200)
  // Far away somebody has a light, too.
  const other = html(`<div class="en-you en-other en-shade">${waver}</div>`)
  e.append(other)
  await wait(700)
  other.classList.remove('en-shade')
  pop()
  await wait(1700)
  other.classList.add('en-waves')
  await wait(1600)
  $('.en-one', e).innerHTML = `<b>2</b> ${tr('echte Menschen online', 'real people online')}`
  bump($('.en-one', e), 'en-hit')
  heart()
  await wait(4200)
  on = false
}
const arrow = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 36'%3E%3Cpath d='M2 2v27l7-6 5 11 5-2-5-11h9z' fill='%23fff' stroke='%23000' stroke-width='2'/%3E%3C/svg%3E"
