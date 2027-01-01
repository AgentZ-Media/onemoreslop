// Who only eats his own pictures becomes mild. First the page, then the words, then everybody.
import './kollaps.css'
import { burp, drum, heart, plop, ready, sfx, slurp, toss } from '../audio'
import { html, phone, wait } from '../kit'
import { tr } from '../lang'
import { anim, ask, click, during, ease, frames, glass, keep, picture, pointer, smooth, spot, stage } from '../stage'

/** The pencil on its photograph, and how small it lies in the desert. */
const pen = { x: 0.495, y: 0.34, k: 0.3 }
const pudding = `
vec3 beige(vec3 o){float g=dot(o,vec3(.35,.5,.15));return mix(vec3(.33,.225,.12),vec3(.97,.86,.66),pow(clamp(g,0.,1.),.8));}
vec3 street(vec2 q){
  vec2 u=fit(zoom(q,vec2(.35,.55),near),sA,vec2(pan,.6));
  vec3 o=texture2D(A,u).rgb;
  float soft=smoothstep(.08,.22,o.r-o.b);
  // It never stands still. It is only slow.
  u.y+=soft*(noise(vec2(u.x*26.,u.y*7.+t*.32))-.35)*.016;
  u.x+=soft*(noise(vec2(u.x*9.+4.,u.y*9.+t*.2))-.5)*.005;
  float floor_=smoothstep(.36,.18,u.y)*smoothstep(.36,.44,u.x);
  u.y+=floor_*.004*sin(u.y*190.+t*1.5+3.*noise(u*vec2(12.,30.)));
  o=texture2D(A,u).rgb;
  o=mix(o,beige(o),bland);
  return mix(o,vec3(.88,.76,.56),flat_);
}
// How bright the sand is along one line of the photograph, left and right of the pencil.
vec3 row(float y){return (texture2D(C,vec2(.05,y)).rgb+texture2D(C,vec2(.09,y)).rgb+texture2D(C,vec2(.12,y)).rgb+texture2D(C,vec2(.89,y)).rgb+texture2D(C,vec2(.92,y)).rgb+texture2D(C,vec2(.96,y)).rgb)/6.;}
vec3 desert(vec2 q){
  vec2 u=abs(fit(zoom(q+slide,at,near),sC,vec2(.5)));
  u.x=1.-abs(1.-u.x);
  vec3 o=texture2D(C,u).rgb;
  vec2 p0=vec2(${pen.x},${pen.y}),e=abs(u-p0)/vec2(.335,.122);
  // The sand from further down is darker there.
  vec3 sand=texture2D(C,u-vec2(0.,.215)).rgb*mix(vec3(1.19,1.2,1.24),vec3(1.05,1.05,1.06),smoothstep(-.122,.122,u.y-p0.y));
  o=mix(o,sand,smoothstep(1.,.86,max(e.x,e.y)));
  vec2 away=(u-place)*vec2(1.5,1.);
  float d=length((u-lens)*vec2(1.5,1.)),r=.105*open_;
  float in_=max(smoothstep(r,r*.82,d),found);
  vec2 w=(u-place)/${pen.k}+p0;
  // Only the pencil itself comes along, cut out along its edges. Of the sand around it only the shadow.
  vec2 c=vec2((w.x-.145)*2000.,(.49-w.y)*3000.);
  float under=dot(c-vec2(370.,656.),vec2(.259,.966));
  float rim=max(max(dot(c-vec2(180.,622.),vec2(-.655,-.756)),dot(c-vec2(360.,466.),vec2(-.248,-.969))),max(under,dot(c-vec2(180.,630.),vec2(-.135,.991))));
  rim=max(rim,max(c.x-1227.,dot(c-vec2(1205.,258.),vec2(.877,-.48))));
  float here=smoothstep(2.,-4.,rim);
  vec3 lies=texture2D(C,w).rgb;
  float shade=smoothstep(.72,.42,dot(lies,vec3(.33))/dot(row(w.y),vec3(.33)))*smoothstep(95.,55.,under)*smoothstep(-20.,-5.,under)*smoothstep(185.,215.,c.x)*smoothstep(1330.,1300.,c.x);
  o*=1.-.62*shade*in_;
  o=mix(o,lies,here*in_);
  vec3 plain=mix(beige(o),vec3(.87,.75,.55),.42);
  // Crumbs of colour, the more the closer it lies.
  vec2 g=u*vec2(390.,260.),mid=fract(g)-.5;
  g=floor(g);
  float grain=step(1.-.13*exp(-dot(away,away)*26.),hash(g))*step(u.y,.55)*smoothstep(.45,.25,length(mid))*(1.-found*.75);
  vec3 real=mix(o*1.04,mix(vec3(.86,.05,.42),vec3(.12,.42,.80),step(.75,hash(g+3.))),grain*(1.-here)*.9);
  o=mix(plain,real,in_);
  o+=vec3(1.,.95,.82)*.42*smoothstep(.0065,.0,abs(d-r))*open_*(1.-found);
  return mix(o,vec3(.88,.76,.56),flat_);
}
vec3 room(vec2 q){
  vec2 u=fit(zoom(q,vec2(.5,.5),near),sB,vec2(pan,.64));
  float man=smoothstep(.20,.24,u.x)*smoothstep(.52,.46,u.x)*smoothstep(.0,.5,u.y);
  u.y+=man*.0016*sin(t*1.2);
  vec3 o=texture2D(B,u).rgb;
  // It is catching.
  float knot=abs(u.x-.3655)-mix(.0125,.0085,smoothstep(.36,.52,u.y))-.002*noise(u*60.);
  float in_=smoothstep(.0025,-.0015,knot)*smoothstep(.337,.352,u.y)*smoothstep(.538,.530,u.y);
  float edge=smoothstep(0.,.05,tie*.26-(.54-u.y)+.02*noise(u*40.));
  float g=dot(o,vec3(.33));
  o=mix(o,vec3(.12,.40,.78)*(.25+g*1.35),in_*edge);
  return mix(o,vec3(.88,.76,.56),flat_);
}
vec3 look(vec2 q){
  vec3 o=part<.5?street(q):part<1.5?desert(q):room(q);
  vec2 v=q-.5;
  return o*light*(1.-dot(v,v)*.25);
}`

