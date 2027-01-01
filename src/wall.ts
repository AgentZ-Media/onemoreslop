import '@fontsource-variable/jetbrains-mono/wght.css'
import './wall.css'
import { boom, close as shut, plop, sfx, tap, thud } from './audio'
import { esc, game, html, load, on, phone, rnd, rule, speed, wait } from './kit'
import { better, decor, fonts, glue, home, homepage, homes, ordered, page, paint, paintHome, paintOne, site, stock, TH, total as ideas, TW, type Site, type Style } from './sites'
import { extras, frame as framed, lively, wire } from './use'
import { tr } from './lang'

/** A page somebody made by hand. */
export type Human = { id: string; title: string; by: string; year: number }
export const humans: Human[] = homes.map(({ id, title, by, year }) => ({ id, title, by, year }))
/** A page with a place of its own, in cells of the wall. `b` cells wide and high. Only pages somebody decided about have one. */
export type Pin = { id: string; x: number; y: number; b: number; t: string[] }
/** The part of the area's memory that the wall can see. */
export type Seen = { sites: number; style: Style; traits: string[]; kept: string[]; lost: string[]; pins: Pin[] }
export interface Wall {
  /** state.sites has changed. Early pages arrive one by one, later in floods; the camera pulls back. */
  grow(): void
  /** A page made by a person comes to the front, big and readable, and stays there until improve or keep. */
  show(id: string): Promise<void>
  /** The page in front is improved before our eyes and joins the others. */
  improve(id: string): Promise<void>
  /** The page in front may stay as it is. It keeps its colours in the wall for good. */
  keep(id: string): Promise<void>
  /** Every page turns over and has state.style and state.traits on its back. `as` shows another fashion without remembering it. */
  turn(as?: Style): Promise<void>
  /** A page that somebody ordered gets a place, or is changed where it stands. */
  pin(id: string, traits: string[]): Promise<void>
  /** Opens a page: one with a place, or any of the others. */
  look(id?: string): void
  /** Nothing moves while nobody is looking. */
  awake(on: boolean): void
  /** Where a pin is on the screen, by the same camera that draws it. */
  rect(id: string): DOMRect | undefined
  /** Somebody is being shown a page right now. */
  busy(): boolean
}

