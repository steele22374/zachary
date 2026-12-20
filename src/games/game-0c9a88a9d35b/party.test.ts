import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance, clock, fresh, tap, togglePause, tricks, windowFor} from './party.ts'

function start(){
  const g=fresh()
  for(let i=0;i<6;i++)tap(g,0,0)
  advance(g,600)
  return g
}
test('refill launches once and extra pizza taps do not cause a penalty',()=>{
  const g=start()
  assert.equal(g.slices,3)
  assert.equal(g.mode,'jump')
  assert.ok(g.target>1)
  assert.equal(g.misses,0)
})
test('successive targets get faster and keep bouncing even through late tricks',()=>{
  const g=start()
  let previous=Infinity
  for(let i=0;i<45;i++){
    const deadline=g.deadline
    const now=(deadline-.01)*1000
    assert.ok(g.target&&g.target!==g.from)
    assert.ok(windowFor(i)<=previous)
    previous=windowFor(i)
    const points=g.score
    tap(g,g.target,now)
    assert.equal(g.score-points,100+i*50)
    tap(g,1,now+5)
    assert.equal(g.combo,i+1)
    assert.ok(g.spin>0&&tricks[g.move])
    advance(g,now+401)
    assert.equal(g.mode,'jump')
    assert.equal(g.spin,0)
    assert.equal(g.slices,3)
  }
  assert.equal(g.best,45)
  assert.equal(g.misses,0)
})
test('wrong pad breaks the streak, keeps points and requires a refill',()=>{
  const g=start()
  tap(g,g.target,700)
  advance(g,1200)
  tap(g,g.from,1210)
  assert.equal(g.mode,'run')
  advance(g,2100)
  assert.equal(g.mode,'table')
  assert.equal(g.slices,0)
  assert.equal(g.best,1)
  assert.equal(g.score,100)
  assert.equal(g.combo,0)
  for(let i=0;i<3;i++)tap(g,0,2200)
  advance(g,2800)
  assert.equal(g.mode,'jump')
  assert.equal(g.misses,1)
  assert.equal(g.started,0)
})
test('late taps cannot score, and the two minute timer continues through misses',()=>{
  const g=start()
  tap(g,g.target,2600)
  assert.equal(g.misses,1)
  assert.equal(g.score,0)
  advance(g,60000)
  assert.equal(g.mode,'table')
  assert.equal(clock(g.elapsed),'3:00')
  advance(g,119999)
  assert.equal(clock(g.elapsed),'3:59')
  tap(g,0,120000)
  assert.equal(clock(g.elapsed),'4:00')
  assert.equal(g.mode,'over')
})

test('only the pizza station lets you pause and resume a partial refill',()=>{
  const g=start()
  togglePause(g,700)
  assert.equal(g.pausedAt,-1)
  tap(g,g.target,800)
  advance(g,4000)
  tap(g,0,4100)
  togglePause(g,4500)
  tap(g,0,9000)
  advance(g,150000)
  assert.equal(g.elapsed,4.5)
  assert.equal(g.slices,1)
  assert.equal(g.score,100)
  togglePause(g,150000)
  advance(g,151000)
  assert.equal(g.elapsed,5.5)
  tap(g,0,151100)
  tap(g,0,151200)
  assert.equal(g.mode,'run')
})
