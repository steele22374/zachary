export const size=32
export const buildings=['House','Cottage','Apartments','Treehouse','Bakery','Shop','Cafe','School','Library','Fire Station','Hospital','Police','Town Hall','Cinema','Pet Shop','Castle','Lighthouse','Ice Cream','Train Station','Aquarium','Airport'] as const
export const scenery=['Road','Bridge','Path','Park','Playground','Pool','Fountain','Ferris Wheel','Tree','Pine','Palm','Flowers','Hedge','Fence','Lamp','Bench','Pond','Tent','Windmill','Statue','Swing','Garden','Bus Stop','Sailboat','Carousel'] as const
export const kinds=[...buildings,...scenery] as const
export const furniture=['Bed','Sofa','Table','Chair','Rug','Lamp','Plant','Books','TV','Desk','Bath','Kitchen','Toy','Piano','Wardrobe'] as const
export type Kind=typeof kinds[number]
export type Room={floor:string,inside:string,items:Record<string,{kind:typeof furniture[number],color:string,rotation:number}>}
export type Tile=Room&{kind:Kind,wall:string,roof:string,door:string,trim:string,style:number,rotation:number,decor:number,name:string,owner:string,locked:boolean,crossing?:boolean,levels?:Record<string,Room>}
export type Person={id:string,name:string,skin:string,hair:string,shirt:string,pants:string,shoes:string,hat:string,hairStyle:number,hatStyle:number,outfit:number,pet:number,face:number,job:string,hobby:string,home:number,personality:string}
export type Ground={kind:'Land'|'Water'}
export type World={ground?:Record<string,Ground>,tiles:Record<string,Tile>,people:Record<string,Person>}
export const key=(x:number,z:number)=>z*size+x
export const water=(x:number,z:number)=>x===5+Math.round(Math.sin(z*.26))||z>=30
export function wet(w:World,x:number,z:number){
 if(x<0||x>=size||z<0||z>=size)return true
 const value=w.ground?.['g'+key(x,z)]
 return value?value.kind==='Water':water(x,z)
}
export const daySeconds=720

