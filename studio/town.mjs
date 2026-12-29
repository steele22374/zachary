import {seed,apply} from '../src/games/little-town/town.ts'
import {activeReaders} from './household.mjs'
import {reader} from './members.mjs'
import {fingerprint} from './device.mjs'

async function tables(db){
 await db.exec('CREATE TABLE IF NOT EXISTS town_backups (town TEXT, label TEXT, stamp INTEGER, revision INTEGER, data TEXT, PRIMARY KEY(town,stamp))')
 await db.exec('CREATE TABLE IF NOT EXISTS town_pass (id TEXT PRIMARY KEY, town TEXT, actor TEXT, label TEXT, expires INTEGER)')
}
const instance=(env,k)=>env.TOWNS.get(env.TOWNS.idFromName(k))
export async function townRoute(request,env){
 const origin=request.headers.get('Origin')
 if(!['https://zb-game-hub.pages.dev','https://steele22374.github.io'].includes(origin))return new Response(null,{status:403})
 const json=(data,status)=>Response.json(data,{status,headers:{'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store'}})
 const db=env.DB
 if(request.headers.get('Upgrade')==='websocket'){
   const id=new URL(request.url).searchParams.get('ticket')
   if(!id||!/^[a-f0-9-]{36}$/.test(id))return json({},403)
   const pass=await db.prepare('DELETE FROM town_pass WHERE id=? AND expires>unixepoch() RETURNING town,actor,label').bind(id).first()
   if(!pass)return json({},401)
   return instance(env,pass.town).fetch('https://internal/join',{headers:{Upgrade:'websocket',player:encodeURIComponent(JSON.stringify(pass))}})
 }
 if(request.method!=='POST'||!(Number(request.headers.get('Content-Length'))<=512))return json({},400)
 const {secret,scope}=await request.json().catch(()=>({}))||{}
 if(typeof secret!=='string'||!/^[a-f0-9]{64}$/.test(secret))return json({},401)
 const owner=await reader(db,await fingerprint(env.PARENT_KEY,'album:'+secret))
 const member=await db.prepare('SELECT a.name FROM ('+activeReaders+') r JOIN family_accounts a USING(owner) WHERE r.owner=?').bind(owner).first()
 if(!member)return json({},401)
 const actor=(await fingerprint(env.PARENT_KEY,'town:'+owner)).slice(0,22)
 const town=scope==='family'?'family':'private-'+actor
 await tables(db)
 const ticket=crypto.randomUUID()
 await db.batch([db.prepare('DELETE FROM town_pass WHERE expires<=unixepoch()'),db.prepare('INSERT INTO town_pass VALUES(?,?,?,?,unixepoch()+35)').bind(ticket,town,actor,member.name)])
 return json({ticket})
}
export async function manageTowns(env,data,reply){
 const db=env.DB
 await tables(db)
 if(data.action==='town-list'){
   const {results}=await db.prepare('SELECT town,label,stamp,revision FROM town_backups ORDER BY stamp DESC LIMIT 250').all()
   return reply({backups:results})
 }
 if(typeof data.town!=='string'||!Number.isSafeInteger(data.stamp))return reply({error:'Pick a snapshot'},400)
 const row=await db.prepare('SELECT data FROM town_backups WHERE town=? AND stamp=?').bind(data.town,data.stamp).first()
 if(!row)return reply({error:'Backup expired'},409)
 return instance(env,data.town).fetch('https://internal/restore',{method:'POST',body:row.data})
}

export class Town {
 constructor(ctx,env){
   this.ctx=ctx;this.env=env
   ctx.blockConcurrencyWhile(async()=>{
     const sql=ctx.storage.sql
     sql.exec('CREATE TABLE IF NOT EXISTS save (id INTEGER PRIMARY KEY,data TEXT)')
     this.state=JSON.parse(sql.exec('SELECT data FROM save WHERE id=1').toArray()[0]?.data||'null')||{world:seed(),rev:0,history:[],backup:0}
   })
 }
 write(state){
   const data=JSON.stringify(state)
   if(new TextEncoder().encode(data).length>1500000)throw Error('Town is full')
   this.ctx.storage.sql.exec('INSERT OR REPLACE INTO save VALUES (1,?)',data)
   this.state=state
 }
 broadcast(message,skip){
   const data=JSON.stringify(message)
   for(const ws of this.ctx.getWebSockets())if(ws!==skip)try{
     if(ws.deserializeAttachment().until<Date.now())ws.close(4001,'Refresh')
     else ws.send(data)
   }catch{}
 }
 snapshot(ws,error){
   const {world,rev,history}=this.state
   ws.send(JSON.stringify({world,rev,history,actor:ws.deserializeAttachment().actor,error}))
 }
 async backup(state){
   const db=this.env.DB,k=state.town,stamp=Date.now()
   await db.batch([db.prepare('INSERT OR REPLACE INTO town_backups VALUES(?,?,?,?,?)').bind(k,state.label,stamp,state.rev,JSON.stringify(state.world)),
    db.prepare('DELETE FROM town_backups WHERE town=? AND stamp NOT IN (SELECT stamp FROM town_backups WHERE town=? ORDER BY stamp DESC LIMIT 24)').bind(k,k)])
 }
 async fetch(request){
   if(request.method==='POST'){
     const world=await request.json()
     return this.ctx.blockConcurrencyWhile(async()=>{
       const state=this.state
       await this.backup(state)
       this.write({...state,world,rev:state.rev+1,history:[{by:'Parent',what:'Restored town',at:Date.now()}],backup:Date.now()})
       for(const ws of this.ctx.getWebSockets())this.snapshot(ws,'Town restored by parent')
       return Response.json({saved:true})
     })
   }
   const p=JSON.parse(decodeURIComponent(request.headers.get('player')))
   const [client,ws]=Object.values(new WebSocketPair())
   this.ctx.acceptWebSocket(ws)
   ws.serializeAttachment({...p,until:Date.now()+900000})
   this.snapshot(ws)
   return new Response(null,{status:101,webSocket:client})
 }
 webSocketMessage(ws,text){
   const {town,actor,label,until}=ws.deserializeAttachment()
   if(Date.now()>until)return ws.close(4001,'Refresh')
   if(typeof text!=='string'||text.length>80000)return ws.close(1009,'Too big')
   try{
     const {changes,cursor,nonce}=JSON.parse(text)
     if(Number.isInteger(cursor)&&cursor>=0&&cursor<1024)return this.broadcast({cursor,actor,label},ws)
     if(!Number.isSafeInteger(nonce))throw Error()
     const world=apply(this.state.world,changes,actor)
     const first=changes[0]
     const item=first.after||first.before
     if(!item)throw Error('Empty spot')
     const event={by:label,what:(first.after?'Edited ':'Removed ')+(item.kind||item.name)+(changes.length>1?' × '+changes.length:''),at:Date.now()}
     const history=[event,...this.state.history].slice(0,30)
     const state={...this.state,world,town,label:town==='family'?'Family Town':label,history,rev:this.state.rev+1}
     const save=Date.now()-state.backup>600000
     if(save)state.backup=Date.now()
     this.write(state)
     this.broadcast({changes,actor,nonce,rev:state.rev,event},ws)
     ws.send(JSON.stringify({ack:nonce,rev:state.rev,event}))
     if(save)this.ctx.waitUntil(this.backup(state).catch(()=>{this.state.backup=0}))
   }catch(e){this.snapshot(ws,e instanceof TypeError?'Check your change':e.message||'Try again')}
 }
 webSocketClose(ws,code){try{ws.close(code===1000?1000:1001)}catch{}}
}
