import { example, sceneFiles } from './scenes.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import worker,{enqueue,processNext} from './worker.mjs'
import {applyEdits,validate} from './agent.mjs'

function db() {
  const sql=new DatabaseSync(':memory:')
  return {
    exec:query=>sql.exec(query),
    batch(statements){
      sql.exec('BEGIN')
      try{
        const results=statements.map(stmt=>stmt.all())
        sql.exec('COMMIT')
        return results
      }catch(error){sql.exec('ROLLBACK');throw error}
    },
    prepare(query) {
      const stmt=sql.prepare(query)
      const bind=(...args)=>({first:()=>stmt.get(...args),run:()=>stmt.run(...args),all:()=>({results:stmt.all(...args)})})
      return {...bind(),bind}
    }
  }
}
const draft={game:'game-one',idea:'Add a point'}
const id='a'.repeat(32)
const env={PARENT_KEY:'x'.repeat(32),GITHUB_TOKEN:'fake',OPENAI_API_KEY:'fake',DB:db()}
function request(key,origin='https://example.org') {
  const body=JSON.stringify({key,id,draft})
  return new Request('https://example.org/build',{method:'POST',body,
    headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(body.length)}})
}
test('no submissions without setup, correct origin and parent key',async()=>{
  assert.equal((await worker.fetch(request(null),{})).status,503)
  assert.equal((await worker.fetch(request(env.PARENT_KEY,'https://other.org'),env)).status,403)
  assert.equal((await worker.fetch(request('bad'),env)).status,403)
  assert.equal((await worker.fetch(request(env.PARENT_KEY),env)).status,202)
  assert.equal((await worker.fetch(request(env.PARENT_KEY),env)).status,429)
})
test('reject unsafe paths, ambiguous replacements and network calls',()=>{
  assert.throws(()=>validate({...draft,game:'../src'}))
  for (const file of ['../evil.ts','index.ts','bad.test.ts','other.js']) {
    assert.throws(()=>applyEdits({},[{file,before:'',after:'x'}],false))
  }
  assert.throws(()=>applyEdits({'game.ts':'xx'},[{file:'game.ts',before:'x',after:'y'}],false))
  assert.throws(()=>applyEdits({},[{file:'Game.tsx',before:'',after:'fetch(url)'}],true))
})
test('waiting jobs count towards the daily and monthly quotas',async()=>{
  const store=db()
  for(let i=0;i<5;i++){
    assert.ok(await enqueue(store,draft,String(i)))
    assert.ok(!await enqueue(store,draft,String(i)))
  }
  assert.ok(!await enqueue(store,draft,'six'))
  store.exec("DELETE FROM jobs; WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<30) INSERT INTO jobs(id,state,stamp) SELECT 'test'||i,'Live',unixepoch('now','start of month') FROM n")
  assert.ok(!await enqueue(store,draft,'over'))
})
test('only selectable idea authors can receive new game credits',()=>{
  for(const author of ['Becca','Zachary','Ayden','Evie','Rose']){
    assert.equal(validate({...draft,author}).author,author)
  }
  for(const author of ['','Friends','All','Unknown']){
    assert.throws(()=>validate({...draft,game:'',title:'Stars',author}),/Invalid game/)
  }
})

import {checkCreation} from './quality.mjs'
const illustrated=`import {useState} from 'react'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
export const players='1 player'
export function Cover(){return <svg><circle r="10"/></svg>}
export function Game(props:GameControls){
  const [n,set]=useState(0)
  return <main><a href="#hub">Home</a><SoundButton {...props}/><button onClick={()=>set(n+1)}><Cover/>{n}</button></main>
}`
test('creation rejects the legacy template, emoji-only pages, missing gameplay and foreign imports',()=>{
  const check=code=>checkCreation({'Game.tsx':code})
  check(illustrated)
  for(const code of [illustrated+'\narcade(title,data)',illustrated.replace(/<svg>.*<\/svg>/,'<span>⭐</span>'),
    illustrated.replace('onClick','title'),illustrated.replace('function Cover','function Card'),
    illustrated.replace('react','other')]) assert.throws(()=>check(code))
  assert.throws(()=>applyEdits({},[{file:'scene.json',before:'',after:JSON.stringify(example)}],true))
})

for (const author of ['Becca','Ayden','Evie','Rose',null]) test('simulated GitHub and OpenAI '+(author?'new game by '+author:'edit'),async t=>{
  const create=!!author
  const DB=db()
  await enqueue(DB,create?{game:'',title:'Stars',author,idea:'Collect stars'}:draft,id)
  const later='b'.repeat(32)
  await enqueue(DB,draft,later)
  const row=()=>DB.prepare('SELECT * FROM jobs WHERE id=?').bind(id).first()
  DB.prepare('UPDATE jobs SET stamp=unixepoch()-3600 WHERE id=?').bind(id).run()
  const file=create?'Game.tsx':'game.ts'
  const path=create?'src/menu/games.ts':'src/games/game-one/game.ts'
  let calls=0, merged=false
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    const body=opts.body && JSON.parse(opts.body)
    const json=value=>Response.json(value)
    if (url.includes('api.openai.com')) {
      calls++
      assert.equal(body.model,'gpt-6.3-astra')
      assert.equal(body.reasoning.effort,'medium')
      assert.equal(body.store,false)
      if(create)assert.ok(!body.input.includes(author))
      const edits=[{file,before:create?'':'a',after:create?illustrated:'b'}]
      return json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({safety:'safe',edits})}]}]})
    }
    if(url.endsWith('/commits/main'))return json({sha:'main',commit:{tree:{sha:'tree'}}})
    if(url.includes('/git/trees/tree?'))return json({tree:[{path,type:'blob',sha:'source'}]})
    if(url.endsWith('/git/blobs/source'))return json({content:btoa(create?'export const games = [abc]':'a')})
    if(url.endsWith('/git/trees')){
      assert.equal(body.tree.length,create?3:1)
      if(create){
        assert.equal(body.tree[0].content,illustrated)
        assert.match(body.tree[1].content,/Game, Cover, players/)
      }
      if(create)assert.ok(body.tree.find(file=>file.path.endsWith('/index.ts')).content.includes(`creator:'${author}'`))
      assert.equal(body.tree.at(-1).path,path)
      return json({sha:'tree2'})
    }
    if(url.endsWith('/git/commits'))return json({sha:'new'})
    if(url.endsWith('/git/refs'))return json({})
    if(url.endsWith('/pulls'))return json({number:1})
    if(url.endsWith('/pulls/1'))return json({head:{sha:'new'},base:{sha:'main',ref:'main'},state:'open'})
    if(url.includes('/runs?'))return json({workflow_runs:[{status:'completed',conclusion:'success'}]})
    if(url.endsWith('/merge')){ merged=true; return json({merged,sha:'live'}) }
    throw Error('unexpected call')
  })
  const config={...env,DB,AUTO_MERGE:'yes'}
  await Promise.all([processNext(config),processNext(config)])
  assert.equal(calls,1)
  assert.equal(row().state,'Testing')
  assert.equal(row().payload,null)
  assert.ok(!merged)
  await processNext(config)
  assert.equal(row().state,'Publishing')
  await processNext(config)
  assert.equal(row().state,'Live')
  assert.equal(calls,1)
  assert.equal(DB.prepare('SELECT state FROM jobs WHERE id=?').bind(later).first().state,'Queued')
})

test('trust, revoke, expire and rotate without storing the password in the cookie',async()=>{
  const config={...env,DB:db(),PARENT_KEY:'longerKey123'}
  const call=(path,cookie='',key='')=>{
    const r=request(key)
    r.headers.set('Cookie',cookie)
    return worker.fetch(new Request('https://example.org/'+path,r),config)
  }
  const trust=async()=>{
    const res=await call('trust','',config.PARENT_KEY)
    assert.equal(res.status,200)
    const c=res.headers.get('set-cookie')
    assert.match(c,/Secure; HttpOnly; SameSite=Strict/)
    assert.ok(!c.includes(config.PARENT_KEY))
    return c.split(';')[0]
  }
  const c=await trust()
  assert.equal((await call('build')).status,403)
  assert.equal((await call('build',c)).status,202)
  await call('forget',c)
  assert.equal((await call('build',c)).status,403)
  const expired=await trust()
  config.DB.exec('UPDATE devices SET expires=0')
  assert.equal((await call('build',expired)).status,403)
  const rotated=await trust()
  config.PARENT_KEY+='new'
  assert.equal((await call('build',rotated)).status,403)
  for(let i=0;i<5;i++) assert.equal((await call('trust','','wrong')).status,403)
  assert.equal((await call('trust','',config.PARENT_KEY)).status,429)
})

