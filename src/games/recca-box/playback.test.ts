import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stories} from './stories.ts'
import {timings} from './timing.ts'
import {indexAt,clock} from './playback.ts'

test('all five friends have four narrated pages and ordered sing-along captions',()=>{
 assert.equal(new Set(stories.map(s=>s.id)).size,5)
 for(const s of stories){
   const starts=timings[s.id]
   assert.equal(starts.length,4)
   assert.equal(starts.length,s.pages.length)
   assert.equal(starts[0],0)
   starts.forEach((at,i)=>{
     assert.equal(indexAt(starts,at),i)
     assert.equal(indexAt(starts,at-.01),Math.max(i-1,0))
   })
   assert.ok(s.lines.length>10)
   s.lines.forEach(({at,line},i)=>{
     assert.ok(line.trim()&&!line.includes('['))
     assert.ok(at>(s.lines[i-1]?.at??-1))
   })
 }
})
test('player keeps a valid clock during loading and at page boundaries',()=>{
 assert.equal(clock(NaN),'0:00')
 assert.equal(clock(61.6),'1:01')
 assert.equal(indexAt([0,12,27,40],60),3)
})
