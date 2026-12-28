import {test} from 'node:test'
import assert from 'node:assert/strict'
import {board,scored,type Attempt} from './match.ts'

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
