import { test } from 'node:test'
import assert from 'node:assert/strict'
import { leaders, metres, playTick, record, start, step, verify, powers, hazards } from './game.ts'

test('replay matches each frame including death, random layout, pickups and missed taps', () => {
  for (const seed of [0, 1, 934, 0xffffffff]) {
    const run = start(seed)
    const frames = []
    while (!run.dead && run.tick < 5000) {
      step(run, [97, 100, 121, 200].includes(run.tick))
      frames.push([run.x, run.y, run.chips, run.dead])
    }
    assert.ok(run.dead && run.chips > 4)
    const tape = JSON.parse(JSON.stringify(record(run, 'Dad')))
    assert.ok(verify(tape))
    const replay = start(seed)
    for (const frame of frames) {
      playTick(replay, tape)
      assert.deepEqual([replay.x, replay.y, replay.chips, replay.dead], frame)
    }
    assert.deepEqual(replay, run)
    for (const patch of [{ taps: [100, 97] }, { ticks: run.tick + 1 }, { version: 2 }, { chips: 0 }, { taps: [] }])
      assert.equal(verify({ ...tape, ...patch }), false)
  }
})

test('follow the chip route through all hazards and speed changes with no powers', () => {
  const run = start(374)
  const seen = new Set()
  for (let i = 0; i < 10000; i++) {
    run.items = run.items.filter(item => !powers.some(p => p === item.kind))
    const jump = run.items.find(item => item.kind in hazards && item.y < 90 &&
      item.x > run.x && item.x - run.x <= 24 * Math.min(9, 5 + Math.floor(run.x / 7000)))
    if (jump) seen.add(jump.kind)
    step(run, !!jump && !run.y)
    assert.ok(!run.dead)
    assert.equal(metres(run.tick), Math.floor(run.x / 20))
  }
  assert.equal(seen.size, Object.keys(hazards).length)
})

test('power pickups change the simulation, expire and remain independent of ghosts', () => {
  const run = start(42)
  const ghost = start(42)
  run.items = powers.map(kind => ({ kind, x: 5, y: 30 }))
  step(run, false)
  assert.ok(powers.every(p => run.timers[p] && !ghost.timers[p]))
  run.items = [{ kind: 'chip', x: 160, y: 100 }, { kind: 'car', x: 10, y: 0 }]
  step(run, false)
  assert.equal(run.chips, 2)
  assert.ok(run.timers.Shield)
  run.timers.Smash = 0
  run.items = [{ kind: 'bot', x: 15, y: 0 }]
  step(run, false)
  assert.equal(run.timers.Shield, 0)
  step(run, true)
  for (let i = 0; i < 32; i++) step(run, false)
  step(run, true)
  assert.ok(run.vy > 0 && run.y > 300)
  run.next = 99999
  run.items = []
  while (run.tick < 740) step(run, false)
  assert.equal(run.y, 0)
  assert.ok(powers.every(p => !run.timers[p]))
})

test('family bests rank by metres then chips and allow multiple runners per device', () => {
  const a = { ...record(start(1), 'Dad'), ticks: 120, chips: 4 }
  const b = { ...a, name: 'Z', chips: 6 }
  const c = { ...a, name: 'dad', ticks: 150 }
  assert.deepEqual(leaders([a,b]), [b,a])
  assert.deepEqual(leaders([a,b,c]), [c,b])
})
