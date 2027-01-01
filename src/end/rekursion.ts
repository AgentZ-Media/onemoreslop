// One more. Whoever presses the button sees who is watching. Behind every screen there is another one,
// down to a grandmother's wall and a microwave. At the very end nobody is left but the player.
import './rekursion.css'
import { crack, drum, press, release, sfx, thud } from '../audio'
import { first } from '../data'
import { bump, everybody, html, load, phone, run, wait } from '../kit'
import { tr } from '../lang'
import { anim, calm, click, count, during, frames, smooth, stage } from '../stage'
import { square, type Point } from './photo'

type M = number[]
/** A photograph in which something can be shown: `quad` goes round clockwise from the top left, in shares of the photograph. */
type Room = {
  src: string
  size: Point
  quad: Point[]
  /** What the camera keeps in the middle. */
  at: Point
  gray?: boolean
  /** Only the bright parts of the surface show something: what stands in front of it stays in front. */
  behind?: Point
}
const desk: Room = { src: '/scene/end-rekursion-1.webp', size: [3, 2], quad: [[0.42, 0.217], [0.919, 0.17], [0.922, 0.669], [0.42, 0.63]], at: [phone() ? 0.36 : 0.5, 0.46] }
const rooms: Room[] = [
  desk,
  { src: '/scene/story-kevin-server.webp', size: [2, 3], quad: [[0.488, 0.292], [0.597, 0.303], [0.586, 0.3435], [0.4815, 0.331]], at: [0.5, 0.42] },
  { src: '/scene/end-rekursion-oma.webp', size: [2, 3], quad: [[0.701, 0.281], [0.942, 0.199], [0.976, 0.599], [0.717, 0.539]], at: [0.55, 0.38] },
  { src: '/scene/film-nacht.webp', size: [3, 2], quad: [[0.5836, 0.498], [0.6437, 0.4873], [0.6445, 0.6465], [0.585, 0.649]], at: [0.6, 0.55], gray: true, behind: [0.28, 0.6] },
  { src: '/scene/film-kind.webp', size: [3, 2], quad: [[0.4235, 0.671], [0.7375, 0.683], [0.728, 0.958], [0.392, 0.958]], at: [0.5, 0.6], gray: true },
  { src: '/scene/story-torben-setup.webp', size: [2, 3], quad: [[0.376, 0.407], [0.6255, 0.359], [0.65, 0.4735], [0.397, 0.502]], at: [0.5, 0.48] },
  { src: '/scene/film-warten.webp', size: [3, 2], quad: [[0.71, 0.44], [0.799, 0.431], [0.779, 0.6805], [0.698, 0.677]], at: [0.6, 0.5], gray: true, behind: [0.18, 0.4] },
]
const sofa: Room = { src: '/scene/end-rekursion-2.webp', size: [3, 2], quad: [[0.585, 0.358], [0.748, 0.351], [0.748, 0.537], [0.585, 0.531]], at: [phone() ? 0.48 : 0.5, 0.5] }
const kinds = [...rooms, sofa]
/** Everything is as large as this on the graphics card. */
const [W, H] = [1536, 1024]

// ---------------------------------------------------------------- matrices, row by row
const inverse = ([a, b, c, d, e, f, g, h, i]: M): M => {
  const [A, B, C] = [e * i - f * h, f * g - d * i, d * h - e * g]
  const n = a * A + b * B + c * C
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((x) => x / n)
}
const put = (m: M, [x, y]: Point): Point => {
  const w = m[6] * x + m[7] * y + m[8]
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]
}
type Box = { x: number; y: number; w: number; h: number }
/** The largest piece of a picture with this shape around its middle. */
const crop = (size: Point, at: Point, shape: number): Box => {
  const r = shape / (size[0] / size[1])
  const [w, h] = r > 1 ? [1, 1 / r] : [r, 1]
  const mid = (c: number, k: number) => Math.max(k / 2, Math.min(1 - k / 2, c)) - k / 2
  return { x: mid(at[0], w), y: mid(at[1], h), w, h }
}
const corners = (b: Box): Point[] => [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]]

