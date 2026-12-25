export type Point = {x:number,y:number}
export const duration = 45

// Work in the spinning can's local space. Test the entire stroke between events.
export function sliced(a:Point,b:Point,can:Point & {angle:number},size:number) {
  const c=Math.cos(can.angle), s=Math.sin(can.angle)
  function local(p:Point){
    const x=p.x-can.x,y=p.y-can.y
    return {x:(x*c+y*s)/(.74*size),y:(y*c-x*s)/(1.12*size)}
  }
  const start=local(a), end=local(b)
  const dx=end.x-start.x,dy=end.y-start.y
  const length=dx*dx+dy*dy
  if(!length)return false
  const t=Math.min(1,Math.max(0,-(start.x*dx+start.y*dy)/length))
  return Math.hypot(start.x+t*dx,start.y+t*dy)<=1
}

export function reward(gold:boolean, chain:number) {
  return (gold?50:10)*Math.min(chain,5)
}

export function launch(height:number,size:number,apex:number,flight:number){
  const rise=height+size-Math.max(size*1.2,apex)
  return {vy:-4*rise/flight,gravity:8*rise/(flight*flight)}
}

export const GOLD=4, BOTTLE=5, CHIPS=6, POPCORN=7, CASH=8

// Feature every new item early. Keep hazards in separate lanes from snacks.
export function lineup(wave:number,count:number,rng=Math.random){
  const featured=[0,CHIPS,BOTTLE,GOLD,POPCORN][wave%5]
  const hazard=wave>=2 && wave%3===2
  const items=Array.from({length:hazard?Math.max(2,count):count},()=>Math.floor(rng()*4))
  items[0]=featured===0?Math.floor(rng()*4):featured
  if(hazard)items[1]=CASH
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    const swap=items[i];items[i]=items[j];items[j]=swap
  }
  return items
}

export function scoreSlice(kind:number,score:number,chain:number,gap:number){
  if(kind===CASH)return {score:Math.max(0,score-50),chain:0}
  const streak=gap<.58?chain+1:1
  return {score:score+reward(kind===GOLD,streak),chain:streak}
}
