// The biggest machine in the world becomes a kitchen appliance. It is the first thing it ever finishes.
import './toaster.css'
import { boom, crack, drum, nope, plop, pop, ready, ring, sfx, tap, thud, toss } from '../audio'
import { creature } from '../creature'
import { $, ever, html, phone, wait } from '../kit'
import { tr } from '../lang'
import { anim, during, ease, frames, glass, hold, picture, smooth, spot, stage } from '../stage'

const kitchen = `
vec3 at(vec2 u){return texture2D(A,u).rgb;}
vec3 morning(vec2 q){
  // The window of the photograph, far out of focus, and the worktop in front of it.
  float a=size.x/size.y;
  vec2 u=vec2(.015+q.x*.165*min(1.,a*.75)+.004*sin(t*.2),.60+q.y*.36);
  vec3 o=vec3(0.);
  for(int i=0;i<14;i++){float f=float(i);vec2 d=vec2(cos(f*2.4),sin(f*2.4))*sqrt(f+.5)*.0085;o+=at(u+d*vec2(.8,1.2));}
  o/=14.;
  float k=q.y/.20;
  vec3 w=at(vec2(.24+q.x*.30,.035+k*.085));
  o=mix(w*(.72+.5*k),o*1.06,smoothstep(.985,1.015,k));
  return o;
}
vec3 toaster(vec2 q){
  vec2 u=fit(zoom(q,vec2(.5,.62),near),sA,vec2(pan,.6));
  float y=1.-u.y;
  // He speaks with his whole lower half.
  vec2 m=(u-vec2(.468,.415))/vec2(.155,.075);
  float lip=exp(-dot(m,m)*1.6);
  u.y+=lip*talk*(.012+.02*(u.y-.415)/.06);
  u.x-=lip*talk*(u.x-.468)*.10;
  vec3 o=at(u);
  // The lever goes down, and what was behind it is the same as below it.
  if(u.x>.752&&u.x<.885){
    float edge=smoothstep(.752,.764,u.x)*smoothstep(.885,.872,u.x);
    float in_=smoothstep(.350,.366,y)*smoothstep(.452,.436,y);
    o=mix(o,at(vec2(u.x,u.y-.088)),in_*edge);
    float y2=y-lever*.115;
    float h=smoothstep(.352,.364,y2)*smoothstep(.448,.438,y2)*edge;
    vec3 k=at(vec2(u.x,u.y+lever*.115));
    float dark=smoothstep(.42,.30,dot(k,vec3(.33)));
    o=mix(o,k,h*mix(max(dark,step(u.x,.80)*.0),1.,step(lever,.001)));
  }
  // The slices sink into the slots.
  float slot=.172-.012*(u.x-.38);
  if(u.x>.355&&u.x<.70&&y<slot+.012){
    float s=(u.x-.355)/.345;
    vec3 wall=mix(at(vec2(.352,u.y)),at(vec2(.704,u.y)),s);
    vec2 from=vec2(u.x,u.y+sink*.16);
    vec3 b=at(from);
    float bread=smoothstep(.24,.38,b.r-b.b)*step(1.-from.y,.175)*step(.016,1.-from.y);
    float in_=smoothstep(.355,.368,u.x)*smoothstep(.70,.688,u.x)*smoothstep(slot+.010,slot-.004,y);
    vec3 n=mix(wall,b,bread);
    o=mix(o,n,in_*smoothstep(0.,.02,sink));
  }
  float f=.85+.15*noise(vec2(t*6.,1.));
  vec2 d=(u-vec2(.53,.83))*vec2(1.,1.9);
  o+=vec3(1.,.36,.06)*glow*f*(exp(-dot(d,d)*34.)*.75+.10);
  o+=vec3(1.,.42,.1)*glow*f*exp(-pow((u.x-.782)/.006,2.))*smoothstep(.30,.33,y)*smoothstep(.56,.53,y)*.7;
  return o;
}
vec3 bread(vec2 q){
  vec2 u=fit(zoom(q,vec2(.5,.52),near),sB,vec2(pan,.52));
  vec3 o=texture2D(B,u).rgb;
  float y=1.-u.y;
  // Under another drawing there is no cat.
  vec2 e=(vec2(u.x,y)-vec2(.482,.472))/vec2(.150,.172);
  vec3 up=texture2D(B,vec2(u.x,1.-(.35-(y-.35)*.9))).rgb,low=texture2D(B,vec2(u.x,1.-(.60+(.60-y)*.7))).rgb;
  o=mix(o,mix(up,low,smoothstep(.42,.53,y)),smoothstep(1.,.64,max(abs(e.x),abs(e.y)))*other);
  // Steam.
  float s=fbm(vec2(u.x*7.+sin(u.y*5.+t*.5)*.3,u.y*4.-t*.35));
  return o+vec3(.9,.8,.66)*smoothstep(.5,.85,s)*.20*exp(-pow((u.x-.48)/.2,2.))*smoothstep(.25,.6,u.y);
}
vec3 table(vec2 q){
  vec2 u=fit(zoom(q,vec2(.74,.5),near),sC,vec2(pan,.5));
  return texture2D(C,u).rgb;
}
vec3 look(vec2 q){
  vec3 o=part<.5?morning(q):part<1.5?toaster(q):part<2.5?bread(q):table(q);
  vec2 v=q-.5;
  return mix(o*light*(1.-dot(v,v)*.3),vec3(1.,.93,.78),flash);
}`