import { record } from './parents.mjs'
test('dashboard PIN is independent from browser trust, limits guesses and supports reset',async()=>{
  const config={...env,DB:db()}
  const pin='013456',key=config.PARENT_KEY
  const response=await worker.fetch(new Request('https://example.org/trust',request(key)),config)
  const cookie=response.headers.get('set-cookie').split(';')[0]
  async function call(route,data){
    const body=JSON.stringify(data)
    return worker.fetch(new Request('https://example.org/parent-'+route,{method:'POST',body,
      headers:{Cookie:cookie,Origin:'https://example.org','Content-Type':'application/json','Content-Length':String(body.length)}}),config)
  }
  assert.equal((await call('setup',{pin})).status,403)
  assert.equal((await call('setup',{pin,key})).status,200)
  assert.equal((await call('data',{})).status,403)
  for(let i=0;i<5;i++) assert.equal((await call('data',{pin:'456789'})).status,403)
  assert.equal((await call('data',{pin})).status,429)
  assert.equal((await call('setup',{pin,key})).status,200)
  assert.ok(await enqueue(config.DB,draft,id))
  await record(config.DB,id,{input_tokens:1000,input_tokens_details:{cached_tokens:500,cache_write_tokens:100},output_tokens:6000},'gpt-6.1-terra')
  config.DB.exec("UPDATE jobs SET state='Needs attention'")
  const result=await (await call('data',{pin,action:'limits',paused:false,budget:0.01})).json()
  assert.equal(result.rows[0].usd,0.03055)
  assert.equal(result.devices,1)
  assert.equal(result.rows[0].kind,'Edit')
  assert.ok(!JSON.stringify(result.rows).includes(draft.idea))
  assert.equal(result.prompts[0].idea,draft.idea)
  assert.ok(!await enqueue(config.DB,draft,'two'))
  await call('data',{pin,action:'limits',paused:true,budget:50})
  assert.ok(!await enqueue(config.DB,draft,'three'))
  assert.equal((await (await call('data',{pin,action:'revoke'})).json()).devices,0)
})

import {clean} from './family.mjs'
import {starter} from '../src/games/dream-house/house.ts'

test('shared views omit private interiors and other rooms',()=>{
  const one=clean('dream-house',{taken:1,house:starter,room:[1,0]})
  assert.deepEqual(one.house.columns.flat(),[starter.columns[1][0]])
  const outside=clean('dream-house',{taken:1,house:{...starter,outside:true}})
  assert.ok(outside.house.columns.flat().every(r=>!r.items.length))
  assert.throws(()=>clean('frosty',{taken:1,radii:[1,2,3]}))
})

test('one-use family link, duplicate protection, ownership, separate games and revoked device',async()=>{
  const config={...env,DB:db()}
  const origin='https://steele22374.github.io'
  async function call(path,body,cookie='',from='https://example.org'){
    const data=JSON.stringify(body)
    return worker.fetch(new Request('https://example.org/'+path,{method:'POST',body:data,
      headers:{Origin:from,Cookie:cookie,'Content-Type':'application/json','Content-Length':String(data.length)}}),config)
  }
  const album=(secret,action,extra={})=>call('albums',{secret,game:'dream-house',action,...extra},'',origin)
  const first='a'.repeat(64),second='b'.repeat(64)
  const cookie=(await call('trust',{key:config.PARENT_KEY})).headers.get('set-cookie').split(';')[0]
  assert.equal((await call('album-pass',{})).status,403)
  const invite=async()=>(await (await call('album-pass',{},cookie)).json()).code
  const code=await invite()
  assert.equal((await album(first,'connect',{code})).status,200)
  assert.equal((await album(second,'connect',{code})).status,403)
  assert.equal((await album(second,'list')).status,401)
  const share=taken=>album(first,'share',{author:'Becca',photo:{house:starter,taken}})
  assert.ok((await (await share(10)).json()).added)
  assert.equal((await (await share(20)).json()).added,false)
  await album(second,'connect',{code:await invite()})
  const entries=async()=> (await (await album(second,'list')).json()).entries
  const [view]=await entries()
  assert.equal(view.mine,0)
  assert.equal(view.photo.house.columns[0][0].name,'Living room')
  assert.equal((await (await album(second,'list',{game:'frosty'})).json()).entries.length,0)
  assert.equal((await album(second,'remove',{id:view.id})).status,403)
  assert.equal((await album(first,'remove',{id:view.id})).status,200)
  assert.equal((await entries()).length,0)
  const third='c'.repeat(64), fourth='d'.repeat(64)
  const linkFor=async who=>(await (await album(who,'invite')).json()).pass
  const accept=(secret,code)=>album(secret,'accept',{code,label:'Kid '+secret[0],pin:'0421'})
  assert.equal((await album(third,'invite')).status,401)
  const replaced=await linkFor(first)
  const canceled=await linkFor(first)
  assert.equal((await accept(third,replaced)).status,410)
  await album(first,'cancelInvite')
  assert.equal((await accept(third,canceled)).status,410)
  const expired=await linkFor(first)
  config.DB.exec('UPDATE book_links SET expires=0')
  assert.equal((await accept(third,expired)).status,410)
  const pass=await linkFor(first)
  assert.ok((await (await accept(second,pass)).json()).already)
  assert.equal((await accept(third,pass)).status,200)
  assert.equal((await accept(fourth,pass)).status,410)
  assert.equal((await album(third,'list',{game:'frosty'})).status,200)
  await album(third,'share',{author:'Blue Fox',photo:{house:starter,taken:12}})
  assert.equal((await entries())[0].author,'Blue Fox')
  assert.equal((await accept(fourth,await linkFor(third))).status,200)
  const outstanding=await linkFor(fourth)
  await call('forget',{},cookie)
  assert.equal((await album(first,'list')).status,401)
  assert.equal((await album(fourth,'list')).status,401)
  assert.equal((await accept('e'.repeat(64),outstanding)).status,410)
})

test('parent hub aggregates game opens, distinguishes family and Studio, and protects the roster',async()=>{
  const config={...env,DB:db()}
  const hub='https://zb-game-hub.pages.dev',studio='https://example.org'
  const pin='086132',key=config.PARENT_KEY,secret='c'.repeat(64)
  async function post(path,body,origin=studio,cookie=''){
    const data=JSON.stringify(body)
    return worker.fetch(new Request(studio+'/'+path,{method:'POST',body:data,
      headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json','Content-Length':String(data.length)}}),config)
  }
  for(const path of ['/parent','/parent/','/parents']){
    const page=await worker.fetch(new Request(studio+path),config)
    assert.equal(page.headers.get('Cache-Control'),'no-store')
    assert.match(await page.text(),/Parent hub/)
  }
  const cookie=(await post('trust',{key,label:'Builder'})).headers.get('set-cookie').split(';')[0]
  const {code}=await (await post('album-pass',{},studio,cookie)).json()
  const game='frosty'
  await post('albums',{secret,code,game,action:'connect',label:'Guest'},hub)
  assert.equal((await post('activity',{game})).status,403)
  assert.equal((await post('activity',{game:'unknown'},hub)).status,400)
  assert.equal((await post('activity',{game,label:'Anonymous'},hub)).status,200)
  assert.equal((await post('activity',{game,secret,label:'River'},hub)).status,200)
  await post('activity',{secret,label:'River'},hub)
  await post('parent-setup',{key,pin})
  assert.equal((await post('parent-data',{pin},hub)).status,403)
  assert.equal((await post('parent-data',{},studio,cookie)).status,403)
  const report=await (await post('parent-data',{pin})).json()
  assert.equal(report.opens.length,1)
  assert.equal(report.opens[0].n,2)
  assert.equal(report.members.length,1)
  assert.equal(report.members[0].label,'River')
  assert.equal(report.trusted[0].label,'Builder')
  assert.equal(report.trusted[0].linked,1)
  for(const part of ['Anonymous',secret,'identity','owner','hash','verifier'])assert.ok(!JSON.stringify(report).includes(part))
  await post('forget',{},studio,cookie)
  const after=await (await post('parent-data',{pin})).json()
  assert.equal(after.members.length+after.trusted.length,0)
  assert.equal(after.opens[0].n,2)
})

test('unavailable model points to the original saved idea without returning private text',async t=>{
  const config={...env,DB:db()}
  await enqueue(config.DB,{game:'',idea:'private secret',title:'Pizza Party',author:'Becca'},id)
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.includes('api.openai.com'))return Response.json({}, {status:404})
    if(url.endsWith('/commits/main'))return Response.json({sha:'main',commit:{tree:{sha:'tree'}}})
    return Response.json({tree:[{type:'blob',path:'src/menu/games.ts',sha:'source'}],content:btoa('test')})
  })
  await processNext(config)
  const data=JSON.stringify({id})
  const res=await worker.fetch(new Request('https://example.org/status',{method:'POST',body:data,
    headers:{Origin:'https://example.org','Content-Type':'application/json','Content-Length':String(data.length)}}),config)
  const result=await res.json()
  assert.equal(result.error,'OpenAI 404')
  assert.match(result.help,/Create a Game.*Saved ideas on this device/)
  assert.ok(!JSON.stringify(result).includes('private secret'))
})

