// What the endings and the corridor stand on: a picture as in the cinema, words on black below it, and photographs that light and water can move through.
import './stage.css'
import { speak, tap } from './audio'
import { ever, html, run, save, speed, wait } from './kit'
import { lang } from './lang'
import { folk, type Who } from './mail'

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const anim = (e: Element, k: Keyframe[], ms: number, easing = 'cubic-bezier(.3, 0, .2, 1)') => e.animate(k, { duration: ms / speed, easing, fill: 'forwards' }).finished
export const click = (b: HTMLElement) => new Promise<void>((ok) => (b.onclick = () => (tap(), ok())))
/** Calls back on every frame until the callback says so. dt in seconds. */
export const frames = (step: (dt: number) => boolean | void) => new Promise<void>((ok) => {
  let last = performance.now()
  const f = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000) * speed
    last = now
    if (step(dt)) ok()
    else requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
})
/** Runs from 0 to 1. */
export const during = (ms: number, draw: (p: number) => void) => {
  let p = 0
  return frames((dt) => (draw((p = Math.min(1, p + (dt * 1000) / ms))), p === 1))
}
export const smooth = (p: number) => p * p * (3 - 2 * p)

// ---------------------------------------------------------------- the picture and the words below it
export type Stage = ReturnType<typeof stage>
/** `full` lets the picture reach the lower edge; the words still stand on black. */
export function stage(root: HTMLElement, cls: string) {
  const e = html(`<section class="bu ${cls}"><div class="bu-view"></div><div class="bu-bar"><div class="bu-talk"><p class="bu-line" role="status"></p></div><p class="bu-cue"></p><div class="bu-keys"></div></div></section>`)
  root.append(e)
  const q = (x: string) => e.querySelector<HTMLElement>(x)!
  const [view, line, hint, keys] = ['.bu-view', '.bu-line', '.bu-cue', '.bu-keys'].map(q)
  let turn = 0
  const quiet = () => (turn++, line.classList.remove('on'))
  const cue = (text = '') => {
    if (hint.textContent === text) return
    hint.textContent = text
    hint.classList.toggle('on', !!text)
  }
  return {
    el: e,
    view,
    keys,
    quiet,
    /** Somebody says something. Over when it has been spoken and can have been read. */
    async say(who: Who | '' | { name: string }, text: string, id = '', rest = 350) {
      const mine = ++turn
      const name = !who ? '' : typeof who === 'string' ? folk[who].name : who.name
      line.innerHTML = `${name ? `<b>${name}</b>` : ''}<span>${text}</span>`
      line.classList.toggle('bu-told', !who)
      line.classList.add('on')
      await Promise.all([id ? speak(id, false, true) : undefined, wait(1000 + text.replace(/<.+?>/g, '').length * 46)])
      if (mine === turn) line.classList.remove('on')
      await wait(rest)
    },
    /** What the player can do right now. */
    cue,
    /** Buttons under the picture. Resolves with the number of the one that was pressed. */
    async pick(...names: string[]) {
      quiet()
      keys.replaceChildren(...names.map((n, i) => html(`<button class="${i ? 'bu-soft' : 'bu-main'}">${n}</button>`)))
      const n = await Promise.race([...keys.children].map((b, i) => click(b as HTMLElement).then(() => i)))
      keys.replaceChildren()
      return n
    },
    async dark(ms = 900) {
      quiet()
      await anim(view, [{ opacity: getComputedStyle(view).opacity }, { opacity: 0 }], ms)
    },
    light: (ms = 1400) => anim(view, [{ opacity: 0 }, { opacity: 1 }], ms),
  }
}
/** One sentence and one button on top of the real page, while it still stands. */
export function ask(root: HTMLElement) {
  const el = html('<div class="bu-ask"><p role="status"></p><button class="bu-main"></button></div>')
  root.append(el)
  return { el, line: el.firstElementChild as HTMLElement, button: el.lastElementChild as HTMLElement }
}
/** Pressed or not, with mouse, finger, space and enter alike. */
export function hold(on: HTMLElement, change: (down: boolean) => void) {
  let down = false
  const set = (x: boolean) => x !== down && ((down = x), on.classList.toggle('bu-down', x), change(x))
  const press = (ev: PointerEvent) => {
    if (ev.button || (ev.target as Element).closest('a, #strip, .en-skip')) return
    ev.preventDefault()
    set(true)
  }
  const key = (ev: KeyboardEvent) => {
    if (ev.key !== ' ' && ev.key !== 'Enter') return
    ev.preventDefault()
    set(ev.type === 'keydown')
  }
  const up = () => set(false)
  on.addEventListener('pointerdown', press)
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  addEventListener('blur', up)
  addEventListener('keydown', key)
  addEventListener('keyup', key)
  return {
    get down() { return down },
    end() {
      on.removeEventListener('pointerdown', press)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      removeEventListener('blur', up)
      removeEventListener('keydown', key)
      removeEventListener('keyup', key)
      on.classList.remove('bu-down')
    },
  }
}
/** Where mouse or finger is above an element, 0 to 1 with y pointing up. The arrow keys move it as well. */
export function pointer(on: HTMLElement, x = 0.5, y = 0.5) {
  const p = { x, y, moved: 0 }
  const set = (nx: number, ny: number) => {
    p.moved += Math.hypot(nx - p.x, ny - p.y)
    p.x = Math.max(0, Math.min(1, nx))
    p.y = Math.max(0, Math.min(1, ny))
  }
  const move = (ev: PointerEvent) => {
    const r = on.getBoundingClientRect()
    set((ev.clientX - r.left) / r.width, 1 - (ev.clientY - r.top) / r.height)
  }
  const key = (ev: KeyboardEvent) => {
    if (!on.isConnected) return removeEventListener('keydown', key)
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]
    if (d) (ev.preventDefault(), set(p.x + d[0] * 0.03, p.y + d[1] * 0.04))
  }
  on.addEventListener('pointermove', move)
  on.addEventListener('pointerdown', move)
  addEventListener('keydown', key)
  return p
}

