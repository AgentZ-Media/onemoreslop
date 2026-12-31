import sharp from 'sharp'

// Pixel grid, drawn at native resolution. No runtime graphics library.
const ink = '#231d38'
let w, h, data
function canvas(width, height) {
  w = width
  h = height
  data = Buffer.alloc(w * h * 4)
}
function pixel(x, y, c) {
  x = Math.floor(x)
  y = Math.floor(y)
  if (x >= 0 && y >= 0 && x < w && y < h) data.writeUInt32BE(parseInt(c.slice(1) + 'ff', 16), (x + y * w) * 4)
}
function color(x, y) {
  return data.readUInt32BE((x + y * w) * 4)
}
function box(x, y, a, b, c) {
  for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) pixel(x + i, y + j, c)
}
function oval(x, y, a, b, c) {
  for (let j = -b; j <= b; j++) {
    const d = Math.round(a * Math.sqrt(1 - (j / b) ** 2))
    box(x - d, y + j, 2 * d + 1, 1, c)
  }
}
function file() {
  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
}
function outline(radius, c, depth = 0) {
  const before = Buffer.from(data)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!before[(x + y * w) * 4 + 3]) continue
      for (let i = -radius; i <= radius; i++)
        for (let j = -radius; j <= radius + depth; j++) {
          if (Math.abs(i) + Math.max(-j, j - depth) > radius * 1.6) continue
          if (!before[(x + i + (y + j) * w) * 4 + 3]) pixel(x + i, y + j, c)
        }
    }
}
const glyphs = {
  O: ['0111110', '1111111', '1100011', '1100011', '1100011', '1100011', '1100011', '1111111', '0111110'],
  N: ['1100011', '1110011', '1110011', '1111011', '1111111', '1101111', '1100111', '1100111', '1100011'],
  E: ['111111', '111111', '110000', '111110', '111110', '110000', '110000', '111111', '111111'],
  M: [
    '110000011',
    '111000111',
    '111101111',
    '111111111',
    '110111011',
    '110010011',
    '110000011',
    '110000011',
    '110000011',
  ],
  R: ['1111110', '1111111', '1100011', '1100011', '1111110', '1111100', '1101110', '1100111', '1100011'],
  S: [
    '01111111',
    '11111111',
    '11100000',
    '11111110',
    '01111111',
    '00000111',
    '00000111',
    '11111111',
    '11111110',
  ],
  L: ['111000', '111000', '111000', '111000', '111000', '111000', '111000', '111111', '111111'],
  P: [
    '11111110',
    '11111111',
    '11100111',
    '11100111',
    '11111111',
    '11111110',
    '11100000',
    '11100000',
    '11100000',
  ],
}
function write(word, x, y, size, colors) {
  for (const letter of word) {
    if (letter === ' ') {
      x += 4 * size
      continue
    }
    const rows = glyphs[letter]
    rows.forEach((row, j) =>
      [...row].forEach((value, i) => {
        if (+value) box(x + i * size, y + j * size, size, size, colors[j])
      }),
    )
    x += (rows[0].length + 1) * size
  }
}
function face(x, y) {
  for (const i of [0, 14]) {
    box(x + i, y, 4, 8, ink)
    box(x + i + 1, y - 1, 2, 10, ink)
    box(x + i + 1, y, 2, 2, '#ffffff')
  }
  box(x - 3, y + 8, 5, 2, '#ff879e')
  box(x + 16, y + 8, 5, 2, '#ff879e')
  box(x + 5, y + 7, 2, 3, ink)
  box(x + 11, y + 7, 2, 3, ink)
  box(x + 6, y + 9, 6, 2, ink)
}
canvas(148, 81)
const cream = [
  '#fffef3',
  '#fffef3',
  '#fffef3',
  '#fffef3',
  '#fffef3',
  '#fffef3',
  '#fffef3',
  '#f3e7ed',
  '#dbc9e7',
]
const slime = [
  '#eaff95',
  '#cdff72',
  '#b6fa61',
  '#b6fa61',
  '#a4f458',
  '#a4f458',
  '#95ed52',
  '#81df51',
  '#60ce59',
]
write('ONE MORE', 16, 5, 2, cream)
write('SL', 8, 30, 4, slime)
write('P', 108, 30, 4, slime)
for (let i = 0; i < 36; i++) {
  const d = i < 2 || i >= 34 ? 7 : i < 4 || i >= 32 ? 4 : i < 7 || i >= 29 ? 2 : 0
  box(72 + d, 30 + i, 32 - d * 2, 1, slime[Math.floor(i / 4)])
}
for (const [x, y, a, b] of [
  [13, 65, 5, 8],
  [21, 65, 3, 4],
  [50, 65, 4, 6],
  [91, 64, 5, 5],
  [109, 65, 6, 9],
  [116, 65, 3, 4],
  [130, 53, 4, 6],
]) {
  box(x, y, a, b, '#60ce59')
  box(x + 1, y + b, a - 2, 1, '#60ce59')
  box(x, y, a, 2, '#81df51')
}
const spectrum = [
  '#80edff',
  '#78d2ff',
  '#84b8ff',
  '#989eff',
  '#ab91ff',
  '#c48aff',
  '#da8bf7',
  '#f289df',
  '#ff8ac2',
  '#ff96ac',
  '#ffab91',
  '#ffbd81',
]
function tint(x, y, a, b) {
  for (let i = x; i < x + a; i++)
    for (let j = y; j < y + b; j++) {
      if (!color(i, j)) continue
      const index = Math.min(11, Math.floor((((i - x) / a) * 0.73 + ((j - y) / b) * 0.27) * 12))
      const highlight = !color(i, j - 2) ? 57 : !color(i, j - 4) ? 22 : !color(i, j + 3) ? -35 : 0
      pixel(
        i,
        j,
        '#' +
          spectrum[index]
            .slice(1)
            .match(/../g)
            .map((pair) =>
              Math.min(255, parseInt(pair, 16) + highlight)
                .toString(16)
                .padStart(2, '0'),
            )
            .join(''),
      )
    }
}
tint(8, 30, 132, 46)
face(79, 43)
for (const [x, y] of [
  [13, 32],
  [46, 32],
  [78, 33],
  [111, 32],
  [11, 59],
  [35, 47],
  [114, 66],
]) {
  box(x, y, 4, 2, '#fff8ff')
  box(x - 1, y + 2, 2, 2, '#fff8ff')
}
outline(3, ink, 3)
function star(x, y, r) {
  for (let j = -r; j <= r; j++) {
    const a = Math.round((1 - Math.abs(j / r)) ** 3 * r)
    box(x - a - 1, y + j, 2 * a + 3, 1, ink)
  }
  box(x, y - r - 1, 1, r * 2 + 3, ink)
  for (let j = -r + 2; j <= r - 2; j++) {
    const a = Math.round((1 - Math.abs(j / (r - 1))) ** 3 * (r - 2))
    box(x - a, y + j, 2 * a + 1, 1, '#ffdf53')
  }
  box(x, y - 1, 1, 2, '#fffbd9')
}
star(7, 18, 6)
star(139, 10, 6)
star(145, 21, 2)
star(3, 7, 2)
await file().png({ palette: true }).toFile('public/logo.png')
canvas(40, 40)
oval(19, 20, 16, 15, '#5bcd68')
oval(19, 18, 16, 14, '#b5fa59')
tint(2, 3, 36, 33)
box(10, 8, 5, 2, '#f8ffdb')
box(9, 10, 2, 2, '#f8ffdb')
face(11, 15)
outline(2, ink, 2)
await file().resize(180, 180, { kernel: 'nearest' }).png().toFile('public/apple.png')
let svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" shape-rendering="crispEdges">'
const paths = {}
for (let y = 0; y < h; y++)
  for (let x = 0; x < w;) {
    const col = color(x, y)
    let n = 1
    while (x + n < w && color(x + n, y) === col) n++
    if (col) paths[col] = (paths[col] || '') + 'M' + x + ' ' + y + 'h' + n + 'v1h-' + n + 'z'
    x += n
  }