// ---------------------------------------------------------------- the ride
const vert = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}'
const frag = `#version 300 es
precision highp float;precision highp sampler2DArray;
uniform sampler2DArray t;uniform mat3 view[6];uniform mat3 into[9];uniform vec4 part[9];uniform vec4 how[9];
uniform int shown[6];uniform int many;uniform float open,poke,light,time;uniform vec2 px;
in vec2 v;out vec4 o;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec2 by(mat3 m,vec2 p){vec3 q=m*vec3(p,1.);return q.xy/q.z;}
vec3 seen(int k,vec2 p,vec2 dx,vec2 dy){
  // The finger on the last picture: it comes down and the man gives way.
  if(k==${kinds.length}&&poke>0.){float g=smoothstep(1.,.2,length((p-vec2(.42,.5))/vec2(.14,.34)));p.y-=poke*.022*g;}
  vec3 c=textureGrad(t,vec3(p,float(k)),dx,dy).rgb;
  return how[k].x>.5?vec3(dot(c,vec3(.3,.59,.11))):c;
}
void main(){
  vec3 sum=vec3(0.);
  float jit=hash(gl_FragCoord.xy+time);
  for(int n=0;n<many;n++){
    mat3 cam=many>1?view[n]*(1.-jit)+view[min(n+1,5)]*jit:view[0];
    vec2 p=by(cam,v),dx=by(cam,v+vec2(px.x,0.))-p,dy=by(cam,v+vec2(0.,px.y))-p;
    vec3 col=vec3(0.);float w=1.,gray=0.;
    for(int d=0;d<6;d++){
      int k=shown[d];
      if(k<0)break;
      vec3 c=seen(k,p,dx,dy);
      col=mix(col,mix(c,vec3(dot(c,vec3(.3,.59,.11))),gray),w);
      if(k==0)break;
      vec2 q=by(into[k],p);
      // At first the picture inside is still the whole world, then its frame closes in.
      float e=d==0?open*3.:0.;
      vec2 a=smoothstep(vec2(-e)-.004,vec2(-e)+.004,q)*smoothstep(vec2(1.+e)+.004,vec2(1.+e)-.004,q);
      float m=a.x*a.y,l=dot(c,vec3(.3,.59,.11));
      if(how[k].z>0.)m*=mix(smoothstep(how[k].y,how[k].z,l),1.,d==0?open:0.);
      w*=m;
      if(w<.004)break;
      vec4 b=part[k];
      vec2 qx=by(into[k],p+dx),qy=by(into[k],p+dy);
      p=b.xy+q*b.zw;dx=b.xy+qx*b.zw-p;dy=b.xy+qy*b.zw-p;
      gray=max(gray,how[k].x*(d==0?1.-open:1.));
    }
    sum+=col;
  }
  vec2 e=v-.5;
  sum=sum/float(many)*light*(1.-dot(e,e)*.5);
  o=vec4(sum+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`

