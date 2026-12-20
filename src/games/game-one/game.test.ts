import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, play, buy, winner, damage, turnsUntilPower, special, opponent, waitingFor } from './game.ts'
import type { Game, Side } from './game.ts'

const funded = { ...initial, purple: { ...initial.purple, diamonds: 30 } }

function knockOut(game: Game, side: Side, indices: number[]): Game {
  const units = game[side].units.map((unit, i) => indices.includes(i) ? { ...unit, hp: 0 } : unit)
  return { ...game, [side]: { ...game[side], units } }
}

test('every fighter rolls once for diamonds and deals base damage on turn one', () => {
  for (const active of ['purple', 'red'] as const) {
    const start = { ...initial, active }
    start[active].units.forEach((unit, fighter) => {
      const allies = start[active].units
      const ready = knockOut(start, active, allies.flatMap((_, i) => i === fighter ? [] : [i]))
      const duel = knockOut(ready, opponent(active), [0, 1, 3, 4])
      const hit = { mini: 2, middle: 3, boss: 10 }[unit.rank]
      if (unit.rank === 'mini') assert.equal(unit.hp, 6)
      assert.equal(damage(unit, start[active].turn), hit)
      for (const [sample, expected] of [[0, 1], [1/3, 2], [2/3, 3], [0.999, 3]]) {
        let rolls = 0
        const after = play(duel, { fighter }, 2, () => { rolls++; return sample })
        assert.equal(rolls, 1)
        assert.equal(after.lastHit, hit)
        assert.equal(after[opponent(active)].units[2].hp, 100 - hit)
        assert.equal(after[active].diamonds, expected)
      }
    })
  }
})

test('each team gets its special on turns 2 and 4, including after using an item', () => {
  const stocked = buy(funded, 'freezy')
  assert.equal(stocked.purple.turn, 1)
  const redTurn = play(stocked, { item: 'freezy' }, 0)
  assert.equal(redTurn.purple.turn, 2)
  assert.equal(redTurn.red.turn, 1)
  const second = play(redTurn, { fighter: 1 }, 4)
  assert.equal(play(second, { fighter: 0 }, 2), second)
  assert.equal(special(second.purple.units[0], second.purple.turn), 'distract')
  assert.equal(special(second.purple.units[4], second.purple.turn), 'jackpot')
  const hit = play(second, { fighter: 0 }, 0)
  assert.equal(hit.lastHit, 2)
  assert.equal(hit.red.units[0].distracted, true)
  assert.equal(special(hit.red.units[4], hit.red.turn), 'charge')
  const third = play(hit, { fighter: 4 }, 3, () => .5)
  assert.equal(third.lastHit, 4)
  assert.equal(third.red.diamonds, hit.red.diamonds + 2)
  const normal = play(third, { fighter: 0 }, 1)
  assert.equal(normal.red.units[1].distracted, false)
  const fourth = play(normal, { fighter: 4 }, 4)
  assert.equal(fourth.lastHit, 2)
  const again = play(fourth, { fighter: 0 }, 1)
  assert.equal(again.red.units[1].distracted, true)
  assert.equal(play(again, { fighter: 4 }, 0).lastHit, 4)
})

test('distraction follows only the target until its next attack, even during a charge', () => {
  const second = play(play(initial, { fighter: 3 }, 0), { fighter: 0 }, 3)
  const distracted = play(second, { fighter: 0 }, 4)
  assert.equal(distracted.red.units[4].hp, 4)
  assert.equal(special(distracted.red.units[4], distracted.red.turn), 'miss')
  assert.equal(damage(distracted.red.units[4], distracted.red.turn), 0)
  const miss = play(distracted, { fighter: 4 }, 0, () => 0)
  assert.equal(miss.lastHit, 0)
  assert.equal(miss.purple.units[0].hp, 6)
  assert.equal(miss.red.diamonds, distracted.red.diamonds + 1)
  assert.equal(miss.red.units[4].distracted, false)
  assert.equal(play(play(miss, { fighter: 3 }, 0), { fighter: 4 }, 0).lastHit, 2)

  const otherAttacks = play(distracted, { fighter: 1 }, 0)
  assert.equal(otherAttacks.lastHit, 2)
  assert.equal(otherAttacks.red.units[4].distracted, true)
  assert.equal(play(play(otherAttacks, { fighter: 3 }, 4), { fighter: 4 }, 0).lastHit, 0)
})

