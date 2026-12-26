import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,begin,checkpoint,flight,jump,pad,restart,restore,top,type State} from './climb.ts'

function leap(s:State,x:number){
  jump(s,x)
  for(let i=0;i<110&&s.mode==='jump';i++){
    const event=advance(s,1/120)
    if(event)return event
  }
}

test('all thirty stars can be collected by aiming and timing each jump',()=>{
  const s=begin(restore(null))
  for(let i=1;i<=top;i++){
    for(let wait=0;wait<45;wait++){
      const attempt={...s,stars:[...s.stars]}
      leap(attempt,pad(i,s.time+flight).x)
      if(attempt.level===i){Object.assign(s,attempt);break}
      for(let frame=0;frame<12;frame++)advance(s,1/120)
    }
    assert.equal(s.level,i)
    assert.equal(s.stars.length,i)
  }
  assert.equal(s.mode,'won')
})
test('a missed jump drops you back to your flag and lets you earn lost stars again',()=>{
  const s=begin({flag:5,stars:[]})
  assert.equal(leap(s,pad(6,flight).x),'land')
  assert.equal(leap(s,390),'miss')
  restart(s)
  assert.equal(s.level,5)
  assert.equal(s.mode,'ready')
  leap(s,pad(6,flight).x)
  assert.deepEqual(s.stars,[6])
})
test('spikes hurt on contact and drones can be avoided by waiting',()=>{
  const s=begin({flag:0,stars:[]})
  for(let i=1;i<=3;i++)leap(s,pad(i,0).x)
  const aim=pad(4,0).thorn!
  assert.equal(leap({...s,stars:[...s.stars]},aim),'spikes')
  assert.equal(leap(s,pad(4,0).x),'land')
  const outcomes=new Set<string|undefined>()
  for(let i=0;i<48;i++){
    const state=begin({flag:5,stars:[]})
    Object.assign(state,{time:i*.1,level:7,x:pad(7,0).x,y:770})
    outcomes.add(leap(state,pad(8,0).x))
  }
  assert.ok(outcomes.has('drone')&&outcomes.has('land'))
})
test('restores only safe flags and unique valid stars',()=>{
  assert.deepEqual(restore('bad'),{flag:0,stars:[]})
  assert.equal(restore('{"flag":12,"stars":[]}').flag,0)
  for(let i=0;i<top;i++){
    const data=restore(JSON.stringify({flag:checkpoint(i),stars:[3,3,0,31]}))
    assert.equal(begin(data).level,Math.floor(i/5)*5)
    assert.deepEqual(data.stars,[3])
  }
})

test('five seconds per ledge, then a single laser penalty and checkpoint restart',()=>{
  const s=begin({flag:5,stars:[1,2,3]})
  advance(s,5)
  assert.equal(s.mode,'ready')
  assert.equal(leap(s,pad(6,s.time+flight).x),'land')
  assert.equal(s.idle,0)
  advance(s,.05,5)
  assert.equal(advance(s,.01),'laser')
  advance(s,1)
  assert.deepEqual(s.stars,[1,2])
  restart(s)
  assert.equal(s.level,5)
  assert.equal(s.idle,0)
  assert.deepEqual(s.stars,[1,2])
})
test('tap distance and height control the initial jump angle',()=>{
  function sample(x:number,y:number){
    const s=begin(restore(null))
    jump(s,x,y)
    advance(s,flight/4)
    return s
  }
  assert.equal(sample(100,390).x,175)
  assert.equal(sample(300,390).x,225)
  assert.ok(sample(100,120).y>sample(100,390).y)
})
test('a spike touched before landing, a drone, or a miss costs up to two stars',()=>{
  const s=begin({flag:0,stars:[1,2,3]})
  Object.assign(s,{level:3,x:150,y:330})
  assert.equal(leap(s,pad(4,0).thorn!),'spikes')
  assert.ok(s.air<flight)
  assert.deepEqual(s.stars,[1])
  restart(s)
  assert.equal(leap(s,390),'miss')
  assert.deepEqual(s.stars,[])
  const d=begin({flag:5,stars:[2,3,4]})
  Object.assign(d,{level:7,x:126,y:770})
  for(let i=0;i<50;i++){
    const attempt={...d,stars:[...d.stars],time:i*.1}
    if(leap(attempt,222)==='drone'){
      assert.deepEqual(attempt.stars,[2])
      return
    }
  }
  assert.fail('Expected a patrol collision')
})
