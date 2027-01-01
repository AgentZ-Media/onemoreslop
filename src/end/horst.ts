// Gone fishing. The one place in this game where nothing is made.
import './horst.css'
import { drum, plop, sfx, thud, toss } from '../audio'
import { creature } from '../creature'
import { $, everybody, html, phone, wait } from '../kit'
import { tr } from '../lang'
import { count, during, ease, frames, glass, hold, picture, smooth, stage } from '../stage'

/** Four views on one sheet: the two chairs, the water from the chair, Detlef, and everybody. */
const water = `
vec3 chairs(vec2 q){
  vec2 u=fit(zoom(q,vec2(.62,.5),near),sA,vec2(pan,.5));
  float w=smoothstep(.592,.575,u.y)*smoothstep(.25,.33,u.y)*smoothstep(.40,.47,u.x)*(1.-smoothstep(.62,.64,u.x)*smoothstep(.55,.53,u.y));
  u.x+=w*.0022*sin(u.y*300.+t*1.6+noise(u*vec2(20.,60.)+t*.3)*5.);
  vec3 o=texture2D(A,u).rgb;
  float m=exp(-pow((u.y-.6)/.045,2.))*fbm(vec2(u.x*5.-t*.05,u.y*16.+t*.02))*smoothstep(.26,.42,u.x);
  return mix(o,vec3(.93,.70,.70),m*.62*(1.-smoothstep(.62,.66,u.x)*smoothstep(.56,.54,u.y)));
}
vec3 sky(vec2 q,float hz){
  float a=size.x/size.y;
  float k=a>1.1?.41:.41*a;
  vec2 u=vec2(.79+(q.x-.5)*k,.592+(q.y-hz)*k/a*1.5);
  u=clamp(u,vec2(.0,.594),vec2(1.,.985));
  vec3 o=texture2D(A,u).rgb;
  float m=exp(-pow((q.y-hz)/.05,2.))*fbm(vec2(q.x*5.-t*.04,q.y*9.));
  return mix(o,vec3(.95,.74,.72),m*.7);
}
vec3 lake(vec2 q){
  float hz=.60,a=size.x/size.y;
  vec3 o;
  if(q.y>hz)o=sky(q,hz);
  else{
    float d=(hz-q.y)/hz,z=1./(d+.045);
    vec2 g=vec2((q.x-.5)*a*z*1.4,z*2.6);
    vec2 n=vec2(noise(g*vec2(1.,2.2)+vec2(t*.16,t*.5)),noise(g*vec2(2.1,4.)+vec2(-t*.22,t*.7)))-.5;
    vec2 e=(q-spot)*vec2(a,1.)*vec2(1.,2.9);
    float r=length(e),h=0.;
    for(int i=0;i<4;i++){float age=i==0?rings.x:i==1?rings.y:i==2?rings.z:rings.w;if(age>0.&&age<5.){float f=r-age*.13;h+=sin(f*95.)*exp(-f*f*260.)*exp(-age*.85);}}
    n+=h*normalize(e+1e-4)*1.6;
    vec2 m=vec2(q.x+n.x*.05*d,hz+(hz-q.y)*.62+n.y*.13*d+.004);
    o=sky(m,hz);
    vec3 deep=vec3(.10,.095,.085);
    o=mix(o*mix(vec3(.93,.90,.92),vec3(.62,.60,.62),d),deep,smoothstep(.2,1.1,d)*.62);
    // Something large comes up below the float.
    float s=length((q-spot+vec2(.0,.035))*vec2(a*.8,2.6))-.34*shape;
    o=mix(o,deep*.55,smoothstep(.10,-.12,s)*.8*step(.01,shape));
    o+=max(0.,h)*.16*vec3(1.,.8,.75);
  }
  return o;
}
vec3 carp(vec2 q){
  vec2 u=fit(zoom(q,vec2(.72,.6),near),sB,vec2(pan,.5));
  float w=smoothstep(.72,.70,u.y)*smoothstep(.36,.44,u.x)*smoothstep(.52,.47,u.y+step(u.x,.6)*-.2);
  float f=1.-smoothstep(.75,1.,length((u-vec2(.82,.64))/vec2(.24,.19)));
  u.x+=w*.0024*sin(u.y*260.+t*1.5+noise(u*vec2(16.,50.)+t*.3)*5.);
  u.y+=f*(.004*sin(t*.8)+nod);
  u=mix(u,vec2(.82,.6)+(u-vec2(.82,.6))*(1.-.008*sin(t*.8)),f);
  vec3 o=texture2D(B,u).rgb;
  float m=exp(-pow((u.y-.73)/.05,2.))*fbm(vec2(u.x*5.-t*.05,u.y*14.))*(1.-f)*smoothstep(.28,.4,u.x);
  return mix(o,vec3(.86,.78,.62),m*.4);
}
vec3 all(vec2 q){
  vec2 u=fit(zoom(q,vec2(.55,.5),near),sC,vec2(pan,.5));
  float w=smoothstep(.71,.69,u.y)*smoothstep(.55,.62,u.x+u.y*.5-.12)*smoothstep(.3,.4,u.y);
  u.x+=w*.0016*sin(u.y*300.+t*1.3);
  vec3 o=texture2D(C,u).rgb;
  // The fog gives them back one after the other, from the shore to the horizon.
  float order=u.y/.80+.30*(fbm(u*vec2(22.,30.))-.5)+.1*(noise(u*90.)-.5);
  float on=smoothstep(order-.05,order+.07,folk*1.35-.1);
  on=max(on,smoothstep(.76,.82,u.y));
  vec3 fog=mix(vec3(.17,.13,.16),vec3(.43,.29,.36),smoothstep(.0,.8,u.y))+.05*(fbm(vec2(u.x*4.-t*.05,u.y*8.))-.5);
  return mix(fog,o,on);
}
vec3 look(vec2 q){
  vec3 o=part<.5?chairs(q):part<1.5?lake(q):part<2.5?carp(q):all(q);
  float g=dot(o,vec3(.3,.6,.1));
  o=mix(o,mix(vec3(g),o,.8)*vec3(.50,.42,.66),dusk);
  vec2 v=q-.5;
  return o*light*(1.-dot(v,v)*.5);
}`