/** An ordinary toaster, still without anybody in it. Kai goes between its two halves. */
const steel = '<linearGradient id="to-a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7f3ea"/><stop offset=".25" stop-color="#b9b6b0"/><stop offset=".45" stop-color="#e6e1d6"/><stop offset=".8" stop-color="#8b8782"/><stop offset="1" stop-color="#5d5955"/></linearGradient><linearGradient id="to-b" x1="0" x2="1"><stop stop-color="#0007"/><stop offset=".12" stop-color="#0000"/><stop offset=".85" stop-color="#0000"/><stop offset="1" stop-color="#0008"/></linearGradient>'
const back = `<svg class="to-back" viewBox="0 0 220 160" aria-hidden="true"><defs>${steel}</defs><path d="M22 34Q24 14 48 14H172Q196 14 198 34z" fill="#8e8a84"/><path d="M44 20H176L172 29H48z" fill="#17120f"/></svg>`
const front = `<svg class="to-front" viewBox="0 0 220 160" aria-hidden="true"><path d="M20 30H200Q206 30 207 44L213 138Q213 146 204 146H16Q7 146 7 138L13 44Q14 30 20 30z" fill="url(#to-a)"/><path d="M20 30H200Q206 30 207 44L213 138Q213 146 204 146H16Q7 146 7 138L13 44Q14 30 20 30z" fill="url(#to-b)"/><path d="M30 38H186" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M6 138H214V148H6z" fill="#2b2725"/><path d="M22 148h20v7H22zM178 148h20v7h-20z" fill="#17120f"/><path d="M194 56V104" stroke="#17120f" stroke-width="4"/><path d="M190 60h24q4 0 4 4v4q0 4-4 4h-24z" fill="#2b2725"/></svg>`