/** The endless ride. `at` is the level that fills the view; between two whole numbers the camera is on its way out. */
async function ride(host: HTMLElement, game: HTMLCanvasElement) {
  const c = html<HTMLCanvasElement>('<canvas class="bu-glass"></canvas>')
  host.append(c)
  const gl = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  const now = { at: 0, blur: 0, light: 0, poke: 0, last: Infinity }
  /** Level 0 is the game itself, the one at `last` is the sofa. */
  const kind = (n: number) => (n <= 0 ? 0 : n >= now.last ? kinds.length : 1 + ((n - 1) % rooms.length))
  if (!gl) {
    // Without a graphics card one still sees who is sitting there.
    const img = html<HTMLImageElement>('<img class="bu-glass" alt="">')
    c.replaceWith(img)
    void frames(() => {
      const k = kind(Math.round(now.at))
      const src = k ? kinds[k - 1].src : game.toDataURL('image/webp')
      if (img.dataset.k !== String(k)) (img.dataset.k = String(k)), (img.src = src)
      img.style.opacity = String(now.light)
      return !host.isConnected
    })
    return now
  }
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s))
    return s
  }
  const p = gl.createProgram()!
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vert))
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag))
  gl.linkProgram(p)
  gl.useProgram(p)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(p, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const at = (n: string) => gl.getUniformLocation(p, n)

  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture())
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, W, H, kinds.length + 1)
  const paper = document.createElement('canvas')
  paper.width = W
  paper.height = H
  const ink = paper.getContext('2d', { willReadFrequently: false })!
  const imgs = await Promise.all(kinds.map((k) => load(k.src).decode().then(() => load(k.src), () => undefined)))
  for (let i = 0; i <= kinds.length; i++) {
    ink.fillStyle = '#22242a'
    ink.fillRect(0, 0, W, H)
    const img = i ? imgs[i - 1] : game
    if (img) ink.drawImage(img, 0, 0, W, H)
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, paper)
  }
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const size = (k: number): Point => (k ? kinds[k - 1].size : [game.width, game.height])
  const mid = (k: number): Point => (k ? kinds[k - 1].at : [0.5, 0.5])
  const maps = kinds.map((k) => square(k.quad))
  /** The shape of the surface as it is in the room. */
  const shapes = kinds.map((k) => {
    const [w, h] = k.size
    const far = (x: Point, y: Point) => Math.hypot((x[0] - y[0]) * w, (x[1] - y[1]) * h)
    const [q, r, s, t] = k.quad
    return (far(q, r) + far(t, s)) / (far(q, t) + far(r, s))
  })
  const flat = new Float32Array(9 * (kinds.length + 1))
  const how = new Float32Array(4 * (kinds.length + 1))
  kinds.forEach((k, i) => {
    const m = inverse(maps[i])
    // The card counts column by column.
    for (let x = 0; x < 9; x++) flat[(i + 1) * 9 + x] = m[(x % 3) * 3 + Math.floor(x / 3)]
    how.set([k.gray ? 1 : 0, k.behind?.[0] ?? 0, k.behind?.[1] ?? 0, 0], (i + 1) * 4)
  })
  gl.uniformMatrix3fv(at('into'), false, flat)
  gl.uniform4fv(at('how'), how)
  const u = Object.fromEntries(['view', 'part', 'shown', 'many', 'open', 'poke', 'light', 'time', 'px'].map((n) => [n, at(n)]))
  let time = 0
  void frames((dt) => {
    if (!c.isConnected) return gl.getExtension('WEBGL_lose_context')?.loseContext(), true
    time += dt
    const dense = Math.min(devicePixelRatio, 1.5, 1600 / Math.max(1, c.clientWidth))
    const [w, h] = [Math.round(c.clientWidth * dense), Math.round(c.clientHeight * dense)]
    if (!w || !h) return
    if (c.width !== w || c.height !== h) (c.width = w), (c.height = h), gl.viewport(0, 0, w, h)
    const shape = w / h
    const n = Math.max(1, Math.ceil(now.at))
    const s = 1 - (n - now.at)
    const [k, inner] = [kind(n), kind(n - 1)]
    const list = Array.from({ length: 6 }, (_, i) => (n - i >= 0 ? kind(n - i) : -1))
    const part = new Float32Array(4 * (kinds.length + 1))
    list.forEach((x, i) => {
      if (x < 1 || list[i + 1] === undefined || list[i + 1] < 0) return
      const b = crop(size(list[i + 1]), mid(list[i + 1]), shapes[x - 1])
      part.set([b.x, b.y, b.w, b.h], x * 4)
    })
    // From the picture inside, as it filled the view, to the room it hangs in.
    const b = crop(size(inner), mid(inner), shapes[k - 1])
    const from = corners(crop(size(inner), mid(inner), shape)).map(([x, y]) => put(maps[k - 1], [(x - b.x) / b.w, (y - b.y) / b.h]))
    const to = corners(crop(size(k), mid(k), shape))
    const wide = (q: Point[]) => Math.hypot((q[1][0] - q[0][0]) * size(k)[0], (q[1][1] - q[0][1]) * size(k)[1])
    const grow = Math.log(wide(to) / wide(from))
    const samples = now.blur > 0.02 ? 6 : 1
    const views = new Float32Array(9 * 6)
    for (let i = 0; i < 6; i++) {
      const u = (Math.exp(grow * (s - (now.blur * i) / 6)) - 1) / (Math.exp(grow) - 1)
      const m = square(from.map((q, j) => [q[0] + (to[j][0] - q[0]) * u, q[1] + (to[j][1] - q[1]) * u]))
      for (let x = 0; x < 9; x++) views[i * 9 + x] = m[(x % 3) * 3 + Math.floor(x / 3)]
    }
    gl.uniformMatrix3fv(u.view, false, views)
    gl.uniform4fv(u.part, part)
    gl.uniform1iv(u.shown, list)
    gl.uniform1i(u.many, samples)
    gl.uniform1f(u.open, Math.max(0, 1 - s / 0.3) ** 2)
    gl.uniform1f(u.poke, now.poke)
    gl.uniform1f(u.light, now.light)
    gl.uniform1f(u.time, time)
    gl.uniform2f(u.px, 1 / w, 1 / h)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return now
}

// ---------------------------------------------------------------- the game in the game
/** One More Slop, as somebody else would build it: a picture, a number, a button. */
async function toy(shape: number) {
  const c = document.createElement('canvas')
  const [w, h] = [Math.round(1000 * shape), 1000]
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  const css = getComputedStyle(document.documentElement)
  const [fat, plain] = ['--fat', '--text'].map((n) => css.getPropertyValue(n) || 'sans-serif')
  await Promise.all([document.fonts.load(`62px ${fat}`), document.fonts.load(`800 66px ${plain}`), load(first.src).decode()]).catch(() => {})
  x.fillStyle = '#ebebeb'
  x.fillRect(0, 0, w, h)
  const pic = (px: number, py: number, s: number, turn: number) => {
    x.save()
    x.translate(px, py)
    x.rotate(turn)
    x.shadowColor = '#0004'
    x.shadowBlur = 24
    x.shadowOffsetY = 8
    x.fillStyle = '#fff'
    x.fillRect(-s * 0.55, -s * 0.55, s * 1.1, s * 1.24)
    x.shadowColor = 'transparent'
    if (load(first.src).naturalWidth) x.drawImage(load(first.src), -s / 2, -s / 2, s, s)
    x.restore()
  }
  const m = w / 2
  pic(m - 560, 250, 260, -0.2)
  pic(m + 540, 290, 270, 0.16)
  pic(m - 470, 760, 250, 0.13)
  pic(m + 480, 780, 240, -0.1)
  if (shape > 1.7) (pic(m - 860, 540, 270, 0.1), pic(m + 870, 560, 260, -0.14))
  pic(m, 430, 430, -0.03)
  const box = (y: number, bw: number, bh: number, color: string) => {
    x.fillStyle = color
    x.beginPath()
    x.roundRect(m - bw / 2, y, bw, bh, Math.min(60, bh / 2))
    x.fill()
  }
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  box(40, 400, 104, '#fff')
  x.fillStyle = '#141414'
  x.font = `800 66px ${plain}`
  x.fillText(tr('1 Like', '1 like'), m, 94)
  box(806, 500, 146, '#a81f0c')
  box(790, 500, 142, '#f0341a')
  x.fillStyle = '#fff'
  x.font = `400 64px ${fat}`
  x.fillText(tr('Noch eins', 'One more'), m, 862)
  return c
}

/** The second to last human. The last one is sitting in front of this. */
const almost = Math.floor(everybody()) - 1
const levels = [
  '',
  tr('Das ist Uwe. Er drückt seit 6 Stunden auf „Noch eins“.', 'This is Dale. He has been pressing “One more” for 6 hours.'),
  tr('Kevin hat keinen Fernseher. Er schaut Uwe.', 'Kevin does not own a TV. He watches Dale.'),
  tr('Oma hat sich Kevin aufgehängt.', 'Grandma put Kevin on the wall.'),
  tr('Oma läuft auch bei den Nachbarn.', 'The neighbors have Grandma on, too.'),
  tr('Ein Kind hat das Haus gemalt. Es bekam eine 4.', 'A child drew the house. She got a C.'),
]

export async function play(root: HTMLElement) {
  const s = stage(root, 'rk')
  const [bar, view] = [s.keys, s.view]
  const n = html('<p class="rk-level"></p>')
  view.after(n)
  const go = html<HTMLButtonElement>(`<button class="bu-main rk-go">${tr('Noch eins', 'One more')}</button>`)
  const cam = await ride(view, await toy(view.clientWidth / Math.max(1, view.clientHeight)))
  if (!root.isConnected) return
  const tell = (x: number) => (n.textContent = tr(`Ebene ${count(x)}`, `Level ${count(x)}`))
  /** One level out. */
  const out = async (to: number, ms: number) => {
    const from = cam.at
    void sfx('stretch', 0.25)
    if (calm) {
      await during(260, (p) => (cam.light = 1 - p))
      cam.at = to
      return during(260, (p) => (cam.light = p))
    }
    await during(ms, (p) => (cam.at = from + (to - from) * smooth(p)))
  }
  void during(1200, (p) => (cam.light = p))
  await s.say('', tr('Kai hat ein Spiel gebaut. Es heißt „One More Slop“.', 'Kai built a game. It is called “One More Slop”.'), 'b-rk-spiel', 200)

  // ---------------------------------------------------------------- by hand
  bar.append(go)
  go.focus({ preventScroll: true })
  for (let i = 1; i < levels.length; i++) {
    await click(go)
    press(0)
    go.dataset.wait = ''
    s.quiet()
    await out(i, i === 1 ? 2300 : 1700)
    if (!root.isConnected) return
    tell(i)
    // The button is back as soon as the sentence stands there. Nobody has to wait for the next level.
    void s.say('', levels[i], '', 900)
    await wait(500)
    delete go.dataset.wait
  }

  // ---------------------------------------------------------------- by itself
  await Promise.race([click(go), wait(4200)])
  go.onclick = null
  s.quiet()
  void s.say('', tr('Es drückt jetzt von allein.', 'It presses itself now.'), '', 0)
  let shown = levels.length - 1
  let tick = 0
  let t = 0
  const long = 15
  // The number runs away from the picture: the eye cannot follow more than a few levels a second.
  await frames((dt) => {
    if (!root.isConnected) return true
    t += dt
    const p = Math.min(1, t / long)
    const pace = 0.55 + 2.6 * smooth(Math.min(1, p * 1.5))
    if (calm) cam.at = levels.length - 1 + Math.floor(t / 1.5)
    else {
      cam.at += dt * pace
      cam.blur = Math.max(0, (pace - 1.1) * 0.13)
    }
    shown = p < 0.25 ? Math.floor(cam.at) : Math.max(shown, Math.floor(Math.exp(Math.log(8) + (Math.log(almost) - Math.log(8)) * ((p - 0.25) / 0.75) ** 0.9)))
    tell(shown)
    if ((tick += dt * (1.2 + p * 9)) > 1) {
      tick = 0
      bump(go, 'rk-down')
      press(Math.min(1, p))
    }
    return p === 1
  })
  if (!root.isConnected) return

  // ---------------------------------------------------------------- the second to last
  cam.last = Math.ceil(cam.at) + 1
  const from = cam.at
  if (calm) cam.at = cam.last
  else await during(2600, (p) => ((cam.at = from + (cam.last - from) * (1 - (1 - p) ** 2.2)), (cam.blur = 0.12 * (1 - p) ** 2)))
  cam.blur = 0
  go.remove()
  tell(almost)
  s.quiet()
  await wait(1100)
  await s.say('', tr('Das ist der Vorletzte.', 'This is the second to last.'), 'b-rk-vorletzte', 500)
  for (const x of [1, 1]) {
    press(0.2)
    await during(150, (p) => (cam.poke = x * p))
    crack(1)
    await wait(260)
    release()
    await during(260, (p) => (cam.poke = x * (1 - p)))
    await wait(650)
  }
  tell(almost + 1)
  await wait(1700)

  // ---------------------------------------------------------------- the last
  const all = s.el
  const shade = html('<i class="rk-shade"></i>')
  const finger = html('<i class="rk-finger"><img alt="" src="/scene/end-rekursion-finger.webp"></i>')
  root.append(shade, finger)
  const down = 'translate(-50%, 0)'
  const up = 'translate(-50%, -112%)'
  void sfx('creak', 0.5)
  void anim(shade, [{ opacity: 0, transform: 'translate(-50%, -50%) scale(2.2)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }], 1900, 'ease-in')
  await anim(finger, [{ transform: up }, { transform: 'translate(-50%, -16%)' }], 1900, 'cubic-bezier(.2, .7, .4, 1)')
  await wait(900)
  const hit = async () => {
    await anim(finger, [{ transform: 'translate(-50%, -16%)' }, { transform: down }], 130, 'ease-in')
    press(0)
    thud()
    const flat = calm ? 'scale(1, .96)' : 'scale(1.06, .74)'
    await Promise.all([anim(all, [{ transform: 'none' }, { transform: flat }], 110, 'ease-out'), anim(finger, [{ transform: down }, { transform: 'translate(-50%, 12%)' }], 110, 'ease-out')])
  }
  const lift = () => {
    release()
    void anim(all, [{ transform: calm ? 'scale(1, .96)' : 'scale(1.06, .74)' }, { transform: 'scale(.98, 1.05)', offset: 0.5 }, { transform: 'none' }], 420, 'ease-out')
    void anim(shade, [{ opacity: 1 }, { opacity: 0 }], 700)
    return anim(finger, [{ transform: 'translate(-50%, 12%)' }, { transform: up }], 700, 'ease-in')
  }
  await hit()
  cam.light = 0
  n.textContent = ''
  await wait(420)
  await lift()
  await wait(900)

  // Now somebody else has the wishes.
  const wish = html(`<p class="rk-wish">${first.wish}</p>`)
  all.append(wish)
  drum(1)
  await anim(wish, [{ opacity: 0, transform: 'translate(-50%, -30px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], 500)
  await wait(500)
  await s.pick(tr('Bitte sehr.', 'As requested.'))
  wish.remove()
  const cat = html(`<figure class="rk-cat"><img alt="${tr('Eine Katze mit 5 Beinen', 'A cat with 5 legs')}" src="${first.src}"></figure>`)
  all.append(cat)
  thud()
  void anim(cat, [{ transform: 'translate(-50%, -50%) scale(.3) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(1.04) rotate(-1deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%, -50%) rotate(-2deg)', opacity: 1 }], 420)
  await s.say({ name: tr('Du', 'You') }, first.reply, '', 900)
  wish.textContent = tr('Noch eins', 'One more')
  all.append(wish)
  drum(2)
  cat.remove()
  await wait(1500)
  void anim(shade, [{ opacity: 0 }, { opacity: 1 }], 1000)
  await anim(finger, [{ transform: up }, { transform: 'translate(-50%, -16%)' }], 1100, 'cubic-bezier(.2, .7, .4, 1)')
  await wait(1100)
  await hit()
  // Black on the beat, before anybody knows what comes next.
  root.append(html('<i class="rk-black"></i>'))
  await wait(run.made ? 1300 : 1000)
}