test('only the parent can select models, captured at submission with model-specific costs',async()=>{
  const config={...env,DB:db()}
  const pin='012345'
  async function call(data,route='data'){
    const body=JSON.stringify(data)
    return worker.fetch(new Request('https://example.org/parent-'+route,{method:'POST',body,
      headers:{Origin:'https://example.org','Content-Type':'application/json','Content-Length':String(body.length)}}),config)
  }
  await call({pin,key:config.PARENT_KEY},'setup')
  const defaults=(await (await call({pin})).json()).ai
  const astra={model:'gpt-6.3-astra',effort:'medium'}
  assert.deepEqual(defaults,{create:astra,edit:astra})
  const ai={create:astra,edit:{model:'gpt-6.1-terra',effort:'high'}}
  assert.equal((await call({action:'ai',ai})).status,403)
  for(const bad of [{...astra,model:'unknown'},{...astra,effort:'none'},null]){
    assert.equal((await call({action:'ai',pin,ai:{...ai,create:bad}})).status,400)
  }
  await call({action:'ai',pin,ai})
  assert.deepEqual((await (await call({pin})).json()).ai,ai)
  await enqueue(config.DB,{...draft,ai:astra},id)
  await call({action:'ai',pin,ai:defaults})
  assert.deepEqual(JSON.parse(config.DB.prepare('SELECT payload FROM jobs').first().payload).ai,ai.edit)
  await record(config.DB,id,{input_tokens:1000,input_tokens_details:{cached_tokens:500,cache_write_tokens:100},output_tokens:6000},astra.model)
  assert.equal(config.DB.prepare('SELECT usd FROM charges').first().usd,0.2444)
})

import { concern, warning } from './audit.mjs'

test('family review keeps the original private, checks the PIN and only queues a safe revision once',async t=>{
  const config={...env,DB:db()},pin='106934',key=config.PARENT_KEY
  t.mock.method(globalThis,'fetch',async()=>{throw Error('No remote calls expected')})
  async function call(path,args){
    const body=JSON.stringify(args)
    return worker.fetch(new Request('https://example.org/'+path,{method:'POST',body,
      headers:{Origin:'https://example.org','Content-Type':'application/json','Content-Length':String(body.length)}}),config)
  }
  const parent=data=>call('parent-data',{pin,...data})
  await call('parent-setup',{key,pin})
  const unsafe={title:'Silly Stars',author:'Becca',game:'',idea:'Add realistic violence'}
  const submit=await call('build',{key,id,label:'Sky',draft:unsafe})
  assert.deepEqual(await submit.json(),{state:'Flagged',message:'That prompt will require a parent approval.'})
  await processNext(config)
  assert.equal(globalThis.fetch.mock.callCount(),0)
  assert.deepEqual(await (await call('status',{id})).json(),{state:'Flagged',message:warning})
  assert.equal((await call('parent-data',{key})).status,403)
  const report=await (await parent({})).json()
  assert.equal(report.rows.length,0)
  assert.equal(report.prompts[0].sender,'Sky')
  assert.equal(report.prompts[0].idea,unsafe.idea)
  const action={action:'approve',target:id,title:unsafe.title,idea:'Add crazy cartoon violence with silly bonks'}
  assert.equal((await call('parent-data',action)).status,403)
  assert.equal((await parent({...action,idea:unsafe.idea})).status,400)
  assert.equal((await parent(action)).status,200)
  assert.equal((await parent(action)).status,409)
  const after=await (await parent({})).json()
  assert.equal(after.rows[0].state,'Queued')
  assert.equal(after.prompts[0].previous,id)
  assert.equal(after.prompts[0].idea,action.idea)
  assert.equal(after.prompts[1].decision,'Approved')
  assert.equal(after.prompts[1].idea,unsafe.idea)
  const other='d'.repeat(32)
  await call('build',{key,id:other,draft:{...draft,idea:'Add an adult game'}})
  assert.equal((await parent({action:'decline',target:other})).status,200)
  assert.equal((await (await call('status',{id:other})).json()).state,'Declined')
  assert.equal((await parent({...action,target:other})).status,409)
  assert.equal(concern('Cartoon robots punching each other with boxing gloves'),null)
  for(const phrase of ['realistic gun battles','casino gambling','NSFW','gory sword fighting','sexual themes'])assert.ok(concern(phrase))
})

test('AI safety decision blocks returned edits before GitHub writes',async t=>{
  const config={...env,DB:db()}
  await enqueue(config.DB,{game:'',idea:'Mystery story',title:'Stars',author:'Becca'},id)
  const writes=[]
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url.includes('api.openai.com')){
      const body=JSON.parse(opts.body)
      assert.ok(body.instructions.includes('cartoon slapstick'))
      return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',
        text:JSON.stringify({safety:'flagged',edits:[{file:'Game.tsx',before:'',after:'x'}]})}]}]})
    }
    if(opts.method!=='GET')writes.push(url)
    if(url.endsWith('/commits/main'))return Response.json({sha:'main',commit:{tree:{sha:'tree'}}})
    return Response.json({tree:[]})
  })
  await processNext(config)
  assert.equal(config.DB.prepare('SELECT state FROM jobs').first().state,'Flagged')
  assert.equal(config.DB.prepare('SELECT flag FROM prompt_log').first().flag,'AI safety review')
  assert.deepEqual(writes,[])
})

import { guidance, limitError } from './parents.mjs'
test('429 diagnostics distinguish billing and throttling without exposing upstream details',async t=>{
  assert.match(guidance({error:'OpenAI 429'}).help,/exact reason was not recorded/)
  assert.equal(limitError({code:'private text',type:'another private value'}),'OpenAI 429')
  assert.match(guidance({error:limitError({code:'rate_limit_exceeded'})}).help,/token rate/)
  assert.match(guidance({error:limitError({code:'credit_balance_exhausted',type:'insufficient_quota'})}).help,/balance is exhausted/)
  const config={...env,DB:db()}
  await enqueue(config.DB,{game:'',idea:'Collect stars',title:'Stars',author:'Becca'},id)
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.includes('api.openai.com'))return Response.json({error:{code:'project_spend_limit_exceeded',message:'sensitive upstream text'}},{status:429})
    if(url.endsWith('/commits/main'))return Response.json({sha:'main',commit:{tree:{sha:'tree'}}})
    return Response.json({tree:[]})
  })
  await processNext(config)
  const job=config.DB.prepare('SELECT state,error FROM jobs').first()
  assert.equal(job.error,'OpenAI 429 project_spend_limit_exceeded')
  assert.match(guidance(job).help,/project reached/)
  assert.equal(job.state,'Needs attention')
  assert.equal(config.DB.prepare('SELECT idea FROM prompt_log').first().idea,'Collect stars')
})

test('SVG namespace is local, but other links and dynamic operations are rejected',()=>{
  const check=after=>applyEdits({},[{file:'Game.tsx',before:'',after}],true)
  const svg='<svg xmlns="http://www.w3.org/2000/svg"><circle r="8"/></svg>'
  assert.equal(check(svg)['Game.tsx'],svg)
  assert.throws(()=>check(svg+'https://example.org'),/Change 1.*restricted/)
  assert.throws(()=>check(svg+'fetch(url)'),/Change 1.*restricted/)
  assert.throws(()=>check('<img src="http://www.w3.org/2000/svg"/>'),/restricted/)
})