/** What hangs down from the top of the window. */
function drops() {
  const w = innerWidth
  let d = 'M-20 0'
  let shine = ''
  for (let x = -14; x < w + 20;) {
    const r = 17 + Math.random() * 17
    const h = 34 + Math.random() ** 2 * 170
    const gap = 8 + Math.random() * 12
    d += `V${h - r}a${r} ${r} 0 0 0 ${2 * r} 0V${gap + 14}a${gap} ${gap} 0 0 1 ${2 * gap} 0`
    shine += `M${x - 6 + r * 0.55} ${Math.max(20, h - r * 2.4)}v${r * 1.2}`
    x += 2 * r + 2 * gap
  }
  return `<svg width="${w + 60}" height="230" aria-hidden="true"><path fill="#dfc38f" d="${d}V0z"/><path stroke="#f7e6c1" stroke-width="7" stroke-linecap="round" fill="none" d="${shine}"/></svg>`
}

/** The real page gets a little milder with every portion. */
async function page(root: HTMLElement) {
  const veil = html(`<div class="ko-veil"><i class="ko-mild"></i><div class="ko-pour"><i></i>${drops()}</div></div>`)
  root.append(veil)
  const { el, line, button } = ask(root)
  el.classList.add('ko-ask')
  const say = [
    [tr('Ich esse nur noch meine eigenen Bilder. Sehr bekömmlich.', 'I only eat my own pictures now. Very easy to digest.'), tr('Noch 1 Portion', '1 more portion')],
    [tr('Ich esse nur noch meine eigenen. Sehr.', 'I only eat my own now. Very.'), tr('Noch 1', '1 more')],
    [tr('Ich esse nur noch.', 'I only eat now.'), tr('Noch', 'More')],
    [tr('Mh.', 'Mh.'), '&nbsp;'],
  ]
  for (const [n, [text, label]] of say.entries()) {
    line.innerHTML = `<b>${n < 3 ? 'Kai' : '&nbsp;'}</b>${text}`
    button.innerHTML = label
    await wait(n ? 500 : 900)
    await click(button)
    slurp()
    veil.style.setProperty('--k', String([0.35, 0.65, 0.88, 1][n]))
    el.style.setProperty('--k', String([0.12, 0.75, 0.9, 1][n]))
    el.classList.toggle('ko-pale', n > 0)
    document.body.classList.add('ko-mum' + n)
    if (n > 1) void sfx('pudding', 0.7)
    await wait(1000)
  }
  el.classList.add('ko-gone')
  await wait(500)
  burp()
  veil.classList.add('ko-all')
  await wait(2300)
  document.body.classList.remove('ko-mum0', 'ko-mum1', 'ko-mum2', 'ko-mum3')
  document.body.classList.add('en-on')
  return veil
}

