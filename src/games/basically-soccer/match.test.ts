import {test} from 'node:test'
import assert from 'node:assert/strict'
import {board,scored,type Attempt,project,initial,outcome,duration} from './match.ts'

test('the correct lane saves high and low shots, missing a dive gives a goal',()=>{
  for(let target=0;target<6;target++){
    for(const dive of [null,0,1,2]) assert.equal(scored({target,dive}),target%3!==dive)
  }
})

test('each side gets five shots even if the other team has already won',()=>{
  const history:Attempt[]=[]
  for(let i=0;i<10;i++){
    const b=board(history)
    assert.equal(b.over,false)
    assert.equal(b.kicker,i<5?0:1)
    history.push({target:3,dive:i<5?1:0})
  }
  assert.deepEqual(board(history).scores,[5,0])
  assert.equal(board(history).over,true)
})

test('projection follows the kick from the spot to the reticle with a curved mid-flight path',()=>{
  assert.deepEqual(project(initial,0),{x:360,y:428,r:42,ground:470})
  const end=project(initial,1)
  assert.equal(end.x,initial.x)
  assert.equal(end.y,initial.y)
  const bend={...initial,spin:-1}
  assert.ok(project(bend,.5).x<project(initial,.5).x)
  assert.deepEqual(project(bend,1),end)
  assert.equal(scored(outcome(bend,2)),false)
})

test('hard shots travel faster and can go over the bar, low shots stay on the pitch',()=>{
  const fast={...initial,power:100,y:155}
  assert.ok(duration(fast)<duration(initial))
  assert.equal(scored(outcome(fast,null)),false)
  assert.equal(scored(outcome({...fast,power:65},null)),true)
  assert.equal(project({...initial,power:25,y:300},1).y,309)
})