for(const moved of [false,true])test('parent resume after a GitHub error '+(moved?'rejects stale output':'reuses validated edits'),async t=>{
  const DB=db(),config={...env,DB},pin='132546'
  async function call(route,fields){
    const body=JSON.stringify(fields)
    return worker.fetch(new Request('https://example.org/'+route,{method:'POST',body,
      headers:{Origin:'https://example.org','Content-Type':'application/json','Content-Length':String(body.length)}}),config)
  }
  await call('parent-setup',{pin,key:config.PARENT_KEY})
  await enqueue(DB,{game:'',title:'Tricks',author:'Zachary',idea:'Collect stars'},id)
  let generations=0,branchWrites=0,pulls=0,main='main'
  const edits=[{file:'Game.tsx',before:'',after:illustrated+'// private generated code'}]
  const menu='export const games = [abc]'
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    const json=value=>Response.json(value)
    if(url.includes('api.openai.com')){
      generations++
      const {reference}=JSON.parse(JSON.parse(opts.body).input)
      assert.match(reference.contract,/custom React/)
      assert.match(JSON.parse(opts.body).instructions,/cute, complete/)
      assert.equal(reference.engine,undefined)
      return json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({safety:'safe',edits})}]}]})
    }
    if(url.endsWith('/commits/main'))return json({sha:main,commit:{tree:{sha:'tree'}}})
    if(url.includes('/git/trees/tree?'))return json({tree:[{path:'src/menu/games.ts',type:'blob',sha:'source'},{path:'src/shared/types.ts',type:'blob',sha:'types'}]})
    if(url.endsWith('/git/blobs/source'))return json({content:btoa(menu)})
    if(url.endsWith('/git/blobs/types'))return json({content:btoa('type GameControls')})
    if(url.endsWith('/git/trees'))return json({sha:'tree2'})
    if(url.endsWith('/git/commits'))return json({sha:'new'})
    if(url.endsWith('/git/refs')){branchWrites++;return json({})}
    if(url.includes('/git/ref/heads/'))return json({object:{sha:'new'}})
    if(url.includes('/pulls?'))return json([])
    if(url.endsWith('/pulls'))return ++pulls===1?Response.json({message:'private details'},{status:403}):json({number:42})
    throw Error('unexpected mock path')
  })
  await processNext(config)
  const report=await (await call('parent-data',{pin})).json()
  assert.equal(report.prompts[0].stage,'Open pull request')
  assert.ok(report.prompts[0].savedUntil)
  assert.match(report.rows[0].error,/GitHub 403/)
  assert.doesNotMatch(JSON.stringify(report),/private generated code|private details/)
  const status=await (await call('status',{id})).json()
  assert.equal(status.stage,'Open pull request')
  assert.doesNotMatch(JSON.stringify(status),/private|Collect stars/)
  const resume={action:'resume',target:id}
  assert.equal((await call('parent-data',resume)).status,403)
  if(moved)main='other'
  assert.equal((await call('parent-data',{pin,...resume})).status,200)
  assert.equal((await call('parent-data',{pin,...resume})).status,409)
  await processNext(config)
  const job=DB.prepare('SELECT state,error FROM jobs').first()
  if(moved)assert.match(job.error,/Main has changed/)
  else assert.equal(job.state,'Testing')
  assert.equal(generations,1)
  assert.equal(branchWrites,1)
  assert.equal(DB.prepare('SELECT count(*) AS n FROM saved_edits').first().n,0)
})

test('normal function declarations are allowed, dynamic execution remains blocked',()=>{
  const game=after=>applyEdits({},[{file:'Game.tsx',before:'',after}],true)
  const code='export function Game(){return <main/>} export function Cover(){return <svg/>}'
  assert.equal(game(code)['Game.tsx'],code)
  for(const unsafe of ['new Function("x")','Function("x")','eval(input)','fetch(url)']){
    assert.throws(()=>game(code+unsafe),/Change 1.*restricted/)
  }
})

import { SignJWT, generateKeyPair, exportJWK } from 'jose'