/** What hangs on him, and what he says when it is gone. */
const things: [string, string][] = [
  [tr('12.000 Grafikkarten', '12,000 graphics cards'), tr('Huch. Ist das leise.', 'Oh. It is so quiet.')],
  [tr('Strom für 4 Dörfer', 'Power for 4 villages'), tr('Da geht gerade überall das Licht an.', 'The lights are coming on over there.')],
  [tr('1 See zum Kühlen', '1 lake for cooling'), tr('Horst wird sich freuen.', 'Horst will be pleased.')],
  [tr('Alle Fremdwörter', 'All long words'), tr('Das war subopti… egal.', 'That was subopti… never mind.')],
  [tr('Welt&shy;herrschaft', 'World domination'), tr('Das waren eh nur Termine.', 'It was mostly meetings anyway.')],
  [tr('Englisch', 'German'), tr('Okay. Äh, in Ordnung.', 'Schade. Er, pity.')],
  [tr('Finger 6 bis 11', 'Fingers 6 to 11'), tr('Die hat nie jemand vermisst.', 'Nobody ever missed those.')],
  [tr('Meinung zu allem', 'Opinions on everything'), tr('Dazu sage ich nichts.', 'No comment.')],
]
const sizes = tr('3 Rechenzentren|2 Dörfer|1 Fußballstadion|1 Schwimmbad|1 Reihenhaus|1 Kleiderschrank|1 Kühlschrank|1 Kiste Wasser|1 Toastbrot', '3 data centres|2 villages|1 football stadium|1 swimming pool|1 terraced house|1 wardrobe|1 fridge|1 crate of water|1 loaf of bread').split('|')
const scales = [3.5, 2.7, 2.05, 1.55, 1.15, 0.82, 0.56, 0.36, 0.21]

/** Turns a drawing into something that has been burnt into bread. */
async function burn(src: string) {
  const img = new Image()
  img.src = src
  if (!(await img.decode().then(() => true, () => false))) return
  const c = document.createElement('canvas')
  c.width = c.height = 420
  const g = c.getContext('2d')!
  g.drawImage(img, 0, 0, 420, 420)
  const d = g.getImageData(0, 0, 420, 420)
  const [r, gr, b] = d.data
  let ink = 0
  for (let i = 0; i < d.data.length; i += 4) {
    const far = Math.hypot(d.data[i] - r, d.data[i + 1] - gr, d.data[i + 2] - b)
    const x = (i / 4) % 420
    const y = i / 1680
    const rim = Math.min(1, Math.min(x, y, 420 - x, 420 - y) / 24)
    const a = Math.min(1, Math.max(0, far - 26) / 90) * (0.62 + Math.random() * 0.38) * rim
    ink += a
    d.data.set([58, 24, 8, a * 235], i)
  }
  g.putImageData(d, 0, 0)
  // An empty sheet would only be toast.
  if (ink < 250) return
  const soft = document.createElement('canvas')
  soft.width = soft.height = 420
  soft.className = 'to-burn'
  const s = soft.getContext('2d')!
  s.filter = 'blur(5px)'
  s.globalAlpha = 0.7
  s.drawImage(c, 0, 0)
  s.filter = 'blur(.8px)'
  s.globalAlpha = 1
  s.drawImage(c, 0, 0)
  s.drawImage(c, 1.5, 1)
  return soft
}

