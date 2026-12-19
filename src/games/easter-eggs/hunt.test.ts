import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hideEggs, initial, patches } from './hunt.ts'

test('each decorated egg gets a different, reachable flower patch', () => {
  const spots = hideEggs()
  assert.equal(spots.length, initial.length)
  assert.equal(new Set(spots).size, spots.length)
  assert.ok(spots.every(spot => patches.includes(spot)))
})