async function household(){
  const config={...env,DB:db()},pin='123045',key=config.PARENT_KEY
  const studio='https://example.org', hub='https://steele22374.github.io'
  async function call(route,data={},cookie='',origin=studio){
    const body=JSON.stringify(data)
    return worker.fetch(new Request(studio+'/'+route,{method:'POST',body,
      headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json','Content-Length':String(body.length)}}),config)
  }
  const cookie=res=>res.headers.get('Set-Cookie')?.split(';')[0]
  assert.equal((await call('parent-setup',{pin,key})).status,200)
  return {call,cookie,pin,key,config,hub}
}

test('parent sessions expire, revoke independently and never grant Studio access',async()=>{
  const {call,cookie,pin,key,config,hub}=await household()
  const short=await call('parent-login',{pin})
  assert.match(short.headers.get('Set-Cookie'),/^__Host-parent=.*Secure; HttpOnly; SameSite=Strict; Max-Age=300$/)
  const long=await call('parent-login',{pin,remember:true})
  assert.match(long.headers.get('Set-Cookie'),/Max-Age=2592000/)
  const a=cookie(short), b=cookie(long)
  assert.equal((await call('parent-data',{},a,hub)).status,403)
  assert.equal((await call('build',{id,draft},b)).status,403)
  assert.equal((await call('parent-data',{action:'limits',budget:22,paused:true},b)).status,200)
  assert.equal((await (await call('parent-data',{},a)).json()).budget,22)
  await call('parent-logout',{},a)
  assert.equal((await call('parent-data',{},a)).status,403)
  assert.equal((await call('parent-data',{},b)).status,200)
  config.DB.exec('UPDATE parent_sessions SET expires=0')
  assert.equal((await call('parent-data',{},b)).status,403)
  const c=cookie(await call('parent-login',{pin}))
  await call('parent-logout-all',{},c)
  assert.equal((await call('parent-data',{},c)).status,403)
  const d=cookie(await call('parent-login',{pin}))
  await call('parent-setup',{pin,key})
  assert.equal((await call('parent-data',{},d)).status,403)
})

test('Google requires PIN enrollment, a one-use browser nonce and the linked Google subject',async t=>{
  const {call,cookie,pin}=await household()
  const client='111-example.apps.googleusercontent.com'
  const {privateKey,publicKey}=await generateKeyPair('RS256')
  const jwk=await exportJWK(publicKey)
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(String(url),'https://www.googleapis.com/oauth2/v3/certs')
    return Response.json({keys:[{...jwk,kid:'test'}]})
  })
  const issue=(nonce,extra={})=>new SignJWT({email_verified:true,email:'test@example.org',nonce,
    sub:'1234',aud:client,iss:'https://accounts.google.com',...extra})
    .setProtectedHeader({alg:'RS256',kid:'test'}).setIssuedAt().setExpirationTime('2m').sign(privateKey)
  const begin=async data=>{
    const c=cookie(await call('parent-start',data))
    const {nonce}=await (await call('parent-challenge',{},c)).json()
    return {c,nonce}
  }
  const finish=(c,credential)=>call('parent-finish',{credential},c)
  assert.equal((await call('parent-start',{client})).status,400)
  assert.equal((await call('parent-start',{client,link:true})).status,403)
  const canceled=await begin({client,pin,link:true})
  await call('parent-logout',{},canceled.c)
  assert.equal((await call('parent-challenge',{},canceled.c)).status,403)
  const {c,nonce}=await begin({client,pin,link:true})
  const token=await issue(nonce)
  assert.equal((await finish('',token)).status,403)
  const linked=await finish(c,token)
  assert.equal(linked.status,200)
  assert.equal((await finish(c,token)).status,403)
  assert.equal((await call('parent-start',{client,pin,link:true})).status,409)
  assert.equal((await (await call('parent-info')).json()).google,true)
  for(const claims of [{sub:'other'},{aud:'other'},{iss:'other'},{nonce},{email_verified:false}]){
    const next=await begin({})
    assert.equal((await finish(next.c,await issue(next.nonce,claims))).status,403)
  }
  const next=await begin({remember:true})
  const signed=cookie(await finish(next.c,await issue(next.nonce)))
  const report=await (await call('parent-data',{},signed)).json()
  assert.equal(report.account.email,'test@example.org')
  assert.equal(report.account.remember,true)
  assert.equal((await call('parent-unlink',{},signed)).status,403)
  await call('parent-unlink',{pin},signed)
  assert.equal((await call('parent-data',{},cookie(linked))).status,403)
  assert.equal((await call('parent-data',{},signed)).status,403)
  assert.equal((await (await call('parent-info')).json()).google,false)
})

test('a parent can manage direct invitations and remove one browser without disturbing the others',async()=>{
  const {call,cookie,pin,hub,config}=await household()
  const session=cookie(await call('parent-login',{pin}))
  const parent=(action,extra={})=>call('parent-data',{action,...extra},session)
  const report=async()=>await (await parent()).json()
  const invite=async label=>await (await parent('family-invite',{label})).json()
  const album=(secret,action,extra={})=>call('albums',{secret,game:'dream-house',action,...extra},'',hub)
  const first='a'.repeat(64),second='b'.repeat(64),third='c'.repeat(64)
  const accept=(secret,code)=>album(secret,'accept',{code,label:'Penguin '+secret[0],pin:'0421'})
  assert.equal((await call('parent-data',{action:'family-invite',label:''})).status,403)
  assert.equal((await parent('family-invite',{label:'<invalid>'})).status,400)
  const canceled=await invite('Tablet')
  assert.equal((await parent('family-cancel',{target:canceled.ref})).status,200)
  assert.equal((await accept(first,canceled.pass)).status,410)
  const expired=await invite('')
  config.DB.exec('UPDATE parent_invites SET expires=0')
  assert.equal((await accept(first,expired.pass)).status,410)
  const link=await invite('Green tablet'),other=await invite('')
  const before=await (await parent('family-list')).json()
  assert.ok(!('prompts' in before))
  assert.equal(before.pending.length,2)
  assert.equal(before.trusted.length,0)
  assert.ok(!JSON.stringify(before).includes(link.pass))
  assert.equal((await accept(first,link.pass)).status,200)
  assert.equal((await accept(second,link.pass)).status,410)
  assert.ok((await (await accept(first,other.pass)).json()).already)
  assert.equal((await accept(second,other.pass)).status,200)
  assert.equal((await album(first,'invite')).status,403)
  assert.equal((await album(first,'share',{photo:{house:starter,taken:15},author:'Penguin'})).status,200)
  assert.equal((await (await album(first,'list',{game:'frosty'})).json()).canInvite,false)
  const after=await report()
  assert.equal(after.pending.length,0)
  assert.equal(after.members.length,2)
  const {ref:target}=after.members.find(m=>m.alias==='Green tablet')
  assert.equal((await parent('family-name',{target,label:'Blue tablet'})).status,200)
  await call('activity',{secret:first,label:'Panda'},'',hub)
  const changed=(await report()).members.find(m=>m.ref===target)
  assert.equal(changed.alias,'Blue tablet')
  assert.equal(changed.label,'Panda')
  assert.equal((await parent('family-remove',{target})).status,200)
  assert.equal((await album(first,'list')).status,401)
  assert.equal((await album(third,'list')).status,401)
  assert.equal((await (await album(second,'list')).json()).entries[0].author,'Penguin')
  assert.equal((await report()).members.length,1)
})

test('parent controls also work with existing Studio devices and outstanding picture-book links',async()=>{
  const {call,cookie,pin,key,hub}=await household()
  const parent=async(action,target)=>(await call('parent-data',{action,target,pin})).json()
  const a=cookie(await call('trust',{key,label:'First'}))
  const b=cookie(await call('trust',{key,label:'Second'}))
  const secret='d'.repeat(64)
  const album=(action,extra={})=>call('albums',{secret,game:'frosty',action,...extra},'',hub)
  const {code}=await (await call('album-pass',{},a)).json()
  await album('connect',{code,label:'Reader'})
  const pass=async()=>(await (await album('invite')).json()).pass
  const accept=code=>album('accept',{secret:'f'.repeat(64),code,label:'Runner',pin:'1234'})
  const one=await pass()
  const {pending,trusted}=await parent()
  assert.equal(pending.length,1)
  await parent('family-cancel',pending[0].ref)
  assert.equal((await accept(one)).status,410)
  const two=await pass()
  await parent('family-forget',trusted.find(r=>r.label==='First').ref)
  assert.equal((await accept(two)).status,410)
  assert.equal((await album('list')).status,401)
  assert.equal((await (await call('session',{},a)).json()).trusted,false)
  assert.equal((await (await call('session',{},b)).json()).trusted,true)
  assert.equal((await parent()).trusted.length,1)
})

test('simultaneous submissions wait in order, with private status and one active request',async t=>{
  const {config,call,cookie,pin,key}=await household(),db=config.DB
  const auth=cookie(await call('parent-login',{pin}))
  const trusted=cookie(await call('trust',{key}))
  const ids=['e','b','a'].map(c=>c.repeat(32))
  const submit=id=>call('build',{draft,id,label:'Penguin'},trusted)
  const status=async id=>(await call('status',{id})).json()
  const pending=async()=> (await (await call('parent-data',{action:'queue'},auth)).json()).queue
  const results=await Promise.all(ids.map(submit))
  assert.deepEqual(results.map(r=>r.status),[202,202,202])
  assert.equal((await call('parent-data',{action:'queue'},trusted)).status,403)
  const order=db.prepare('SELECT id FROM jobs ORDER BY rowid').all().results.map(j=>j.id)
  assert.deepEqual((await pending()).map(q=>q.id),order)
  assert.equal((await pending())[0].preview,draft.idea)
  const [first,second,last]=order
  assert.deepEqual(await status(last),{state:'Queued',position:3,kind:'Edit',hold:null})
  db.exec("UPDATE jobs SET stamp=unixepoch()-7200")
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{
    calls++
    return Response.json({},{status:403})
  })
  for(const phase of ['Building','Testing','Publishing']){
    db.prepare("UPDATE jobs SET state=? WHERE id=?").bind(phase,first).run()
    db.prepare('INSERT OR REPLACE INTO build_steps(id,restarted) VALUES (?,unixepoch())').bind(first).run()
    assert.equal((await status(second)).position,2)
    assert.equal((await pending())[0].state,phase)
  }
  db.prepare("UPDATE jobs SET state='Live' WHERE id=?").bind(first).run()
  assert.equal((await status(second)).position,1)
  await Promise.all([processNext(config),processNext(config)])
  assert.equal(calls,1)
  assert.equal((await status(second)).state,'Needs attention')
  assert.equal((await status(last)).position,1)
  await processNext(config)
  assert.equal(calls,2)
  assert.deepEqual(await pending(),[])
})

test('parent pause and a budget consumed by a preceding job hold the queue without losing drafts',async t=>{
  const {config,call,pin,key}=await household(),db=config.DB
  const second='f'.repeat(32)
  await call('build',{id,draft,key})
  await call('build',{id:second,draft,key})
  db.prepare("UPDATE jobs SET state='Live' WHERE id=?").bind(id).run()
  const status=async()=>(await (await call('status',{id:second})).json())
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return Response.json({},{status:403})})
  db.exec('UPDATE parents SET paused=1')
  await processNext(config)
  assert.match((await status()).hold,/Paused/)
  assert.match((await (await call('build',{id:'e'.repeat(32),draft,key})).json()).error,/paused/)
  db.exec('UPDATE parents SET paused=0')
  db.prepare('UPDATE charges SET usd=50 WHERE id=?').bind(id).run()
  await processNext(config)
  assert.match((await status()).hold,/budget/)
  assert.equal(calls,0)
  assert.ok(db.prepare('SELECT payload FROM jobs WHERE id=?').bind(second).first().payload)
  db.exec('UPDATE parents SET budget=60')
  await processNext(config)
  assert.equal(calls,1)
  assert.equal((await status()).state,'Needs attention')
  assert.equal((await (await call('parent-data',{pin})).json()).queue.length,0)
})

test('saved builds rejoin at the tail, even when older than a queued request',async()=>{
  const {call,config,key,pin}=await household(),db=config.DB
  await call('build',{id,draft,key})
  db.exec("UPDATE jobs SET state='Needs attention',payload=NULL,stamp=unixepoch()-4000")
  db.prepare('INSERT INTO saved_edits(id,expires) VALUES(?,unixepoch()+500)').bind(id).run()
  const next='b'.repeat(32)
  await call('build',{id:next,draft,key})
  assert.equal((await call('parent-data',{pin,action:'resume',target:id})).status,200)
  const {queue}=await (await call('parent-data',{pin})).json()
  assert.deepEqual(queue.map(q=>q.id),[next,id])
  assert.equal((await (await call('status',{id})).json()).position,2)
  assert.equal(db.prepare('SELECT count(*) AS n FROM jobs').first().n,2)
})

