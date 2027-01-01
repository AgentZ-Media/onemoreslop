// A photograph one can move around in. Every picture gets a hand-made depth map, so that a camera, a lamp and focus work on it.
import { speed } from '../kit'
import { frames } from '../stage'

/** An ellipse of the picture that is nearer (1) or further away (0) than the rest: x, y, half width, half height, depth. All in shares of the picture. */
export type Blob = [x: number, y: number, w: number, h: number, depth: number]
export type Shot = {
  src: string
  /** Depth at the top and at the bottom edge, before the blobs. */
  ground?: [number, number]
  depth?: Blob[]
}
/** A light in the picture. `beat` lets it flicker. */
export type Lamp = { x: number; y: number; r: number; on: number; color?: [number, number, number]; beat?: number }
/** A soft spot that can be pushed around: a thumb that breathes, an eye that shuts, a button that goes down. `squash` above 1 presses it flat. */
export type Warp = { x: number; y: number; w: number; h: number; dx?: number; dy?: number; squash?: number }
/** The red button in its ring, seen slightly from above: middle, half width and half height of the hole it sits in. `down` runs from 0 to 1. */
export type Dome = { x: number; y: number; w: number; h: number; down: number }
type View = {
  /** The spot of the picture that is in the middle of the screen. */
  x: number; y: number
  /** 1 covers the whole host. */
  zoom: number
  /** Camera position: things nearer than `focus` move against it. */
  dx: number; dy: number
  focus: number; blur: number
  light: number; color: number; warm: number
  /** Scratches, grain and flicker of an old film. */
  film: number
  /** Restless rows: an audience that claps. */
  clap: number
  /** 0 shows the first shot, 1 the second. */
  mix: number
  tilt: number
}
const first: View = { x: 0.5, y: 0.5, zoom: 1.04, dx: 0, dy: 0, focus: 0.5, blur: 0, light: 1, color: 1, warm: 0, film: 0, clap: 0, mix: 0, tilt: 0 }
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const vert = `#version 300 es
in vec2 a; out vec2 p; void main(){ p = a * .5 + .5; p.y = 1. - p.y; gl_Position = vec4(a, 0, 1); }`
const frag = `#version 300 es
precision highp float;
uniform sampler2D A, B, DA, DB;
uniform vec4 fa, fb;
uniform vec2 cam, size;
uniform float focus, blur, light, color, warm, film, mixed, time, tilt, clap;
uniform vec4 spotA[6], spotB[6], dome;
uniform float down;
uniform vec4 lamp[3];
uniform vec3 tone[3];
in vec2 p; out vec4 o;
float hash(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 look(sampler2D t, sampler2D d, vec4 f, vec2 s){
  vec2 uv = s * f.xy + f.zw, q = uv;
  float z = .5;
  for (int i = 0; i < 6; i++) if (spotA[i].z > 0.) {
    vec2 v = (uv - spotA[i].xy) / spotA[i].zw;
    float g = smoothstep(1., .55, length(v));
    uv.y = mix(uv.y, spotA[i].y + (uv.y - spotA[i].y) * spotB[i].z, g);
    uv -= spotB[i].xy * g;
  }
  if (clap > 0.) uv += clap * vec2(sin(time * 17. + uv.x * 47. + uv.y * 23.), sin(time * 13. + uv.x * 31.)) * .0022 * smoothstep(.1, .5, uv.y);
  q = uv;
  for (int i = 0; i < 6; i++) { z = texture(d, q).r; q = uv + cam * (z - focus); }
  vec3 c = textureLod(t, q, abs(z - focus) * blur * 6.).rgb;
  if (down > 0.) {
    // All heights are counted in half heights of the hole.
    float u = (q.x - dome.x) / dome.z, h = (q.y - dome.y) / dome.w, round = max(0., 1. - u * u);
    float top = -2.45 - 1.7 * pow(round, .7);
    if (abs(u) < 1.14 && h > top - 1.3 && h < sqrt(round)) {
      // Where the button was, there is now what one sees next to it, and the far half of the ring.
      vec3 side = mix(textureLod(t, vec2(dome.x - dome.z * 1.17, q.y), 0.).rgb, textureLod(t, vec2(dome.x + dome.z * 1.17, q.y), 0.).rgb, u * .5 + .5);
      float ring = length(vec2(u / 1.12, (h - .2) / 1.25));
      side = mix(side, textureLod(t, vec2(dome.x + dome.z * 1.04, dome.y + dome.w * .1), 1.).rgb * (.7 + .5 * smoothstep(.9, 1., ring)), smoothstep(1.02, .98, ring));
      float on = smoothstep(top - .05, top + .12, h - down * 1.85) * smoothstep(1.01, .985, abs(u));
      // Its red rim glows a little beyond the edge, so the patch is larger than the button and fades out.
      side = mix(c, side, smoothstep(top - 1.3, top - .4, h) * smoothstep(1.14, 1.04, abs(u) + step(-1.3, h) * .1));
      c = mix(side, textureLod(t, vec2(q.x, q.y - down * 1.85 * dome.w), 0.).rgb, on);
    }
  }
  vec3 l = vec3(light);
  for (int i = 0; i < 3; i++) if (lamp[i].w > 0.) {
    vec2 v = (q - lamp[i].xy) * vec2(1.5, 1.);
    l += tone[i] * lamp[i].w * exp(-dot(v, v) / (lamp[i].z * lamp[i].z));
  }
  return c * l;
}
void main(){
  vec2 s = p - .5;
  s.x *= size.x / size.y;
  float a = tilt;
  s = mat2(cos(a), -sin(a), sin(a), cos(a)) * s;
  s.x *= size.y / size.x;
  s += .5;
  float tick = floor(time * 14.);
  if (film > 0.) s += vec2(hash(vec2(tick, 1.)) - .5, hash(vec2(tick, 2.)) - .5) * .004 * film;
  vec3 c = mixed < .999 ? look(A, DA, fa, s) : vec3(0);
  if (mixed > .001) c = mix(c, look(B, DB, fb, s), mixed);
  float g = dot(c, vec3(.3, .59, .11));
  c = mix(vec3(g), c, color);
  c *= mix(vec3(1), vec3(1.12, 1., .82), warm);
  vec2 v = p - .5;
  c *= 1. - dot(v, v) * (.55 + film * .9);
  float n = hash(floor(p * size * .7) + tick) - .5;
  c += n * (.035 + film * .085);
  if (film > 0.) {
    c *= 1. - film * .09 * hash(vec2(tick, 5.));
    for (float i = 0.; i < 3.; i++) {
      float x = hash(vec2(floor(tick / (5. + i * 4.)), i));
      float on = step(.55, hash(vec2(floor(tick / (5. + i * 4.)), i + 9.)));
      c += film * on * .22 * smoothstep(1.4 / size.x, 0., abs(p.x - x - sin(p.y * 9. + i) * .0012)) * (.4 + .6 * hash(vec2(floor(p.y * 40.), tick)));
    }
    vec2 k = vec2(hash(vec2(tick, 21.)), hash(vec2(tick, 22.)));
    c *= 1. - film * .7 * step(.72, hash(vec2(tick, 23.))) * smoothstep(.006, .003, length((p - k) * vec2(size.x / size.y, .6)));
  }
  o = vec4(c, 1);
}`

