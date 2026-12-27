import {test} from 'node:test'
import assert from 'node:assert/strict'
import {adjacent,collapse,deal,goal,hint,matches,size,swap} from './puzzle.ts'

test('swaps cannot wrap around a row or jump diagonally',()=>{
  assert.equal(adjacent(5,6),false)
  assert.equal(adjacent(0,7),false)
  assert.equal(adjacent(4,5),true)
  assert.equal(adjacent(2,8),true)
})
test('intersecting lines count the center only once and pieces settle in order',()=>{
  const board=Array.from({length:size*size},(_,i)=>i)
  for(const i of [2,7,8,9,14])board[i]=100
  const found=matches(board)
  assert.deepEqual(found,new Set([2,7,8,9,14]))
  const {next,fall}=collapse(board,found)
  assert.equal(next[7],1)
  assert.equal(fall[7],1)
  assert.equal(next[20],20)
  assert.equal(fall[2],3)
})
test('generated games start clean and can reach the goal using only legal hints',()=>{
  for(let n=0;n<50;n++){
    let board=deal(),score=0
    assert.equal(matches(board).size,0)
    for(let turn=0;score<goal&&turn<12;turn++){
      const [a,b]=hint(board)
      assert.ok(adjacent(a,b))
      board=swap(board,a,b)
      let found=matches(board)
      assert.ok(found.size>=3)
      while(found.size&&score<goal){
        score+=10*found.size
        board=collapse(board,found).next
        found=matches(board)
      }
      if(!hint(board).length)board=deal()
    }
    assert.ok(score>=goal)
  }
})
