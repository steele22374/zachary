import assert from 'node:assert/strict'
import test from 'node:test'
import { animals, finishReaction, newRound, offer } from './game.ts'

test('wrong food is refused and the same animal can try again', () => {
  const round = newRound()
  const refused = offer(round, round.waiting[1].food)
  assert.equal(refused.reaction, 'shake')
  assert.deepEqual(finishReaction(refused), round)
  assert.equal(offer(finishReaction(refused), round.waiting[0].food).reaction, 'eat')
})

test('each of five animals eats once, even if a food is tapped twice', () => {
  let round = newRound()
  assert.equal(new Set(round.tray.map(item => item.food)).size, 5)
  assert.deepEqual(new Set(round.waiting), new Set(animals))
  for (const animal of round.waiting) {
    const eating = offer(round, animal.food)
    assert.equal(eating.reaction, 'eat')
    assert.equal(offer(eating, animal.food), eating)
    round = finishReaction(eating)
  }
  assert.equal(round.waiting.length, 0)
  assert.equal(offer(round, 'Banana'), round)
})