export const palette=['#ff686e','#ff9056','#ffbe42','#ffe87e','#aad954','#3ab883','#55e5c6','#69d6ff','#4383dd','#5356ab','#9865d6','#e296fc','#fa88be','#ffc3c2','#fff6d8','#ffffff','#bbd5dc','#5c7798','#263453','#7f5043','#c3855a','#e7a86e','#f5c5a6','#945c43']
export const jobs=['Baker','Doctor','Teacher','Firefighter','Librarian','Barista','Vet','Artist','Student','Builder','Sailor','Shopkeeper']
export const hobbies=['Reading','Dancing','Gardening','Movies','Swimming','Pets','Sports','Rides','Music','Exploring']
export const moods=['Silly','Kind','Curious','Dreamy','Brave','Shy']
export const names=['Poppy','Milo','Nori','Sunny','Clover','Wren','Indy','Pip','Maple','Finn','Coco','River','Pippa','Juno','Sage','Ziggy','Lulu','Theo','Penny','Basil','Ash','Suki','Daisy','Teddy','Sky','Rosie','Kit','Remy','Honey','Ollie']
function furnish(kind:Kind,color:string):Tile['items']{
 if(!buildings.some(b=>b===kind))return {}
 const items:Tile['items']={}
 const place=(n:number,k:typeof furniture[number],tint:string,r=0)=>{items[n]={kind:k,color:tint,rotation:r}}
 place(0,'Plant','#57ba89')
 place(4,'Books','#dd9e59')
 place(12,'Rug',color)
 if(['Cafe','Bakery','Ice Cream'].includes(kind)){
   place(2,'Kitchen',color)
   for(const n of [11,13]){place(n,'Table','#ffc569');place(n+5,'Chair',color,2)}
 }else if(['School','Library'].includes(kind)){
   place(2,'Desk',color)
   for(const n of [10,12,14,20,22,24])place(n,'Desk','#fdb34c',2)
 }else if(kind==='Hospital'){
   place(1,'Bed','#74ddd5');place(3,'Bed','#74ddd5');place(14,'Lamp',color);place(21,'Desk',color)
 }else if(['Shop','Pet Shop','Aquarium'].includes(kind)){
   place(2,'Books',color);place(10,'Toy','#fd8aa3');place(14,'Toy','#ffda79');place(18,'Desk',color)
 }else if(kind==='Cinema'){
   place(2,'TV',color)
   for(const n of [11,12,13,21,22,23])place(n,'Chair','#ed6158',2)
 }else{
   place(2,'Sofa',color);place(18,'Table','#d89467')
   if(['House','Treehouse','Apartments','Cottage'].includes(kind)){place(5,'Bed',color,1);place(9,'Lamp','#ffcb51')}
 }
 return items
}
export function makeTile(kind:Kind,i=0):Tile{
 const color=palette[[0,8,12,5,10,1,4,7][i%8]]
 return {kind,wall:palette[[14,3,13,15,7,14,6,13][i%8]],roof:color,door:palette[[5,0,2,8,1][i%5]],trim:'#ffffff',style:i%4,rotation:0,decor:i%6,name:'',locked:false,owner:'',inside:'#ffe7cd',floor:'#e3b37c',items:furnish(kind,color)}

}
export function newPerson(i:number,home:number):Person{
 return {id:'p'+i,name:names[i%names.length],home,job:jobs[i%jobs.length],hobby:hobbies[(i*3)%hobbies.length],personality:moods[i%6],skin:palette[[22,21,23,22,20][i%5]],hair:palette[[19,18,2,20,9,1,13][i%7]],shirt:palette[(i*5)%14],pants:palette[[9,5,8,18][i%4]],shoes:palette[[1,18,15][i%3]],hat:palette[(i*7+2)%13],hairStyle:i%6,hatStyle:Math.floor(i/2)%6,outfit:(i+3)%6,pet:i%3?0:1+Math.floor(i/3)%5,face:Math.floor(i/3)%6}
}
export function seed():World{
 const tiles:World['tiles']={},people:World['people']={}
 function add(x:number,z:number,k:Kind,i=0,rotation=0){
   const n=key(x,z)
   tiles[n]={...makeTile(k,i),rotation}
   return n
 }
 for(const x of [9,13,17,21,25])for(let z=8;z<=24;z++)add(x,z,'Road')
 for(const z of [8,12,16,20,24])for(let x=z===16?2:9;x<=25;x++)add(x,z,water(x,z)?'Bridge':'Road')
 const homes:number[]=[]
 const lots:Kind[][]=[
 ['Cottage','School','Library','Treehouse','Apartments','Train Station','Castle','Bakery'],
 ['House','Fire Station','Shop','Cottage','Cafe','Town Hall','Hospital','House'],
 ['Police','House','Treehouse','Bakery','Ice Cream','Apartments','Cinema','Pet Shop'],
 ['Lighthouse','Aquarium','House','Cottage','Shop','House','School','Cottage']]
 lots.forEach((row,j)=>row.forEach((kind,i)=>{
   const x=10+2*i,z=11+j*4
   const n=add(x,z,kind,i+j*3,0)
   if(['House','Cottage','Apartments','Treehouse'].includes(kind))homes.push(n)
   if(!tiles[key(x+1,z)])add(x+1,z,(i+j)%2?'Tree':'Flowers',i)
   if(!tiles[key(x+1,z-2)])add(x+1,z-2,['Lamp','Bench','Flowers','Tree','Bus Stop'][(i+j)%5] as Kind,i)
   const park:Kind[]=['Pine','Park','Swing','Playground','Fountain','Garden','Pool','Windmill','Tree','Statue','Ferris Wheel','Carousel']
   add(x,z-2,park[(i+j*3)%park.length],i)
 }))
 for(let i=0;i<30;i++)people['p'+i]=newPerson(i,homes[i%homes.length])
 for(let z=1;z<30;z++)for(let x=1;x<31;x++){
   if(tiles[key(x,z)]||water(x,z)||x>=8&&x<=26&&z>=7&&z<=25)continue
   if((x*67+z*23+x*z*3)%13<2)add(x,z,z>=27?'Palm':x<8?'Pine':'Tree',x+z)
 }
 for(let z=1;z<8;z++)add(17,z,'Road')
 add(16,1,'Train Station',1)
 add(18,1,'Airport',0)
 for(let x=12;x<=22;x++)if(x!==17)add(x,2,'Path')
 add(9,30,'Sailboat');add(24,31,'Sailboat')
 return {tiles,people}
}

