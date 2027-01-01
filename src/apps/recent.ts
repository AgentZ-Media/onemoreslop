// The last pictures the machine has made. The apps offer them for stories, posts and messages.
import { eras, type Pic } from '../data'
import { game } from '../kit'

const list: { src: string; wish: string }[] = []
export function remember(shots: { src: string; wish: string }[]) {
  for (const s of shots) {
    const i = list.findIndex((x) => x.src === s.src)
    if (i >= 0) list.splice(i, 1)
    list.unshift({ src: s.src, wish: s.wish })
  }
  list.length = Math.min(list.length, 12)
}
/** After a reload nothing has been made yet, but there are the old ones. */
export const recent = (): Pick<Pic, 'src' | 'wish'>[] => (list.length ? list : game.made ? eras.augen.slice(0, 6) : [])
