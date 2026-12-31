import '@fontsource-variable/jetbrains-mono/wght.css'
import './wall.css'
import type { State, Style } from './act2'
import { boom, close as shut, nope, plop, sfx, tap, thud } from './audio'
import { esc, html, load, rnd, speed, wait } from './kit'
import { better, fonts, home, homepage, homes, page, paint, paintHome, site, stock, TH, total as ideas, TW, type Site } from './sites'
import { tr } from './lang'

/** A page somebody made by hand. */
export type Human = { id: string; title: string; by: string; year: number }
export const humans: Human[] = homes.map(({ id, title, by, year }) => ({ id, title, by, year }))
export interface Wall {
  /** Kai has built n more websites and state.sites already says so. Early ones arrive one by one, later in floods; the camera pulls back. */
  add(n: number): void
  /** A page made by a person comes to the front, big and readable, and stays there until improve or keep. */
  show(id: string): Promise<void>
  /** The page in front is improved before our eyes and joins the others. */
  improve(id: string): Promise<void>
  /** The page in front may stay as it is. It keeps its colours in the wall for good. */
  keep(id: string): Promise<void>
  /** Relaunch: everything is rebuilt in the next fashion. */
  restyle(s: Style): Promise<void>
  /** Takes the wall down and frees the graphics memory. */
  destroy(): void
}

// ---------------------------------------------------------------- which page stands where
// The wall grows in square shells around the first page: 1, 4, 9, 16. Every place has a number, its order of arrival.
const BANK = 48
const MAP = 512
const seedOf = (layer: number) => (layer < 40 ? (layer * 11) % 40 : layer < 47 ? 60 + layer : 107)
const side = (v: number) => (v > 0 ? 2 * v : 1 - 2 * v)
const shell = (x: number, y: number) => Math.max(side(x), side(y))
const place = (x: number, y: number) => {
  const s = shell(x, y)
  return (s - 1) ** 2 + (side(x) === s ? side(y) - 1 : s - 1 + side(x))
}
const rand = (x: number, y: number) => {
  let h = Math.imul(x + 1013, 374761393) ^ Math.imul(y + 7919, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32
}
const soft = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  const f = (t: number) => t * t * (3 - 2 * t)
  const [u, v] = [f(x - i), f(y - j)]
  return (rand(i, j) * (1 - u) + rand(i + 1, j) * u) * (1 - v) + (rand(i, j + 1) * (1 - u) + rand(i + 1, j + 1) * u) * v
}
/** Layer and a random number for each place. Similar pages stand together, so that from far away there are countries. */
let map: Uint8Array | undefined
function chart() {
  if (map) return map
  map = new Uint8Array(MAP * MAP * 4)
  for (let y = 0; y < MAP; y++)
    for (let x = 0; x < MAP; x++) {
      const [cx, cy] = [x - MAP / 2, y - MAP / 2]
      const o = place(cx, cy)
      const country = Math.max(0, Math.min(1, (soft(cx / 9, cy / 9) * 0.4 + soft(cx / 34 + 9, cy / 34) * 0.6 - 0.5) * 2.6 + 0.5))
      const loose = Math.max(0.16, 0.42 - shell(cx, cy) / 140)
      const i = (y * MAP + x) * 4
      map[i] = shell(cx, cy) < 9 ? ((o % 40) * 11) % 40 : Math.min(39, Math.floor((rand(cx, cy) * loose + country * (1 - loose)) * 40))
      map[i + 1] = rand(cx + 77, cy) * 255
      map[i + 2] = rand(cx, cy + 77) * 255
      map[i + 3] = soft(cx / 21 + 40, cy / 21) * 255
    }
  return map
}
/** So many pages fit next to each other. Beyond 40 000 the pages are dots anyway, the camera almost stands still. */
const across = (n: number) => (n <= 64 ? Math.max(1, Math.ceil(Math.sqrt(n))) : Math.max(8, Math.min(400, 0.93 * (n < 4e4 ? Math.sqrt(n) : 200 * (n / 4e4) ** 0.07))))
/** From which shell on the ideas run out: pages about pages, one and the same page, beige. The more there are, the closer it comes. */
const decay = (n: number) => {
  const c = n > 2e4 ? across(n) * Math.max(0.06, 0.93 - 0.131 * Math.log10(n / 2e4)) : 122
  return [c * 0.19, c * 0.5, c]
}
function layerAt(x: number, y: number, n: number) {
  const m = chart()
  const i = ((y + MAP / 2) * MAP + x + MAP / 2) * 4
  const far = shell(x, y) * (0.7 + (m[i + 2] / 255) * 0.6)
  const [a, b, c] = decay(n)
  return far > c ? 47 : far > b ? 44 + (m[i + 1] % 3) : far > a && m[i + 1] % 2 ? 40 + ((m[i + 1] >> 1) % 4) : m[i]
}

