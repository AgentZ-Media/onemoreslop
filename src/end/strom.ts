// Power cut. First the page goes, then the city. Then there are people.
import './strom.css'
import { boom, crack, drum, heart, nope, pop, sfx, thud } from '../audio'
import { creature } from '../creature'
import { $, html, phone, wait } from '../kit'
import { tr } from '../lang'
import { anim, ask, click, during, ease, frames, glass, hold, picture, pointer, smooth, spot, stage } from '../stage'

const night = `
vec3 city(vec2 q){
  vec2 u=fit(zoom(q,vec2(.25,.5),near),sA,vec2(pan,.5));
  vec3 o=texture2D(A,u).rgb;
  float lit=smoothstep(.10,.30,max(o.r,max(o.g,o.b)))*smoothstep(.24,.30,u.y)*(1.-smoothstep(.79,.82,u.y));
  float block=floor(u.x*9.+noise(vec2(floor(u.y*14.),3.))*1.4)/9.;
  float off=step(edge,block);
  o=mix(o,vec3(.018,.023,.034)+o*.05,lit*off);
  // What lit the grass and the cow was the city.
  o*=mix(1.,mix(.62,1.,smoothstep(.0,.5,edge)),1.-lit);
  return o;
}
float glow(vec2 u,vec2 p,float r){vec2 d=(u-p)*vec2(1.5,1.);return exp(-dot(d,d)/(r*r));}
vec3 street(vec2 q){
  vec2 u=fit(q,sB,vec2(pan,.5));
  vec3 o=texture2D(B,u).rgb;
  float f=.86+.09*sin(t*11.)+.06*sin(t*23.+1.)+.05*noise(vec2(t*7.,2.));
  float l=.012;
  l+=doors.x*glow(u,vec2(.13,.66),.22)*(.92+.08*sin(t*9.));
  l+=doors.y*glow(u,vec2(.29,.58),.17)*(.92+.08*sin(t*10.+1.));
  l+=doors.z*glow(u,vec2(.60,.50),.17)*(.92+.08*sin(t*8.+2.));
  l+=doors.w*glow(u,vec2(.89,.62),.23)*(.92+.08*sin(t*9.5+3.));
  l+=candle*glow(u,hand,.13)*1.25*f+candle*glow(u,hand,.32)*.16*f;
  o*=min(l,1.25);
  o=mix(o,texture2D(B,u).rgb*vec3(1.75,1.85,2.0)+vec3(.10,.12,.16),power);
  // The flame itself.
  vec2 d=(u-hand)*vec2(1.5,1.);
  d.x+=.010*sin(t*6.)*smoothstep(.0,.06,d.y)+d.y*lean;
  float body=length(vec2(d.x*(1.+max(0.,d.y)*13.),(d.y-.012)*.42));
  float fl=smoothstep(.0125,.004,body);
  o+=candle*(vec3(1.,.62,.18)*exp(-dot(d,d)*700.)*.8*f+mix(vec3(1.,.55,.12),vec3(1.,.95,.72),smoothstep(.0,.03,.022-d.y))*fl);
  float wide=(u.x-hand.x)*1.5,deep=hand.y-u.y;
  float wax=smoothstep(.0125,.0115,abs(wide))*step(.012,deep)*step(deep,.125);
  o=mix(o,vec3(.93,.80,.58)*(.30+.8*exp(-deep*11.))*(.7+.3*smoothstep(-.012,.006,wide)),min(1.,wax*candle));
  // It stands on a saucer.
  float dish=length(vec2(wide/.052,(deep-.125)/.012));
  o=mix(o,vec3(.62,.60,.56)*(.35+.3*smoothstep(1.,.2,dish)+.25*step(.8,dish)*step(deep,.125)),smoothstep(1.04,.98,dish)*min(1.,candle));
  return o;
}
vec3 stars(vec2 q){
  vec2 u=fit(zoom(q,vec2(.4,.4),near),sC,vec2(pan,.5));
  vec3 o=texture2D(C,u).rgb;
  float child=smoothstep(.55,-.1,length((u-vec2(.26,.20))/vec2(.13,.31))-1.);
  float warm=smoothstep(.06,.16,o.r-o.b)*step(u.y,.34)*(1.-child);
  o=mix(o,vec3(.012,.016,.026),warm*(1.-windows));
  float tw=noise(u*210.+t*1.4);
  float star=smoothstep(.42,.75,dot(o,vec3(.33)))*smoothstep(.42,.5,u.y);
  o*=1.+star*(tw-.35)*1.3;
  float sky=smoothstep(.30,.42,u.y);
  o*=mix(1.,mix(.10,1.2,1.-windows*.7),sky*(1.-child));
  // One falls.
  vec2 a=vec2(.52,.90),b=vec2(.78,.72);
  vec2 p=mix(a,b,clamp(fall,0.,1.)),e=(u-p)*vec2(1.5,1.),dir=normalize((b-a)*vec2(1.5,1.));
  float along=dot(e,-dir),side=length(e+dir*along);
  o+=vec3(.9,.95,1.)*smoothstep(.0035,.0,side)*smoothstep(.16,.0,along)*step(0.,along)*step(.001,fall)*step(fall,.999);
  return o;
}
vec3 look(vec2 q){
  vec3 o=part<.5?city(q):part<1.5?street(q):stars(q);
  vec2 v=q-.5;
  return o*light*(1.-dot(v,v)*.4);
}`

