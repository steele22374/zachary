import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog } from './catalog.ts'

const games = Object.freeze([
  { id: 'one', creator: 'Zachary' }, { id: 'two', creator: 'Becca' },
  { id: 'three', creator: 'Rose' }, { id: 'four', creator: 'Dad' },
  { id: 'five', creator: 'Alex' }, { id: 'six', creator: 'Becca' },
])
const stars = new Set(['one', 'three', 'two', 'retired'])

test('the registry stays in release order when sorting newest or oldest first', () => {
  assert.deepEqual(catalog(games, 'All', 'Newest first', stars), [...games].reverse())
  assert.deepEqual(catalog(games, 'All', 'Oldest first', stars), games)
})
test('creator tabs include guests under Friends without changing their credits', () => {
  assert.deepEqual(catalog(games, 'Friends', 'Newest first', stars).map(g => g.creator), ['Alex', 'Rose'])
  assert.deepEqual(catalog(games, 'Becca', 'Oldest first', stars), [games[1], games[5]])
  assert.deepEqual(catalog(games, 'Zachary', 'Newest first', stars), [games[0]])
  assert.deepEqual(catalog(games, 'Dad', 'Newest first', stars), [games[3]])
})
test('Ayden and Evie have individual tabs and Rose stays under Friends', () => {
  const signs = { id: 'signs', creator: 'Ayden' }
  const first = { id: 'first', creator: 'Evie' }
  const entries = [...games, signs, first]
  assert.deepEqual(catalog(entries, 'Ayden', 'Newest first', stars), [signs])
  assert.deepEqual(catalog(entries, 'Evie', 'Newest first', stars), [first])
  assert.deepEqual(catalog(entries, 'Friends', 'Newest first', stars), [games[4], games[2]])
  assert.deepEqual(catalog(entries, 'Dad', 'Newest first', stars), [games[3]])
})
test('favorites rise within each filter with newest first in both groups', () => {
  assert.deepEqual(catalog(games, 'All', 'Favorites first', stars).map(g => g.id),
    ['three', 'two', 'one', 'six', 'five', 'four'])
  assert.deepEqual(catalog(games, 'Friends', 'Favorites first', stars), [games[2], games[4]])
  assert.deepEqual(catalog(games, 'Becca', 'Favorites first', new Set()), [games[5], games[1]])
})

test('a co-created game appears once in the hub and under both creators', () => {
  const together = [{ id:'recca-box', creator:'Rose & Becca' }]
  for (const tab of ['All','Friends','Becca'] as const)
    assert.deepEqual(catalog(together, tab, 'Newest first', stars), together)
  assert.deepEqual(catalog(together, 'Dad', 'Newest first', stars), [])
})
