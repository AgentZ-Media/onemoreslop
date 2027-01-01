// Small copies of pictures, unpacked beside the page instead of in the middle of it. A large one takes about 10 ms, and a
// round has up to 12 of them: long enough to make every press of a button wait.
const SIDE = 256
/** More than can lie on the table. The ones used last are kept. */
const MOST = 320
const copies = new Map<string, { pic?: ImageBitmap; done: Promise<void> }>()
/** The small copy, if it is already there. Otherwise it is on its way. */
export function small(src: string): ImageBitmap | undefined {
  const c = copies.get(src)
  if (!c) return void fetched(src)
  copies.delete(src)
  copies.set(src, c)
  return c.pic
}
/** Resolves when the copy is there, or when there will never be one. */
export function fetched(src: string): Promise<void> {
  const old = copies.get(src)
  if (old) return old.done
  const c: { pic?: ImageBitmap; done: Promise<void> } = { done: Promise.resolve() }
  copies.set(src, c)
  // Drawings live inside the page and are read from there.
  if (!src.startsWith(location.origin + '/')) return c.done
  c.done = (async () => {
    try {
      const r = await fetch(src, { cache: 'force-cache' })
      if (r.ok) c.pic = await createImageBitmap(await r.blob(), { resizeWidth: SIDE, resizeQuality: 'medium' })
    } catch {
      // The large one does it, too.
    }
  })()
  if (copies.size > MOST) copies.delete(copies.keys().next().value!)
  return c.done
}
