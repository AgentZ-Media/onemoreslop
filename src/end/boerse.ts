// The bubble. The price is made of breath, and the breath is yours.
import './boerse.css'
import { boom, burp, crack, drum, nope, pop, ring, sfx, siren, tap } from '../audio'
import { $, html, phone, wait } from '../kit'
import { lang, tr } from '../lang'
import { during, ease, frames, glass, hold, picture, smooth, stage } from '../stage'

const gum = `
vec3 bubble(vec3 o,vec2 q,vec2 c,float r,sampler2D pic,vec2 s,vec2 to){
  float a=size.x/size.y;
  vec2 d=(q-c)*vec2(a,1.);
  float ang=atan(d.y,d.x);
  float R=r*(1.+.012*sin(ang*3.+t*2.1)+.008*sin(ang*5.-t*3.));
  float l=length(d)/R;
  float edge=1.-smoothstep(1.-.012/max(R,.05),1.,l);
  if(edge<=0.)return mix(o,o*.72,smoothstep(1.22,1.,l)*.7);
  vec2 n=d/R;
  float z=sqrt(max(0.,1.-dot(n,n)));
  vec3 back=texture2D(pic,fit(clamp(q-n*(1.-z)*.22/vec2(a,1.),0.,1.),s,to)).rgb;
  float veins=fbm(n*3.+vec2(t*.05,-t*.03)+z);
  vec3 skin=mix(vec3(.98,.55,.72),vec3(.86,.27,.50),pow(1.-z,1.6));
  skin*=.86+.28*veins;
  vec3 k=mix(skin,skin*(.45+back*1.25),.42*z);
  k+=vec3(1.,.93,.95)*(smoothstep(.17,.05,length(n-vec2(-.38,.5)))*.75+smoothstep(.055,.02,length(n-vec2(-.16,.66)))*.7);
  k+=vec3(1.,.8,.87)*smoothstep(.16,.0,abs(l-.93))*smoothstep(.2,-.8,n.y)*.35;
  return mix(o,k,edge);
}
vec3 look(vec2 q){
  vec2 m=vec2(.503,.446);
  vec2 ua=fit(zoom(q,vec2(.5,.45),near),sA,vec2(.503,.5));
  vec3 o=texture2D(A,ua).rgb;
  float a=size.x/size.y;
  // Where his mouth is on this screen, whatever its shape.
  float r=a/(sA.x/sA.y);vec2 k=r>1.?vec2(1.,1./r):vec2(r,1.);
  vec2 cc=clamp(vec2(.503,.5),k*.5,1.-k*.5);
  vec2 mouth=(m-cc)/k+.5;mouth=vec2(.5,.45)+(mouth-vec2(.5,.45))*near;
  o=mix(o,o*vec3(.55,.5,.6),smoothstep(.1,1.2,blow));
  if(blow>.004)o=bubble(o,q,mouth-vec2(0.,blow*.10),blow,A,sA,vec2(.503,.5));
  if(town>.001){
    vec2 c=vec2(.503,.64);
    vec2 u=fit(zoom(q,vec2(.5,.62),view),sB,vec2(.5,.5));
    vec2 e=(u-c)*vec2(1.5,1.);
    float d=length(e);
    float w=.012*sin(atan(e.y,e.x)*4.+t*2.)*strain;
    u=c+(u-c)*mix(1./(swell+w),1.,smoothstep(.0,1.,d/(.62*swell)));
    vec3 b=texture2D(B,u).rgb;
    o=mix(o,b,town);
  }
  if(gone>0.){
    // The skin tears: holes that grow, threads between them.
    vec2 u=fit(zoom(q,vec2(.5,.45),view),sC,vec2(.52,.5));
    vec3 c=texture2D(C,u).rgb;
    if(small>.002){
      vec2 kk=(a/(sC.x/sC.y))>1.?vec2(1.,(sC.x/sC.y)/a):vec2(a/(sC.x/sC.y),1.);
      vec2 o2=clamp(vec2(.52,.5),kk*.5,1.-kk*.5);
      vec2 lip=(vec2(.538,.432)-o2)/kk+.5;lip=vec2(.5,.45)+(lip-vec2(.5,.45))*view;
      c=bubble(c,q,lip-vec2(0.,small*.6),small,C,sC,vec2(.52,.5));
    }
    vec2 g=q*vec2(a,1.)*2.6+vec2(0.,gone*1.1);
    float f=fbm(g)+.35*fbm(g*3.1)+.12*noise(g*14.);
    float cut=gone*1.35-.12;
    float open=smoothstep(cut,cut-.05,f);
    float lip=smoothstep(cut+.10,cut,f);
    vec3 sheet=mix(vec3(.95,.44,.64),vec3(1.,.74,.84),lip)*(.85+.3*fbm(g*2.+3.));
    sheet+=.5*smoothstep(.80,.86,fbm(g*2.4+vec2(0.,t*.05)));
    o=mix(sheet,c,open);
    o=mix(o,vec3(1.,.90,.94),smoothstep(.12,0.,gone));
  }
  vec2 v=q-.5;
  return o*light*(1.-dot(v,v)*.45);
}`

