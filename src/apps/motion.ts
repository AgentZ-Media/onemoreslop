// Still pictures that move the way generated clips do: everything is slightly alive, nothing is quite attached.
// There is one canvas for all of them, because only one clip can be seen at a time.
import type { App } from '../comment'
import { load } from '../kit'
import { loop } from './shell'

/** [sway, beat, flow, shake, tilt, slide] of each kind of clip, 1 is a lot. */
const kinds: Record<string, number[]> = {
  nudeln: [0.3, 0.2, 1, 0, 0.1, 0],
  tanz: [1, 1, 0.1, 0, 0.6, 0.5],
  turm: [0.4, 0, 0.3, 0.2, 0.9, 0.2],
  pilot: [0.1, 0, 0.1, 1, 0.8, 0],
  regen: [0.3, 0.1, 0.5, 0, 0.1, 0],
  welpe: [0.3, 0.4, 0.5, 0.1, 0.2, 0],
  kaktus: [0.3, 0.2, 0.2, 0, 0.2, 0],
  schnecke: [0.2, 0, 0.2, 0, 0.2, 0.7],
  rede: [0.4, 0.8, 0.1, 0.2, 0.1, 0],
  seife: [0.1, 0.2, 0.3, 0, 0, 0.4],
}
const canvas = document.createElement('canvas')
canvas.className = 'ap-motion'
let gl: WebGLRenderingContext | null | undefined
let at: Record<string, WebGLUniformLocation | null> = {}
let mine = 0
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const vertex = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}'
const fragment = `precision mediump float;varying vec2 v;uniform sampler2D p;uniform float t,sway,beat,flow,shake,tilt,slide;uniform vec2 fit;
float n(vec2 q){return sin(q.x*1.7+t*.9)*sin(q.y*2.3-t*.7)+.5*sin(q.x*4.1-t*1.3+q.y*2.);}
void main(){
  vec2 q=v-.5;
  float up=smoothstep(1.,.15,v.y);
  float b=beat*pow(abs(sin(t*3.4)),6.);
  float r=tilt*.05*sin(t*.8)+shake*.012*sin(t*31.);
  q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;
  q*=.9-.025*sin(t*.5)-.02*b;
  q.x+=up*sway*.035*sin(t*3.4+v.y*3.)+slide*.03*sin(t*.9);
  q.y+=shake*.008*sin(t*43.)+b*.02*up;
  q+=.006*vec2(n(v*4.),n(v.yx*4.+7.))*(1.+up);
  float mid=smoothstep(.5,.0,abs(v.x-.5));
  q.x+=flow*mid*.012*sin(v.y*26.-t*5.);
  q.y+=flow*mid*.008*sin(v.y*17.-t*4.);
  vec2 u=q*fit+.5;
  // Now and then a line slips, as it does.
  u.x+=step(.985,sin(t*.77))*.02*step(.5,fract(v.y*9.+t*3.));
  gl_FragColor=texture2D(p,clamp(u,.002,.998));
}`
function start() {
  if (gl !== undefined) return gl
  gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [kind, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(kind)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return (gl = null)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  at = Object.fromEntries(['t', 'sway', 'beat', 'flow', 'shake', 'tilt', 'slide', 'fit'].map((u) => [u, gl!.getUniformLocation(prog, u)]))
  canvas.addEventListener('webglcontextlost', () => (canvas.remove(), (gl = undefined)))
  return gl
}
/** Lets a picture move inside `host` until another one does, or until it is stopped. */
export async function move(app: App, host: HTMLElement, src: string, held: () => boolean = () => false) {
  const turn = ++mine
  canvas.remove()
  const img = load(src)
  await img.decode().catch(() => {})
  if (turn !== mine || !host.isConnected || !img.naturalWidth || still) return
  const g = start()
  if (!g) return
  g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img)
  const kind = kinds[src.match(/-(\w+)\.webp$/)?.[1] ?? ''] ?? kinds.welpe
  ;['sway', 'beat', 'flow', 'shake', 'tilt', 'slide'].forEach((u, i) => g.uniform1f(at[u], kind[i]))
  host.append(canvas)
  let t = Math.random() * 20
  let slack = 0
  loop(app, canvas, (_, dt) => {
    if (turn !== mine || held()) return
    t += dt
    // 30 pictures a second are plenty, the rest of the page wants to live as well.
    if ((slack += dt) < 0.03) return
    slack = 0
    const w = Math.min(540, Math.round(host.clientWidth * Math.min(1.5, devicePixelRatio)))
    const h = Math.round((w * host.clientHeight) / Math.max(1, host.clientWidth))
    if (canvas.width !== w || canvas.height !== h) ((canvas.width = w), (canvas.height = h), g.viewport(0, 0, w, h))
    const [a, b] = [w / Math.max(1, h), img.naturalWidth / img.naturalHeight]
    g.uniform2f(at.fit, Math.min(1, a / b), Math.min(1, b / a))
    g.uniform1f(at.t, t)
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
  })
}
export const rest = () => (mine++, canvas.remove())
