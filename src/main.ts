import {
  buy,
  createGame,
  dismiss,
  finished,
  generate,
  perClick,
  perSecond,
  phase,
  progress,
  restart,
  restore,
  serialize,
  tick,
  upgrades,
} from './engine'
import { detectLanguage, languages, locales } from './i18n'
import { icon } from './icons'
import { blip, speak, stopVoice } from './sound'
import { takeover } from './takeover'
import './eras.css'

const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
const input = $<HTMLTextAreaElement>('#prompt')
const dialog = $<HTMLDialogElement>('dialog')
const storeKey = 'onemoreslop:v1'
let game = createGame()
let lang = detectLanguage(location.pathname, navigator.languages)
let t = locales[lang]
const options = {
  sound: true,
  voice: true,
  motion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  save: false,
}
type Option = keyof typeof options
try {
  const saved = JSON.parse(localStorage.getItem(storeKey) ?? 'null')
  if (saved?.options?.save === true) {
    game = restore(saved.state)
    for (const key of Object.keys(options) as Option[]) {
      if (typeof saved.options[key] === 'boolean') options[key] = saved.options[key]
    }
  }
} catch {
  /* Memory-only play works even if the embedded browser blocks storage. */
}

function save(remove = false) {
  try {
    if (remove) localStorage.removeItem(storeKey)
    else if (options.save) localStorage.setItem(storeKey, JSON.stringify({ state: serialize(game), options }))
  } catch {
    options.save = remove
    const box = $<HTMLInputElement>('#opt-save')
    if (box) box.checked = options.save
    if (dialog.open && $('#error')) $('#error').textContent = t.failed
    else notify(t.failed)
  }
}
window.addEventListener('pagehide', () => save())
window.addEventListener('storage', (e) => {
  if (e.key === null || (e.key === storeKey && !e.newValue)) {
    options.save = false
    const box = $<HTMLInputElement>('#opt-save')
    if (box) box.checked = false
  }
})
let number = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 })
const fmt = (n: number) => (n < 10000 ? n.toLocaleString(lang) : number.format(n))
const label = (q: string, s: string) => {
  $(q).title = s
  $(q).setAttribute('aria-label', s)
}
for (const el of document.querySelectorAll<HTMLElement>('[data-icon]')) el.innerHTML = icon(el.dataset.icon!)
let timer = 0
function notify(text: string) {
  clearTimeout(timer)
  $('#toast').textContent = text
  timer = window.setTimeout(() => ($('#toast').textContent = ''), 2900)
}
function voice(index: number) {
  notify(t.voiceLines[index])
  if (options.voice && options.sound) speak(lang, index)
}
function preferences() {
  document.body.classList.toggle('still', options.motion)
  $('#sound').innerHTML = icon(options.sound ? 'sound' : 'muted')
  label('#sound', t.sound + ' ' + (options.sound ? t.on : t.off))
  $('#sound').setAttribute('aria-pressed', String(options.sound))
  if (!options.sound || !options.voice) stopVoice()
  const video = $<HTMLVideoElement>('video')
  if (video) {
    video.controls = options.motion
    if (options.motion) video.pause()
    else void video.play().catch(() => (video.controls = true))
  }
}
$('#sound').onclick = () => {
  options.sound = !options.sound
  preferences()
  if (options.sound) blip()
  save()
}
function closeShop() {
  document.body.classList.remove('shopping')
  $('#shop-toggle').setAttribute('aria-expanded', 'false')
  $('#generator').inert = false
}
$('#shop-toggle').onclick = () => {
  document.body.classList.add('shopping')
  $('#shop-toggle').setAttribute('aria-expanded', 'true')
  $('#generator').inert = true
  $('#close-shop').focus({ preventScroll: true })
}
$('#close-shop').onclick = () => {
  closeShop()
  $('#shop-toggle').focus({ preventScroll: true })
}
window.addEventListener('resize', () => {
  if (!$('#close-shop').getClientRects().length) closeShop()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeShop()
})
document.addEventListener('pointerdown', (e) => {
  if (!(e.target as HTMLElement).closest('#shop,#shop-toggle')) closeShop()
})

