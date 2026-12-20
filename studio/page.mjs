export const page = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Parent review · Game Studio</title>
<style>
body{background:#251b55;font:17px/1.4 system-ui;color:#261950}
main{max-width:450px;background:#fffaf2;border-radius:24px;padding:24px;margin:6vh auto}
textarea,input,button{display:block;font:inherit;width:100%;box-sizing:border-box;margin:10px 0;border:2px solid;border-radius:12px;padding:10px}
button{background:#86eeab;font-weight:bold}a{color:#573bc4}#status{font-weight:bold}
</style><main><h1>Parent review</h1>
<p id="target"></p><section id="review" hidden>
<label>Game idea<textarea rows="6" maxlength="1200" id="idea"></textarea></label>
<p>Remove all personal details. Only approve a game idea safe to send to OpenAI and publish as public code. This uses API credit and can deploy after tests.</p>
<label>Parent key<input type="password" id="key" autocomplete="off"></label>
<button id="submit">Approve and build</button></section>
<p role="status" id="status"></p><a hidden id="pr">Open on GitHub</a>
<p><a href="https://steele22374.github.io/zachary/">Return to the hub</a></p></main>
<script>
const el=id=>document.getElementById(id)
async function post(route,body){
  const res=await fetch('/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const data=await res.json()
  if(!res.ok) throw Error(data.error||'Request unavailable')
  return data
}
async function watch(id){
  try{
    const data=await post('status',{id})
    el('status').textContent=data.state+(data.error?' · '+data.error:'')
    if(data.pr){el('pr').href='https://github.com/steele22374/zachary/pull/'+data.pr;el('pr').hidden=false}
    if(['Queued','Building','Testing','Publishing'].includes(data.state)) setTimeout(()=>watch(id),12000)
  } catch { el('status').textContent='Refresh to check this build.' }
}
const fragment=location.hash.slice(1)
if(/^[a-f0-9]{32}$/.test(fragment)) watch(fragment)
else if(fragment){
  history.replaceState(null,'','/')
  const draft=JSON.parse(decodeURIComponent(fragment))
  el('target').textContent=draft.game?'Improve '+draft.game:'Create '+draft.title+' by '+draft.author
  el('idea').value=draft.idea
  el('review').hidden=false
  const id=crypto.randomUUID().replaceAll('-','')
  el('submit').onclick=async()=>{
    el('submit').disabled=true
    draft.idea=el('idea').value
    try{
      await post('build',{id,key:el('key').value,draft})
      el('review').hidden=true
      history.replaceState(null,'','/#'+id)
      watch(id)
    } catch(e){ el('status').textContent=e.message; el('submit').disabled=false }
    finally{ el('key').value='' }
  }
} else el('target').textContent='Open a saved idea in the game hub to start.'
</script></html>`
