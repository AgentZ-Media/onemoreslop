export const PHASES = ['Hundeaugen', 'Matsch', 'Spaghetti', 'Shrimp', 'Hochglanz'] as const
export const PHASES_EN = ['Puppy Eyes', 'Mush', 'Spaghetti', 'Shrimp', 'High Gloss'] as const
const targets = [2_200, 85_000, 11_000_000, 5_000_000_000, 400_000_000_000] as const
export const GOAL = targets[4]

export type Game = {
  round: number
  seconds: number
  likes: number
  total: number
  clicks: number
  posts: number
  fingers: number
  shrimp: number
  dismissed: number
  levels: Record<string, number>
  finalClick: boolean
  // Fractional automated likes and whole likes towards the next automatic post.
  fraction: number
  carry: number
}

export type Upgrade = {
  id: string
  name: string
  description: string
  effect: string
  auto: boolean
  delta: number
  level: number
  max: number
  cost: number
  affordable: boolean
}

// The order is also the shop order. New items go *below* existing purchases.
const definitions = [
  { id: 'fingers', unlock: 3, auto: false },
  { id: 'bots', unlock: 9, auto: true },
  { id: 'eyes', unlock: 130, auto: true },
  { id: 'story', unlock: targets[0], auto: false },
  { id: 'dive', unlock: 7_000, auto: true },
  { id: 'alphabet', unlock: 23_000, auto: true },
  { id: 'pasta', unlock: targets[1], auto: false },
  { id: 'loop', unlock: 400_000, auto: true },
  { id: 'captions', unlock: 2_000_000, auto: true },
  { id: 'shrimp', unlock: targets[2], auto: false },
  { id: 'network', unlock: 85_000_000, auto: true },
  { id: 'amen', unlock: 710_000_000, auto: true },
  { id: 'gloss', unlock: targets[3], auto: false },
  { id: 'clone', unlock: 22_000_000_000, auto: true },
  { id: 'audience', unlock: 90_000_000_000, auto: true },
] as const

type Id = (typeof definitions)[number]['id']
type Copy = {
  click: string
  single: string
  auto: string
  singleAuto: string
  items: Record<Id, [string, string]>
}

const copy = {
  de: {
    click: 'Likes/Klick',
    single: 'Like/Klick',
    auto: 'Likes/s',
    singleAuto: 'Like/s',
    items: {
      fingers: ['Mehr Finger', 'Zehn waren nur ein Vorschlag.'],
      bots: ['Kommentar-Bots', 'Loben jeden Beitrag. Auch die eigenen.'],
      eyes: ['Mehr Augen', 'Jedes Augenpaar zählt als Zuschauer.'],
      story: ['Tränendrüse', 'Jeder Beitrag beginnt mit „Ich habe geweint.“'],
      dive: ['Tief eintauchen', 'Macht aus einem Satz drei Absätze.'],
      alphabet: ['Buchstabensuppe', 'Garnatiert fehlerfrie Beschriftungen.'],
      pasta: ['Pastafilter', 'Verschmilzt Hand, Gabel und Nudel.'],
      loop: ['Endlosschleife', 'Jede Wiederholung zählt als neuer Fan.'],
      captions: ['XXL-Untertitel', 'Damit man das Video auch ohne Bild sieht.'],
      shrimp: ['Shrimp-Zusatz', 'Eine weitere Garnele pro Beitrag.'],
      network: ['Business-Netzwerk', 'Was mich eine Garnele über Führung lehrte.'],
      amen: ['Amen-Automat', 'Beantwortet jedes „Amen“ mit „Amen“.'],
      gloss: ['Noch glänzender', 'Entfernt die letzte sichtbare Hautpore.'],
      clone: ['Klonfabrik', 'Liefert Unikate in Großpackungen.'],
      audience: ['Synthetisches Publikum', 'Ersetzt jeden, der gehen musste.'],
    },
  },
  en: {
    click: 'likes/click',
    single: 'like/click',
    auto: 'likes/s',
    singleAuto: 'like/s',
    items: {
      fingers: ['More fingers', 'Ten was just a suggestion.'],
      bots: ['Comment bots', 'They praise every post. Even their own.'],
      eyes: ['More eyes', 'Every pair of eyes counts as a viewer.'],
      story: ['Tear ducts', 'Every post starts with “I cried.”'],
      dive: ['Deep dive', 'Turns one sentence into three paragraphs.'],
      alphabet: ['Alphabet soup', 'Gauranteed erorr-free lettering.'],
      pasta: ['Pasta filter', 'Fuses hand, fork and noodle.'],
      loop: ['Infinite loop', 'Every replay counts as a new fan.'],
      captions: ['XL captions', 'Watch videos even when the picture is off.'],
      shrimp: ['Extra shrimp', 'One more shrimp in every post.'],
      network: ['Business network', 'What a shrimp taught me about leadership.'],
      amen: ['Amen dispenser', 'Replies to every “Amen” with “Amen.”'],
      gloss: ['Even glossier', 'Removes the last visible pore.'],
      clone: ['Clone factory', 'Ships one-of-a-kind creations in bulk.'],
      audience: ['Synthetic audience', 'Replaces everyone who had to leave.'],
    },
  },
} satisfies Record<string, Copy>
type Language = keyof typeof copy

