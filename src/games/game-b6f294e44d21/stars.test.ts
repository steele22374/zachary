import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shapes, locations, trails, clamp, emptySky, drawSky} from './stars.ts'

test('every group fits into the visible sky when centered, even at the edges',()=>{
  assert.equal(locations.length,5)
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

test('five different patterns per sky with matching trace data and fresh progress',()=>{
  assert.equal(shapes.length,25)
  assert.equal(new Set(shapes.map(s=>s.name)).size,25)
  assert.equal(emptySky().length,5)
  for(let i=0;i<shapes.length;i++){
    const round=drawSky(()=> (i+.5)/shapes.length)
    assert.equal(round.shapes[0],shapes[i])
    assert.equal(round.shapes.length,5)
    assert.equal(new Set(round.shapes).size,5)
    round.shapes.forEach((s,j)=>assert.equal(round.trails[j],trails[shapes.indexOf(s)]))
  }
})

test('all patterns are connected and stars have separate tap targets',()=>{
  shapes.forEach(({name,stars},i)=>{
    const reached=new Set([0])
    for(let pass=0;pass<stars.length;pass++) for(const [a,b] of trails[i]){
      if(reached.has(a)||reached.has(b)){reached.add(a);reached.add(b)}
    }
    assert.equal(reached.size,stars.length,name)
    stars.forEach(([x,y],j)=>{
      for(const [a,b] of stars.slice(0,j))assert.ok(Math.hypot(x-a,y-b)>=60,name)
    })
  })
})
