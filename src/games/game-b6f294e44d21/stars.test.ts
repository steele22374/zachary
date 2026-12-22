import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shapes, locations, trails, clamp, emptySky} from './stars.ts'

test('every group fits into the visible sky when centered, even at the edges',()=>{
  assert.equal(locations.length,shapes.length)
  for(const [x,y] of locations){
    assert.ok(Math.abs(x-clamp(x-.5)-.5)<.13)
    assert.ok(Math.abs(y-clamp(y-.5)-.5)<.13)
  }
})

test('all stars can be traced and no connection needs to be counted twice',()=>{
  trails.forEach((edges,i)=>{
    assert.equal(new Set(edges.flat()).size,shapes[i].stars.length)
    assert.equal(new Set(edges.map(([a,b])=>[Math.min(a,b),Math.max(a,b)].join(','))).size,edges.length)
  })
})

test('a partial trace stays in its own group and replay clears it',()=>{
  const progress=emptySky()
  progress[2].push(0)
  assert.equal(progress.flat().length,1)
  assert.equal(emptySky().flat().length,0)
})
