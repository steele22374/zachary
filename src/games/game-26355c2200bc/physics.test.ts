import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bounce,create,fire,rail,rules,tick,trace,wave} from './physics.ts'
function setup(w=400){
  const s=create(w)
  tick(s,0)
  Object.assign(s.balls[0],{x:w*.42,y:210})
  return s
}
test('mirror markers reflect through the ball on both edges at any aspect ratio',()=>{
  for(const w of [340,520,960])for(const x of [rail,w-rail]){
    const s=setup(w)
    const y=bounce(w,x,s.balls[0])
    assert.equal(trace(w,{x,y})[1].x,x)
    assert.equal(fire(s,{x,y}),1)
    assert.equal(s.score,rules.bank)
    assert.equal(s.banks,1)
  }
})
test('direct hit and power-ups score once per ball',()=>{
  const s=setup()
  assert.equal(fire(s,s.balls[0]),1)
  assert.equal(s.score,10)
  s.balls.push({id:2,x:200,y:125,vx:0,vy:50,kind:'bolt'},{id:3,x:60,y:99,vx:0,vy:50,kind:'ice'})
  assert.equal(fire(s,s.balls[0]),2)
  assert.ok(s.slow>0)
  assert.equal(s.balls.length,0)
})
test('triple shot expires, missed balls reset streak and round ends',()=>{
  const s=setup()
  s.charge=rules.charge-1
  fire(s,s.balls[0])
  fire(s,{x:200,y:10})
  assert.equal(s.beams.length,3)
  for(let i=0;i<610;i++)tick(s,.1)
  assert.equal(s.burst,0)
  assert.equal(s.combo,0)
  assert.equal(s.time,60)
  assert.equal(wave(s),2)
  assert.equal(fire(s,{x:200,y:50}),undefined)
})
