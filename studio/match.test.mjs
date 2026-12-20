import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import worker from './worker.mjs'

function lobby(){
  const sql=new DatabaseSync(':memory:')
  const env={PARENT_KEY:'local-test',DB:{
    exec:s=>sql.exec(s),
    prepare(s){
      const stmt=sql.prepare(s)
      return {bind:(...args)=>({first:()=>stmt.get(...args),run:()=>stmt.run(...args)}),run:()=>stmt.run()}
    }
  }}
  async function call(action,seat,params={}){
    const body=JSON.stringify({action,token:seat.repeat(64),...params})
    const r=await worker.fetch(new Request('https://example.org/pvr',{method:'POST',
      headers:{Origin:'https://steele22374.github.io','Content-Length':String(body.length)},body}),env)
    return {status:r.status,...await r.json()}
  }
  return {sql,call}
}
test('private seats, simultaneous joins, turn checks, revisions, purchases, reconnect and leave',async()=>{
  const {call}=lobby()
  const {code}=await call('host','a')
  assert.match(code,/^\d{4}$/)
  assert.equal((await call('sync','b',{code})).status,410)
  const attack={move:{fighter:0},target:0}
  assert.equal((await call('attack','a',{code,rev:0,...attack})).status,409)
  const contenders=await Promise.all(['b','c'].map(key=>call('join',key,{code})))
  assert.equal(contenders.filter(r=>r.ready).length,1)
  const second=contenders[0].ready?'b':'c'
  assert.equal((await call('join','d',{code})).status,404)
  assert.equal((await call('attack',second,{code,rev:1,...attack})).status,409)
  assert.equal((await call('buy','a',{code,rev:1,item:'nuke'})).status,409)
  assert.equal((await call('attack','a',{code,rev:1,move:{item:'constructor'},target:0})).status,409)
  assert.equal((await call('attack','a',{code,rev:1,...attack,target:2})).status,409)
  const turns=await Promise.all([1,2].map(()=>call('attack','a',{code,rev:1,...attack})))
  assert.deepEqual(turns.map(r=>r.status).sort(),[200,409])
  const resume=await call('sync',second,{code})
  assert.equal(resume.game.red.units[0].hp,4)
  assert.equal(resume.game.active,'red')
  assert.equal(resume.rev,2)
  assert.equal((await call('sync',second,{code,rev:2})).unchanged,true)
  assert.equal((await call('leave',second,{code})).left,true)
  assert.equal((await call('sync','a',{code})).status,410)
})
test('complete online game, items and mutual rematch',async()=>{
  const {call,sql}=lobby()
  const {code}=await call('host','a',{nickname:'River'})
  let state=await call('join','b',{code,nickname:'Sky'})
  assert.deepEqual(state.game.players,{purple:'River',red:'Sky'})
  let bought=false
  for(let n=0;n<120;n++){
    const seat=state.game.active==='purple'?'a':'b'
    const own=state.game[state.game.active]
    const enemy=state.game[seat==='a'?'red':'purple']
    const choose=t=>[0,1,3,4].filter(i=>t.units[i].rank==='mini').concat([1,3,2]).find(i=>t.units[i].hp)
    if(choose(enemy)===undefined)break
    let move={fighter:choose(own)}
    if(!bought&&own.diamonds>=5){
      state=await call('buy',seat,{code,rev:state.rev,item:'bomb'})
      assert.equal(state.game.active,seat==='a'?'purple':'red')
      bought=true
      move={item:'bomb'}
    }
    state=await call('attack',seat,{code,rev:state.rev,move,target:choose(enemy)})
    assert.equal(state.status,200)
    if(!state.game[state.game.active].units.some(u=>u.hp))break
  }
  assert.ok(bought)
  const vote=await call('again','a',{code,rev:state.rev})
  assert.equal(vote.again,'purple')
  const restart=await call('again','b',{code,rev:vote.rev})
  assert.deepEqual(restart.game.players,{purple:'River',red:'Sky'})
  assert.equal(restart.game.purple.turn,1)
  assert.equal(restart.game.red.diamonds,0)
  sql.exec('UPDATE matches SET expires=0')
  assert.equal((await call('sync','b',{code})).status,410)
})
