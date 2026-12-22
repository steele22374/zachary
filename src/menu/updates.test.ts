import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hubVersion, publishedVersion, refreshUrl } from './updates.ts'

function entry(script: string | null, style: string | null) {
  return {
    querySelector(selector: string) {
      const value = selector.startsWith('script') ? script : style
      return value && { getAttribute: () => value }
    },
  } as Document
}

test('a release changes when either the game code or its styles change', () => {
  const current = hubVersion(entry('game.js', 'game.css'))
  assert.ok(current)
  assert.equal(hubVersion(entry('game.js', 'game.css')), current)
  assert.notEqual(hubVersion(entry('new.js', 'game.css')), current)
  assert.notEqual(hubVersion(entry('game.js', 'new.css')), current)
  assert.equal(hubVersion(entry(null, 'game.css')), null)
  assert.equal(hubVersion(entry('game.js', null)), null)
})

test('refresh bypasses a cached page without losing the project path, query or menu hash', () => {
  const url = refreshUrl('https://example.org/zachary/?from=home&hub-refresh=old#hub')
  assert.equal(url.pathname, '/zachary/')
  assert.equal(url.searchParams.get('from'), 'home')
  assert.equal(url.searchParams.getAll('hub-refresh').length, 1)
  assert.notEqual(url.searchParams.get('hub-refresh'), 'old')
  assert.equal(url.hash, '#hub')
})

test('check the published project without sharing local parameters or accepting an error page', async t => {
  const signal = new AbortController().signal
  const current = 'https://example.org/zachary/index.html?from=home#hub'
  const responses = [new Response('', {status:503, headers:{'Content-Type':'text/html'}}), Response.json({})]
  t.mock.method(globalThis, 'fetch', async (url:URL, options:RequestInit) => {
    assert.equal(url.pathname, '/zachary/')
    assert.equal(url.hash, '')
    assert.deepEqual([...url.searchParams.keys()], ['hub-check'])
    assert.equal(options.cache, 'no-store')
    assert.equal(options.signal, signal)
    return responses.shift()
  })
  assert.equal(await publishedVersion(current, signal), null)
  assert.equal(await publishedVersion(current, signal), null)
})