test('only parents set whole request limits, and both UTC windows govern admission',async()=>{
  const {call,cookie,pin,key,config}=await household()
  const parent=cookie(await call('parent-login',{pin}))
  const trusted=cookie(await call('trust',{key}))
  const limits={action:'limits',dailyLimit:1,monthlyLimit:2,budget:45,paused:false}
  const save=changes=>call('parent-data',{...limits,...changes},parent)
  const usage=async()=>(await (await call('parent-data',{action:'queue'},parent)).json()).usage
  const submit=letter=>call('build',{draft,id:letter.repeat(32)},trusted)
  assert.deepEqual(await usage(),{dailyUsed:0,monthlyUsed:0,dailyLimit:5,monthlyLimit:30})
  assert.equal((await call('parent-data',limits,trusted)).status,403)
  for(const changes of [{dailyLimit:-1},{monthlyLimit:0.2},{dailyLimit:null},{monthlyLimit:'4'},{dailyLimit:1e20},{monthlyLimit:undefined}]){
    assert.equal((await save(changes)).status,400)
  }
  assert.equal((await (await call('parent-data',{},parent)).json()).budget,50)
  assert.equal((await save({})).status,200)
  const concurrent=await Promise.all([submit('a'),submit('b')])
  assert.deepEqual(concurrent.map(r=>r.status).sort(),[202,429])
  assert.match((await concurrent.find(r=>r.status===429).json()).error,/daily request limit \(1\)/)
  await save({dailyLimit:7})
  assert.equal((await submit('c')).status,202)
  assert.match((await (await submit('d')).json()).error,/monthly request limit \(2\)/)
  await save({dailyLimit:0,monthlyLimit:40})
  assert.equal((await submit('e')).status,429)
  assert.equal((await (await call('parent-data',{action:'queue'},parent)).json()).queue.length,2)
  config.DB.exec("UPDATE jobs SET stamp=unixepoch('now','start of month')-1")
  await call('parent-data',{action:'limits',budget:30,paused:false},parent)
  assert.deepEqual(await usage(),{dailyUsed:0,monthlyUsed:0,dailyLimit:0,monthlyLimit:40})
  await save({dailyLimit:10,monthlyLimit:40})
  for(const c of '012345')assert.equal((await submit(c)).status,202)
  assert.equal((await usage()).dailyUsed,6)
})

test('parent queue order controls dispatch and status, including after stale edits and new arrivals',async t=>{
  const {call,config,cookie,pin,key}=await household()
  const db=config.DB,session=cookie(await call('parent-login',{pin}))
  const trusted=cookie(await call('trust',{key}))
  const [a,b,c,d,e]='abcde'.split('').map(ch=>ch.repeat(32))
  const edit=(data,auth=session)=>call('parent-data',data,auth)
  const move=(target,neighbor,direction)=>({action:'queue-move',target,neighbor,direction,expected:'Queued'})
  const order=async()=> (await (await edit({action:'queue'})).json()).queue.map(q=>q.id)
  for(const job of [a,b,c,d])await call('build',{id:job,draft,key})
  db.prepare("UPDATE jobs SET state='Publishing' WHERE id=?").bind(a).run()
  const swap=move(d,c,'up')
  assert.equal((await edit(swap,trusted)).status,403)
  assert.equal((await edit(move(b,a,'up'))).status,409)
  assert.equal((await edit(move(b,d,'down'))).status,409)
  assert.equal((await edit({...swap,direction:'sideways'})).status,400)
  assert.equal((await edit(swap)).status,200)
  assert.equal((await edit(swap)).status,409)
  assert.deepEqual(await order(),[a,b,d,c])
  assert.equal((await edit(move(b,d,'down'))).status,200)
  await call('build',{id:e,draft,key})
  assert.deepEqual(await order(),[a,d,b,c,e])
  assert.equal((await (await call('status',{id:d})).json()).position,2)
  db.prepare("UPDATE jobs SET state='Live' WHERE id=?").bind(a).run()
  t.mock.method(globalThis,'fetch',async()=>Response.json({},{status:403}))
  await processNext(config)
  assert.equal((await (await call('status',{id:d})).json()).state,'Needs attention')
  assert.deepEqual(await order(),[b,c,e])
  db.prepare("INSERT INTO saved_edits(id,expires) VALUES(?,unixepoch()+300)").bind(d).run()
  await edit({action:'resume',target:d})
  assert.deepEqual(await order(),[b,c,e,d])
  assert.equal((await edit({...move(d,e,'up'),expected:'Resuming'})).status,200)
  assert.deepEqual(await order(),[b,c,d,e])
})

test('cancellation protects active work, clears queued drafts, restores unused quota and preserves history',async()=>{
  const {call,config,cookie,pin,key}=await household()
  const session=cookie(await call('parent-login',{pin}))
  const trusted=cookie(await call('trust',{key}))
  const parent=data=>call('parent-data',data,session)
  const [first,second,third]='abc'.split('').map(ch=>ch.repeat(32))
  const cancel={action:'queue-cancel',target:first,expected:'Queued'}
  await parent({action:'limits',dailyLimit:2,monthlyLimit:2,budget:50,paused:false})
  for(const job of [first,second])await call('build',{id:job,draft,key})
  assert.equal((await call('parent-data',cancel,trusted)).status,403)
  for(const state of ['Building','Testing','Publishing','Live']){
    config.DB.prepare('UPDATE jobs SET state=? WHERE id=?').bind(state,first).run()
    assert.equal((await parent(cancel)).status,409)
    assert.equal((await parent({...cancel,expected:state})).status,400)
  }
  assert.equal((await (await parent({action:'queue'})).json()).usage.dailyUsed,2)
  const result=await (await parent({...cancel,target:second})).json()
  assert.equal(result.usage.dailyUsed,1)
  assert.equal(result.usage.monthlyUsed,1)
  assert.deepEqual(result.queue,[])
  assert.equal((await parent({...cancel,target:second})).status,409)
  assert.equal(config.DB.prepare('SELECT payload FROM jobs WHERE id=?').bind(second).first().payload,null)
  const status=await (await call('status',{id:second})).json()
  assert.equal(status.state,'Canceled')
  assert.ok(!JSON.stringify(status).includes(draft.idea))
  assert.equal((await call('build',{id:third,draft,key})).status,202)
  const report=await (await parent({})).json()
  assert.equal(report.prompts.find(p=>p.id===second).state,'Canceled')
  assert.deepEqual(report.queue.map(q=>q.id),[third])
})

test('canceling a waiting resume does not refund the original generation or erase cost',async()=>{
  const {call,pin,config,key}=await household()
  const db=config.DB
  await call('build',{id,draft,key})
  db.exec("UPDATE jobs SET state='Needs attention',payload=NULL; UPDATE charges SET usd=0.8")
  db.prepare('INSERT INTO build_steps(id,stage) VALUES (?,?)').bind(id,'Open pull request').run()
  db.prepare('INSERT INTO saved_edits(id,expires) VALUES(?,unixepoch()+300)').bind(id).run()
  await call('parent-data',{pin,action:'resume',target:id})
  const cancel={pin,action:'queue-cancel',target:id}
  assert.equal((await call('parent-data',{...cancel,expected:'Queued'})).status,409)
  const after=await (await call('parent-data',{...cancel,expected:'Resuming'})).json()
  assert.equal(after.usage.dailyUsed,1)
  assert.equal(db.prepare('SELECT usd FROM charges').first().usd,0.8)
})

test('parents edit a queued update in place, with a private history and unchanged order, quota and model',async t=>{
  const {call,config,key,cookie,pin}=await household()
  const session=cookie(await call('parent-login',{pin}))
  const trusted=cookie(await call('trust',{key}))
  const parent=data=>call('parent-data',data,session)
  const db=config.DB,other='b'.repeat(32)
  const original='Add a star. '.repeat(20).trim()
  await call('build',{id:other,draft,key})
  await call('build',{id,draft:{...draft,idea:original,author:'Becca'},label:'Green Fox',key})
  await parent({action:'queue-move',target:id,expected:'Queued',neighbor:other,direction:'up'})
  const report=async()=>(await parent({})).json()
  const before=await report()
  const job=()=>db.prepare('SELECT rowid,stamp,payload FROM jobs WHERE id=?').bind(id).first()
  const saved=job()
  const open={action:'queue-open',target:id}
  assert.equal((await call('parent-data',open,trusted)).status,403)
  const {token,idea}=await (await parent(open)).json()
  assert.equal(idea,original)
  assert.equal((await parent(open)).status,409)
  assert.equal((await parent({action:'queue-cancel',expected:'Queued',target:id})).status,409)
  const status=async()=>(await (await call('status',{id})).json())
  assert.deepEqual(await status(),{kind:'Edit',state:'Queued',position:1,hold:'Being edited'})
  t.mock.method(globalThis,'fetch',async()=>{throw Error('No generation during edit')})
  await processNext(config)
  assert.equal(globalThis.fetch.mock.callCount(),0)
  const updated='Make it a gold star.'
  const save={action:'queue-save',target:id,token,idea:updated,game:'other',author:'Zachary',title:'Change',ai:{model:'other'}}
  assert.equal((await call('parent-data',save,trusted)).status,403)
  for(const text of [' ',original,'a'.repeat(1201),'Add realistic violence']){
    assert.equal((await parent({...save,idea:text})).status,400)
  }
  assert.deepEqual(job(),saved)
  assert.equal((await parent(save)).status,200)
  assert.equal((await parent(save)).status,409)
  assert.deepEqual(JSON.parse(job().payload),{...JSON.parse(saved.payload),idea:updated})
  assert.equal(job().rowid,saved.rowid)
  assert.equal(job().stamp,saved.stamp)
  assert.deepEqual(await status(),{kind:'Edit',state:'Queued',position:1,hold:null})
  const after=await report()
  assert.deepEqual(after.usage,before.usage)
  assert.deepEqual(after.queue.map(r=>r.id),[id,other])
  assert.equal(after.queue[0].preview,updated)
  assert.equal(after.queue[0].sender,'Green Fox')
  assert.equal(after.prompts.find(p=>p.id===id).idea,updated)
  assert.equal(after.revisions.length,1)
  assert.equal(after.revisions[0].idea,original)
})