// ---------------------------------------------------------------- which page stands where
// The wall grows in square shells around the first page: 1, 4, 9, 16. Every place has a number, its order of arrival.
const BANK = 48
/** So many pages can have a place of their own, each with a front and a back. */
const PINS = 20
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
uniform vec3 uDecay,uGlow;uniform int uPins;uniform vec4 uPin[20],uPic[20];uniform float uFrom,uTo;uniform vec2 uTint;uniform sampler2DArray uTex;uniform sampler2D uMap;out vec4 o;
float gInk;
// A page on its card: rounded, turned by turn, and what remains visible of it. cell keeps the mipmaps honest for large cards.
vec4 card(vec2 f,vec2 size,float layer,float turn,float fit,float cell){
  float c=abs(cos(turn*3.1416)),r=min(size.x*.022,9.*uDpr);
  f.x/=max(c,.02);f.y*=1.+sin(turn*3.1416)*f.x/size.x*.35;
  vec2 h=size*.5*fit,d=abs(f)-h+r;gInk=length(max(d,0.))+min(max(d.x,d.y),0.)-r;
  vec2 uv=f/(h*2.)+.5;uv.y*=uCrop;
  return vec4(textureGrad(uTex,vec3(clamp(uv,.002,.998),layer),vec2(1./cell,0.),vec2(0.,1.143/cell)).rgb,clamp(.5-gInk*max(c,.02),0.,1.));
}
float side(float v){return v>0.?2.*v:1.-2.*v;}
vec4 wall(vec2 p,vec2 size);
void main(){
  vec2 q=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uRes*.5;
  vec2 e=q/uRes;q*=1.+uBend*dot(e,e);
  vec2 size=vec2(uPx,uPx/uAsp),p=q/size+uCam;
  o=wall(p,size);
  // Pages with a place of their own are looked up with the same p. They cannot be anywhere else than in the wall.
  for(int i=0;i<uPins;i++){
    vec4 a=uPin[i],b=uPic[i];if(b.w<=0.)continue;
    vec2 mid=a.xy+a.z*.5,f=(p-mid)*size;float w=a.z*b.w;
    if(abs(f.x)>w*size.x*.56||abs(f.y)>w*size.y*.56)continue;
    float turn=b.z;
    if(uWave>=0.&&a.w<.5){float k=clamp((uWave-length((mid-uCam)*size)/length(uRes*.5))/.34,0.,1.);turn=k*k*(3.-2.*k);}
    vec4 c=card(f,size*w,turn>.5?b.y:b.x,turn,.965,uPx*w);
    float lit=sin(turn*3.1416);
    c.rgb=mix(c.rgb,uGlow,lit*.5);
    float grey=dot(c.rgb,vec3(.3,.6,.1));c.rgb=mix(c.rgb,vec3(grey)*.42+vec3(.05,.04,.08),uDim*.82);
    float sh=.5*(1.-smoothstep(0.,max(2.*uDpr,size.x*w*.03),gInk))*step(0.,gInk);
    o=mix(o,vec4(0,0,0,1),sh*uShow);
    o=mix(o,vec4(c.rgb,1),c.a*uShow);
  }
}
vec4 wall(vec2 p,vec2 size){
  vec4 o;vec2 id=floor(p),f=(p-id-.5)*size;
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
    return o;
  }
  float t=n<uOld?1.:clamp((uFront-n)/uBand,0.,1.);
  if(t<=0.)return vec4(0);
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
  float fit=mix(.95,.985,smoothstep(26.,7.,uPx/uDpr));fit=mix(fit,1.2,smoothstep(5.,2.6,uPx/uDpr));
  vec4 pic=card(f,size,layer+bank,turn,fit*grow*(1.+lit*.03),uPx);
  float a=pic.a,b=gInk;vec3 col=pic.rgb;
  col*=mix(1.,.9+.16*m.b,smoothstep(40.,8.,uPx/uDpr));
  col*=mix(vec3(1),mix(vec3(.8,.93,1.08),vec3(1.1,.86,1.02),smoothstep(.25,.75,m.a)),tint*smoothstep(60.,14.,uPx/uDpr)*step(layer,46.5));
  col=mix(col,uGlow,lit*.55);
  col+=(1.-t)*.25;
  float grey=dot(col,vec3(.3,.6,.1));
  col=mix(col,vec3(grey)*.42+vec3(.05,.04,.08),uDim*.82);
  float sh=uPx>70.*uDpr?.13*(1.-smoothstep(0.,size.x*.026,b))*step(0.,b):0.;
  return vec4(col*a,a+(1.-a)*sh)*uShow;
}`
const accent: Record<Style, [number, number, number]> = { roh: [0.1, 0.1, 0.9], alt: [1, 0.85, 0.2], indigo: [0.55, 0.36, 0.98], neon: [0.13, 0.95, 0.95], creme: [1, 0.72, 0.52], zeitung: [0.78, 1, 0] }
/** From far away the purple ones have weather. Cream and newsprint do not. */
const weather: Record<Style, number> = { roh: 0, alt: 0, indigo: 0.75, neon: 0.9, creme: 0, zeitung: 0 }
/** Pages by people stand here, wherever the wall is just moving to. */
const stands = [[0.18, 0.24], [0.77, 0.3], [0.33, 0.73], [0.67, 0.79], [0.1, 0.52], [0.88, 0.58], [0.45, 0.14], [0.58, 0.52], [0.3, 0.45], [0.62, 0.2], [0.2, 0.86], [0.86, 0.86], [0.5, 0.88], [0.1, 0.1], [0.9, 0.1], [0.42, 0.34], [0.72, 0.6]]
/** Before anything is known about it, a page stands where its name falls. */
const stand = (id: string) => stands[/^h\d$/.test(id) ? Number(id[1]) : 9 + ((id.charCodeAt(0) * 7 + id.charCodeAt(1)) % 8)]

/** `used` hears about every cookie banner somebody has answered. */
export function wall(host: HTMLElement, state: Seen, used: (kind: string, at: DOMRect) => void): Wall {
  const root = html(`<div class="wa-root"><canvas class="wa-gl" tabindex="0" role="button" aria-label="${tr('Irgendeine Website öffnen', 'Open any website')}"></canvas><div class="wa-live"></div><div class="wa-curs" aria-hidden="true"></div><div class="wa-peek" aria-hidden="true"><canvas width="${TW}" height="${TH}"></canvas><b></b></div><div class="wa-front"></div></div>`)
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
  host.append(root)
  const get = <T extends HTMLElement>(q: string) => root.querySelector(q) as T
  const canvas = get<HTMLCanvasElement>('.wa-gl')
  const live = get('.wa-live')
  const front = get('.wa-front')
  const peek = get('.wa-peek')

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

  // ---------------------------------------------------------------- graphics
  let gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
  const g2 = gl ? null : canvas.getContext('2d')
  const u: Record<string, WebGLUniformLocation | null> = {}
  const q = innerWidth < 860 ? 320 / TW : 1
  const [tw, th] = [Math.round(TW * q), Math.round(TH * q)]
  let half = 0 // which half of the picture stack is on show
  const banks = ['', ''] // what is painted on each half
  const thumbs: HTMLCanvasElement[] = [] // only without WebGL
  const sheet = document.createElement('canvas')
  sheet.width = tw
  sheet.height = th
  const pen = sheet.getContext('2d', { alpha: false, willReadFrequently: true })!
  const steps = Array.from({ length: Math.floor(Math.log2(tw)) }, (_, i) => {
    const c = document.createElement('canvas')
    c.width = Math.max(1, tw >> (i + 1))
    c.height = Math.max(1, th >> (i + 1))
    return c.getContext('2d', { alpha: false, willReadFrequently: true })!
  })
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
      u[name.replace('[0]', '')] = gl.getUniformLocation(prog, name)
    }
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MAP, MAP, 0, gl.RGBA, gl.UNSIGNED_BYTE, chart())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.uniform1i(u.uMap, 1)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture())
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(tw)) + 1, gl.RGBA8, tw, th, (BANK + PINS) * 2)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 2)
  }
  const art = Promise.all([stock(), fonts(), glue()])
  let job = Promise.resolve()
  const vh = () => TW / asp
  /** One picture goes onto the stack. */
  function store(layer: number) {
    if (gl) {
      // The smaller versions are made here, for this page alone. Made by the graphics card, it is always all 136 at once: the whole screen stood still for it.
      let from = sheet
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, tw, th, 1, gl.RGBA, gl.UNSIGNED_BYTE, from)
      steps.forEach((g, i) => {
        const c = g.canvas
        g.drawImage(from, 0, 0, c.width, c.height)
        gl!.texSubImage3D(gl!.TEXTURE_2D_ARRAY, i + 1, 0, 0, layer, c.width, c.height, 1, gl!.RGBA, gl!.UNSIGNED_BYTE, c)
        from = c
      })
    }
    else {
      const c = (thumbs[layer] ??= document.createElement('canvas'))
      c.width = 160
      c.height = 140
      c.getContext('2d')!.drawImage(sheet, 0, 0, 160, 140)
    }
  }
  const clean = () => pen.setTransform(q, 0, 0, q, 0, 0)
  /** Paints all pages of one fashion into one half of the stack, a few per frame. */
  const fill = (s: Style, h: number) => {
    const traits = [...state.traits]
    const key = s + traits + asp.toFixed(2)
    return (job = job.then(async () => {
      await art
      if (banks[h] === key) return
      banks[h] = ''
      for (let i = 0; i < BANK; i++) {
        const one = site(seedOf(i))
        clean()
        if (traits.includes('kopf')) pen.setTransform(-q, 0, 0, -q, TW * q, vh() * q)
        paint(pen, one, s)
        if (s !== 'alt' && !one.blank) decor(pen, one, traits, s, vh())
        store(h * BANK + i)
        if (i % 5 === 4) await new Promise((ok) => setTimeout(ok))
      }
      banks[h] = key
      dirty = true
    }))
  }
  setup()
  const ready = fill(style, 0)
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => {
    setup()
    banks.fill('')
    void fill(style, half).then(() => pins.forEach((x) => coat(x, x.face)))
  })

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
    f('uSquare', count > 64 ? 0 : across(count)), f('uWave', wave), f('uDim', dim), f('uBend', bend())
    f('uShow', shown), f('uFlip', flip), f('uSeed', flipSeed), f('uDpr', dpr), f('uCrop', TW / TH / asp)
    gl.uniform2f(u.uTint, weather[style], weather[next])
    f('uFrom', half * BANK), f('uTo', (1 - half) * BANK)
    const [a, b] = [new Float32Array(PINS * 4), new Float32Array(PINS * 4)]
    pins.forEach((x, i) => {
      const at = (BANK + i) * 2
      a.set([x.pin.x, x.pin.y, x.pin.b, firm(x.pin) ? 1 : 0], i * 4)
      b.set([at + x.face, at + 1 - x.face, x.turn, x.size], i * 4)
    })
    gl.uniform4fv(u.uPin, a)
    gl.uniform4fv(u.uPic, b)
    gl.uniform1i(u.uPins, pins.length)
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
    pins.forEach((x, i) => {
      const [w, c] = [x.pin.b * s * 0.95 * x.size, thumbs[(BANK + i) * 2 + x.face]]
      if (c && w) g2!.drawImage(c, 0, 0, 160, 160 / asp, canvas.width / 2 + (x.pin.x + x.pin.b / 2 - cam.x) * s - w / 2, canvas.height / 2 + ((x.pin.y + x.pin.b / 2 - cam.y) * s - w / 2) / asp, w, w / asp)
    })
  }

  // ---------------------------------------------------------------- the first four are real pages
  type Live = { i: number; el: HTMLElement; x: number; y: number }
  const lives: Live[] = []
  const spot = (i: number) => [[0, 0], [1, 0], [1, 1], [0, 1]][i]
  function born(i: number) {
    const el = page(site(i), style, state.traits)
    el.classList.add('wa-card')
    el.tabIndex = 0
    live.append(el)
    const [x, y] = spot(i)
    const l = { i, el, x, y }
    lives.push(l)
    wire(el, site(i), used, () => still(el))
    dirty = true
    return l
  }
  const still = (el: HTMLElement) => !el.matches('.wa-raw') && cam.z <= 0.3
  let building = false
  async function build() {
    if (building) return
    building = true
    while (goal < Math.min(count, 4) && count < 10) {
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
      done = goal = Math.max(goal, i + 1)
      dirty = true
      await wait(520 / fast())
      go.remove()
      hand.remove()
      if (!i) void wait(2600).then(() => el.isConnected && extras(el, site(0), used)) // first you may read it
    }
    building = false
    if (count > goal) flood()
  }
  async function type(el: HTMLElement, text: string, ms: number) {
    const parts = text.match(/<[^>]+>|&[^;]+;|./g)!
    el.style.minHeight = el.offsetHeight + 'px'
    for (let k = 0; k <= parts.length; k += 2) {
      el.innerHTML = parts.slice(0, k).join('') + '<s></s>'
      await wait((ms / parts.length) * 2)
    }
    el.innerHTML = text
    el.style.minHeight = ''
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
    if (count > 60 && leap > 0.02) pulse = 0
    if (leap > 0.1 && count > 60 && last > loud) (loud = last + 5000), count > 2000 ? boom() : thud()
    if (count < 400 && raf) cursors()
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

  // ---------------------------------------------------------------- pages with a place of their own
  // They are part of the picture, not on top of it: same shader, same camera, same frame.
  type Pinned = { pin: Pin; face: 0 | 1; turn: number; size: number; to: number }
  const pins: Pinned[] = []
  const stays = (id: string) => state.kept.includes(id)
  /** No wave turns these. */
  const firm = (p: Pin) => stays(p.id) || p.t.includes('loch')
  /** The cell size the camera is moving to. */
  const rest = () => (W * 0.985) / across(count)
  /** A free block for a page: near its corner of the picture, large enough to be recognised. */
  function free(id: string) {
    const k = across(count)
    const m = middle(count)
    const c = rest()
    const b = k < 4 ? 1 : Math.min(Math.floor(k / 3), Math.max(1, Math.round((phone() ? 70 : 104) / c)))
    const [fx, fy] = stand(id)
    const [hx, hy] = [k / 2, (H * asp) / c / 2]
    const [wx, wy] = [m + (fx - 0.5) * 2 * hx - b / 2, m + (fy - 0.5) * 2 * hy - b / 2]
    let best: { x: number; y: number } | undefined
    let near = 1e9
    for (let y = Math.floor(m - hy); y <= m + hy; y++)
      for (let x = Math.floor(m - hx); x <= m + hx; x++) {
        const d = Math.hypot(x - wx, y - wy)
        if (d >= near || x < m - hx - 0.05 || y < m - hy - 0.05 || x + b > m + hx + 0.05 || y + b > m + hy + 0.05) continue
        if ([[0, 0], [b - 1, 0], [0, b - 1], [b - 1, b - 1]].some(([i, j]) => place(x + i, y + j) >= count)) continue
        if (pins.some((o) => o.pin.id !== id && x < o.pin.x + o.pin.b && o.pin.x < x + b && y < o.pin.y + o.pin.b && o.pin.y < y + b)) continue
        near = d
        best = { x, y }
      }
    return { ...(best ?? { x: 0, y: 0 }), b }
  }
  /** Paints the front or the back of a page with a place. */
  function coat(x: Pinned, face: 0 | 1) {
    const { id, t } = x.pin
    const h = vh()
    clean()
    if (stays(id)) {
      paintHome(pen, home(id))
      pen.strokeStyle = '#ffd21f'
      pen.lineWidth = 20
      pen.strokeRect(10, 10, TW - 20, h - 20)
      if (rule('schutz')) {
        // An enamel sign, like on a house where a poet once lived.
        pen.fillStyle = '#ffffff'
        pen.beginPath()
        pen.roundRect(TW - 168, h - 74, 140, 46, 7)
        pen.fill()
        pen.fillStyle = '#1d4ed8'
        pen.beginPath()
        pen.roundRect(TW - 164, h - 70, 132, 38, 5)
        pen.fill()
        pen.fillStyle = '#ffffff'
        pen.textAlign = 'center'
        pen.font = '800 17px Inter, "Segoe UI", sans-serif'
        pen.fillText(tr('DENKMAL', 'LISTED'), TW - 98, h - 45)
      }
    } else if (id[0] === 'h' && home(id)) {
      paint(pen, better(id), as)
      decor(pen, better(id), state.traits, as, h)
    } else paintOne(pen, id, [...new Set([...t, ...state.traits.filter((k) => k !== 'kopf')])], as, h)
    store((BANK + pins.indexOf(x)) * 2 + face)
    dirty = true
  }
  let as = style
  const add = (pin: Pin, size: number) => {
    const x: Pinned = { pin, face: 0, turn: 0, size, to: 1 }
    pins.push(x)
    return x
  }
  /** Gives a page its place. Beyond `PINS` the oldest order goes back into the crowd. */
  function settle(id: string, t: string[]) {
    const old = pins.find((x) => x.pin.id === id)
    if (old) return old
    if (pins.length >= PINS) return
    const pin: Pin = { id, ...free(id), t }
    state.pins.push(pin)
    return add(pin, 0)
  }
  const bend = () => Math.max(-0.5, Math.min(0.5, cam.v * 0.16))
  /** The same lens as in the shader, backwards: from the wall to the screen. */
  const seen = (x: number, y: number) => {
    let k = 1
    for (let i = 0; i < 6; i++) k = 1 + bend() * ((x / k / W) ** 2 + (y / k / H) ** 2)
    return [W / 2 + x / k, H / 2 + y / k]
  }
  const box = (p: Pin, size = 1) => {
    const c = (W * 0.985) / Math.exp(cam.z)
    const [mx, my, r] = [(p.x + p.b / 2 - cam.x) * c, ((p.y + p.b / 2 - cam.y) * c) / asp, (p.b * c * size) / 2]
    const [[l], [e], [, o], [, u]] = [seen(mx - r, my), seen(mx + r, my), seen(mx, my - r / asp), seen(mx, my + r / asp)]
    return { x: (l + e) / 2, y: (o + u) / 2, w: e - l, h: u - o }
  }
  const onScreen = (p: Pin) => {
    const [o, b] = [root.getBoundingClientRect(), box(p)]
    return new DOMRect(o.left + b.x - b.w / 2, o.top + b.y - b.h / 2, b.w, b.h)
  }
  /** Turns one page over, or lets it come in. */
  async function flipTo(x: Pinned) {
    coat(x, x.size ? ((1 - x.face) as 0 | 1) : x.face)
    if (!x.size) return void (x.to = 1)
    x.turn = 0.001
    dirty = true
    while (x.turn) await wait(60)
  }
  async function pin(id: string, traits: string[]) {
    await ready
    let x = pins.find((p) => p.pin.id === id)
    if (x && x.pin.b * rest() < 50) {
      // Too far away by now. The customer gets a new one, further to the front.
      x.to = 0
      dirty = true
      while (x.size) await wait(40)
      Object.assign(x.pin, free(id))
    }
    x ??= settle(id, traits)
    if (!x) return
    x.pin.t = traits
    await flipTo(x)
  }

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
    const [wx, wy] = [(e.clientX - o.left - W / 2) / c + cam.x, ((e.clientY - o.top - H / 2) * asp) / c + cam.y]
    const mine = pins.find(({ pin: p, size }) => size && wx >= p.x && wx < p.x + p.b && wy >= p.y && wy < p.y + p.b)
    if (mine) return { x, y, c, s: site(0), key: mine.pin.id, rect: onScreen(mine.pin), pin: mine.pin }
    if (n >= goal || !banks[half] || Math.max(Math.abs(x), Math.abs(y)) > 250) return
    const l = layerAt(x, y, goal)
    // Too small to be read from here: then it may as well be one of the other ideas.
    const seed = c < 90 && l < 40 ? Math.floor(rand(x, y) * ideas) : seedOf(l)
    const s = { ...site(seed) }
    if (n >= 40) s.url = s.url.replace('.', `-${n + 1}.`)
    return { x, y, c, s, key: x + ',' + y, rect: new DOMRect(o.left + W / 2 + (x - cam.x) * c, o.top + H / 2 + ((y - cam.y) * c) / asp, c, c / asp), pin: undefined as Pin | undefined }
  }
  /** Painting a page takes a moment. While the pointer is running across hundreds of them, only now and then one is shown. */
  let peeked = 0
  let later = 0
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || Math.abs(cam.v) > 0.25 || front.childElementCount) return
    clearTimeout(later)
    const f = under(e)
    if (!f) return hidePeek()
    if (f.key === at) return
    const soon = peeked + 90 - performance.now()
    if (soon > 0) later = window.setTimeout(() => closer(e), soon)
    else closer(e)
  })
  function closer(e: PointerEvent) {
    const f = front.childElementCount ? undefined : under(e)
    if (!f) return hidePeek()
    peeked = performance.now()
    at = f.key
    if (f.pin) return label(f.rect, titled(f.pin))
    const g = peek.querySelector('canvas')!.getContext('2d')!
    paint(g, f.s, style)
    if (!f.s.blank) decor(g, f.s, state.traits.filter((t) => t !== 'kopf'), style, TH)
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
  }
  canvas.addEventListener('pointerleave', () => (clearTimeout(later), hidePeek()))
  canvas.addEventListener('click', (e) => {
    const f = under(e)
    if (f && !front.childElementCount) f.pin ? visit(f.pin) : open(f.s, f.rect)
  })
  canvas.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && (e.preventDefault(), look()))
  const titled = ({ id, t }: Pin) => {
    if (t.includes('loch')) return tr('Offline. Sie wollte das so.', 'Offline. It wanted to be.')
    if (id[0] !== 'h' || !humans.some((h) => h.id === id)) return ordered(id).url
    const h = home(id)
    return stays(id) ? `${h.url} · ${tr('seit', 'since')} ${h.year}` : `${better(id).url} · ${tr('früher', 'formerly')} ${h.title}`
  }
  function look(id?: string) {
    if (front.childElementCount) return
    const p = pins.find((x) => x.pin.id === id)
    if (p) return visit(p.pin)
    const r = root.getBoundingClientRect()
    open(site(rnd(Math.min(ideas, Math.max(1, goal)))), new DOMRect(r.left + W / 2 - 50, r.top + H / 2 - 40, 100, 80))
  }
  live.addEventListener('click', (e) => {
    const l = lives.find((x) => x.el.contains(e.target as Node))
    if (l && cam.z > 0.3 && !l.el.matches('.wa-raw') && !front.childElementCount) open(site(l.i), l.el.getBoundingClientRect())
  })
  live.addEventListener('keydown', (e) => e.key === 'Enter' && (e.target as HTMLElement).matches('.wa-card') && (e.target as HTMLElement).click())
  addEventListener('keydown', (e) => e.key === 'Escape' && raf && leave())

  const fly = (el: HTMLElement, r: { left: number; top: number; width: number; height: number }, away: boolean, ms: number) => {
    const o = el.getBoundingClientRect()
    const small = `translate(${r.left + r.width / 2 - o.left - o.width / 2}px,${r.top + r.height / 2 - o.top - o.height / 2}px) scale(${r.width / o.width},${r.height / o.height})`
    const steps = [{ transform: small }, { transform: 'none' }]
    return el.animate(away ? steps.reverse() : steps, { duration: ms / speed, easing: away ? 'cubic-bezier(.6,-.2,.5,1)' : 'cubic-bezier(.2,1.15,.35,1)', fill: 'both' })
  }
  let leave = () => {}
  /** One page, large, with everything a page like this has. */
  function show_(el: HTMLElement, from: DOMRect, back: () => DOMRect = () => from) {
    leave()
    hidePeek()
    const w = framed(el, front, () => leave())
    dimTo = 0.75
    dirty = true
    tap()
    fly(el, from, false, 420)
    leave = () => {
      leave = () => {}
      shut()
      dimTo = 0
      dirty = true
      fly(el, back(), true, 240).onfinish = () => w.remove()
    }
  }
  function open(s: Site, from: DOMRect, traits = state.traits, back?: () => DOMRect) {
    const el = page(s, style, traits, true)
    el.classList.add('wa-large')
    show_(el, from, back)
    wire(el, s, used, () => true)
    setTimeout(() => el.isConnected && extras(el, s, used, true), 900 / speed)
  }
  /** A page with a place: by a person, ordered, or hardly a page at all. */
  function visit(p: Pin) {
    const at = () => onScreen(p)
    if (stays(p.id)) {
      const { el, tick } = lively(home(p.id))
      show_(el, at(), at)
      setTimeout(tick, 900 / speed)
      return
    }
    if (p.t.includes('loch')) return plop(0)
    if (p.id[0] === 'h' && humans.some((h) => h.id === p.id)) return open(better(p.id), at(), undefined, at)
    if (!p.t.includes('leer') && !p.t.includes('papier')) return open(ordered(p.id), at(), [...new Set([...p.t, ...state.traits])], at)
    const el = html(`<article class="wa-site wa-roh wa-large wa-sheet2" aria-label="${ordered(p.id).name}"><canvas width="${TW * 2}" height="${TH * 2}"></canvas></article>`)
    const g = document.adoptNode(el).querySelector('canvas')!.getContext('2d')!
    g.scale(2, 2)
    paintOne(g, p.id, p.t, style, TH)
    el.style.background = `rgb(${g.getImageData(6, TH * 2 - 6, 1, 1).data.slice(0, 3).join()})`
    show_(el, at(), at)
  }

  // ---------------------------------------------------------------- pages by people, large
  let now: { el: HTMLElement; id: string } | undefined
  async function show(id: string) {
    leave()
    hidePeek()
    curs.classList.remove('wa-on')
    now?.el.remove()
    const { el, tick } = lively(home(id))
    now = { el, id }
    front.append(el)
    el.classList.add('wa-dial')
    dimTo = 1
    dirty = true
    el.querySelector('.wa-title .wa-x')!.remove() // the question has to be answered first
    const r = front.getBoundingClientRect()
    const [fx, fy] = stand(id)
    fly(el, { left: r.left + W * fx, top: r.top + H * fy, width: 60, height: 46 }, false, 700)
    thud()
    await wait(1500)
    tick()
    await wait(200)
    el.classList.remove('wa-dial')
  }
  /** The page in front shrinks into its place. The place moves with the wall, so the flight is aimed again on every frame. */
  let landing: { el: HTMLElement; x: Pinned; w: number; h: number; t: number; ok: () => void } | undefined
  async function join(el: HTMLElement, id: string) {
    const x = settle(id, [])
    dimTo = 0
    if (x) {
      coat(x, x.face)
      x.to = 0
      for (const a of el.getAnimations()) a.cancel()
      el.style.cssText += `;transform-origin:50% 50%;will-change:transform`
      await new Promise<void>((ok) => {
        landing = { el, x, w: el.offsetWidth, h: el.offsetHeight, t: 0, ok }
        dirty = true
      })
    }
    el.remove()
    now = undefined
    thud()
  }
  function fall(dt: number) {
    if (!landing) return
    const l = landing
    l.t = Math.min(1, l.t + dt / 0.76)
    const k = l.t ** 2 * (3 - 2 * l.t)
    const b = box(l.x.pin, 0.965)
    const mix = (a: number, z: number) => a + (z - a) * k
    l.el.style.transform = `translate(${mix(0, b.x - W / 2)}px,${mix(0, b.y - H / 2)}px) scale(${mix(1, b.w / l.w)},${mix(1, b.h / l.h)})`
    dirty = true
    if (l.t < 1) return
    l.x.size = l.x.to = 1
    landing = undefined
    l.ok()
  }
  async function improve(id: string) {
    if (now?.id !== id) await show(id)
    const { el } = now!
    const doc = el.querySelector<HTMLElement>('.wa-doc')!
    doc.scrollTo({ top: 0, behavior: 'smooth' })
    el.classList.add('wa-scan')
    const foot = el.querySelector('.wa-state span')!
    foot.textContent = tr('Kai analysiert …', 'Kai is analysing …')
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
    await join(both, id)
  }
  async function keep(id: string) {
    if (now?.id !== id) await show(id)
    const { el } = now!
    el.querySelector('.wa-state span')!.textContent = tr('Bleibt so.', 'Stays like this.')
    el.classList.add('wa-stay')
    tap()
    await wait(900)
    await join(el, id)
  }

  // ---------------------------------------------------------------- everything turns over
  let next = style
  let jobs = Promise.resolve()
  const turn = (to: Style = state.style) =>
    (jobs = jobs.then(async () => {
      await ready
      await fill(to, 1 - half)
      as = to
      leave()
      hidePeek()
      for (const x of pins) {
        if (!x.size) continue
        if (firm(x.pin)) {
          // Under all the paint nobody sees them any more: they step forward while everybody is looking at the wave.
          if (x.pin.b * rest() < 44) void ahead(x)
        } else coat(x, (1 - x.face) as 0 | 1)
      }
      next = to
      wave = 0
      dirty = true
      boom()
      for (const l of lives) {
        const old = l.el
        l.el = page(site(l.i), to, state.traits)
        l.el.classList.add('wa-card')
        l.el.tabIndex = 0
        l.el.style.cssText = old.style.cssText
        const el = l.el
        wire(el, site(l.i), used, () => still(el))
        old.replaceWith(el)
        el.animate([{ rotate: 'y -80deg', filter: 'brightness(2)' }, { rotate: 'y 0deg', filter: 'none' }], { duration: 420 / speed, easing: 'ease-out' })
        if (!l.i) extras(el, site(0), used)
      }
      await new Promise<void>((ok) => (landed = ok))
      half = 1 - half
      style = to
      for (const x of pins) if (!firm(x.pin)) x.face = (1 - x.face) as 0 | 1
      dirty = true
    }))
  async function ahead(x: Pinned) {
    x.to = 0
    while (x.size) await wait(40)
    Object.assign(x.pin, free(x.pin.id))
    await wait(700)
    x.to = 1
    dirty = true
  }
  let landed = () => {}
  let over = false
  const WAVE = 1800

  // ---------------------------------------------------------------- the clock
  let last = 0
  let calm = 0
  let raf = 0
  function frame(t: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, Math.max(0, t - last) / 1000) * speed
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
      if (wave >= 1.55) over = true
      dirty = true
    }
    if (pulse >= 0) (pulse = pulse > 1.2 ? -1 : pulse + dt * 1.15), (dirty = true)
    if (Math.abs(dimTo - dim) > 0.002) (dim += (dimTo - dim) * (1 - Math.exp(-dt * 9))), (dirty = true)
    if (shown < 1 && banks[half]) (shown = Math.min(1, shown + dt * 5)), (dirty = true)
    // Now and then a few pages are republished for no reason.
    if (flip) (flip = flip + dt * 1.5 >= 1 ? 0 : flip + dt * 1.5), (dirty = true)
    else if ((calm += dt) > 2.6 && goal > 8 && wave < 0 && !dim) (calm = 0), (flip = 0.01), (flipSeed = Math.random())
    for (const x of pins) {
      if (x.size !== x.to && landing?.x !== x) (x.size += Math.sign(x.to - x.size) * Math.min(Math.abs(x.to - x.size), dt * 4.5)), (dirty = true)
      if (x.turn) {
        x.turn += dt * 1.7
        if (x.turn >= 1) (x.turn = 0), (x.face = (1 - x.face) as 0 | 1)
        dirty = true
      }
    }
    fall(dt)
    if (over) {
      // The backs become the fronts before the next picture is drawn, not one picture later.
      over = false
      wave = -1
      landed()
      landed = () => {}
      return
    }
    if (!dirty || game.covered) return
    dirty = false
    draw()
    const c = (W * 0.985) / Math.exp(cam.z)
    for (const l of lives) {
      l.el.style.transform = `translate(${(l.x + 0.5 - cam.x) * c}px,${((l.y + 0.5 - cam.y) * c) / asp}px) scale(${c / (W * 0.985)})`
      l.el.style.opacity = String(Math.max(0, Math.min(1, shown < 1 ? 1 : (c / W - 0.4) * 14)))
    }
    if (lives.length && cam.z > 0.95 && count > 4 && shown === 1) for (const l of lives.splice(0)) l.el.remove()
    root.classList.toggle('wa-dim', dim > 0.3)
  }
  function measure() {
    if (!root.clientWidth) return // the area is behind a door
    W = root.clientWidth
    H = root.clientHeight || 1
    dpr = Math.min(2, devicePixelRatio || 1)
    asp = Math.max(TW / TH, W / H)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    root.style.setProperty('--wa-a', String(asp))
    dirty = true
  }
  new ResizeObserver(measure).observe(root)
  measure()

  for (let i = 0; i < Math.min(count, count > 4 ? 0 : 4); i++) born(i)
  if (count === 1) extras(lives[0].el, site(0), used)
  run = count + 1
  for (const p of state.pins.splice(0)) state.pins.push(p), add(p, 1)
  void ready.then(() => pins.forEach((x) => coat(x, 0)))
  on('skill', (id) => id === 'schutz' && pins.forEach((x) => stays(x.pin.id) && coat(x, x.face)))

  return {
    grow() {
      count = state.sites
      if (goal < 4 && count <= 4) void build()
      else if (!building) flood()
      dirty = true
    },
    show,
    improve,
    keep,
    turn,
    pin,
    look,
    awake(yes) {
      if (yes === !!raf) return
      if (!yes) return leave(), hidePeek(), cancelAnimationFrame(raf), void (raf = 0)
      measure()
      last = performance.now()
      raf = requestAnimationFrame(frame)
    },
    rect: (id) => {
      const x = pins.find((p) => p.pin.id === id)
      return x && onScreen(x.pin)
    },
    busy: () => !!front.childElementCount || !!document.querySelector('.wa-full'),
  }
}