// ---------------------------------------------------------------- photographs on a sheet of glass
const vertex = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
const head = `precision highp float;varying vec2 v;uniform sampler2D A,B,C;uniform vec2 size,sA,sB,sC;uniform float t;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
vec2 fit(vec2 q,vec2 s,vec2 to){float r=(size.x/size.y)/(s.x/s.y);vec2 k=r>1.?vec2(1.,1./r):vec2(r,1.);vec2 c=clamp(to,k*.5,1.-k*.5);return c+(q-.5)*k;}
vec2 zoom(vec2 q,vec2 at,float z){return at+(q-at)/z;}
`
type Value = number | number[]
/**
 * Draws up to three pictures through a shader. The scene writes `vec3 look(vec2 q)`; q runs from 0 to 1, y up.
 * A picture that is missing is simply dark, so the scene still plays.
 */
export function glass<U extends Record<string, Value>>(host: HTMLElement, srcs: string[], glsl: string, u: U) {
  const c = document.createElement('canvas')
  c.className = 'bu-glass'
  host.append(c)
  const g = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!g) {
    // Without a graphics card there is still the photograph.
    c.replaceWith(html(`<img class="bu-glass" alt="" src="${srcs[0]}">`))
    return { u, ready: Promise.resolve(), el: c }
  }
  const shader = (type: number, src: string) => {
    const s = g.createShader(type)!
    g.shaderSource(s, src)
    g.compileShader(s)
    if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) console.error(g.getShaderInfoLog(s))
    return s
  }
  const p = g.createProgram()!
  const names = Object.entries(u).map(([k, x]) => `uniform ${typeof x === 'number' ? 'float' : 'vec' + x.length} ${k};`).join('')
  g.attachShader(p, shader(g.VERTEX_SHADER, vertex))
  g.attachShader(p, shader(g.FRAGMENT_SHADER, `${head}${names}\n${glsl}\nvoid main(){vec3 o=look(v);gl_FragColor=vec4(o+(hash(v*size+t)-.5)/255.,1.);}`))
  g.linkProgram(p)
  g.useProgram(p)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
  const corner = g.getAttribLocation(p, 'p')
  g.enableVertexAttribArray(corner)
  g.vertexAttribPointer(corner, 2, g.FLOAT, false, 0, 0)
  const at = (n: string) => g.getUniformLocation(p, n)
  const sheet = (i: number, img: TexImageSource | undefined, w = 3, h = 2) => {
    g.activeTexture(g.TEXTURE0 + i)
    g.bindTexture(g.TEXTURE_2D, g.createTexture())
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true)
    if (img) g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img)
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGB, 1, 1, 0, g.RGB, g.UNSIGNED_BYTE, new Uint8Array([22, 24, 28]))
    for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x)
    g.uniform1i(at('ABC'[i]), i)
    g.uniform2f(at('s' + 'ABC'[i]), w, h)
  }
  const ready = Promise.all([0, 1, 2].map(async (i) => {
    sheet(i, undefined)
    if (!srcs[i]) return
    const img = new Image()
    img.src = srcs[i]
    const ok = await img.decode().then(() => true, () => false)
    if (ok && img.naturalWidth) sheet(i, img, img.naturalWidth, img.naturalHeight)
  })).then(() => {})
  const places = Object.fromEntries(Object.keys(u).map((k) => [k, at(k)]))
  const [clock, big] = [at('t'), at('size')]
  let seen = false
  let t = 0
  void frames((dt) => {
    // The scene is over as soon as the canvas has left the page.
    if (seen && !c.isConnected) return g.getExtension('WEBGL_lose_context')?.loseContext(), true
    seen ||= c.isConnected
    t += dt * (calm ? 0.25 : 1)
    const k = Math.min(devicePixelRatio, 1.5, 1700 / Math.max(1, c.clientWidth))
    const [w, h] = [Math.round(c.clientWidth * k), Math.round(c.clientHeight * k)]
    if (!w || !h) return
    if (c.width !== w || c.height !== h) (c.width = w), (c.height = h), g.viewport(0, 0, w, h)
    g.uniform1f(clock, t)
    g.uniform2f(big, w, h)
    for (const n in places) {
      const x = u[n]
      if (typeof x === 'number') g.uniform1f(places[n], x)
      else (g as any)[`uniform${x.length}fv`](places[n], x)
    }
    g.drawArrays(g.TRIANGLES, 0, 3)
  })
  return { u, ready, el: c }
}
/** The same as `fit` in the shader: which spot of a 3 by 2 picture lies under a spot of the host. */
export function spot(host: HTMLElement, x: number, y: number, tx = 0.5, ty = 0.5): [number, number] {
  const r = host.clientWidth / host.clientHeight / 1.5
  const [w, h] = r > 1 ? [1, 1 / r] : [r, 1]
  const mid = (c: number, k: number) => Math.max(k / 2, Math.min(1 - k / 2, c))
  return [mid(tx, w) + (x - 0.5) * w, mid(ty, h) + (y - 0.5) * h]
}
/** Lets a value drift towards its goal: `ease(now, to, dt, speed)`. */
export const ease = (now: number, to: number, dt: number, pace = 4) => now + (to - now) * Math.min(1, dt * pace)
export const picture = (id: string, n: number) => `/scene/end-${id}-${n}.webp`

// ---------------------------------------------------------------- what an ending leaves behind for its poster
export type Art = { drawing?: string; print?: [number, number] }
/** Lies in the store of the run, so that the poster looks the same after a reload. */
export const art = () => (run.store.art ??= {}) as Art
export function keep(x: Art) {
  Object.assign(art(), x)
  // The first 3 are the ones from the kitchen, and they keep their places.
  if (x.drawing) ever.drawings = [...ever.drawings.slice(0, 3), ...ever.drawings.slice(3).slice(-8), x.drawing]
  save()
}

// ---------------------------------------------------------------- the four oldest endings
export const count = (n: number) => Math.round(n).toLocaleString(lang)
export const crowd = (n: number) => `/folk/${n}.webp`
const root = () => document.querySelector('#en')!
/** Clears the stage for the next picture. */
export function set(cls: string, inner: string) {
  const e = html(`<div class="en-set ${cls}">${inner}</div>`)
  root().append(e)
  return e
}
/** One sentence, alone, in the middle of everything. */
export async function title(text: string, ms: number, cls = '') {
  const p = html(`<p class="en-title ${cls}">${text}</p>`)
  root().append(p)
  await wait(ms)
  p.classList.add('off')
  await wait(500)
  p.remove()
}