for (const [k, d] of Object.entries(paths))
  svg += '<path fill="#' + (+k).toString(16).padStart(8, '0').slice(0, 6) + '" d="' + d + '"/>'
const fs = await import('node:fs/promises')
await fs.writeFile('public/favicon.svg', svg + '</svg>')

// A layered meadow and mountain panorama
let seed = 480
function random(n) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
canvas(540, 115)
const ridge = (x, offset) =>
  Math.round(
    40 +
      offset -
      28 * Math.abs(Math.cos((x - 8) / 87)) +
      6 * Math.sin(x / 17) +
      4 * Math.cos(x / 9) +
      2 * Math.cos(x / 4),
  )
for (let x = 0; x < w; x++) {
  const y = ridge(x, 0) + random(2)
  box(x, y, 1, h, '#acb8f3')
  for (let j = 0; j < 20; j++) {
    if (ridge(x - j * 0.65, 0) + j * 1.2 < y + j) pixel(x, y + j, '#c7cafa')
  }
  box(x, ridge(x + 39, 19), 1, h, '#96acec')
  box(x, Math.round(61 + 10 * Math.sin(x / 34) + 6 * Math.sin(x / 16)), 1, h, '#87cfcc')
}
function shrub(x, y, r, palette) {
  const [a, b, c] = palette
  oval(x, y, r, r, a)
  oval(x - 1, y - 2, r - 1, r - 2, b)
  for (let i = 0; i < r * 3; i++) {
    const dx = random(r * 2) - r
    const dy = Math.floor(Math.sqrt(r * r - dx * dx))
    box(x + dx, y - dy + random(4), random(3) + 1, 2, c)
  }
}
for (let x = 0; x < w; x += 5) {
  const y = 68 + Math.round(7 * Math.sin(x / 19))
  box(x - 5, y, 11, h, '#52bfa7')
  shrub(x, y, random(7) + 5, ['#52bfa7', '#69d2ac', '#90e0aa'])
}
function field(x) {
  return Math.floor(72 + 11 * Math.sin(x / 68 - 2.5) + 3 * Math.cos(x / 29))
}
for (let x = 0; x < w; x++) {
  const y = field(x)
  box(x, y, 1, h, '#a4e980')
  box(x, y, 1, 3, '#d7f694')
  if (random(3) === 0) box(x, y + random(16), random(6) + 1, 1, '#c3ef88')
}
for (let x = 0; x < w; x += 5) {
  const y = 100 + Math.floor(6 * Math.cos(x / 45 + 1)) - Math.floor(26 * Math.abs((x - 270) / 270) ** 3)
  box(x - 5, y, 11, h, '#54bd86')
  shrub(x, y, 6 + random(10), ['#54bd86', '#79d973', '#a5eb75'])
}
for (let x = 0; x < w; x++) {
  const y = 100 + Math.floor(3 * Math.sin(x / 23))
  box(x, y, 1, h, '#89de64')
  box(x, y, 1, 2, '#bef673')
  if (random(2)) box(x, y - random(4), 1, 4, '#9ceb5b')
}
for (let i = 0; i < 400; i++) {
  const x = random(w),
    y = 104 + random(11)
  box(x, y, 1, 2, '#55bc68')
  box(x + 1, y + 1, 2, 1, '#55bc68')
}
for (let i = 0; i < 52; i++) {
  const x = random(w),
    y = 89 + random(23)
  if (Math.abs(x - 270) < 103) continue
  const c = ['#fffaf2', '#ff8eb2', '#ffe779'][random(3)]
  box(x, y, 1, 6, '#44976a')
  box(x - 2, y + 2, 2, 1, '#44976a')
  box(x - 2, y - 1, 5, 3, c)
  box(x - 1, y - 2, 3, 5, c)
  box(x, y, 1, 1, '#e48b48')
}
await file().png({ palette: true }).toFile('public/hills.png')