test('a Freezy reduces a horn charge from four to two and a knockout clears distraction', () => {
  const second = play(play(funded, { fighter: 3 }, 4), { fighter: 4 }, 4)
  const frozen = play(buy(second, 'freezy'), { item: 'freezy' }, 4)
  assert.equal(damage(frozen.red.units[4], frozen.red.turn), 2)
  assert.equal(play(frozen, { fighter: 4 }, 4).lastHit, 2)
  const distracted = play(second, { fighter: 0 }, 4)
  const reply = play(distracted, { fighter: 1 }, 4)
  const knockedOut = play(reply, { fighter: 3 }, 4)
  assert.equal(knockedOut.red.units[4].hp, 0)
  assert.equal(knockedOut.red.units[4].distracted, false)
  assert.equal(special(knockedOut.red.units[4], 4), null)
})

test('Freezy gives no diamonds and blocks the next minion attack without changing its reward', () => {
  const frozen = play(buy(funded, 'freezy'), { item: 'freezy' }, 0, () => assert.fail('unexpected roll'))
  assert.equal(damage(frozen.red.units[0], frozen.red.turn), 0)
  for (const [sample, reward] of [[0, 1], [0.5, 2], [0.99, 3]]) {
    const after = play(frozen, { fighter: 0 }, 0, () => sample)
    assert.equal(after.lastHit, 0)
    assert.equal(after.purple.units[0].hp, 6)
    assert.equal(damage(after.red.units[0], after.red.turn), 3)
    assert.equal(after.red.diamonds, reward)
  }
})

test('each player keeps their own random attack rewards', () => {
  const redTurn = play(initial, { fighter: 0 }, 0, () => 0)
  assert.equal(redTurn.active, 'red')
  assert.equal(redTurn.red.units[0].hp, 4)
  assert.deepEqual(redTurn.purple.units, initial.purple.units)
  assert.equal(redTurn.purple.diamonds, 1)
  assert.equal(redTurn.red.diamonds, 0)
  const purpleTurn = play(redTurn, { fighter: 4 }, 0, () => 0.9)
  assert.equal(purpleTurn.active, 'purple')
  assert.equal(purpleTurn.purple.units[0].hp, 4)
  assert.equal(purpleTurn.purple.diamonds, 1)
  assert.equal(purpleTurn.red.diamonds, 3)
})

for (const side of ['purple', 'red'] as const) {
  test(`${side} unlocks fighters as its own minions and mini boss fall`, () => {
    const other = opponent(side)
    const middle = side === 'purple' ? 1 : 3
    const minions = side === 'purple' ? [0, 3, 4] : [0, 1, 4]
    const start = { ...initial, active: side }
    assert.equal(play(start, { fighter: middle }, 0), start)
    assert.equal(play(start, { fighter: 2 }, 0), start)
    const lastMinion = knockOut(start, side, minions.slice(0, 2))
    assert.equal(play(lastMinion, { fighter: middle }, 0), lastMinion)
    const unlocked = knockOut(start, side, minions)
    assert.equal(play(unlocked, { fighter: 2 }, 0), unlocked)
    const next = play(unlocked, { fighter: middle }, 0)
    assert.equal(next[other].units[0].hp, 3)
    assert.equal(play(next, { fighter: 2 }, middle), next)
    const boss = knockOut(unlocked, side, [middle])
    const duel = knockOut(boss, other, [0, 1, 3, 4])
    assert.equal(play(duel, { fighter: 2 }, 2)[other].units[2].hp, 90)
  })

  test(`${side} shields stop fighters and all items without consuming a turn or item`, () => {
    const other = opponent(side)
    const middle = side === 'purple' ? 1 : 3
    const start: Game = { ...initial, active: other, [other]: { ...initial[other], diamonds: 40 } }
    for (const target of [middle, 2]) {
      assert.equal(play(start, { fighter: 0 }, target), start)
      for (const item of ['freezy', 'bomb', 'dynamite', 'nuke'] as const) {
        const stocked = buy(start, item)
        assert.equal(stocked[other].inventory[item], 1)
        assert.equal(play(stocked, { item }, target), stocked)
      }
    }
    const minionsOut = knockOut(start, side, [0, 1, 3, 4].filter(i => i !== middle))
    assert.equal(play(minionsOut, { fighter: 0 }, 2), minionsOut)
    const bossOnly = play(buy(minionsOut, 'dynamite'), { item: 'dynamite' }, middle)
    assert.equal(bossOnly[side].units[middle].hp, 0)
    assert.equal(bossOnly.active, side)
    const reply = play(bossOnly, { fighter: 2 }, 0)
    // Red's fifth fighter charges on its second turn.
    assert.equal(play(reply, { fighter: 4 }, 2, () => 0.5)[side].units[2].hp, other === 'red' ? 96 : 98)
  })
}

