import test from 'node:test'
import assert from 'node:assert/strict'
import { angryAt, patience, tick, cost, order, play, price, remainingCost, restore, shops, start, toppings } from './game.ts'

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
  assert.deepEqual(play(cheese, 'serve'), { ...stand, cash: 95, sold: 1, customers: [{ number: 2, menu: 1, stack: [], seconds: 60 }] })
})

test('unwanted toppings lose the whole burger with no sale or double charge', () => {
  const stand = play(start, 'upgrade')
  const rejected = play(play(stand, 0), 1)
  assert.equal(rejected.cash, 71)
  assert.equal(rejected.left, 1)
  assert.equal(rejected.sold, 0)
  assert.equal(rejected.customers[0].number, 2)
  assert.deepEqual(rejected.customers[0].stack, [])
  assert.equal(play(rejected, 'undo'), rejected)
  assert.deepEqual(restore(rejected), rejected)
  assert.equal(play(stand, 1).cash, 76)
  assert.equal(play({ ...stand, cash: 160 }, 'upgrade').level, 1)
})

test('rejecting a later burger leaves the front order and other tickets intact', () => {
  const queue = restore({cash:100,level:3,sold:0,stack:[0]})
  const second = play(queue,{select:1})
  const rejected = play(play(second,1),0)
  assert.equal(rejected.cash,91)
  assert.deepEqual(rejected.customers.map(c=>c.number),[1,3,4])
  assert.deepEqual(rejected.customers.slice(0,2),[queue.customers[0],queue.customers[2]])
  assert.equal(play(rejected,'serve').sold,1)
})

test('washing dishes is only available when the front order is unaffordable',()=>{
  const poor = {...play(start,'upgrade'),cash:5}
  assert.equal(play(poor,'dishes'),poor)
  const lost = play(poor,1)
  assert.equal(lost.cash,1)
  assert.equal(play(lost,0),lost)
  const funded=play(play(lost,'dishes'),'dishes')
  assert.equal(funded.cash,11)
  assert.equal(play(funded,'dishes'),funded)
  assert.equal(play(play(play(funded,0),1),'serve').sold,1)
})

test('saved burgers with old bonus extras cannot earn a payout',()=>{
  const saved=restore({cash:71,level:1,sold:0,stack:[0,1]})
  const rejected=play(saved,'serve')
  assert.equal(rejected.cash,71)
  assert.equal(rejected.sold,0)
  assert.equal(rejected.left,1)
  assert.equal(play(play(saved,'undo'),'serve').cash,95)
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

test('a saved Burger Palace can expand to four rows and serve an exact order', () => {
  let state = restore({ level: 4, sold: 25, cash: 50000, stack: [] })
  while (state.level < shops.length) {
    const next = play(state, 'upgrade')
    assert.equal(next.level, state.level + 1)
    state = next
  }
  assert.equal(play(state, 'upgrade'), state)
  const before = state.cash
  const wanted=order(state.customers[0])
  for (const id of wanted) state=play(state,id)
  assert.equal(play(state,'serve').cash,before-cost(wanted)+price(state.level,wanted))
  const requested = new Set<number>()
  for (let sold = 0; sold < 100; sold++) {
    const ticket = order({ menu: state.level, number: sold + 1 })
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
  assert.equal(remainingCost(working.customers[1]), 0)
  assert.equal(play(working, 'serve'), working)
  assert.equal(play(working, { select: 2 }), working)
  const first = play(working, { select: 0 })
  assert.deepEqual(first.customers[0], old.customers[0])
  assert.equal(play(first, 'undo').cash, first.cash + 5)
  const served = play(play(first, 1), 'serve')
  assert.equal(served.active, 0)
  assert.deepEqual(served.customers[0], working.customers[1])
  assert.equal(served.customers[1].number, 4)
  assert.equal(served.sold, 2)
  assert.equal(play(served, 'serve').sold, 3)
})

test('an existing level 19 save gets all seats and keeps its original ticket', () => {
  const old = restore({ level: 19, cash: 12, sold: 123, stack: [2, 5] })
  assert.equal(old.customers.length, 19)
  assert.deepEqual(old.customers[0], { number: 124, menu: 19, stack: [2, 5], seconds: 60 })
  assert.equal(new Set(old.customers.map(c => c.number)).size, 19)
  assert.equal(play(old, 'upgrade'), old)
})

test('a customer gets angry, leaves and refunds only their own ingredients', () => {
  let state = restore({ level: 2, sold: 3, cash: 100, stack: [1] })
  state = play(play(state, { select: 1 }), 0)
  for (let i = 0; i < patience(1) - angryAt; i++) state = tick(state)
  assert.equal(state.customers[0].seconds, angryAt)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(state))), state)
  for (let i = 0; i < angryAt; i++) state = tick(state)
  assert.equal(state.left, 1)
  assert.equal(state.sold, 3)
  assert.equal(state.cash, 99)
  assert.equal(state.customers[1].number, 6)
  assert.equal(state.customers[1].seconds, patience(2))
  assert.deepEqual(state.customers[0].stack, [0])
  assert.equal(state.active, 0)
  assert.deepEqual(restore(state), state)
  assert.equal(play(state, 'upgrade'), state)
})

test('serving at the last second saves the sale and resets patience', () => {
  let state = play(play(start, 'upgrade'), 0)
  for (let i = 1; i < patience(1); i++) state = tick(state)
  const served = play(state, 'serve')
  assert.equal(served.left, 0)
  assert.equal(served.sold, 1)
  assert.equal(served.customers[0].seconds, 60)
})

test('simultaneous departures and upgrades never reuse ticket numbers', () => {
  const state = restore({ level: 2, sold: 0, cash: 500, active: 0, customers: [
    { number: 1, menu: 1, seconds: 1, stack: [] },
    { number: 2, menu: 2, seconds: 1, stack: [] },
  ] })
  const upgraded = play(tick(state), 'upgrade')
  assert.deepEqual(upgraded.customers.map(c => c.number), [3, 4, 5])
  assert.equal(upgraded.left, 2)
})

test('fixed-seat saves restore in ticket order and keep the selected burger', () => {
  const state = restore({ level: 3, cash: 99, sold: 4, active: 0, customers: [
    { number: 7, menu: 3, seconds: 40, stack: [1] },
    { number: 3, menu: 3, seconds: 1, stack: [] },
    { number: 6, menu: 3, seconds: 20, stack: [] },
  ] })
  assert.deepEqual(state.customers.map(c => c.number), [3, 6, 7])
  assert.equal(state.active, 2)
  const next = tick(play(state, { select: 0 }))
  assert.deepEqual(next.customers.map(c => c.number), [6, 7, 8])
  assert.equal(next.active, 0)
  assert.deepEqual(next.customers[1].stack, [1])
})

test('preparing ahead cannot spend the first customer’s topping money', () => {
  const state = play(restore({ level: 2, cash: 5, sold: 0, stack: [] }), { select: 1 })
  assert.equal(play(state, 1), state)
  const first = play(state, { select: 0 })
  assert.equal(play(play(first, 0), 'serve').sold, 1)
})
