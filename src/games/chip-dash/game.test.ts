import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buttons, slotButtons, pullTicks, leaders, metres, playTick, record, start, step, verify, powers, hazards } from './game.ts'

test('replay matches each frame including death, random layout, pickups and missed taps', () => {
  for (const seed of [0, 1, 934, 0xffffffff]) {
    const run = start(seed)
    const frames = []
    while (!run.dead && run.tick < 5000) {
      const input = run.tick === 97 ? buttons.Jump : run.tick === 248 ? buttons.Duck :
        run.tick === 310 ? buttons.Power | buttons.Jump : 0
      step(run, input)
      frames.push([run.x, run.y, run.duck, run.chips, run.dead])
    }
    assert.ok(run.dead && run.chips > 4)
    const tape = JSON.parse(JSON.stringify(record(run, 'Dad')))
    assert.ok(verify(tape))
    const replay = start(seed)
    for (const frame of frames) {
      playTick(replay, tape)
      assert.deepEqual([replay.x, replay.y, replay.duck, replay.chips, replay.dead], frame)
    }
    assert.deepEqual(replay, run)
    for (const patch of [{ taps: [100, 97] }, { ticks: run.tick + 1 }, { version: 5 }, { taps: [128] }, { taps: [1,2] }, { chips: 0 }, { taps: [] }])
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
    step(run, !jump || run.y || run.duck ? 0 : jump.y === 46 ? buttons.Duck : buttons.Jump)
    assert.ok(!run.dead)
    assert.equal(metres(run.tick), Math.floor(run.x / 20))
  }
  assert.equal(seen.size, Object.keys(hazards).length)
})

test('store three pickups, choose any slot, then refill the gap without moving the others', () => {
  const run = start(42)
  const ghost = start(42)
  function collect(kind: typeof powers[number]) {
    run.items = [{kind, x:run.x+5, y:30}]
    step(run)
  }
  collect('Flight')
  collect('Magnet')
  collect('Shock')
  collect('Double')
  assert.equal(run.events[0].kind,'full')
  assert.deepEqual(run.ready, ['Flight','Magnet','Shock'])
  assert.ok(powers.every(p => !run.timers[p]))
  assert.ok(!ghost.ready.length && powers.every(p => !ghost.timers[p]))
  step(run,slotButtons[1])
  assert.deepEqual(run.ready,['Flight',undefined,'Shock'])
  assert.equal(run.timers.Magnet,420)
  step(run,slotButtons[1])
  assert.equal(run.timers.Magnet,419)
  collect('Double')
  assert.deepEqual(run.ready,['Flight','Double','Shock'])
  step(run,slotButtons[2] | slotButtons[1])
  assert.deepEqual(run.ready,['Flight',undefined,undefined])
  run.items = [{ kind:'chip', x:run.x+160, y:100 }, { kind:'car', x:run.x+5, y:0 }]
  step(run)
  assert.equal(run.chips,10)
  assert.equal(run.pulls.length,1)
  run.timers.Magnet = 1
  for (let i=0; i<pullTicks; i++) step(run)
  assert.equal(run.pulls.length,0)
  assert.equal(run.chips,12)
  collect('Shield')
  step(run,slotButtons[1])
  run.timers.Shock = 0
  run.items = [{kind:'bot', x:run.x+5, y:0}]
  step(run)
  assert.equal(run.timers.Shield,0)
  assert.ok(!run.dead)
  step(run, buttons.Fly | slotButtons[0])
  for (let i=0; i<32; i++) step(run)
  assert.ok(run.thrust && run.y > 300)
  step(run,buttons.Release)
  run.next = 99999
  run.items = []
  while (run.tick < 740) step(run)
  assert.equal(run.y,0)
  assert.ok(powers.every(p => !run.timers[p]))
})

test('old automatic pickups and held jetpack runs retain version 3 scoring', () => {
  const old = { version:3 as const, name:'Old', taps:[3041,6884,8386,10280,13488] }
  assert.ok(verify({...old, seed:2, ticks:455, chips:28}))
  assert.ok(verify({...old, seed:6, ticks:461, chips:31}))
  assert.ok(verify({...old, seed:8, ticks:462, chips:20}))
})

test('family bests rank by metres then chips and allow multiple runners per device', () => {
  const a = { ...record(start(1), 'Dad'), ticks: 120, chips: 4 }
  const b = { ...a, name: 'Z', chips: 6 }
  const c = { ...a, name: 'dad', ticks: 150 }
  assert.deepEqual(leaders([a,b]), [b,a])
  assert.deepEqual(leaders([a,b,c]), [c,b])
})