export async function play(root: HTMLElement) {
  const veil = await page(root)
  const s = stage(root, 'ko')
  const small = phone()
  const u = { part: 0, pan: small ? 0.3 : 0.5, near: 1.02, light: 1, bland: 0, flat_: 1, at: [0.5, 0.5], slide: [0, 0], place: [0.7, 0.28], lens: [0.5, 0.7], open_: 0, found: 0, tie: 0 }
  const g = glass(s.view, [1, 2, 3].map((n) => picture('kollaps', n)), pudding, u)
  const plain = (to: number, ms: number) => {
    const from = u.flat_
    return during(ms, (p) => (u.flat_ = from + (to - from) * smooth(p)))
  }
  await g.ready
  veil.remove()

  // ---------------------------------------------------------------- people who have run out of words
  const [a, b] = [{ name: tr('Mann', 'Man') }, { name: tr('Frau', 'Woman') }]
  const blot = (n: number) => `<i class="ko-blot" style="width:${n}em"></i>`
  void plain(0, 1800)
  void during(15000, (p) => (u.near = 1.02 + 0.2 * smooth(p)))
  if (small) void during(15000, (p) => (u.pan = 0.3 + 0.1 * smooth(p)))
  await wait(2300)
  await s.say(a, tr(`Guten ${blot(3)}.`, `Good ${blot(3.4)}.`), '', 250)
  void during(7000, (p) => (u.bland = smooth(p)))
  await s.say(b, tr(`Guten ${blot(3)}. Wie war Ihr ${blot(4)}?`, `Good ${blot(3.4)}. How was your ${blot(4)}?`), '', 350)
  await s.say(a, tr('Beige.', 'Beige.'), '', 700)
  await s.say(b, tr(`${blot(2)} auch.`, `${blot(2)} too.`), '', 500)
  await plain(1, 1500)

  // ---------------------------------------------------------------- one colour is left
  const ky = Math.min(1, (s.view.clientHeight * 1.5) / s.view.clientWidth)
  const kx = Math.min(1, s.view.clientWidth / s.view.clientHeight / 1.5)
  Object.assign(u, { part: 1, near: 1, pan: 0.5, place: [0.5 + (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.12) * kx, 0.5 - ky * (0.24 + Math.random() * 0.1)] })
  const p = pointer(s.view, 0.5, 0.75)
  const how = small ? tr('Such mit dem Finger die letzte Farbe', 'Search for the last colour with your finger') : tr('Such mit der Maus die letzte Farbe', 'Search for the last colour with the mouse')
  s.cue(how)
  s.view.style.cursor = 'none'
  void plain(0, 1300)
  void during(900, (k) => (u.open_ = smooth(k)))
  let [near, beat, time] = [0, 0, 0]
  await frames((dt) => {
    time += dt
    const at = spot(s.view, p.x, Math.min(1, p.y + (small ? 0.06 : 0)), 0.5)
    u.lens = [ease(u.lens[0], at[0], dt, 11), ease(u.lens[1], at[1], dt, 11)]
    const away = Math.hypot((u.lens[0] - u.place[0]) * 1.5, u.lens[1] - u.place[1])
    // The heart beats faster the closer you are.
    beat += dt * (0.5 + 3.2 * Math.max(0, 1 - away / 0.6) ** 2)
    if (beat > 1) ((beat = 0), away < 0.6 && drum(0))
    if (p.moved > 0.2) s.cue(away < 0.1 ? tr('Da!', 'There!') : away < 0.25 ? tr('Heiß', 'Hot') : away < 0.42 ? tr('Warm', 'Warm') : away < 0.75 ? tr('Lauwarm', 'Lukewarm') : tr('Beige', 'Beige'))
    // Nobody has to look for ever.
    if (time > 30) u.open_ = Math.min(4, u.open_ + dt * 0.2)
    near = away < 0.075 || u.open_ > 3 ? near + dt : 0
    return near > 0.55
  })
  s.view.style.cursor = ''
  s.cue('')
  ready()
  u.at = [(u.place[0] - 0.5) / kx + 0.5, (u.place[1] - 0.5) / ky + 0.5]
  const goal = [u.at[0] - 0.5, u.at[1] - 0.5]
  await during(1900, (k) => {
    const e = smooth(k)
    u.found = e
    u.near = 1 + 2 * e
    u.slide = [goal[0] * e, goal[1] * e]
  })
  await wait(500)
  await s.pick(tr('Aufheben', 'Pick it up'))
  plop(4)
  await plain(1, 900)

  // ---------------------------------------------------------------- the only thing on this wall
  const pan = small ? 0.66 : 0.5
  Object.assign(u, { part: 2, near: 1, pan })
  const sheet = html<HTMLCanvasElement>('<canvas class="ko-sheet" width="1000" height="780"></canvas>')
  s.view.append(sheet)
  void frames(() => {
    // The canvas hangs exactly in the frame of the photograph.
    const [x, y] = [(0.488 - u.pan) / kx + 0.5, (1 - 0.066 - Math.min(0.64, 1 - ky / 2)) / ky]
    sheet.style.cssText = `left:${(x - 0.5) * u.near * 100 + 50}%;top:${50 - y * u.near * 100}%;width:${(0.374 / kx) * u.near * 100}%;height:${(0.44 / ky) * u.near * 100}%;opacity:${1 - u.flat_}`
    return !sheet.isConnected
  })
  void plain(0, 1500)
  await wait(1700)
  s.cue(tr('Mal irgendwas in den Rahmen', 'Draw anything in the frame'))
  await draw(sheet, s)
  keep({ drawing: print(sheet) })
  s.cue('')
  await wait(900)
  if (small) await during(1500, (k) => (u.pan = pan - 0.2 * smooth(k)))
  const he = { name: tr('Mann', 'Man') }
  await wait(1500)
  await s.say(he, 'Hm.', '', 1700)
  await s.say(he, tr('Gibt es das auch in Beige?', 'Do you have that in beige?'), 'kollaps-1', 900)
  const no = await s.pick(tr('Nein', 'No'), tr('Ja', 'Yes'))
  if (no) {
    // Whoever says yes gets what he asked for.
    slurp()
    await anim(sheet, [{ filter: 'none' }, { filter: 'sepia(1) saturate(.6) brightness(1.75) contrast(.4)' }], 2600)
    await wait(700)
    await s.say(he, tr('Perfekt.', 'Perfect.'), '', 1800)
  } else {
    await wait(700)
    await s.say(he, tr('Schade.', 'Pity.'), '', 1500)
    void during(3800, (k) => (u.tie = smooth(k)))
    await wait(1300)
    heart()
    await wait(4200)
  }
  sheet.remove()
  await s.dark(1500)
  s.el.remove()
}