function modal(heading: string, body: string) {
  dialog.innerHTML =
    '<div class="bar"><span id="modal-heading">' +
    heading +
    '</span><button aria-label="' +
    t.close +
    '">' +
    icon('close') +
    '</button></div><div class="inside">' +
    body +
    '<p id="error" role="alert"></p></div>'
  $('dialog .bar button').onclick = () => dialog.close()
  if (!dialog.open) dialog.showModal()
}
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
})
$('#settings').onclick = () => {
  closeShop()
  const toggles = (Object.keys(options) as Option[])
    .map(
      (k) =>
        '<label>' +
        t[k] +
        '<input type="checkbox" id="opt-' +
        k +
        '" ' +
        (options[k] ? 'checked' : '') +
        '></label>',
    )
    .join('')
  modal(
    t.settings,
    '<p>' +
      t.instructions +
      '</p>' +
      toggles +
      '<p class="fine">' +
      t.consent +
      ' <a target="_blank" rel="noopener" href="' +
      t.prefix +
      '/datenschutz/' +
      t.anchor +
      '">' +
      t.privacy +
      '</a></p><button class="minor" id="reset">' +
      t.reset +
      '</button>',
  )
  for (const key of Object.keys(options) as Option[]) {
    const box = $<HTMLInputElement>('#opt-' + key)
    box.onchange = () => {
      options[key] = box.checked
      preferences()
      save(key === 'save' && !box.checked)
    }
  }
  $('#reset').onclick = () => {
    modal(
      t.reset,
      '<p>' +
        t.confirm +
        '</p><div class="actions"><button class="minor" id="cancel">' +
        t.cancel +
        '</button><button class="minor" id="confirm">' +
        t.reset +
        '</button></div>',
    )
    $('#cancel').onclick = () => dialog.close()
    $('#confirm').onclick = () => newRound(false)
  }
}

