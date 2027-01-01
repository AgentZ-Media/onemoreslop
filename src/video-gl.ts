// One still picture, brought to life the way a video model does it: everything breathes, nothing stays what it was.
// One kit of shader parts, eight looks. Each look is a program of its own, so that only its own work is done.
import { speed } from './kit'

export type Crop = [x: number, y: number, w: number, h: number]
const vert = `#version 300 es
in vec2 q; out vec2 v; void main() { v = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0., 1.); }`

/** Everything that all looks share: noise, the movement of the ten actions, the melting, the morph from one film to the next. */
const kit = `#version 300 es
precision highp float; precision highp int;
in vec2 v; out vec4 o;
uniform sampler2D A, B; uniform vec4 ca, cb; uniform vec2 res;
uniform float t, m, seed, melt, zoom, hit, split, still; uniform int ma, mb;
float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { return n2(p) * .55 + n2(p * 2.1 + 7.) * .3 + n2(p * 4.3 + 3.) * .15; }
vec2 flow(vec2 p, float s) { return vec2(fbm(p * 2.6 + vec2(s * .31, seed)), fbm(p * 2.6 + vec2(seed + 9., -s * .27))) - .5; }
float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
/** The figure stands in the middle. That is all the depth map there is, and it is enough. */
float body(vec2 p) { vec2 d = (p - vec2(.5, .5)) * vec2(1.75, 1.2); return exp(-dot(d, d) * 2.6); }
vec2 act(vec2 p, int k, float T, float g) {
  float y = p.y;
  if (k == 0) { p.y += sin(y * 26. - T * 7.) * .007 * smoothstep(.25, .5, y); p.x += sin(y * 17. + T * 5.) * .006 * g; p.y += abs(sin(T * 6.)) * .012 * (1. - smoothstep(.2, .45, y)); }
  else if (k == 1) { float b = sin(T * 5.4); p.x += b * .05 * sin(y * 3.6 + .3) * (.35 + g); p.y += abs(b) * .024 * g; p.x += sin(T * 10.8 + y * 9.) * .006 * g; }
  else if (k == 2) { p.y += (1. - g) * (.05 * sin(T * .9) - .02); p += vec2(sin(y * 11. + T * 9.), cos(p.x * 12. + T * 8.)) * .008 * g; float r = sin(T * .8) * .05; p = .5 + mat2(cos(r), sin(r), -sin(r), cos(r)) * (p - .5); }
  else if (k == 3) { float f = floor(T * 22.); p += (vec2(h1(vec2(f, 1.)), h1(vec2(f, 2.))) - .5) * .02; float r = sin(T * 1.3) * .05; p = .5 + mat2(cos(r), sin(r), -sin(r), cos(r)) * (p - .5); }
  else if (k == 4) { p.y += pow(abs(sin(T * 3.1)), 3.) * .014 * g; p.x += sin(y * 40. + T * 5.) * .0035 * smoothstep(.1, .7, y); }
  else if (k == 5) { float w = smoothstep(.62, .95, y); p += vec2(sin(y * 34. + T * 4.6), cos(p.x * 16. + T * 3.)) * vec2(.02, .028) * w; p.y += sin(T * 1.7) * .02 * (1. - w); }
  else if (k == 6) { p.x += sin(T * 1.5) * .045 * (y - .9) * -1.; p.y += sin(T * 3.) * .006 * g; }
  else if (k == 7) { p.y += sin(p.x * 9. - T * 3.4) * .016 * smoothstep(.35, .8, y); p.x += (1. - g) * .05 * sin(T * .55); p.y += abs(sin(T * 1.7)) * .012 * (1. - smoothstep(.4, .7, y)); }
  else if (k == 8) { float b = exp(-fract(T * 1.15) * 5.); p = vec2(.5, .3) + (p - vec2(.5, .3)) * (1. - b * .09); p.x += sin(T * 40.) * .006 * b; }
  else { float s = floor(p.x * 9.); p.y += smoothstep(.5, .8, y) * max(0., sin(T * 1.6 - s * .7)) * .028; p.x += sin(T * 3.2) * .01 * g; }
  return p;
}
vec2 live(vec2 p, int k, float T) {
  float g = body(p);
  // The camera moves in on the face, not on the belly.
  p = vec2(.5, .3) + (p - vec2(.5, .3)) * (.9 - .04 * sin(T * .37 + seed) - zoom * .22);
  p += vec2(sin(T * .53 + seed), cos(T * .41)) * .02 * (g - .45);
  p -= (p - vec2(.5, .46)) * g * .045 * sin(T * 2.1);
  p = act(p, k, T, g);
  vec2 f = flow(p, T);
  // Here and there the model forgets what it was doing.
  float lost = smoothstep(.5, .78, fbm(p * 2.3 + vec2(-T * .16, T * .11) + seed)) * (.35 + .65 * pow(.5 + .5 * sin(T * 1.05 + seed), 2.));
  p += f * (.012 + melt * .32 + lost * .17);
  return p;
}
vec2 wa, wb; float k;
vec2 fold(vec2 p) { return 1. - abs(1. - mod(p, 2.)); }
vec3 one(sampler2D s, vec4 c, vec2 p, float l) { return textureLod(s, c.xy + fold(p) * c.zw, l).rgb; }
vec3 S(vec2 d, float l) {
  if (k <= 0.) return one(A, ca, wa + d, l);
  if (k >= 1.) return one(B, cb, wb + d, l);
  return mix(one(A, ca, wa + d, l), one(B, cb, wb + d, l), k);
}
/** Puts the camera at p. The old film runs into the new one like warm wax. */
void look(vec2 p, float T) {
  float n = fbm(p * 3.4 + seed);
  float e = m * m * (3. - 2. * m);
  k = m >= 1. ? 1. : smoothstep(n - .28, n + .28, e * 1.7 - .35);
  vec2 f = (vec2(fbm(p * 3.1 + seed + 4.), fbm(p * 3.1 + seed + 17.)) - .5) * vec2(1., 1.6);
  wa = live(p, ma, T) + f * e * 1.1;
  wb = live(p, mb, T) + (m < 1. ? f * (1. - e) * 1.1 : vec2(0.));
}
/** Weather and confetti that belong to the story. */
vec3 story(vec3 c, vec2 p, float T) {
  int s = m > .5 ? mb : ma;
  if (s == 4) for (int i = 0; i < 3; i++) { float z = 1. + float(i) * .7; vec2 q = vec2(p.x * 34. * z + p.y * 5. * z, p.y * 3.2 * z - T * (7. - float(i))); float r = h1(floor(q)); c += smoothstep(.86, 1., r) * smoothstep(.5, .0, abs(fract(q.x) - .5)) * smoothstep(0., .35, fract(q.y)) * smoothstep(1., .6, fract(q.y)) * vec3(.24, .28, .36) / z; }
  if (s == 3) c *= 1. + .28 * step(0., sin(T * 5.2)) * vec3(1., -.3, -.3);
  if (s == 8) { float f = step(.985, h1(vec2(floor(T * 9.), seed))); c += f * .3; }
  return c;
}
float press(vec2 z, float T) { float r = 0.; for (int i = 0; i < 4; i++) { float f = float(i); vec2 c = vec2(.35 + f * .62 + .12 * sin(T * .7 + f * 2.), 1.05 + .35 * sin(T * 1.3 + f * 1.7)); r -= .3 * exp(-dot(z - c, z - c) * 14.); } return r; }
/** Glossy slime for people who cannot watch only one thing. */
vec3 slime(vec2 p, float T) {
  vec2 q = p * vec2(2.2, 1.5);
  q += .5 * vec2(fbm(q * 1.6 + T * .16), fbm(q * 1.4 - T * .13 + 5.));
  float s = 0.; vec2 e = vec2(.012, 0.);
  #define H(z) (fbm(z * 2.2 + .8 * fbm(z * 1.5 - T * .2)) * .9 + press(z, T))
  float a = H(q), x = H(q + e), y = H(q + e.yx);
  vec3 n = normalize(vec3((a - x) / e.x, (a - y) / e.x, 4.6));
  float d = fbm(q * 1.3 + vec2(T * .05, -T * .04));
  vec3 c = mix(vec3(.18, .90, .74), vec3(1., .50, .74), smoothstep(.44, .485, d + .12 * sin(q.x * 5. + q.y * 3.)));
  c = mix(c, vec3(1., .86, .25), smoothstep(.6, .63, d));
  c *= .74 + .4 * dot(n, normalize(vec3(-.4, -.6, .9)));
  c += pow(max(0., dot(n, normalize(vec3(-.3, -.55, .85)))), 60.) * .95 + pow(max(0., dot(n, normalize(vec3(.6, -.2, .9)))), 24.) * .18;
  return c;
}`
/** The eight looks. Each gets p (0..1, down), sets o. Order as in video-text.ts. */
const looks = [
  // Slow motion: teal shadows, orange skin, a lens that suffers, embers in the air.
  `float T = t * .3; look(vec2(p.x, .3 + (p.y - .5) * .9 + .16), T);
  c = S(vec2(0.), .5); vec3 b = max(S(vec2(0.), 5.) - .45, 0.);
  c = story(c, p, T); float l = lum(c);
  c = mix(c, c * mix(vec3(.45, .95, 1.15), vec3(1.25, .98, .68), smoothstep(.15, .7, l)), .9);
  c = pow(c, vec3(1.22)) * 1.02 + b * vec3(.55, .34, .16);
  vec3 s = vec3(0.); for (int i = -6; i <= 6; i++) { vec3 x = S(vec2(float(i) * .07, 0.), 4.5); s += max(x - .62, 0.) / (1. + abs(float(i)) * .5); }
  c += s * vec3(.25, .45, 1.) * .55;
  for (int i = 0; i < 3; i++) { float f = float(i); vec2 q = p * vec2(5., 8.) * (1. + f * .8) + vec2(sin(T * 2. + f + p.y * 4.) * .5, T * (1.6 + f)); vec2 g = floor(q); float r = h1(g + f * 7.); vec2 d = fract(q) - vec2(.3 + r * .4, .5); c += step(.8, r) * smoothstep(.07 + r * .05, 0., length(d)) * vec3(1., .55, .2) * 1.2; }
  c *= 1. - .55 * dot(p - .5, p - .5);`,
  // Security camera: a fish eye, 6 pictures a second, no colour, no pity.
  `float T = floor(t * 6.) / 6.; vec2 d = p - .5; float r = dot(d, d); vec2 q = .5 + d * (.82 + r * .85);
  look(q, T); c = S(vec2(0.), 1.4); float l = lum(c); l = l + (l - lum(S(vec2(.008, .004), 2.))) * 1.1;
  l = smoothstep(.05, .98, l); float line = floor(p.y * res.y / 3.);
  l += (h1(vec2(line, floor(T * 30.))) - .5) * .07 + (h1(p * res + fract(T) * 91.) - .5) * .22;
  float bar = fract(p.y * .8 - t * .12); l += smoothstep(.93, 1., bar) * .12; l *= .86 + .14 * step(1., mod(p.y * res.y, 3.));
  c = l * vec3(.80, 1., .88); c *= 1. - 1.9 * r; if (q.x < .0 || q.x > 1. || q.y < 0. || q.y > 1.) c = vec3(.02);`,
  // VHS: colour arrives late and next to where it should be.
  `float T = t; float ln = floor(p.y * 240.); float band = fract(p.y + t * .13); float tr = smoothstep(.93, .97, band) * smoothstep(1., .985, band);
  float j = (h1(vec2(ln, floor(t * 24.))) - .5) * (.004 + tr * .16) + sin(p.y * 7. + t * 2.) * .0025; float foot = smoothstep(.965, .975, p.y); j += foot * (.12 + .1 * h1(vec2(ln, floor(t * 20.))));
  look(p + vec2(j, 0.), T); vec3 y0 = S(vec2(0.), 1.2);
  float y = lum(y0) + (lum(y0) - lum(S(vec2(-.008, 0.), 1.8))) * 1.1;
  vec3 r = S(vec2(-.022, .002), 3.4), b = S(vec2(.026, -.002), 3.6);
  c = vec3(y) + vec3((r - lum(r)).r, (y0 - lum(y0)).g * .8, (b - lum(b)).b) * 1.05; c = story(c, p, T);
  c = mix(vec3(.16, .10, .2), vec3(1., .96, .86), clamp(c, 0., 1.));
  c += (h1(vec2(floor(p.x * 160.), ln) + fract(t) * 13.) - .5) * (.10 + tr * .9 + foot * .6); c *= .92 + .08 * sin(p.y * 240. * 6.283);
  c += step(.9985, h1(vec2(ln, floor(t * 18.)))) * step(h1(vec2(ln, 3.)), p.x) * step(p.x, h1(vec2(ln, 3.)) + .3) * .6;`,
  // Clay: big soft shapes, a lamp from the side, somebody's fingerprints, 8 pictures a second.
  `float f = floor(t * 8.); float T = f / 8.; vec2 px = 1. / vec2(480., 800.); look(p + (vec2(h1(vec2(f, 4.)), h1(vec2(f, 8.))) - .5) * .006, T);
  vec3 best = vec3(0.); float low = 9.;
  for (int s = 0; s < 4; s++) { vec2 sg = vec2(s % 2 * 2 - 1, s / 2 * 2 - 1); vec3 a = vec3(0.); vec3 a2 = vec3(0.); for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec3 x = S(sg * vec2(i, j) * px * 6., 2.2); a += x; a2 += x * x; } a /= 9.; float q = dot(a2 / 9. - a * a, vec3(1.)); if (q < low) { low = q; best = a; } }
  float e = 7.; float hx = lum(S(vec2(e, 0.) * px, 3.2)) - lum(S(vec2(-e, 0.) * px, 3.2)), hy = lum(S(vec2(0., e) * px, 3.2)) - lum(S(vec2(0., -e) * px, 3.2));
  vec2 g = floor(p * vec2(4., 6.)), u = fract(p * vec2(4., 6.)) - .5; float id = h1(g + floor(f / 3.) * .7); u += (vec2(id, fract(id * 7.)) - .5) * .5;
  float ring = sin((length(u * vec2(1., .72)) + .05 * n2(u * 9. + id * 9.)) * 95.) * smoothstep(.42, .16, length(u)) * step(.3, id);
  float bump = fbm(p * vec2(26., 40.) + f * .3) - .5;
  vec3 n = normalize(vec3(-hx * 3.2 + ring * .10 + bump * .5, -hy * 3.2 + ring * .10 - bump * .4, 1.));
  vec3 L = normalize(vec3(-.55, -.65, .7)); float d = max(0., dot(n, L));
  c = mix(vec3(lum(best)), best, 1.55); c = floor(c * 9. + .5) / 9. * .45 + c * .55; c = clamp(c, .03, 1.);
  c *= .42 + .92 * d; c += pow(max(0., dot(reflect(-L, n), vec3(0., 0., 1.))), 18.) * .22; c *= 1.08;`,
  // Anime: ink, 4 tones, speed lines, and once in a while the world turns inside out.
  `float f = floor(t * 12.); float T = f / 12.; look(p, T); vec2 px = 1. / vec2(480., 800.);
  vec3 best = vec3(0.); float low = 9.;
  for (int s = 0; s < 4; s++) { vec2 sg = vec2(s % 2 * 2 - 1, s / 2 * 2 - 1); vec3 a = vec3(0.); vec3 a2 = vec3(0.); for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec3 x = S(sg * vec2(i, j) * px * 2.6, 1.); a += x; a2 += x * x; } a /= 9.; float q = dot(a2 / 9. - a * a, vec3(1.)); if (q < low) { low = q; best = a; } }
  float l = lum(best); float b = l * 4.; float st = (floor(b) + smoothstep(.38, .5, fract(b)) + .55) / 4.5;
  c = best / max(l, .05) * st; c = mix(vec3(lum(c)), c, 1.6); c = mix(c, c * vec3(.62, .55, 1.05), step(st, .34) * .8);
  float gx = lum(S(vec2(2., 0.) * px, 1.6)) - lum(S(vec2(-2., 0.) * px, 1.6)), gy = lum(S(vec2(0., 2.) * px, 1.6)) - lum(S(vec2(0., -2.) * px, 1.6));
  c *= 1. - smoothstep(.09, .19, length(vec2(gx, gy)));
  vec2 d = (p - vec2(.5, .42)) * vec2(1., res.y / res.x * .72); float an = atan(d.y, d.x) * 19.; float r = length(d);
  float sp = step(.60, n2(vec2(an * 2.2, f * 3.7))) * smoothstep(.40, .50, r + .12 * n2(vec2(an * 5., f)));
  c = mix(c, vec3(1.), sp); c = mix(c, vec3(.05, .03, .1), step(.8, n2(vec2(an * 3.1 + 40., f * 2.3))) * smoothstep(.47, .55, r));
  float im = step(fract(t * .37), .045); c = mix(c, vec3(1., .95, .3) - step(.5, l) * vec3(.0, .95, .3), im);
  if (l > .72) { vec2 h = fract(p * res / 7.) - .5; c = mix(c, vec3(1.), .4 * smoothstep(.3, .2, length(h))); }`,
  // Wedding video: everybody glows, everything happens twice, petals.
  `float T = t * .55; look(p, T); c = S(vec2(0.), 1.2); vec3 g = S(vec2(0.), 4.6);
  c = story(c, p, T); c = 1. - (1. - c * .82) * (1. - g * .62);
  float gh = smoothstep(-.1, .7, sin(t * .7 + 1.)) * .55; vec2 off = vec2(.5, .2) + (vec2(1. - p.x, p.y) - vec2(.5, .28)) * .55 - p;
  c = mix(c, 1. - (1. - c) * (1. - S(off, 2.) * .7), gh * smoothstep(1.05, .2, length((p - vec2(.5, .34)) * vec2(1.5, 1.5)) * 1.6));
  c = mix(vec3(lum(c)), c, .74) * vec3(1.06, .98, .97) + vec3(.05, .02, .03);
  vec2 d = vec2((p.x - .5) * 2.05, (.52 - p.y) * 2.35 + .1); float r2 = dot(d, d) - 1.; float he = r2 * r2 * r2 - d.x * d.x * d.y * d.y * d.y;
  c = mix(c, vec3(1., .95, .945), smoothstep(-.05, 1.1, he) * .97);
  for (int i = 0; i < 3; i++) { float f = float(i); vec2 q = p * vec2(3.2, 5.) * (1. + f * .6) - vec2(sin(t * .7 + f * 2. + p.y * 3.) * .35, t * (.55 + f * .22)); vec2 gr = floor(q); float r = h1(gr + f * 13.); float an = r * 6.28 + t * (r - .5) * 4.; vec2 u = fract(q) - vec2(.3 + .4 * r, .5); u = mat2(cos(an), sin(an), -sin(an), cos(an)) * u; float pe = length(u * vec2(1., 1.9 + sin(an) * .7)); c = mix(c, vec3(1., .62 + r * .2, .7 + r * .1), step(.72, r) * smoothstep(.13, .10, pe)); }`,
  // Oil: strokes that follow the shape, thick paint, old varnish.
  `float T = floor(t * 10.) / 10. * .7; look(p, T); vec2 px = 1. / vec2(480., 800.);
  float gx = lum(S(vec2(6., 0.) * px, 3.)) - lum(S(vec2(-6., 0.) * px, 3.)), gy = lum(S(vec2(0., 6.) * px, 3.)) - lum(S(vec2(0., -6.) * px, 3.));
  float an = atan(gx, -gy) + (fbm(p * 5.) - .5) * 1.6; vec2 dir = vec2(cos(an), sin(an)), nor = vec2(-dir.y, dir.x);
  vec2 jit = (vec2(n2(p * 70.), n2(p * 70. + 31.)) - .5) * 9.;
  vec3 best = vec3(0.); float low = 9.;
  for (int s = 0; s < 4; s++) { float a = float(s % 2 * 2 - 1), b = float(s / 2 * 2 - 1); vec3 q = vec3(0.), q2 = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 2; j++) { vec3 x = S((dir * (float(i) * a * 5.) + nor * (float(j) * b * 3.) + jit * .5) * px, 1.4); q += x; q2 += x * x; } q /= 8.; float w = dot(q2 / 8. - q * q, vec3(1.)); if (w < low) { low = w; best = q; } }
  vec2 st = vec2(dot(p * res, dir) / 30., dot(p * res, nor) / 3.4); float br = n2(st) * .65 + n2(st * 2.3) * .35; float br2 = n2(st + vec2(0., .35)) * .65 + n2(st * 2.3 + vec2(0., .8)) * .35;
  c = mix(vec3(lum(best)), best, 1.3); c = c * (.86 + (br - .5) * .30) + (br - br2) * .34 * (.4 + lum(best));
  c = pow(max(c, 0.), vec3(1.12)) * vec3(1.14, 1.03, .80) + vec3(.045, .03, .005);
  vec2 w = p * res / 2.6; c *= .955 + .045 * sin(w.x * 3.14) * sin(w.y * 3.14);
  vec2 cp = p * vec2(13., 21.); vec2 ci = floor(cp), cf = fract(cp); float d1 = 9., d2 = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); vec2 r = g + vec2(h1(ci + g), h1(ci + g + 37.)) - cf; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  c *= 1. - .34 * smoothstep(.05, .0, sqrt(d2) - sqrt(d1)) * smoothstep(.45, .6, fbm(p * 4. + 3.));
  c *= 1.12 - 1.1 * dot(p - .5, p - .5);`,
  // Heat: only the warm parts count. They drip.
  `float T = t; vec2 q = p; q.y -= .05 * smoothstep(.45, .7, fbm(vec2(p.x * 9., p.y * 2. - t * .35))) * smoothstep(.2, .9, p.y); look(q, T);
  float l = lum(S(vec2(0.), 2.)); float w = lum(S(vec2(0.), 4.4)); float g = body(p);
  float a = l * .62 + w * .22 + g * .34 - .13; a += (fbm(p * 5. + vec2(0., t * .5)) - .5) * .28 + (l - w) * .35; a += .05 * sin(t * 2.2) * g; a = clamp(a, 0., 1.);
  float e = abs(fract(a * 7.) - .5); c = mix(vec3(.03, .0, .14), vec3(.32, .0, .55), smoothstep(.0, .22, a)); c = mix(c, vec3(.92, .08, .32), smoothstep(.2, .42, a)); c = mix(c, vec3(1., .47, .0), smoothstep(.4, .6, a)); c = mix(c, vec3(1., .92, .25), smoothstep(.58, .78, a)); c = mix(c, vec3(1.), smoothstep(.78, .95, a));
  c *= 1. - .22 * smoothstep(.06, .0, .5 - e); c += (h1(floor(p * res / 3.) + fract(t) * 5.) - .5) * .07;`,
]
const main = (i: number) => `${kit}
void main() {
  vec2 p = v; vec3 c;
  if (split > 0. && p.y > 1. - split) {
    float y = (p.y - 1. + split) / split; c = slime(vec2(p.x, y), t); c *= smoothstep(0., .03, y) * .4 + .6;
  } else {
    p.y /= 1. - split;
    ${looks[i]}
  }
  c += hit * .8; c = mix(c, vec3(lum(c)) * .3, still);
  o = vec4(clamp(c, 0., 1.), 1.);
}`

