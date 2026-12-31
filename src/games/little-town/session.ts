import {albumKey} from '../../shared/Device'
import {studio} from '../../menu/studio'
import {apply,seed,inverse,type World,type Change} from './town'
export type Scope='family'|'mine'|'guest'
export type Log={by:string,what:string,at:number}
export const credential=()=>{try{return localStorage.getItem(albumKey)}catch{return null}}
type Hooks={
 world:(w:World)=>void, log:(l:Log[])=>void,status:(text:string)=>void, notice:(t:string)=>void,
 cursor:(id:string,label:string,i:number)=>void,signOut:()=>void
}
const localKey='little-town-guest-1'
export function connect(scope:Scope,h:Hooks){
 let live=false,closed=false,actor='guest',ws:WebSocket|undefined,timer=0,nonce=0,lastCursor=0
 let world:World=seed(),history:Log[]=[]
 let past:Change[][]=[],future:Change[][]=[]
 const pending=new Set<number>()
 let renew=0
 const secret=credential()
 const refresh=()=>{h.world(world);h.log(history)}
 function post(changes:Change[]){
   if(!live){h.notice('Connecting to town…');return false}
   try{
     const next=apply(world,changes,actor)
     if(scope==='guest'){
       localStorage.setItem(localKey,JSON.stringify(next))
     }else{
       if(!ws||ws.readyState!==1)throw Error('Reconnecting…')
       const data=JSON.stringify({nonce:++nonce,changes})
       if(data.length>80000)throw Error('Try a shorter road')
       ws.send(data);pending.add(nonce);h.status('Saving…')
     }
     world=next
     h.world(world)
     return true
   }catch(e){h.notice(e instanceof Error?e.message:'Could not save');return false}
 }
 function disconnect(){
   if(closed)return
   live=false;clearTimeout(renew)
   if(pending.size)h.notice('Connection lost. Checking your changes…')
   h.status('Reconnecting…')
   timer=window.setTimeout(open,1800)
 }
 async function open(){
   if(closed)return
   try{
     if(!secret||secret!==credential())return h.signOut()
     const r=await fetch(studio+'/town',{method:'POST',body:JSON.stringify({secret,scope}),signal:AbortSignal.timeout(12000)})
     if(closed)return
     if(r.status===401)return h.signOut()
     if(!r.ok)throw Error()
     const {ticket}=await r.json()
     if(closed)return
     ws=new WebSocket(studio.replace('https:', 'wss:')+'/town?ticket='+encodeURIComponent(ticket))
     const current=ws
     function refreshPass(){
       if(pending.size){renew=window.setTimeout(refreshPass,1000);return}
       current.close()
     }
     renew=window.setTimeout(refreshPass,840000)
     ws.onmessage=e=>{
       if(closed)return
       const msg=JSON.parse(e.data)
       if(msg.world){
         live=true;actor=msg.actor;world=msg.world;history=msg.history
         pending.clear();past=[];future=[]
         if(msg.error)h.notice(msg.error)
         h.status('Saved');refresh()
       }else if(msg.changes){
         try{
           world=apply(world,msg.changes,msg.actor)
           history=[msg.event,...history].slice(0,30)
           refresh()
         }catch{ws?.close();h.notice('Two edits on the same spot. Refreshing…')}
       }else if(msg.ack){
         pending.delete(msg.ack)
         if(!pending.size)h.status('Saved')
         history=[msg.event,...history].slice(0,30);h.log(history)
       }else if(msg.cursor!=null)h.cursor(msg.actor,msg.label,msg.cursor)
     }
     ws.onclose=disconnect
   }catch{disconnect()}
 }
 if(scope==='guest'){
   try{world=JSON.parse(localStorage.getItem(localKey)||'null')||world}catch{h.notice('Device storage unavailable')}
   live=true;h.status('On device');refresh()
 }else{h.status('Connecting…');void open()}
 return {
   get world(){return world},get actor(){return actor},
   get busy(){return !!pending.size},
   get undoable(){return past.length>0},get redoable(){return future.length>0},
   commit(changes:Change[]){
     if(!changes.length||!post(changes))return false
     past=[...past.slice(-39),changes];future=[];return true
   },
   undo(redo=false){
     const source=redo?future:past,target=redo?past:future
     const changes=source.at(-1)
     if(changes&&!redo&&!changes.some(c=>c.after&&'owner' in c.after))for(const c of changes){
       if(c.after!==null)continue
       const before=c.before
       if(before&&'owner' in before&&before.owner&&before.owner!==actor)
         c.before={...before,owner:actor}
     }
     if(changes&&post(redo?changes:inverse(changes))){source.pop();target.push(changes);return true}
     return false
   },
   cursor(i:number){
     if(ws?.readyState===1&&performance.now()-lastCursor>130){ws.send(JSON.stringify({cursor:i}));lastCursor=performance.now()}
   },
   close(){closed=true;clearTimeout(timer);clearTimeout(renew);ws?.close()}
 }
}
