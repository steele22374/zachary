import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { page } from './page.mjs'

// Run the actual Studio script against a minimal browser and a fake session.
// No navigation, real cookies, network calls or paid builds are involved.
async function openStudio({game='game-one',trusted=true,opener=true,search=''}={}){
  const request='a'.repeat(32)
  const fragment=encodeURIComponent(JSON.stringify({request,game,gameTitle:'Purple vs Red',title:'Stars',idea:'Add a star',label:'Family'}))
  const elements=new Map()
  const getElementById=id=>{
    if(!elements.has(id))elements.set(id,{hidden:true,value:''})
    return elements.get(id)
  }
  const listeners=new Map(),calls=[],messages=[]
  const window={
    opener:opener?{postMessage:(data,origin)=>messages.push({data,origin})}:null,
    addEventListener:(event,fn)=>listeners.set(event,fn),
    removeEventListener:event=>listeners.delete(event)
  }
  const fetch=async(route,options)=>{
    calls.push([route,JSON.parse(options.body)])
    return Response.json(route==='/session'?{trusted}:{state:'Queued',position:2})
  }
  runInNewContext(page.split('<script>')[1].split('</script>')[0],{
    URLSearchParams,window,location:{search,hash:'#'+fragment},document:{getElementById},history:{replaceState(){}},
    fetch,crypto,setTimeout:()=>0,clearTimeout(){}
  })
  async function respond(overrides={}){
    listeners.get('message')?.({origin:'https://steele22374.github.io',source:window.opener,data:{submit:request},...overrides})
    await new Promise(resolve=>setImmediate(resolve))
  }
  await new Promise(resolve=>setImmediate(resolve))
  return {respond,messages,el:getElementById,builds:()=>calls.filter(([route])=>route==='/build')}
}

test('trusted update requires the matching Game Hub window and submits once',async()=>{
  const {respond,messages,el,builds}=await openStudio()
  assert.equal(el('submit').textContent,'Update my game')
  assert.equal(el('target').textContent,'Update Purple vs Red')
  assert.equal(messages[0].origin,'https://steele22374.github.io')
  await respond({origin:'https://example.org'})
  await respond({source:{}})
  await respond({data:{submit:'wrong'}})
  assert.equal(builds().length,0)
  await respond()
  await respond()
  await el('submit').onclick()
  assert.equal(builds().length,1)
  assert.equal(builds()[0][1].draft.game,'game-one')
  assert.equal(messages[1].data.accepted,builds()[0][1].id)
  assert.match(el('status').textContent,/1 ahead/)
})

test('copied links and untrusted browsers never auto-submit',async()=>{
  const copied=await openStudio({opener:false,game:''})
  assert.equal(copied.el('submit').textContent,'Build my game')
  assert.equal(copied.builds().length,0)
  const shared=await openStudio({trusted:false})
  await shared.respond()
  assert.equal(shared.builds().length,0)
  assert.equal(shared.el('login').hidden,false)
  assert.equal(shared.el('once').textContent,'Update just this once')
})

test('Cloudflare requests only accept confirmation from the Cloudflare hub', async()=>{
  const {respond,messages,builds}=await openStudio({search:'?hub=cloudflare'})
  const origin='https://zb-game-hub.pages.dev'
  assert.equal(messages[0].origin,origin)
  await respond()
  assert.equal(builds().length,0)
  await respond({origin})
  assert.equal(builds().length,1)
  assert.equal(messages[1].origin,origin)
})