test('defeated fighters cannot attack or award more diamonds', () => {
  const bomb = play(buy(funded, 'bomb'), { item: 'bomb' }, 0, () => 0)
  assert.equal(bomb.red.units[0].hp, 1)
  assert.equal(bomb.purple.diamonds, 26)
  const reply = play(bomb, { fighter: 1 }, 0)
  const game = play(reply, { fighter: 0 }, 0, () => 0.9)
  assert.equal(game.red.units[0].hp, 0)
  assert.equal(game.purple.diamonds, 34)
  assert.equal(play(game, { fighter: 0 }, 0), game)
  const next = play(game, { fighter: 1 }, 0)
  assert.equal(play(next, { fighter: 0 }, 0), next)
})

test('each player can stock up, save and use only their own items', () => {
  assert.equal(buy(initial, 'bomb'), initial)
  const stocked = buy(buy(funded, 'bomb'), 'bomb')
  assert.equal(stocked.purple.inventory.bomb, 2)
  assert.equal(stocked.purple.diamonds, 20)
  const redTurn = play(stocked, { fighter: 0 }, 0)
  assert.equal(play(redTurn, { item: 'bomb' }, 0), redTurn)
  const red = buy({ ...redTurn, red: { ...redTurn.red, diamonds: 6 } }, 'bomb')
  assert.equal(red.red.inventory.bomb, 1)
  assert.equal(red.red.diamonds, 1)
  const purple = play(red, { fighter: 1 }, 0)
  const after = play(purple, { item: 'bomb' }, 0)
  assert.equal(after.purple.inventory.bomb, 1)
  assert.equal(after.red.inventory.bomb, 1)
  assert.equal(initial.purple.inventory.bomb, 0)
})

test('damaging items earn random diamonds, consume one item and end the turn', () => {
  for (const item of ['bomb', 'dynamite', 'nuke'] as const) {
    const amount = { bomb: 5, dynamite: 10, nuke: 15 }[item]
    const bossOnly = knockOut(funded, 'red', [0, 1, 3, 4])
    const game = play(buy(bossOnly, item), { item }, 2, () => 0.5)
    assert.equal(game.purple.diamonds, 30 - amount + 2)
    assert.equal(game.red.units[2].hp, 100 - amount)
    assert.equal(game.active, 'red')
    assert.equal(game.purple.inventory[item], 0)
    assert.equal(play(game, { fighter: 2 }, 0).purple.units[0].hp, 0)
  }
})

test('one Freezy takes 2 off the next hit and never heals', () => {
  for (const [fighter, hit] of [[0, 0], [2, 8], [3, 1]]) {
    const freeze = { item: 'freezy' } as const
    const ready = knockOut(funded, 'red', [0, 1, 3, 4].filter(i => i !== fighter))
    const game = play(buy(buy(ready, 'freezy'), 'freezy'), freeze, fighter)
    assert.equal(game.purple.diamonds, 26)
    assert.equal(game.active, 'red')
    const after = play(game, { fighter }, 0, () => 0.5)
    assert.equal(after.lastHit, hit)
    assert.equal(after.purple.units[0].hp, Math.max(0, 6 - hit))
    assert.equal(after.red.units[fighter].freezies, 0)
    assert.equal(after.red.diamonds, hit >= 6 ? 7 : 2)
    assert.equal(after.purple.inventory.freezy, 1)
  }
})

const double = { item: 'freezy', double: true } as const

test('two Freezies in one move cut a boss hit from 10 to 6 and pass the turn', () => {
  const boss = knockOut(funded, 'red', [0, 1, 3, 4])
  const duel = knockOut(boss, 'purple', [0, 1, 3, 4])
  const one = buy(duel, 'freezy')
  assert.equal(play(one, double, 2), one)
  const stocked = buy(buy(one, 'freezy'), 'freezy')
  const twice = play(stocked, double, 2)
  assert.equal(twice.active, 'red')
  assert.equal(damage(twice.red.units[2], twice.red.turn), 6)
  assert.equal(twice.purple.inventory.freezy, 1)
  const after = play(twice, { fighter: 2 }, 2)
  assert.equal(after.purple.units[2].hp, 94)
  assert.equal(after.red.units[2].freezies, 0)
  assert.equal(damage(after.red.units[2], after.red.turn), 10)
})

test('Freezies stack over separate turns up to two and never go below zero', () => {
  const freeze = { item: 'freezy' } as const
  const stocked = buy(buy(buy(funded, 'freezy'), 'freezy'), 'freezy')
  const once = play(stocked, freeze, 0)
  const next = play(once, { fighter: 1 }, 0, () => 0.5)
  assert.equal(play(next, double, 0), next)
  const twice = play(next, freeze, 0)
  const reply = play(twice, { fighter: 1 }, 0, () => 0.5)
  assert.equal(reply.red.units[0].freezies, 2)
  assert.equal(damage(reply.red.units[0], reply.red.turn), 0)
  assert.equal(play(reply, freeze, 0), reply)
  assert.equal(reply.purple.inventory.freezy, 1)
  const after = play(play(reply, { fighter: 0 }, 0), { fighter: 0 }, 0)
  assert.equal(after.purple.units[0].hp, 2)
  assert.equal(damage(after.red.units[0], after.red.turn), 3)
})

