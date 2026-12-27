import {test} from 'node:test'
import assert from 'node:assert/strict'
import {adjacent,clearTiles,empty,shuffleRemaining,deal,goal,hint,matches,swap} from './puzzle.ts'

test('swaps cannot wrap around a row or jump diagonally',()=>{
  assert.equal(adjacent(5,6),false)
  assert.equal(adjacent(0,7),false)
  assert.equal(adjacent(4,5),true)
  assert.equal(adjacent(2,8),true)
})
test('gaps never match and leftover singles clear with a long line',()=>{
  const board=Array<number>(36).fill(empty)
  for(const i of [2,7,8,9,14,30])board[i]=1
  for(const i of [3,16,19])board[i]=2
  assert.deepEqual(matches(board),new Set([2,7,8,9,14]))
  const cleared=clearTiles(board)
  assert.deepEqual(cleared.filter(n=>n!==empty),[2,2,2])
  assert.equal(matches(cleared).size,0)
  assert.equal(matches(shuffleRemaining(cleared)).size,3)
})
test('sparse boards reshuffle the same pieces into playable positions',()=>{
  const board=Array<number>(36).fill(empty)
  for(const i of [0,8,17])board[i]=3
  for(const i of [22,29,34])board[i]=2
  assert.equal(hint(board).length,0)
  const mixed=shuffleRemaining(board)
  assert.deepEqual([...mixed].sort(),[...board].sort())
  assert.ok(hint(mixed).length||matches(mixed).size)
})
test('clear a full picture with no refills or stranded tiles',()=>{
  for(let n=0;n<100;n++){
    let board=deal(),score=0
    assert.equal(matches(board).size,0)
    assert.ok(hint(board).length)
    for(let turn=0;score<goal&&turn<12;turn++){
      if(!matches(board).size){
        const [a,b]=hint(board)
        assert.ok(adjacent(a,b))
        assert.notEqual(board[a],empty)
        assert.notEqual(board[b],empty)
        board=swap(board,a,b)
      }
      const next=clearTiles(board)
      const points=next.filter((v,i)=>v!==board[i]).length*10
      assert.ok(points>=30)
      score+=points
      board=next
      if(score<goal&&!hint(board).length)board=shuffleRemaining(board)
    }
    assert.ok(board.every(n=>n===empty))
    assert.equal(score,goal)
  }
})
