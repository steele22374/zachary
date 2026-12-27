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
