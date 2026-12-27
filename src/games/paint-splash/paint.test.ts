import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pages} from './pages.ts'
import {region,same,width,height} from './paint.ts'

test('gallery has unique titles and artwork in seven collections',()=>{
  assert.equal(pages.length,72)
  for(const field of ['name','src'] as const)assert.equal(new Set(pages.map(p=>p[field])).size,72)
  assert.equal(new Set(pages.map(p=>p.category)).size,7)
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

import {sheetSettings,tapTarget} from './paint.ts'
import {allPages} from './pages.ts'

test('a hidden or missing guide never retains a lock, including in old pictures',()=>{
  assert.deepEqual(sheetSettings('',true,true),{page:'',show:false,lock:false})
  assert.deepEqual(sheetSettings('Kitten',false,true),{page:'Kitten',show:false,lock:false})
  assert.equal(sheetSettings('Kitten',true,false).lock,false)
  assert.equal(sheetSettings('Kitten').lock,true)
})
test('tap fill snaps to a nearby colorable pixel, including at the canvas edge',()=>{
  const lines=new Uint8Array([1,1,0,0,1,1,1,1,1])
  assert.equal(tapTarget(3,3,2,lines),2)
  assert.equal(tapTarget(3,3,0,lines),3)
  assert.equal(tapTarget(3,3,5,lines),2)
  assert.equal(tapTarget(3,3,1,new Uint8Array(9).fill(1)),-1)
})
test('old pictures still have their templates, even when retired from the gallery',()=>{
  assert.equal(allPages.length,96)
  assert.equal(new Set(allPages.map(p=>p.name)).size,96)
  assert.ok(allPages.some(p=>p.name==='Puppy'))
})

import {fit,zoom} from './paint.ts'
test('pinch preserves the focal point and pan keeps the page in reach',()=>{
  const size={x:500,y:400}
  const p={x:100,y:50}
  const enlarged=zoom(fit,2,p,p,size,size)
  assert.deepEqual(enlarged,{scale:2,x:-100,y:-50})
  assert.deepEqual(zoom(enlarged,2,p,{x:900,y:800},size,size),{scale:2,x:250,y:200})
  assert.deepEqual(zoom(enlarged,.6,p,p,size,size),fit)
  assert.equal(zoom(fit,12,p,p,size,size).scale,6)
})

import {isStamp,stamps,tools} from './paint.ts'
test('fashion gallery includes 24 distinct tappable designs and six stamp shapes',()=>{
  const outfits=pages.filter(p=>p.category==='Fashion')
  assert.equal(outfits.length,24)
  for(const name of ['Heart T-shirt','Cargo pants','Party dress','Roller skate']){
    assert.ok(outfits.some(p=>p.name===name))
  }
  assert.equal(new Set(Object.values(stamps)).size,6)
  assert.ok(isStamp('Bow'))
  assert.ok(tools.every(t=>!isStamp(t)))
})