/** Lets everything on the real page go out, one thing after the other. */
async function page(root: HTMLElement) {
  const veil = html('<div class="sr-veil"><i class="sr-night"></i></div>')
  root.append(veil)
  const { el: talk, line, button } = ask(root)
  const dim = $('.sr-night', veil)
  const lights = [...document.querySelectorAll<HTMLElement>('#strip, #top, #doors button, .slot, #reply, #field, #knob, #shop h2, #shop .deal, #feed .win, .win, .area.on > *')]
    .map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 24 && r.height > 14 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && r.width * r.height < innerWidth * innerHeight * 0.7)
    .sort(() => Math.random() - 0.5)
  const out = async (r: DOMRect) => {
    const i = html(`<i style="left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 14}px"></i>`)
    veil.append(i)
    for (const o of [0.8, 0.1, 0.9, 0.3, 1]) {
      i.style.opacity = String(o)
      await wait(45 + Math.random() * 60)
    }
  }
  const wants = [[tr('Ich brauche nur noch 1 Karte.', 'I only need 1 more card.'), tr('1 Karte einbauen', 'Install 1 card')], [tr('Noch 1. Dann bin ich zufrieden.', '1 more. Then I will be happy.'), tr('Noch 1 Karte', '1 more card')], [tr('Und noch 1.', 'And 1 more.'), tr('Noch 1 Karte', '1 more card')]]
  void sfx('brummen', 0.4)
  for (const [n, [text, label]] of wants.entries()) {
    line.innerHTML = `<b>Kai</b>${text}`
    button.textContent = label
    await click(button)
    thud()
    button.style.visibility = 'hidden'
    dim.style.opacity = String([0.45, 0.78, 1][n])
    const batch = n === 2 ? lights.splice(0) : lights.splice(0, Math.ceil(lights.length * [0.3, 0.55][n]))
    // The page hums, then it gives up.
    for (const r of batch) (void out(r), crack(n), await wait(Math.min(240, 1500 / batch.length)))
    await wait(700)
    button.style.visibility = ''
  }
  talk.remove()
  boom()
  await wait(250)
  veil.classList.add('sr-out')
  document.body.classList.add('en-on')
}

