import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pages} from './pages.ts'
import {region,same,width,height} from './paint.ts'

test('gallery has unique titles and artwork in six collections',()=>{
  assert.equal(pages.length,48)
  for(const field of ['name','src'] as const)assert.equal(new Set(pages.map(p=>p[field])).size,48)
  assert.equal(new Set(pages.map(p=>p.category)).size,6)
  for(const p of pages)assert.doesNotMatch(p.src,/undefined|NaN/)
})
test('locking a stroke respects corners, walls and edges without row wrap',()=>{
  const wall=new Uint8Array([0,1,0,1,0,0,0,1,0])
  assert.deepEqual([...region(3,3,0,wall)],[1,0,0,0,0,0,0,0,0])
  assert.deepEqual([...region(3,3,2,wall)],[0,0,1,0,1,1,0,0,1])
  assert.equal(region(3,3,1,wall).some(Boolean),false)
})
test('free fill matches contiguous paint, locked fill covers all shades inside its boundary',()=>{
  const pixels=new Uint32Array([1,2,1,1,2,1])
  assert.deepEqual([...region(3,2,0,undefined,pixels)],[1,0,0,1,0,0])
  assert.deepEqual([...region(3,2,0,new Uint8Array([0,0,1,0,0,1]))],[1,1,0,1,1,0])
  assert.ok(region(width,height,0).every(Boolean))
})
test('picture identity includes visible lines and artwork but ignores brush constraints',()=>{
  const p={page:'Kitten',paint:'one',preview:'a',show:true,lock:true}
  assert.ok(same(p,{...p,lock:false}))
  assert.ok(!same(p,{...p,show:false}))
  assert.ok(!same(p,{...p,paint:'two'}))
})
