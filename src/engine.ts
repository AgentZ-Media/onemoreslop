export const PHASES = ['Hundeaugen', 'Matsch', 'Spaghetti', 'Shrimp', 'Hochglanz'] as const
export const PHASES_EN = ['Puppy Eyes', 'Mush', 'Spaghetti', 'Shrimp', 'High Gloss'] as const
const targets = [20_000, 2_000_000, 135_000_000, 7_500_000_000, 400_000_000_000] as const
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
  // Fractional automated likes and whole likes towards the next automatic post.
  fraction: number
  carry: number
}

export type Upgrade = {
  id: string
  name: string
  description: string
  effect: string
  level: number
  max: number
  cost: number
  affordable: boolean
}

// Each era adds one manual and one automatic production line.
const ids = [
  'fingers',
  'bots',
  'story',
  'dive',
  'pasta',
  'loop',
  'shrimp',
  'network',
  'gloss',
  'clone',
] as const
type Copy = {
  click: string
  single: string
  auto: string
  max: string
  items: Record<(typeof ids)[number], [string, string]>
}

const copy = {
  de: {
    click: 'Likes/Klick',
    single: 'Like/Klick',
    auto: 'Likes/s',
    max: 'Maximalstufe',
    items: {
      fingers: ['Mehr Finger', 'Zehn waren nur ein Vorschlag.'],
      bots: ['Kommentar-Bots', 'Loben sich gegenseitig. Rund um die Uhr.'],
      story: ['Tränendrüse', 'Jeder Beitrag beginnt mit „Ich habe geweint.“'],
      dive: ['Tief eintauchen', 'Fasst jeden Satz in drei Absätzen zusammen.'],
      pasta: ['Pastafilter', 'Verschmilzt Hand, Gabel und Nudel.'],
      loop: ['Endlosschleife', 'Spielt die besten vier Sekunden für immer.'],
      shrimp: ['Shrimp-Zusatz', 'Jetzt mit einer Garnele mehr pro Bild.'],
      network: ['Business-Netzwerk', 'Was mich eine Garnele über Führung lehrte.'],
      gloss: ['Noch glänzender', 'Entfernt die letzte sichtbare Hautpore.'],
      clone: ['Klonfabrik', 'Liefert Unikate in Großpackungen.'],
    },
  },
  en: {
    click: 'likes/click',
    single: 'like/click',
    auto: 'likes/s',
    max: 'Max level',
    items: {
      fingers: ['More fingers', 'Ten was just a suggestion.'],
      bots: ['Comment bots', 'They praise each other around the clock.'],
      story: ['Tear ducts', 'Every post starts with “I cried.”'],
      dive: ['Deep dive', 'Summarizes each sentence in three paragraphs.'],
      pasta: ['Pasta filter', 'Fuses hand, fork and noodle.'],
      loop: ['Infinite loop', 'Replays the best four seconds forever.'],
      shrimp: ['Extra shrimp', 'One more shrimp in every image.'],
      network: ['Business network', 'What a shrimp taught me about leadership.'],
      gloss: ['Even glossier', 'Removes the last visible pore.'],
      clone: ['Clone factory', 'Ships one-of-a-kind creations in bulk.'],
    },
  },
} satisfies Record<string, Copy>

const max = 10
const catalog = ids
  .map((id, index) => {
    const era = Math.floor(index / 2)
    const auto = index % 2 === 1
    const unlock = era === 0 ? (auto ? 9 : 3) : targets[era - 1]!
    const prices: number[] = []
    const powers = [0]
    for (let level = 0; level < max; level++) {
      // Ten levels span a factor of 50. Price and yield grow together so
      // purchases stay within reach even as production reaches billions.
      const scale = 50 ** (era + level / max)
      const price = era === 0 ? 3 + 1.5 * level ** 2 : [0, 175, 220, 245, 245][era]!
      prices.push(Math.round(price * scale * (auto ? 1.4 : 1)))
      powers.push(powers[level]! + Math.round(scale * (auto ? 4 : 1)))
    }
    return { id, auto, unlock, prices, powers, era }
  })
  .sort((a, b) => b.era - a.era)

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
    fraction: 0,
    carry: 0,
    levels: Object.fromEntries(ids.map((id) => [id, 0])),
  }
}

export function restart(g: Game): Game {
  return { ...createGame(), round: g.round + Number(finished(g)) }
}

export function finished(g: Game): boolean {
  return g.total >= GOAL
}

export function phase(g: Game): number {
  const index = targets.findIndex((target) => g.total < target)
  return index < 0 ? targets.length : index + 1
}

