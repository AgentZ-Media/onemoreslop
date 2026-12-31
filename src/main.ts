import {
  buy,
  createGame,
  dismiss,
  finished,
  generate,
  perClick,
  perSecond,
  phase,
  phaseProgress,
  progress,
  restart,
  restore,
  serialize,
  tick,
  upgrades,
  humans,
  bonus,
  readyForFinal,
  nextUnlock,
} from './engine'
import { detectLanguage, languages, locales } from './i18n'
import { copy } from './extra'
import { icon } from './icons'
import { blip, speak, stopVoice, unlock } from './sound'
import { takeover } from './takeover'
import { agenda, deals, type Beat } from './agenda'
import { scenes } from './stories'
import {
  pic,
  movie,
  question,
  alt,
  promptFor,
  sample,
  match,
  comment,
  avatar,
  card,
  type Post,
} from './content'
import './eras.css'

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const input = $<HTMLTextAreaElement>('#prompt'),
  dialog = $<HTMLDialogElement>('dialog')
const body = document.body,
  storeKey = 'onemoreslop:v1'
let game = createGame(),
  lang = detectLanguage(location.pathname, navigator.languages),
  t = locales[lang],
  c = copy[lang]
const options = {
  sound: true,
  voice: true,
  motion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  save: true,
}
type Option = keyof typeof options
let choices: Record<string, number> = {},
  offers: string[] = [],
  cursor = 0,
  matches = 0,
  remainingBoost = 0

// Developer shortcuts are excluded from production. They never read or write a real run.
const demo = import.meta.env.DEV ? new URLSearchParams(location.search).get('demo') : null
let demoEvent: Beat | undefined
if (import.meta.env.DEV && demo) {
  const keys: Record<string, string> = {
    musik: '3-release-0',
    gesichtsbuch: '4-viral-0',
    shrimp: '4-viral-5',
    business: '4-network-0',
    video: '3-short-0',
    bot: '5-proof-0',
  }
  demoEvent = agenda.find((b) => b.key === keys[demo])
  const stage = demoEvent?.era ?? Number(demo)
  const target =
    demo === 'finale' ? 1 : stage >= 1 && stage <= 5 ? (stage - 1 + (demoEvent?.at ?? 0.12)) / 5 : 0
  for (let second = 0; second < 5000 && progress(game) < target; second++) {
    generate(game)
    tick(game, 1)
    if (second % 6 === 0) {
      const item = upgrades(game)
        .filter((u) => u.affordable)
        .sort((a, b) => a.cost - b.cost)[0]
      if (item) buy(game, item.id)
    }
  }
  options.save = false
  cursor = phase(game) === 3 ? 1 : 10
  offers = agenda.filter((b) => (b.era - 1 + b.at) / 5 <= progress(game)).map((b) => b.key)
} else
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) ?? 'null')
    if (saved?.options?.save === true) {
      game = restore(saved.state)
      for (const key of Object.keys(options) as Option[])
        if (typeof saved.options[key] === 'boolean') options[key] = saved.options[key]
      for (const b of agenda) {
        if (Number.isSafeInteger(saved.choices?.[b.key])) choices[b.key] = saved.choices[b.key]
        if (Array.isArray(saved.offers) && saved.offers.includes(b.key)) offers.push(b.key)
      }
      if (Number.isSafeInteger(saved.cursor) && saved.cursor >= 0 && saved.cursor < 1e8) cursor = saved.cursor
      if (Number.isSafeInteger(saved.matches)) matches = saved.matches
      if (Number.isSafeInteger(saved.boost)) remainingBoost = Math.min(8, Math.max(0, saved.boost))
    }
  } catch {}
let era = phase(game),
  ended = finished(game),
  changing = false,
  loading = false,
  custom = false
let front: Post | undefined =
  game.total && !ended ? sample(era, Math.max(0, cursor - 1), game.clicks) : undefined
let historyPosts: Post[] = [],
  socialPosts: Post[] = []
let reactionIndex = 0,
  lastReaction = 0
let lastWall = game.seconds,
  lastBatch = 0,
  lastNotice = game.seconds,
  lastBooth = game.seconds
let lastClutter = game.seconds,
  lastHelp = game.seconds,
  lastInput = game.seconds,
  lockUntil = 0
let finalAt = -1,
  burst = 0,
  toastTimer = 0,
  burstTimer = 0,
  frameTimer = 0,
  phaseTimer = 0
let shopKey = '',
  lastCount = 0,
  layer = -1,
  opened = '',
  autoSeq = 0