let selected = game.clicks % 6
let custom = false
let busy = false
let generationTimer = 0
let era = phase(game)
let lastFeed = game.seconds
let lastPop = game.seconds
let lastHint = game.seconds
let lastShop = ''
let lastAuto = game.posts
let ending = false
function layers() {
  takeover($('#takeover'), finished(game) ? 0 : era, lang, () => dismiss(game))
}
type Post = { era: number; index: number; custom?: string }
let posts: Post[] = game.total ? [{ era, index: (game.clicks + 5) % 6 }] : []
if (era >= 3) posts.push({ era, index: (game.clicks + 4) % 6 })
const source = (p: Post) => '/feed/' + p.era + '-' + p.index + '.webp'
const title = (p: Post) => p.custom || t.captions[p.era - 1][p.index]
function prompt() {
  input.value = t.captions[era - 1][selected]
  input.scrollTop = 0
  custom = false
}
input.oninput = () => (custom = true)
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault()
    input.form?.requestSubmit()
  }
}
$('#dice').onclick = () => {
  if (busy) return
  selected = (selected + 1 + Math.floor(Math.random() * 5)) % 6
  prompt()
  if (options.sound) blip()
}
function showPost(post: Post) {
  const img = new Image()
  img.src = source(post)
  img.alt = t.captions[post.era - 1][post.index]
  const frame = $('#frame')
  frame.style.setProperty('--backdrop', 'url("' + img.src + '")')
  frame.replaceChildren(img)
  if (post.era === 3 && post.index === 0) {
    const movie = document.createElement('video')
    movie.muted = true
    movie.loop = true
    movie.playsInline = true
    movie.poster = img.src
    movie.setAttribute('aria-label', t.pasta)
    movie.src = '/pasta.mp4'
    movie.onerror = () => movie.remove()
    frame.append(movie)
    preferences()
  }
  $('#caption').textContent = (game.levels.story ? t.noises[0] + ' ' : '') + title(post)
}
function feed() {
  $('#feed').hidden = era < 3 || posts.length < 2
  if (era < 3) return
  const entries = posts.slice(1, 5).map((post) => {
    const item = document.createElement('div')
    const img = new Image()
    img.src = source(post)
    img.loading = 'lazy'
    img.alt = t.captions[post.era - 1][post.index]
    const line = document.createElement('p')
    line.textContent = (game.levels.story ? t.noises[0] + ' ' : '') + title(post)
    item.append(img, line)
    return item
  })
  $('#posts').replaceChildren(...entries)
}
function post(p: Post, auto = false) {
  if (auto) posts.splice(1, 0, p)
  else {
    posts.unshift(p)
    showPost(p)
  }
  posts.length = Math.min(6, posts.length)
  feed()
}
function shop() {
  const list = upgrades(game, lang)
  $('#shop').hidden = $('#shop-toggle').hidden = !list.length
  const hash = lang + list.map((item) => item.id + item.level + item.affordable).join()
  if (lastShop === hash) return
  lastShop = hash
  const count = list.filter((item) => item.affordable).length
  $('#digits').innerHTML = '<i></i>'.repeat(game.levels.fingers)
  $('#shop-toggle').textContent = '↑ Upgrades' + (count ? ' (' + count + ')' : '')
  $('#shop-toggle').classList.toggle('ready', count > 0)
  const items = $('#items')
  for (const item of list) {
    let el = $<HTMLButtonElement>('#buy-' + item.id)
    if (!el) {
      el = document.createElement('button')
      el.id = 'buy-' + item.id
      el.onclick = () => {
        if (!buy(game, item.id)) return
        if (options.sound) blip(true)
        if (item.id === 'fingers' && game.levels.fingers === 1) voice(1)
        else notify(item.name + ' · ' + item.effect)
        render()
        save()
      }
      items.append(el)
    }
    el.disabled = !item.affordable
    el.innerHTML =
      '<span class="item-head"><strong>' +
      item.name +
      '</strong><small>' +
      item.level +
      '/' +
      item.max +
      '</small></span><small>' +
      item.description +
      '</small><span class="cost">' +
      item.effect +
      '<b>' +
      (item.cost ? icon('heart') + fmt(item.cost) : '✓') +
      '</b></span>'
    el.classList.toggle('maxed', item.level === item.max)
  }
  list.forEach(({ id }, index) => {
    const el = $('#buy-' + id)
    if (items.children[index] !== el) items.insertBefore(el, items.children[index] ?? null)
  })
}
function render() {
  if (finished(game)) {
    finish()
    return
  }
  document.body.classList.toggle('playing', !!game.total)
  document.body.classList.toggle('upgraded', !!(game.levels.fingers || game.levels.bots))
  document.body.dataset.era = String(era)
  $('#output').hidden = !game.total
  $('#likes').textContent = fmt(game.likes) + (game.likes === 1 ? ' Like' : ' Likes')
  $('#rate').textContent = perSecond(game) ? '+' + fmt(perSecond(game)) + '/s' : ''
  $('#phase').textContent = t.phase + ' ' + era + ' · ' + t.phases[era - 1]
  $('#count').textContent = '#' + fmt(game.posts)
  $('#yield').textContent = game.total ? '+' + fmt(perClick(game)) : ''
  const value = Math.min(99.9, Math.floor(progress(game) * 1000) / 10)
  $('#percent').textContent = value.toLocaleString(lang) + '%'
  $('.track').setAttribute('aria-valuenow', String(value))
  $('.track div').style.width = value + '%'
  shop()
}
function updatePhase() {
  if (finished(game)) {
    finish()
    return
  }
  if (era === phase(game)) return
  era = phase(game)
  voice(era)
  post({ era, index: 0 })
  selected = 1
  prompt()
  $('#items').scrollTop = 0
  lastPop = game.seconds
  lastHint = game.seconds
  $('#clutter').replaceChildren()
  layers()
  render()
}