// Logarithmic progress keeps the meter moving as rewards grow exponentially.
export function phaseProgress(g: Game): number {
  const index = phase(g) - 1
  const start = index === 0 ? 0 : targets[index - 1]!
  return Math.log((25 + g.total) / (25 + start)) / Math.log((25 + targets[index]!) / (25 + start))
}

export function progress(g: Game): number {
  return (phase(g) - 1 + phaseProgress(g)) / targets.length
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

const formats = new Map<string, Intl.NumberFormat>()

export function upgrades(g: Game, lang: keyof typeof copy = 'de'): Upgrade[] {
  const t = copy[lang]
  if (!formats.has(lang))
    formats.set(lang, new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }))
  const fmt = formats.get(lang)!
  return catalog
    .filter((item) => g.total >= item.unlock)
    .map(({ id, auto, prices, powers }) => {
      const level = g.levels[id]!
      const [name, description] = t.items[id]
      const cost = prices[level] ?? 0
      const affordable = level < max && !finished(g) && g.likes >= cost
      const delta = level < max ? (powers[level + 1]! - powers[level]!) * multiplier(g) : 0
      const unit = auto ? t.auto : delta === 1 ? t.single : t.click
      const effect = level === max ? t.max : `+${fmt.format(delta)} ${unit}`
      return { id, name, description, effect, level, max, cost, affordable }
    })
}

export function buy(g: Game, id: string): boolean {
  const item = catalog.find((entry) => entry.id === id)
  if (!item || finished(g) || g.total < item.unlock) return false
  const level = g.levels[id]!
  if (level >= max || g.likes < item.prices[level]!) return false
  g.likes -= item.prices[level]!
  g.levels[id] = level + 1
  return true
}

function produce(g: Game, amount: number, auto: boolean): number {
  const gain = Math.min(amount, GOAL - g.total)
  // Bots give each post more likes, so the results also reflect how the
  // player split production between the generator and the automated feed.
  const posts = auto ? Math.floor((g.carry + gain) / 10) : Math.max(1, Math.floor(gain / 3))
  if (auto) g.carry = (g.carry + gain) % 10
  g.total += gain
  g.likes += gain
  g.posts += posts
  g.fingers += posts * (10 + g.levels['fingers']!)
  g.shrimp += posts * g.levels['shrimp']!
  return gain
}

export function generate(g: Game): number {
  if (finished(g)) return 0
  g.clicks++
  return produce(g, perClick(g), false)
}

export function tick(g: Game, seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0 || !g.total || finished(g)) return 0
  const rate = perSecond(g)
  const left = GOAL - g.total
  const untilEnd = rate ? (left - g.fraction) / rate : Infinity
  if (seconds >= untilEnd) {
    g.seconds += untilEnd
    g.fraction = 0
    return produce(g, left, true)
  }
  g.seconds += seconds
  const earned = seconds * rate + g.fraction
  const whole = Math.floor(earned + 1e-9)
  g.fraction = Math.max(0, earned - whole)
  return produce(g, whole, true)
}

export function dismiss(g: Game): void {
  if (!finished(g)) g.dismissed++
}

export function serialize(g: Game): string {
  return JSON.stringify({ version: 1, game: g })
}

export function restore(raw: string | null): Game {
  const fresh = createGame()
  if (!raw) return fresh
  try {
    const { version, game: g } = JSON.parse(raw)
    if (version !== 1 || !g || !g.levels) return fresh
    for (const key of Object.keys(fresh)) {
      if (key === 'levels') continue
      const value = g[key]
      if (!Number.isFinite(value) || value < 0) return fresh
      if (key !== 'seconds' && key !== 'fraction' && !Number.isSafeInteger(value)) return fresh
    }
    if (
      g.round < 1 ||
      g.total > GOAL ||
      g.fraction >= 1 ||
      g.carry >= 10 ||
      g.clicks > g.posts ||
      g.posts > g.total ||
      g.shrimp > max * g.posts ||
      g.fingers < 10 * g.posts ||
      g.fingers > 20 * g.posts
    )
      return fresh
    let spent = 0
    for (const item of catalog) {
      const level = g.levels[item.id]
      if (!Number.isInteger(level) || level < 0 || level > max || (level && g.total < item.unlock))
        return fresh
      for (let i = 0; i < level; i++) spent += item.prices[i]!
    }
    if (g.total - spent !== g.likes) return fresh
    return g
  } catch {
    return fresh
  }
}
