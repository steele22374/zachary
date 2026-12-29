import {test} from 'node:test'
import assert from 'node:assert/strict'
import {aim,crew,districts,exits,home,pos,route,start,steer,tick,x,y,type Run} from './run.ts'

const frame=(s:Run)=>tick(s,1/120,()=>{})
function visit(s:Run,n:number){
  aim(s,x(n),y(n))
  for(let i=0;i<10000&&s.path.length;i++)frame(s)
  assert.equal(s.player.n,n)
}
test('all districts have connected routes, no dead ends and a playable finish',()=>{
  const maps=new Set<string>()
  for(const i of districts.keys()){
    const s=start(i,i)
    s.ghosts=[]
    maps.add([...s.tiles].join())
    for(const n of s.tiles){
      assert.ok(exits(s.tiles,n).length>=2)
      if(n!==home)assert.ok(route(s.tiles,home,n).length)
    }
    for(const n of s.berries)visit(s,n)
    if(s.phase==='play')visit(s,home)
    assert.equal(s.phase,i===districts.length-1?'won':'clear')
    assert.ok(s.points>=s.total*10+250)
  }
  assert.equal(maps.size,districts.length)
})
test('all six pilots have different treats that power up, pull berries and repel ghosts',()=>{
  assert.equal(new Set(crew.map(c=>c[2])).size,6)
  for(const i of crew.keys()){
    const s=start(i)
    const [first]=s.snacks
    s.safe=999
    visit(s,first)
    assert.ok(s.power>5)
    assert.ok(!s.snacks.has(first))
    assert.ok([...s.berries].every(n=>Math.hypot(x(first)-x(n),y(first)-y(n))>2.05))
    s.ghosts[0]={...s.player}
    frame(s)
    assert.ok(s.ghosts[0].wait>0)
    assert.equal(s.lives,5)
  }
})
test('reversing mid-step is continuous and pause freezes the chase',()=>{
  const s=start(0)
  steer(s,1)
  for(let i=0;i<9;i++)frame(s)
  const p=pos(s.player)
  steer(s,-1)
  assert.deepEqual(pos(s.player),p)
  s.phase='pause'
  const before=structuredClone(s)
  frame(s)
  assert.deepEqual(s,before)
})
test('a collision costs one heart and keeps collected berries',()=>{
  const s=start(0)
  s.berries.delete(0)
  s.phase='play';s.safe=0
  s.ghosts[0]={...s.player}
  frame(s)
  assert.equal(s.lives,4)
  s.ghosts[1]={...s.player}
  frame(s)
  assert.equal(s.lives,4)
  assert.ok(!s.berries.has(0))
  s.safe=0;s.lives=1
  frame(s)
  assert.equal(s.phase,'lost')
})
