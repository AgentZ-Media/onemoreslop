export async function card(headline: string, subtitle: string, stats: string[][]) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')!
  const background = ctx.createLinearGradient(0, 0, 1080, 1350)
  background.addColorStop(0, '#91dcff')
  background.addColorStop(0.55, '#cdc7ff')
  background.addColorStop(1, '#ffbfa2')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, 1080, 1350)
  const logo = new Image()
  logo.src = '/logo.png'
  await Promise.all([logo.decode(), document.fonts.ready])
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(logo, 244, 64, 592, 324)
  ctx.fillStyle = '#231d38'
  ctx.textAlign = 'center'
  ctx.font = 'bold 62px DM, sans-serif'
  ctx.fillText(headline, 540, 500, 980)
  ctx.font = '42px DM, sans-serif'
  ctx.fillText(subtitle, 540, 565)
  ctx.fillRect(70, 640, 940, 510)
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(80, 650, 920, 480)
  ctx.fillStyle = '#231d38'
  stats.forEach(([label, value], i) => {
    ctx.textAlign = 'left'
    ctx.font = '38px DM, sans-serif'
    ctx.fillText(label, 122, 740 + 85 * i, 550)
    ctx.textAlign = 'right'
    ctx.font = 'bold 38px DM, sans-serif'
    ctx.fillText(value, 950, 740 + 85 * i, 264)
  })
  ctx.textAlign = 'center'
  ctx.font = 'bold 48px DM, sans-serif'
  ctx.fillText('onemoreslop.com', 540, 1260)
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob((blob) =>
      blob ? resolve(new File([blob], 'onemoreslop.png', { type: 'image/png' })) : reject(),
    ),
  )
}

export function download(file: File) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

export async function share(file: File, lang: string) {
  const data = { title: 'One More Slop', text: 'onemoreslop.com/' + lang + '/', files: [file] }
  try {
    if (navigator.canShare?.(data)) return await navigator.share(data)
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return
  }
  download(file)
}