type Talk = [string, string][]
/** The doors, where they are in the picture, and what has not been said there for years. */
const n = (x: number) => `${tr('Haus', 'No.')} ${x}`
const doors: { at: [number, number][]; talk: Talk }[] = [
  { at: [[0.13, 0.7], [0.1, 0.5]], talk: [[n(4), tr('Sie wohnen hier?', 'You live here?')], [n(6), tr('Seit 11 Jahren.', 'For 11 years.')]] },
  { at: [[0.27, 0.62], [0.38, 0.55]], talk: [[n(8), tr('Ich hab noch 3 Pakete von Ihnen.', 'I still have 3 of your parcels.')], [n(10), tr('Ich weiß. Ich hab mich nie getraut.', 'I know. I never dared to ring.')]] },
  { at: [[0.6, 0.5], [0.7, 0.5]], talk: [[n(12), tr('Sind Sie das mit der Trompete?', 'Are you the one with the trumpet?')], [n(14), tr('Ja.', 'Yes.')], [n(12), tr('Sie werden besser.', 'You are getting better.')]] },
  { at: [[0.83, 0.6], [0.95, 0.72]], talk: [[n(3), tr('Wie heißt eigentlich Ihr WLAN?', 'What is your Wi-Fi called, by the way?')], [n(5), tr('„Geh weg“.', '“Go away”.')], [n(3), tr('Ach, SIE sind das!', 'Oh, that is YOU!')]] },
]

