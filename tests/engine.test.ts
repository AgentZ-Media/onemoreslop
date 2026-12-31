import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buy,
  createGame,
  dismiss,
  finished,
  generate,
  GOAL,
  perClick,
  perSecond,
  phase,
  phaseProgress,
  progress,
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
  assert.equal(perSecond(game), 4)
  const expected = structuredClone(game)
  assert.equal(tick(expected, 3), 12)
  assert.equal(expected.posts, 7)
  for (const invalid of [-1, 0, NaN, Infinity]) assert.equal(tick(game, invalid), 0)
  assert.equal(tick(game, 0.125), 0)
  const resumed = restore(serialize(game))
  assert.deepEqual(resumed, game)
  for (let i = 1; i < 24; i++) tick(resumed, 0.125)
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

function simulate(game: Game, clickInterval: number) {
  let era = 1
  let previous = 0
  // First 15 seconds at one click per second. Then allow time for reading
  // and popups. Check the shop every six seconds and buy the cheapest item.
  for (let s = 0; s < 3600 && !finished(game); s++) {
    if (s < 15 || s % clickInterval === 0) generate(game)
    tick(game, 1)
    if (s % 6 === 0) {
      const shop = upgrades(game).filter((item) => item.affordable)
      const item = shop.sort((a, b) => a.cost - b.cost)[0]
      if (item) assert.ok(buy(game, item.id))
    }
    if (phase(game) !== era) {
      assert.equal(phase(game), ++era)
      assert.deepEqual(restore(serialize(game)), game)
    }
    assert.ok(phaseProgress(game) >= 0 && phaseProgress(game) <= 1)
    assert.ok(progress(game) >= previous)
    previous = progress(game)
  }
  assert.equal(era, 5)
  assert.equal(game.total, GOAL)
  assert.equal(progress(game), 1)
  assert.ok(finished(game))
  assert.ok(game.shrimp > 0)
  return game
}

for (const interval of [1, 2, 4]) {
  test(`all five eras in 30–45 minutes at one click per ${interval} s`, (t) => {
    const game = simulate(createGame(), interval)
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

test('automation can finish with one long tick and unlocks faster play', () => {
  const game = firstBots()
  const secondsLeft = (GOAL - game.total) / perSecond(game)
  assert.equal(tick(game, 2 * secondsLeft), GOAL - 9)
  assert.equal(game.seconds, secondsLeft)
  const next = restart(game)
  assert.equal(next.round, 2)
  assert.equal(next.total, 0)
  assert.equal(perClick(next), 2)
  assert.ok(simulate(next, 2).seconds < 30 * 60)
})
