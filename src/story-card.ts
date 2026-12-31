type Message = { face: number; author: string; text: string }

// The shared image is a local snapshot of a fictional post, never of the browser UI.
export async function storyCard(lang: 'de' | 'en', photo: string, messages: Message[]) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')!
  const de = lang === 'de'
  const images = await Promise.all(
    [photo, ...messages.map((m) => '/faces/' + m.face + '.webp')].map(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      return img
    }),
  )
  await document.fonts.ready
  function block(x: number, y: number, w: number, h: number, r: number, color: string) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function line(
    text: string,
    x: number,
    y: number,
    w: number,
    font: number,
    bold = false,
    color = '#222634',
  ) {
    ctx.fillStyle = color
    ctx.font = (bold ? '750 ' : '470 ') + font + 'px DM, sans-serif'
    ctx.fillText(text, x, y, w)
  }
  function bubble(m: Message, i: number, y: number) {
    const img = images[i + 1]
    ctx.save()
    ctx.beginPath()
    ctx.arc(120, y + 47, 47, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(img, 73, y, 94, 94)
    ctx.restore()
    const size = i ? 38 : 44
    const lines: string[] = []
    let current = ''
    ctx.font = '470 ' + size + 'px DM, sans-serif'
    for (const word of m.text.split(' ')) {
      if (current && ctx.measureText(current + ' ' + word).width > 762) {
        lines.push(current)
        current = ''
      }
      current += (current ? ' ' : '') + word
    }
    lines.push(current)
    const h = 87 + lines.length * (size + 9)
    if (i) block(187, y - 8, 827, h, 36, '#eff2f8')
    line(m.author, 215, y + 39, 766, 40, true)
    lines.forEach((s, j) => line(s, 215, y + 95 + j * (size + 9), 766, size))
    return y + h + 24
  }
  ctx.fillStyle = '#e6edff'
  ctx.fillRect(0, 0, 1080, 1920)
  block(32, 90, 1016, 1656, 48, 'white')
  line(de ? 'Gesichtsbuch' : 'BlessBook', 75, 199, 900, 72, true, '#2456cc')
  let y = bubble(messages[0], 0, 245)
  const img = images[0]
  const height = Math.min(670, 1650 - y - 450)
  const width = Math.min(940, (height * img.width) / img.height)
  ctx.drawImage(img, (1080 - width) / 2, y, width, (width * img.height) / img.width)
  y += (width * img.height) / img.width + 52
  for (let i = 1; i < messages.length && y < 1500; i++) y = bubble(messages[i], i, y)
  ctx.textAlign = 'center'
  line('onemoreslop.com', 540, 1840, 920, 60, true, '#2c2142')
  line(
    de ? 'Ein Beitrag aus dem Spiel One More Slop' : 'A post from the game One More Slop',
    540,
    1893,
    950,
    34,
  )
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(new File([blob], 'onemoreslop-story.png', { type: 'image/png' })) : reject()),
      'image/png',
    ),
  )
}
