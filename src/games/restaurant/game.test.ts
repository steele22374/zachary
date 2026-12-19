import test from 'node:test'
import assert from 'node:assert/strict'
import { cost, order, play, price, ready, shops, start, toppings } from './game.ts'

test('buy a stand, buy cheese, then sell the first burger', () => {
  assert.equal(start.cash, 200)
  assert.equal(play(start, 0), start)
  const stand = play(start, 'upgrade')
  assert.equal(stand.cash, 80)
  assert.equal(play(stand, 'serve'), stand)
  assert.equal(play(stand, 'upgrade'), stand)
  assert.equal(play(stand, 2), stand)
  const cheese = play(stand, 0)
  assert.equal(cheese.cash, 75)
  assert.deepEqual(play(cheese, 'undo'), stand)
  assert.equal(play(cheese, 0), cheese)
  assert.deepEqual(play(cheese, 'serve'), { cash: 95, sold: 1, stack: [], level: 1 })
})

test('extras add profit and never use money needed to finish the order', () => {
  const stand = play(start, 'upgrade')
  const poor = { ...stand, cash: 5 }
  assert.equal(play(poor, 1), poor)
  assert.equal(play(play(play(stand, 1), 0), 'serve').cash, 100)
  assert.equal(play({ ...stand, cash: 160 }, 'upgrade').level, 1)
})

test('can grow through every restaurant and keep serving full stacks', () => {
  let state = start
  for (let i = 0; i < 300; i++) {
    state = play(state, 'upgrade')
    const items = order(state)
    assert.ok(items.length && state.cash >= cost(items))
    const before = state.cash
    for (const id of items) state = play(state, id)
    assert.ok(ready(state))
    state = play(state, 'serve')
    assert.equal(state.cash, before - cost(items) + price(state.level, items))
    assert.ok(state.cash > before)
  }
  assert.equal(state.level, shops.length)
  assert.equal(state.level + 1, toppings.length)
  assert.equal(state.sold, 300)
})

test('a saved Burger Palace can expand to four rows and sell a 20-layer burger', () => {
  let state = { ...start, level: 4, sold: 25, cash: 50000 }
  while (state.level < shops.length) {
    const next = play(state, 'upgrade')
    assert.equal(next.level, state.level + 1)
    state = next
  }
  assert.equal(play(state, 'upgrade'), state)
  const before = state.cash
  for (let id = 0; id < 20; id++) state = play(state, id)
  assert.equal(state.stack.length, 20)
  assert.equal(play(state, 'serve').cash, before + 290)
  const requested = new Set<number>()
  for (let sold = 0; sold < 100; sold++) {
    const ticket = order({ ...state, sold })
    assert.ok(ticket.length <= 5)
    ticket.forEach(id => requested.add(id))
  }
  assert.equal(requested.size, toppings.length)
})