export async function play(root: HTMLElement) {
  await page(root)
  const s = stage(root, 'sr')
  const small = phone()
  const u = { part: 0, pan: small ? 0.26 : 0.5, near: 1, edge: 0.62, light: 0, hand: [0.5, 0.2], candle: 0, lean: 0, doors: [0, 0, 0, 0], power: 0, windows: 1, fall: 0 }
  const g = glass(s.view, [1, 2, 3].map((n) => picture('strom', n)), night, u)
  const fade = (to: number, ms: number) => {
    const from = u.light
    return during(ms, (p) => (u.light = from + (to - from) * smooth(p)))
  }
  await g.ready
  await wait(700)

  // ---------------------------------------------------------------- the city
  void fade(1, 1500)
  void during(9000, (p) => (u.near = 1 + 0.12 * smooth(p)))
  await wait(1700)
  for (const e of [0.44, 0.33, 0.22, 0.1, -0.2]) {
    u.edge = e
    boom()
    await wait(e < 0 ? 1600 : 620)
  }
  await s.say({ name: tr('Kuh', 'Cow') }, tr('Endlich.', 'Finally.'), '', 700)
  await fade(0, 1000)
  await wait(1000)
  await s.say('kai', tr('Hallo? Ich seh nichts.', 'Hello? I cannot see.'), 'strom-1', 500)

  // ---------------------------------------------------------------- a candle
  Object.assign(u, { part: 1, near: 1, light: 1, pan: 0.5 })
  const p = pointer(s.view, 0.5, 0.42)
  s.cue(small ? tr('Wisch mit dem Finger, dann brennt das Streichholz', 'Swipe with your finger to strike the match') : tr('Beweg die Maus schnell, dann brennt das Streichholz', 'Move the mouse quickly to strike the match'))
  p.moved = 0
  let time = 0
  await frames((dt) => ((time += dt), p.moved > 1.1 || time > 12))
  s.cue('')
  void sfx('streichholz', 0.9)
  void during(700, (k) => (u.candle = k < 0.3 ? k * 4 : 1.2 - (k - 0.3) * 0.28))
  await wait(500)
  let busy = false
  let left = doors.map((_, i) => i)
  let near = 0
  const last = { x: p.x }
  let walking = true
  s.view.style.cursor = 'none'
  void frames((dt) => {
    const [x, y] = [ease(last.x, p.x, dt, 9), p.y]
    u.lean = ease(u.lean, Math.max(-0.7, Math.min(0.7, (p.x - last.x) * 6)), dt, 8)
    last.x = x
    u.pan = small ? ease(u.pan, 0.26 + 0.48 * p.x, dt, 2.4) : 0.5
    const h = spot(s.view, x, Math.min(0.97, y + (small ? 0.07 : 0)), u.pan)
    u.hand = [h[0], ease(u.hand[1], h[1], dt, 12)]
    return !walking
  })
  await frames((dt) => {
    const here = left.find((i) => doors[i].at.some(([x, y]) => Math.hypot((u.hand[0] - x) * 1.5, u.hand[1] - y) < 0.17))
    near = here !== undefined && !busy ? near + dt : 0
    if (!busy) s.cue(left.length === 4 ? tr('Da ist doch jemand. Such mit der Kerze.', 'Somebody is there. Search with the candle.') : tr(`Noch ${left.length} ${left.length === 1 ? 'Haustür' : 'Haustüren'}`, `${left.length} more ${left.length === 1 ? 'door' : 'doors'}`))
    if (near > 0.45) {
      busy = true
      near = 0
      left = left.filter((i) => i !== here)
      s.cue('')
      pop()
      void sfx('streichholz', 0.4)
      void during(900, (k) => (u.doors[here!] = smooth(k)))
      void (async () => {
        for (const [who, text] of doors[here!].talk) await s.say({ name: who }, text, '', 150)
        busy = false
      })()
    }
    return !left.length && !busy
  })
  s.cue('')
  s.view.style.cursor = ''
  void during(1600, (k) => (u.candle = 1 - k * 0.6))
  await wait(1700)

  // ---------------------------------------------------------------- the power is back. Nobody has asked for it.
  void sfx('strom-an', 1)
  boom()
  for (const x of [1, 0.2, 1, 0.5, 1]) ((u.power = x), await wait(80))
  await wait(900)
  void sfx('crowd', 0.6)
  await s.say({ name: tr('Alle', 'Everyone') }, tr('Licht aus!', 'Lights off!'), '', 0)
  await s.pick(tr('Licht ausmachen', 'Turn it off'))
  crack(0)
  walking = false
  u.light = 0
  await wait(1500)

  // ---------------------------------------------------------------- who made those
  Object.assign(u, { part: 2, pan: small ? 0.42 : 0.5, near: 1.1, windows: 1 })
  void fade(1, 1800)
  void during(16000, (k) => (u.near = 1.1 - 0.1 * smooth(k)))
  await wait(1700)
  await during(2600, (k) => (u.windows = 1 - smooth(k)))
  await wait(900)
  await s.say({ name: tr('Kind', 'Child') }, tr('Wer hat die gemacht?', 'Who made those?'), '', 1000)
  await s.say('mama', tr('Niemand.', 'Nobody.'), '', 700)
  void during(800, (k) => (u.fall = k))
  await wait(2400)
  await fade(0, 1400)
  await wait(400)

  // ---------------------------------------------------------------- somebody is afraid of the dark
  const box = html('<div class="sr-kai"></div>')
  s.view.append(box)
  const kai = creature(box)
  kai.mood('sad')
  void anim(box, [{ opacity: 0 }, { opacity: 1 }], 1500)
  await s.say('kai', tr('Ist da noch jemand?', 'Is anybody still there?'), '', 500)
  await s.say('kai', tr('Ich brauche keine Karte mehr. Nur was zum Festhalten.', 'I need no more cards. Just something to hold on to.'), 'strom-2', 200)
  const h = hold(s.el, (down) => (down ? heart() : nope()))
  s.cue(tr('Drücken und halten', 'Press and hold'))
  let warm = 0
  let beat = 0
  await frames((dt) => {
    warm = Math.max(0, warm + (h.down ? dt / 6 : -dt / 5))
    box.style.setProperty('--w', smooth(Math.min(1, warm)).toFixed(3))
    if (h.down) {
      s.cue('')
      kai.mood(warm > 0.35 ? 'love' : 'idle')
      beat += dt
      if (beat > 1) ((beat = 0), drum(0), void wait(170).then(() => drum(1)))
    } else {
      kai.mood('sad')
      s.cue(warm ? tr('Nicht loslassen', 'Do not let go') : tr('Drücken und halten', 'Press and hold'))
    }
    return warm >= 1
  })
  h.end()
  s.cue('')
  await s.say('kai', tr('Du bist ja warm.', 'You are warm.'), 'strom-3', 1500)
  await s.dark(2600)
  s.el.remove()
}
