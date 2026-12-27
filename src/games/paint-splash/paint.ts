export const width=900,height=720
export type Picture={page:string,show:boolean,lock:boolean,paint:string,preview:string}
export type Entry=Picture&{id:number}
export type Point={x:number,y:number}
export const tools=['Brush','Splash','Fill','Eraser'] as const
export type Pen={tool:typeof tools[number],size:number,color:string,lock:boolean}

// Four neighbors keep diagonally touching regions separate. Each pixel enters once.
export function region(w:number,h:number,start:number,lines?:Uint8Array,pixels?:Uint32Array){
  const seen=new Uint8Array(w*h)
  if(start<0||start>=w*h||lines?.[start])return seen
  const queue=new Uint32Array(w*h)
  const target=pixels?.[start]
  let count=0
  function visit(i:number){
    if(seen[i]||lines?.[i]||(pixels&&pixels[i]!==target))return
    seen[i]=1
    queue[count++]=i
  }
  visit(start)
  for(let n=0;n<count;n++){
    const i=queue[n]
    if(i%w)visit(i-1)
    if(i%w!==w-1)visit(i+1)
    if(i>=w)visit(i-w)
    if(i<w*(h-1))visit(i+w)
  }
  return seen
}

export function same(a:Picture,b:Picture){
  return a.page===b.page&&a.show===b.show&&a.paint===b.paint
}

export function openBook(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('becca.paint-splash',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('pictures',{keyPath:'id'})
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
export async function bookAction<T>(action:(store:IDBObjectStore)=>IDBRequest<T>){
  const db=await openBook()
  try{
    return await new Promise<T>((resolve,reject)=>{
      const tx=db.transaction('pictures','readwrite')
      const req=action(tx.objectStore('pictures'))
      tx.oncomplete=()=>resolve(req.result)
      tx.onabort=()=>reject(tx.error)
    })
  }finally{db.close()}
}

export function sheetSettings(page:string,show=true,lock=true){
  const visible=!!page&&show
  return {page,show:visible,lock:visible&&lock}
}

// Tapping on ink should still color the closest open area.
export function tapTarget(w:number,h:number,start:number,walls:Uint8Array){
  if(!walls[start])return start
  const x=start%w,y=Math.floor(start/w)
  let best=121,target=-1
  for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++){
    const dist=dx*dx+dy*dy
    if(dist>=best||x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue
    const i=start+dy*w+dx
    if(!walls[i]){target=i;best=dist}
  }
  return target
}

export type View=Point&{scale:number}
export const fit:View={x:0,y:0,scale:1}
// Positions are relative to the middle of the viewport in CSS pixels.
export function zoom(view:View,scale:number,from:Point,to:Point,paper:Point,viewport:Point):View{
  const level=Math.min(6,Math.max(1,scale))
  if(level===1)return fit
  function offset(axis:'x'|'y'){
    const limit=Math.max(0,(paper[axis]*level-viewport[axis])/2)
    const next=to[axis]-(from[axis]-view[axis])*level/view.scale
    return Math.min(limit,Math.max(-limit,next))
  }
  return {scale:level,x:offset('x'),y:offset('y')}
}
