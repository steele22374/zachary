export const dashboard = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Parents · Game Studio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#221a49;color:#26204d;font:16px/1.45 system-ui}
main{width:min(94%,640px);margin:5vh auto;background:#faf8ff;padding:clamp(16px,4vw,32px);border-radius:26px}
h1,h2,p{margin:0 0 .6em}h1{font-size:1.65rem}h2{font-size:1.12rem;margin-top:24px}
small,summary{color:#615883}button,input,select{font:inherit;border:2px solid #615883;border-radius:12px;padding:10px;max-width:100%}
button{background:#5632ad;color:white;font-weight:650;cursor:pointer;border-color:#412484}
input:not([type=checkbox]){display:block;width:100%;margin:5px 0 12px}
input[inputmode=numeric]{letter-spacing:.3em;font-size:20px}
button.alt{color:#442887;background:white;border-color:#d3c6f4}
#lock{float:right}#error{color:#a3194f;font-weight:bold}a{color:#5632ad}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #dfd9f2;overflow-wrap:anywhere}
.row strong{flex:none}.hero{background:#482e93;color:white;border-radius:18px;padding:18px;margin:16px 0}.hero b{display:block;font-size:1.9rem}
progress{width:100%;accent-color:#79f3ca}label{display:block;margin:10px 0}
#days{display:flex;align-items:end;height:60px;gap:3px}#days span{background:#7957d9;border-radius:5px 5px 0 0;flex:1}
#days span:last-child{background:#118563}footer{margin-top:24px}details{margin:18px 0}summary{cursor:pointer;font-weight:bold}
</style>
<main><button class="alt" id="lock" hidden>Lock</button><small>FAMILY GAME STUDIO</small><h1>Parent dashboard</h1>
<section id="gate" hidden>
<div id="setup" hidden>
<p>Use your full parent key to set or reset a six-digit PIN. This won’t change access on trusted devices.</p>
<label>Parent key<input type="password" id="key" autocomplete="off"></label></div>
<label>Parent PIN<input type="password" autocomplete="off" id="pin" maxlength="6" inputmode="numeric"></label>
<label id="repeat" hidden>Confirm PIN<input type="password" autocomplete="off" id="confirm" maxlength="6" inputmode="numeric"></label>
<button id="enter">Unlock</button> <button id="reset" class="alt">Reset PIN</button></section>
<p id="error" role="alert"></p>
<section id="panel" hidden>
<select id="month" aria-label="Month"></select>
<div class="hero">Estimated API cost <b id="total"></b><progress id="meter"></progress><div id="left"></div></div>
<p id="counts"></p>
<small>Standard token prices before credits. UTC dates. A dash means usage was unavailable. Earlier builds may have no records.</small>
<h2>Daily spend</h2><div id="days"></div><small id="range"></small>
<h2>By creator</h2><div id="people"></div>
<h2>By game</h2><div id="games"></div>
<details><summary>Build limits and trusted devices</summary>
<label>Monthly Studio limit in USD<input id="budget" type="number" min=".01" max="10000" step=".01"></label>
<label><input id="paused" type="checkbox"> Pause new requests</label>
<p><small>Blocks new builds once the estimated limit is reached. An active build can exceed it. OpenAI billing settings are separate.</small></p>
<button id="save">Save limits</button>
<p id="devices"></p><button class="alt" id="revoke">Forget all trusted browsers</button></details>
<h2>Request history</h2><div id="history"></div>
</section>
<dialog id="verify" style="border:0;border-radius:16px;color:inherit">
<label>Confirm with your parent PIN<input id="again" type="password" autocomplete="off" inputmode="numeric" maxlength="6"></label>
<button id="apply">Confirm</button> <button id="cancel" class="alt">Cancel</button></dialog>
<footer><a href="https://steele22374.github.io/zachary/">Back to the hub</a></footer></main>
<script>
const $=id=>document.getElementById(id)
let rows=[],budget=0,expiry,version=0,configured=false
const monthOf=r=>new Date(r.stamp*1000).toISOString().slice(0,7)
const money=n=>n==null?'—':'$'+n.toFixed(4)
async function post(route,data){
 const response=await fetch('/parent-'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok) throw Error(result.error||'Try again later.')
 return result
}
function gate(setup){
 $('gate').hidden=false
 $('setup').hidden=$('repeat').hidden=!setup
 $('enter').textContent=setup?'Save PIN and open':'Unlock'
 $('reset').textContent=setup?'Cancel':'Reset PIN'
 $('reset').hidden=!configured
 for(const id of ['key','pin','confirm']) $(id).value=''
}
function lock(){
 version++
 $('verify').close(); $('again').value=''
 clearTimeout(expiry)
 rows=[]
 $('panel').hidden=$('lock').hidden=true
 for(const id of ['people','games','history','devices','month','days','counts','total','left','range','error']) $(id).replaceChildren()
 $('budget').value=''
 $('meter').value=0
 $('paused').checked=false
 gate(!configured)
}
function line(id,name,amount,info){
 const row=document.createElement('div'),left=document.createElement('div'),cost=document.createElement('strong')
 row.className='row'
 left.textContent=name
 if(info){const note=document.createElement('small');note.textContent=info;left.append(document.createElement('br'),note)}
 cost.textContent=money(amount)
 row.append(left,cost); $(id).append(row)
}
function draw(){
 const month=$('month').value,items=rows.filter(r=>monthOf(r)===month)
 const total=items.reduce((n,r)=>n+(r.usd||0),0)
 const names=new Map(rows.filter(r=>r.title).map(r=>[r.game,r.title]))
 const title=r=>names.get(r.game)||({'game-one':'Purple vs Red','dream-house':'Build a Dream House','feed-the-animals':'Zoo','easter-eggs':'Easter Eggs',restaurant:'Restaurant',frosty:'Frosty'})[r.game]||r.game||'Earlier request'
 $('total').textContent=money(total)
 $('meter').max=budget; $('meter').value=total
 $('left').textContent=money(Math.max(0,budget-total))+' left against the current $'+budget+' limit'
 $('counts').textContent=items.filter(r=>r.kind==='New').length+' new game requests · '+items.filter(r=>r.kind==='Edit').length+' edits · '+items.filter(r=>['Needs attention','Timed out'].includes(r.state)).length+' failed'
 const [year,m]=month.split('-').map(Number)
 const days=Array(new Date(Date.UTC(year,m,0)).getUTCDate()).fill(0)
 for(const r of items) days[new Date(r.stamp*1000).getUTCDate()-1]+=r.usd||0
 $('days').replaceChildren()
 days.forEach((usd,i)=>{const bar=document.createElement('span');bar.title='Day '+(i+1)+' · '+money(usd);bar.style.height=(usd?Math.max(4,60*usd/Math.max(...days)):2)+'px';$('days').append(bar)})
 $('range').textContent='Day 1 – '+days.length+' · Peak '+money(Math.max(...days))
 for(const id of ['people','games','history']) $(id).textContent=items.length?'':'No requests this month.'
 for(const id of ['people','games']){
   const groups=new Map()
   for(const r of items){
     const name=id==='people'?r.author||'Unassigned':title(r)
     if(!groups.has(name)) groups.set(name,null)
     if(r.usd!=null) groups.set(name,(groups.get(name)||0)+r.usd)
   }
   for(const [name,value] of groups) line(id,name,value)
 }
 for(const r of items) line('history',(r.kind||'Build')+' · '+title(r),r.usd,
   new Date(r.stamp*1000).toISOString().slice(5,16).replace('T',' ')+' UTC · '+(r.author||'Unassigned')+' · '+r.state+(r.pr?' · PR #'+r.pr:''))
}
async function unlock(){
 const gen=version,pin=$('pin').value
 $('error').textContent=''
 if(!/^[0-9]{6}$/.test(pin)){ $('error').textContent='Enter six digits.';return }
 if(!$('setup').hidden && pin!==$('confirm').value){$('error').textContent='The PINs must match.';return}
 $('enter').disabled=true
 try{
  if(!$('setup').hidden){
   await post('setup',{key:$('key').value,pin})
   configured=true
   if(gen!==version)return
  }
  const result=await post('data',{pin})
  if(gen!==version)return
  rows=result.rows; budget=result.budget
  $('budget').value=budget; $('paused').checked=result.paused
  $('devices').textContent=result.devices+' trusted browsers'
  const months=new Set([new Date().toISOString().slice(0,7),...rows.map(monthOf)])
  $('month').replaceChildren(...Array.from(months,m=>new Option(m,m)))
  draw()
  $('gate').hidden=true; $('panel').hidden=$('lock').hidden=false
  expiry=setTimeout(lock,300000)
 }catch(e){$('error').textContent=e.message}
 finally{for(const id of ['key','pin','confirm']) $(id).value='';$('enter').disabled=false}
}
async function update(action){
 const pin=$('again').value
 $('verify').close()
 $('again').value=''
 if(!pin)return
 try{
  await post('data',{pin,action,budget:Number($('budget').value),paused:$('paused').checked})
  lock();$('error').textContent='Saved. Dashboard locked.'
 }catch(e){$('error').textContent=e.message}
}
$('month').onchange=draw
function verify(action){
 $('again').value=''
 $('apply').onclick=()=>update(action)
 $('verify').showModal()
}
$('cancel').onclick=()=>$('verify').close()
$('save').onclick=()=>verify('limits')
$('revoke').onclick=()=>verify('revoke')
$('enter').onclick=unlock
$('reset').onclick=()=>gate($('setup').hidden)
$('lock').onclick=lock
window.onpagehide=lock
document.onvisibilitychange=()=>{if(document.hidden)lock()}
post('info',{}).then(r=>{configured=r.configured;gate(!configured)}).catch(e=>$('error').textContent=e.message)
</script></html>`