let number = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 })
const fmt = (n: number) => (n < 10000 ? n.toLocaleString(lang) : number.format(n))
const pair = (de: string, en: string) => (lang === 'de' ? de : en)
const label = (s: string, text: string) => {
  $(s).title = text
  $(s).setAttribute('aria-label', text)
}
const hide = (s: string, value: boolean) => {
  $(s).hidden = value
}
const write = (s: string, text: string) => {
  const el = $(s)
  if (el.textContent !== text) el.textContent = text
}
for (const el of document.querySelectorAll<HTMLElement>('[data-icon]')) el.innerHTML = icon(el.dataset.icon!)
function save(remove = false) {
  if (demo) return
  try {
    if (remove) localStorage.removeItem(storeKey)
    else if (options.save && game.total)
      localStorage.setItem(
        storeKey,
        JSON.stringify({
          state: serialize(game),
          options,
          choices,
          offers,
          cursor,
          matches,
          boost: remainingBoost,
        }),
      )
  } catch {
    options.save = remove
    const box = $<HTMLInputElement>('#opt-save')
    if (box) box.checked = remove
    if (dialog.open && $('#error')) write('#error', t.failed)
    else notify(t.failed)
  }
}
window.addEventListener(
  'pointerdown',
  () => {
    if (options.sound) unlock()
  },
  { passive: true },
)
window.addEventListener('pagehide', () => save())
window.addEventListener('storage', (e) => {
  if (!e.key || (e.key === storeKey && !e.newValue)) {
    options.save = false
    preferences()
  }
})
function notify(text: string, ms = 3300) {
  clearTimeout(toastTimer)
  write('#toast', text)
  toastTimer = window.setTimeout(() => write('#toast', ''), ms)
}
function voice(index: number) {
  notify(c.boot[index], index === 6 ? 4900 : 3600)
  if (options.voice && options.sound) void speak(lang, index)
}
function preferences() {
  body.classList.toggle('still', options.motion)
  $('#sound').innerHTML = icon(options.sound ? 'sound' : 'muted')
  label('#sound', t.sound + ' ' + (options.sound ? t.on : t.off))
  $('#sound').setAttribute('aria-pressed', String(options.sound))
  if (!options.sound || !options.voice) stopVoice()
  $('#mode').innerHTML =
    icon(options.save ? 'save' : 'private') + '<span>' + (options.save ? c.saveOn : c.saveOff) + '</span>'
  $('#mode').setAttribute('aria-pressed', String(options.save))
  label('#mode', c.saveHint + ' · ' + (options.save ? c.saveOn : c.saveOff))
  const video = $<HTMLVideoElement>('#media video')
  if (video) {
    video.controls = options.motion
    if (options.motion || document.hidden || dialog.open) video.pause()
    else void video.play().catch(() => (video.controls = true))
  }
}
$('#sound').onclick = () => {
  options.sound = !options.sound
  preferences()
  if (options.sound) blip()
  save()
}
$('#mode').onclick = () => {
  options.save = !options.save
  save(!options.save)
  preferences()
}
function panels(which = '') {
  body.dataset.panel = which
  hide('#scrim', !which)
  $('#generator').inert = !!which
  for (const name of ['shop', 'wall'])
    $('#' + name + '-toggle').setAttribute('aria-expanded', String(which === name))
  if (which) $('#' + which + ' .close-panel').focus({ preventScroll: true })
}
for (const name of ['shop', 'wall']) $('#' + name + '-toggle').onclick = () => panels(name)
for (const el of document.querySelectorAll<HTMLElement>('.close-panel,#scrim')) el.onclick = () => panels()
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') panels()
  if (e.repeat && ['Enter', ' '].includes(e.key) && document.activeElement !== input) e.preventDefault()
})
window.addEventListener('resize', () => {
  if (innerWidth >= 1120 && innerHeight > 640) panels()
})
function modal(title: string, html: string, protect = false) {
  stopHold()
  panels()
  dialog.innerHTML =
    '<div class="bar"><strong id="modal-heading">' +
    title +
    '</strong><button aria-label="' +
    t.close +
    '">' +
    icon('close') +
    '</button></div><div class="inside">' +
    html +
    '<p id="error" role="alert"></p></div>'
  $('dialog .bar button').onclick = () => dialog.close()
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  const v = $<HTMLVideoElement>('#media video')
  if (v) v.pause()
  if (protect) {
    const area = $('.inside')
    area.inert = true
    setTimeout(() => (area.inert = false), 600)
  }
}
dialog.onclose = () => {
  dialog.replaceChildren()
  lastNotice = game.seconds
  opened = ''
  preferences()
}
$('#settings').onclick = () => {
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
      c.settingsHelp +
      '</p>' +
      toggles +
      '<p class="fine">' +
      c.note +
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
    if (key === 'save' && demo) box.disabled = true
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
    $('#confirm').onclick = () => fresh(false)
  }
}

