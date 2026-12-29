import type {Kind} from './town.ts'

export const goods=['Apple','Cupcake','IcePop','Juice','Ball','Book'] as const
export type Good=typeof goods[number]
export type Pocket={coins:number,stars:number,bag:Good[]}
export const pocket=():Pocket=>({coins:6,stars:0,bag:[]})
export function loadPocket(value:string|null):Pocket{
  try{
    const p=JSON.parse(value||'null')
    if(Number.isSafeInteger(p.coins)&&p.coins>=0&&Number.isSafeInteger(p.stars)&&p.stars>=0&&
      Array.isArray(p.bag)&&p.bag.length<=8&&p.bag.every((g:Good)=>goods.includes(g)))return p
  }catch{/* Start with a fresh backpack if storage was cleared. */}
  return pocket()
}
export function buy(p:Pocket,item:Good){
  if(p.coins<2||p.bag.length>=8)return p
  return {...p,coins:p.coins-2,bag:[...p.bag,item]}
}
export function useItem(p:Pocket,index:number){
  if(!p.bag[index])return p
  return {...p,stars:p.stars+1,bag:p.bag.filter((_,i)=>i!==index)}
}
export const menus:Partial<Record<Kind,Good[]>>={
 Shop:['Apple','Juice','Ball','Book'],Bakery:['Cupcake','Apple'],Cafe:['Juice','Cupcake'],
 'Ice Cream':['IcePop','Juice'],'Pet Shop':['Ball','Apple'],Cinema:['Juice','IcePop']
}
export const games={
 'Fire Station':['Put out fires','Water','Flame','Tree'],
 Hospital:['Help patients','Heart','Sick','Flower'],
 Police:['Find lost pets','Pet','Pet','Ball'],
 Library:['Collect books','Book','Book','Cupcake'],
 Aquarium:['Feed fish','Fish','Fish','Ball'],
 'Town Hall':['Plant trees','Tree','Tree','Book'],
 Castle:['Find treasure','Coin','Coin','Apple'],
 Lighthouse:['Light the way','Sky','Star','Water'],
 'Train Station':['Pack the train','Bag','Bag','Tree'],
 Airport:['Load luggage','Bag','Bag','Water'],
 Cinema:['Catch stars','Star','Star','Book'],
 'Pet Shop':['Play fetch','Ball','Ball','Juice'],
 House:['Tidy up','Furniture','Ball','Flower'],
 Treehouse:['Pick apples','Tree','Apple','Flower'],
 Cottage:['Pick flowers','Flower','Flower','Tree'],
 Apartments:['Tidy up','Furniture','Book','Flower'],
 Shop:['Stock shelves','Work','Apple','Ball'],
 Bakery:['Bake cakes','Cupcake','Cupcake','Apple'],
 Cafe:['Serve juice','Juice','Juice','Ball'],
 'Ice Cream':['Serve treats','IcePop','IcePop','Cupcake']
} as const