/** Loads the picture. A missing one becomes a grey room, so that no scene stops because of it. */
async function picture(src: string) {
  const i = new Image()
  i.src = src
  const ok = await Promise.race([i.decode().then(() => true, () => false), new Promise<boolean>((no) => setTimeout(no, 6000, false))])
  if (ok) return i
  const c = document.createElement('canvas')
  ;[c.width, c.height] = [600, 400]
  const g = c.getContext('2d')!
  const f = g.createRadialGradient(300, 170, 20, 300, 200, 380)
  f.addColorStop(0, '#6f675f')
  f.addColorStop(1, '#171412')
  g.fillStyle = f
  g.fillRect(0, 0, 600, 400)
  return c
}
function relief({ ground = [0.2, 0.8], depth = [] }: Shot) {
  const c = document.createElement('canvas')
  ;[c.width, c.height] = [192, 128]
  const g = c.getContext('2d')!
  const grey = (v: number, a = 1) => `rgba(${Array(3).fill(Math.round(v * 255))},${a})`
  const l = g.createLinearGradient(0, 0, 0, 128)
  l.addColorStop(0, grey(ground[0]))
  l.addColorStop(1, grey(ground[1]))
  g.fillStyle = l
  g.fillRect(0, 0, 192, 128)
  for (const [x, y, w, h, d] of depth) {
    g.setTransform(w * 192, 0, 0, h * 128, x * 192, y * 128)
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    r.addColorStop(0, grey(d))
    r.addColorStop(0.62, grey(d))
    r.addColorStop(1, grey(d, 0))
    g.fillStyle = r
    g.fillRect(-1, -1, 2, 2)
  }
  return c
}
export type Photo = Awaited<ReturnType<typeof photo>>
/** Hangs a photograph into the host. Resolves when it can be seen. */
export async function photo(host: HTMLElement, shots: Shot[], start: Partial<View> = {}) {
  const el = document.createElement('canvas')
  el.className = 'ph'
  el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  host.prepend(el)
  const v: View = { ...first, ...start }
  const lamps: Lamp[] = []
  const warps: Warp[] = []
  let dome: Dome | undefined
  const pins: { el: HTMLElement; x: number; y: number; w: number; near: number }[] = []
  const pics = await Promise.all(shots.map((s) => picture(s.src)))
  const wide = pics.map((i) => i.width / i.height)
  let [w, h, k] = [1, 1, 1]
  const fit = () => {
    ;[w, h] = [host.clientWidth || 1, host.clientHeight || 1]
    k = Math.min(devicePixelRatio, 1.5)
    ;[el.width, el.height] = [w * k, h * k]
  }
  fit()
  const seen = new ResizeObserver(fit)
  seen.observe(host)

  /** How much of picture i fills the host, and from where. */
  const frame = (i: number) => {
    const r = w / h / wide[i]
    const [sx, sy] = r > 1 ? [1 / v.zoom, 1 / r / v.zoom] : [r / v.zoom, 1 / v.zoom]
    // Never past the edge: a camera that shows the end of the world is no camera.
    const mx = Math.min(0.5, sx / 2 + Math.abs(v.dx) * 0.5)
    const my = Math.min(0.5, sy / 2 + Math.abs(v.dy) * 0.5)
    const x = Math.max(mx, Math.min(1 - mx, v.x))
    const y = Math.max(my, Math.min(1 - my, v.y))
    return [sx, sy, x - sx / 2, y - sy / 2]
  }
  const mouse = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }
  const move = (e: PointerEvent) => Object.assign(mouse, { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 })
  addEventListener('pointermove', move, { passive: true })

  const gl = el.getContext('webgl2', { alpha: false, antialias: false })
  const at: Record<string, WebGLUniformLocation | null> = {}
  if (gl) {
    const program = gl.createProgram()!
    for (const [type, code] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, code)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      gl.attachShader(program, s)
    }
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(program, 0, 'a')
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0)
    for (const n of ['A', 'B', 'DA', 'DB', 'fa', 'fb', 'cam', 'size', 'focus', 'blur', 'light', 'color', 'warm', 'film', 'mixed', 'time', 'tilt', 'clap', 'lamp', 'tone', 'spotA', 'spotB', 'dome', 'down']) at[n] = gl.getUniformLocation(program, n)
    const put = (unit: number, i: TexImageSource, name: string, mips: boolean) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
      if (mips) gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniform1i(at[name], unit)
    }
    const second = shots[1] ? 1 : 0
    put(0, pics[0], 'A', true)
    put(1, pics[second], 'B', true)
    put(2, relief(shots[0]), 'DA', false)
    put(3, relief(shots[second]), 'DB', false)
  }
  const plain = gl ? undefined : el.getContext('2d')

  const born = performance.now()
  let stopped = false
  let id = 0
  function draw(now: number) {
    if (stopped) return
    if (!el.isConnected) return stop()
    id = requestAnimationFrame(draw)
    const t = (now - born) / 1000
    const still = calm.matches
    lean.x += (mouse.x * 0.012 - lean.x) * 0.05
    lean.y += (mouse.y * 0.008 - lean.y) * 0.05
    const cx = still ? 0 : v.dx + lean.x + Math.sin(t * 0.5) * 0.0025
    const cy = still ? 0 : v.dy + lean.y + Math.cos(t * 0.37) * 0.002
    const [a, b] = [frame(0), frame(shots[1] ? 1 : 0)]
    const front = v.mix > 0.5 ? b : a
    for (const n of pins) {
      const [x, y] = [((n.x + cx * (v.focus - n.near) - front[2]) / front[0]) * w, ((n.y + cy * (v.focus - n.near) - front[3]) / front[1]) * h]
      n.el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${((n.w / front[0]) * w / (n.el.offsetWidth || 1)).toFixed(4)})`
    }
    if (plain) {
      const i = pics[v.mix > 0.5 ? 1 : 0]
      plain.filter = `brightness(${v.light}) saturate(${v.color})`
      return plain.drawImage(i, front[2] * i.width, front[3] * i.height, front[0] * i.width, front[1] * i.height, 0, 0, el.width, el.height)
    }
    if (!gl) return
    gl.viewport(0, 0, el.width, el.height)
    gl.uniform4fv(at.fa, a)
    gl.uniform4fv(at.fb, b)
    gl.uniform2f(at.cam, cx, cy)
    gl.uniform2f(at.size, el.width, el.height)
    for (const n of ['focus', 'blur', 'light', 'color', 'warm', 'film', 'tilt', 'clap'] as const) gl.uniform1f(at[n], v[n])
    gl.uniform1f(at.mixed, v.mix)
    gl.uniform1f(at.time, still ? 1 : t % 600)
    const [l, c] = [new Float32Array(12), new Float32Array(9)]
    lamps.slice(0, 3).forEach((x, i) => {
      const beat = x.beat && !still ? 1 - x.beat * (0.5 + 0.28 * Math.sin(t * 11 + i) + 0.22 * Math.sin(t * 23.7 + i * 2)) : 1
      l.set([x.x, x.y, x.r, x.on * beat], i * 4)
      c.set(x.color ?? [1, 0.86, 0.62], i * 3)
    })
    const [sa, sb] = [new Float32Array(24), new Float32Array(24)]
    warps.slice(0, 6).forEach((x, i) => (sa.set([x.x, x.y, x.w, x.h], i * 4), sb.set([x.dx ?? 0, x.dy ?? 0, x.squash ?? 1, 0], i * 4)))
    gl.uniform4fv(at.spotA, sa)
    gl.uniform4fv(at.spotB, sb)
    gl.uniform4f(at.dome, dome?.x ?? 0, dome?.y ?? 0, dome?.w ?? 1, dome?.h ?? 1)
    gl.uniform1f(at.down, dome?.down ?? 0)
    gl.uniform4fv(at.lamp, l)
    gl.uniform3fv(at.tone, c)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const stop = () => {
    stopped = true
    cancelAnimationFrame(id)
    seen.disconnect()
    removeEventListener('pointermove', move)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    el.remove()
  }
  id = requestAnimationFrame(draw)
  let turn = 0
  const busy: Partial<Record<string, number>> = {}
  /** Glides to other values. With reduced motion the camera jumps and only the light fades. */
  const slide = <T extends object>(o: T, goal: Partial<T>, ms: number, ease: 'both' | 'out' | 'in' | 'none') => new Promise<void>((ok) => {
    const mine = ++turn
    const from = { ...o }
    const keys = (Object.keys(goal) as (keyof T & string)[]).filter((n) => goal[n] !== undefined)
    if ((o as unknown) === v) for (const n of keys) {
      busy[n] = mine
      if (calm.matches && !['light', 'color', 'mix', 'warm', 'film'].includes(n)) o[n] = goal[n]!
    }
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, ((now - t0) * speed) / Math.max(1, ms))
      const e = ease === 'both' ? (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) : ease === 'out' ? 1 - (1 - t) ** 3 : ease === 'in' ? t ** 3 : t
      for (const n of keys) if ((o as unknown) !== v || busy[n] === mine) {
        const [a, b] = [from[n] as number, goal[n] as number]
        // Zooms feel even when every step is the same share.
        ;(o as Record<string, number>)[n] = n === 'zoom' ? a * (b / a) ** e : a + (b - a) * e
      }
      if (t < 1 && !stopped) requestAnimationFrame(step)
      else ok()
    }
    requestAnimationFrame(step)
  })
  return {
    el,
    now: v,
    to: (goal: Partial<View>, ms = 0, ease: 'both' | 'out' | 'in' | 'none' = 'both') => (ms ? slide(v, goal, ms, ease) : (Object.assign(v, goal), Promise.resolve())),
    /** Adds a light. Change `on` to dim it. */
    lamp(l: Lamp) {
      lamps.push(l)
      return Object.assign(l, { to: (on: number, ms: number) => slide<Lamp>(l, { on }, ms, 'both') })
    },
    warp(x: Warp) {
      const o = { dx: 0, dy: 0, squash: 1, ...x }
      warps.push(o)
      return Object.assign(o, { to: (goal: Partial<Warp>, ms: number, ease: 'both' | 'out' | 'in' | 'none' = 'both') => slide<Required<Warp>>(o, goal, ms, ease) })
    },
    button(d: Dome) {
      dome = d
      return Object.assign(d, { to: (down: number, ms: number) => slide<Dome>(d, { down }, ms, 'out') })
    },
    /** Glues an element onto a spot of the picture; w is its width as a share of the picture. Its transform-origin has to be 0 0. */
    pin(e: HTMLElement, x: number, y: number, width: number, near = 0.5) {
      e.style.cssText += ';position:absolute;left:0;top:0;transform-origin:0 0'
      const n = { el: e, x, y, w: width, near }
      pins.push(n)
      return n
    },
    /** Where a spot of the picture is in the host right now. */
    spot(x: number, y: number): [number, number] {
      const f = frame(v.mix > 0.5 && shots[1] ? 1 : 0)
      return [((x - f[2]) / f[0]) * w, ((y - f[3]) / f[1]) * h]
    },
    stop,
  }
}

/** Opens and shuts the lips until it is told to stop. */
export function talk(root: HTMLElement, mouth: Warp, seconds = 2.2) {
  let [t, on] = [0, true]
  void frames((dt) => {
    t += dt
    const words = Math.max(0, Math.sin(t * 13) * 0.6 + Math.sin(t * 7.7) * 0.5)
    mouth.squash = on && t < seconds ? 1 - 0.55 * words : 1
    return !on || !root.isConnected
  })
  return () => void ((on = false), (mouth.squash = 1))
}

export type Point = [number, number]
/** From the unit square to four corners, clockwise from the top left. A 3 by 3 matrix, row by row. */
export const square = ([a, b, c, d]: Point[]) => {
  const [dx1, dx2, sx] = [b[0] - c[0], d[0] - c[0], a[0] - b[0] + c[0] - d[0]]
  const [dy1, dy2, sy] = [b[1] - c[1], d[1] - c[1], a[1] - b[1] + c[1] - d[1]]
  const n = dx1 * dy2 - dx2 * dy1
  const [g, h] = [(sx * dy2 - dx2 * sy) / n, (dx1 * sy - sx * dy1) / n]
  return [b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h, 1]
}
