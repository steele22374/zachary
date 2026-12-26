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
test('a missed jump drops you back to your flag without losing or farming stars',()=>{
  const s=begin({flag:5,stars:[]})
  assert.equal(leap(s,pad(6,flight).x),'land')
  assert.equal(leap(s,390),'miss')
  restart(s)
  assert.equal(s.level,5)
  assert.equal(s.mode,'ready')
  leap(s,pad(6,flight).x)
  assert.deepEqual(s.stars,[6])
})
test('spikes only hurt on landing and drones can be avoided by waiting',()=>{
  const s=begin({flag:0,stars:[]})
  for(let i=1;i<=3;i++)leap(s,pad(i,0).x)
  const aim=pad(4,0).thorn!
  assert.equal(leap({...s},aim),'spikes')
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

