import {test} from 'node:test'
import assert from 'node:assert/strict'
import {binary,waking,thumbSlice,direction,crew,districts,exits,home,pos,step,start,steer,release,tick,x,W,type Run} from './run.ts'

const frame=(s:Run)=>tick(s,1/120,()=>{})
function route(tiles:Set<number>,from:number,to:number){
  const queue=[from],paths=new Map<number,number[]>([[from,[]]])
  for(const n of queue){
    if(n===to)return paths.get(n)!
    for(const d of exits(tiles,n)){
      const next=step(n,d)
      if(paths.has(next))continue
      paths.set(next,[...paths.get(n)!,d])
      queue.push(next)
    }
  }
  throw Error('Unreachable tile '+to)
}
function visit(s:Run,n:number){
  for(const d of route(s.tiles,s.player.n,n)){
    const goal=step(s.player.n,d)
    steer(s,d)
    for(let i=0;i<40&&s.player.n!==goal;i++)frame(s)
    assert.equal(s.player.n,goal)
    if(s.phase!=='play')return
  }
}
test('stops at corners until a turn is explicitly requested',()=>{
  const s=start(0)
  s.clouds=[]
  steer(s,1)
  for(let i=0;i<480;i++)frame(s)
  assert.equal(s.player.n,11*W+16)
  assert.equal(s.player.d,0)
  steer(s,W)
  for(let i=0;i<120;i++)frame(s)
  assert.equal(s.player.n,14*W+16)
  assert.equal(s.player.d,0)
})
test('a turn given slightly before an intersection takes the first available exit',()=>{
  const s=start(0)
  steer(s,1)
  for(let i=0;i<78;i++)frame(s)
  steer(s,-W)
  for(let i=0;i<27;i++)frame(s)
  assert.equal(s.player.d,-W)
  assert.equal(x(s.player.n),12)
})
test('all twelve angular slices rotate with the actual heading',()=>{
  const compass=[1,W,-1,-W]
  assert.equal(thumbSlice(.08,.05),-1)
  for(let i=0;i<4;i++){
    const forward=compass[i],right=compass[(i+1)%4]
    for(let angle=-14.5;angle<345;angle++){
      const rad=(angle+i*90)*Math.PI/180
      const slice=thumbSlice(Math.cos(rad),Math.sin(rad))
      const moving=angle<15?forward:angle<135?right:angle<225?-forward:-right
      assert.equal(direction(slice,forward),moving)
      assert.equal(direction(slice,0),angle<45?forward:angle<135?right:angle<225?-forward:angle<315?-right:forward)
    }
  }
})
test('wall keeps the last travel sector, including after a queued turn',()=>{
  const s=start(0)
  s.clouds=[]
  assert.equal(s.heading,0)
  steer(s,-1)
  for(let i=0;i<220;i++)frame(s)
  assert.equal(s.player.d,0)
  assert.equal(s.heading,-1)
  assert.equal(direction(thumbSlice(-1,.26),s.heading),-1)
  steer(s,direction(thumbSlice(-1,.28),s.heading))
  assert.equal(s.heading,-1)
  frame(s)
  assert.equal(s.heading,W)
})
test('cloud warning covers only the final two seconds of the outage',()=>{
  assert.equal(waking(2.01),false)
  assert.equal(waking(2),true)
  assert.equal(waking(.01),true)
  assert.equal(waking(0),false)
})
test('the side tunnel connects both ways without wrapping other rows',()=>{
  const s=start(0)
  s.player.n=7*W
  steer(s,-1)
  for(let i=0;i<23;i++)frame(s)
  assert.equal(s.player.n,8*W-1)
  steer(s,1)
  for(let i=0;i<23;i++)frame(s)
  assert.equal(s.player.n,7*W)
  assert.ok(!exits(s.tiles,0).includes(-1))
})
test('all districts have connected routes, no dead ends and a playable finish',()=>{
  const maps=new Set<string>()
  for(const i of districts.keys()){
    const s=start(i,i)
    s.clouds=[]
    maps.add([...s.tiles].join())
    for(const n of s.tiles){
      assert.ok(exits(s.tiles,n).length>=2)
      if(n!==home)assert.ok(route(s.tiles,home,n).length)
    }
    for(const n of s.chips)visit(s,n)
    assert.equal(s.chips.size,0)
    assert.equal(s.phase,i===districts.length-1?'won':'clear')
    assert.ok(s.points>=s.total*10+250)
  }
  assert.equal(maps.size,districts.length)
})
test('all six runners have different treats and can stomp switched-off clouds',()=>{
  assert.equal(new Set(crew.map(c=>c[2])).size,6)
  for(const i of crew.keys()){
    const s=start(i)
    const [first]=s.switches
    s.safe=999
    visit(s,first)
    assert.ok(s.power>5)
    assert.ok(!s.switches.has(first))
    s.clouds[0]={...s.player}
    frame(s)
    assert.ok(s.clouds[0].wait>0)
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
test('a hit freezes play, returns to start and preserves the board until the last life',()=>{
  const s=start(0)
  steer(s,1)
  for(let i=0;i<30;i++)frame(s)
  const before=pos(s.player)
  s.safe=0
  s.clouds[0]={...s.player}
  frame(s)
  assert.equal(s.lives,4)
  assert.ok(s.hit)
  steer(s,W)
  for(let i=0;i<60;i++)frame(s)
  assert.ok(Math.abs(pos(s.player).x-before.x)<.1)
  for(let i=0;i<70;i++)frame(s)
  assert.equal(s.phase,'ready')
  assert.equal(s.player.n,home)
  assert.equal(s.heading,0)
  assert.equal(s.player.d,0)
  assert.equal(s.points,10)
  assert.ok(!s.chips.has(home+1))
  s.safe=0;s.lives=1
  s.clouds[0]={...s.player}
  steer(s,1)
  frame(s)
  assert.ok(s.hit)
  for(let i=0;i<130;i++)frame(s)
  assert.equal(s.phase,'lost')
})
test('auto runs after release, hold mode stops mid-tile without freezing clouds',()=>{
  const s=start(0)
  assert.equal(s.auto,true)
  steer(s,1)
  release(s)
  frame(s)
  assert.ok(s.player.t>0)
  s.auto=false
  steer(s,-W)
  release(s)
  const before=pos(s.player),cloud=pos(s.clouds[0])
  for(let i=0;i<30;i++)frame(s)
  assert.deepEqual(pos(s.player),before)
  assert.notDeepEqual(pos(s.clouds[0]),cloud)
  assert.equal(s.turn,0)
  steer(s,1)
  for(let i=0;i<23;i++)frame(s)
  assert.equal(s.player.n,home+1)
  assert.equal(s.flyups[0].value,10)
  assert.equal(s.points,10)
})

test('powered movement collects only the chip reached, with no magnet',()=>{
  const s=start(0)
  s.power=5
  steer(s,1)
  for(let i=0;i<18;i++)frame(s)
  assert.ok(s.chips.has(home+1))
  frame(s)
  assert.ok(!s.chips.has(home+1))
  assert.ok(s.chips.has(home+2)&&s.chips.has(home-1))
  assert.equal(s.points,10)
})
test('outage freezes clouds mid-flight and in queue until power returns',()=>{
  const s=start(0)
  s.phase='play'
  frame(s)
  const before=structuredClone(s.clouds)
  s.power=1
  for(let i=0;i<119;i++)frame(s)
  assert.deepEqual(s.clouds,before)
  frame(s);frame(s)
  assert.ok(s.clouds[0].t>before[0].t)
  assert.ok(s.clouds[1].wait<before[1].wait)
})
test('LED banks read high bit first',()=>{
  assert.equal(binary(150,16),'0000000010010110')
  assert.equal(binary(129,8),'10000001')
})
