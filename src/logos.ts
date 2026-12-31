// Three logos one knows at once and has never seen before: the colours of the real ones, but a nose, a mouth and an eye.
let n = 0
const svg = (inner: string) => `<svg class="logo" viewBox="0 0 52 52" aria-hidden="true">${inner}</svg>`
export const logos = {
  buch: () =>
    svg(`<path fill="#1877f2" d="M0 0h52v52H0z"/><path fill="#fff" d="M21.500 9c0-2.500 1.500-4 4.500-4s4.500 1.500 4.500 4c0 9.500 2 14 7 18.500 7 6.500 5.500 17-3 17-3.500 0-4.500 3-8.500 3s-5-3-8.500-3c-8.500 0-10-10.500-3-17 5-4.500 7-9 7-18.500z"/><path fill="#1877f2" d="M15 38.500c1-4 7.500-4.500 8.500-.5-1.500 3-7 3.500-8.500.5zM37 38.500c-1-4-7.500-4.500-8.500-.5 1.500 3 7 3.500 8.500.5z"/>`),
  kram: () => {
    const id = `lg${n++}`
    return svg(`<defs><radialGradient id="${id}" cx=".28" cy="1.05" r="1.25"><stop stop-color="#fed576"/><stop offset=".26" stop-color="#f98b3b"/><stop offset=".5" stop-color="#e8336b"/><stop offset=".74" stop-color="#b432a5"/><stop offset="1" stop-color="#5a4fd6"/></radialGradient></defs><path fill="url(#${id})" d="M0 0h52v52H0z"/><g fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M8.500 28c4-6 9-11.500 13-11.500 2 0 3 1.500 4.500 1.500s2.500-1.500 4.500-1.500c4 0 9 5.500 13 11.500-4.500 7-10.500 11.500-17.500 11.500S13 35 8.500 28z"/><path d="M9 28c6-1.500 10-2.500 17-1 7-1.500 11-.5 17 1"/></g><circle cx="41.500" cy="12" r="2.700" fill="#fff"/>`)
  },
  tick: () => {
    const eye = (c: string, x: number, y: number) => `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"><path d="M8 28c5-7.500 11-11 18-11s13 3.500 18 11c-5 6.500-11 10-18 10S13 34.500 8 28z"/><circle cx="26" cy="27.500" r="4.400" fill="${c}"/><path d="M13.500 16.500l-3-4M26 12.500V8M38.500 16.500l3-4"/></g>`
    return svg(`<path fill="#000" d="M0 0h52v52H0z"/>${eye('#25f4ee', -1.7, -1.3)}${eye('#fe2c55', 1.7, 1.3)}${eye('#fff', 0, 0)}`)
  },
}
