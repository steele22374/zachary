export const places=[
  ['Forest','Fox','Raccoon','Owl'],
  ['Coral reef','Clownfish','Octopus','Sea turtle'],
  ['Desert','Camel','Fennec','Lizard'],
  ['Arctic','Polar bear','Seal','Arctic fox'],
  ['Jungle','Tiger','Monkey','Toucan'],
  ['Meadow','Bunny','Mouse','Bee']
] as const
export type Friend=typeof places[number][1|2|3]
export const friends=(place:number)=>places[place].slice(1) as Friend[]
export const spots=[
  [77,211],[225,231],[387,185],[513,227],[657,191],
  [100,325],[268,351],[407,302],[575,352],
  [67,471],[207,445],[353,488],[492,435],[640,476]
]
export function start(){
  return places.map(()=>{
    const slots=spots.map((_,i)=>i)
    return {hidden:[0,1,2].map(()=>slots.splice(Math.floor(Math.random()*slots.length),1)[0]),found:[] as number[]}
  })
}
export type Hunt=ReturnType<typeof start>
export function find(hunt:Hunt,place:number,spot:number){
  const world=hunt[place]
  if(!world.hidden.includes(spot)||world.found.includes(spot))return hunt
  return hunt.map((w,i)=>i===place?{...w,found:[...w.found,spot]}:w)
}
export const score=(hunt:Hunt)=>hunt.reduce((sum,w)=>sum+w.found.length*10,0)
