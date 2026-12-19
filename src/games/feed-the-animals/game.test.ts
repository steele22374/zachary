import assert from 'node:assert/strict'
import test from 'node:test'
import { animalCount, families, levels, finishReaction, newRound, offer } from './game.ts'

test('wrong food is refused and the same animal can try again', () => {
  const round = newRound()
  const refused = offer(round, round.tray.find(item => item.food !== round.waiting[0].food)!.food)
  assert.equal(refused.reaction, 'shake')
  assert.deepEqual(finishReaction(refused), round)
  assert.equal(offer(finishReaction(refused), round.waiting[0].food).reaction, 'eat')
})

test('all three members of every pen must eat once before advancing', () => {
  let round = newRound()
  const names = new Set<string>()
  assert.equal(levels.length, 7)
  let meals = 0
  for (const [index, animals] of levels.entries()) {
    assert.equal(round.level, index)
    assert.equal(round.waiting.length, 15)
    assert.equal(new Set(round.tray.map(item => item.food)).size, 5)
    assert.deepEqual(new Set(round.waiting), new Set(families[index].flat()))
    for (const species of animals) {
      const members = round.waiting.filter(a => a.name === species.name)
      assert.deepEqual(members.map(a => a.position).sort(), ['front', 'left', 'right'])
    }
    assert.deepEqual(new Set(round.tray), new Set(animals))
    for (const animal of round.waiting) {
      names.add(animal.name)
      meals++
      assert.equal(round.level, index)
      const eating = offer(round, animal.food)
      assert.equal(eating.reaction, 'eat')
      assert.equal(offer(eating, animal.food), eating)
      round = finishReaction(eating)
    }
  }
  assert.equal(names.size, 35)
  assert.equal(meals, 105)
  assert.equal(animalCount, meals)
  assert.equal(round.level, 6)
  assert.equal(round.waiting.length, 0)
  assert.equal(offer(round, 'Banana'), round)
  assert.equal(newRound().level, 0)
})

test('a wrong final meal cannot win level seven', () => {
  let round = newRound(6)
  for (const animal of round.waiting.slice(0, 14)) {
    round = finishReaction(offer(round, animal.food))
  }
  assert.equal(round.waiting.length, 1)
  const wrong = round.tray.find(item => item.food !== round.waiting[0].food)!
  assert.deepEqual(finishReaction(offer(round, wrong.food)), round)
  assert.equal(finishReaction(offer(round, round.waiting[0].food)).waiting.length, 0)
})
