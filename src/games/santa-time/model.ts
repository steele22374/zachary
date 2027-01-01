export const groups=['Cuddly friends','Things that go','Dolls & magic','Adventure','Outdoor fun','Make & play']
export const toys=[
 'Honey bear','Marshmallow bunny','Panda pal','Sugarplum unicorn','Snuggle kitten','Biscuit puppy',
 'Cherry racer','Dump truck','Choo-choo train','Sky flyer','Moon rocket','Little sailboat',
 'Ballerina','Princess','Dream dollhouse','Baby doll','Mermaid','Woodland fairy',
 'Dinosaur','Robot buddy','Castle','Dragon','Astronaut','Pirate ship',
 'Soccer ball','Skateboard','Bicycle','Roller skates','Basketball','Scooter',
 'Paint set','Guitar','Drum','Piano','Camera','Play kitchen'
]
export type Person={name:string,skin:number,hair:number,style:number,pjs:number,extra:number,size:number,wish:number}
export function person(i:number):Person{
 return {name:['Becca','Rose','Max','Mom','Dad','Grandma','Grandpa','Baby'][i],skin:[1,3,1,2,1,4,0,2][i],hair:[2,1,1,0,1,5,5,3][i],style:[3,4,1,2,0,5,1,6][i],pjs:i,extra:[1,3,2,0,4,4,0,2][i],size:i<3?1:i===7?0:2,wish:-1}
}
export type Gift={owner:number,toy:number,spot:number,opened:boolean}
function shuffle<T>(items:T[]){
 for(let i=items.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
export function presents(family:Person[]){
 const pool=shuffle(toys.map((_,i)=>i))
 const gifts:Gift[]=[]
 // Fulfill specific wishes first, including siblings who want the same toy.
 for(const round of [0,1,2]){
  for(const [owner,p] of family.entries()){
   if(round===0&&p.wish<0)continue
   const toy=round===0?p.wish:pool[0]
   const index=pool.indexOf(toy)
   if(index!==-1)pool.splice(index,1)
   gifts.push({owner,toy,spot:(owner+round)%3,opened:false})
  }
 }
 for(const [owner,p] of family.entries()){
  if(p.wish<0)gifts.push({owner,toy:pool.pop()!,spot:owner%3,opened:false})
 }
 return shuffle(gifts)
}
export type Cookie={shape:number,icing:number,topping:number,dough:number}
export const stages=['Family','Mix','Decorate','Bake','For Santa','Bedtime','Night','Morning','Toys'] as const
export function fresh(family=[person(0),person(1)]){
 return {family,stage:0,ingredients:0,stirs:0,cookies:[] as Cookie[],plate:0,milk:0,asleep:0,gifts:[] as Gift[]}
}
export type State=ReturnType<typeof fresh>
export function read():State{
 try{
  const state=JSON.parse(localStorage.getItem('santa-time-v1')||'null')
  if(state?.family?.length&&stages[state.stage])return state
 }catch{/* Private browsing */}
 return fresh()
}
