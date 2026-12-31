import test from 'node:test'
import assert from 'node:assert/strict'
import {sizes,shape,sides,fits,readBook,edge,shuffle,names} from './puzzle.ts'

test('each jigsaw has flat boundaries, matching tabs and one correct slot per piece',()=>{
 assert.equal(names.length,20)
 for(const n of sizes){
   const ids=Array.from({length:n*n},(_,i)=>i)
   assert.equal(ids.filter(i=>edge(i,n)).length,4*n-4)
   assert.deepEqual(shuffle(ids).sort((a,b)=>a-b),ids)
   for(const i of ids){
     const [top,right,bottom,left]=sides(i,n)
     assert.equal(top,i<n?0:-sides(i-n,n)[2])
     assert.equal(left,i%n===0?0:-sides(i-1,n)[1])
     assert.equal(right===0,i%n===n-1)
     assert.equal(bottom===0,i>=n*(n-1))
     assert.ok(!shape(i,n).includes('NaN'))
     for(const j of ids)assert.equal(fits(i,n,(j%n+.5)/n,(Math.floor(j/n)+.5)/n),i===j)
   }
 }
})
test('restoring a puzzle ignores damaged and duplicate placements',()=>{
 assert.deepEqual(readBook('oops'),{})
 assert.deepEqual(readBook('{"0-2":[1,1,0,4,-1,"3"],"1-99":[4]}'),{'0-2':[1,0]})
})
test('picture book progress is distinct by game, snapshot and difficulty',()=>{
 const saved={'pet123-2':[1],'paint123-2':[2],'snow123-3':[8],'house123-3':[0],'pet123-6':[18],'pet234-2':[0]}
 assert.deepEqual(readBook(JSON.stringify({...saved,'missing123-4':[1],'paint0-4':[2],'pet123-3-bad':[7]})),saved)
})
