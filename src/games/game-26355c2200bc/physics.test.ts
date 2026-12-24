import { test } from 'node:test'
import assert from 'node:assert/strict'
import { duration, position, lanes, hit, shields } from './physics.ts'

test('every lane reaches the floor in every round without wedging against a wall',()=>{
  for(let round=0;round<10;round++)for(const lane of lanes){
    const path=(t:number)=>position(lane,t,round)
    assert.equal(path(1).y,444,`lane ${lane+1}, round ${round+1}`)
    assert.ok(duration(lane,round)<6000)
    for(let i=0;i<=100;i++){
      const {x,y}=path(i/100)
      assert.ok(x>=32&&x<=468&&y<=444)
    }
  }
})
test('the laser hits across a clear row and a ramp protects a ball behind it',()=>{
  const shot={lane:0,t:0,y:0,misses:[]}
  for(const y of [shields(0)[0].y,205]){
    let t=0
    while(t<1&&position(0,t,0).y<y)t+=.001
    assert.equal(hit({...shot,t,y},0),y===205)
  }
})