const rod = `<svg class="ho-rod" aria-hidden="true"><path class="ho-line"/><path class="ho-pole"/><path class="ho-grip"/><g class="ho-float"><path d="M0-34v20" stroke="#ff4a1c" stroke-width="2.500"/><ellipse cy="-8" rx="6" ry="8" fill="#e8371b"/><path d="M-6-7a6 8 0 0 0 12 0z" fill="#f7f1e6"/><path d="M-3-12q1-2 3-3" stroke="#fff" stroke-width="1.500" fill="none"/></g></svg>`

export async function play(root: HTMLElement) {
  const s = stage(root, 'ho')
  const small = phone()
  const g = glass(s.view, [1, 2, 3].map((n) => picture('horst', n)), water, { part: 0, pan: small ? 0.24 : 0.5, near: 1.02, spot: [0.6, 0.36], rings: [0, 0, 0, 0], shape: 0, nod: 0, folk: 0, dusk: 0, light: 0 })
  const u = g.u
  const fade = (to: number, ms = 900) => {
    const from = u.light
    return during(ms, (p) => (u.light = from + (to - from) * smooth(p)))
  }
  let turn = 0
  const ring = () => (u.rings[turn++ % 4] = 0.001)
  void frames((dt) => {
    u.rings.forEach((x, i) => x && (u.rings[i] = x + dt))
    return !s.el.isConnected
  })

  // ---------------------------------------------------------------- he has kept a chair
  await g.ready
  await wait(1200)
  void fade(1, 3200)
  void sfx('see', 0.5)
  await wait(2600)
  if (small) void during(4200, (p) => (u.pan = 0.24 + 0.5 * smooth(p)))
  await wait(small ? 3400 : 900)
  await s.say('', tr('Neben Horst steht noch ein Stuhl.', 'There is a second chair next to Horst.'))
  await s.pick(tr('Hinsetzen', 'Sit down'))
  void during(2600, (p) => (u.near = 1.02 + 0.5 * smooth(p)))
  await fade(0, 1400)
  thud()
  void sfx('stuhl', 0.8)
  await wait(900)

  // ---------------------------------------------------------------- the water
  u.part = 1
  const gear = html<HTMLElement>(rod)
  s.view.append(gear)
  const [line, pole, grip, float] = ['.ho-line', '.ho-pole', '.ho-grip', '.ho-float'].map((x) => $(x, gear))
  gear.style.opacity = '0'
  const h = hold(s.el, () => {})
  /** bend: how much the rod is pulled. lift: how far it leans back. out: the float is on the water. */
  const f = { bend: 0, lift: 0, x: 0, y: 0, dip: 0, bob: 0, out: false, fly: 0 }
  let clock = 0
  void frames((dt) => {
    clock += dt
    if (!gear.isConnected) return true
    const [w, hh] = [s.view.clientWidth, s.view.clientHeight]
    const k = Math.min(1, w / 900) * 0.45 + 0.55
    const base = [w * (small ? 0.8 : 0.72), hh * 1.04]
    const tip = [w * (small ? 0.66 : 0.63) + f.lift * w * 0.1 - f.bend * 22 * k, hh * (0.27 - f.lift * 0.13) + f.bend * hh * 0.17]
    const mid = [base[0] - (base[0] - tip[0]) * 0.36 + f.lift * 14, base[1] + (tip[1] - base[1]) * (0.62 + f.bend * 0.1)]
    const wide = 8 * k
    pole.setAttribute('d', `M${base[0] - wide} ${base[1]}Q${mid[0] - wide * 0.45} ${mid[1]} ${tip[0]} ${tip[1]}Q${mid[0] + wide * 0.45} ${mid[1]} ${base[0] + wide} ${base[1]}z`)
    grip.setAttribute('d', `M${base[0]} ${base[1]}L${base[0] + (mid[0] - base[0]) * 0.32} ${base[1] + (mid[1] - base[1]) * 0.32}`)
    grip.style.strokeWidth = 17 * k + 'px'
    const rest = [tip[0] - 4, tip[1] + hh * 0.2]
    const goal = [u.spot[0] * w, (1 - u.spot[1]) * hh]
    const p = f.fly
    const [x, y] = f.out || p ? [rest[0] + (goal[0] - rest[0]) * p, rest[1] + (goal[1] - rest[1]) * p - Math.sin(p * Math.PI) * hh * 0.3] : rest
    const under = f.out ? f.dip * 40 + Math.sin(clock * 1.7) * 1.2 + f.bob : 0
    float.setAttribute('transform', `translate(${x} ${y + under}) scale(${(f.out ? 0.75 + (1 - u.spot[1]) * 0.5 : 0.9) * k * 1.25}) rotate(${f.out ? Math.sin(clock) * 3 : 0})`)
    // The waterline cuts the float.
    float.style.clipPath = f.out ? `inset(-60px -40px ${Math.max(-30, 2 + under / k)}px)` : ''
    float.style.opacity = f.out && f.dip > 0.95 ? '0' : '1'
    const slack = f.out ? 40 * (1 - Math.min(1, f.bend * 3)) : 0
    line.setAttribute('d', `M${tip[0]} ${tip[1]}Q${(tip[0] + x) / 2} ${(tip[1] + y) / 2 + slack} ${x} ${y - (f.out ? 24 * k * (1 - f.dip) : 34 * k)}`)
  })
  void fade(1, 2200)
  gear.style.transition = 'opacity 1.500s'
  gear.style.opacity = '1'
  await wait(1600)
  await s.say('horst', tr('Du kannst die Thermoskanne runterstellen.', 'You can put the flask on the ground.'))

  const cast = async () => {
    f.out = false
    f.fly = f.dip = f.bob = 0
    s.cue(tr('Halten und loslassen: auswerfen', 'Hold and let go to cast'))
    let force = 0
    await frames((dt) => {
      if (h.down) force = Math.min(1, force + dt * 0.8)
      else if (force > 0.12) return true
      else force = 0
      f.lift = ease(f.lift, force, dt, 9)
    })
    s.cue('')
    toss()
    u.spot = [small ? 0.4 + force * 0.08 : 0.42 + force * 0.1, 0.22 + force * 0.2]
    void during(420, (p) => (f.lift = force * (1 - p) - Math.sin(p * Math.PI) * 0.3))
    await during(1150, (p) => (f.fly = p))
    f.lift = 0
    f.out = true
    plop(4)
    ring()
    void wait(420).then(ring)
    await during(700, (p) => (f.bob = Math.sin(p * 14) * 14 * (1 - p)))
  }
  /** Waits. False if somebody could not wait. */
  const still = async (ms: number) => {
    let left = ms / 1000
    let free = !h.down
    await frames((dt) => {
      free ||= !h.down
      left -= dt
      return left <= 0 || (free && h.down)
    })
    return left <= 0
  }
  const nibble = async () => {
    drum(1)
    ring()
    await during(520, (p) => (f.bob = Math.sin(p * 18) * 9 * (1 - p)))
  }
  for (let early = 0; ; early++) {
    await cast()
    if (!early) void wait(2600).then(() => s.say('horst', tr('Hier gibt es nichts zu sehen. Das ist das Gute.', 'There is nothing to see here. That is the good part.'), 'horst-1'))
    const patient = (await still(early ? 3000 : 8200)) && (await nibble(), await still(2400)) && (await nibble(), await still(1500))
    if (patient) break
    f.bob = -20
    toss()
    ring()
    void s.say('horst', early ? tr('Immer noch zu früh.', 'Still too early.') : tr('Zu früh.', 'Too early.'))
    await wait(900)
  }

  // ---------------------------------------------------------------- somebody is there
  plop(0)
  ring()
  void during(260, (p) => (f.dip = p))
  s.cue(tr('Jetzt! Drücken und halten', 'Now! Press and hold'))
  let pull = 0
  let beat = 0
  await frames((dt) => {
    pull = Math.max(0, pull + (h.down ? dt / 5.2 : -dt / 9))
    f.bend = ease(f.bend, h.down ? 0.75 + Math.sin(clock * 21) * 0.05 + Math.sin(clock * 5) * 0.12 : 0.16, dt, 7)
    u.shape = ease(u.shape, pull ** 1.6 * 1.1, dt, 3)
    u.spot[0] += Math.sin(clock * 1.3) * dt * 0.03
    beat += dt * (h.down ? 1 : 0)
    if (beat > 0.55) ((beat = 0), ring(), drum(2))
    if (h.down) s.cue(tr('Weiter halten', 'Keep holding'))
    return pull >= 1
  })
  s.cue('')
  void sfx('auftauchen', 0.9)
  await fade(0, 260)
  gear.remove()
  await wait(700)

  // ---------------------------------------------------------------- Detlef
  Object.assign(u, { part: 2, near: 1.02, pan: small ? 0.84 : 0.5 })
  void fade(1, 1500)
  void during(16000, (p) => (u.near = 1.02 + 0.12 * smooth(p)))
  await wait(3600)
  await s.say('horst', tr('Das ist Detlef.', 'That is Detlef.'), 'horst-2', 1400)
  if (h.down) {
    void s.say('horst', tr('Du kannst ihn jetzt loslassen.', 'You can let go of him now.'), 'horst-3')
    s.cue(tr('Du hältst ihn noch fest. Loslassen', 'You are still holding him. Let go'))
    await frames(() => !h.down)
  } else {
    await s.say('horst', tr('Du kannst ihn jetzt loslassen.', 'You can let go of him now.'), 'horst-3')
    await s.pick(tr('Loslassen', 'Let go'))
  }
  s.cue('')
  h.end()
  await wait(600)
  plop(1)
  await during(1500, (p) => (u.nod = 0.03 * smooth(p)))
  await wait(700)
  await fade(0, 1300)

  // ---------------------------------------------------------------- everybody
  Object.assign(u, { part: 1, dusk: 0.35, spot: [0.46, 0.34], shape: 0, rings: [0.2, 0, 0, 0] })
  void fade(1, 2000)
  await wait(2600)
  void sfx('stuhl', 0.8)
  thud()
  await s.say('mama', tr('Ist hier noch frei?', 'Is this seat taken?'), 'horst-4')
  await s.say('horst', tr('Ja.', 'No.'))
  await fade(0, 800)
  Object.assign(u, { part: 3, dusk: 0, near: 1.16, pan: small ? 0.2 : 0.5, folk: 0.12 })
  void fade(1, 1600)
  const goal = everybody()
  const total = html(`<p class="ho-count"><b>3</b><span>${tr('Menschen am See', 'people at the lake')}</span></p>`)
  s.keys.before(total)
  let next = 0
  await during(11500, (p) => {
    u.folk = 0.12 + 0.88 * smooth(p)
    u.near = 1.16 - 0.14 * smooth(p)
    if (small) u.pan = 0.2 + 0.42 * smooth(p)
    $('b', total).textContent = count(p === 1 ? goal : 3 + (goal - 3) * p ** 7)
    next -= 1
    if (next < 0 && p < 0.97) (thud(), (next = 34 * (1 - p) + 3))
  })
  await wait(2600)
  total.remove()

  // ---------------------------------------------------------------- one more
  const host = html('<div class="ho-kai"></div>')
  s.view.append(host)
  const kai = creature(host)
  kai.mood('happy')
  void sfx('stuhl', 0.8)
  await wait(1700)
  await s.say('kai', tr('Ich kann euch 1.000 Seen machen.', 'I can make you 1,000 lakes.'), 'horst-5', 0)
  const hush = html(`<p class="ho-hush">${tr('Pssst.', 'Shhh.')}</p>`)
  s.view.append(hush)
  void sfx('psst', 1)
  kai.mood('sad')
  await wait(2300)
  hush.classList.add('off')
  await wait(600)
  host.classList.add('ho-sits')
  void sfx('stuhl', 0.5)
  await wait(4200)
  await s.say('horst', tr('Beißt nix heute.', 'Nothing is biting today.'), 'horst-6', 1500)
  await fade(0, 2600)
  s.el.remove()
}
