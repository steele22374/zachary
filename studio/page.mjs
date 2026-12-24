export const page = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Family Game Studio</title>
<style>
[hidden]{display:none!important}
body{background:#251b55;font:17px/1.4 system-ui;color:#261950}
main{overflow-wrap:anywhere;max-width:450px;background:#fffaf2;border-radius:24px;padding:24px;margin:6vh auto}
textarea,input,button{display:block;font:inherit;width:100%;box-sizing:border-box;margin:10px 0;border:2px solid;border-radius:12px;padding:10px}
button{background:#86eeab;font-weight:bold}a{color:#573bc4}#status{font-weight:bold}
</style><main><h1>Game Studio</h1>
<section id="album" hidden><h2>Family pictures</h2>
<p>Link the picture books on this browser. Only connect a family device.</p>
<button id="connect" hidden>Connect family books</button><p id="pass"></p></section>
<p id="target"></p><section id="review" hidden>
<label>Game idea<textarea rows="6" maxlength="1200" id="idea"></textarea></label>
<label>Sending as<input id="sender" maxlength="20" placeholder="Your nickname" autocomplete="off"></label>
<p>Make it fun for kids! Silly cartoon battles are OK. No realistic violence or grown-up content. A parent can see your submitted idea and nickname.</p>
<p>Keep private details out of your idea. Building uses API credits and can publish your game.</p>
<button id="submit" hidden></button></section>
<section id="login" hidden>
<label>Parent key<input type="password" id="key" autocomplete="off"></label>
<button id="once" hidden></button>
<button id="trust">Trust this browser for 90 days</button>
<small>Anyone using this browser can build games. Only trust a family device.</small></section>
<section id="trusted" hidden>Trusted browser <button id="forget">Forget this browser</button></section>
<p role="status" id="status"></p><a hidden id="pr">Open on GitHub</a>
<p><a href="https://zb-game-hub.pages.dev/">Return to the hub</a> · <a href="/parent">Parent hub</a></p></main>
<script>
const el=id=>document.getElementById(id)
async function post(route,body){
  const res=await fetch('/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const data=await res.json()
  if(!res.ok) throw Object.assign(Error(data.error||'Request unavailable'),{status:res.status})
  return data
}
async function watch(id){
  try{
    const data=await post('status',{id})
    const waiting=['Queued','Resuming'].includes(data.state)
    const position=data.position>1?(data.position-1)+' ahead of you':'You’re next'
    const queue=waiting?'In line · '+position+(data.hold?' · '+data.hold:'')+'. You can close this tab.':''
    el('status').textContent=data.message||queue||data.state+(data.stage&&data.state!=='Live'?' · '+data.stage:'')+(data.error?' · '+data.error:'')+(data.help?' · '+data.help:'')
    if(data.pr){el('pr').href='https://github.com/steele22374/zachary/pull/'+data.pr;el('pr').hidden=false}
    if(['Queued','Resuming','Building','Testing','Publishing'].includes(data.state)) setTimeout(()=>watch(id),12000)
  } catch { el('status').textContent='Refresh to check this build.' }
}
function show(trusted){
  el('connect').hidden=!trusted
  el('trusted').hidden=!trusted
  el('login').hidden=trusted
  el('once').hidden=el('review').hidden
  el('submit').hidden=!trusted
}
let label
async function session(route){
  try{
    const data=await post(route,{label,key:el('key').value})
    show(data.trusted)
    el('status').textContent=route==='trust'?'Trusted! You can build without typing the password.':''
    return data.trusted
  }catch(e){ el('status').textContent=e.message; return false }
  finally{ el('key').value='' }
}
el('trust').onclick=()=>session('trust')
el('forget').onclick=()=>session('forget')
const fragment=location.hash.slice(1)
const hub=new URLSearchParams(location.search).get('hub')==='cloudflare'?'https://zb-game-hub.pages.dev':'https://steele22374.github.io'
function confirmTap(request){
  if(!window.opener||!request||!/^[a-f0-9]{32}$/.test(request))return Promise.resolve(false)
  return new Promise(resolve=>{
    function finish(ok){
      clearTimeout(timer)
      window.removeEventListener('message',receive)
      resolve(ok)
    }
    function receive(e){
      if(e.origin===hub&&e.source===window.opener&&e.data?.submit===request)finish(true)
    }
    const timer=setTimeout(()=>finish(false),2500)
    window.addEventListener('message',receive)
    window.opener.postMessage({ready:true,request,fragment},hub)
  })
}

if(/^[a-f0-9]{32}$/.test(fragment)) watch(fragment)
else if(fragment==='family'||fragment.startsWith('family?')){
  label=decodeURIComponent(fragment.slice(7))||undefined
  history.replaceState(null,'','/#family')
  el('album').hidden=false
  el('connect').onclick=async()=>{
    try {
      const {code}=await post('album-pass',{label})
      el('pass').textContent='If the book doesn’t open, enter this one-time code in the game within 5 minutes. '+code
      if(window.opener) window.opener.postMessage({albumCode:code},hub)
    } catch(e){el('status').textContent=e.message}
  }
  window.addEventListener('message',e=>{
    if(e.origin===hub && e.source===window.opener && e.data==='linked'){
      el('pass').textContent='Connected! Return to your picture book.'
      window.close()
    }
  })
}
else if(fragment){
  history.replaceState(null,'','/')
  const draft=JSON.parse(decodeURIComponent(fragment))
  const {request,gameTitle}=draft
  const confirmed=confirmTap(request)
  label=draft.label||undefined
  delete draft.label
  delete draft.gameTitle
  delete draft.request
  el('sender').value=label||draft.author||''
  el('target').textContent=draft.game?'Update '+(gameTitle||draft.game):'Create '+draft.title+' by '+draft.author
  el('submit').textContent=draft.game?'Update my game':'Build my game'
  el('once').textContent=draft.game?'Update just this once':'Build just this once'
  el('idea').value=draft.idea
  el('review').hidden=false
  let id=crypto.randomUUID().replaceAll('-','')
  let sending=false
  async function send(){
    if(sending)return
    label=el('sender').value.trim()
    if(!/^[\\p{L}\\p{N}][\\p{L}\\p{M}\\p{N} .’'_-]*$/u.test(label)){
      el('status').textContent='Enter a short nickname starting with a letter or number.'
      return
    }
    sending=true
    el('status').textContent='Sending your request…'
    el('once').disabled=true
    el('submit').disabled=true
    draft.idea=el('idea').value
    try{
      const result=await post('build',{id,label,key:el('key').value,draft})
      if(request&&window.opener)window.opener.postMessage({request,accepted:id},hub)
      el('review').hidden=true
      el('login').hidden=el('trusted').hidden=true
      history.replaceState(null,'','/#'+id)
      if(result.message)el('status').textContent=result.message
      else watch(id)
    } catch(e){
      sending=false
      if(e.status===429)id=crypto.randomUUID().replaceAll('-','')
      if(e.status===403)show(false)
      el('status').textContent=e.message
      el('submit').disabled=el('once').disabled=false
    }
    finally{ el('key').value='' }
  }
  el('once').onclick=el('submit').onclick=send
  el('status').textContent='Checking this browser…'
  el('idea').readOnly=el('sender').readOnly=true
  Promise.all([confirmed,session('session')]).then(async([direct,trusted])=>{
    if(direct&&trusted)await send()
    el('idea').readOnly=el('sender').readOnly=false
  })
} else el('target').textContent='Open the wand in a game or choose Create a Game in the hub.'
if(!fragment||!el('album').hidden)session('session')
</script></html>`