/** A pencil line, and a button as soon as there is something. */
async function draw(c: HTMLCanvasElement, s: ReturnType<typeof stage>) {
  const g = c.getContext('2d')!
  g.strokeStyle = '#2368b8'
  g.lineCap = g.lineJoin = 'round'
  let last: [number, number] | undefined
  let way = 0
  const at = (e: PointerEvent): [number, number] => {
    const r = c.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height]
  }
  const line = (x: [number, number]) => {
    // Lead on a rough wall: several thin lines, none of them quite covers.
    for (let i = 0; i < 4; i++) {
      const off = () => (Math.random() - 0.5) * 6
      g.globalAlpha = 0.35 + Math.random() * 0.35
      g.lineWidth = 3 + Math.random() * 5
      g.beginPath()
      g.moveTo(last![0] + off(), last![1] + off())
      g.lineTo(x[0] + off(), x[1] + off())
      g.stroke()
    }
    way += Math.hypot(x[0] - last![0], x[1] - last![1])
    last = x
  }
  c.onpointerdown = (e) => {
    e.preventDefault()
    c.setPointerCapture(e.pointerId)
    last = at(e)
    line([last[0] + 1, last[1] + 1])
    toss()
  }
  c.onpointermove = (e) => last && line(at(e))
  c.onpointerup = c.onpointercancel = () => (last = undefined)
  let time = 0
  await frames((dt) => ((time += dt), way > 500 || time > 25))
  s.cue('')
  await s.pick(tr('Fertig', 'Done'))
  c.onpointerdown = c.onpointermove = null
}
function print(c: HTMLCanvasElement) {
  const p = document.createElement('canvas')
  p.width = p.height = 480
  const g = p.getContext('2d')!
  g.fillStyle = '#d9bd8c'
  g.fillRect(0, 0, 480, 480)
  g.drawImage(c, 0, 53, 480, 374)
  return p.toDataURL('image/webp', 0.85)
}