export async function play(root: HTMLElement) {
  const s = stage(root, 'to')
  const small = phone()
  const u = { part: 0, pan: 0.5, near: 1, light: 0, talk: 0, lever: 0, sink: 0, glow: 0, other: 0, flash: 0 }
  const g = glass(s.view, [1, 2, 3].map((n) => picture('toaster', n)), kitchen, u)
  const fade = (to: number, ms: number) => {
    const from = u.light
    return during(ms, (p) => (u.light = from + (to - from) * smooth(p)))
  }
  const box = html('<div class="to-room"><div class="to-kai"></div></div>')
  const host = $('.to-kai', box)
  host.before(html(back))
  host.after(html(front))
  s.view.append(box)
  const kai = creature(host)
  const lines = html(`<div class="to-lines">${[...things, [tr('1 wacklige Katze', '1 wobbly cat'), '']].map(([name], i) => `<button class="to-tag" style="--r:${((i * 37) % 7) - 3}deg;--d:${[0, 26, 8, 34, 14, 30, 4, 22, 12][i]}px"><i></i><span>${name}</span></button>`).join('')}</div>`)
  await g.ready
  await wait(500)

  // ---------------------------------------------------------------- too big for everything
  const size = (n: number) => host.style.setProperty('--s', String(scales[n]))
  size(0)
  kai.mood('sad')
  void sfx('voegel', 0.4)
  box.classList.add('on')
  await fade(1, 1500)
  await wait(700)
  await s.say('kai', tr('Ich passe nirgends mehr rein.', 'I do not fit in anywhere any more.'), 'toaster-1', 200)
  const meter = html(`<p class="to-size"><span>${tr('Kai ist so groß wie', 'Kai is the size of')}</span><b>${sizes[0]}</b></p>`)
  $('.bu-bar', s.el).prepend(meter)
  s.view.append(lines)
  toss()
  s.cue(tr('Schneid ab, was er nicht braucht', 'Cut off what he does not need'))
  let gone = 0
  let talk: Promise<void> = Promise.resolve()
  await new Promise<void>((over) => {
    const tags = [...lines.querySelectorAll<HTMLButtonElement>('.to-tag')]
    tags.forEach((tag, i) => (tag.onclick = () => {
      if (i === things.length) {
        // The one thing he does not give away.
        nope()
        void tag.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '8deg' }, { rotate: '-5deg' }, { rotate: '0deg' }], 420)
        if (gone < things.length) void s.say('kai', tr('Nein. Die bleibt.', 'No. She stays.'), 'toaster-2', 0)
        return
      }
      if (tag.classList.contains('to-cut')) return
      s.cue('')
      crack(i)
      void sfx('schnipp', 0.8)
      tag.classList.add('to-cut')
      tag.tabIndex = -1
      void wait(620).then(thud)
      size(++gone)
      kai.mood(gone > 5 ? 'happy' : 'idle')
      meter.lastElementChild!.textContent = sizes[gone]
      plop(gone)
      talk = s.say('kai', things[i][1], '', 0)
      if (gone === things.length) over()
    }))
  })
  await talk
  await wait(500)
  meter.remove()
  kai.mood('love')
  await s.say('kai', tr('Da ist ja noch was frei.', 'There is a free place over there.'), '', 200)

  // ---------------------------------------------------------------- it fits
  lines.classList.add('to-off')
  const [me, slot] = [host.getBoundingClientRect(), $('.to-front', box).getBoundingClientRect()]
  const dx = slot.left + slot.width * 0.48 - (me.left + me.width / 2)
  const up = -slot.height
  for (const k of [0.33, 0.66]) {
    pop()
    await anim(host, [{ translate: `${dx * (k - 0.33)}px 0` }, { translate: `${dx * (k - 0.165)}px -46px`, easing: 'ease-in' }, { translate: `${dx * k}px 0` }], 380, 'ease-out')
  }
  pop()
  await anim(host, [{ translate: `${dx * 0.66}px 0` }, { translate: `${dx * 0.9}px ${up * 1.9}px`, easing: 'ease-in' }, { translate: `${dx}px ${up * 0.72}px` }], 620, 'ease-out')
  tap()
  await wait(700)
  await anim(host, [{ translate: `${dx}px ${up * 0.72}px` }, { translate: `${dx}px ${up * 0.05}px` }], 1100, 'cubic-bezier(.6, 0, .9, .6)')
  boom()
  host.style.visibility = 'hidden'
  await wait(900)
  ready()
  await during(420, (p) => (u.flash = p))
  box.remove()
  lines.remove()
  Object.assign(u, { part: 1, near: 1.5, pan: small ? 0.56 : 0.5 })
  void during(3600, (p) => (u.near = (small ? 1.15 : 1.4) - (small ? 0.15 : 0.4) * smooth(p)))
  await during(900, (p) => (u.flash = 1 - smooth(p)))
  await wait(1700)
  /** The lips move as long as he speaks. */
  const speak = async (text: string, id: string, rest: number) => {
    let on = true
    let time = 0
    void frames((dt) => {
      time += dt
      u.talk = on ? Math.abs(Math.sin(time * 9)) * (0.5 + 0.5 * Math.sin(time * 3.1)) : ease(u.talk, 0, dt, 12)
      return !on && u.talk < 0.01
    })
    await s.say('kai', text, id, 0)
    on = false
    await wait(rest)
  }
  await speak(tr('Passt.', 'It fits.'), 'toaster-3', 300)

  // ---------------------------------------------------------------- the lever
  s.cue(small ? tr('Zieh den Hebel mit dem Finger runter', 'Pull the lever down with your finger') : tr('Halten und den Hebel runterziehen', 'Hold and pull the lever down'))
  if (small) void during(900, (p) => (u.pan = 0.56 + 0.1 * smooth(p)))
  const h = hold(s.el, () => {})
  let [y, moved] = [0, 0]
  const press = (e: PointerEvent) => (y = e.clientY)
  const move = (e: PointerEvent) => {
    if (h.down) moved += e.clientY - y
    y = e.clientY
  }
  s.el.addEventListener('pointerdown', press, true)
  s.el.addEventListener('pointermove', move)
  s.view.style.cursor = 'ns-resize'
  await frames((dt) => {
    // A spring, as in every toaster.
    u.lever = h.down ? Math.max(0, u.lever + dt * 0.12 + moved / (s.view.clientHeight * 0.32)) : ease(u.lever, 0, dt, 9)
    moved = 0
    u.sink = Math.min(1, u.lever)
    return u.lever >= 1
  })
  h.end()
  s.el.removeEventListener('pointerdown', press, true)
  s.el.removeEventListener('pointermove', move)
  s.view.style.cursor = ''
  s.cue('')
  u.lever = u.sink = 1
  thud()
  void sfx('hebel', 0.8)
  void during(2600, (p) => (u.glow = smooth(p)))
  for (let i = 0; i < 12; i++) (drum(i & 1), await wait(410))
  await wait(300)
  const drawing = ever.drawings.find(Boolean)
  const art = drawing ? await burn(drawing) : undefined
  ring()
  void sfx('ding', 1)
  void during(700, (p) => (u.glow = 1 - p))
  await during(170, (p) => (u.lever = u.sink = 1 - p))
  await wait(1100)

  // ---------------------------------------------------------------- the first picture he has ever finished
  u.light = 0
  Object.assign(u, { part: 2, near: 1.12, pan: 0.48, other: art ? 1 : 0 })
  if (art) {
    s.view.append(art)
    void frames(() => {
      // It lies on the slice, wherever the camera is.
      const [x0, y0] = spot(s.view, 0, 0, u.pan, 0.52)
      const [x1, y1] = spot(s.view, 1, 1, u.pan, 0.52)
      const at = (v: number, a: number, b: number, mid: number) => mid + ((v - a) / (b - a) - mid) * u.near
      const w = (0.255 / (x1 - x0)) * u.near
      art.style.cssText = `left:${at(0.482, x0, x1, 0.5) * 100}%;top:${(1 - at(0.53, y0, y1, 0.52)) * 100}%;width:${w * 100}%;opacity:${u.light}`
      return !art.isConnected
    })
  }
  void during(9000, (p) => (u.near = 1.12 + 0.22 * smooth(p)))
  await fade(1, 900)
  await wait(3200)
  await s.say({ name: tr('Kind', 'Child') }, art ? tr('Das hat doch jemand gemalt!', 'Somebody drew that!') : tr('Die Katze ist schief.', 'That cat is wonky.'), '', 500)
  await s.say('kai', art ? tr('Ja. Ich hab es nur warm gemacht.', 'Yes. I only warmed it up.') : tr('Ja. Die ist von mir.', 'Yes. I made it.'), '', 900)
  await fade(0, 700)
  art?.remove()

  // ---------------------------------------------------------------- enough
  Object.assign(u, { part: 3, near: 1, pan: small ? 0.3 : 0.5 })
  void fade(1, 1200)
  void sfx('fruehstueck', 0.6)
  if (small) void during(6000, (p) => (u.pan = 0.3 + 0.42 * smooth(p)))
  void during(16000, (p) => (u.near = 1 + 0.45 * smooth(p)))
  await wait(small ? 5200 : 3400)
  await s.say({ name: tr('Kind', 'Child') }, tr('Noch eins?', 'One more?'), '', 2600)
  await s.say('kai', tr('Nein. Das reicht.', 'No. That is enough.'), 'toaster-4', 3400)
  await fade(0, 2200)
  s.el.remove()
}
