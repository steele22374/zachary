export const rooms=[
  {name:'Bathroom',icon:'🛁',color:'#99e4eb',clean:'toilet',labels:['bath toys','laundry'],items:['🦆','🧦','⛵','👕','🐳','👖']},
  {name:'Bedroom',icon:'🛏️',color:'#ffcadb',clean:'mirror',labels:['tops','bottoms'],items:['👕','👖','👚','🩳','👕','👖']},
  {name:'Kitchen',icon:'🍳',color:'#ffe3a4',clean:'plate',labels:['fruit','cups'],items:['🍎','☕','🍌','🥛','🍊','☕']},
  {name:'Playroom',icon:'🧸',color:'#d8cbfa',clean:'table',labels:['toys','books'],items:['🧸','📕','🚗','📘','⚽','📗']}
] as const

export type Room=typeof rooms[number]
export type Point={x:number,y:number}
export const spots=[
  {x:78,y:371},{x:220,y:391},{x:372,y:365},{x:518,y:388},
  {x:147,y:473},{x:301,y:474},{x:452,y:475}
]
// Six objects, three for each side. Vary where they land each time.
export function start(){
  const places=[0,1,2,3,4,5,6]
  for(let i=6;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[places[i],places[j]]=[places[j],places[i]]
  }
  return {places:places.slice(0,6),putAway:[] as number[],clean:0}
}
export type State=ReturnType<typeof start>
export const finished=(s:State)=>s.putAway.length===6&&s.clean===1
export function accepts(i:number,p:Point){
  return Math.abs(p.x-(i%2?496:104))<=102&&p.y>=107&&p.y<=323
}
export function put(s:State,i:number,p:Point){
  if(!accepts(i,p)||s.putAway.includes(i))return s
  return {...s,putAway:[...s.putAway,i]}
}

export const inside=({x,y}:Point)=>Math.abs(x-300)<=100&&Math.abs(y-233)<=87
export type Stroke={last:Point,anchor:Point,axis:'x'|'y'|null,sign:number}
export const begin=(p:Point):Stroke=>({last:p,anchor:p,axis:null,sign:0})

// Count a stroke only after real travel. A steady drag can't finish a scrub.
export function rub(stroke:Stroke,p:Point,clean:number){
  if(!inside(p)||!inside(stroke.last))return {stroke:begin(p),clean}
  const dx=p.x-stroke.anchor.x,dy=p.y-stroke.anchor.y
  const axis=stroke.axis??(Math.abs(dx)>Math.abs(dy)?'x':'y')
  const travel=axis==='x'?dx:dy
  if(Math.abs(travel)>=34){
    const sign=Math.sign(travel)
    if(sign!==stroke.sign)clean=Math.min(1,clean+.25)
    return {stroke:{last:p,anchor:p,axis,sign},clean}
  }
  // Keep the turning point at the furthest position reached.
  const anchor=stroke.sign*travel>0?p:stroke.anchor
  return {stroke:{...stroke,last:p,anchor},clean}
}