const vert = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`
const frag = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2D;
uniform vec2 uRes,uCam;uniform float uPx,uAsp,uOld,uNew,uFront,uBand,uSquare,uWave,uDim,uBend,uShow,uFlip,uPulse,uSeed,uDpr,uCrop;
uniform vec3 uDecay,uGlow;uniform float uFrom,uTo;uniform vec2 uTint;uniform sampler2DArray uTex;uniform sampler2D uMap;out vec4 o;
float side(float v){return v>0.?2.*v:1.-2.*v;}
void main(){
  vec2 q=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uRes*.5;
  vec2 e=q/uRes;q*=1.+uBend*dot(e,e);
  vec2 size=vec2(uPx,uPx/uAsp),p=q/size+uCam,id=floor(p),f=(p-id-.5)*size;
  vec2 grad=vec2(1./uPx);
  vec4 m=texelFetch(uMap,(ivec2(id)+256)&511,0);
  float sx=side(id.x),sy=side(id.y),s=max(sx,sy),ring=2.*s-1.;
  float n=(s-1.)*(s-1.)+(s<9.?(sx==s?sy-1.:s-1.+sx):m.g*ring);
  float half_=.5,round_=min(uPx*.022,9.*uDpr);
  if(n>=uNew||uShow<=0.){
    // An empty place waits for its page.
    if(s<=uSquare&&uPx>56.*uDpr&&uShow>0.){
      vec2 d=abs(f)-size*.475+round_;float b=length(max(d,0.))+min(max(d.x,d.y),0.)-round_;
      float dash=step(.5,fract((d.x>d.y?f.y:f.x)/(9.*uDpr)));
      o=vec4(.3,.27,.36,1.)*.3*dash*(1.-smoothstep(.4*uDpr,1.2*uDpr,abs(b)));
    } else o=vec4(0);
    return;
  }
  float t=n<uOld?1.:clamp((uFront-n)/uBand,0.,1.);
  if(t<=0.){o=vec4(0);return;}
  float k=1.-t;float grow=1.-k*k*k+sin(t*3.1416)*.035;
  float layer=floor(m.r*255.+.5),far=s*(.7+m.b*.6),g=floor(m.g*255.+.5);
  if(far>uDecay.z)layer=47.;else if(far>uDecay.y)layer=44.+mod(g,3.);else if(far>uDecay.x&&mod(g,2.)>.5)layer=40.+mod(floor(g*.5),4.);
  // The relaunch: each page turns over as the wave passes, and has the new fashion on its back.
  float turn=0.,bank=uFrom,lit=0.,tint=uTint.x;
  if(uWave>=0.){
    vec2 c=((id+.5-uCam)*size)/length(uRes*.5);
    float w=clamp((uWave-length(c)-(m.b-.5)*.12)/.34,0.,1.);
    turn=w*w*(3.-2.*w);if(turn>.5){bank=uTo;tint=uTint.y;}lit=sin(turn*3.1416);
  }else if(uFlip>0.&&abs(m.b-uSeed)<.004){turn=uFlip*2.;lit=.4*sin(uFlip*3.1416);}
  // Every new load runs through the wall as a ring, also when there is no room left to grow.
  if(uPulse>=0.){float r=length((id+.5-uCam)*size)/length(uRes*.5);lit+=.75*smoothstep(.16,0.,abs(r-uPulse-(m.b-.5)*.09))*(1.-uPulse*.55);}
  float c=abs(cos(turn*3.1416));
  f.x/=max(c,.02);f.y*=1.+sin(turn*3.1416)*f.x/size.x*.35;
  float fit=mix(.95,.985,smoothstep(26.,7.,uPx/uDpr));fit=mix(fit,1.2,smoothstep(5.,2.6,uPx/uDpr));
  vec2 h=size*.5*fit*grow*(1.+lit*.03);
  vec2 d=abs(f)-h+round_;float b=length(max(d,0.))+min(max(d.x,d.y),0.)-round_;
  float a=clamp(.5-b*max(c,.02),0.,1.);
  vec2 uv=f/(h*2.)+.5;uv.y*=uCrop;
  vec3 col=textureGrad(uTex,vec3(clamp(uv,.002,.998),layer+bank),vec2(grad.x,0.),vec2(0.,grad.x*1.143)).rgb;
  col*=mix(1.,.9+.16*m.b,smoothstep(40.,8.,uPx/uDpr));
  col*=mix(vec3(1),mix(vec3(.8,.93,1.08),vec3(1.1,.86,1.02),smoothstep(.25,.75,m.a)),tint*smoothstep(60.,14.,uPx/uDpr)*step(layer,46.5));
  col=mix(col,uGlow,lit*.55);
  col+=(1.-t)*.25;
  float grey=dot(col,vec3(.3,.6,.1));
  col=mix(col,vec3(grey)*.42+vec3(.05,.04,.08),uDim*.82);
  float sh=uPx>70.*uDpr?.13*(1.-smoothstep(0.,size.x*.026,b))*step(0.,b):0.;
  o=vec4(col*a,a+(1.-a)*sh)*uShow;
}`
const accent: Record<Style, [number, number, number]> = { indigo: [0.55, 0.36, 0.98], neon: [0.13, 0.95, 0.95], creme: [1, 0.72, 0.52], zeitung: [0.78, 1, 0] }
/** From far away the purple ones have weather. Cream and newsprint do not. */
const weather: Record<Style, number> = { indigo: 0.75, neon: 0.9, creme: 0, zeitung: 0 }
const order: Style[] = ['indigo', 'neon', 'creme', 'zeitung']
/** Pages by people stand here, wherever the wall is just moving to. */
const stands = [[0.18, 0.24], [0.77, 0.3], [0.33, 0.73], [0.67, 0.79], [0.1, 0.52], [0.88, 0.58], [0.45, 0.14], [0.58, 0.52], [0.3, 0.45]]
const squeak = tr(
  ['Blub.', 'Finger weg, der ist noch heiß.', 'Tuuut.', 'Nehmen Sie eine. Nehmen Sie zwei.', 'Hannelore sagt danke.', 'Wuff.', 'Glas 41 klappert.', 'Es knarzt.', 'Mohrle schläft. Bitte leiser klicken.'],
  ['Blub.', 'Hands off, it’s still hot.', 'Toot.', 'Take one. Take two.', 'Hannelore says thank you.', 'Woof.', 'Jar 41 is rattling.', 'It creaks.', 'Mohrle is asleep. Please click more quietly.'],
)

