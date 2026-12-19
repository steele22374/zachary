import test from 'node:test'
import assert from 'node:assert/strict'
import { cost, order, play, price, remainingCost, restore, shops, start, toppings } from './game.ts'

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
  assert.deepEqual(play(cheese, 'serve'), { ...stand, cash: 95, sold: 1, customers: [{ number: 2, menu: 1, stack: [] }] })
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
    assert.equal(state.customers.length, state.level)
    const items = order(state.customers[state.active])
    assert.ok(items.length && state.cash >= cost(items))
    const before = state.cash
    for (const id of items) state = play(state, id)
    assert.equal(remainingCost(state.customers[state.active]), 0)
    state = play(state, 'serve')
    assert.equal(state.cash, before - cost(items) + price(state.level, items))
    assert.ok(state.cash > before)
  }
  assert.equal(state.level, shops.length)
  assert.equal(state.level + 1, toppings.length)
  assert.equal(state.sold, 300)
})

test('a saved Burger Palace can expand to four rows and sell a 20-layer burger', () => {
  let state = restore({ level: 4, sold: 25, cash: 50000, stack: [] })
  while (state.level < shops.length) {
    const next = play(state, 'upgrade')
    assert.equal(next.level, state.level + 1)
    state = next
  }
  assert.equal(play(state, 'upgrade'), state)
  const before = state.cash
  for (let id = 0; id < 20; id++) state = play(state, id)
  assert.equal(state.customers[state.active].stack.length, 20)
  assert.equal(play(state, 'serve').cash, before + 290)
  const requested = new Set<number>()
  for (let sold = 0; sold < 100; sold++) {
    const ticket = order({ menu: state.level, number: sold + 1, stack: [] })
    assert.ok(ticket.length <= 5)
    ticket.forEach(id => requested.add(id))
  }
  assert.equal(requested.size, toppings.length)
})

test('upgrade adds one seat without losing a partially made burger', () => {
  const old = restore({ level: 1, sold: 1, cash: 500, stack: [0] })
  const cafe = play(old, 'upgrade')
  assert.equal(cafe.customers.length, 2)
  assert.deepEqual(cafe.customers[0], old.customers[0])
  assert.equal(cafe.cash, 340)
  const second = play(cafe, { select: 1 })
  assert.equal(play(second, 'serve'), second)
  let working = second
  for (const id of order(second.customers[1])) working = play(working, id)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(working))), working)
  const served = play(working, 'serve')
  assert.equal(served.active, 0)
  assert.deepEqual(served.customers[0], old.customers[0])
  assert.equal(served.customers[1].number, 4)
  assert.equal(served.sold, 2)
  assert.equal(play(served, 'undo').cash, served.cash + 5)
  assert.equal(play(served, { select: 2 }), served)
})

test('an existing level 19 save gets all seats and keeps its original ticket', () => {
  const old = restore({ level: 19, cash: 12, sold: 123, stack: [2, 5] })
  assert.equal(old.customers.length, 19)
  assert.deepEqual(old.customers[0], { number: 124, menu: 19, stack: [2, 5] })
  assert.equal(new Set(old.customers.map(c => c.number)).size, 19)
  assert.equal(play(old, 'upgrade'), old)
})
