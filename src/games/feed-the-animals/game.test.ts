import assert from 'node:assert/strict'
import test from 'node:test'
import { animalCount, families, levels, finishReaction, newRound, offer, pileCapacity } from './game.ts'

test('wrong food is refused and the same animal can try again', () => {
  const round = newRound()
  const refused = offer(round, round.tray.find(item => item.food !== round.waiting[0].food)!.food)
  assert.equal(refused.reaction, 'shake')
  assert.equal(refused.waste.count, 1)
  assert.equal(offer(refused, round.waiting[0].food), refused)
  assert.deepEqual(finishReaction(refused).waiting, round.waiting)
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
  round = finishReaction(offer(round, wrong.food))
  assert.equal(round.waiting.length, 1)
  assert.equal(round.waste.count, 1)
  assert.equal(finishReaction(offer(round, round.waiting[0].food)).waiting.length, 0)
})

test('junk pile counts repeated mistakes, carries across levels and clears on replay', () => {
  let round = newRound()
  const wrong = round.tray.filter(item => item.food !== round.waiting[0].food)
  for (let i = 0; i < pileCapacity + 2; i++) {
    const choice = wrong[i % wrong.length]
    round = finishReaction(offer(round, choice.food))
    assert.equal(round.waste.recent.at(-1), choice.snack)
    assert.equal(round.waste.count, i + 1)
  }
  assert.equal(round.waste.recent.length, pileCapacity)
  for (const animal of round.waiting) round = finishReaction(offer(round, animal.food))
  assert.equal(round.level, 1)
  assert.equal(round.waste.count, pileCapacity + 2)
  assert.deepEqual(newRound().waste, { count: 0, recent: [] })
})
