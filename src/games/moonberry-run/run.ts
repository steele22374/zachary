export const crew=[
  ['Nova','Cat','Fish','#53edff'],
  ['Pip','Bunny','Carrot','#ff93cf'],
  ['Bram','Bear','Honey','#ffb451'],
  ['Jett','Fox','Apple','#ff6c52'],
  ['Kiko','Panda','Bamboo','#9bee69'],
  ['Mochi','Mouse','Grapes','#c099ff']
] as const
export const districts=['Sky Garden','Sunset Station','Candy Comet','Orbit Plaza','Aurora Park','Lunar Heights']
export const W=17,H=15,home=11*W+8,gate=5*W+8
export const x=(n:number)=>n%W,y=(n:number)=>Math.floor(n/W)
export const dirs=[-W,-1,W,1]
const left=7*W,right=left+W-1
export function step(n:number,d:number){
  if(n===left&&d===-1)return right
  if(n===right&&d===1)return left
  if((x(n)===0&&d===-1)||(x(n)===W-1&&d===1))return -1
  return n+d
}
export function exits(tiles:Set<number>,n:number){
  return dirs.filter(d=>tiles.has(step(n,d)))
}

// Distinct rooftop circuits above and below the central launch bay.
// Each band meets a continuous boulevard on row three.
const bands=[
 ['.................','.##.###.#.###.##.','.##.###.#.###.##.'],
 ['......#...#......','.####...#...####.','.####.#####.####.'],
 ['.................','.###.###.###.###.','.###.###.###.###.'],
 ['....#.......#....','.##...#####...##.','.##.#########.##.'],
 ['.................','.##.##.###.##.##.','.##.##.###.##.##.'],
 ['......#####......','.####.......####.','.####.#####.####.']
]
const wings=[
 ['##.##.#####.##.##','...##.......##...','.####.#####.####.'],
 ['.###.#######.###.','...#.........#...','##.##.#####.##.##'],
 ['.##.####.####.##.','.##...........##.','.####.#####.####.']
]
function district(level:number){
  const across='.................'
  const rows=[...bands[level],across,...wings[level%3],'......#####......',
    ...wings[(level+1)%3].slice().reverse(),across,...bands[(level+2)%6].slice().reverse()]
  const tiles=new Set<number>()
  rows.forEach((row,r)=>[...row].forEach((ch,col)=>{if(ch==='.')tiles.add(r*W+col)}))
  return tiles
}
const launch=()=>[0,2.8,5.6,8.4].map(wait=>({...actor(gate),wait}))
const actor=(n:number)=>({n,d:0,t:0,wait:0})
type Actor=ReturnType<typeof actor>
export const pos=(a:Actor)=>({x:x(a.n)+(Math.abs(a.d)===1?a.d*a.t:0),y:y(a.n)+(Math.abs(a.d)===W?a.d*a.t/W:0)})
export type Phase='ready'|'play'|'pause'|'clear'|'won'|'lost'
export type Cue='berry'|'boost'|'bump'|'pop'|'clear'
export function start(hero:number,level=0,points=0,lives=5){
  const tiles=district(level)
  const snacks=new Set([W,2*W-1,13*W,14*W-1])
  const berries=new Set([...tiles].filter(n=>n!==home&&!snacks.has(n)&&n!==gate))
  return {hero,level,points,lives,tiles,snacks,berries,total:berries.size,
    player:actor(home),ghosts:launch(),phase:'ready' as Phase,turn:0,
    power:0,safe:2.5,clock:0,flash:0,bursts:[] as {n:number,color:string,time:number}[]}
}
export type Run=ReturnType<typeof start>
export function steer(s:Run,d:number){
  if(s.phase==='ready')s.phase='play'
  if(s.phase!=='play')return
  const a=s.player
  if(a.d===-d && a.t>0){
    a.n=step(a.n,a.d)
    a.d=d
    a.t=1-a.t
  }
  s.turn=d
}
// A small dead zone and angular hysteresis keep a resting thumb or
// a slight diagonal wobble from sending unwanted turns.
export function direction(dx:number,dy:number,previous=0){
  if(Math.hypot(dx,dy)<.17)return 0
  const horizontal=Math.abs(dx),vertical=Math.abs(dy)
  if(previous&&Math.max(horizontal,vertical)<1.22*Math.min(horizontal,vertical)){
    return Math.abs(previous)===1?Math.sign(dx):Math.sign(dy)*W
  }
  return horizontal>vertical?Math.sign(dx):Math.sign(dy)*W
}
function walk(a:Actor,amount:number){
  if(!a.d)return false
  a.t+=amount
  if(a.t<1)return false
  a.n=step(a.n,a.d)
  a.t=0
  return true
}
function ghostTurn(s:Run,g:Actor,i:number){
  const moves=exits(s.tiles,g.n).filter(d=>d!==-g.d)
  const target=s.player.n
  const distance=(d:number)=>Math.hypot(x(step(g.n,d))-x(target),y(step(g.n,d))-y(target))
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
    if(ways.includes(s.turn)){a.d=s.turn;s.turn=0}
    else if(!ways.includes(a.d)){a.d=0;s.turn=0}
  }
  if(walk(a,dt*(s.power?6.6:5.4))){
    // Stop exactly on the tile, even if there's only one other way out.
    if(!s.tiles.has(step(a.n,a.d))&&!exits(s.tiles,a.n).includes(s.turn)){
      a.d=0;s.turn=0
    }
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
    if(picked&&s.berries.size)sound('berry')
    if(!s.berries.size){
      s.points+=250
      s.phase=s.level===districts.length-1?'won':'clear'
      sound('clear')
      return
    }
  }
  const p=pos(a)
  for(const [i,g] of s.ghosts.entries()){
    if(g.wait>0){g.wait=Math.max(0,g.wait-dt);continue}
    if(g.t===0)g.d=ghostTurn(s,g,i)
    walk(g,dt*(3+s.level*.23+i*.06)*(s.power?.72:1))
    const q=pos(g)
    const dx=Math.abs(q.x-p.x)
    if(Math.hypot(Math.min(dx,W-dx),q.y-p.y)>.68)continue
    if(s.power){
      s.bursts.push({n:g.n,color:'#cbfaff',time:.55})
      s.points+=50;sound('pop')
      s.ghosts[i]={...actor(gate),wait:3}
    }else if(!s.safe){
      s.lives--;s.flash=.25;sound('bump')
      s.ghosts=launch();s.safe=3
      if(!s.lives)s.phase='lost'
      break
    }
  }
}
