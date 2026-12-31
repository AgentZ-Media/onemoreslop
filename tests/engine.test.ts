import assert from 'node:assert/strict'
import test from 'node:test'
import {
  bonus,
  buy,
  createGame,
  dismiss,
  finished,
  generate,
  GOAL,
  humans,
  nextUnlock,
  perClick,
  perSecond,
  phase,
  phaseProgress,
  progress,
  readyForFinal,
  restart,
  restore,
  serialize,
  tick,
  upgrades,
  type Game,
} from '../src/engine.ts'

function firstBots() {
  const game = createGame()
  for (let i = 0; i < 3; i++) generate(game)
  assert.ok(buy(game, 'fingers'))
  for (let i = 0; i < 3; i++) generate(game)
  assert.ok(buy(game, 'bots'))
  return game
}

test('opening, unlocks, expenses and statistics', () => {
  const game = createGame()
  tick(game, 600)
  assert.equal(game.seconds, 0)
  assert.equal(progress(game), 0)
  assert.equal(generate(game), 1)
  assert.equal(game.posts, 1)
  assert.deepEqual(upgrades(game), [])
  assert.equal(buy(game, 'fingers'), false)
  generate(game)
  generate(game)
  assert.deepEqual(
    upgrades(game).map((item) => item.name),
    ['Mehr Finger'],
  )
  assert.equal(upgrades(game, 'en')[0]?.effect, '+1 like/click')
  const before = progress(game)
  assert.ok(buy(game, 'fingers'))
  assert.equal(progress(game), before)
  assert.equal(game.likes, 0)
  assert.equal(buy(game, 'fingers'), false)
  assert.equal(buy(game, 'toString'), false)
  assert.equal(perClick(game), 2)
  assert.equal(generate(game), 2)
  assert.equal(game.fingers, 41)
  assert.equal(game.shrimp, 0)
  assert.equal(game.clicks, 4)
  assert.equal(game.posts, 4)
  dismiss(game)
  assert.equal(game.dismissed, 1)
  assert.deepEqual(restart(game), createGame())
})

test('fractional ticks survive reloading and match one long update', () => {
  const game = firstBots()
  assert.equal(game.likes, 2)
  assert.equal(perSecond(game), 1)
  const expected = structuredClone(game)
  assert.equal(tick(expected, 12), 12)
  assert.equal(expected.posts, 7)
  for (const invalid of [-1, 0, NaN, Infinity]) assert.equal(tick(game, invalid), 0)
  assert.equal(tick(game, 0.125), 0)
  const resumed = restore(serialize(game))
  assert.deepEqual(resumed, game)
  for (let i = 1; i < 96; i++) tick(resumed, 0.125)
  assert.deepEqual(resumed, expected)
})

test('broken, incomplete and inconsistent saves start cleanly', () => {
  const game = firstBots()
  const fresh = createGame()
  for (const raw of [null, '', 'not json', 'null', '{}', '{"version":42}']) {
    assert.deepEqual(restore(raw), fresh)
  }
  for (const patch of [
    { likes: 7 },
    { total: -1 },
    { carry: 10 },
    { fraction: 1 },
    { finalClick: 'false' },
    { finalClick: true },
    { clicks: 0.5 },
    { round: 0 },
    { seconds: Infinity },
    { levels: {} },
    { levels: { ...game.levels, bots: 11 } },
    { levels: { ...game.levels, gloss: 1 } },
    { fingers: NaN },
    { shrimp: -1 },
  ]) {
    assert.deepEqual(restore(serialize({ ...game, ...patch })), fresh)
  }
})

test('v1 purchases are rebased onto the new shop without losing lifetime likes', () => {
  const game = firstBots()
  const levels = {
    fingers: 1,
    bots: 1,
    story: 0,
    dive: 0,
    pasta: 0,
    loop: 0,
    shrimp: 0,
    network: 0,
    gloss: 0,
    clone: 0,
  }
  const legacy = { ...game, finalClick: undefined, levels }
  const migrated = restore(JSON.stringify({ version: 1, game: legacy }))
  assert.deepEqual(migrated, game)
  assert.equal(JSON.parse(serialize(migrated)).version, 2)
  assert.deepEqual(restore(JSON.stringify({ version: 1, game: { ...legacy, likes: 8 } })), createGame())
})

