export const crew=[
  ['Nova','Cat','Fish','#53edff'],
  ['Pip','Bunny','Carrot','#ff93cf'],
  ['Bram','Bear','Honey','#ffb451'],
  ['Jett','Fox','Apple','#ff6c52'],
  ['Kiko','Panda','Bamboo','#9bee69'],
  ['Mochi','Mouse','Grapes','#c099ff']
] as const
export const districts=['Sky Garden','Sunset Station','Candy Comet','Orbit Plaza','Aurora Park','Lunar Heights']
export const W=13,H=11,home=6*W+6
export const x=(n:number)=>n%W,y=(n:number)=>Math.floor(n/W)
export const dirs=[-W,-1,W,1]
export function exits(tiles:Set<number>,n:number){
  return dirs.filter(d=>tiles.has(n+d)&&Math.abs(x(n+d)-x(n))<=1)
}
export function route(tiles:Set<number>,from:number,to:number){
  const queue=[from],parent=new Map([[from,from]])
  for(const n of queue){
    if(n===to){
      const path:number[]=[]
      for(let i=n;i!==from;i=parent.get(i)!)path.push(i)
      return path.reverse()
    }
    for(const d of exits(tiles,n)){
      if(!parent.has(n+d)){parent.set(n+d,n);queue.push(n+d)}
    }
  }
  return []
}

// Carve shortcuts out of a rooftop lattice. Keep every junction connected
// with at least two exits so a player can always escape a dead end.
function district(level:number){
  const tiles=new Set<number>(),links:number[]=[]
  let seed=301+level*197
  for(let n=0;n<W*H;n++){
    if(x(n)%2 && y(n)%2)continue
    tiles.add(n)
    if((x(n)+y(n))%2)links.push(n)
  }
  let removed=0
  while(links.length&&removed<15+level){
    seed=seed*16807%2147483647
    const n=links.splice(seed%links.length,1)[0]
    const [a,b]=exits(tiles,n).map(d=>n+d)
    if(exits(tiles,a).length<=2||exits(tiles,b).length<=2)continue
    tiles.delete(n)
    if(!route(tiles,a,b).length)tiles.add(n)
    else removed++
  }
  return tiles
}
const corners=[0,W-1,(H-1)*W,W*H-1]
const actor=(n:number)=>({n,d:0,t:0,wait:0})
type Actor=ReturnType<typeof actor>
export const pos=(a:Actor)=>({x:x(a.n)+(Math.abs(a.d)===1?a.d*a.t:0),y:y(a.n)+(Math.abs(a.d)===W?a.d*a.t/W:0)})
export type Phase='ready'|'play'|'pause'|'clear'|'won'|'lost'
export type Cue='berry'|'boost'|'bump'|'pop'|'open'|'clear'
export function start(hero:number,level=0,points=0,lives=5){
  const tiles=district(level)
  const snacks=new Set([2*W+2,2*W+10,8*W+2,8*W+10])
  const berries=new Set([...tiles].filter(n=>n!==home&&!snacks.has(n)&&x(n)%2===0&&y(n)%2===0))
  return {hero,level,points,lives,tiles,snacks,berries,total:berries.size,
    player:actor(home),ghosts:corners.map(actor),phase:'ready' as Phase,turn:0,path:[] as number[],
    power:0,safe:2.5,clock:0,flash:0,bursts:[] as {n:number,color:string,time:number}[]}
}
export type Run=ReturnType<typeof start>
export function steer(s:Run,d:number){
  if(s.phase==='ready')s.phase='play'
  if(s.phase!=='play')return
  s.path=[]
  const a=s.player
  if(a.d===-d && a.t>0){
    a.n+=a.d
    a.d=d
    a.t=1-a.t
  }
  s.turn=d
}
export function aim(s:Run,col:number,row:number){
  if(s.phase!=='ready'&&s.phase!=='play')return
  let target=home,best=Infinity
  for(const n of s.tiles){
    const dist=Math.hypot(x(n)-col,y(n)-row)
    if(dist<best){best=dist;target=n}
  }
  const a=s.player
  const from=a.t>0?a.n+a.d:a.n
  s.path=route(s.tiles,from,target)
  s.turn=0
  if(a.t===0)a.d=0
  s.phase='play'
}
function walk(a:Actor,amount:number){
  if(!a.d)return false
  a.t+=amount
  if(a.t<1)return false
  a.n+=a.d
  a.t=0
  return true
}
function ghostTurn(s:Run,g:Actor,i:number){
  const moves=exits(s.tiles,g.n).filter(d=>d!==-g.d)
  const target=s.player.n
  const distance=(d:number)=>Math.hypot(x(g.n+d)-x(target),y(g.n+d)-y(target))
  const nearest=moves.sort((a,b)=>distance(a)-distance(b))
  if(s.power>0)return nearest[nearest.length-1]
  if(Math.random()<.2+.04*s.level+(i===0?.14:0))return nearest[0]
  return moves[Math.floor(Math.random()*moves.length)]
}
export function tick(s:Run,dt:number,sound:(cue:Cue)=>void){
  if(s.phase!=='play')return
  s.clock+=dt
  s.safe=Math.max(0,s.safe-dt)
  s.power=Math.max(0,s.power-dt)
  s.flash=Math.max(0,s.flash-dt)
  s.bursts=s.bursts.filter(b=>(b.time-=dt)>0)
  const a=s.player
  if(a.t===0){
    const ways=exits(s.tiles,a.n)
    if(s.path.length)a.d=s.path[0]-a.n
    else if(ways.includes(s.turn)){a.d=s.turn;s.turn=0}
    else if(a.d&&!ways.includes(a.d)){
      const onward=ways.filter(d=>d!==-a.d)
      a.d=onward.length===1?onward[0]:0
    }
  }
  if(walk(a,dt*(s.power?5.9:5))){
    if(s.path.length){s.path.shift();if(!s.path.length)a.d=0}
    if(s.snacks.delete(a.n)){
      s.points+=100;s.power=5.5;sound('boost')
      s.bursts.push({n:a.n,color:crew[s.hero][3],time:.55})
    }
    let picked=false
    for(const n of s.berries){
      if(n!==a.n&&(!s.power||Math.hypot(x(n)-x(a.n),y(n)-y(a.n))>2.05))continue
      s.berries.delete(n);s.points+=10;picked=true
      s.bursts.push({n,color:'#ffe766',time:.42})
    }
    if(picked)sound(s.berries.size?'berry':'open')
    if(!s.berries.size&&a.n===home){
      s.points+=250
      s.phase=s.level===districts.length-1?'won':'clear'
      sound('clear')
      return
    }
  }
  const p=pos(a)
  for(const [i,g] of s.ghosts.entries()){
    if(g.wait>0){g.wait-=dt;continue}
    if(g.t===0)g.d=ghostTurn(s,g,i)
    walk(g,dt*(2.15+s.level*.21+i*.06)*(s.power?.72:1))
    const q=pos(g)
    if(Math.hypot(q.x-p.x,q.y-p.y)>.68)continue
    if(s.power){
      s.bursts.push({n:g.n,color:'#cbfaff',time:.55})
      s.points+=50;sound('pop')
      s.ghosts[i]={...actor(corners[i]),wait:3}
    }else if(!s.safe){
      s.lives--;s.flash=.25;sound('bump')
      s.ghosts=corners.map(actor);s.safe=3
      if(!s.lives)s.phase='lost'
      break
    }
  }
}