function explain() {
  if (dialog.open || document.body.classList.contains('shopping')) return
  lastPop = game.seconds
  const paragraphs = t.explanations[era - 2].map((s) => '<p>' + s + '</p>').join('')
  modal(
    t.explain,
    paragraphs +
      '<strong>' +
      t.more +
      '</strong><div class="actions"><button class="minor">' +
      t.yes +
      '</button><button class="minor">' +
      t.yes +
      '</button></div>',
  )
  const yes = () => {
    $('#modal-heading').textContent = t.summary
    $('.inside').innerHTML =
      paragraphs + paragraphs + '<button id="real" class="minor">' + t.actual + '</button>'
    $('#real').onclick = () => dialog.close()
    dialog.scrollTop = 0
  }
  for (const b of dialog.querySelectorAll<HTMLButtonElement>('.minor')) b.onclick = yes
  dialog.addEventListener('close', () => dismiss(game), { once: true })
}

function clutter() {
  const el = document.createElement('button')
  el.className = 'junk'
  const n = Math.floor(Math.random() * t.noises.length)
  const fake = era >= 4 && Math.random() < 0.25
  const text = fake ? t.skip : t.noises[n]
  el.innerHTML = icon('stars') + '<span>' + text + '</span>' + icon('close')
  const container = $('#clutter')
  const position = () => {
    const x = Math.random() * (innerWidth - el.offsetWidth - 18)
    el.style.left = Math.max(0, x) + 8 + 'px'
    el.style.top = 80 + Math.random() * Math.max(0, innerHeight * 0.61 - 85) + 'px'
    el.style.rotate = Math.random() * 12 - 6 + 'deg'
  }
  container.append(el)
  position()
  if (fake && !options.motion)
    el.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType === 'mouse') {
          position()
          el.querySelector('span')!.textContent = t.actual
        }
      },
      { once: true },
    )
  el.onclick = () => {
    dismiss(game)
    el.remove()
  }
  const max = [0, 0, 1, 3, 7, 16][era]
  while (container.children.length > max) container.firstElementChild?.remove()
  lastHint = game.seconds
}

function completeClick() {
  busy = false
  $('#action').textContent = t.action
  const gain = generate(game)
  if (!gain) return
  post({ era, index: selected, custom: custom ? input.value.trim() : undefined })
  selected = (selected + 1) % 6
  prompt()
  if (game.clicks === 1) voice(0)
  updatePhase()
  render()
  if (!options.motion && !ending) {
    const bubble = document.createElement('span')
    bubble.className = 'gain'
    bubble.innerHTML = '+' + fmt(gain) + icon('heart')
    $('#generate').append(bubble)
    setTimeout(() => bubble.remove(), 780)
  }
  if (era > 1 && game.seconds - lastPop > 105 - era * 14 && !ending) explain()
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  if (busy || finished(game)) return
  input.blur()
  if (options.sound) blip()
  // Match free-form prompts locally to a prepared image from this era.
  if (custom) {
    const words = input.value.toLocaleLowerCase(lang).match(/\p{L}{4,}/gu) ?? []
    const scores = t.captions[era - 1].map(
      (s) => words.filter((w) => s.toLocaleLowerCase(lang).includes(w)).length,
    )
    if (Math.max(...scores)) selected = scores.indexOf(Math.max(...scores))
  }
  if (!game.total) {
    busy = true
    $('#action').textContent = t.working
    generationTimer = window.setTimeout(completeClick, 360)
  } else completeClick()
}

function localize() {
  t = locales[lang]
  number = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 })
  document.documentElement.lang = lang
  document.title = 'One More Slop – ' + (lang === 'de' ? 'Das KI-Slop-Klickspiel' : 'AI Slop Clicker Game')
  $('#lang-code').textContent = lang.toUpperCase()
  label('#language', t.language)
  label('#settings', t.settings)
  label('#dice', t.shuffle)
  label('#close-shop', t.close)
  $('#subtitle').textContent = t.tagline
  $('#action').textContent = t.action
  $('#meter-title').textContent = t.meter
  $('#legal').textContent = t.legal
  $('#privacy').textContent = t.privacy
  $<HTMLAnchorElement>('#legal').href = t.prefix + '/impressum/'
  $<HTMLAnchorElement>('#privacy').href = t.prefix + '/datenschutz/'
  if (!custom) prompt()
  if (posts.length && !finished(game)) showPost(posts[0])
  feed()
  preferences()
  $('#clutter').replaceChildren()
  layers()
  $('#toast').textContent = ''
  if (ending) results()
  else render()
}
$('#language').onclick = () => {
  if (busy) return
  lang = languages[(languages.indexOf(lang) + 1) % languages.length]
  history.replaceState(null, '', '/' + lang + '/')
  localize()
}