function suggested() {
  return sample(ended ? 1 : era, ended ? 0 : cursor, game.clicks + 1)
}
function prompt() {
  input.value = promptFor(suggested(), lang)
  input.scrollTop = 0
  custom = false
}
input.oninput = () => (custom = true)
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing && !e.shiftKey) {
    e.preventDefault()
    if (e.repeat) return
    input.form?.requestSubmit()
  }
}
$('#dice').onclick = () => {
  if (loading || changing) return
  if (ended) {
    input.value = promptFor(sample(1, 1 + Math.floor(Math.random() * 11), 0), lang)
    custom = true
    return
  }
  cursor++
  prompt()
  if (options.sound) blip()
}
function gain(amount: number) {
  if (!amount) return
  burst += amount
  clearTimeout(burstTimer)
  write('#gain', '+' + fmt(burst))
  const el = $('#gain')
  el.classList.add('bright')
  if (!options.motion)
    $('.balance>span').animate([{ scale: '1' }, { scale: '1.4' }, { scale: '1' }], { duration: 280 })
  burstTimer = window.setTimeout(() => {
    el.classList.remove('bright')
    burst = 0
  }, 1900)
}
function imageFor(p: Post) {
  const img = new Image()
  img.alt = alt(p, lang)
  img.src = pic(p)
  return img
}
function media(p: Post, detail = false) {
  const q = question(p, lang)
  if (q) {
    const a = document.createElement('article')
    a.className = 'answer'
    const title = document.createElement('strong')
    title.textContent = promptFor(p, lang)
    a.append(title)
    for (const s of q.answer) {
      const line = document.createElement('p')
      line.textContent = s
      a.append(line)
    }
    return a
  }
  const img = imageFor(p)
  if (!movie(p)) return img
  const v = document.createElement('video')
  v.src = movie(p)
  v.loop = v.muted = v.playsInline = true
  v.poster = img.src
  v.setAttribute('aria-label', promptFor(p, lang))
  v.controls = detail || options.motion
  v.autoplay = !options.motion
  v.onerror = () => v.replaceWith(img)
  return v
}
function detail(p: Post) {
  modal(c.post, '<div class="detail"></div><div id="thread"></div>')
  const el = $('.detail')
  el.append(media(p, true))
  const title = document.createElement('h3')
  title.textContent = promptFor(p, lang)
  if (!question(p, lang)) el.prepend(title)
  let count = 0
  function replies() {
    const n = p.era === 5 ? 16 : p.era * 2
    for (let i = 0; i < n; i++)
      $('#thread').insertAdjacentHTML('beforeend', comment(p, lang, game.levels.bots, count++))
  }
  replies()
  if (p.era >= 3) {
    const more = document.createElement('button')
    more.className = 'minor'
    more.textContent = c.comments + ' +' + fmt(game.posts)
    more.onclick = replies
    $('.inside').append(more)
  }
}
$('#reaction').onclick = () => {
  if (front) detail(front)
}
function wall() {
  const present = historyPosts.length > 0 || socialPosts.length > 0
  hide('#wall', !present)
  hide('#wall-toggle', !present)
  write('#wall-title', era < 3 ? c.wall : c.feed)
  $('#wall-toggle').innerHTML = icon('grid') + ' ' + (era < 3 ? c.wall : c.feed)
  const entries = historyPosts.slice(0, era < 3 ? 9 : 3).map((p, i) => {
    const b = document.createElement('button')
    b.title = promptFor(p, lang)
    b.setAttribute('aria-label', b.title)
    if (question(p, lang)) {
      b.textContent = promptFor(p, lang)
      b.className = 'paper'
    } else b.append(imageFor(p))
    if (i === 0) b.classList.add('arrive')
    b.onclick = () => detail(p)
    return b
  })
  $('#history').replaceChildren(...entries)
  const feed = $('#feed')
  feed.replaceChildren()
  if (era < 3) return
  for (const p of socialPosts) {
    const el = document.createElement('button')
    el.innerHTML = card(p, lang, game.levels.bots, !!game.levels.story, !!game.levels.network)
    el.onclick = () => detail(p)
    feed.append(el)
  }
}
function addFeed(p: Post) {
  socialPosts.unshift(p)
  socialPosts.length = Math.min(5, socialPosts.length)
  wall()
}
function effects() {
  const e = $('#effect'),
    l = game.levels
  if (!front || question(front, lang)) {
    e.replaceChildren()
    return
  }
  const idx = front.serial
  let s = ''
  if (l.eyes && era <= 2) s += '<span class="eyes">👁️</span>'
  if (l.alphabet && era === 2) s += '<span class="word">' + c.mistakes[idx % 4] + '</span>'
  if (l.pasta && era === 3) s += '<span class="pasta">🍝</span>'
  if (l.captions && era >= 3) s += '<span class="shout">' + c.subtitle[idx % 4] + '</span>'
  if (l.shrimp) s += '<span class="prawns">' + '🦐'.repeat(Math.min(4, l.shrimp)) + '</span>'
  if (l.amen && era === 4) s += '<span class="amen">🙏 AMEN 🙏</span>'
  if (l.clone) s += '<span class="clones">× ' + fmt(Math.max(2, l.clone * game.posts)) + '</span>'
  if (l.audience) s += '<span class="audience">● ' + c.live + ' · ' + fmt(game.posts) + '</span>'
  if (l.gloss) s += '<i class="gloss"></i>'
  e.innerHTML = s
}
function present(p: Post, archive = true) {
  if (front && archive) {
    historyPosts.unshift(front)
    historyPosts.length = Math.min(9, historyPosts.length)
    if (era >= 3) addFeed(front)
    else wall()
  }
  front = p
  const q = question(p, lang)
  const el = $('#media')
  el.replaceChildren(media(p))
  el.classList.toggle('text', !!q)
  $('#reaction').innerHTML =
    comment(p, lang, game.levels.bots) +
    '<small>' +
    icon('chat') +
    (p.era < 3 ? '' : fmt(1 + Math.floor(game.posts / 18))) +
    '</small>'
  const intro = game.levels.story ? t.noises[0] + ' ' : ''
  write(
    '#signature',
    !q && intro
      ? intro + (game.levels.dive ? c.sub[era === 3 ? 0 : game.levels.network && p.serial % 2 ? 2 : 1] : '')
      : '',
  )
  effects()
  if (!options.motion)
    el.animate(
      [
        { opacity: 0.32, filter: 'blur(8px)', scale: '1.06' },
        { opacity: 1, filter: 'blur(0px)', scale: '1' },
      ],
      { duration: 480 },
    )
  lastReaction = game.seconds
  reactionIndex = 0
  if (archive && q && p.era === 3 && p.id === 12) voice(9)
  if (archive && q && p.era === 5 && p.id === 12) voice(11)
  if (archive && game.clicks > 1 && p.serial % 9 === 0 && !q && era > 1)
    notify(c.quick + ' · ' + fmt(game.posts) + ' ' + t.posts)
}
const icons: Record<string, string> = {
  fingers: '☝️',
  bots: '🤖',
  eyes: '👁️',
  story: '🥹',
  dive: '🤿',
  alphabet: '🔤',
  pasta: '🍝',
  loop: '🔁',
  captions: '💬',
  shrimp: '🦐',
  network: '💼',
  amen: '🙏',
  gloss: '✨',
  clone: '🪞',
  audience: '👥',
}
function shop() {
  const list = upgrades(game, lang)
  const hash = lang + list.map((item) => item.id + item.level + item.affordable).join()
  const next = nextUnlock(game, lang)
  write(
    '#upcoming',
    next
      ? c.next + ' · ' + next.name + '  ·  ' + fmt(next.at - game.total) + ' Likes ' + c.missing
      : pair('Ziel · ', 'Goal · ') + c.final,
  )
  if (shopKey === hash) return
  shopKey = hash
  hide('#shop', !list.length)
  hide('#shop-toggle', !list.length)
  const count = list.filter((item) => item.affordable).length
  $('#shop-toggle').innerHTML = icon('up') + ' Upgrades' + (count ? ' (' + count + ')' : '')
  $('#shop-toggle').classList.toggle('ready', count > 0)
  const box = $('#items')
  $('#digits').innerHTML = '<i></i>'.repeat(Math.min(10, game.levels.fingers))
  for (const item of list) {
    let b = $<HTMLButtonElement>('#buy-' + item.id)
    if (!b) {
      b = document.createElement('button')
      b.id = 'buy-' + item.id
      b.onclick = () => {
        if (!buy(game, item.id)) return
        if (options.sound) blip(true)
        if (game.levels[item.id] === 1 && ['fingers', 'bots', 'dive'].includes(item.id))
          voice(({ fingers: 1, bots: 8, dive: 7 } as Record<string, number>)[item.id])
        else notify(item.name + ' · ' + item.effect, 2000)
        if (!options.motion) b.animate([{ scale: '.95' }, { scale: '1' }], { duration: 260 })
        effects()
        render()
        save()
      }
      box.append(b)
    }
    b.disabled = !item.affordable
    b.innerHTML =
      '<span class="u-icon">' +
      icons[item.id] +
      '</span><span class="u-body"><strong>' +
      item.name +
      ' <em>' +
      item.level +
      '</em></strong><small>' +
      item.description +
      '</small><span class="cost">' +
      item.effect +
      '<b>' +
      icon('heart') +
      fmt(item.cost) +
      '</b></span></span>'
  }
  if (lastCount && list.length > lastCount) {
    box.scrollTop = box.scrollHeight
    notify('↑ ' + list.at(-1)!.name + ' · ' + list.at(-1)!.effect)
  }
  lastCount = list.length
}
function render() {
  if (ended || changing || body.classList.contains('entering')) return
  body.classList.toggle('playing', !!game.total)
  body.dataset.era = String(era)
  body.classList.toggle('upgraded', game.total >= 3)
  hide('#output', !game.total)
  write('#likes', fmt(game.likes) + (game.likes === 1 ? ' Like' : ' Likes'))
  write('#rate', perSecond(game) ? '+' + fmt(perSecond(game)) + '/s' : '')
  write('#humans', humans(game).toLocaleString(lang))
  write('#people-label', humans(game) === 1 ? c.outro : c.people)
  write('#phase', t.phase + ' ' + era + ' · ' + t.phases[era - 1])
  write(
    '#yield',
    game.total && !readyForFinal(game) ? '+' + fmt(perClick(game) * (remainingBoost > 0 ? 2 : 1)) : '',
  )
  const val = Math.floor(progress(game) * 1000) / 10
  write('#percent', val.toLocaleString(lang) + '% ' + t.meter)
  $('.track').setAttribute('aria-valuenow', String(val))
  $('.track div').style.width = val + '%'
  shop()
  updateLayers()
}
function updatePhase() {
  if (phase(game) === era) return
  panels()
  stopHold()
  era = phase(game)
  cursor = 1
  clearTimeout(frameTimer)
  loading = false
  body.classList.remove('loading')
  write('#action', t.action)
  present(sample(era, 0, game.clicks))
  prompt()
  lockUntil = performance.now() + (era >= 3 ? 4200 : 1800)
  lastNotice = lastWall = lastBooth = game.seconds
  voice(era)
  const wipe = $('#wipe')
  wipe.innerHTML = '<strong>' + t.phases[era - 1] + '</strong><span>' + c.chapters[era - 1] + '</span>'
  wipe.hidden = false
  clearTimeout(phaseTimer)
  phaseTimer = window.setTimeout(() => (wipe.hidden = true), 2200)
  $('#clutter').replaceChildren()
  body.dataset.era = String(era)
  archivePrevious()
  render()
}
function submit() {
  if (changing || dialog.open) return
  if (ended) {
    const draft = custom ? input.value : null
    fresh(true)
    if (draft !== null) {
      input.value = draft
      custom = true
    }
  }
  if (readyForFinal(game)) {
    if (finalAt < 0 || game.seconds - finalAt < 1.6 || $('#takeover .last-cover')) return
    generate(game)
    finish(true)
    return
  }
  const first = !game.total
  const now = performance.now()
  if (body.classList.contains('entering')) return
  input.blur()
  if (options.sound) blip()
  let amount = generate(game)
  if (remainingBoost > 0) {
    amount += bonus(game, 1)
    remainingBoost--
  }
  lastInput = game.seconds
  const p = custom ? match(suggested(), input.value, lang) : suggested()
  p.serial = game.clicks
  if (first) {
    body.classList.add('entering')
    voice(0)
    save()
  }
  if (!first) {
    gain(amount)
    updatePhase()
    render()
  }
  if (game.clicks === 14 && !held)
    notify(pair('Zum Weitergenerieren gedrückt halten.', 'Hold down Generate to keep going.'))
  if (readyForFinal(game)) return
  if (loading || (!custom && now < lockUntil)) {
    write('#batch', '×' + ++lastBatch + ' ' + c.processed)
    return
  }
  loading = true
  lastBatch = 1
  body.classList.add('loading')
  write('#action', c.waiting)
  write('#batch', '')
  const duration = options.motion ? 120 : first ? 950 : Math.max(310, 840 - era * 97)
  if (first) $('#media').replaceChildren()
  if (!question(p, lang))
    void imageFor(p)
      .decode()
      .catch(() => {})
  frameTimer = window.setTimeout(() => {
    loading = false
    body.classList.remove('loading', 'entering')
    write('#action', t.action)
    if (changing || ended || readyForFinal(game)) return
    present(p)
    cursor++
    prompt()
    lockUntil =
      performance.now() + (movie(p) ? 3850 : question(p, lang) ? 5000 : Math.max(280, 900 - era * 115))
    if (first) gain(amount)
    render()

    save()
  }, duration)
}
let held = false,
  holdTimer = 0
