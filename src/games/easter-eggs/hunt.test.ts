import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gardens, hideEggs, initial, patchesFor } from './hunt.ts'

test('five gardens grow in size and always fit every decorated egg', () => {
  assert.equal(gardens.length, 5)
  let previous = 0
  for (let level = 1; level <= gardens.length; level++) {
    const patches = patchesFor(level)
    assert.ok(patches.length > previous)
    previous = patches.length
    const spots = hideEggs(level)
    assert.equal(spots.length, initial.length)
    assert.equal(new Set(spots).size, spots.length)
    assert.ok(spots.every(spot => patches.includes(spot)))
  }
})
