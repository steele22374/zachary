// Name, species, fur, markings, muzzle
export const pets = [
  ['Biscuit','Dog','#ffca79','#a95c34','#fff1ce'],
  ['Mochi','Cat','#ffc07e','#c76035','#fff2d8'],
  ['Clover','Rabbit','#fff9f3','#fba4bb','#fff'],
  ['Pip','Panda','#fffefa','#36344c','#fff'],
  ['Rusty','Fox','#ff8844','#85392b','#fff3dc'],
  ['Maple','Bear','#b8754a','#86432e','#ffe1ad'],
  ['Blue','Koala','#acbfd7','#667fa5','#f6fcff'],
  ['Penny','Pig','#ffb7c7','#e27593','#ffe3ea'],
  ['Sunny','Lion','#ffc65e','#ae4e24','#fff0bc'],
  ['Bandit','Raccoon','#a7a9c1','#46475e','#fff5ea'],
  ['Dot','Cow','#fffaf3','#594355','#ffbcc5'],
  ['Nori','Tiger','#ffad48','#653630','#fff6e2'],
  ['Waffles','Hamster','#edaf6f','#b67646','#fff1de'],
  ['Peaches','Sheep','#fffdf8','#bc876b','#ffe4cc'],
  ['Ziggy','Giraffe','#ffd774','#a75929','#ffebb6'],
  ['Coco','Monkey','#aa673c','#743c2f','#ffdcac'],
] as const
export const colors = [
  ['Pink','#ff569b'],['Blue','#419dff'],['Gold','#ffc22e'],
  ['Mint','#26cea1'],['Purple','#aa77f7'],['Red','#f63c4e'],
] as const
export const sections = ['Head','Neck','Glasses','Cheeks']
export const choices = [
  ['Bow','Crown','Daisy','Top hat','Tiara'],
  ['Bandana','Bow tie','Pearls','Bell','Scarf'],
  ['Round','Hearts','Stars','Shades','Party'],
  ['Freckles','Hearts','Stars','Flowers','Sparkles'],
]
export const steps = ['Shampoo','Rinse','Dry','Brush']
export const spots = [[126,111],[227,111],[101,184],[259,184],[144,275],[217,275]]
export type Look = {item:number,color:number}[]
export const blank = ():Look=>sections.map(()=>({item:-1,color:0}))
export type Wish = {slot:number,item:number,color:number}
export type Visit = {id:number,look:Look,wish:Wish,care:number[],points:number}
export type Book = {cash:number,visits:number,queue:number[],photos:Visit[]}

export function queue(last=-1,random=Math.random){
  const ids=pets.map((_,i)=>i)
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    const temp=ids[i];ids[i]=ids[j];ids[j]=temp
  }
  const first=last<0?ids.indexOf(0):ids[0]===last?1:0
  const temp=ids[first];ids[first]=ids[0];ids[0]=temp
  return ids
}
export function request(random=Math.random):Wish{
  const slot=Math.floor(random()*sections.length)
  return {slot,item:Math.floor(random()*choices[slot].length),color:Math.floor(random()*colors.length)}
}
export function grade(care:number[],look:Look,wish:Wish){
  const clean=Math.round(care.reduce((s,n)=>s+Math.min(3,n),0)*40/(3*spots.length))
  const brush=Math.round(care.filter(n=>n===4).length*20/spots.length)
  const style=Math.min(20,look.filter(l=>l.item>=0).length*10)
  const match=look[wish.slot].item===wish.item
  const favorite=look.some(l=>l.item>=0&&l.color===wish.color)
  const wishPoints=(match?10:0)+(favorite?10:0)
  const points=clean+brush+style+wishPoints
  return {clean,brush,style,match,favorite,wishPoints,points,stars:Math.ceil(points/20)}
}
export function finish(book:Book,visit:Visit):Book{
  const remaining=book.queue.slice(1)
  return {cash:book.cash+visit.points,visits:book.visits+1,
    queue:remaining.length?remaining:queue(visit.id),
    photos:[visit,...book.photos.filter(p=>p.id!==visit.id)]}
}
export function restore(value:string|null):Book{
  try{
    const b:Book=JSON.parse(value||'null')
    if(b&&Number.isSafeInteger(b.cash)&&Number.isSafeInteger(b.visits)&&
      Array.isArray(b.queue)&&b.queue.length&&b.queue.every(id=>Number.isInteger(id)&&pets[id])&&
      Array.isArray(b.photos)&&b.photos.every(p=>pets[p.id]&&p.look.length===4&&p.look.every(l=>colors[l.color])&&p.care.length===spots.length))return b
  }catch{/* A damaged save should not prevent starting the salon. */}
  return {cash:0,visits:0,queue:queue(),photos:[]}
}
export function stroke(care:number[],step:number,from:number[],to:number[]){
  const dx=to[0]-from[0],dy=to[1]-from[1]
  return care.map((n,i)=>{
    if(n!==step)return n
    const x=spots[i][0]-from[0],y=spots[i][1]-from[1]
    const t=Math.min(1,Math.max(0,(x*dx+y*dy)/(dx*dx+dy*dy||1)))
    return Math.hypot(x-t*dx,y-t*dy)<35?n+1:n
  })
}