function stopHold() {
  clearTimeout(holdTimer)
  $('#generate').classList.remove('held')
}
const generateButton = $('#generate')
generateButton.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  held = false
  if (!game.total || ended || changing || readyForFinal(game) || dialog.open) return
  generateButton.setPointerCapture(e.pointerId)
  const repeat = () => {
    if (ended || dialog.open || readyForFinal(game) || document.hidden || body.dataset.panel) return
    held = true
    generateButton.classList.add('held')
    holdTimer = window.setTimeout(repeat, 500)
    submit()
  }
  holdTimer = window.setTimeout(repeat, 510)
}
generateButton.oncontextmenu = (e) => e.preventDefault()
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  generateButton.addEventListener(event, stopHold)
window.addEventListener('blur', stopHold)
generateButton.addEventListener('click', (e) => {
  if (held && e.detail > 0) e.preventDefault()
  held = false
})
$('form').onsubmit = (e) => {
  e.preventDefault()
  submit()
}

function titleFor(b: Beat) {
  switch (b.kind) {
    case 'scene':
      return scenes[lang][b.era - 1][b.index].author
    case 'deal':
      return deals[lang][b.era - 1][b.index][0]
    case 'proof':
      return c.task
    case 'network':
      return c.platforms[2] + ' · Martin Koch'
    case 'short':
      return c.platforms[0] + ' · #' + (b.index + 1)
    case 'viral':
      return c.platforms[1] + ' · #' + (b.index + 1)
    case 'release':
      return [
        'VØRN · Lord of the Fjord',
        pair('VØRN · Live in Oslo', 'VØRN · Live in Oslo'),
        pair('VØRN · Ähnliche Künstler', 'VØRN · Similar artists'),
      ][b.era - 3]
    case 'explain':
      return t.explain
  }
}
function inbox() {
  const done = offers.filter((key) => key in choices).length
  $('#messages').innerHTML =
    icon('inbox') + c.inbox + (done < offers.length ? ' (' + (offers.length - done) + ')' : '')
  hide('#messages', !offers.length || ended)
}
$('#messages').onclick = () => {
  modal(c.inbox, '<div id="archive"></div>')
  for (const key of offers.slice().reverse()) {
    const b = agenda.find((b) => b.key === key)!
    const row = document.createElement('button')
    row.innerHTML =
      '<small>' +
      t.phases[b.era - 1] +
      '</small><b>' +
      titleFor(b) +
      '</b><span>' +
      (key in choices ? '✓' : '●') +
      '</span>'
    row.onclick = () => void openBeat(b)
    $('#archive').append(row)
  }
}
function resolve(b: Beat, i: number, line = '') {
  if (opened !== b.key || !dialog.open) return
  const initial = !(b.key in choices)
  let extra = ''
  if (initial) {
    if (b.kind === 'proof' && i === 0) {
      dialog.close()
      return
    }
    choices[b.key] = i
    if (i === 1) {
      remainingBoost = Math.min(8, remainingBoost + 5)
      extra = '×2 · ' + remainingBoost + ' ' + t.clicks
    } else {
      const n = bonus(game, 3)
      extra = '+' + fmt(n) + ' Likes'
      gain(n)
    }
    save()
    inbox()
  }
  if (!line) {
    dialog.close()
    if (extra) notify(extra)
    return
  }
  modal(
    titleFor(b),
    '<p class="story">' +
      line +
      '</p><p class="reward">' +
      extra +
      '</p><button class="primary" id="continue">' +
      c.continue +
      '</button>',
  )
  $('#continue').onclick = () => dialog.close()
}
function buttons(b: Beat, labels: string[], outcomes: string[]) {
  const actions = document.createElement('div')
  actions.className = 'decide'
  labels.forEach((s, i) => {
    const button = document.createElement('button')
    button.className = 'minor'
    button.textContent = s
    button.onclick = () => resolve(b, i, outcomes[i])
    actions.append(button)
  })
  $('.inside').append(actions)
}
async function openBeat(b: Beat, auto = false) {
  opened = b.key
  const show = (html: string) => modal(titleFor(b), html, auto)
  const e = b.era - 1
  if (b.kind === 'scene') {
    const s = scenes[lang][e][b.index]
    const context =
      b.era === 1 && b.index === 0
        ? '<img src="/feed/1-0.webp" class="attached" alt="' + t.captions[0][0] + '">'
        : ''
    show(
      context +
        '<div class="sender">' +
        avatar(s.avatar) +
        '<span>' +
        c.message +
        ' · ' +
        c.now +
        '</span></div><p class="story">' +
        s.text +
        '</p>',
    )
    buttons(b, s.choices, s.outcomes)
  } else if (b.kind === 'deal') {
    const [, text, a, b2, x, y] = deals[lang][e][b.index]
    show('<p class="story">' + text + '</p>')
    buttons(b, [a, b2], [x, y])
  } else if (b.kind === 'release') {
    const lines =
      lang === 'de'
        ? [
            [
              'Dein erster Künstler hat 0 monatliche Hörer. Seine erste Single hat 14,2 Mio. Aufrufe.',
              '„Endlich wieder ein Mann, der noch richtige Musik macht.“',
              'Single veröffentlichen',
              'Tour ankündigen',
              'Dein Song läuft jetzt in 8.104 Playlists zum Holzhacken.',
              'Oslo ist ausverkauft. Dein Künstler kann leider nicht vor Ort sein.',
            ],
            [
              '4.817 Menschen haben Karten gekauft. Der Veranstalter bittet um eine Telefonnummer, unter der er den Sänger erreichen kann.',
              '„Wir sind extra aus Kiel angereist. Wann ist Einlass?“',
              'Video auf die Bühne stellen',
              'Krankmeldung schreiben',
              'Die Fans singen mit. Die Leinwand filmt hochkant zurück.',
              'Der Ersatztermin findet als Premiere in den Kommentaren statt.',
            ],
            [
              'Du hast VØRN gehört. Jetzt neu für dich: VORN, VØRN Official, VØRN Music und VÖRN.',
              '„Mein Vater wollte genau dieses Lied auf seiner Beerdigung. Welches davon ist das Original?“',
              'Alle vier unter Vertrag nehmen',
              'Urheberrecht melden',
              'Alle vier veröffentlichen heute ihr persönliches Debütalbum. Es heißt „Second Chance“.',
              'Die Prüfung ergab eine Übereinstimmung mit deinem Original. Dein Original wurde entfernt.',
            ],
          ]
        : [
            [
              'Your first artist has 0 monthly listeners. His first single has 14.2M views.',
              '“Finally a man who still makes real music.”',
              'Release single',
              'Announce tour',
              'Your track is now on 8,104 wood chopping playlists.',
              'Oslo sold out. Your artist cannot appear in person.',
            ],
            [
              '4,817 people bought tickets. The promoter needs a number where he can reach the singer.',
              '“We drove all the way from Hamburg. When do doors open?”',
              'Put the video on stage',
              'Call in sick',
              'The crowd sings along. The screen films them in portrait.',
              'The new date will premiere in the comments.',
            ],
            [
              'Because you listened to VØRN, try VORN, VØRN Official, VØRN Music and VÖRN.',
              '“Dad wanted this song played at his funeral. Which one is the original?”',
              'Sign all four',
              'Report a copyright violation',
              'All four release their personal debut today. It’s called “Second Chance”.',
              'A match was found with your original. Your original was removed.',
            ],
          ]
    const [story, r, a, a2, o, o2] = lines[e - 2]
    const s =
      e === 3 && choices['3-release-0'] === 0
        ? pair(
            'Ein Veranstalter hat die Playlist als Künstler gebucht. ',
            'A promoter booked the playlist as the artist. ',
          ) + story
        : story
    stopVoice()
    show(
      '<div class="release"><video controls playsinline preload="none" poster="/fjord.webp" src="/fjord.mp4"></video><div><p>' +
        s +
        '</p><p class="fine">' +
        r +
        '</p><a download="VORN-Lord-of-the-Fjord.mp4" href="/fjord.mp4">' +
        pair('Clip speichern', 'Save clip') +
        ' ↓</a></div></div>',
    )
    const v = $<HTMLVideoElement>('.release video')
    v.muted = !options.sound
    if (!options.motion) void v.play().catch(() => {})
    buttons(b, [a, a2], [o, o2])
  } else if (b.kind === 'explain') {
    const lines = t.explanations[e - 1]
    show('<p>' + lines.join('</p><p>') + '</p><strong>' + c.more + '</strong>')
    voice(12)
    const longer =
      '<b>' +
      c.recap +
      '</b></p><p>' +
      lines.join(' ') +
      '</p><p>' +
      pair(
        'Falls du nur die Kurzfassung gelesen hast, findest du hier noch einmal alle wichtigen Punkte in ihrer ursprünglichen Reihenfolge.',
        'In case you only read the summary, here are all the important points again in their original order.',
      ) +
      '</p><p>' +
      lines.join('</p><p>')
    buttons(b, [t.yes, t.yes], [longer, longer])
  } else {
    show('<div id="gamelet">' + c.waiting + '</div>')
    const root = $('#gamelet')
    const done = (i: number) => {
      if (root.isConnected) resolve(b, i)
    }
    try {
      if (b.kind === 'network') {
        const m = await import('./network')
        if (root.isConnected) m.network(root, lang, b.era === 5 ? 2 : b.index, choices['4-network-0'], done)
      }
      if (b.kind === 'short') {
        const m = await import('./shorts')
        if (root.isConnected) m.shorts(root, lang, b.index, options.motion, done)
      }
      if (b.kind === 'viral') {
        const m = await import('./viral')
        if (root.isConnected) m.viral(root, lang, b.index, done)
      }
      if (b.kind === 'proof') {
        const m = await import('./verification')
        if (root.isConnected)
          m.verify(root, b.era, lang, (success) => {
            if (success && !(b.key in choices)) matches++
            done(Number(success))
          })
      }
    } catch {
      if (root.isConnected)
        root.textContent = pair(
          'Verbindung unterbrochen. Versuche es im Postfach erneut.',
          'Connection lost. Try again from your inbox.',
        )
    }
  }
}
function trigger() {
  if (
    loading ||
    body.dataset.panel ||
    !$('#wipe').hidden ||
    document.activeElement === input ||
    readyForFinal(game)
  )
    return
  const elapsed = game.seconds - lastNotice
  const first = offers.length === 0 && era === 1
  if (first ? game.clicks < 6 && game.seconds < 15 : elapsed < (era === 1 ? 14 : 23)) return
  const b = agenda.find(
    (b) => b.era === era && !offers.includes(b.key) && (phaseProgress(game) >= b.at || first),
  )
  if (!b) return
  if (front && (movie(front) || question(front, lang)) && performance.now() < lockUntil && elapsed < 32)
    return
  offers.push(b.key)
  inbox()
  save()
  void openBeat(b, true)
}
function archivePrevious() {
  for (const b of agenda) if (b.era < era && !offers.includes(b.key)) offers.push(b.key)
  inbox()
}
function updateLayers() {
  const pct = progress(game)
  const target = pct === 1 ? 5 : pct >= 0.935 ? 4 : pct >= 0.849 ? 3 : pct >= 0.746 ? 2 : pct >= 0.655 ? 1 : 0
  const root = $('#takeover')
  if (target !== layer) {
    layer = target
    takeover(root, target >= 3 ? 5 : target ? 4 : 1, lang, () => {
      dismiss(game)
      lastInput = game.seconds
    })
    if (target === 1 || target === 3)
      for (const child of [...root.children].slice(target === 1 ? 2 : 8)) child.remove()
    if (target === 5) {
      stopHold()
      finalAt = lastHelp = game.seconds
      body.classList.remove('loading')
      write('#action', t.action)
      write('#batch', '')
      const cover = document.createElement('button')
      cover.className = 'last-cover'
      cover.innerHTML = icon('stars') + pair('Antwort neu generieren', 'Regenerate response') + icon('close')
      cover.onclick = () => {
        if (game.seconds - finalAt > 1) {
          dismiss(game)
          cover.remove()
        }
      }
      root.append(cover)
    }
  }
  if (!target) return
  const cover = $('.last-cover')
  if (cover) {
    const r = $('#generate').getBoundingClientRect()
    cover.style.left =
      Math.max(0, Math.min(innerWidth - cover.offsetWidth, r.left + (r.width - cover.offsetWidth) / 2)) + 'px'
    cover.style.top = Math.max(0, Math.min(innerHeight - cover.offsetHeight, r.top - 6)) + 'px'
  }
  if (game.seconds - Math.max(lastInput, lastHelp) > (target === 5 ? 4 : 10)) {
    lastHelp = game.seconds
    for (let i = 0; i < 3; i++) root.lastElementChild?.remove()
    $('#clutter').firstElementChild?.remove()
  }
  if (
    target >= 2 &&
    target < 5 &&
    game.seconds - lastClutter > (target === 4 ? 3 : 9) &&
    game.seconds - lastInput < 12
  ) {
    lastClutter = game.seconds
    const box = $('#clutter')
    if (box.children.length >= (target === 4 ? 6 : 2)) box.firstElementChild?.remove()
    const b = document.createElement('button')
    b.innerHTML = comment(sample(era, ++autoSeq, autoSeq + 50), lang, 4, 2) + icon('close')
    b.style.top = 12 + Math.random() * 54 + '%'
    b.style.left = Math.random() * Math.max(0, innerWidth - 280) + 'px'
    b.onclick = () => {
      dismiss(game)
      b.remove()
    }
    box.append(b)
  }
}
function clearScreen() {
  clearTimeout(frameTimer)
  clearTimeout(phaseTimer)
  clearTimeout(toastTimer)
  clearTimeout(burstTimer)
  stopVoice()
  panels()
  body.classList.remove('playing', 'entering', 'loading', 'upgraded')
  delete body.dataset.era
  for (const s of [
    '#takeover',
    '#clutter',
    '#media',
    '#effect',
    '#history',
    '#items',
    '#feed',
    '#toast',
    '#batch',
    '#signature',
    '#yield',
  ])
    $(s).replaceChildren()
  for (const s of [
    '#output',
    '#wall',
    '#shop',
    '#wall-toggle',
    '#shop-toggle',
    '#messages',
    '#wipe',
    '#result-link',
  ])
    hide(s, true)
  $('#gain').classList.remove('bright')
  write('#action', t.action)
  front = undefined
  historyPosts = []
  socialPosts = []
  loading = false
  lockUntil = burst = 0
}
function finish(live: boolean) {
  ended = changing = true
  clearScreen()
  save()
  const back = () => {
    hide('#alone', true)
    changing = false
    prompt()
    hide('#result-link', false)
    if (live) voice(6)
  }
  if (live) {
    write('#alone', c.outro + ' · 1')
    hide('#alone', false)
    window.setTimeout(back, 2300)
  } else back()
}
function fresh(won: boolean) {
  if (dialog.open) dialog.close()
  game = won ? restart(game) : createGame()
  clearScreen()
  save(true)
  choices = {}
  offers = []
  era = 1
  ended = changing = false
  layer = finalAt = -1
  shopKey = ''
  cursor =
    matches =
    lastCount =
    remainingBoost =
    autoSeq =
    lastWall =
    lastNotice =
    lastBooth =
    lastClutter =
    lastHelp =
    lastInput =
      0
  prompt()
  render()
}
$('#result-link').onclick = async () => {
  const stats = [
    [t.posts, fmt(game.posts)],
    [t.fingers, fmt(game.fingers)],
    [t.shrimp, fmt(game.shrimp)],
    [t.dismissed, fmt(game.dismissed)],
    [t.time, Math.floor(game.seconds / 60) + ':' + String(Math.floor(game.seconds % 60)).padStart(2, '0')],
  ]
  modal(
    c.again,
    '<p class="fine">' +
      c.task +
      ' · ' +
      matches +
      '/5</p><dl>' +
      stats.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('') +
      '</dl><div class="actions"><button id="share" class="primary" disabled>' +
      t.share +
      '</button><button class="minor" disabled id="download">' +
      t.download +
      '</button></div>',
  )
  const share = $<HTMLButtonElement>('#share'),
    download = $<HTMLButtonElement>('#download')
  try {
    const m = await import('./share')
    const file = await m.card(c.score, c.alone, stats)
    share.onclick = () => void m.share(file, lang)
    download.onclick = () => m.download(file)
    share.disabled = download.disabled = false
  } catch {
    if (share.isConnected)
      write('#error', pair('Karte konnte nicht erstellt werden.', 'Unable to create card.'))
  }
}
function localize() {
  t = locales[lang]
  c = copy[lang]
  number = new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 })
  document.documentElement.lang = lang
  document.title = 'One More Slop – ' + pair('Das KI-Slop-Klickspiel', 'AI Slop Clicker Game')
  write('#lang-code', lang.toUpperCase())
  label('#language', t.language)
  label('#dice', t.shuffle)
  label('#settings', t.settings)
  for (const el of document.querySelectorAll('.close-panel')) el.setAttribute('aria-label', t.close)
  write('#action', loading ? c.waiting : t.action)
  write('#result-link', c.again + ' ↗')
  for (const id of ['legal', 'privacy'] as const) {
    write('#' + id, t[id])
    $<HTMLAnchorElement>('#' + id).href = t.prefix + (id === 'legal' ? '/impressum/' : '/datenschutz/')
  }
  preferences()
  if (!custom) prompt()
  if (front) present(front, false)
  wall()
  archivePrevious()
  layer = -1
  render()
}
$('#language').onclick = () => {
  lang = languages[(languages.indexOf(lang) + 1) % languages.length]
  history.replaceState(null, '', '/' + lang + '/' + (demo ? location.search : ''))
  localize()
}
if (front) {
  for (let i = 1; i <= Math.min(9, game.clicks - 1, Math.max(0, cursor - 1)); i++)
    historyPosts.push(sample(era, cursor - i - 1, game.clicks - i))
  if (era >= 3) socialPosts = historyPosts.slice(0, 4)
}
localize()
if (ended) finish(false)
if (import.meta.env.DEV && demo) {
  $('#mode').setAttribute('disabled', '')
  $('footer').insertAdjacentHTML('afterbegin', '<b>DEMO</b>')
  if (demoEvent) void openBeat(demoEvent)
}
let last = performance.now(),
  savedAt = game.seconds
