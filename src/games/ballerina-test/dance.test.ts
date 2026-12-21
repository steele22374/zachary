import { test } from 'node:test'
import assert from 'node:assert/strict'
import { moves, nextMove, starter, position, judge, award } from './dance.ts'

test('meter reverses symmetrically, speeds up and stays playable',()=>{
  assert.deepEqual([0,775,1550,2325,3100].map(t=>position(t,1)),[0,50,100,50,0])
  assert.equal(position(375,50),50)
})
test('a matching picture wins on timing, even against a perfectly timed wrong move',()=>{
  assert.equal(judge(0,0,50),100)
  assert.equal(judge(1,0,50),0)
  assert.equal(judge(2,2,36),judge(2,2,64))
  assert.deepEqual(award([1,1],[judge(2,2,98),judge(3,2,50)]),[2,1])
})
test('only the best earns a star, both can tie, two misses earn nothing',()=>{
  assert.deepEqual(award([0,1],[84,97]),[0,2])
  assert.deepEqual(award([2,2],[80,80]),[3,3])
  assert.deepEqual(award([2,2],[0,0]),[2,2])
})

test('the closing dancer opens the next round',()=>{
  const order=[1,2,3,4].flatMap(round=>[starter(round),1-starter(round)])
  assert.deepEqual(order,[0,1,1,0,0,1,1,0])
})

test('the next dancer cannot copy either the cue or a mistaken tap',()=>{
  for(const cue of moves.keys()){
    for(const tap of moves.keys()){
      const next=nextMove(cue,tap)
      assert.ok(moves[next])
      assert.notEqual(next,cue)
      assert.notEqual(next,tap)
    }
  }
})