function results() {
  const mins = Math.floor(game.seconds / 60)
  const stats = [
    [t.time, mins + ':' + String(Math.floor(game.seconds % 60)).padStart(2, '0')],
    [t.posts, fmt(game.posts)],
    [t.fingers, fmt(game.fingers)],
    [t.shrimp, fmt(game.shrimp)],
    [t.dismissed, fmt(game.dismissed)],
  ]
  const target = $('#results')
  target.hidden = false
  target.innerHTML =
    '<img src="/logo.png" width="160" alt="One More Slop"><h2>' +
    t.over +
    '</h2><p>' +
    t.nobody +
    '</p><dl>' +
    stats.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('') +
    '</dl><div class="actions"><button class="minor" id="download">' +
    t.download +
    '</button><button class="minor" id="share">' +
    t.share +
    '</button></div><button class="primary" id="again">' +
    t.again +
    ' ×' +
    2 ** Math.min(game.round, 3) +
    '</button>'
  $('#again').onclick = () => newRound(true)
  const card = import('./share').then((m) => m.card(t.over, t.nobody, stats))
  $('#download').onclick = async () => {
    ;(await import('./share')).download(await card)
  }
  $('#share').onclick = async () => {
    ;(await import('./share')).share(await card, lang)
  }
}
function finish() {
  if (ending) return
  ending = true
  save()
  dialog.close()
  closeShop()
  const flood = $('#clutter')
  $('#takeover').replaceChildren()
  flood.replaceChildren()
  document.body.classList.add('ended')
  const live = document.body.classList.contains('playing')
  document.body.classList.add('playing')
  if (live) voice(6)
  if (!options.motion && live) {
    flood.className = 'flood'
    for (let i = 0; i < 60; i++) {
      const img = new Image()
      img.src = '/feed/5-' + (i % 6) + '.webp'
      img.style.animationDelay = i * 20 + 'ms'
      flood.append(img)
    }
  }
  $('#workspace').hidden = true
  $('#frame').replaceChildren()
  results()
  if (live)
    setTimeout(() => {
      flood.replaceChildren()
      flood.className = ''
    }, 1650)
}
function newRound(win: boolean) {
  dialog.close()
  clearTimeout(generationTimer)
  game = win ? restart(game) : createGame()
  save()
  stopVoice()
  posts = []
  selected = 0
  busy = ending = custom = false
  era = 1
  lastAuto = lastFeed = lastPop = lastHint = 0
  lastShop = ''
  document.body.classList.remove('ended', 'playing')
  $('#clutter').replaceChildren()
  $('#items').replaceChildren()
  $('#frame').replaceChildren()
  $('#results').hidden = true
  $('#workspace').hidden = false
  localize()
}
localize()
let before = performance.now()
let savedAt = before
document.addEventListener('visibilitychange', () => {
  before = performance.now()
  if (document.hidden) {
    save()
    stopVoice()
  }
})
setInterval(() => {
  const now = performance.now()
  const elapsed = Math.min(2, (now - before) / 1000)
  before = now
  if (document.hidden || !game.total || finished(game) || dialog.open) return
  const gain = tick(game, elapsed)
  if (gain) {
    updatePhase()
    if (ending) return
    render()
  }
  if (era >= 3 && game.posts !== lastAuto && game.seconds - lastFeed > 7 - era) {
    lastFeed = game.seconds
    lastAuto = game.posts
    post({ era, index: Math.floor(Math.random() * 6) }, true)
  }
  if (era >= 2 && game.seconds - lastHint > [0, 0, 38, 19, 10, 3][era]) clutter()
  if (now - savedAt > 5000) {
    save()
    savedAt = now
  }
}, 200)