// Low starting prices let the first few clicks buy real effects. After that,
// each purchase scales its yield with its price, so first-era items stay useful.
// Precompute only levels that can be reached within a run, plus the next price.
const introductory: Partial<Record<Id, number[]>> = {
  fingers: [3, 7, 13, 24, 45, 85, 152],
  bots: [4, 11, 21, 39, 72, 130, 235],
}
const growth = [1.65, 1.9, 2.2, 2.6, 3]
const catalog = definitions.map(({ id, unlock, auto }) => {
  const prices: number[] = []
  const powers = [0]
  const spent = [0]
  let price = Math.round(unlock * 0.115)
  for (let level = 0; spent[level]! <= GOAL; level++) {
    price = introductory[id]?.[level] ?? price
    const yieldIncrease = Math.max(1, Math.round(price / (auto ? 72 : 240)))
    prices.push(price)
    spent.push(spent[level]! + price)
    powers.push(powers[level]! + yieldIncrease)
    price = Math.round(price * (growth[level] ?? 3.5))
  }
  return { id, auto, unlock, prices, powers, spent }
})

export function createGame(): Game {
  return {
    round: 1,
    seconds: 0,
    likes: 0,
    total: 0,
    clicks: 0,
    posts: 0,
    fingers: 0,
    shrimp: 0,
    dismissed: 0,
    finalClick: false,
    fraction: 0,
    carry: 0,
    levels: Object.fromEntries(definitions.map(({ id }) => [id, 0])),
  }
}

export function restart(g: Game): Game {
  return { ...createGame(), round: g.round + Number(finished(g)) }
}

export function finished(g: Game): boolean {
  return g.finalClick
}

export function readyForFinal(g: Game): boolean {
  return g.total === GOAL && !finished(g)
}

export function phase(g: Game): number {
  const index = targets.findIndex((target) => g.total < target)
  return index < 0 ? targets.length : index + 1
}

export function phaseProgress(g: Game): number {
  const index = phase(g) - 1
  const start = index === 0 ? 0 : targets[index - 1]!
  return Math.log((25 + g.total) / (25 + start)) / Math.log((25 + targets[index]!) / (25 + start))
}

export function progress(g: Game): number {
  return (phase(g) - 1 + phaseProgress(g)) / targets.length
}

export function humans(g: Game): number {
  // The first handful of clicks quietly costs a few hundred viewers.
  // The exodus accelerates as automated conversations fill the feed.
  const remaining = Math.max(0, 1 - (progress(g) / 0.96) ** 3)
  return 1 + Math.ceil(8_143_276_394 * remaining ** 5)
}

function multiplier(g: Game): number {
  return 2 ** Math.min(g.round - 1, 3)
}

function production(g: Game, auto: boolean): number {
  let base = auto ? 0 : 1
  for (const item of catalog) {
    if (item.auto === auto) base += item.powers[g.levels[item.id]!]!
  }
  return base * multiplier(g)
}

export const perClick = (g: Game): number => production(g, false)
export const perSecond = (g: Game): number => production(g, true)

export function nextUnlock(g: Game, lang: Language = 'de'): { name: string; at: number } | null {
  const item = definitions.find(({ unlock }) => g.total < unlock)
  return item ? { name: copy[lang].items[item.id][0], at: item.unlock } : null
}

const formats = new Map<string, Intl.NumberFormat>()

export function upgrades(g: Game, lang: Language = 'de'): Upgrade[] {
  const t = copy[lang]
  if (!formats.has(lang))
    formats.set(lang, new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }))
  const fmt = formats.get(lang)!
  return catalog
    .filter((item) => g.total >= item.unlock)
    .map(({ id, auto, prices, powers }) => {
      const level = g.levels[id]!
      const [name, description] = t.items[id]
      const cost = prices[level]!
      const affordable = g.total < GOAL && g.likes >= cost
      const delta = (powers[level + 1]! - powers[level]!) * multiplier(g)
      const unit = auto ? (delta === 1 ? t.singleAuto : t.auto) : delta === 1 ? t.single : t.click
      const effect = `+${fmt.format(delta)} ${unit}`
      return { id, name, description, effect, delta, auto, level, max: Infinity, cost, affordable }
    })
}

export function buy(g: Game, id: string): boolean {
  const item = catalog.find((entry) => entry.id === id)
  if (!item || g.total === GOAL || g.total < item.unlock) return false
  const level = g.levels[id]!
  const price = item.prices[level]!
  if (g.likes < price) return false
  g.likes -= price
  g.levels[id] = level + 1
  return true
}