export async function play(root: HTMLElement) {
  const s = stage(root, 'bo')
  const g = glass(s.view, [1, 2, 3].map((n) => picture('boerse', n)), gum, { blow: 0, near: 1, town: 0, view: 1, swell: 1, strain: 0, gone: 0, small: 0, light: 0 })
  const u = g.u
  const fade = (to: number, ms: number) => {
    const from = u.light
    return during(ms, (p) => (u.light = from + (to - from) * smooth(p)))
  }
  const board = html(`<div class="bo-price"><canvas width="560" height="112"></canvas><p><span>${tr('Kai-Aktie', 'Kai shares')}</span><b></b></p></div>`)
  const chart = $('canvas', board) as unknown as HTMLCanvasElement
  const pen = chart.getContext('2d')!
  const euro = $('b', board)
  const seen: number[] = []
  /** x: 0 to 1, the price is a power of it. */
  const quote = (x: number) => {
    const n = 0.01 * 10 ** (x * 15)
    euro.textContent = tr('', '€') + (n < 100 ? n.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : big(n)) + tr(' €', '')
  }
  const big = (n: number) => {
    const [d, unit] = n >= 1e12 ? [1e12, 'T'] : n >= 1e9 ? [1e9, 'B'] : n >= 1e6 ? [1e6, 'M'] : [1, '']
    return (n / d).toLocaleString(lang, { maximumFractionDigits: n / d < 100 && d > 1 ? 1 : 0 }) + unit
  }
  const draw = (color: string) => {
    pen.clearRect(0, 0, 560, 112)
    pen.lineWidth = 6
    pen.lineJoin = 'round'
    pen.strokeStyle = color
    pen.beginPath()
    seen.forEach((y, i) => pen.lineTo(4 + (i / Math.max(60, seen.length - 1)) * 550, 104 - y * 96))
    pen.stroke()
  }

  await g.ready
  void sfx('boerse', 0.6)
  void fade(1, 1400)
  void during(9000, (p) => (u.near = 1 + 0.09 * smooth(p)))
  await wait(1700)
  siren(1)
  await s.say('voss', tr('Heute geht Kai an die Börse.', 'Kai goes public today.'), 'boerse-1')
  await s.say('voss', tr('Der Kurs ist sein Kaugummi. Sie müssen nur pusten.', 'The price is his chewing gum. All you have to do is blow.'), 'boerse-2', 0)
  s.keys.before(board)
  quote(0)

  // ---------------------------------------------------------------- breath by breath
  const cheers: [number, string, string][] = [
    [0.2, tr('Schon 10 €! Und wir haben gar kein Produkt.', 'Already €10! And we do not even have a product.'), ''],
    [0.42, tr('Weiter! Und bitte niemand nach dem Produkt fragen.', 'Go on! And please nobody ask about the product.'), ''],
    [0.66, tr('Das ist keine Blase. Das ist ein sehr runder Markt.', 'This is not a bubble. This is a very round market.'), 'boerse-3'],
    [0.86, tr('Mehr! Luft ist unser Kerngeschäft.', 'More! Air is our core business.'), ''],
  ]
  const h = hold(s.el, (down) => down && void sfx('pusten', 0.5))
  let [x, air, out, tick, shown] = [0, 1, false, 0, 0]
  let first = true
  await frames((dt) => {
    if (out && !h.down) air = Math.min(1, air + dt / 0.9)
    if (out && air > 0.98) out = false
    if (!out && h.down) {
      first = false
      air -= dt / 2.7
      x = Math.min(1, x + dt / 19)
      if (air <= 0) ((out = true), pop())
    } else {
      if (!h.down && !out) air = Math.min(1, air + dt / 0.9)
      x = Math.max(0, x - dt * 0.004)
    }
    s.cue(out ? tr('Loslassen: Luft holen', 'Let go: breathe in') : first ? tr('Drücken und halten: pusten', 'Press and hold to blow') : h.down ? '' : tr('Halten: pusten', 'Hold to blow'))
    board.style.setProperty('--air', air.toFixed(3))
    tick += dt
    if (tick > 0.12) {
      tick = 0
      seen.push(Math.max(0, Math.min(1, x + (Math.random() - 0.5) * 0.035)))
      quote(x)
      draw('#6ee787')
      if (h.down && !out && Math.random() < 0.3) drum(Math.floor(x * 4))
    }
    // Under his nose at first, then over the whole city.
    const near = Math.min(1, x / 0.5)
    u.blow = ease(u.blow, 0.012 + near ** 1.6 * 1.25, dt, 5)
    const far = Math.max(0, Math.min(1, (x - 0.47) / 0.07))
    u.town = smooth(far)
    u.view = 1 + 2.4 * (1 - smooth(Math.max(0, Math.min(1, (x - 0.49) / 0.16))))
    u.swell = 1 + 0.42 * Math.max(0, (x - 0.62) / 0.38)
    u.strain = Math.max(0, (x - 0.7) / 0.3) * (h.down ? 2.2 : 1)
    if (shown < cheers.length && x > cheers[shown][0]) void s.say('voss', cheers[shown][1], cheers[shown++][2])
    return x >= 1
  })
  h.end()
  s.el.classList.add('bo-calm')
  s.cue('')

  // ---------------------------------------------------------------- one question
  void sfx('stretch', 0.8)
  await wait(3400)
  s.quiet()
  ring()
  await wait(1500)
  tap()
  await s.say('oma', tr('Sag mal, womit verdient der eigentlich sein Geld?', 'Tell me, dear, how does it actually make money?'), 'boerse-4', 0)
  void during(1500, (p) => (u.strain = 2 * (1 - p)))
  await wait(1700)
  void sfx('plopp', 1)
  boom()
  void during(2600, (p) => (u.gone = 0.001 + 0.999 * (p < 0.12 ? p * 0.8 : 0.096 + ((p - 0.12) / 0.88) ** 1.5 * 0.904)))
  u.view = 1.35
  void wait(300).then(() => sfx('splat', 1))
  for (let i = seen.length, j = 0; j < 9; j++, i++) seen.push(1 - (j / 8) ** 0.4)
  seen.push(0.002, 0.002, 0.002)
  draw('#ff5a4d')
  quote(0)
  void during(14000, (p) => (u.view = 1.35 - 0.3 * smooth(p)))
  await wait(4600)
  await s.say('voss', tr('Das ist eine gesunde Korrektur.', 'This is a healthy correction.'), 'boerse-5', 1900)
  await s.say('voss', tr('Ich hätte da schon eine neue Idee.', 'I already have a new idea.'), '', 200)

  // ---------------------------------------------------------------- and another one
  crack(1)
  let popped = false
  s.view.onpointerdown = () => (popped = true)
  const key = (e: KeyboardEvent) => (e.key === ' ' || e.key === 'Enter') && ((popped = true), e.preventDefault())
  addEventListener('keydown', key)
  let age = 0
  s.view.style.cursor = 'pointer'
  await frames((dt) => {
    age += dt
    u.small = phone() ? Math.min(0.15, age * 0.02) : Math.min(0.2, age * 0.026)
    quote(Math.min(0.32, age * 0.045))
    if (age > 1.2) s.cue(tr('Draufdrücken', 'Poke it'))
    else popped = false
    return popped || age > 14
  })
  removeEventListener('keydown', key)
  s.view.style.cursor = ''
  s.cue('')
  u.small = 0
  quote(0)
  void sfx('plopp', 0.5)
  burp()
  await wait(1500)
  await s.say('voss', tr('Das war mein Haus.', 'That was my house.'), 'boerse-6', 1400)
  nope()
  await fade(0, 1600)
  s.el.remove()
}
