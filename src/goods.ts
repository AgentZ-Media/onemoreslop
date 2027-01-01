// Everything that can be bought once, in every area. The jokes stand here, the shows stand in shows.ts and in the areas.
import type { Area } from './eco.ts'
import type { Effect } from './skills.ts'
import { ups } from './data.ts'

/** `opens` unlocks an area, `year` moves the clock, `big` gets the whole poster and its people; the rest gets a short stamp. */
export type Offer = { id: string; area: Area; cost: number; name: string; gain: string; joke: string; ground: string; title: string[]; fx?: Effect; opens?: Area; needs?: string; year?: number; big?: boolean; fixed?: boolean; img?: string }
import { more } from './goods-more.ts'
export const offers: Offer[] = [...ups, ...more]
export const offer = (id: string) => offers.find((o) => o.id === id)!
