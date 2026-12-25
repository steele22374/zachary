import { test } from 'node:test'
import assert from 'node:assert/strict'
import { protectGameSwipes } from './gameSwipes.ts'

function page() {
  const classes = new Set<string>()
  const doc = Object.assign(new EventTarget(), {
    documentElement: { clientWidth: 390, classList: {
      add: (name: string) => classes.add(name),
      remove: (name: string) => classes.delete(name),
    } },
  })
  function touch(x: number, control = false, fingers = 1) {
    const e = Object.assign(new Event('touchstart', { cancelable: true }), {
      touches: Array.from({ length: fingers }, () => ({ clientX: x })),
    })
    Object.assign(doc, { closest: () => control ? doc : null })
    doc.dispatchEvent(e)
    return e.defaultPrevented
  }
  return { doc: doc as unknown as Document, classes, touch }
}

test('both edges are guarded only during gameplay, including after reopening', () => {
  const { doc, touch, classes } = page()
  for (let i = 0; i < 2; i++) {
    assert.equal(touch(4), false)
    const leave = protectGameSwipes(doc)
    assert.ok(classes.has('hub-playing'))
    assert.equal(touch(4), true)
    assert.equal(touch(389), true)
    leave()
    assert.equal(classes.size, 0)
    assert.equal(touch(388), false)
  }
})

test('ordinary play, control taps and multi-touch remain available', () => {
  const { doc, touch } = page()
  const leave = protectGameSwipes(doc)
  assert.equal(touch(195), false)
  assert.equal(touch(3, true), false)
  assert.equal(touch(388, false, 2), false)
  Object.defineProperty(doc.documentElement, 'clientWidth', { value: 844 })
  assert.equal(touch(389), false)
  assert.equal(touch(840), true)
  leave()
})