export type Change={key:string,before:Tile|Person|Ground|null,after:Tile|Person|Ground|null}
export const isPerson=(k:string)=>/^p\d+$/.test(k)
export const read=(w:World,k:string):Change['after']=>k.startsWith('g')?w.ground?.[k]??null:(isPerson(k)?w.people:w.tiles)[k]??null
export const inverse=(changes:Change[])=>changes.map(({key,before,after})=>({key,before:after,after:before}))
const int=(x:number,max:number)=>Number.isInteger(x)&&x>=0&&x<max
const color=(x:string)=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)
const label=(s:string)=>typeof s==='string'&&s.length<=24&&!/[\u0000-\u001f<>]/.test(s)
// Original saves store the first room inline. Keep those objects unchanged
// until a player edits an upstairs room or adds a basement.
export function floorCount(t:Tile){
 const built=t.kind==='Apartments'?3:['Hospital','School','Police','Town Hall'].includes(t.kind)?2:1
 return t.levels?.[3]?3:t.levels?.[2]?Math.max(built,2):built
}
export function roomAt(t:Tile,n:number):Room{
 if(n===1)return {inside:t.inside,floor:t.floor,items:t.items}
 return t.levels?.[n]??{inside:n===0?'#a7c1db':'#fff0d3',floor:n===0?'#908ca7':'#edc595',items:{}}
}
export function editRoom(t:Tile,n:number,patch:Partial<Room>):Tile{
 return n===1?{...t,...patch}:{...t,levels:{...t.levels,[n]:{...roomAt(t,n),...patch}}}
}
function validRoom(r:Room){
 return r&&color(r.floor)&&color(r.inside)&&r.items&&typeof r.items==='object'&&!Array.isArray(r.items)&&
 Object.entries(r.items).every(([i,item])=>String(+i)===i&&int(+i,25)&&Object.keys(item).length===3&&furniture.includes(item.kind)&&color(item.color)&&int(item.rotation,4))
}
function validTile(t:Tile){
 const extra=t.levels
 if(extra!==undefined){
   if(!buildings.some(k=>k===t.kind)||!extra||Array.isArray(extra)||typeof extra!=='object')return false
   if(!Object.entries(extra).every(([k,r])=>['0','2','3'].includes(k)&&Object.keys(r).length===3&&validRoom(r)))return false
   if(extra[3]&&floorCount({...t,levels:undefined})<2&&!extra[2])return false
 }
 if(t.crossing!==undefined&&(t.kind!=='Road'||typeof t.crossing!=='boolean'))return false
 return Object.keys(t).length===(extra?15:14)+(t.crossing===undefined?0:1)&&kinds.includes(t.kind)&&[t.wall,t.roof,t.door,t.trim].every(color)&&int(t.style,4)&&int(t.rotation,4)&&int(t.decor,6)&&typeof t.locked==='boolean'&&label(t.name)&&typeof t.owner==='string'&&t.owner.length<=32&&validRoom(t)
}
function validPerson(p:Person){
 return Object.keys(p).length===17&&[p.skin,p.hair,p.shirt,p.pants,p.shoes,p.hat].every(color)&&
 [p.hairStyle,p.hatStyle,p.outfit,p.face].every(n=>int(n,6))&&int(p.pet,7)&&label(p.name)&&jobs.includes(p.job)&&hobbies.includes(p.hobby)&&moods.includes(p.personality)&&int(p.home,1024)
}
// Optimistic compare-and-swap per lot. A stale undo cannot overwrite a sibling's work.
export function apply(w:World,changes:Change[],actor:string):World{
 if(!Array.isArray(changes)||!changes.length||changes.length>128)throw Error('Choose a shorter route')
 const tiles={...w.tiles},people={...w.people}
 let ground=w.ground
 for(const {key:k,before,after} of changes){
   if(typeof k!=='string'||!/^[pg]?(0|[1-9]\d{0,3})$/.test(k))throw Error('Invalid address')
   const old=read({tiles,people,ground},k)
   if(JSON.stringify(old)!==JSON.stringify(before))throw Error('That spot has changed. Try again!')
   if(k.startsWith('g')){
     const n=+k.slice(1)
     if(!int(n,1024)||tiles[n])throw Error('Paint empty ground only')
     if(!ground||ground===w.ground)ground={...ground}
     if(after===null)delete ground[k]
     else{
       if(!('kind' in after)||Object.keys(after).length!==1||!['Land','Water'].includes(after.kind))throw Error('Invalid terrain')
       ground[k]=after as Ground
     }
   }else if(isPerson(k)){
     if(!int(+k.slice(1),60))throw Error('Town is full')
     if(after===null){delete people[k];continue}
     if(!('id' in after)||after.id!==k||!validPerson(after))throw Error('Check your resident')
     people[k]=after
   }else{
     const n=+k,t=tiles[k]
     if(!int(n,1024))throw Error('Outside town')
     if(t?.locked&&t.owner!==actor)throw Error('Protected by its builder')
     if(after===null){delete tiles[k];continue}
     if(!('owner' in after)||!validTile(after))throw Error('Check your building')
     if(t&&t.owner!==actor&&(after.owner!==t.owner||after.locked)&&!(t.owner===''&&after.owner===actor&&after.locked))throw Error('Only the builder can lock it')
     if(t?.owner===actor&&after.owner!==actor&&after.owner!=='')throw Error('Builder mismatch')
     if(!t&&after.owner!==actor&&after.owner!==''){
       const moved=changes.some(c=>c.after===null&&JSON.stringify(c.before)===JSON.stringify(after))
       if(!moved)throw Error('Builder mismatch')
     }
     if(wet({tiles,people,ground},n%32,Math.floor(n/32))!==['Bridge','Sailboat'].includes(after.kind))throw Error('Try a bridge or boat on water')
     tiles[k]=after
   }
 }
 return ground&&Object.keys(ground).length?{tiles,people,ground}:{tiles,people}
}
