export const flavors=[
  ['Vanilla','🍦','#fff1bb'],['Chocolate','🍫','#a45a3d'],['Strawberry','🍓','#ff86a8'],
  ['Mint chip','🌿','#7ae7be'],['Blueberry','🫐','#aa93ff'],['Mango','🥭','#ffb635']
] as const
export const extras=[
  ['Sprinkles','🌈'],['Cherry','🍒'],['Fudge','🍫'],['Cookie','🍪'],['Blueberries','🫐'],['Mallows','☁️']
] as const
export type Base='Cup'|'Cone'
export type Treat={base:Base,scoops:number[],toppings:number[]}
export type Request={guest:number,order:Treat}
export const empty=():Treat=>({base:'Cone',scoops:[],toppings:[]})
const random=(n:number)=>Math.floor(Math.random()*n)
function sample(n:number,count:number){
  const pool=Array.from({length:n},(_,i)=>i)
  return Array.from({length:count},()=>pool.splice(random(pool.length),1)[0])
}
export function customer(previous?:Request):Request{
  const guest=previous?(previous.guest+1+random(5))%6:random(6)
  const base=previous&&random(3)!==0?(previous.order.base==='Cup'?'Cone':'Cup'):random(2)?'Cone':'Cup'
  return {guest,order:{base,scoops:sample(flavors.length,previous?1+random(3):2),toppings:sample(extras.length,previous?1+random(2):1)}}
}
export function scoop(t:Treat,i:number){
  return t.scoops.length>=3?t:{...t,scoops:[...t.scoops,i]}
}
export function toggle(t:Treat,i:number){
  if(t.toppings.includes(i))return {...t,toppings:t.toppings.filter(n=>n!==i)}
  return !t.scoops.length||t.toppings.length>=2?t:{...t,toppings:[...t.toppings,i]}
}
export function price(t:Treat){return 1+t.scoops.length*2+t.toppings.length}
function difference(want:number[],got:number[]){
  const rest=got.slice()
  let missing=0
  for(const n of want){
    const i=rest.indexOf(n)
    if(i===-1)missing++
    else rest.splice(i,1)
  }
  return Math.max(missing,rest.length)
}
export function review(order:Treat,t:Treat){
  const base=order.base!==t.base
  const scoops=difference(order.scoops,t.scoops)
  const toppings=difference(order.toppings,t.toppings)
  const mistakes=Number(base)+scoops+toppings
  const happy=mistakes===0?2:mistakes===1&&scoops<order.scoops.length?1:0
  const tip=[0,1,3][happy]
  const text=happy===2?'I love it! Just what I wanted!':
    (happy?'Yum! ':'Oops! ')+(base?'I wanted a '+order.base.toLowerCase()+'.':scoops?'The flavors are different.':'Check my toppings.')
  return {happy,tip,text,cost:price(order),total:price(order)+tip}
}
