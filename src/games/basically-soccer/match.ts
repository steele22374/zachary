// Targets run left to right across the top row, then the bottom row.
export type Attempt = {target:number, dive:number|null,miss?:boolean}
export const scored = ({target,dive,miss}:Attempt)=>!miss && target%3!==dive
export const kicks = 5
export function board(history:Attempt[]){
  const halves=[history.slice(0,kicks),history.slice(kicks)]
  return {
    halves, scores:halves.map(group=>group.filter(scored).length),
    kicker:history.length<kicks?0:1,
    over:history.length===2*kicks
  }
}

export type Shot={x:number,y:number,power:number,spin:number}
export const initial:Shot={x:530,y:205,power:65,spin:0}
export const windup=360
export const duration=(s:Shot)=>1700-9*s.power

// A penalty travels 11 metres. Project the turf and airborne ball through
// the same perspective, with the ball shrinking from 42 to 21 screen units.
export function project(s:Shot,t:number){
  const scale=2/(1+t)
  const seconds=duration(s)/1000
  // Power changes speed and arc, but the ball always ends at the chosen point.
  const endHeight=(309-s.y)/70
  const height=endHeight*t+4.905*seconds*seconds*t*(1-t)
  const sideways=(s.x-360)*t+s.spin*330*t*(1-t)
  const ground=330+140*(scale-1)
  return {x:360+sideways*scale,y:ground-(21+70*height)*scale,ground,r:21*scale}
}

export function outcome(s:Shot,dive:number|null):Attempt{
  const {x,y}=project(s,1)
  const target=(x<270?0:x<450?1:2)+(y<225?0:3)
  return {target,dive,miss:y<120-1e-6}
}

export function computerShot():Shot{
  return {x:130+Math.random()*460,y:169+Math.random()*130,power:40+Math.floor(Math.random()*49),spin:Math.floor(Math.random()*3)-1}
}
