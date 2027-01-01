// What the page has on it right now, as classes on the body. CSS could look for it with body:has(...), but then every
// new comment and every changed number made the browser check all buttons and all texts of the page again.
const marks: [name: string, what: string][] = [
  ['m-veil', '.of-veil'],
  ['m-beat', '.of-veil [class^="bt-"]'],
  ['m-slip', '.bt-call, .bt-voice, .bt-slip, .bt-mail'],
  ['m-note', '.of-note, .of-mail, .of-buy, .of-card'],
  ['m-paper', '.of-mail, .of-buy, .of-card'],
  ['m-big', '.captcha, .premiere, .look, .of-later'],
  ['m-star', '.star, .captcha, .call'],
  ['m-exodus', '.exodus'],
  ['m-aha', '.aha'],
  ['m-hall', '.gy-hall'],
  ['m-kai', '#ka-front > .ka-say'],
  ['m-many', '#stage:is(.n4, .n6, .n9, .n12)'],
]
const any = [...marks.map(([, what]) => what), '.slot'].join()
const body = document.body
function look() {
  for (const [name, what] of marks) body.classList.toggle(name, !!document.querySelector(what))
}
const reply = document.querySelector('#reply p')
const mute = () => body.classList.toggle('m-mute', !reply?.firstChild)
const touched = (list: NodeList) => {
  for (const n of list) if (n instanceof Element && (n.matches(any) || (n.firstElementChild && n.querySelector(any)))) return true
  return false
}
// Runs before the next picture is painted, so nothing is ever seen in between.
new MutationObserver((news) => {
  let hit = false
  for (const m of news) {
    if (m.target === reply) mute()
    else if (!hit) hit = touched(m.addedNodes) || touched(m.removedNodes)
  }
  if (hit) look()
}).observe(body, { childList: true, subtree: true })
look()
mute()
