import {test} from 'node:test'
import assert from 'node:assert/strict'
import {duration,overlaps,position} from './catching.ts'

test('dragging must line up horizontally and vertically with the drop',()=>{
  const bin=position(67,60)
  assert.equal(overlaps(bin,{x:66,y:40}),false)
  assert.equal(overlaps(bin,{x:50,y:54}),false)
  assert.equal(overlaps(bin,{x:65,y:52}),true)
  assert.equal(overlaps(bin,{x:66,y:70}),false)
  assert.deepEqual(position(-20,110),{x:14,y:74})
})
test('drops speed up as more items are caught',()=>{
  assert.ok(duration(0)===3600)
  for(let i=1;i<6;i++)assert.ok(duration(i)<duration(i-1))
  assert.ok(duration(5)>=2600)
})
