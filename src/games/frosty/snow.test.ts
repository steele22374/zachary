import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categories, fresh, layout, limit, roll, topHeavy, surprise, wardrobe } from './snow.ts'

test('rolling grows and slows the ball, then locks it at the weight limit', () => {
  const first = roll(fresh, 180)
  const second = roll(first, -180)
  assert.ok(second.r > first.r && first.r > fresh.r)
  assert.ok(first.x - second.x < first.x - fresh.x)
  let ball = second
  for (let i = 0; i < 10; i++) ball = roll(ball, i%2 ? -300 : 300)
  assert.equal(ball.r, limit)
  assert.deepEqual(roll(ball, 100), ball)
})

test('the same push works at different event rates', () => {
  const slow = roll(fresh, 200)
  const fast = roll(roll(fresh, 100), 100)
  assert.ok(Math.abs(slow.r - fast.r) < 1e-8)
})

test('only excessive weight above the base causes a collapse', () => {
  assert.equal(topHeavy([40, 45, 42]), false)
  assert.equal(topHeavy([40, 24, 49]), false)
  assert.equal(topHeavy([24, 46, 49]), true)
  assert.equal(topHeavy([60, 60, 60]), false)
})

test('all three sizes survive stacking', () => {
  const stack = layout([38, 45, 29])
  assert.deepEqual(stack.map(b => b.r), [38, 45, 29])
  assert.ok(stack[2].y < stack[1].y && stack[1].y < stack[0].y)
})

test('surprise picks a wearable design from every category', () => {
  const outfit = surprise()
  for (const key of categories) assert.ok(outfit[key] && wardrobe[key][outfit[key]])
})
