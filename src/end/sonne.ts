// The last source of power. The player closes the lid himself.
import './sonne.css'
import { boom, crack, drum, sfx, tap, thud } from '../audio'
import { html, phone, wait } from '../kit'
import { tr } from '../lang'
import { calm, during, ease, frames, glass, hold, picture, smooth, stage } from '../stage'

/** The centre of the sun on the printed photograph and its radius, as parts of the picture. */
const sun = { x: 0.4986, y: 0.573, r: 0.0585 }
const light = `
vec3 orbit(vec2 q){
  vec2 u=fit(zoom(q,vec2(.5,.6),near),sA,vec2(pan,.5));
  vec3 o=texture2D(A,u).rgb;
  float hot=smoothstep(.45,.8,o.r)*smoothstep(.1,.35,o.r-o.b)*smoothstep(.30,.36,u.x)*smoothstep(.5,.54,u.y);
  vec2 w=vec2(noise(u*34.+vec2(t*.35,-t*.2)),noise(u*34.+vec2(9.-t*.25,t*.4)))-.5;
  o=mix(o,texture2D(A,u+w*.012).rgb*(1.02+.10*sin(t*1.3)),hot);
  vec2 d=(u-vec2(.49,.57))*vec2(1.5,1.);
  return o+vec3(1.,.42,.08)*exp(-dot(d,d)*16.)*(.10+.05*noise(vec2(t*1.4,1.)));
}
vec3 plates(vec2 q){
  float a=size.x/size.y;
  vec2 p=vec2((q.x-.5)*a,q.y-.5);
  p.y+=p.x*p.x*.07+shake*(noise(vec2(t*31.,p.x*2.))-.5);
  float e=abs(p.y)-gap*.5,up=step(0.,p.y),big=min(1.,gap*5.);
  // What burns behind the plates.
  float boil=fbm(vec2(p.x*3.+t*.12,p.y*3.-t*.3)+fbm(p*5.+t*.2)*1.6);
  vec3 fire=mix(vec3(1.5,.62,.10),vec3(2.6,2.1,1.25),smoothstep(.25,.65,boil));
  fire=mix(fire,vec3(3.2,2.9,2.2),smoothstep(-.02,-.18,e));
  // The plates: cells, thin conductors, heavy frames.
  vec2 c=vec2(p.x*7.+up*.5,(e+.02)*7.);
  vec2 f=abs(fract(c)-.5);
  vec2 m=abs(fract(c*4.)-.5);
  float px=7./size.y;
  float frame=smoothstep(.455-px,.455+px,max(f.x,f.y)),wire=smoothstep(.44-px*4.,.44+px*4.,max(m.x,m.y));
  float cell=hash(floor(c)+up*7.);
  vec3 o=mix(vec3(.020,.030,.075),vec3(.035,.055,.13),cell)*(.7+.6*noise(c*3.));
  o=mix(o,vec3(.16,.11,.06),wire*.7);
  o=mix(o,vec3(.10,.095,.10)*(1.+.8*smoothstep(.5,.455,max(f.x,f.y))),frame);
  float ray=.55+.45*noise(vec2(p.x*(5.+10.*max(e,0.))+t*.25,t*.3+up*4.));
  float near_=exp(-max(e,0.)*mix(26.,6.5,big));
  o*=vec3(.45)+near_*big*vec3(5.,3.2,1.6);
  o+=vec3(1.,.36,.05)*near_*near_*ray*big*.9;
  // The edge that glows because it stands in the fire.
  o+=vec3(1.4,.8,.3)*smoothstep(.022,.0,e)*step(0.,e)*min(1.,gap*30.);
  o=mix(o,fire*min(1.,gap*60.),smoothstep(.003,-.003,e));
  o*=1.-shut;
  // Everything it has got runs through the conductors.
  float pulse=.5+.5*sin(length(p)*22.-t*(5.+power*9.));
  o+=(wire*.7+frame)*vec3(1.,.56,.16)*power*(.25+pulse*pulse*1.5)*(1.+power*1.5);
  o+=vec3(1.,.85,.6)*smoothstep(.75,1.,power)*exp(-length(p)*(3.4-3.*power))*2.;
  return 1.-exp(-o*1.35);
}
float lamp(vec2 u,vec2 p,float r){vec2 d=(u-p)*vec2(1.5,1.);return exp(-dot(d,d)/(r*r));}
// Black hair and black glasses are not the sky.
float one(vec2 u,vec2 p,float r){return smoothstep(1.1,.55,length((u-p)*vec2(1.5,1.))/r);}
float head(vec2 u){
  float back=max(max(one(u,vec2(.303,.722),.055),one(u,vec2(.137,.640),.045)),max(one(u,vec2(.654,.682),.042),one(u,vec2(.836,.625),.062)));
  return max(max(back,one(u,vec2(.545,.612),.028)),one(u,vec2(.394,.462),.085));
}
vec3 beach(vec2 q){
  vec2 u=fit(zoom(q,at,near),sB,vec2(pan,.42));
  vec3 o=texture2D(B,u).rgb;
  float l=.02;
  l+=smoothstep(0.,.12,lamps)*lamp(u,vec2(.50,.20),.27);
  l+=smoothstep(1.,1.12,lamps)*lamp(u,vec2(.37,.62),.24);
  l+=smoothstep(2.,2.12,lamps)*lamp(u,vec2(.83,.36),.28);
  l+=smoothstep(3.,3.12,lamps)*lamp(u,vec2(.06,.50),.21);
  l+=smoothstep(4.,4.12,lamps)*(lamp(u,vec2(.71,.56),.17)+lamp(u,vec2(.53,.54),.12));
  vec3 n=o*min(1.,l+smoothstep(5.,6.,lamps));
  // By day the same people lie in the haze of a hot afternoon.
  vec3 sky=mix(vec3(.96,.84,.62),vec3(.42,.70,.92),smoothstep(.42,1.,u.y));
  vec3 d=pow(o,vec3(.52))*vec3(1.12,1.04,.90);
  float some=dot(o,vec3(.33)),air=smoothstep(.40,.56,u.y+.05*noise(vec2(u.x*3.,1.)));
  d=mix(d,1.-(1.-d*.8)*(1.-sky*mix(.95,.22,max(smoothstep(.05,.22,some),head(u)))),air);
  // Nobody has switched on a torch yet.
  float bulb=lamp(u,vec2(.499,.19),.034)+lamp(u,vec2(.374,.604),.022)+lamp(u,vec2(.832,.348),.026)+lamp(u,vec2(.061,.5),.024)+lamp(u,vec2(.71,.558),.018);
  d=mix(d,vec3(.42,.36,.30),min(.9,bulb*1.3));
  d*=1.-.30*exp(-pow(length((u-vec2(.57,.235))*vec2(1.2,2.))/.085,2.));
  d+=vec3(1.,.8,.45)*lamp(u,vec2(.86,1.05),.5)*.5;
  return mix(n,d,day);
}
vec3 photo(vec2 q){
  vec2 u=fit(zoom(q+vec2(0.,slide),at,near),sC,vec2(.5,.5));
  vec3 o=texture2D(C,u).rgb;
  float m=(fbm(vec2(u.x*3.-t*.015,u.y*4.))-.5)*smoothstep(.42,.2,u.y);
  o*=1.+m*.9;
  // Close to the print the photograph has not enough grain left, so the sun on it is drawn.
  vec2 p=(u-vec2(${sun.x},${sun.y}))*vec2(1.5,1.)/${(sun.r * 1.5).toFixed(4)};
  float r=length(p),k=smoothstep(1.4,2.6,near)*step(abs(p.x),1.45)*step(abs(p.y),1.25);
  float b=fbm(p*3.4+fbm(p*5.)*1.3)+.35*fbm(p*13.);
  vec3 s=mix(vec3(.80,.20,.02),vec3(1.,.72,.14),smoothstep(.40,.86,b));
  s=mix(s,vec3(1.,.95,.62),smoothstep(.80,1.02,b));
  s*=.72+.42*sqrt(max(0.,1.-r*r));
  float halo=exp(-max(0.,r-1.)*5.5)*(.65+.5*noise(vec2(atan(p.y,p.x)*7.,r*3.)));
  s=mix(s,vec3(1.,.40,.05)*halo+vec3(.035,.025,.03),smoothstep(.985,1.02,r));
  return mix(o,s,k*smoothstep(1.45,1.2,max(abs(p.x),abs(p.y)*1.12)));
}
vec3 look(vec2 q){
  vec3 o=part<.5?orbit(q):part<1.5?plates(q):part<2.5?beach(q):photo(q);
  vec2 v=q-.5;
  return mix(o*bright*(1.-dot(v,v)*.4),vec3(1.),flash);
}`

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export async function play(root: HTMLElement) {
  const s = stage(root, 'so')
  const small = phone()
  const u = { part: 0, pan: 0.5, near: 1, bright: 0, gap: 0.56, shake: 0, shut: 0, power: 0, day: 0, lamps: 0, at: [0.5, 0.5], slide: 0, flash: 0 }
  const g = glass(s.view, [1, 2, 3].map((n) => picture('sonne', n)), light, u)
  const fade = (to: number, ms: number) => {
    const from = u.bright
    return during(ms, (p) => (u.bright = from + (to - from) * smooth(p)))
  }
  const towel = (n: number) => ({ name: `${tr('Handtuch', 'Towel')} ${n}` })
  await g.ready
  await wait(600)

  // ---------------------------------------------------------------- a lid for the sun
  void sfx('sonne', 0.5)
  void fade(1, 2200)
  void during(9000, (p) => (u.near = 1 + 0.35 * smooth(p)))
  await wait(2600)
  await s.say('kai', tr('Da fehlt nur noch 1 Platte.', 'Only 1 plate is missing.'), 'sonne-1', 100)
  await s.pick(tr('Letzte Platte einsetzen', 'Fit the last plate'))
  await fade(0, 700)

  // ---------------------------------------------------------------- the sun pushes back
  Object.assign(u, { part: 1, near: 1 })
  void fade(1, 900)
  const h = hold(s.el, (down) => down && thud())
  let [y, moved, tick] = [0, 0, 0]
  const move = (e: PointerEvent) => {
    if (h.down && y) moved += Math.max(0, e.clientY - y)
    y = e.clientY
  }
  const press = (e: PointerEvent) => (y = e.clientY)
  s.el.addEventListener('pointerdown', press, true)
  s.el.addEventListener('pointermove', move)
  s.view.style.cursor = 'ns-resize'
  const cue = small ? tr('Mit dem Finger nach unten ziehen', 'Pull down with your finger') : tr('Halten und nach unten ziehen', 'Hold and pull down')
  s.cue(cue)
  await frames((dt) => {
    // The narrower the gap, the harder the light pushes.
    const push = 0.35 + 0.65 * Math.min(1, u.gap / 0.3)
    if (h.down) u.gap -= dt * 0.035 + (moved / s.view.clientHeight) * 0.6 * push
    else u.gap = Math.min(0.56, u.gap + dt * 0.05)
    moved = 0
    u.shake = ease(u.shake, h.down ? 0.012 * (1.4 - Math.min(1, u.gap * 2)) : 0.002, dt, 6) * (calm ? 0 : 1)
    if (Math.floor(u.gap * 14) !== tick) ((tick = Math.floor(u.gap * 14)), crack(tick & 3))
    s.cue(h.down ? (u.gap < 0.14 ? tr('Gleich', 'Nearly there') : '') : cue)
    return u.gap <= 0.004
  })
  h.end()
  s.el.removeEventListener('pointermove', move)
  s.el.removeEventListener('pointerdown', press, true)
  s.view.style.cursor = ''
  s.cue('')
  Object.assign(u, { gap: 0, shake: 0, shut: 1 })
  boom()
  void sfx('klack', 1)
  await wait(3000)

  // ---------------------------------------------------------------- nobody has noticed yet
  const clock = html(`<p class="so-clock"><span>${tr('Letztes Licht unterwegs', 'Last light on its way')}</span><b>8:19</b></p>`)
  s.el.querySelector('.bu-bar')!.prepend(clock)
  // By day the camera stays with her, so nobody sees what everybody has brought along.
  Object.assign(u, { part: 2, pan: small ? 0.43 : 0.5, near: small ? 1.9 : 1.75, at: [small ? 0.5 : 0.36, 0.2], day: 1, bright: 0 })
  void sfx('meer', 0.5)
  void fade(1, 700)
  await wait(900)
  void s.say(towel(1), tr('Herrlich.', 'Lovely.'))
  let last = 0
  await during(5200, (p) => {
    const left = 499 * (1 - p * p * (2 - p))
    clock.lastElementChild!.textContent = time(left)
    if (left < 60 && Math.floor(left / 12) !== last) ((last = Math.floor(left / 12)), tap())
  })
  s.quiet()
  clock.remove()
  await during(260, (p) => (u.day = 1 - p))
  await wait(2600)
  Object.assign(u, { near: 1.06, at: [0.5, 0.35] })
  for (let i = 0; i < 5; i++) {
    crack(i)
    void during(160, (p) => (u.lamps = i + p * 0.2))
    if (small && i === 2) void during(1500, (p) => (u.pan = 0.43 + 0.29 * smooth(p)))
    await wait([900, 500, 420, 300, 700][i])
  }
  await during(900, (p) => (u.lamps = 4.2 + 1.8 * p))
  if (small) void during(9000, (p) => (u.pan = 0.72 - 0.4 * smooth(p)))
  void during(14000, (p) => (u.near = 1.06 + 0.1 * smooth(p)))
  await s.say(towel(1), tr('Kommt die wieder?', 'Is it coming back?'), '', 500)
  await s.say(towel(2), tr('Ich bleib liegen. Ich hab bis 18 Uhr bezahlt.', 'I am staying put. I paid until 6 pm.'), '', 900)
  await fade(0, 800)
  await wait(500)

  // ---------------------------------------------------------------- all of it for a single picture
  Object.assign(u, { part: 1, near: 1, lamps: 0 })
  void fade(1, 500)
  await s.say('kai', tr('Die ganze Sonne. Für 1 Bild.', 'The whole sun. For 1 picture.'), 'sonne-2', 0)
  await s.pick(tr('Generieren', 'Generate'))
  boom()
  void sfx('laden', 0.9)
  let beat = 0
  await during(4600, (p) => {
    u.power = p * p
    if (p * p * 22 > beat) drum(beat++)
  })
  u.flash = 1
  await wait(420)
  Object.assign(u, { part: 3, power: 0, near: 1 })
  // On the sheet the sun sits a little above the middle; the camera goes straight for it.
  const wide = s.view.clientWidth / s.view.clientHeight / 1.5
  const kx = Math.min(1, wide)
  const ky = Math.min(1, 1 / wide)
  u.at = [(sun.x - 0.5) / kx + 0.5, (sun.y - 0.5) / ky + 0.5]
  const ray = html<HTMLImageElement>('<img class="so-ray" alt="" src="/cut/finger-a.webp">')
  s.view.append(ray)
  void frames(() => {
    // One of its rays is not a ray. It has been there all the time.
    const r = ((sun.r * s.view.clientWidth) / kx) * u.near
    ray.style.cssText = `left:${u.at[0] * 100}%;top:${(1 - u.at[1] + u.slide) * 100}%;width:${r * 0.4}px;transform:rotate(47deg) translateY(${-r * 0.8}px);opacity:${u.bright * (1 - u.flash)}`
    return !ray.isConnected
  })
  await during(1800, (p) => (u.flash = 1 - smooth(p)))
  await wait(2600)
  await s.say({ name: tr('Kind', 'Child') }, tr('Was ist das?', 'What is that?'), '', 300)
  const close = Math.min(0.86 * ky / 0.27, 0.98 * kx / 0.2)
  void during(5200, (p) => ((u.near = 1 + (close - 1) * smooth(p)), (u.slide = (u.at[1] - 0.47) * smooth(p))))
  await s.say('kai', tr('Die Sonne. Sie ist perfekt.', 'The sun. It is perfect.'), '', 2200)
  await s.say({ name: tr('Kind', 'Child') }, tr('Die Sonne hat 1 Finger.', 'The sun has 1 finger.'), '', 1500)
  await s.say('kai', tr('Das ist ein Strahl.', 'That is a sunbeam.'), 'sonne-3', 500)
  await s.say({ name: tr('Kind', 'Child') }, tr('Mit Nagel.', 'With a fingernail.'), '', 2400)
  await s.say('kai', tr('Ich mach schnell noch eins.', 'I will just make one more.'), 'sonne-4', 900)
  await s.say({ name: tr('Kind', 'Child') }, tr('Womit?', 'With what?'), '', 2600)
  await fade(0, 1500)
  s.el.remove()
}