type Prog = { p: WebGLProgram; at: Record<string, WebGLUniformLocation | null>; ready: boolean }
type Side = { tex: WebGLTexture | null; crop: Crop; act: number }
const names = ['A', 'B', 'ca', 'cb', 'res', 't', 'm', 'seed', 'melt', 'zoom', 'hit', 'split', 'still', 'ma', 'mb']

export class Film {
  /** Without WebGL, or when the graphics card has given up. The page then moves the plain picture. */
  dead = false
  onDeath = (_dead: boolean) => {}
  t = 0
  melt = 0
  zoom = 0
  hit = 0
  split = 0
  still = 0
  look = 0
  private gl: WebGL2RenderingContext | null = null
  private progs: Prog[] = []
  private pics = new Map<string, { tex: WebGLTexture; w: number; h: number }>()
  private a?: Side
  private b?: Side
  private m = 1
  private seed = 1
  /** Slow machines get fewer pixels, not fewer pictures. */
  private sharp = 1
  private slow = 0
  private size = [0, 0]
  private async?: { COMPLETION_STATUS_KHR: number } | null
  readonly canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      this.dead = true
      this.onDeath(true)
    })
    canvas.addEventListener('webglcontextrestored', () => {
      this.pics.clear()
      this.a = this.b = undefined
      this.wake()
      this.onDeath(this.dead)
    })
    new ResizeObserver(([e]) => (this.size = [e.contentRect.width, e.contentRect.height])).observe(canvas)
    this.wake()
  }
  private wake() {
    const gl = (this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }))
    this.dead = !gl
    if (!gl) return
    this.async = gl.getExtension('KHR_parallel_shader_compile')
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    this.progs = looks.map((_, i) => {
      const p = gl.createProgram()!
      for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, main(i)]] as const) {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        gl.attachShader(p, s)
      }
      gl.bindAttribLocation(p, 0, 'q')
      gl.linkProgram(p)
      return { p, at: {}, ready: false }
    })
  }
  /** Compiling happens in the background where the browser can do that. */
  ready(i: number) {
    const gl = this.gl
    const g = this.progs[i]
    if (!gl || !g || this.dead) return false
    if (g.ready) return true
    if (this.async && !gl.getProgramParameter(g.p, this.async.COMPLETION_STATUS_KHR)) return false
    if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return false
      if (import.meta.env.DEV) console.error('look', i, gl.getAttachedShaders(g.p)!.map((s) => gl.getShaderInfoLog(s)).join('\n'))
      this.dead = true
      this.onDeath(true)
      return false
    }
    for (const n of names) g.at[n] = gl.getUniformLocation(g.p, n)
    return (g.ready = true)
  }
  private texture(img: HTMLImageElement) {
    const gl = this.gl!
    let x = this.pics.get(img.src)
    if (!x) {
      const tex = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      x = { tex, w: img.naturalWidth, h: img.naturalHeight }
      this.pics.set(img.src, x)
      // A handful is enough: the one on screen, the one before, a few more.
      if (this.pics.size > 6) {
        const [k, old] = [...this.pics].find(([, v]) => v.tex !== this.a?.tex && v.tex !== this.b?.tex && v !== x)!
        gl.deleteTexture(old.tex)
        this.pics.delete(k)
      }
    }
    return x.tex
  }
  /** Runs into the next film. `img` has to be decoded. */
  show(img: HTMLImageElement, crop: Crop, act: number, look: number, seed: number, at = 0) {
    if (this.dead || !this.gl) return
    this.a = this.b
    this.b = { tex: this.texture(img), crop, act }
    this.a ??= this.b
    this.m = at
    this.look = look
    this.seed = seed
    this.t = seed % 7
  }
  /** Changes the crop of the running film, for example because the lower third is gone. */
  frame(crop: Crop) {
    if (this.b) this.b.crop = crop
  }
  draw(dt: number) {
    const gl = this.gl
    const { a, b } = this
    if (!gl || this.dead || !a || !b || !this.ready(this.look)) return false
    this.t += dt
    this.m = Math.min(1, this.m + dt / 0.85)
    if (dt > 0.024 * Math.max(1, speed)) this.slow++
    else this.slow = Math.max(0, this.slow - 0.25)
    if (this.slow > 40 && this.sharp > 0.7) [this.sharp, this.slow] = [this.sharp - 0.15, 0]
    const c = this.canvas
    const k = Math.min(1.5, devicePixelRatio) * this.sharp
    const w = Math.round(this.size[0] * k)
    const h = Math.round(this.size[1] * k)
    if (!w || !h) return false
    if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h]
    this.paint(w, h)
    return true
  }
  private paint(w: number, h: number) {
    const gl = this.gl!
    const { p, at } = this.progs[this.look]
    const a = this.a!
    const b = this.b!
    gl.viewport(0, 0, w, h)
    gl.useProgram(p)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, a.tex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1i(at.A, 0)
    gl.uniform1i(at.B, 1)
    gl.uniform4fv(at.ca, a.crop)
    gl.uniform4fv(at.cb, b.crop)
    gl.uniform2f(at.res, w, h)
    gl.uniform1i(at.ma, a.act)
    gl.uniform1i(at.mb, b.act)
    for (const k of ['t', 'm', 'seed', 'melt', 'zoom', 'hit', 'split', 'still'] as const) gl.uniform1f(at[k], this[k])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  /** A small still of one look, for the reels and the album. Undefined while the look is not compiled yet. */
  stamp(img: HTMLImageElement, crop: Crop, act: number, look: number, w: number, h: number) {
    if (!this.gl || !this.ready(look)) return
    const c = this.canvas
    const keep = { a: this.a, b: this.b, m: this.m, t: this.t, look: this.look, seed: this.seed, split: this.split, still: this.still, w: c.width, h: c.height }
    const tex = this.texture(img)
    Object.assign(this, { a: { tex, crop, act }, b: { tex, crop, act }, m: 1, t: 3.3, look, seed: 2, split: 0, still: 0 })
    // The looks count in pixels, so the small one is drawn large.
    ;[c.width, c.height] = [w * 2, h * 2]
    this.paint(w * 2, h * 2)
    const out = document.createElement('canvas')
    ;[out.width, out.height] = [w, h]
    out.getContext('2d')!.drawImage(c, 0, 0, w, h)
    ;[c.width, c.height] = [keep.w, keep.h]
    Object.assign(this, keep)
    if (this.a && this.b && keep.w) this.paint(keep.w, keep.h)
    return out
  }
  /** What is on screen right now, for sharing. */
  still2d() {
    if (this.dead || !this.a) return
    const c = this.canvas
    this.paint(c.width, c.height)
    const out = document.createElement('canvas')
    ;[out.width, out.height] = [c.width, c.height]
    out.getContext('2d')!.drawImage(c, 0, 0)
    return out
  }
}
