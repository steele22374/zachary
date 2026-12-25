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
