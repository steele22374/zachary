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
export const warningSeconds=2
export const waking=(power:number)=>power>0&&power<=warningSeconds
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
export type Cue='chip'|'boost'|'bump'|'pop'|'clear'
export const pads=[W,2*W-1,13*W,14*W-1]
export const binary=(value:number,bits:number)=>value.toString(2).padStart(bits,'0')
export function start(hero:number,level=0,points=0,lives=5,auto=true){
  const tiles=district(level)
  const switches=new Set(pads)
  const chips=new Set([...tiles].filter(n=>n!==home&&!switches.has(n)&&n!==gate))
  return {hero,level,points,lives,tiles,switches,chips,total:chips.size,bonus:false,
    player:actor(home),clouds:launch(),phase:'ready' as Phase,turn:0,heading:0,
    auto,input:'',hit:0,flyups:[] as {x:number,y:number,value:number,age:number}[],
    lastSwitch:-1,flippedAt:0,
    stomp:0,power:0,safe:2.5,clock:0,flash:0,bursts:[] as {n:number,color:string,time:number}[]}
}
export type Run=ReturnType<typeof start>
export function release(s:Run,input=s.input){
  if(s.input!==input)return
  s.input=''
  if(!s.auto)s.turn=0
}
export const moving=(s:Run)=>s.auto||!!s.input
export function steer(s:Run,d:number,input='stick'){
  if(s.hit)return
  if(s.phase==='ready')s.phase='play'
  if(s.phase!=='play')return
  s.input=input
  const a=s.player
  if(a.d===-d && a.t>0){
    a.n=step(a.n,a.d)
    a.d=d;s.heading=d
    a.t=1-a.t
  }
  s.turn=d
}
// Clockwise from right, with each cardinal direction centered in one slice.
const compass=[1,W,-1,-W]
export function thumbSlice(dx:number,dy:number){
  if(Math.hypot(dx,dy)<.17)return -1
  return (Math.round(Math.atan2(dy,dx)*6/Math.PI)+12)%12
}
export function direction(slice:number,heading:number){
  if(slice<0)return 0
  const nearest=Math.round(slice/3)
  const cardinal=compass[nearest%4]
  // Only the forward sector donates its two outer slices to its neighbors.
  if(cardinal!==heading||slice===nearest*3)return cardinal
  return compass[(nearest+Math.sign(slice-nearest*3)+4)%4]
}
function walk(a:Actor,amount:number){
  if(!a.d)return false
  a.t+=amount
  if(a.t<1)return false
  a.n=step(a.n,a.d)
  a.t=0
  return true
}
function cloudTurn(s:Run,g:Actor,i:number){
  const moves=exits(s.tiles,g.n).filter(d=>d!==-g.d)
  const target=s.player.n
  const distance=(d:number)=>Math.hypot(x(step(g.n,d))-x(target),y(step(g.n,d))-y(target))
  const nearest=moves.sort((a,b)=>distance(a)-distance(b))
  if(Math.random()<.2+.04*s.level+(i===0?.14:0))return nearest[0]
  return moves[Math.floor(Math.random()*moves.length)]
}
function award(s:Run,value:number){
  s.points+=value
  s.flyups.push({...pos(s.player),value,age:0})
}
export const hitDuration=1.05
export function tick(s:Run,dt:number,sound:(cue:Cue)=>void){
  if(s.phase==='pause')return
  s.flyups=s.flyups.filter(f=>(f.age+=dt)<.72)
  if(s.phase!=='play')return
  if(s.hit){
    s.hit=Math.max(0,s.hit-dt)
    s.flash=Math.max(0,s.flash-dt)
    if(!s.hit){
      if(!s.lives){s.phase='lost';return}
      s.player=actor(home);s.clouds=launch();s.safe=3
      s.heading=0;s.turn=0;s.phase='ready'
    }
    return
  }
  s.clock+=dt
  s.safe=Math.max(0,s.safe-dt)
  s.power=Math.max(0,s.power-dt)
  s.flash=Math.max(0,s.flash-dt)
  s.stomp=Math.max(0,s.stomp-dt)
  s.bursts=s.bursts.filter(b=>(b.time-=dt)>0)
  const a=s.player
  if(moving(s)&&a.t===0){
    const ways=exits(s.tiles,a.n)
    if(ways.includes(s.turn)){a.d=s.turn;s.turn=0}
    else if(!ways.includes(a.d)){a.d=0;s.turn=0}
  }
  if(a.d)s.heading=a.d
  if(moving(s)&&walk(a,dt*(s.power?6.6:5.4))){
    // Stop exactly on the tile, even if there's only one other way out.
    if(!s.tiles.has(step(a.n,a.d))&&!exits(s.tiles,a.n).includes(s.turn)){
      a.d=0;s.turn=0
    }
    if(s.switches.delete(a.n)){
      s.lastSwitch=a.n;s.flippedAt=s.clock
      award(s,100);s.power=5.5;sound('boost')
      s.bursts.push({n:a.n,color:crew[s.hero][3],time:.55})
    }
    if(a.n===home&&s.bonus){
      s.bonus=false;award(s,150);sound('pop')
      s.bursts.push({n:home,color:crew[s.hero][3],time:.55})
    }
    if(s.chips.delete(a.n)){
      award(s,10)
      s.bursts.push({n:a.n,color:'#ffe766',time:.42})
      if(s.chips.size===Math.floor(s.total/2))s.bonus=true
      if(s.chips.size)sound('chip')
    }
    if(!s.chips.size){
      award(s,250)
      s.phase=s.level===districts.length-1?'won':'clear'
      sound('clear')
      return
    }
  }
  const p=pos(a)
  for(const [i,g] of s.clouds.entries()){
    if(!s.power){
      if(g.wait>0){g.wait=Math.max(0,g.wait-dt);continue}
      if(g.t===0)g.d=cloudTurn(s,g,i)
      walk(g,dt*(3+s.level*.23+i*.06))
    }else if(g.wait>0)continue
    const q=pos(g)
    const dx=Math.abs(q.x-p.x)
    if(Math.hypot(Math.min(dx,W-dx),q.y-p.y)>.68)continue
    if(s.power){
      s.stomp=.28;s.bursts.push({n:a.n,color:'#cbfaff',time:.55})
      award(s,50);sound('pop')
      s.clouds[i]={...actor(gate),wait:3}
    }else if(!s.safe){
      s.lives--;s.flash=.25;sound('bump')
      s.hit=hitDuration;s.turn=0;release(s)
      break
    }
  }
}
