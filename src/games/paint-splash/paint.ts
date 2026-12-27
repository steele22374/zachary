export const width=900,height=720
export type Picture={page:string,show:boolean,lock:boolean,paint:string,preview:string}
export type Entry=Picture&{id:number}
export type Point={x:number,y:number}
export const tools=['Brush','Splash','Fill','Eraser'] as const
export type Pen={tool:typeof tools[number]|Stamp,size:number,color:string,lock:boolean}
// One path per stamp, shared by the palette icon and the paint layer.
export const stamps={
  Heart:'M0 44C-98 -18 -26 -69 0 -27C26 -69 98 -18 0 44Z',
  Star:'M0 -49L14 -15 47 -11 23 12 29 44 0 29 -29 44 -23 12 -47 -11 -14 -15Z',
  Flower:'M-14 -25C-19 -56 19 -56 14 -25C40 -45 59 -10 28 0C59 10 40 45 14 25C19 56 -19 56 -14 25C-40 45 -59 10 -28 0C-59 -10 -40 -45 -14 -25ZM-12 0A12 12 0 1 0 12 0A12 12 0 1 0 -12 0Z',
  Bow:'M-12 -11Q-52 -52 -45 -2Q-52 38 -13 10L-31 46L-11 39L0 14L11 39L31 46L13 10Q52 38 45 -2Q52 -52 12 -11Q0 -20 -12 -11ZM-8 0A8 8 0 1 0 8 0A8 8 0 1 0 -8 0Z',
  Bolt:'M2 -47H36L10 -8H38L-24 49L-10 10H-38Z',
  Butterfly:'M0 -8C-69 -90 -57 8 -25 4C-67 26 -14 67 0 12C14 67 67 26 25 4C57 8 69 -90 0 -8Z'
} as const
export type Stamp=keyof typeof stamps
export const isStamp=(tool:Pen['tool']):tool is Stamp=>Object.hasOwn(stamps,tool)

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
