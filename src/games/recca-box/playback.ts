export function indexAt(times:number[],position:number){
 let i=0
 while(i+1<times.length&&position>=times[i+1])i++
 return i
}
export function clock(t:number){
 const seconds=Math.floor(Number.isFinite(t)?Math.max(0,t):0)
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
export function bookmark(id:string){
 try{
   const n=Number(localStorage.getItem('recca-story:'+id))
   return Number.isFinite(n)&&n>0&&n<300?n:0
 }catch{return 0}
}
export function remember(id:string,t:number){
 try{
   if(t>0)localStorage.setItem('recca-story:'+id,String(t))
   else localStorage.removeItem('recca-story:'+id)
 }catch{/* Playback also works without device storage. */}
}
