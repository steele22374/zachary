export const zones=['Cloud City','Sunset Peaks','Neon Canyon','Aurora Bay','Meteor Alley','Star Station']
export const top=30
export const gap=110
export const flight=.8
export const checkpoint=(n:number)=>n-n%5
export const origin=[200,100,245,150,285,175,286,126,222,104,215,310,163,270,112,205,96,246,140,288,196,92,234,119,264,178,285,125,242,108,200]
export const moving=new Set([6,9,11,14,17,19,21,23,26,28])
export const spiky=new Set([4,7,12,16,18,22,24,27,29])
export const drones=new Set([8,13,17,21,24,26,28,29])
export function pad(n:number,t:number){
  const lift=moving.has(n)
  const x=origin[n]+(lift?Math.sin(t*(1.2+n*.024)+n)*32:0)
  const width=n%5===0?162:lift?104:spiky.has(n)?124:116
  const thorn=spiky.has(n)?x+(n%2?1:-1)*(width/2-18):null
  return {x,width,thorn,lift}
}
// Patrol the gap above the departure ledge. Waiting on a platform is always safe.
export function drone(n:number,t:number){
  return 200+159*Math.sin(1.55*t+n)
}

export type Save={flag:number,stars:number[]}
export function restore(raw:string|null):Save{
  try{
    const {flag,stars}=JSON.parse(raw||'null')
    if(Number.isInteger(flag)&&flag>=0&&flag<top&&flag%5===0&&Array.isArray(stars))
      return {flag,stars:[...new Set<number>(stars.filter(n=>Number.isInteger(n)&&n>0&&n<=top))]}
  }catch{/* Start at the launch pad. */}
  return {flag:0,stars:[]}
}
export function begin(save:Save){
  return {level:save.flag,stars:[...save.stars],x:origin[save.flag],y:save.flag*gap,time:0,
    air:0,aim:0,offset:0,camera:save.flag*gap,mode:'ready' as 'ready'|'jump'|'oops'|'won'}
}
export type State=ReturnType<typeof begin>
export function jump(s:State,aim:number){
  if(s.mode!=='ready')return
  s.aim=aim;s.air=0;s.mode='jump'
}
export function restart(s:State){
  Object.assign(s,begin({flag:checkpoint(s.level),stars:s.stars}))
}
export function advance(s:State,dt:number){
  if(s.mode==='oops'||s.mode==='won')return
  s.time+=dt
  s.camera+=(s.level*gap-s.camera)*(1-Math.exp(-11*dt))
  if(s.mode==='ready'){
    s.x=pad(s.level,s.time).x+s.offset
    return
  }
  const next=s.level+1
  s.air=Math.min(flight,s.air+dt)
  const u=s.air/flight
  s.x+=Math.max(-355*dt,Math.min(355*dt,s.aim-s.x))
  s.y=s.level*gap+gap*u+4*92*u*(1-u)
  const target=pad(next,s.time)
  if(drones.has(next)&&Math.hypot(s.x-drone(next,s.time),s.y+19-(s.level*gap+74))<30){
    s.mode='oops'
    return 'drone'
  }
  if(u>.9&&target.thorn!==null&&Math.abs(s.x-target.thorn)<22&&Math.abs(s.y-next*gap)<17){
    s.mode='oops'
    return 'spikes'
  }
  if(u<1)return
  if(Math.abs(s.x-target.x)>target.width/2+4){
    s.mode='oops'
    return 'miss'
  }
  s.level=next;s.offset=s.x-target.x
  s.mode=next===top?'won':'ready'
  if(Math.abs(s.offset)<=27&&!s.stars.includes(next))s.stars.push(next)
  return next===top?'won':next%5===0?'flag':'land'
}
