export const houses = ['Kitty Cottage','Bunny Burrow','Bear Lodge','Puppy Palace']
export const colors = ['#ff7191','#aa89ff','#ffab43','#34c5c1']
export const rooms = [
  {name:'Kitchen', icon:'🍳', wall:'#ffe6a8', jobs:['dishes','fridge']},
  {name:'Bedroom', icon:'🛏️', wall:'#ffd4e6', jobs:['toys','bed']},
  {name:'Bathroom', icon:'🛁', wall:'#bcecff', jobs:['mirror','bath']},
  {name:'Laundry', icon:'🧺', wall:'#ddd4ff', jobs:['sort','wash','away']},
  {name:'Living room', icon:'🛋️', wall:'#ffdbbc', jobs:['rug','pairs']},
  {name:'Sunroom', icon:'🪴', wall:'#c9f4c9', jobs:['leaves','water']}
] as const
export type Job = typeof rooms[number]['jobs'][number]
export const mode={
  dishes:'match', fridge:'catch', toys:'catch', bed:'search',
  mirror:'match', bath:'memory', sort:'catch', wash:'search',
  away:'memory', rug:'match', pairs:'memory', leaves:'match', water:'search'
} as const satisfies Record<Job,'match'|'catch'|'search'|'memory'>
export type JobsFor<M extends typeof mode[Job]> = {
  [J in Job]:typeof mode[J] extends M ? J : never
}[Job]
export const titles:Record<Job,string> = {
  dishes:'Wash the dishes', fridge:'Put groceries away', toys:'Tidy the toys', bed:'Make the bed',
  mirror:'Polish the mirror', bath:'Scrub the tub', sort:'Sort the laundry', wash:'Wash the clothes',
  away:'Fill the drawers', rug:'Vacuum the rug', pairs:'Match the shoes', leaves:'Sweep up leaves', water:'Water the plants'
}
export type Progress = {coins:number, done:Job[][]}
export const fresh = ():Progress => ({coins:0, done:houses.map(()=>[])})
export const jobs = (house:number):Job[] => rooms.slice(0,3+house).flatMap(room=>[...room.jobs])
export function finish(state:Progress, house:number, job:Job):Progress {
  const list = state.done[house]
  if (!jobs(house).includes(job) || list.includes(job)) return state
  const done = state.done.map((items,i)=>i===house?[...items,job]:items)
  return {done, coins:state.coins+2+(done[house].length===jobs(house).length?5:0)}
}
export function restart(state:Progress,house:number):Progress {
  if(state.done[house].length!==jobs(house).length) return state
  return {...state,done:state.done.map((items,i)=>i===house?[]:items)}
}
export function shuffled<T>(items:readonly T[]) {
  const result = [...items]
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    const item=result[i]
    result[i]=result[j]
    result[j]=item
  }
  return result
}
