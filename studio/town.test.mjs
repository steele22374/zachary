import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {Town,townRoute,manageTowns} from './town.mjs'
import {fingerprint} from './device.mjs'
import {familyTables} from './household.mjs'
import {seed,read,apply,inverse,makeTile,key} from '../src/games/little-town/town.ts'
function database(){
 const d=new DatabaseSync(':memory:')
 return {exec:q=>d.exec(q),batch:ops=>ops.map(op=>op.run()),prepare(q){
   const stmt=d.prepare(q)
   const bind=(...a)=>({run:()=>stmt.run(...a),first:()=>stmt.get(...a),all:()=>({results:stmt.all(...a)})})
   return {...bind(),bind}
 }}
}
test('every seeded lot, home and resident round trips and road intersections stay open',()=>{
 const w=seed()
 for(const k in {...w.tiles,...w.people}){
   const before=read(w,k)
   assert.deepEqual(read(apply(w,[{key:k,before,after:before}],'owner'),k),before)
 }
 for(let z=8;z<=24;z++)for(let x=9;x<=25;x++){
   if((x-9)%4===0||z%4===0)assert.equal(w.tiles[key(x,z)].kind,'Road')
 }
 for(const p of Object.values(w.people))assert.ok(w.tiles[p.home])
})
test('changes are atomic, reversible, and cannot bypass locks or stale edits',()=>{
 const w=seed(),after={...makeTile('House'),owner:'a',locked:true}
 const add=[{key:'0',before:null,after}]
 const next=apply(w,add,'a')
 assert.throws(()=>apply(next,inverse(add),'b'))
 assert.throws(()=>apply(next,add,'a'))
 assert.deepEqual(apply(next,inverse(add),'a'),w)
 assert.throws(()=>apply(w,[...add,{...add[0],key:'1025'}],'a'))
 assert.ok(!w.tiles[0])
})
test('family tickets are one-use, shared between accounts only by choice',async()=>{
 const env={PARENT_KEY:'test',DB:database()},db=env.DB
 await familyTables(db)
 const spaces=[]
 env.TOWNS={idFromName:s=>s,get:s=>({fetch:()=>{spaces.push(s);return Response.json({})}})}
 const post=(secret,scope)=>townRoute(new Request('https://test/town',{method:'POST',headers:{Origin:'https://zb-game-hub.pages.dev'},body:JSON.stringify({secret,scope})}),env)
 assert.equal((await post('0'.repeat(64),'family')).status,401)
 for(const who of ['a','b']){
   const secret=who.repeat(64),owner=await fingerprint(env.PARENT_KEY,'album:'+secret)
   db.prepare("INSERT INTO readers VALUES(?,'parent')").bind(owner).run()
   db.prepare('INSERT INTO family_accounts(owner,name) VALUES(?,?)').bind(owner,who).run()
   for(const scope of ['family','mine']){
     const {ticket}=await (await post(secret,scope)).json()
     const join=()=>townRoute(new Request('https://test/town?ticket='+ticket,{headers:{Origin:'https://zb-game-hub.pages.dev',Upgrade:'websocket'}}),env)
     assert.equal((await join()).status,200)
     assert.equal((await join()).status,401)
   }
 }
 assert.equal(spaces[0],spaces[2]);assert.notEqual(spaces[1],spaces[3]);assert.notEqual(spaces[0],spaces[1])
})
test('two editors see updates, backups restore, durable storage survives a restart',async()=>{
 const env={DB:database()},sql=new DatabaseSync(':memory:')
 const a=[],b=[],writes=[]
 const socket=out=>({deserializeAttachment:()=>({town:'family',actor:'a',label:'Abby',until:Date.now()+10000}),send:text=>out.push(JSON.parse(text))})
 const one=socket(a),two=socket(b)
 const ctx={blockConcurrencyWhile:f=>f(),getWebSockets:()=>[one,two],waitUntil:p=>writes.push(p),
   storage:{sql:{exec:(q,...args)=>{const results=sql.prepare(q).all(...args);return {toArray:()=>results}}}}}
 const room=new Town(ctx,env)
 env.TOWNS={idFromName:k=>k,get:()=>({fetch:(url,opts)=>room.fetch(new Request(url,opts))})}
 await manageTowns(env,{action:'town-list'},Response.json)
 const changes=[{key:'0',before:null,after:{...makeTile('House'),owner:'a'}}]
 room.webSocketMessage(one,JSON.stringify({nonce:1,changes}))
 await Promise.all(writes)
 assert.equal(a[0].ack,1);assert.equal(b[0].changes[0].after.kind,'House')
 assert.equal(new Town(ctx,env).state.world.tiles['0'].kind,'House')
 room.webSocketMessage(two,JSON.stringify({nonce:2,changes:inverse(changes)}))
 const {backups}=await (await manageTowns(env,{action:'town-list'},Response.json)).json()
 assert.ok(!room.state.world.tiles[0])
 await manageTowns(env,backups[0],Response.json)
 assert.equal(room.state.world.tiles[0].kind,'House')
 assert.equal(b.at(-1).world.tiles[0].kind,'House')
 const edits=[
   {key:'g1',before:null,after:{kind:'Water'}},
   {key:'1',before:null,after:makeTile('Bridge')},
   {key:'2',before:null,after:{...makeTile('Road'),crossing:true}}
 ]
 room.webSocketMessage(one,JSON.stringify({nonce:3,changes:edits}))
 assert.equal(a.at(-1).ack,3)
 assert.deepEqual(b.at(-1).changes,edits)
 const saved=new Town(ctx,env).state.world
 assert.equal(saved.ground.g1.kind,'Water')
 assert.equal(saved.tiles[2].crossing,true)
 await Promise.all(writes)
})