document.addEventListener('visibilitychange', () => {
  last = performance.now()
  if (document.hidden) {
    stopHold()
    stopVoice()
    document.querySelectorAll('video').forEach((v) => v.pause())
    save()
  } else preferences()
})
setInterval(() => {
  const now = performance.now()
  const delta = Math.min(1, (now - last) / 1000)
  last = now
  if (
    document.hidden ||
    dialog.open ||
    ended ||
    changing ||
    !game.total ||
    body.classList.contains('entering')
  )
    return
  tick(game, delta)
  updatePhase()
  render()
  if (Math.abs(game.seconds - savedAt) > 4) {
    save()
    savedAt = game.seconds
  }
  if (readyForFinal(game)) return
  if (
    front &&
    game.levels.bots &&
    !body.dataset.panel &&
    !loading &&
    game.seconds - lastReaction > Math.max(1.7, 9 - era * 1.35)
  ) {
    const row = $('#reaction .comment')
    if (row) {
      row.outerHTML = comment(front, lang, game.levels.bots, ++reactionIndex)
      if (!options.motion)
        $('#reaction .comment').animate(
          [
            { opacity: 0, translate: '0 6px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 280 },
        )
    }
    lastReaction = game.seconds
  }
  if (!body.dataset.panel && era >= 3 && game.seconds - lastWall > (era === 3 ? 15 : era === 4 ? 7 : 4)) {
    lastWall = game.seconds
    addFeed(sample(era, ++autoSeq, game.posts + autoSeq))
  }
  if (
    game.seconds - lastBooth > 55 &&
    game.clicks > 12 &&
    !loading &&
    now >= lockUntil &&
    game.seconds - lastNotice > 7
  ) {
    lastBooth = game.seconds
    if (era === 1 && game.seconds < 100) voice(10)
    else if (era >= 3) notify('♥ ' + fmt(game.total) + ' Likes · ' + fmt(game.posts) + ' ' + t.posts)
  }
  trigger()
}, 200)
