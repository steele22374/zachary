import {test} from 'node:test'
import assert from 'node:assert/strict'
import {person,presents,toys} from './model.ts'
test('every person finds three different toys, one in each place, including shared wishes',()=>{
 for(let n=1;n<=8;n++){
  const family=Array.from({length:n},(_,i)=>({...person(i),wish:[0,0,-1,35,12,18,-1,7][i]}))
  const gifts=presents(family)
  assert.equal(gifts.length,3*n)
  family.forEach((p,i)=>{
   const mine=gifts.filter(g=>g.owner===i)
   assert.deepEqual(mine.map(g=>g.spot).sort(),[0,1,2])
   assert.equal(new Set(mine.map(g=>g.toy)).size,3)
   assert.ok(mine.every(g=>toys[g.toy]&&!g.opened))
   if(p.wish>=0)assert.ok(mine.some(g=>g.toy===p.wish))
  })
 }
})
