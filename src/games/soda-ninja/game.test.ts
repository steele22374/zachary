import {test} from 'node:test'
import assert from 'node:assert/strict'
import {launch,reward,sliced} from './game.ts'

test('fast swipes cut between events but standing taps miss',()=>{
  const can={x:100,y:100,angle:0}
  assert.ok(sliced({x:0,y:100},{x:500,y:100},can,30))
  assert.ok(!sliced(can,can,can,30))
  assert.ok(!sliced({x:0,y:0},{x:10,y:10},can,30))
  assert.ok(!sliced({x:130,y:0},{x:130,y:200},can,30))
  assert.ok(sliced({x:130,y:0},{x:130,y:200},{...can,angle:Math.PI/2},30))
})
test('cans crest inside the play area then fall back offscreen',()=>{
  for(const height of [240,640,1024]){
    const {vy,gravity}=launch(height,45,80,1.6)
    const y=(t:number)=>height+45+vy*t+gravity*t*t/2
    assert.ok(Math.abs(y(.8)-80)<.001)
    assert.ok(y(1.6)>height)
  }
})
test('gold is worth five regular cans, streaks cap at five',()=>{
  assert.equal(reward(false,1),10)
  assert.equal(reward(true,3),150)
  assert.equal(reward(false,12),50)
})

import {lineup,scoreSlice,CASH,CHIPS,BOTTLE,POPCORN,GOLD} from './game.ts'
test('first five waves teach every snack and never send cash alone',()=>{
  const draw=(n:number)=>lineup(n,1,()=>.42)
  const items=[0,1,2,3,4].flatMap(draw)
  for(const item of [CHIPS,BOTTLE,POPCORN,GOLD,CASH])assert.ok(items.includes(item))
  for(let i=0;i<50;i++){
    const wave=draw(i)
    assert.ok(wave.some(item=>item!==CASH))
    assert.ok(wave.filter(item=>item===CASH).length<=1)
  }
})
test('cash costs up to 50 and breaks a combo, snacks resume at 1x',()=>{
  assert.deepEqual(scoreSlice(CASH,125,6,.2),{score:75,chain:0})
  assert.deepEqual(scoreSlice(CASH,15,4,.1),{score:0,chain:0})
  assert.deepEqual(scoreSlice(CHIPS,75,0,.1),{score:85,chain:1})
  assert.deepEqual(scoreSlice(BOTTLE,85,1,.1),{score:105,chain:2})
  assert.deepEqual(scoreSlice(POPCORN,105,2,.6),{score:115,chain:1})
})