test('virtual rewards match manual production but never count as taps or end a run', () => {
  const manual = firstBots()
  const rewarded = structuredClone(manual)
  for (const n of [0, -1, 1.1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.equal(bonus(rewarded, n), 0)
  assert.deepEqual(rewarded, manual)
  for (let i = 0; i < 4; i++) generate(manual)
  assert.equal(bonus(rewarded, 4), 8)
  assert.deepEqual({ ...rewarded, clicks: manual.clicks }, manual)
  assert.equal(bonus(rewarded, Number.MAX_SAFE_INTEGER), GOAL - manual.total)
  assert.equal(bonus(rewarded, 1), 0)
  assert.equal(rewarded.total, GOAL)
  assert.equal(readyForFinal(rewarded), true)
  assert.equal(finished(rewarded), false)
  assert.deepEqual(restore(serialize(rewarded)), rewarded)
})

test('the shop appends each new item and keeps useful levels beyond ten', () => {
  const game = createGame()
  const ids: string[] = []
  while (nextUnlock(game)) {
    const goal = nextUnlock(game)!
    const en = nextUnlock(game, 'en')!
    assert.equal(en.at, goal.at)
    assert(goal.at > game.total)
    bonus(game, goal.at - game.total)
    const shop = upgrades(game)
    const current = shop.at(-1)!
    assert.equal(current.name, goal.name)
    assert.equal(upgrades(game, 'en').at(-1)?.name, en.name)
    ids.push(current.id)
    assert.deepEqual(
      shop.map((u) => u.id),
      ids,
    )
  }
  assert.equal(ids.length, 15)
  for (let i = 0; i < 15; i++) {
    const before = perClick(game)
    const offer = upgrades(game)[0]!
    assert(buy(game, 'fingers'))
    assert.equal(perClick(game), before + offer.delta)
  }
  assert.deepEqual(restore(serialize(game)), game)
})

function simulate(game: Game, clicksPerSecond: number) {
  let era = 1
  let previous = 0
  let online = humans(game)
  const arrivals = [0]
  // Check for affordable offers every six seconds, buying the cheapest one.
  for (let s = 0; s < 3600 && !finished(game); s++) {
    const taps = Math.floor((s + 1) * clicksPerSecond) - Math.floor(s * clicksPerSecond)
    for (let i = 0; i < taps; i++) generate(game)
    tick(game, 1)
    if (s % 6 === 0) {
      const shop = upgrades(game).filter((item) => item.affordable)
      const item = shop.sort((a, b) => a.cost - b.cost)[0]
      if (item) assert.ok(buy(game, item.id))
    }
    if (phase(game) !== era) {
      assert.equal(phase(game), ++era)
      arrivals.push(game.seconds)
      assert.deepEqual(restore(serialize(game)), game)
    }
    assert(humans(game) <= online)
    online = humans(game)
    assert(online >= 1)
    if (progress(game) >= 0.96) assert.equal(online, 1)
    else assert(online > 1)
    assert.ok(phaseProgress(game) >= 0 && phaseProgress(game) <= 1)
    assert.ok(progress(game) >= previous)
    previous = progress(game)
  }
  assert.equal(era, 5)
  assert.equal(game.total, GOAL)
  assert.equal(progress(game), 1)
  assert.ok(finished(game))
  assert.ok(game.shrimp > 0)
  if (game.round === 1 && clicksPerSecond === 1) {
    arrivals.push(game.seconds)
    const durations = arrivals.slice(1).map((now, i) => (now - arrivals[i]!) / 60)
    const expected = [2.5, 6, 8, 10, 7]
    durations.forEach((value, i) => assert(Math.abs(value - expected[i]!) < 1.2))
  }
  return game
}

for (const frequency of [0.6, 1, 2]) {
  test(`all five eras in 30–45 minutes at ${frequency} taps/s`, (t) => {
    const game = simulate(createGame(), frequency)
    t.diagnostic(`${(game.seconds / 60).toFixed(1)} min`)
    assert.ok(game.seconds >= 30 * 60 && game.seconds <= 45 * 60)
    const result = restore(serialize(game))
    assert.equal(tick(game, 30), 0)
    assert.equal(generate(game), 0)
    assert.equal(buy(game, 'clone'), false)
    dismiss(game)
    assert.deepEqual(result, game)
  })
}

test('only a real final click can end the game and unlock faster play', () => {
  const game = firstBots()
  const secondsLeft = (GOAL - game.total) / perSecond(game)
  assert.equal(tick(game, 2 * secondsLeft), GOAL - 9)
  assert.equal(game.seconds, 2 * secondsLeft)
  assert.equal(progress(game), 1)
  assert.equal(humans(game), 1)
  assert.equal(tick(game, 90), 0)
  assert.equal(readyForFinal(game), true)
  assert.equal(finished(game), false)
  assert.equal(buy(game, 'bots'), false)
  assert.equal(restart(game).round, 1)
  assert.equal(generate(game), 0)
  assert.equal(readyForFinal(game), false)
  assert.equal(finished(game), true)
  assert.deepEqual(restore(serialize(game)), game)
  const next = restart(game)
  assert.equal(next.round, 2)
  assert.equal(next.total, 0)
  assert.equal(perClick(next), 2)
  assert.ok(simulate(next, 2).seconds < 30 * 60)
})
