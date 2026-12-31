import test from 'node:test'
import assert from 'node:assert/strict'
import { agenda, deals } from '../src/agenda.ts'
import { questions, scenes } from '../src/stories.ts'
import {
  buy,
  bonus,
  createGame,
  generate,
  phase,
  phaseProgress,
  readyForFinal,
  tick,
  upgrades,
} from '../src/engine.ts'

test('every one-off decision has both localizations and a unique stable key', () => {
  assert.equal(new Set(agenda.map((b) => b.key)).size, agenda.length)
  for (const lang of ['de', 'en'] as const) {
    assert.deepEqual(
      questions[lang].map((row) => row.length),
      [7, 7, 7, 7, 7],
    )
    for (const beat of agenda) {
      if (beat.kind === 'scene') {
        const s = scenes[lang][beat.era - 1][beat.index]
        assert.equal(s.outcomes.length, 2)
        assert.equal(s.choices.length, 2)
        assert.ok(s.avatar >= 0 && s.avatar <= 16)
      }
      if (beat.kind === 'deal') assert.equal(deals[lang][beat.era - 1][beat.index].length, 6)
    }
  }
})

for (const speed of [1, 2])
  test('event pacing with choices and ' + speed + ' taps per second', (t) => {
    const g = createGame()
    const visited = new Set<string>()
    let pause = 0,
      last = -100,
      era = 1
    for (let s = 0; s < 4000 && !readyForFinal(g); s++) {
      for (let n = 0; n < speed && !readyForFinal(g); n++) generate(g)
      tick(g, 1)
      if (s % 6 === 0) {
        const offer = upgrades(g)
          .filter((u) => u.affordable)
          .sort((a, b) => a.cost - b.cost)[0]
        if (offer) buy(g, offer.id)
      }
      if (era !== phase(g)) {
        era = phase(g)
        last = s
      }
      const event = agenda.find((b) => b.era === era && !visited.has(b.key) && phaseProgress(g) >= b.at)
      if (event && s - last >= (era === 1 ? 14 : 23)) {
        last = s
        visited.add(event.key)
        pause += event.kind === 'release' ? 24 : 7
        bonus(g, visited.size % 2 === 0 ? 3 : 5)
      }
    }
    const missed = agenda.filter((b) => !visited.has(b.key)).map((b) => b.key)
    t.diagnostic(
      visited.size +
        ' of ' +
        agenda.length +
        ' scheduled, ' +
        ((g.seconds + pause) / 60).toFixed(1) +
        ' minutes including reading. Inbox only: ' +
        missed.join(', '),
    )
    assert.ok(readyForFinal(g))
    assert.ok(visited.has('3-release-0') && visited.has('4-viral-5') && visited.has('5-scene-3'))
    assert.ok(visited.size >= agenda.length - 4)
  })