test('duck slides below overhead hazards, dives from the air and never bypasses a car', () => {
  for (const kind of ['drone','card','car'] as const) {
    for (const input of [0,buttons.Duck]) {
      const r=start(0)
      r.items=[{kind, x:100, y:kind==='car'?0:46}]
      step(r,input)
      for (let i=0;i<60;i++) step(r)
      assert.equal(r.dead, !input || kind==='car')
      if (!r.dead) assert.equal(r.duck,0)
    }
  }
  const r=start(0)
  step(r,buttons.Jump)
  for(let i=0;i<20;i++) step(r)
  step(r,buttons.Duck)
  for(let i=0;i<9;i++) step(r)
  assert.ok(!r.y && r.duck)
  step(r,buttons.Jump)
  assert.ok(r.y && !r.duck)
})

test('original one-button recordings retain course layout, automatic triggers and magnet scoring', () => {
  const original = { version:1 as const, name:'Old', seed:0, taps:[97,262,424,591,755], ticks:799, chips:41 }
  assert.ok(verify(original))
  assert.ok(verify({...original, seed:7, ticks:920, chips:72}))
  const challenger = start(0,true)
  while(!challenger.dead) step(challenger, challenger.tick === 97 ? buttons.Jump : 0)
  assert.ok(verify(record(challenger,'New')))
})

test('held flight climbs above a tap, releases, caps and never auto-jumps after expiry', () => {
  const r = start(8)
  const tap = start(8)
  for (const run of [r,tap]) {
    run.timers.Flight=82
    step(run,buttons.Fly)
    for(let i=0;i<20;i++) step(run,run===tap && !i ? buttons.Release : 0)
  }
  assert.ok(r.y > tap.y + 190)
  for(let i=0;i<18;i++) step(r)
  assert.equal(r.y,520)
  step(r,buttons.Release)
  for(let i=0;i<14;i++) step(r)
  assert.ok(!r.thrust && r.y < 520)
  step(r,buttons.Fly)
  for(let i=0;i<30;i++) step(r)
  assert.ok(!r.thrust && !r.timers.Flight)
  assert.equal(r.taps.length,3)
})

test('current recordings store jetpack edges and reproduce height and score', () => {
  const r = start(8)
  const heights = []
  while (!r.dead && r.tick<1500) {
    step(r, r.tick===95 ? buttons.Jump : r.tick===220 ? buttons.Fly | buttons.Power :
      r.tick===310 ? buttons.Release : 0)
    heights.push(r.y)
  }
  const tape = record(r,'Sky')
  assert.equal(tape.taps.length,3)
  assert.ok(verify(tape))
  const ghost = start(tape.seed)
  for (const y of heights) {
    playTick(ghost,tape)
    assert.equal(ghost.y,y)
  }
  assert.deepEqual(ghost,r)
})

test('Shock awards chips once per hazard and consumes an overlapping shield', () => {
  const r = start(0)
  r.timers.Shock = 60
  r.timers.Shield = 60
  r.items = [{ kind:'bin', x:5, y:0 }, { kind:'car', x:110, y:0 }]
  step(r)
  assert.equal(r.chips,5)
  assert.equal(r.timers.Shield,0)
  assert.equal(r.events[0].shield,true)
  for(let i=0;i<30;i++) step(r)
  assert.equal(r.chips,10)
  assert.ok(!r.dead)
  r.timers.Shock = 0
  r.items = [{ kind:'card', x:r.x, y:0 }]
  step(r)
  assert.ok(r.dead)
})

test('version 2 still scores the original lightning hits and tap-to-fly runs', () => {
  const old = { version:2 as const, name:'Old', taps:[761,1692,2090,2561,2761,2921,3209,3521,4561] }
  assert.ok(verify({...old, seed:4, ticks:793, chips:27}))
  assert.ok(verify({...old, seed:8, ticks:638, chips:28}))
})

test('a seeded race replays slot three then slot two and leaves the jetpack stored', () => {
  const run=start(8)
  const taps = new Map([
    [96,buttons.Jump], [259,buttons.Duck], [444,buttons.Jump], [616,buttons.Jump],
    [799,buttons.Jump], [951,buttons.Jump], [1114,buttons.Duck],
    [1250,slotButtons[2]], [1270,buttons.Jump], [1300,slotButtons[1]],
  ])
  while (!run.dead && run.tick<2000) step(run,taps.get(run.tick))
  assert.deepEqual(run.ready,['Flight',undefined,undefined])
  const tape=record(run,'Sky')
  assert.ok(verify(tape))
  const ghost=start(tape.seed)
  while(ghost.tick<tape.ticks && !ghost.dead) playTick(ghost,tape)
  assert.deepEqual(ghost,run)
})
