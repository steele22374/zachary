export const names=['Daisy Dog','Basket Kitten','Carrot Patch','Pony Meadow','Bamboo Baby','Splash Time','Autumn Fox','Sleepy Koala','Turtle Reef','Snow Day','Otter Buddies','Dolphin Leap','Cupcake Party','Fairy Cottage','Rainbow Ride','Sandcastle','Little Ducklings','Fluffy Cow','Berry Hedgehog','Forest Fawn']
export const sizes=[2,3,4,5,6,8]
export function edge(i:number,n:number){
 return i<n||i>=n*(n-1)||i%n===0||i%n===n-1
}
export function shuffle(ids:number[]){
 const out=ids.slice()
 for(let i=out.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
// Every seam belongs to both neighbors. Reverse its normal on the return trip.
export function sides(i:number,n:number){
 const sign=(k:number)=>Math.sin(k*73.28+7.1)>0?1:-1
 return [i<n?0:-sign(i-n+101),i%n===n-1?0:sign(i),i>=n*(n-1)?0:sign(i+101),i%n===0?0:-sign(i-1)]
}
export function shape(i:number,n:number){
 let x=(i%n)*100,y=Math.floor(i/n)*100
 let path='M'+x+' '+y
 sides(i,n).forEach((s,d)=>{
   const a=[1,0,-1,0][d],b=[0,1,0,-1][d]
   const at=(u:number,v=0)=>[x+u*a+s*v*b,y+u*b-s*v*a].join(' ')+' '
   if(s)path+='L'+at(34)+'C'+at(52)+at(33,10)+at(40,20)+'C'+at(44,27)+at(56,27)+at(60,20)+'C'+at(67,10)+at(48)+at(66)
   path+='L'+at(100)
   x+=100*a;y+=100*b
 })
 return path+'Z'
}
export function fits(i:number,n:number,x:number,y:number){
 return Math.abs(x*n-i%n-.5)<=.5&&Math.abs(y*n-Math.floor(i/n)-.5)<=.5
}
export type RecordBook=Record<string,number[]>
export function readBook(raw:string|null):RecordBook{
 const book:RecordBook={}
 try{
   for(const [key,list] of Object.entries(JSON.parse(raw||'{}'))){
     const [id,count]=key.split('-')
     const n=Number(count)
     const known=Object.hasOwn(names,id)&&id!=='length'||/^(paint|pet|house|snow)[1-9]\d{0,15}$/.test(id)
     if(known&&key===id+'-'+n&&sizes.includes(n)&&Array.isArray(list))
       book[key]=Array.from(new Set<number>(list.filter(i=>Number.isInteger(i)&&i>=0&&i<n*n)))
   }
 }catch{}
 return book
}
