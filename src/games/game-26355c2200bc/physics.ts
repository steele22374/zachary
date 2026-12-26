import rules from './arena.json' with { type: 'json' }
export { rules }
export type Point={x:number,y:number}
export type Ball=Point & {id:number,vx:number,vy:number,kind:'pink'|'mint'|'gold'|'ice'|'bolt'}
export const rail=16, gun=595, floor=553
export function create(w:number){
  return {w,time:0,next:0,id:0,balls:[] as Ball[],score:0,hits:0,banks:0,combo:0,best:0,charge:0,
    burst:0,slow:0,angle:0,beams:[] as Point[][],glow:0,
    effects:[] as (Point & {age:number,label:string,kind:Ball['kind']})[]}
}
export type State=ReturnType<typeof create>
export const wave=(s:State)=>Math.min(rules.waves.length-1,Math.floor(s.time/rules.seconds*rules.waves.length))
export function resize(s:State,w:number){
  for(const b of s.balls)b.x=54+(b.x-54)*(w-108)/(s.w-108)
  s.w=w;s.beams=[];s.effects=[]
}
function spawn(s:State){
  const id=++s.id
  const kind=id%11===0?'ice':id%7===0?'bolt':id%5===0?'gold':id%2?'pink':'mint'
  const x=id===1?s.w*.35:55+Math.random()*(s.w-110)
  s.balls.push({id,x,y:id===1?59:-25,kind,vx:(Math.random()-.5)*(70+wave(s)*42),
    vy:rules.waves[wave(s)].speed*(.92+Math.random()*.16)})
}
export function tick(s:State,dt:number){
  if(s.time>=rules.seconds)return
  s.time=Math.min(rules.seconds,s.time+dt)
  s.next-=dt
  if(s.next<=0){spawn(s);s.next+=rules.waves[wave(s)].interval}
  s.glow=Math.max(0,s.glow-dt)
  s.burst=Math.max(0,s.burst-dt)
  s.slow=Math.max(0,s.slow-dt)
  s.effects=s.effects.filter(e=>(e.age+=dt)<.62)
  const step=dt*(s.slow>0?.4:1)
  s.balls=s.balls.filter(b=>{
    b.y+=b.vy*step;b.x+=b.vx*step
    if(b.x<54||b.x>s.w-54){b.x=Math.max(54,Math.min(s.w-54,b.x));b.vx*=-1}
    if(b.y<floor)return true
    s.combo=0
    s.effects.push({...b,age:0,label:'Miss!'})
    return false
  })
}
// Reflect the target across the mirror and intersect that sightline with the rail.
export function bounce(w:number,wall:number,b:Point){
  const d=Math.abs(w/2-wall)
  return gun+(b.y-gun)*d/(d+Math.abs(b.x-wall))
}
export function trace(w:number,aim:Point){
  const path=[{x:w/2,y:gun}]
  let dx=aim.x-w/2
  const dy=Math.min(-10,aim.y-gun)
  for(let i=0;i<2;i++){
    const p=path[i],wall=dx<0?rail:w-rail
    const t=dx===0?Infinity:(wall-p.x)/dx
    if(t>=-p.y/dy){path.push({x:p.x-p.y*dx/dy,y:0});break}
    path.push({x:wall,y:p.y+t*dy})
    dx=-dx
  }
  return path
}
function touches(p:Point,a:Point,b:Point){
  const x=b.x-a.x,y=b.y-a.y
  const u=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y)))
  return Math.hypot(p.x-a.x-u*x,p.y-a.y-u*y)<=31
}
export function fire(s:State,point:Point){
  if(s.time>=rules.seconds)return
  const w=s.w
  let aim={x:point.x,y:Math.min(floor+22,point.y)}
  const wall=point.x<w/2?rail:w-rail
  if(Math.abs(point.x-wall)<=24){
    const marks=s.balls.filter(b=>b.y>=0).map(b=>bounce(w,wall,b))
    const y=marks.reduce((a,v)=>Math.abs(v-aim.y)<Math.abs(a-aim.y)?v:a,Infinity)
    aim={x:wall,y:Math.abs(y-aim.y)<34?y:aim.y}
  }
  s.angle=Math.atan2(aim.x-w/2,gun-aim.y)
  const triple=s.burst>0
  s.beams=[trace(w,aim)]
  if(triple)for(const a of [s.angle-.24,s.angle+.24]){
    if(Math.abs(a)<1.55)s.beams.push(trace(w,{x:w/2+500*Math.sin(a),y:gun-500*Math.cos(a)}))
  }
  s.glow=.17
  const hits=new Map<Ball,'bank'|'direct'|'chain'>()
  for(const path of s.beams)for(const b of s.balls){
    if(b.y<0||hits.has(b))continue
    if(touches(b,path[0],path[1]))hits.set(b,'direct')
    else if(path[2]&&touches(b,path[1],path[2]))hits.set(b,'bank')
  }
  for(const [b,how] of hits){
    if(b.kind==='bolt')for(const other of s.balls){
      if(other.y>=0&&!hits.has(other)){
        s.beams.push([b,other]);hits.set(other,'chain')
      }
    }
    if(b.kind==='ice')s.slow=3.5
    const bank=how==='bank'
    if(bank)s.banks++
    s.hits++;s.combo++;s.best=Math.max(s.best,s.combo)
    const points=(bank?rules.bank:rules.direct)*(b.kind==='gold'?3:1)*Math.min(4,1+Math.floor(s.combo/5))
    s.score+=points
    const label=b.kind==='ice'?'Slow-mo! ':b.kind==='bolt'?'Zap! ':bank?'Bank! ':''
    s.effects.push({...b,age:0,label:label+'+'+points})
    if(!triple)s.charge+=bank?2:1
  }
  if(s.charge>=rules.charge){s.burst=rules.burstSeconds;s.charge=0}
  s.balls=s.balls.filter(b=>!hits.has(b))
  return hits.size
}