export function wall(host: HTMLElement, state: State): Wall {
  const root = html(`<div class="wa-root"><canvas class="wa-gl" aria-hidden="true"></canvas><div class="wa-live"></div><div class="wa-spots"></div><div class="wa-curs" aria-hidden="true"></div><div class="wa-peek" aria-hidden="true"><canvas width="${TW}" height="${TH}"></canvas><b></b></div><div class="wa-front"></div></div>`)
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
  host.append(root)
  const get = <T extends HTMLElement>(q: string) => root.querySelector(q) as T
  const canvas = get<HTMLCanvasElement>('.wa-gl')
  const live = get('.wa-live')
  const spots = get('.wa-spots')
  const front = get('.wa-front')
  const peek = get('.wa-peek')
  const off = new AbortController()
  const signal = off.signal

  let style = state.style
  let count = state.sites
  let W = 1
  let H = 1
  let dpr = 1
  let asp = 1.3
  // The camera, in places. z is the logarithm of how many pages fit across: pulling back feels equally heavy at any height.
  const cam = { z: Math.log(across(count)), v: 0, x: 0.5, y: 0.5 }
  const middle = (n: number) => (n > 64 ? 0.75 : across(n) % 2 ? 0.5 : 1)
  cam.x = cam.y = middle(count)
  let done = count // so many stand firmly
  let goal = count // so many are to be seen
  let run = 0 // the front of the current flood
  let band = 1
  let wave = -1
  let dim = 0
  let dimTo = 0
  let shown = 0
  let flip = 0
  let pulse = -1
  let loud = 0
  let flipSeed = 0
  let dirty = true
  let dead = false

  // ---------------------------------------------------------------- graphics
  let gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
  const g2 = gl ? null : canvas.getContext('2d')
  const u: Record<string, WebGLUniformLocation | null> = {}
  const q = innerWidth < 860 ? 320 / TW : 1
  const [tw, th] = [Math.round(TW * q), Math.round(TH * q)]
  let half = 0 // which half of the picture stack is on show
  const banks: (Style | undefined)[] = [undefined, undefined]
  const thumbs: HTMLCanvasElement[] = [] // only without WebGL
  const sheet = document.createElement('canvas')
  sheet.width = tw
  sheet.height = th
  const pen = sheet.getContext('2d', { alpha: false, willReadFrequently: true })!
  function setup() {
    if (!gl) return
    const prog = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(prog))
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(prog, i)!
      u[name] = gl.getUniformLocation(prog, name)
    }
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MAP, MAP, 0, gl.RGBA, gl.UNSIGNED_BYTE, chart())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.uniform1i(u.uMap, 1)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture())
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(tw)) + 1, gl.RGBA8, tw, th, BANK * 2)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 2)
  }
  const art = Promise.all([stock(), fonts()])
  let job = Promise.resolve()
  /** Paints all pages of one fashion into one half of the stack, a few per frame. */
  const fill = (s: Style, h: number, rush: () => boolean) =>
    (job = job.then(async () => {
      await art
      if (dead || banks[h] === s) return
      banks[h] = undefined
      for (let i = 0; i < BANK; i++) {
        pen.setTransform(q, 0, 0, q, 0, 0)
        paint(pen, site(seedOf(i)), s)
        if (gl) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, h * BANK + i, tw, th, 1, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
        else {
          const c = (thumbs[h * BANK + i] ??= document.createElement('canvas'))
          c.width = 160
          c.height = 140
          c.getContext('2d')!.drawImage(sheet, 0, 0, 160, 140)
        }
        if (i % (rush() ? 8 : 2) === 0) await new Promise((ok) => setTimeout(ok, rush() ? 0 : 30))
        if (dead) return
      }
      gl?.generateMipmap(gl.TEXTURE_2D_ARRAY)
      banks[h] = s
      dirty = true
    }))
  let later = 0
  const ahead = () => (later = setTimeout(() => !dead && void fill(order[(order.indexOf(style) + 1) % 4], 1 - half, () => hurry), 2500))
  let hurry = false
  setup()
  const ready = fill(style, 0, () => true).then(() => void ahead())
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal })
  canvas.addEventListener('webglcontextrestored', () => {
    setup()
    banks.fill(undefined)
    void fill(style, half, () => true)
  }, { signal })

  function draw() {
    const cell = (W * 0.985) / Math.exp(cam.z)
    if (g2) return flat(cell)
    if (!gl) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    const f = (n: string, v: number) => gl!.uniform1f(u[n], v)
    gl.uniform2f(u.uRes, canvas.width, canvas.height)
    gl.uniform2f(u.uCam, cam.x, cam.y)
    gl.uniform3fv(u.uDecay, decay(goal))
    gl.uniform3fv(u.uGlow, accent[wave >= 0 ? next : style])
    f('uPx', cell * dpr), f('uAsp', asp), f('uOld', Math.min(done, 1e9)), f('uNew', Math.min(goal, 1e9)), f('uPulse', pulse), f('uFront', run), f('uBand', band)
    f('uSquare', count > 64 ? 0 : across(count)), f('uWave', wave), f('uDim', dim), f('uBend', Math.max(-0.5, Math.min(0.5, cam.v * 0.16)))
    f('uShow', shown), f('uFlip', flip), f('uSeed', flipSeed), f('uDpr', dpr), f('uCrop', TW / TH / asp)
    gl.uniform2f(u.uTint, weather[style], weather[next])
    f('uFrom', half * BANK), f('uTo', (1 - half) * BANK)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  /** Without WebGL the wall stays closer and simpler. */
  function flat(cell: number) {
    const s = Math.max(cell, 14) * dpr
    g2!.clearRect(0, 0, canvas.width, canvas.height)
    g2!.globalAlpha = shown * (1 - dim * 0.7)
    const [nx, ny] = [Math.ceil(canvas.width / s / 2) + 1, Math.ceil((canvas.height / s / 2) * asp) + 1]
    for (let y = -ny; y <= ny; y++)
      for (let x = -nx; x <= nx; x++) {
        const t = place(x, y) < done ? 1 : Math.min(1, Math.max(0, (run - place(x, y)) / band))
        const c = place(x, y) < goal && t && thumbs[half * BANK + layerAt(x, y, goal)]
        if (c) g2!.drawImage(c, 0, 0, 160, (160 / asp), canvas.width / 2 + (x + 0.5 - cam.x - t * 0.475) * s, canvas.height / 2 + ((y + 0.5 - cam.y - t * 0.475) * s) / asp, s * 0.95 * t, (s * 0.95 * t) / asp)
      }
  }

  // ---------------------------------------------------------------- the first four are real pages
  type Live = { i: number; el: HTMLElement; x: number; y: number }
  const lives: Live[] = []
  const spot = (i: number) => [[0, 0], [1, 0], [1, 1], [0, 1]][i]
  function born(i: number) {
    const el = page(site(i), style)
    el.classList.add('wa-card')
    el.tabIndex = 0
    live.append(el)
    const [x, y] = spot(i)
    const l = { i, el, x, y }
    lives.push(l)
    wire(el, site(i))
    dirty = true
    return l
  }
  let building = false
  async function build() {
    if (building) return
    building = true
    while (goal < Math.min(count, 4) && count < 10 && !dead) {
      const i = goal
      const fast = () => (count > i + 1 ? 3 : i ? 1.6 : 1)
      const { el } = born(i)
      el.classList.add('wa-raw')
      const go = html(`<button class="wa-pub" tabindex="-1">${tr('Veröffentlichen', 'Publish')}</button>`)
      const hand = html(`<i class="wa-cur wa-in"><b>Kai</b></i>`)
      el.append(go, hand)
      const parts = [...el.querySelectorAll<HTMLElement>('[data-b]')]
      const head = el.querySelector('h4')!
      const text = head.innerHTML
      await wait(420 / fast())
      for (const [j, p] of parts.entries()) {
        p.classList.add('wa-hit')
        plop(j % 5)
        if (p === head) await type(head, text, 620 / fast())
        await wait(95 / fast())
      }
      hand.classList.add('wa-to')
      await wait(480 / fast())
      hand.classList.add('wa-click')
      go.classList.add('wa-down')
      tap()
      await wait(230 / fast())
      go.textContent = tr('Online', 'Live')
      go.classList.add('wa-on')
      el.classList.remove('wa-raw')
      if (dead) return
      done = goal = Math.max(goal, i + 1)
      dirty = true
      await wait(520 / fast())
      go.remove()
      hand.remove()
      if (!i) void wait(2600).then(() => !dead && extras(el, site(0))) // first you may read it
    }
    building = false
    if (count > goal) flood()
  }
  async function type(el: HTMLElement, text: string, ms: number) {
    const parts = text.match(/<[^>]+>|&[^;]+;|./g)!
    el.style.minHeight = el.offsetHeight + 'px'
    for (let k = 0; k <= parts.length && !dead; k += 2) {
      el.innerHTML = parts.slice(0, k).join('') + '<s></s>'
      await wait((ms / parts.length) * 2)
    }
    el.innerHTML = text
    el.style.minHeight = ''
  }

  /** Cookie banner, chat, counter: whatever every page has. */
  function extras(el: HTMLElement, s: Site) {
    if (s.blank || el.querySelector('.wa-cookie')) return
    const first = tr('Wir verwenden Cookies. Welche, wissen wir auch nicht.', 'We use cookies. We don’t know which ones either.')
    const cookie = html(`<div class="wa-cookie"><p>${first}</p><button>${tr('Ja', 'Yes')}</button><button>${tr('Auch ja', 'Also yes')}</button></div>`)
    const chat = html(`<div class="wa-chat"><div hidden><p>${tr(`Hallo! Ich bin der Assistent von ${esc(s.name)}. Ich weiß nichts, aber sofort.`, `Hi! I’m the ${esc(s.name)} assistant. I know nothing, instantly.`)}</p><button>${tr('Mensch sprechen', 'Talk to a human')}</button></div><button aria-label="Chat"><b>1</b></button></div>`)
    const more = tr(
      ['Danke. Das war der erste.', 'Dieser Hinweis verwendet ebenfalls Cookies.', 'Fast geschafft. Es gibt keinen Fortschritt.'],
      ['Thank you. That was the first one.', 'This notice also uses cookies.', 'Nearly there. There is no progress.'],
    )
    let k = 0
    cookie.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('button')) return
      tap()
      if (k === more.length) return cookie.remove()
      cookie.firstElementChild!.textContent = more[k++]
      cookie.classList.toggle('wa-nudge')
    })
    const [box, bubble] = [chat.children[0] as HTMLElement, chat.children[1] as HTMLElement]
    bubble.onclick = () => {
      box.hidden = !box.hidden
      bubble.innerHTML = box.hidden ? '' : '<i></i>'
      plop(3)
    }
    const human = box.querySelector('button')!
    const lines = tr(
      ['Gern. Ich verbinde Sie mit einem Menschen.', 'Hallo, hier ist ein Mensch. Ich bin auch der Assistent.', 'Der letzte Mensch hat um 17 Uhr Feierabend gemacht. 2025.'],
      ['Of course. Connecting you to a human.', 'Hello, this is a human. I am also the assistant.', 'The last human clocked off at 5 p.m. In 2025.'],
    )
    let j = 0
    human.onclick = () => {
      human.before(html(`<p>${lines[j++]}</p>`))
      plop(j)
      if (j === lines.length) human.remove()
    }
    el.append(cookie, chat)
  }
  /** Every button does something. None of it helps. */
  function wire(el: HTMLElement, s: Site) {
    const answers = tr(
      ['Wird gestartet …', 'Sie sind auf der Warteliste', 'Platz 1 von 1', 'Bitte warten. Auf nichts.'],
      ['Starting …', 'You’re on the waitlist', 'Position 1 of 1', 'Please hold. For nothing.'],
    )
    let k = 0
    el.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button')
      if (!b || el.matches('.wa-raw')) return
      if (el.matches('.wa-card') && cam.z > 0.3) return
      if (b.matches('.wa-go, nav button')) {
        tap()
        const n = (k = Math.min(k + 1, answers.length)) - 1
        const go = el.querySelector('.wa-go')!
        go.textContent = s.blank ? tr('Auch ja', 'Also yes') : answers[n]
      } else if (b.matches('.wa-more')) {
        plop(rnd(6))
        el.querySelector('figure')?.classList.toggle('wa-spin')
      }
    })
  }

  // ---------------------------------------------------------------- from a few to far too many
  function flood() {
    if (count <= goal) return
    if (goal < 4 && count <= 4) return void build()
    done = done === goal ? goal : Math.max(done, Math.floor(run - band))
    run = Math.max(run, done)
    const more = Math.min(count, 2e5) - Math.min(done, 2e5) // further out nobody can see
    const leap = count / Math.max(1, goal) - 1
    goal = count
    band = 1 + more * 0.2
    run = Math.min(run, 2e5)
    if (count < 1e5 && leap > 0.1) cam.v -= Math.min(0.5, 0.15 + leap * 0.15) // a breath in before the camera falls back
    if (count > 60) pulse = 0
    if (leap > 0.1 && count > 60 && last > loud) (loud = last + 5000), count > 2000 ? boom() : thud()
    if (count < 400) cursors()
    dirty = true
  }
  const curs = get('.wa-curs')
  let nap = 0
  /** He has been given colleagues. They are all called Kai. */
  function cursors() {
    if (!curs.children.length) for (const n of ['Kai', 'Kai 2', 'Kai 3', tr('Kai (Praktikum)', 'Kai (intern)')]) curs.append(html(`<i class="wa-cur"><b>${n}</b></i>`))
    ;[...curs.children].forEach((c, i) => {
      const a = rnd(628) / 100
      const r = 0.3 + rnd(16) / 100
      ;(c as HTMLElement).style.cssText = `left:${50 + Math.cos(a) * r * 100}%;top:${50 + Math.sin(a) * r * 100}%`
      c.classList.remove('wa-click')
      setTimeout(() => c.classList.add('wa-click'), (520 + i * 70) / speed)
    })
    curs.classList.add('wa-on')
    clearTimeout(nap)
    nap = setTimeout(() => curs.classList.remove('wa-on'), 1900 / speed)
  }

  // ---------------------------------------------------------------- pages by people, small, in the wall
  type Spot = { id: string; el: HTMLButtonElement; kept: boolean; x: number; y: number }
  const small: Spot[] = []
  function settle(id: string, kept: boolean) {
    const h = home(id)
    const s = better(id)
    const el = html<HTMLButtonElement>(`<button class="wa-spot ${kept ? 'wa-kept' : 'wa-lost'}" aria-label="${esc(kept ? h.title : s.name)}"><canvas width="${tw}" height="${th}"></canvas></button>`)
    const one = { id, el, kept, x: -1, y: -1 }
    small.push(one)
    spots.append(el)
    redraw(one)
    el.onclick = () => (kept ? visit(id) : open(better(id), el.getBoundingClientRect()))
    const tip = () => label(el.getBoundingClientRect(), kept ? `${h.url} · ${tr('seit', 'since')} ${h.year}` : `${s.url} · ${tr('früher', 'formerly')} ${h.title}`)
    el.onpointerenter = tip
    el.onfocus = tip
    el.onpointerleave = el.onblur = hidePeek
    dirty = true
    return one
  }
  function redraw(s: Spot) {
    const g = s.el.querySelector('canvas')!.getContext('2d')!
    g.setTransform(q, 0, 0, q, 0, 0)
    if (s.kept) void load(`/web/${s.id}.webp`).decode().catch(() => {}).then(() => paintHome(g, home(s.id)))
    else void art.then(() => paint(g, better(s.id), style))
  }
  /** Where a page by a person belongs: always the same corner of the picture, on the nearest free place. */
  function target(s: Spot) {
    const k = across(count)
    const c = (W * 0.985) / k
    const m = middle(count)
    const used = new Set<string>()
    for (const o of small) {
      const [fx, fy] = stands[Number(o.id[1])]
      let [x, y] = [Math.floor(((fx - 0.5) * W) / c + m), Math.floor(((fy - 0.5) * H * asp) / c + m)]
      for (let t = 0; k < 12 && t < 9 && used.has(x + ',' + y); t++) t % 3 === 2 ? (y += y > 0 ? -1 : 1, x--) : (x += x > 0 ? -1 : 1)
      used.add(x + ',' + y)
      if (o === s) return { x: W / 2 + (x + 0.5 - m) * c, y: H / 2 + ((y + 0.5 - m) * c) / asp, w: size(s, c) }
    }
    return { x: 0, y: 0, w: 0 }
  }
  /** Those that were left alone refuse to become smaller. */
  const size = (s: Spot, cell: number) => (s.kept ? Math.max(cell * 0.95, Math.min(58, W * 0.085)) : cell * 0.95)
  const kick = (el: HTMLElement) => el.animate([{ scale: '1' }, { scale: '1.25', rotate: '-4deg' }, { scale: '1' }], { duration: 420 / speed, easing: 'ease-out' })

  // ---------------------------------------------------------------- looking closer
  let at = ''
  function hidePeek() {
    at = ''
    peek.classList.remove('wa-on')
  }
  function label(r: DOMRect, text: string) {
    const o = root.getBoundingClientRect()
    peek.classList.add('wa-on', 'wa-only')
    peek.querySelector('b')!.textContent = text
    peek.style.width = ''
    peek.style.left = Math.max(4, Math.min(W - peek.offsetWidth - 4, r.left - o.left + (r.width - peek.offsetWidth) / 2)) + 'px'
    peek.style.top = Math.max(4, r.top - o.top - 34) + 'px'
  }
  const under = (e: PointerEvent | MouseEvent) => {
    const o = root.getBoundingClientRect()
    const c = (W * 0.985) / Math.exp(cam.z)
    const x = Math.floor((e.clientX - o.left - W / 2) / c + cam.x)
    const y = Math.floor(((e.clientY - o.top - H / 2) * asp) / c + cam.y)
    const n = place(x, y)
    if (n >= goal || !banks[half] || Math.max(Math.abs(x), Math.abs(y)) > 250) return
    const l = layerAt(x, y, goal)
    // Too small to be read from here: then it may as well be one of the other ideas.
    const seed = c < 90 && l < 40 ? Math.floor(rand(x, y) * ideas) : seedOf(l)
    const s = { ...site(seed) }
    if (n >= 40) s.url = s.url.replace('.', `-${n + 1}.`)
    return { x, y, c, s, key: x + ',' + y, rect: new DOMRect(o.left + W / 2 + (x - cam.x) * c, o.top + H / 2 + ((y - cam.y) * c) / asp, c, c / asp) }
  }
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || Math.abs(cam.v) > 0.25 || front.childElementCount) return
    const f = under(e)
    if (!f) return hidePeek()
    if (f.key === at) return
    at = f.key
    const g = peek.querySelector('canvas')!.getContext('2d')!
    paint(g, f.s, style)
    peek.querySelector('b')!.textContent = f.s.url
    const w = Math.max(f.c * 1.06, Math.min(230, W * 0.4))
    const o = root.getBoundingClientRect()
    const h = w / (TW / TH)
    peek.style.width = w + 'px'
    const y = f.c > 180 ? f.rect.top - o.top - 8 : f.rect.top - o.top - h - 12 > 0 ? f.rect.top - o.top - h - 12 : f.rect.bottom - o.top + 10
    peek.style.left = Math.max(4, Math.min(W - w - 4, f.rect.left - o.left + f.c / 2 - w / 2)) + 'px'
    peek.style.top = y + 'px'
    peek.classList.remove('wa-only')
    peek.classList.add('wa-on')
  }, { signal })
  canvas.addEventListener('pointerleave', hidePeek, { signal })
  canvas.addEventListener('click', (e) => {
    const f = under(e)
    if (f && !front.childElementCount) open(f.s, f.rect)
  }, { signal })
  live.addEventListener('click', (e) => {
    const l = lives.find((x) => x.el.contains(e.target as Node))
    if (l && cam.z > 0.3 && !l.el.matches('.wa-raw')) open(site(l.i), l.el.getBoundingClientRect())
  }, { signal })
  live.addEventListener('keydown', (e) => e.key === 'Enter' && (e.target as HTMLElement).matches('.wa-card') && (e.target as HTMLElement).click(), { signal })
  addEventListener('keydown', (e) => e.key === 'Escape' && leave(), { signal })

  const fly = (el: HTMLElement, r: { left: number; top: number; width: number; height: number }, away: boolean, ms: number) => {
    const o = el.getBoundingClientRect()
    const small = `translate(${r.left + r.width / 2 - o.left - o.width / 2}px,${r.top + r.height / 2 - o.top - o.height / 2}px) scale(${r.width / o.width},${r.height / o.height})`
    const steps = [{ transform: small }, { transform: 'none' }]
    return el.animate(away ? steps.reverse() : steps, { duration: ms / speed, easing: away ? 'cubic-bezier(.6,-.2,.5,1)' : 'cubic-bezier(.2,1.15,.35,1)', fill: 'both' })
  }
  let leave = () => {}
  /** One page, large, with everything a page like this has. */
  function show_(el: HTMLElement, from: DOMRect) {
    leave()
    hidePeek()
    const w = html(`<div class="wa-open"></div>`)
    w.append(el)
    if (!el.querySelector('.wa-x')) el.append(html(`<button class="wa-x" aria-label="${tr('Schließen', 'Close')}"><i></i></button>`))
    front.append(w)
    dimTo = 0.75
    dirty = true
    tap()
    fly(el, from, false, 420)
    leave = () => {
      leave = () => {}
      shut()
      dimTo = 0
      dirty = true
      fly(el, from, true, 240).onfinish = () => w.remove()
    }
    const go = () => leave()
    el.querySelector<HTMLElement>('.wa-x')!.onclick = go
    w.onclick = (e) => e.target === w && go()
  }
  function open(s: Site, from: DOMRect) {
    const el = page(s, style)
    el.classList.add('wa-large')
    show_(el, from)
    wire(el, s)
    setTimeout(() => el.isConnected && extras(el, s), 700 / speed)
  }
  function visit(id: string) {
    const s = small.find((x) => x.id === id)!
    const { el, tick } = homepage(home(id))
    alive(el, id)
    show_(el, s.el.getBoundingClientRect())
    setTimeout(tick, 900 / speed)
  }

  // ---------------------------------------------------------------- pages by people, large
  let now: { el: HTMLElement; id: string } | undefined
  function alive(el: HTMLElement, id: string) {
    const n = Number(id[1])
    el.querySelector<HTMLElement>('.wa-foto')!.onclick = (e) => {
      const f = e.currentTarget as HTMLElement
      f.querySelector('.wa-squeak')?.remove()
      f.append(html(`<span class="wa-squeak">${squeak[n]}</span>`))
      plop(n)
    }
    const notes = tr(['War hier. Schöne Seite.', 'War noch mal hier.', 'Bin immer noch hier. Hier ist es ruhig.'], ['Was here. Lovely page.', 'Came back.', 'Still here. It’s quiet here.'])
    let k = 0
    const sign = el.querySelector<HTMLElement>('.wa-sign')
    if (sign)
      sign.onclick = () => {
        const p = html(`<p class="wa-mine"><b>${tr('Sie, eben:', 'You, just now:')}</b>${notes[k++]}</p>`)
        sign.before(p)
        tap()
        if (k === notes.length) sign.remove()
        const doc = el.querySelector('.wa-doc')!
        doc.scrollBy({ top: Math.max(0, p.getBoundingClientRect().bottom - doc.getBoundingClientRect().bottom + 70), behavior: 'smooth' })
      }
    const midi = el.querySelector<HTMLElement>('.wa-midi')
    if (midi)
      midi.onclick = async () => {
        // Every voice the choir has, one after the other.
        for (const t of [3, 5, 7, 8, 7, 5, 3, 3]) {
          plop(t)
          await wait(210)
        }
      }
  }
  async function show(id: string) {
    leave()
    hidePeek()
    curs.classList.remove('wa-on')
    now?.el.remove()
    const { el, tick } = homepage(home(id))
    now = { el, id }
    front.append(el)
    alive(el, id)
    el.classList.add('wa-dial')
    dimTo = 1
    dirty = true
    el.querySelector<HTMLElement>('.wa-title .wa-x')!.onclick = () => {
      nope()
      el.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '6px' }, { translate: '0' }], { duration: 200 })
    }
    const r = front.getBoundingClientRect()
    const [fx, fy] = stands[Number(id[1])]
    fly(el, { left: r.left + W * fx, top: r.top + H * fy, width: 60, height: 46 }, false, 700)
    thud()
    await wait(1500)
    tick()
    await wait(200)
    el.classList.remove('wa-dial')
  }
  /** The page in front shrinks into its place. */
  async function join(el: HTMLElement, id: string, kept: boolean) {
    const s = settle(id, kept)
    const t = target(s)
    s.x = t.x
    s.y = t.y
    const r = root.getBoundingClientRect()
    s.el.style.visibility = 'hidden'
    dimTo = 0
    dirty = true
    const w = Math.max(6, t.w)
    await fly(el, { left: r.left + t.x - w / 2, top: r.top + t.y - w / asp / 2, width: w, height: w / asp }, true, 760).finished.catch(() => {})
    el.remove()
    s.el.style.visibility = ''
    now = undefined
    if (kept) {
      thud()
      kick(s.el)
    } else plop(1)
  }
  async function improve(id: string) {
    if (now?.id !== id) await show(id)
    const { el } = now!
    const doc = el.querySelector<HTMLElement>('.wa-doc')!
    doc.scrollTo({ top: 0, behavior: 'smooth' })
    el.classList.add('wa-scan')
    const state = el.querySelector('.wa-state span')!
    state.textContent = tr('Kai analysiert …', 'Kai is analysing …')
    void sfx('scan', 0.5)
    const marks = [...el.querySelectorAll<HTMLElement>('[data-x]')]
    for (const [i, m] of marks.entries()) {
      m.classList.add('wa-seen')
      if (m.offsetTop < doc.clientHeight) plop(i + 2)
      await wait(330)
    }
    await wait(750)
    const s = better(id)
    const fresh = page(s, style)
    fresh.classList.add('wa-new', 'wa-large')
    const beam = html(`<div class="wa-beam wa-${style}"><b>${tr('Wird verbessert', 'Improving')}</b></div>`)
    const both = html('<div class="wa-both"></div>')
    el.replaceWith(both)
    both.append(el, fresh, beam)
    now!.el = both
    // It hesitates once, at the photo. Then it goes on.
    const way = [0, 0.4, 0.44, 1]
    const when = [0, 0.38, 0.58, 1]
    const time = { duration: 2100 / speed, fill: 'both' as const }
    fresh.animate(way.map((v, i) => ({ clipPath: `inset(0 0 ${100 - v * 100}% 0)`, offset: when[i], easing: 'ease-in-out' })), time)
    const a = beam.animate(way.map((v, i) => ({ top: v * 100 + '%', offset: when[i], easing: 'ease-in-out' })), time)
    await a.finished.catch(() => {})
    beam.remove()
    el.remove()
    plop(6)
    fresh.classList.add('wa-proud')
    // First the headline, then what has become of the guestbook. A click shortens the grief.
    const view = fresh.querySelector('.wa-page')!
    void wait(1700).then(() => view.scrollTo({ top: view.scrollHeight, behavior: 'smooth' }))
    await Promise.race([wait(4300), new Promise((ok) => fresh.addEventListener('click', ok, { once: true }))])
    await join(both, id, false)
  }
  async function keep(id: string) {
    if (now?.id !== id) await show(id)
    const { el } = now!
    el.querySelector('.wa-state span')!.textContent = tr('Bleibt so.', 'Stays like this.')
    el.classList.add('wa-stay')
    tap()
    await wait(900)
    await join(el, id, true)
  }

  // ---------------------------------------------------------------- relaunch
  let next = style
  let jobs = Promise.resolve()
  const restyle = (s: Style) =>
    (jobs = jobs.then(async () => {
      if (s === style || dead) return
      leave()
      hidePeek()
      hurry = true
      clearTimeout(later) // or the fashion after the next would paint over this one
      await ready
      await fill(s, 1 - half, () => true)
      hurry = false
      if (dead) return
      next = s
      wave = 0
      dirty = true
      boom()
      const diag = Math.hypot(W, H) / 2
      const reach = (x: number, y: number) => (Math.hypot(x - W / 2, y - H / 2) / diag + 0.17) / 1.55 * WAVE
      const turned = [
        ...lives.map(async (l) => {
          const r = l.el.getBoundingClientRect()
          const o = root.getBoundingClientRect()
          await wait(reach(r.left - o.left + r.width / 2, r.top - o.top + r.height / 2) - 200)
          await l.el.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }], { duration: 200 / speed, easing: 'ease-in', composite: 'add' }).finished.catch(() => {})
          const old = l.el
          const el = page(site(l.i), s)
          el.classList.add('wa-card')
          el.tabIndex = 0
          el.style.cssText = old.style.cssText
          wire(el, site(l.i))
          old.replaceWith(el)
          l.el = el
          if (!l.i) extras(el, site(0))
          el.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0deg)' }], { duration: 240 / speed, easing: 'ease-out', composite: 'add' })
        }),
        ...small.map(async (x) => {
          await wait(reach(x.x, x.y))
          if (x.kept) return void kick(x.el) // it is asked, too. It says no.
          await x.el.animate([{ rotate: 'y 0deg' }, { rotate: 'y 90deg' }], { duration: 120 / speed }).finished.catch(() => {})
          const g = x.el.querySelector('canvas')!.getContext('2d')!
          paint(g, better(x.id), s)
        }),
      ]
      await new Promise<void>((ok) => (landed = ok))
      half = 1 - half
      style = s
      dirty = true
      await Promise.all(turned)
      ahead()
    }))
  let landed = () => {}
  const WAVE = 1800

  // ---------------------------------------------------------------- the clock
  let last = 0
  let calm = 0
  let raf = 0
  function frame(t: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (t - last) / 1000) * speed
    last = t
    if (state.sites < count) count = state.sites
    if (goal > count && !building) {
      // Somebody has deleted something. The rim crumbles.
      goal = done = Math.max(count, Math.floor(goal * Math.exp(-dt * 4)))
      dirty = true
    }
    const to = Math.log(across(count))
    const away = to - cam.z
    if (Math.abs(away) > 1e-4 || Math.abs(cam.v) > 1e-4) {
      // A heavy camera on a spring: it starts late, swings through and settles.
      cam.v += (away * 7.3 - cam.v * 4.4) * dt
      cam.z += cam.v * dt
      dirty = true
    }
    const m = middle(count)
    if (Math.abs(m - cam.x) > 1e-4) {
      cam.x += (m - cam.x) * (1 - Math.exp(-dt * 3.4))
      cam.y = cam.x
      dirty = true
    }
    if (done < goal) {
      const end = Math.min(goal, 2e5) + band
      run += Math.max(dt * 5, (end - run) * (1 - Math.exp(-dt * 1.9)))
      if (run >= end - Math.max(0.5, band * 0.05)) done = goal
      dirty = true
    }
    if (wave >= 0) {
      wave += (dt * 1000 * 1.55) / WAVE
      if (wave >= 1.55) (wave = -1), landed(), (landed = () => {})
      dirty = true
    }
    if (pulse >= 0) (pulse = pulse > 1.2 ? -1 : pulse + dt * 1.15), (dirty = true)
    if (Math.abs(dimTo - dim) > 0.002) (dim += (dimTo - dim) * (1 - Math.exp(-dt * 9))), (dirty = true)
    if (shown < 1 && banks[half]) (shown = Math.min(1, shown + dt * 5)), (dirty = true)
    // Now and then a few pages are republished for no reason.
    if (flip) (flip = flip + dt * 1.5 >= 1 ? 0 : flip + dt * 1.5), (dirty = true)
    else if ((calm += dt) > 2.6 && goal > 8 && wave < 0 && !dim) (calm = 0), (flip = 0.01), (flipSeed = Math.random())
    if (!dirty) return
    dirty = false
    draw()
    const c = (W * 0.985) / Math.exp(cam.z)
    for (const l of lives) {
      l.el.style.transform = `translate(${(l.x + 0.5 - cam.x) * c}px,${((l.y + 0.5 - cam.y) * c) / asp}px) scale(${c / (W * 0.985)})`
      l.el.style.opacity = String(Math.max(0, Math.min(1, shown < 1 ? 1 : (c / W - 0.4) * 14)))
    }
    if (lives.length && cam.z > 0.95 && count > 4 && shown === 1) for (const l of lives.splice(0)) l.el.remove()
    let moving = false
    for (const s of small) {
      const a = target(s)
      if (s.x < 0) (s.x = a.x), (s.y = a.y)
      s.x += (a.x - s.x) * (1 - Math.exp(-dt * 6))
      s.y += (a.y - s.y) * (1 - Math.exp(-dt * 6))
      if (Math.abs(a.x - s.x) + Math.abs(a.y - s.y) > 0.2) moving = true
      const w = size(s, c)
      s.el.style.width = w + 'px'
      s.el.style.height = w / asp + 'px'
      s.el.style.left = s.x + 'px'
      s.el.style.top = s.y + 'px'
      s.el.hidden = w < 12
    }
    root.classList.toggle('wa-dim', dim > 0.3)
    if (moving) dirty = true
  }
  const sized = new ResizeObserver(() => {
    W = root.clientWidth || 1
    H = root.clientHeight || 1
    dpr = Math.min(2, devicePixelRatio || 1)
    asp = Math.max(TW / TH, W / H)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    root.style.setProperty('--wa-a', String(asp))
    dirty = true
  })
  sized.observe(root)
  W = root.clientWidth
  H = root.clientHeight

  for (let i = 0; i < Math.min(count, count > 4 ? 0 : 4); i++) born(i)
  if (count === 1) extras(lives[0].el, site(0))
  run = count + 1
  for (const id of state.kept) settle(id, true)
  for (const id of state.lost) settle(id, false)
  raf = requestAnimationFrame(frame)

  return {
    add(n) {
      count = Math.max(state.sites, 0) || count + n
      if (goal < 4 && count <= 4) void build()
      else if (!building) flood()
      dirty = true
    },
    show,
    improve,
    keep,
    restyle,
    destroy() {
      dead = true
      off.abort()
      sized.disconnect()
      cancelAnimationFrame(raf)
      clearTimeout(later)
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
      gl = null
      root.remove()
    },
  }
}