test('both teams can play through all ranks to victory and collect each bonus', () => {
  for (const side of ['red', 'purple'] as const) {
    let game = { ...initial, active: side }
    for (let turn = 0; turn < 60 && !winner(game); turn++) {
      const units = game[game.active].units
      const fighter = units.findIndex(u => u.hp && !waitingFor(u, units))
      const rivals = game[opponent(game.active)].units
      const target = rivals.findIndex(u => u.hp && !waitingFor(u, rivals))
      const after = play(game, { fighter }, target, () => 0.5)
      assert.notEqual(after, game)
      game = after
    }
    const victor = opponent(side)
    assert.equal(winner(game), victor)
    assert.equal(game[victor].diamonds, victor === 'purple' ? 76 : 77)
    assert.equal(buy(game, 'nuke'), game)
    assert.equal(play(game, { fighter: 2 }, 2), game)
  }
})

test('all ten fighters get distinct powers on their team’s rank schedule', () => {
  const seen=new Set()
  for (const u of [...initial.purple.units,...initial.red.units]) {
    const interval={mini:2,middle:3,boss:4}[u.rank]
    for (let turn=1;turn<=12;turn++) {
      const power=special(u,turn)
      if (turn%interval) assert.equal(power,null)
      else { assert.ok(power); seen.add(power) }
    }
    assert.equal(special({...u,hp:0},interval),null)
    assert.equal(special({...u,distracted:true},interval),'miss')
  }
  assert.equal(seen.size,10)
})

function powered(side:Side, fighter:number, hp?:number) {
  const other=opponent(side)
  const game=structuredClone(initial)
  game.active=side
  const unit=game[side].units[fighter]
  game[side].turn=unit.interval
  game[side].units.forEach(u=>{if(u!==unit)u.hp=0})
  unit.hp=hp??unit.hp
  game[other].diamonds=1
  return knockOut(game,other,[0,1,3,4])
}

test('Frost deals four and adds one Freezy without going past two',()=>{
  const g=powered('purple',3)
  for(const n of [0,1,2]){
    g.red.units[2].freezies=n
    const hit=play(g,{fighter:3},2)
    assert.equal(hit.lastHit,4)
    assert.equal(hit.red.units[2].freezies,Math.min(2,n+1))
  }
})

test('Jackpot, Flash and Sneak respect the normal roll and available diamonds',()=>{
  const jackpot=play(powered('purple',4),{fighter:4},2,()=>0)
  assert.equal(jackpot.purple.diamonds,4)
  const flash=play(powered('red',0),{fighter:0},2,()=>0)
  assert.equal(flash.red.diamonds,2)
  assert.equal(flash.lastHit,3)
  for(const amount of [0,1,5]){
    const game=powered('red',1)
    game.purple.diamonds=amount
    const after=play(game,{fighter:1},2,()=>0)
    assert.equal(after.red.diamonds,1+Math.min(amount,2))
    assert.equal(after.purple.diamonds,Math.max(0,amount-2))
  }
})

test('mini bosses and bosses hit and heal without exceeding full life',()=>{
  for(const [i,power,heal] of [[1,3,2],[2,15,3]]){
    const hit=play(powered('purple',i,4),{fighter:i},2)
    assert.equal(hit.lastHit,power)
    assert.equal(hit.purple.units[i].hp,4+heal)
    const full=play(powered('purple',i),{fighter:i},2)
    assert.equal(full.purple.units[i].hp,initial.purple.units[i].life)
  }
  assert.equal(play(powered('red',3),{fighter:3},2).lastHit,6)
  const g=powered('red',2)
  assert.equal(play(g,{fighter:2},2).lastHit,18)
  g.red.units[2].freezies=2
  assert.equal(play(g,{fighter:2},2).lastHit,14)
})

test('power countdown matches each team’s own turns and resets after a power turn', () => {
  for (const unit of initial.purple.units) {
    for (let turn = 1; turn <= 12; turn++) {
      const left = turnsUntilPower(unit, turn)
      assert.ok(left >= 0 && left < unit.interval)
      assert.ok(special(unit, turn + left))
      assert.equal(left === 0, !!special(unit, turn))
    }
  }
  const game = play(initial, {fighter:0}, 0)
  assert.equal(turnsUntilPower(game.purple.units[0], game.purple.turn), 0)
  assert.equal(turnsUntilPower(game.red.units[0], game.red.turn), 1)
})
