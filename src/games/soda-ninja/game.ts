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
