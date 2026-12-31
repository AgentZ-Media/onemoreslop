// The site is made of static files. This only does the two things they cannot do themselves:
// one address for everybody, and videos in pieces, because Safari refuses to play them otherwise.
const home = 'onemoreslop.com'

export default {
  /** @param {Request} request @param {{ ASSETS: { fetch: typeof fetch } }} env */
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === 'www.' + home || (url.hostname === home && url.protocol === 'http:')) {
      url.hostname = home
      url.protocol = 'https:'
      return Response.redirect(url.href, 301)
    }
    const range = url.pathname.startsWith('/video/') && request.method === 'GET' && request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/)
    if (!range || (!range[1] && !range[2])) return env.ASSETS.fetch(request)
    const full = await env.ASSETS.fetch(new Request(url, { headers: { Accept: '*/*' } }))
    if (full.status !== 200) return full
    const body = await full.arrayBuffer()
    const size = body.byteLength
    // "-500" asks for the last 500 bytes.
    const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
    const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
    const headers = new Headers(full.headers)
    headers.delete('Content-Length')
    if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    headers.set('Accept-Ranges', 'bytes')
    headers.set('Content-Range', `bytes ${from}-${to}/${size}`)
    return new Response(body.slice(from, to + 1), { status: 206, headers })
  },
}