for (let i = 0; i < 3; i++) {
  canvas(86, 28)
  const puffs = [
    [13, 19, 9],
    [25, 16, 12],
    [39, 13, 13],
    [50, 17, 10],
    [61, 18, 7],
    [70, 20, 5],
  ]
  for (const [x, y, r] of puffs) {
    const dx = x + random(5),
      dy = y + random(4)
    oval(dx, dy, r + 3, r, '#eff5ff')
    oval(dx, dy - 1, r + 1, r - 1, '#fffdf9')
  }
  for (let y = 19; y < 28; y++) {
    const d = [8, 4, 3, 0, 9, 16, 23, 30, 34][y - 19]
    data.fill(0, y * w * 4, (y + 1) * w * 4)
    box(2 + d, y, 82 - 2 * d, 1, y < 22 ? '#fffdf9' : '#eff5ff')
  }
  await file()
    .png({ palette: true })
    .toFile('public/cloud' + i + '.png')
}

const sprite = async (name, width) =>
  fileFrom(name).resize(width, null, { kernel: 'nearest' }).png().toBuffer()
function fileFrom(name) {
  return sharp('public/' + name + '.png')
}
const sky = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8ed6ff"/><stop offset="1" stop-color="#f8eaff"/></linearGradient><rect width="100%" height="100%" fill="url(#sky)"/></svg>',
)
await sharp(sky)
  .composite([
    { input: await sprite('cloud2', 294), left: -23, top: 122 },
    { input: await sprite('cloud0', 224), left: 910, top: 56 },
    { input: await sprite('cloud1', 198), left: 90, top: 314 },
    { input: await sprite('cloud2', 308), left: 965, top: 249 },
    { input: await sprite('hills', 1200), gravity: 'south' },
    { input: await sprite('logo', 666), left: 267, top: 74 },
  ])
  .png({ palette: true })
  .toFile('public/share.png')