function produce(g: Game, gain: number, posts: number): number {
  g.total += gain
  g.likes += gain
  g.posts += posts
  g.fingers += posts * (10 + g.levels['fingers']!)
  g.shrimp += posts * g.levels['shrimp']!
  if (g.total === GOAL) g.fraction = 0
  return gain
}

// One batch is equivalent to count individual actions, including a partial
// last payout. A bonus can fill the meter but never perform the final click.
export function bonus(g: Game, count: number): number {
  if (!Number.isSafeInteger(count) || count <= 0 || g.total === GOAL) return 0
  const value = perClick(g)
  const left = GOAL - g.total
  const complete = Math.min(count, Math.floor(left / value))
  const rest = complete < count ? left % value : 0
  const posts = complete * Math.max(1, Math.floor(value / 3)) + (rest ? Math.max(1, Math.floor(rest / 3)) : 0)
  return produce(g, complete * value + rest, posts)
}

export function generate(g: Game): number {
  if (finished(g)) return 0
  g.clicks++
  if (readyForFinal(g)) {
    g.finalClick = true
    return 0
  }
  return bonus(g, 1)
}

export function tick(g: Game, seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0 || !g.total || finished(g)) return 0
  g.seconds += seconds
  if (readyForFinal(g)) return 0
  const earned = seconds * perSecond(g) + g.fraction
  const gain = Math.min(GOAL - g.total, Math.floor(earned + 1e-9))
  g.fraction = Math.max(0, earned - gain)
  const posts = Math.floor((g.carry + gain) / 10)
  g.carry = (g.carry + gain) % 10
  return produce(g, gain, posts)
}

export function dismiss(g: Game): void {
  if (!finished(g)) g.dismissed++
}

export function serialize(g: Game): string {
  return JSON.stringify({ version: 2, game: g })
}

// Keep each v1 purchase budget in its original category, refunding leftover
// likes. A higher new price cannot consume likes from another category.
function migrate(g: Game): Game {
  const fresh = createGame()
  let previousSpend = 0
  let newSpend = 0
  for (let era = 0; era < 5; era++) {
    for (let offset = 0; offset < 2; offset++) {
      const item = catalog[era * 3 + offset]!
      const level = g.levels[item.id]!
      if (!Number.isInteger(level) || level < 0 || level > 10) return fresh
      let budget = 0
      for (let i = 0; i < level; i++) {
        const price = era === 0 ? 3 + 1.5 * i ** 2 : [0, 175, 220, 245, 245][era]!
        budget += Math.round(price * 50 ** (era + i / 10) * (offset ? 1.4 : 1))
      }
      previousSpend += budget
      let next = 0
      if (g.total >= item.unlock) while (next < level && item.spent[next + 1]! <= budget) next++
      fresh.levels[item.id] = next
      newSpend += item.spent[next]!
    }
  }
  if (g.total - previousSpend !== g.likes) return createGame()
  return { ...g, levels: fresh.levels, likes: g.total - newSpend, finalClick: g.total === GOAL }
}

export function restore(raw: string | null): Game {
  const fresh = createGame()
  if (!raw) return fresh
  try {
    const { version, game } = JSON.parse(raw)
    if ((version !== 1 && version !== 2) || !game?.levels) return fresh
    const g: Game = version === 1 ? migrate(game) : game
    if (typeof g.finalClick !== 'boolean' || (g.finalClick && g.total !== GOAL)) return fresh
    for (const key of Object.keys(fresh) as (keyof Game)[]) {
      if (key === 'levels' || key === 'finalClick') continue
      const value = g[key]
      if (!Number.isFinite(value) || value < 0) return createGame()
      if (key !== 'seconds' && key !== 'fraction' && !Number.isSafeInteger(value)) return createGame()
      fresh[key] = value
    }
    if (
      g.round < 1 ||
      g.total > GOAL ||
      g.fraction >= 1 ||
      g.carry >= 10 ||
      g.clicks > g.posts + Number(g.finalClick) ||
      g.posts > g.total ||
      g.shrimp > catalog[9]!.prices.length * g.posts ||
      g.fingers < 10 * g.posts ||
      g.fingers > (10 + catalog[0]!.prices.length) * g.posts
    )
      return createGame()
    let spent = 0
    for (const item of catalog) {
      const level = g.levels[item.id]!
      if (
        !Number.isInteger(level) ||
        level < 0 ||
        level >= item.prices.length ||
        (level && g.total < item.unlock)
      )
        return createGame()
      spent += item.spent[level]!
      fresh.levels[item.id] = level
    }
    if (g.total - spent !== g.likes) return createGame()
    fresh.finalClick = g.finalClick
    return fresh
  } catch {
    return createGame()
  }
}
