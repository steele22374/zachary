import {water,wet,read,type World,type Change} from './town.ts'

export const brushes=['Crosswalk','No crossing','Land','Water','Erase'] as const
export type Brush=typeof brushes[number]

export function paintSquares(world:World,path:number[],tool:Brush):Change[]{
 const changes:Change[]=[]
 for(const n of new Set(path)){
   const tile=world.tiles[n]
   if(tile?.locked)continue
   const key=String(n)
   if(tool==='Land'||tool==='Water'){
     const x=n%32,z=Math.floor(n/32)
     if(tile||wet(world,x,z)===(tool==='Water'))continue
     const reset=water(x,z)===(tool==='Water')
     changes.push({key:'g'+n,before:read(world,'g'+n),after:reset?null:{kind:tool}})
   }else if(tool==='Erase'){
     if(tile)changes.push({key,before:tile,after:null})
   }else if(tile?.kind==='Road'){
     const crossing=tool==='Crosswalk'
     if(tile.crossing!==crossing)changes.push({key,before:tile,after:{...tile,crossing}})
   }
 }
 if(tool==='Erase'){
   const removed=new Set(changes.map(c=>+c.key))
   const free=Object.keys(world.tiles).map(Number).filter(n=>!removed.has(n)&&['House','Treehouse','Apartments','Cottage'].includes(world.tiles[n].kind))
   const people=Object.values(world.people)
   const counts=new Map(free.map(n=>[n,people.filter(p=>p.home===n).length]))
   for(const p of people){
     if(!removed.has(p.home))continue
     const home=free.sort((a,b)=>counts.get(a)!-counts.get(b)!)[0]??0
     counts.set(home,(counts.get(home)||0)+1)
     if(home!==p.home)changes.push({key:p.id,before:p,after:{...p,home}})
   }
 }
 return changes
}