test('queued new game edits update the title everywhere and the model receives only the saved wording',async t=>{
  const {call,config,key,pin}=await household()
  const parent=async data=>call('parent-data',{pin,target:id,...data})
  await call('build',{key,id,draft:{game:'',author:'Zachary',title:'Moon',idea:'Find a moon'}})
  await parent({action:'limits',dailyLimit:0,monthlyLimit:0,budget:1,paused:true})
  const {token}=await (await parent({action:'queue-open'})).json()
  const edit={action:'queue-save',token,idea:'Find a comet',title:'Comets'}
  for(const title of ['','a'.repeat(51),'<>','casino']){
    assert.equal((await parent({...edit,title})).status,400)
  }
  assert.equal((await parent(edit)).status,200)
  const report=await (await parent({})).json()
  assert.equal(report.catalog[0].title,'Comets')
  assert.equal(report.rows[0].title,'Comets')
  assert.equal(report.prompts[0].title,'Comets')
  assert.equal(report.queue[0].title,'Comets')
  assert.equal(report.queue[0].hold,'Paused by a parent')
  assert.equal(report.revisions[0].title,'Moon')
  assert.equal(report.usage.dailyUsed,1)
  await parent({action:'limits',budget:1,paused:false})
  let sent
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url.endsWith('/commits/main'))return Response.json({sha:'main',commit:{tree:{sha:'tree'}}})
    if(url.includes('/git/trees/'))return Response.json({tree:[]})
    sent=JSON.parse(JSON.parse(opts.body).input).idea
    return Response.json({},{status:403})
  })
  await processNext(config)
  assert.equal(sent,'Comets — Find a comet')
})

test('discarded, expired and stale editors cannot overwrite a new edit or a started request',async()=>{
  const {call,config,key,pin}=await household()
  const parent=data=>call('parent-data',{pin,target:id,...data})
  const open=async()=> (await (await parent({action:'queue-open'})).json()).token
  const save=token=>parent({action:'queue-save',token,idea:'Changed'})
  await call('build',{key,id,draft})
  const discarded=await open()
  await parent({action:'queue-discard',token:discarded})
  assert.equal((await save(discarded)).status,409)
  const expired=await open()
  config.DB.exec('UPDATE queue_holds SET expires=0')
  assert.equal((await save(expired)).status,409)
  const current=await open()
  await parent({action:'queue-discard',token:expired})
  assert.equal((await save(expired)).status,409)
  assert.equal((await save(current)).status,200)
  const token=await open()
  for(const state of ['Resuming','Building','Testing','Publishing','Live','Canceled']){
    config.DB.prepare('UPDATE jobs SET state=?').bind(state).run()
    assert.equal((await save(token)).status,409)
    assert.equal((await parent({action:'queue-open'})).status,409)
  }
  assert.equal(config.DB.prepare('SELECT count(*) AS n FROM prompt_revisions').first().n,1)
})

test('a failed edit rolls back the entire revision and leaves the editor available for retry',async()=>{
  const {call,config,key,pin}=await household()
  const db=config.DB
  const parent=data=>call('parent-data',{pin,target:id,...data})
  await call('build',{key,id,draft:{game:'',title:'Stars',author:'Becca',idea:'Collect stars'}})
  const {token}=await (await parent({action:'queue-open'})).json()
  const save=()=>parent({action:'queue-save',token,idea:'Collect gems',title:'Gems'})
  db.exec("CREATE TRIGGER fail_save BEFORE UPDATE ON charges BEGIN SELECT RAISE(ABORT,'test interruption'); END")
  assert.equal((await save()).ok,false)
  const {queue,prompts,revisions}=await (await parent({})).json()
  assert.equal(queue[0].title,'Stars')
  assert.equal(queue[0].hold,'Being edited')
  assert.equal(prompts[0].idea,'Collect stars')
  assert.equal(revisions.length,0)
  assert.equal(JSON.parse(db.prepare('SELECT payload FROM jobs').first().payload).title,'Stars')
  db.exec('DROP TRIGGER fail_save')
  assert.equal((await save()).status,200)
})

test('a worker that read the old payload must defer if a parent saved before it claimed the request',async t=>{
  const {call,config,key,pin}=await household()
  await call('build',{key,id,draft})
  const db=config.DB,prepare=db.prepare.bind(db)
  let intercepted=false
  t.mock.method(globalThis,'fetch',async()=>Response.json({},{status:403}))
  db.prepare=query=>{
    if(intercepted||!query.includes('SELECT jobs.*,stage,restarted'))return prepare(query)
    intercepted=true
    return {first:async()=>{
      const stale=prepare(query).first()
      const {token}=await (await call('parent-data',{pin,target:id,action:'queue-open'})).json()
      assert.equal((await call('parent-data',{pin,target:id,token,action:'queue-save',idea:'Changed'})).status,200)
      return stale
    }}
  }
  await processNext(config)
  assert.ok(intercepted)
  assert.equal(globalThis.fetch.mock.callCount(),0)
  assert.equal(JSON.parse(db.prepare('SELECT payload FROM jobs').first().payload).idea,'Changed')
  await processNext(config)
  assert.equal(globalThis.fetch.mock.callCount(),1)
})

import { start, step, record as tapeFor } from '../src/games/chip-dash/game.ts'

test('family races require membership and a real replay, keep the best and respect revocation',async()=>{
  const {call,cookie,pin,hub}=await household()
  const session=cookie(await call('parent-login',{pin}))
  const parent=(action,extra={})=>call('parent-data',{action,...extra},session)
  const a='1'.repeat(64), b='2'.repeat(64)
  const race=(secret,action,tape)=>call('albums',{secret,action,tape,game:'chip-dash'},'',hub)
  assert.equal((await race(a,'list')).status,401)
  for(const secret of [a,b]){
    const {pass}=await (await parent('family-invite',{label:''})).json()
    assert.equal((await call('albums',{secret,action:'accept',code:pass,game:'frosty',label:'Player '+secret[0],pin:'0213'},'',hub)).status,200)
  }
  function play(jump){
    const r=start(12)
    while(!r.dead)step(r,jump&&r.tick===97 ? 1 : 0)
    return tapeFor(r,'Dad')
  }
  const best=play(true)
  assert.equal((await race(a,'share',{...best,chips:9999})).status,400)
  assert.equal((await race(a,'share',{...best,private:'never shared'})).status,200)
  assert.deepEqual(await (await race(a,'share',play(false))).json(),{saved:false})
  assert.deepEqual((await (await race(b,'list')).json()).entries,[{...best,mine:false}])
  assert.equal((await race(b,'remove',best)).status,403)
  assert.equal((await race(a,'remove',best)).status,200)
  const {members}=await (await parent('family-list')).json()
  for(const {ref} of members) await parent('family-remove',{target:ref})
  assert.equal((await race(b,'list')).status,401)
})

