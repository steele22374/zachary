import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categories, roll, surprise, wardrobe } from './snow.ts'

test('rolling back and forth grows the ball up to its target', () => {
  assert.equal(roll(roll(0, 100), -100), .5)
  assert.equal(roll(.9, 200), 1)
})
test('surprise picks a wearable design from every category', () => {
  const outfit = surprise()
  for (const key of categories) assert.ok(outfit[key] && wardrobe[key][outfit[key]])
})