test('family PIN sign-in preserves ownership across browsers and removal revokes them all',async()=>{
  const {call,cookie,pin,hub}=await household()
  const session=cookie(await call('parent-login',{pin}))
  const parent=(action,extra={})=>call('parent-data',{action,...extra},session)
  const invite=async()=> (await parent('family-invite',{label:''})).json()
  const {pass:code,qr}=await invite()
  assert.ok(qr.path.startsWith('M')&&qr.size>20)
  const secret='c'.repeat(64)
  const album=(action,extra={})=>call('albums',{secret,game:'dream-house',action,...extra},'',hub)
  const credentials={label:'Blue Fox',pin:'0358'}
  assert.equal((await album('accept',{code,...credentials,pin:'358'})).status,400)
  assert.equal((await album('accept',{code,...credentials})).status,200)
  assert.equal((await album('share',{photo:{house:starter,taken:15},author:'Blue Fox'})).status,200)
  const again={...credentials,secret:'d'.repeat(64),code:(await invite()).pass,label:'blue FOX'}
  assert.equal((await album('accept',again)).status,409)
  assert.equal((await album('accept',{...again,label:'Red Fox'})).status,200)
  assert.equal((await album('login',{...credentials,pin:'9012'})).status,403)
  const login=await (await album('login',{...credentials,label:'blue fox'})).json()
  assert.equal(login.name,'Blue Fox')
  assert.match(login.secret,/^[a-f0-9]{64}$/)
  assert.notEqual(login.secret,secret)
  assert.equal((await album('invite',{secret:login.secret})).status,403)
  const list=async()=>album('list',{secret:login.secret})
  assert.equal((await (await list()).json()).entries[0].mine,1)
  const {members}=await (await parent('family-list')).json()
  assert.equal(members.length,2)
  assert.equal(JSON.stringify(members).includes('proof'),false)
  await parent('family-remove',{target:members.find(m=>m.login==='Blue Fox').ref})
  assert.equal((await list()).status,401)
  assert.equal((await album('list')).status,401)
  assert.equal((await album('login',credentials)).status,403)
})

test('existing readers can enroll once and PIN attempts are limited',async()=>{
  const {call,cookie,key,hub}=await household()
  const a=cookie(await call('trust',{key}))
  const {code}=await (await call('album-pass',{},a)).json()
  const album=(action,extra={})=>call('albums',{action,game:'frosty',secret:'b'.repeat(64),label:'Blue',pin:'0193',...extra},'',hub)
  assert.equal((await album('enroll')).status,401)
  await album('connect',{code})
  assert.equal((await album('enroll')).status,200)
  assert.equal((await album('enroll',{label:'Other'})).status,409)
  assert.equal((await album('login')).status,200)
  for(let i=0;i<5;i++)assert.equal((await album('login',{pin:'0000'})).status,403)
  assert.equal((await album('login')).status,429)
})

test('favorites belong to the signed-in member across browsers, independent of device nicknames',async()=>{
  const {call,cookie,pin,hub}=await household()
  const session=cookie(await call('parent-login',{pin}))
  const parent=(action,extra={})=>call('parent-data',{action,...extra},session)
  const a='a'.repeat(64), b='b'.repeat(64)
  const album=(secret,action,extra)=>call('albums',{game:'hub',secret,action,...extra},'',hub)
  const stars=(secret,change)=>album(secret,'favorites',change)
  const list=async secret=>(await (await stars(secret)).json()).favorites.sort()
  assert.equal((await stars(a)).status,401)
  for(const [secret,label] of [[a,'Blue'],[b,'Red']]){
    const {pass:code}=await (await parent('family-invite',{label:''})).json()
    assert.equal((await album(secret,'accept',{game:'frosty',label,code,pin:'0123'})).status,200)
  }
  const login=await (await album(undefined,'login',{label:'Blue',pin:'0123'})).json()
  const favorite={id:'game-one',favorite:true}
  await stars(a,favorite)
  await stars(a,favorite)
  assert.deepEqual(await list(login.secret),['game-one'])
  assert.deepEqual(await list(b),[])
  await stars(login.secret,{id:'signs',favorite:true})
  await stars(b,{...favorite,label:'Blue'})
  await stars(a,{...favorite,favorite:false})
  assert.deepEqual(await list(login.secret),['signs'])
  assert.deepEqual(await list(b),['game-one'])
  assert.equal((await stars(a,{id:'bad id',favorite:true})).status,400)
  assert.equal((await stars(a,{id:'signs',favorite:'false'})).status,400)
  const {members}=await (await parent('family-list')).json()
  await parent('family-remove',{target:members.find(m=>m.login==='Blue').ref})
  assert.equal((await stars(login.secret)).status,401)
  assert.equal((await stars(a,favorite)).status,401)
})

test('scripted games can only replace their scene, with the same player count',()=>{
  const patch=data=>[{file:'scene.json',before:'',after:JSON.stringify(data)}]
  const changed={...example,goals:[10]}
  const files=sceneFiles(patch(changed),JSON.stringify(example))
  assert.deepEqual(Object.keys(files),['scene.json'])
  assert.deepEqual(JSON.parse(files['scene.json']),changed)
  assert.throws(()=>sceneFiles(patch({...example,goals:[2,2],seconds:0}),JSON.stringify(example)))
  assert.throws(()=>sceneFiles([...patch(example),{file:'Game.tsx',before:'',after:'code'}]))
  assert.throws(()=>sceneFiles(patch({...example,script:'code'})))
  assert.throws(()=>sceneFiles(patch({...example,colors:['url(asset)','#abcdef']})))
})

test('both hub addresses work, unrelated sites cannot read the APIs', async()=>{
  const config={...env,DB:db()}
  for(const path of ['activity','albums','rooms','pvr']){
    for(const origin of ['https://zb-game-hub.pages.dev','https://steele22374.github.io','https://other.pages.dev']){
      const res=await worker.fetch(new Request('https://example.org/'+path,{method:'POST',
        headers:{Origin:origin,'Content-Type':'application/json','Content-Length':'2'},body:'{}'}),config)
      if(origin.includes('other')){
        assert.equal(res.status,403)
        assert.equal(res.headers.get('Access-Control-Allow-Origin'),null)
      }else assert.equal(res.headers.get('Access-Control-Allow-Origin'),origin)
    }
  }
})

import { syncPages } from './publish.mjs'

test('Cloudflare fallback builds a missing release once and verifies the published SHA',async t=>{
  const config={DB:db(),PAGES_HOOK:'https://example.org/hook'}
  const main='a'.repeat(40)
  let published='b'.repeat(40),calls=0
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    assert.equal(init.redirect,'manual')
    if(url===config.PAGES_HOOK){
      assert.equal(init.method,'POST')
      calls++
      return new Response()
    }
    return new Response(url.includes('github.io')?main:published)
  })
  assert.equal(await syncPages(config,'c'.repeat(40)),false)
  assert.equal(calls,0)
  assert.equal(await syncPages(config,main),false)
  assert.equal(await syncPages(config),false)
  assert.equal(calls,1)
  published=main
  assert.equal(await syncPages(config,main),true)
  assert.equal(calls,1)
})

test('parent can recheck a timed-out PR without generating a duplicate',async t=>{
  const DB=db(),config={...env,DB},pin='132546'
  function call(route,fields){
    const body=JSON.stringify(fields)
    return worker.fetch(new Request('https://example.org/'+route,{method:'POST',body,
      headers:{Origin:'https://example.org','Content-Type':'application/json','Content-Length':String(body.length)}}),config)
  }
  await call('parent-setup',{pin,key:config.PARENT_KEY})
  await enqueue(DB,draft,id)
  DB.exec("UPDATE jobs SET state='Timed out',pr=117,sha='head',payload=NULL")
  DB.prepare("INSERT INTO build_steps(id,restarted) VALUES(?,1)").bind(id).run()
  const data={action:'recheck',target:id}
  let conflict=true,merged=false
  const calls=[]
  t.mock.method(globalThis,'fetch',async url=>{
    calls.push(url)
    if(url.endsWith('/pulls/117'))return Response.json({base:{ref:'main'},state:'open',head:{sha:'head'},mergeable:!conflict,merged,merge_commit_sha:'merged'})
    if(url.includes('/actions/workflows/'))return Response.json({workflow_runs:[{id:123,status:'completed',conclusion:'success'}]})
    throw Error('No generation allowed')
  })
  assert.equal((await call('parent-data',data)).status,403)
  assert.equal(calls.length,0)
  assert.equal((await call('parent-data',{...data,pin})).status,409)
  conflict=false
  assert.equal((await call('parent-data',{...data,pin})).status,200)
  assert.equal(DB.prepare('SELECT state FROM jobs').first().state,'Testing')
  assert.ok(DB.prepare('SELECT restarted FROM build_steps').first().restarted>1)
  assert.equal((await call('parent-data',{...data,pin})).status,409)
  DB.exec("UPDATE jobs SET state='Timed out'")
  merged=true
  assert.equal((await call('parent-data',{...data,pin})).status,200)
  assert.equal(DB.prepare("SELECT count(*) n FROM jobs WHERE state='Publishing' AND sha='merged'").first().n,1)
  assert.equal(DB.prepare('SELECT count(*) n FROM charges').first().n,1)
})
