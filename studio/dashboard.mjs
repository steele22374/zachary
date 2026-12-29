export const dashboard = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Parent hub · Game Studio</title>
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

[hidden]{display:none!important}
body{background:radial-gradient(circle at 12% 15%,#493482,transparent 42%),#19153b;min-height:100vh}
main{width:min(94%,490px);margin:6vh auto;padding:clamp(18px,3vw,34px)}
main:has(#panel:not([hidden])){width:min(96%,1080px);margin:3vh auto}
h1{font-size:2rem;letter-spacing:-.04em}h2{margin:0 0 12px;font-size:1.2rem}
h3{font-size:1rem;margin:18px 0 6px}
.toolbar,.cards,.columns{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.toolbar{justify-content:space-between;margin:10px 0 18px}
.toolbar label{margin:0;font-weight:600}
.cards>div{flex:1;min-width:125px;border-radius:17px;padding:15px;background:#e4ddff;font-weight:600;font-size:.9rem}
.cards>div:nth-child(2){background:#ccf4e8}.cards>div:nth-child(3){background:#ffe9ba}
.cards b{display:block;font-size:1.65rem;letter-spacing:-.04em;overflow-wrap:anywhere}
.columns{align-items:flex-start;margin:18px 0}
.columns>div{flex:1;min-width:min(360px,100%)}
.box,details{background:white;padding:18px;border:1px solid #e5dff6;border-radius:18px;margin:0 0 14px}
.hero{margin:0 0 14px;background:linear-gradient(115deg,#452893,#6449bd)}
#usage .row{position:relative;padding-bottom:15px}
#usage .row:after{content:'';position:absolute;bottom:3px;width:var(--size);height:5px;border-radius:6px;background:#138168}
#usage .row,#roster .row,#builders .row{border:0}
#usage small,#roster small,#builders small{font-size:.8rem}
#tokens{font-weight:650}#buildState{font-weight:650;color:#4b3492}
#history{max-height:360px;overflow:auto}
.row>div{min-width:0}.row strong{text-align:right}
#plays{display:flex;gap:3px;height:76px;align-items:end;margin:16px 0 4px}
#plays span{flex:1;background:#138168;border-radius:4px 4px 0 0}
#plays span:last-child{background:#7249c1}
#gate button{margin:6px 0}
#gate #google{width:100%;background:white;color:#26204d;border-color:#cfc6ea}
#signin{margin-top:16px;overflow-wrap:anywhere}
#signin summary{color:#442887}
#signin section{padding-top:14px}
#signin button{margin:4px 4px 4px 0}
#verify{max-width:min(92%,400px);padding:24px}
#tabs{display:flex;gap:6px;padding:5px;background:#e8e2f8;border-radius:16px;margin:18px 0}
#tabs button{flex:1;border:0;background:transparent;color:#59467f}
#tabs button[aria-pressed=true]{background:#5230a5;color:white;box-shadow:0 2px 5px #37256226}
#family .row{flex-wrap:wrap;gap:8px;padding:14px 0;border-bottom:1px solid #eee9fb}
#family .row:last-child{border-bottom:0;padding-bottom:0}
#family .row>div:first-child{flex:1;min-width:min(145px,100%);font-weight:650}
#family .row small{font-weight:400}
#family .row strong{font-size:.85rem;background:#eee8ff;border-radius:9px;padding:4px 8px}
#family .row button{padding:8px 11px;font-size:.92rem}
#family .danger,#lineup .danger{background:#fff5f6;color:#a31a43;border:1px solid #edc6d5}
#family .actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#family .invite{background:linear-gradient(110deg,#e2dcff,#dbf8f1);border:0;padding:22px}
.invite label{font-weight:650;font-size:.9rem}
.invite .actions label{flex:1;min-width:min(100%,215px)}
.invite input{border:1px solid #ada2d4;font-size:1rem;color:#251f4a}
.invite #newLink{margin-top:12px}
#inviteHint{margin:8px 0 0;font-weight:600}
#verify::backdrop{background:#140d39a6}
#notice{font-weight:650;color:#12634e}
input[type=checkbox]{accent-color:#5632ad;width:18px;height:18px;vertical-align:middle}

@media(max-width:620px){main{padding:14px}.box,details{padding:14px}.cards{gap:8px}.cards>div{padding:12px;min-width:110px}.columns{gap:0}.cards b{font-size:1.35rem}}
.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}
.choices label{margin:0;font-size:.88rem}.choices select{width:100%;margin-top:4px;background:white;color:inherit;font-size:16px}
#history a{display:block;font-weight:650;padding:8px 0}
#audit details{padding:12px;margin:10px 0;overflow-wrap:anywhere}
#audit summary{color:#39276c}
#audit .flag{border:2px solid #db973e;background:#fff8e9}
#audit .flag summary{color:#82450d}
#audit textarea{width:100%;font:inherit;border-radius:10px;padding:10px;resize:vertical}
#audit p{white-space:pre-wrap;margin:10px 0}
#audit button{margin:6px 8px 0 0}
#limits{margin:12px 0 16px;background:#f7f5ff;padding:14px}
#limits summary{color:#442887}
#usageNow{display:inline-block;margin-left:10px;color:#615883;font-size:.9rem;font-weight:500}
#limits .choices{margin-top:15px}
#limits input[type=number]{letter-spacing:normal;font-size:17px;margin-bottom:4px}
#lineup .row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 14px;padding:16px 0}
#editor{border:0;padding:clamp(16px,4vw,26px);color:inherit;width:min(94%,540px);border-radius:20px;overflow-wrap:anywhere}
#editor::backdrop{background:#140d39a6}
#editor label{font-weight:650}
#editor textarea{display:block;width:100%;border:2px solid #615883;border-radius:12px;padding:10px;font:400 16px/1.45 system-ui;resize:vertical;margin-top:5px;max-height:40vh}
#editor .toolbar{margin:8px 0;gap:6px}
#editTime{color:#4c3985;font-weight:600}
#editError{color:#a3194f;font-weight:600}
#editor button:disabled{opacity:.55;cursor:default}
#editor footer{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}
@media(max-width:410px){#lineup .moves button{padding-inline:6px}}
#lineup .row:last-child{border:0;padding-bottom:2px}
#lineup .row strong{max-width:200px;justify-self:end}
#lineup .moves{display:flex;flex-wrap:wrap;gap:6px;justify-self:end}
.moves button{padding:9px 12px;min-height:42px;font-size:.9rem}
.moves button:disabled{opacity:.4;cursor:default}
#queueNote{font-size:.95rem;font-weight:600;color:#12634e;margin:0}
#queueNote.problem{color:#a3194f}
#verify p{overflow-wrap:anywhere;white-space:pre-line}
@media(min-width:760px){
 #lineup .row>div:first-child{grid-row:1/span 2}
}
@media(max-width:759px){
 #lineup .moves{grid-column:1/-1;width:100%}
 #lineup .moves button{flex:auto}
 #lineup .row strong{max-width:110px}
}
#lineup strong{background:#eee9ff;border-radius:9px;padding:5px 9px;font-size:.9rem;max-width:44%}
#lineup .active strong{background:#ccf4e8;color:#12634e}
#lineup .row>div{font-weight:650}
#lineup small{font-weight:400}
#pending{color:#833708;font-weight:650}
</style>
<main><button class="alt" id="lock" hidden>Sign out</button><small>FAMILY GAME STUDIO</small><h1>Parent hub</h1>
<section id="gate" hidden>
<label><input type="checkbox" id="remember"> Stay signed in for 30 days</label>
<p><small>Only on a private device. Anyone using this browser could manage your family and approve builds. Otherwise you’re signed in for 5 minutes.</small></p>
<button id="google" hidden>Continue with Google ↗</button>
<div id="setup" hidden>
<p>Use your full parent key to set or reset a six-digit PIN. Resetting signs out all parents and disconnects Google. Family books and trusted game browsers stay connected.</p>
<label>Parent key<input type="password" id="key" autocomplete="off"></label></div>
<label>Parent PIN<input type="password" autocomplete="off" id="pin" maxlength="6" inputmode="numeric"></label>
<label id="repeat" hidden>Confirm PIN<input type="password" autocomplete="off" id="confirm" maxlength="6" inputmode="numeric"></label>
<button id="enter">Unlock</button> <button id="reset" class="alt">Reset PIN</button></section>
<p id="error" role="alert"></p>
<p id="notice" role="status"></p>
<section id="panel" hidden>
<details id="signin"><summary id="accountTitle">Parent sign-in</summary>
<section><p id="session"></p>
<div id="linkGoogle">
<h2>Set up Google sign-in</h2>
<p>Use your Google account next time. You can still use your PIN.</p>
<ol><li>Open <a href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noreferrer">Google Auth Platform ↗</a> and select or create a project. Complete the app setup if prompted.</li>
<li>Create a client of type <b>Web application</b>. Add this authorized JavaScript origin <b id="origin"></b></li>
<li>Paste the public client ID below. Keep your client secret private.</li></ol>
<label>Web client ID<input id="client" autocomplete="off" placeholder="…apps.googleusercontent.com"></label>
</div>
<p id="linked"></p>
<label>Current PIN to change Google access<input id="accountPin" type="password" autocomplete="off" inputmode="numeric" maxlength="6"></label>
<button id="connect">Link Google account</button>
<button id="disconnect" class="alt">Disconnect Google</button>
<button id="logoutAll" class="alt">Sign out everywhere</button>
</section></details>
<nav id="tabs" aria-label="Parent tools"><button id="overviewTab" aria-pressed="true">Overview</button><button id="familyTab" aria-pressed="false">Family</button></nav>
<section id="family" hidden>
<div class="box invite">
<h2>Invite family</h2>
<p>Send a private link or show the QR code. Each member chooses a name and a four-digit PIN for family pictures and races on their devices. This does not grant parent or game build access.</p>
<div class="actions">
<label>Private label (optional)<input id="inviteName" maxlength="20" placeholder="e.g. Grandma’s iPad"></label>
<button id="makeLink">Create link &amp; QR code</button>
</div>
<div id="newLink" hidden>
<label>Send this link privately<input id="inviteUrl" readonly></label>
<div class="actions"><button id="shareLink">Share link</button><button class="alt" id="copyLink">Copy link</button><button class="alt" id="showQR" aria-expanded="false">Show QR code</button><button class="alt" id="hideLink">Done</button></div>
<div id="inviteQR" hidden style="text-align:center"><svg role="img" aria-label="One-time family invitation" style="background:white;width:min(100%,340px);display:block;margin:14px auto" shape-rendering="crispEdges"><path/></svg>Scan with the new device’s camera. The code and link share one use.</div>
<p id="inviteHint" role="status"></p>
</div>
<small>Links expire in 24 hours. Copy or share before leaving this page. You can cancel unused links below.</small>
</div>
<div class="toolbar"><h2>Family access</h2><button class="alt" id="refresh">Refresh list</button></div>
<section class="box"><h2 id="linkTitle">Pending invites</h2><div id="links"></div></section>
<div class="columns">
<section class="box" style="flex:1;min-width:min(365px,100%)"><h2 id="memberTitle">Picture books</h2>
<small>Each entry is one browser. Private labels only appear here. Access includes Astra Bot family races. Removing access keeps shared pictures and runs.</small><div id="roster"></div></section>
<section class="box" style="flex:1;min-width:min(365px,100%)"><h2 id="builderTitle">Game builds</h2>
<small>Trusted Studio browsers can request builds. Forgetting one also disconnects its linked picture books. The same device may appear in both lists.</small><div id="builders"></div></section>
</div></section>
<section id="summaryPanel">
<section class="box"><h2>Little Town</h2>
<p>The last 24 automatically saved snapshots per town. A restore also saves the current town first.</p>
<button id="townList">View town backups</button>
<div id="townBackups"></div></section>
<div class="toolbar"><label>Month <select id="month"></select></label><span id="buildState"></span></div>
<div class="cards">
<div>Game opens<b id="starts"></b></div><div>API tokens<b id="tokenCount"></b></div>
<div>Requests logged<b id="requests"></b></div><div>Family browsers now<b id="members"></b></div>
</div>
<section class="box" style="margin-top:16px">
<div class="toolbar" style="margin:0"><h2>Request queue</h2><button class="alt" id="refreshQueue">Refresh queue</button></div>
<small>Edit, move or cancel waiting requests. Saved builds can only be moved or canceled. Canceled requests stay in history. This list refreshes every 30 seconds.</small>
<details id="limits"><summary>Request limits <span id="usageNow"></span></summary>
<form id="limitForm">
<div class="choices">
<label>Requests per day<input id="dailyLimit" type="number" inputmode="numeric" min="0" step="1" required></label>
<label>Requests per month<input id="monthlyLimit" type="number" inputmode="numeric" min="0" step="1" required></label>
<label>Monthly budget (USD)<input id="budget" type="number" inputmode="decimal" min=".01" max="10000" step=".01" required></label>
</div>
<small>Counts reset at midnight UTC daily and on the first of each month. Both limits apply to new requests. Zero stops new submissions. Requests already in line keep their places.</small>
<label><input id="paused" type="checkbox"> Pause new and waiting requests</label>
<p><small>Waiting requests stay in line during a pause or when the budget is spent. A running build can exceed the budget. OpenAI billing settings are separate.</small></p>
<button id="save">Save limits</button>
</form></details>
<p id="queueNote" role="status"></p><div id="lineup" aria-live="polite"></div></section>
<section class="box"><h2>Prompt log &amp; parent review</h2>
<p id="pending"></p>
<small>Pending flags from any month appear first. Other submissions follow the selected month. Names are self-reported. Only submitted ideas are logged.</small>
<div id="audit"></div></section>
<div class="columns"><div>
<section class="box"><h2>Game activity</h2>
<div id="plays"></div><small id="playRange"></small>
<div id="usage"></div>
<small>Each game entry or reload counts once. Includes guests. Tracking began with this update. Offline visits may be missing.</small></section>
</div><div>
<div class="hero">Estimated Studio API cost <b id="total"></b><progress id="meter"></progress><div id="left"></div></div>
<section class="box"><h2>OpenAI usage</h2>
<p id="tokens"></p><p id="counts"></p>
<small>Game Studio requests only. Estimates use standard token prices before credits. Months and daily totals use UTC. A dash means usage was unavailable.</small>
<h3>Daily spend</h3><div id="days"></div><small id="range"></small>
<h3>Cost by creator</h3><div id="people"></div>
<h3>Cost by game</h3><div id="games"></div></section>
<section class="box"><h2>AI settings</h2>
<small>Choose how Studio handles future requests. Existing builds keep their settings.</small>
<h3>New games</h3><div class="choices">
<label>Model<select id="createModel" aria-label="New game model"></select></label>
<label>Reasoning effort<select id="createEffort" aria-label="New game reasoning effort"></select></label></div>
<h3>Game updates</h3><div class="choices">
<label>Model<select id="editModel" aria-label="Update model"></select></label>
<label>Reasoning effort<select id="editEffort" aria-label="Update reasoning effort"></select></label></div>
<p style="margin-top:14px"><small>Astra costs 8× as much per token as Terra. Higher effort can use more tokens and take longer.</small></p>
<button id="saveAI">Save AI settings</button></section>
<details><summary>Trusted devices</summary>
<p id="devices"></p><button class="alt" id="revoke">Forget all trusted browsers</button></details>
</div></div><section class="box"><h2>Request history</h2><div id="history"></div></section></section>
</section>
<dialog id="editor" aria-labelledby="editHeading">
<form id="editForm">
<h2 id="editHeading">Edit queued request</h2>
<p id="editContext"></p>
<label id="editName">Game name<input id="editTitle" maxlength="50" required autocomplete="off"></label>
<label>Request<textarea id="editIdea" required rows="6" maxlength="1200"></textarea></label>
<div class="toolbar"><small id="editTime"></small><small id="editLength"></small></div>
<small>This request keeps its place. If time runs out, Studio can start with the last saved version. Earlier wording stays in the parent prompt log.</small>
<p id="editError" role="alert"></p>
<footer><button id="saveEdit">Save changes</button><button type="button" class="alt" id="discardEdit">Discard</button></footer>
</form></dialog>
<dialog id="verify" style="border:0;border-radius:16px;color:inherit">
<h2>Confirm change</h2><p id="confirmText"></p>
<label id="renameField" hidden>Private label<input id="rename" maxlength="20" autocomplete="off"></label>
<button id="apply">Confirm</button> <button id="cancel" class="alt">Cancel</button></dialog>
<footer><a href="https://zb-game-hub.pages.dev/">Back to the hub</a></footer></main>
<script>
const $=id=>document.getElementById(id)
let overview,rows=[],budget=0,expiry,version=0,configured=false
const monthOf=r=>new Date(r.stamp*1000).toISOString().slice(0,7)
const money=n=>n==null?'—':'$'+n.toFixed(4)
async function post(route,data){
 const response=await fetch('/parent-'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:route==='logout'||data.action==='queue-discard'})
 const result=await response.json()
 if(response.status===403&&route==='data')lock()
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
 finishEdit(true)
 $('verify').close(); $('apply').onclick=null
 hideLink();tab(false)
 $('links').replaceChildren()
 $('linkTitle').textContent=$('memberTitle').textContent=$('builderTitle').textContent=$('confirmText').textContent=''
 $('inviteName').value=$('rename').value=''
 $('accountPin').value=$('client').value=''
 $('signin').open=$('remember').checked=false
 $('accountTitle').textContent='Parent sign-in'
 clearTimeout(expiry)
 rows=[];overview=null
 $('panel').hidden=$('lock').hidden=true
 for(const id of ['lineup','session','notice','linked','audit','pending','starts','tokenCount','requests','members','plays','playRange','usage','roster','builders','tokens','buildState','people','games','history','devices','month','days','counts','total','left','range','error']) $(id).replaceChildren()
 for(const k of ['create','edit'])for(const field of ['Model','Effort'])$(k+field).replaceChildren()
 $('limits').open=false
 $('usageNow').textContent=$('queueNote').textContent=''
 queueVersion++
 $('refreshQueue').disabled=$('lineup').inert=false
 $('dailyLimit').value=$('monthlyLimit').value=$('budget').value=''
 $('meter').value=0
 $('paused').checked=false
 gate(!configured)
}
function line(id,name,amount,info){
 const row=document.createElement('div'),left=document.createElement('div'),cost=document.createElement('strong')
 row.className='row'
 left.textContent=name
 if(info){const note=document.createElement('small');note.textContent=info;left.append(document.createElement('br'),note)}
 cost.textContent=typeof amount==='string'?amount:money(amount)
 row.append(left,cost); $(id).append(row);return row
}
const fmt=n=>n.toLocaleString()
const when=t=>t?new Date(t*1000).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'not recorded'
function tab(family){
 $('family').hidden=!family
 $('summaryPanel').hidden=family
 $('overviewTab').setAttribute('aria-pressed',String(!family))
 $('familyTab').setAttribute('aria-pressed',String(family))
 $('error').textContent=$('notice').textContent=''
}
function hideLink(){
 $('newLink').hidden=true
 $('inviteQR').hidden=true
 $('inviteQR').querySelector('path').removeAttribute('d')
 $('showQR').textContent='Show QR code'
 $('showQR').setAttribute('aria-expanded','false')
 $('inviteUrl').value=$('inviteHint').textContent=''
 $('makeLink').disabled=false
 delete $('newLink').dataset.ref
}
function control(row,text,run,danger=false){
 const button=document.createElement('button')
 button.className=danger?'danger':'alt'
 button.textContent=text
 button.onclick=run
 row.append(button)
 return button
}
function roster(){
 const {members,trusted,pending}=overview
 $('members').textContent=members.length
 $('buildState').textContent=overview.paused?'New builds paused':overview.devices+' trusted for builds'
 $('memberTitle').textContent='Picture books · '+members.length
 $('builderTitle').textContent='Game builds · '+trusted.length
 $('linkTitle').textContent='Pending invites · '+pending.length
 $('links').textContent=pending.length?'':'No unused links.'
 if(!pending.some(p=>p.ref===$('newLink').dataset.ref))hideLink()
 for(const p of pending){
  const name=p.source==='book'?'From '+(p.alias||'a family browser'):p.alias||'Family invite'
  const row=line('links',name,'One use','Expires '+when(p.expires))
  control(row,'Cancel link',()=>verify('family-cancel',{target:p.ref},'Cancel the unused link for '+name+'?'),true)
 }
 for(const [id,list] of [['roster',members],['builders',trusted]]){
   $(id).textContent=list.length?'':'No registered browsers.'
   list.forEach((r,i)=>{
    const book=id==='roster',name=r.alias||r.label||'Unnamed browser '+(i+1)
    const info=[r.login?'Family sign-in '+r.login:'',r.alias&&r.label?'Nickname '+r.label:'','Last seen '+when(r.seen),
      r.expires?'Expires '+new Date(r.expires*1000).toLocaleDateString():'Until removed',
      book&&r.expires?'Via '+(r.builder||'Studio'):''].filter(Boolean).join(' · ')
    const row=line(id,name,book?r.pictures+(r.pictures===1?' photo':' photos'):r.linked+' linked',info)
    const actions=document.createElement('div')
    actions.className='actions'
    row.append(actions)
    control(actions,'Rename',()=>{
      $('rename').value=r.alias||''
      verify('family-name',{target:r.ref},'Label '+name+' in Parent Hub. Clear the label to show the browser nickname.')
    })
    const message=book?'Remove '+name+' from both books and Astra Bot races on all devices and cancel their unused link? Shared photos and runs will stay.':
      'Forget '+name+' for game builds? This also disconnects '+r.linked+' linked picture-book browsers.'
    control(actions,book?'Remove':'Forget',()=>verify(book?'family-remove':'family-forget',{target:r.ref},message),true)
   })
 }
}
$('overviewTab').onclick=()=>tab(false)
$('familyTab').onclick=()=>tab(true)
async function refreshFamily(gen=version){
 const {members,trusted,pending,devices}=await post('data',{action:'family-list'})
 if(gen!==version)return
 Object.assign(overview,{members,trusted,pending,devices})
 $('devices').textContent=devices+' trusted browsers'
 roster()
}
$('refresh').onclick=()=>refreshFamily().catch(report)
$('makeLink').onclick=async()=>{
 const gen=version
 $('makeLink').disabled=true
 $('error').textContent=$('notice').textContent=''
 try{
  const {pass,ref,expires,qr}=await post('data',{action:'family-invite',label:$('inviteName').value.trim()})
  if(gen!==version)return
  $('inviteName').value=''
  $('inviteUrl').value='https://zb-game-hub.pages.dev/#family-invite='+pass
  $('inviteQR').querySelector('svg').setAttribute('viewBox','0 0 '+qr.size+' '+qr.size)
  $('inviteQR').querySelector('path').setAttribute('d',qr.path)
  $('newLink').dataset.ref=ref
  $('newLink').hidden=false
  $('inviteHint').textContent='Expires '+when(expires)
  await refreshFamily(gen)
 }catch(e){report(e);$('makeLink').disabled=!$('newLink').hidden}
}
$('showQR').onclick=()=>{
 const show=$('inviteQR').hidden
 $('inviteQR').hidden=!show
 $('showQR').textContent=show?'Hide QR code':'Show QR code'
 $('showQR').setAttribute('aria-expanded',String(show))
}
$('hideLink').onclick=hideLink
$('inviteUrl').onfocus=()=>$('inviteUrl').select()
$('shareLink').hidden=!navigator.share
$('shareLink').onclick=()=>navigator.share({title:'Family picture books',url:$('inviteUrl').value}).catch(e=>{
 if(e.name!=='AbortError')$('inviteHint').textContent='Try Copy link instead.'
})
$('copyLink').onclick=async()=>{
 try{await navigator.clipboard.writeText($('inviteUrl').value);$('inviteHint').textContent='Copied!'}
 catch{$('inviteUrl').select();$('inviteHint').textContent='Copy the selected link.'}
}
function activity(month,items,title,days){
 const data=overview.opens.filter(r=>r.day.startsWith(month))
 const totals=new Map(['game-one','restaurant','feed-the-animals','easter-eggs','frosty','dream-house','ballerina-test','signs','chip-dash',...overview.catalog.map(r=>r.game)].map(g=>[g,{n:0,last:0}]))
 const daily=Array(days).fill(0)
 for(const r of data){
   daily[Number(r.day.slice(-2))-1]+=r.n
   const old=totals.get(r.game)||{n:0,last:0}
   totals.set(r.game,{n:old.n+r.n,last:Math.max(old.last,r.latest)})
 }
 $('plays').replaceChildren()
 const peak=Math.max(...daily)
 daily.forEach((n,i)=>{
   const bar=document.createElement('span')
   bar.title='Day '+(i+1)+' · '+n+' opens'
   bar.style.height=(n?Math.max(5,76*n/peak):2)+'px'
   $('plays').append(bar)
 })
 $('playRange').textContent='Day 1 – '+days+' · '+daily.filter(Boolean).length+' active days · Peak '+peak+' opens/day'
 $('starts').textContent=fmt(daily.reduce((a,b)=>a+b,0))
 $('usage').replaceChildren()
 const ranked=[...totals].sort((a,b)=>b[1].n-a[1].n)
 for(const [game,{n,last}] of ranked){
   const row=line('usage',title({game}),fmt(n),last?'Last opened '+when(last):'')
   row.style.setProperty('--size',100*n/(ranked[0][1].n||1)+'%')
 }
 const sum=field=>items.reduce((n,r)=>n+(r[field]||0),0)
 const missing=items.filter(r=>r.usd==null).length
 $('requests').textContent=items.length
 $('tokenCount').textContent=missing&&missing===items.length?'—':fmt(sum('input')+sum('output'))
 $('tokens').textContent=fmt(sum('input'))+' input ('+fmt(sum('cached'))+' cached) · '+fmt(sum('output'))+' output'+(missing?' · Usage missing for '+missing:'')
}
const namesAI={'gpt-6.3-astra':'GPT-6.3 Astra','gpt-6.1-terra':'GPT-6.1 Terra',low:'Low',medium:'Medium',high:'High',xhigh:'Extra high',max:'Max'}
function showChoices(result){
 for(const k of ['create','edit']){
   for(const field of ['Model','Effort']){
     const select=$(k+field),key=field.toLowerCase()
     select.replaceChildren(...result[key+'s'].map(v=>new Option(namesAI[v],v)))
     select.value=result.ai[k][key]
   }
 }
}
function showVersions(container,id){
 container.replaceChildren()
 const versions=overview.revisions.filter(v=>v.job===id)
 if(!versions.length)return
 const summary=document.createElement('summary')
 summary.textContent='Edited by a parent · Earlier versions ('+versions.length+')'
 const history=document.createElement('details')
 history.append(summary)
 for(const v of versions){
   const stamp=document.createElement('small'),text=document.createElement('p')
   stamp.textContent='Replaced '+when(v.stamp)+(v.title?' · '+v.title:'')
   text.textContent=v.idea
   history.append(stamp,text)
 }
 container.append(history)
}
function logPrompts(month,title){
 const prompts=overview.prompts||[]
 const pending=p=>p.flag&&!p.decision
 const flagged=prompts.filter(pending)
 $('pending').textContent=flagged.length?flagged.length+' flagged for review':'No pending approvals'
 const visible=[...flagged,...prompts.filter(p=>!pending(p)&&monthOf(p)===month)]
 $('audit').replaceChildren()
 for(const p of visible){
   const box=document.createElement('details')
   if(pending(p))box.className='flag'
   function add(tag,text){
     const el=document.createElement(tag)
     el.textContent=text
     box.append(el)
     return el
   }
   const state=p.flag?'Flagged · '+(p.decision||'Needs approval'):p.decision||p.state||'Not queued'
   const heading=add('summary',(p.game?title(p):p.title)+' · '+p.sender+' · ')
   const status=document.createElement('span')
   status.id='state-'+p.id
   status.textContent=state
   heading.append(status)
   add('small',new Date(p.stamp*1000).toLocaleString()+' · '+p.source+(p.author?' · Creator '+p.author:''))
   if(p.flag)add('p','Reason · '+p.flag)
   if(p.reviewed)add('small','Parent decision · '+new Date(p.reviewed*1000).toLocaleString())
   if(p.previous){
     const prior=prompts.find(x=>x.id===p.previous)
     if(prior)add('p','From '+prior.sender+' · '+new Date(prior.stamp*1000).toLocaleString())
   }
   add('p',p.idea).id='idea-'+p.id
   const versions=add('div','')
   versions.id='versions-'+p.id
   showVersions(versions,p.id)
   if(p.stage&&!['Live','Canceled','Resuming'].includes(p.state))add('strong',p.stage)
   if(p.error)add('p',p.error)
   if(p.run){
     const link=add('a','View GitHub checks ↗')
     link.href='https://github.com/steele22374/zachary/actions/runs/'+p.run
     link.target='_blank';link.rel='noreferrer'
   }
   if(p.resumes)add('p','Saved-code retries · '+p.resumes)
   if(!p.decision&&!p.flag)checkButton(box,p)
   const canRetry=!p.decision&&!p.pr&&(!p.state||['Needs attention','Timed out'].includes(p.state))
   if(canRetry&&p.savedUntil&&!p.flag){
     add('p','Validated changes are saved until '+new Date(p.savedUntil*1000).toLocaleString()+'. Resume rechecks the code and continues on the same revision without an API call.')
     add('button','Resume saved build · no API cost').onclick=()=>verify('resume',{target:p.id})
   }
   if(pending(p)||canRetry){
     let name
     if(!p.game){
       name=document.createElement('input')
       name.value=p.title;name.maxLength=50
       add('label','Game name').append(name)
     }
     const idea=document.createElement('textarea')
     idea.rows=4;idea.maxLength=1200;idea.value=p.idea
     add('label','Kid-friendly version to submit').append(idea)
     add('small','The original stays in the log. Submitting uses current AI settings and API credits. Safety checks still apply.')
     add('br','')
     add('button',pending(p)?(p.game?'Approve update':'Approve new game'):!p.state?'Queue request · uses credits':'Generate again · uses credits').onclick=()=>verify(pending(p)?'approve':'retry',{target:p.id,idea:idea.value,title:name?.value})
     if(pending(p)){
       const no=add('button','Decline')
       no.className='alt'
       no.onclick=()=>verify('decline',{target:p.id})
     }
   }
   $('audit').append(box)
 }
}
function gameName(r){
 return overview.catalog.find(entry=>entry.game===r.game)?.title||({'game-one':'Purple vs Red','dream-house':'Build a Dream House','feed-the-animals':'Zoo','easter-eggs':'Easter Eggs',restaurant:'Restaurant',frosty:'Frosty','signs':'Signs','ballerina-test':'The Ballerina Test','chip-dash':'Astra Bot'})[r.game]||r.game||'Earlier request'
}
let editing,editTimer
function editorState(){
 if(!editing)return
 const seconds=Math.max(0,Math.ceil((editing.until-Date.now())/1000))
 const idea=$('editIdea').value
 $('editLength').textContent=idea.length+' / 1,200'
 $('editTime').textContent=seconds?'Time left · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Hold expired. Reopen the request to edit.'
 const unchanged=idea.trim()===editing.idea&&$('editTitle').value.trim()===editing.title
 $('saveEdit').disabled=editing.saving||!seconds||unchanged||!idea.trim()||(!editing.game&&!$('editTitle').value.trim())
 $('discardEdit').disabled=!!editing.saving
}
function releaseEdit({target,token}){
 return post('data',{action:'queue-discard',target,token})
}
function finishEdit(discard){
 const old=editing
 editing=null
 clearInterval(editTimer)
 $('editor').close()
 $('editTitle').value=$('editIdea').value=''
 $('editContext').textContent=$('editError').textContent=$('editTime').textContent=$('editLength').textContent=''
 if(discard&&old&&!old.saving){
   releaseEdit(old).then(()=>refreshQueue()).catch(()=>{if(overview)report(Error('Could not release the request. Its hold will expire automatically.'))})
 }
}
async function openEditor(item){
 const gen=version
 const target=item.id
 $('lineup').inert=true
 $('queueNote').textContent='Opening request…'
 try{
   const draft=await post('data',{action:'queue-open',target})
   if(gen!==version){releaseEdit({target,token:draft.token}).catch(()=>{});return}
   editing={...draft,target,until:draft.expires*1000}
   $('editContext').textContent=(draft.game?gameName(item):'New game')+' · '+item.sender
   $('editName').hidden=$('editTitle').disabled=!!draft.game
   $('editTitle').value=draft.title
   $('editIdea').value=draft.idea
   $('queueNote').textContent=''
   $('editor').showModal()
   $('editIdea').focus()
   editorState()
   editTimer=setInterval(editorState,1000)
 }catch(e){
   if(gen===version){
     $('queueNote').className='problem'
     $('queueNote').textContent=e.message
     await refreshQueue()
   }
 }finally{if(gen===version)$('lineup').inert=false}
}
$('editForm').oninput=editorState
$('discardEdit').onclick=()=>finishEdit(true)
$('editor').oncancel=e=>{e.preventDefault();if(!editing?.saving)finishEdit(true)}
$('editForm').onsubmit=async e=>{
 e.preventDefault()
 if(!editing||$('saveEdit').disabled)return
 const current=editing
 const {target,token}=current
 current.saving=true
 editorState()
 $('editError').textContent=''
 $('editTitle').readOnly=$('editIdea').readOnly=true
 try{
   const result=await post('data',{action:'queue-save',target,token,title:$('editTitle').value,idea:$('editIdea').value})
   if(editing!==current)return
   finishEdit(false)
   overview.revisions.push(result.previous)
   const prompt=overview.prompts.find(p=>p.id===target)
   if(prompt){
     prompt.idea=result.idea;prompt.title=result.title
     if($('idea-'+target)){
       $('idea-'+target).textContent=result.idea
       showVersions($('versions-'+target),target)
       if(!prompt.game)$('state-'+target).parentNode.firstChild.textContent=result.title+' · '+prompt.sender+' · '
     }
   }
   const row=rows.find(r=>r.id===target)
   if(row&&result.title){
     row.title=result.title
     const game=overview.catalog.find(g=>g.game===row.game)
     if(game)game.title=result.title
     drawCosts(rows.filter(r=>monthOf(r)===$('month').value),gameName)
   }
   showQueue(result.queue,result.usage)
   $('queueNote').className=''
   $('queueNote').textContent='Changes saved. The request kept its place.'
 }catch(e){
   if(editing===current){$('editError').textContent=e.message;current.saving=false;editorState()}
 }finally{$('editTitle').readOnly=$('editIdea').readOnly=false}
}
let queueVersion=0
const isWaiting=item=>item&&['Queued','Resuming'].includes(item.state)
function showQueue(entries,usage){
 $('usageNow').textContent=fmt(usage.dailyUsed)+' / '+fmt(usage.dailyLimit)+' today · '+fmt(usage.monthlyUsed)+' / '+fmt(usage.monthlyLimit)+' this month'
 const list=$('lineup')
 list.textContent=entries.length?'':'No requests in progress.'
 for(const [index,item] of entries.entries()){
   const waiting=isWaiting(item)
   const status=item.hold||(waiting?(item.position===1?'Up next':'Waiting'):item.state)
   const game=item.title||gameName(item)
   const row=line('lineup',item.position+'. '+game,status,(item.state==='Resuming'?'Resume saved build':item.kind==='Edit'?'Update':'New game')+' · '+(item.sender||'Studio'))
   if(item.preview){
     const excerpt=document.createElement('small')
     excerpt.textContent=item.preview
     row.firstChild.append(document.createElement('br'),excerpt)
   }
   if(!waiting)row.classList.add('active')
   const link=document.createElement('a')
   link.textContent='View status ↗'
   link.href='/#'+item.id
   link.target='_blank'
   link.rel='noreferrer'
   row.firstChild.append(' · ',link)
   if(!waiting)continue
   const moves=document.createElement('div')
   moves.className='moves'
   row.append(moves)
   const target=item.id,expected=item.state
   const name='request '+item.position+' for '+game
   if(item.state==='Queued'){
     const edit=control(moves,'Edit',()=>openEditor(item))
     edit.disabled=item.hold==='Being edited'
     edit.setAttribute('aria-label','Edit '+name)
   }
   for(const [direction,text,delta] of [['up','↑ Up',-1],['down','↓ Down',1]]){
     const neighbor=entries[index+delta]
     const button=control(moves,text,()=>refreshQueue({action:'queue-move',target,expected,direction,neighbor:neighbor.id}))
     button.disabled=!isWaiting(neighbor)
     button.setAttribute('aria-label','Move '+name+' '+direction)
   }
   const cancel=control(moves,'Cancel',()=>{
     const effect=item.state==='Resuming'?'The original request and its cost will still count.':'This frees its request slot. The idea stays in the prompt log.'
     verify('queue-cancel',{target,expected},'Cancel '+name+'? '+effect+(item.preview?'\\n\\n“'+item.preview+'”':''))
   },true)
   cancel.disabled=item.hold==='Being edited'
   cancel.setAttribute('aria-label','Cancel '+name)
 }
}
async function refreshQueue(change){
 const current=overview
 if(!current||(!change&&($('summaryPanel').hidden||document.hidden||$('refreshQueue').disabled||$('verify').open||editing)))return
 const stamp=++queueVersion
 const note=$('queueNote')
 $('refreshQueue').disabled=true
 if(change){
   note.className=''
   note.textContent='Saving…'
   $('lineup').inert=true
 }
 try{
   const result=await post('data',change||{action:'queue'})
   if(current!==overview||stamp!==queueVersion||editing)return
   showQueue(result.queue,result.usage)
   if(change?.action==='queue-cancel'){
     for(const list of [rows,overview.prompts]){
       const entry=list.find(r=>r.id===change.target)
       if(entry)entry.state='Canceled'
     }
     const status=$('state-'+change.target)
     if(status)status.textContent='Canceled'
     historyRows(rows.filter(r=>monthOf(r)===$('month').value),gameName)
     note.textContent='Request canceled.'
   }else if(change){
     const item=result.queue.find(r=>r.id===change.target)
     note.textContent=item?'Moved to position '+item.position+'.':'Queue updated.'
   }
 }catch(e){
   if(stamp!==queueVersion||!overview)return
   note.className='problem'
   note.textContent=e.message
   if(change){
     $('refreshQueue').disabled=false
     $('lineup').inert=false
     await refreshQueue()
   }
 }finally{
   if(stamp===queueVersion){
     $('refreshQueue').disabled=false
     $('lineup').inert=false
   }
 }
}
$('refreshQueue').onclick=()=>refreshQueue()
setInterval(refreshQueue,30000)
function draw(){
 const month=$('month').value,items=rows.filter(r=>monthOf(r)===month)
 const total=items.reduce((n,r)=>n+(r.usd||0),0)
 const title=gameName
 logPrompts(month,title)
 $('total').textContent=items.length&&items.every(r=>r.usd==null)?'—':money(total)
 $('meter').max=budget; $('meter').value=total
 $('left').textContent=money(Math.max(0,budget-total))+' left against the current $'+budget+' limit'
 $('counts').textContent=items.filter(r=>r.kind==='New').length+' new game requests · '+items.filter(r=>r.kind==='Edit').length+' edits · '+items.filter(r=>['Needs attention','Timed out'].includes(r.state)).length+' failed'
 const [year,m]=month.split('-').map(Number)
 const days=Array(new Date(Date.UTC(year,m,0)).getUTCDate()).fill(0)
 activity(month,items,title,days.length)
 for(const r of items) days[new Date(r.stamp*1000).getUTCDate()-1]+=r.usd||0
 $('days').replaceChildren()
 days.forEach((usd,i)=>{const bar=document.createElement('span');bar.title='Day '+(i+1)+' · '+money(usd);bar.style.height=(usd?Math.max(4,60*usd/Math.max(...days)):2)+'px';$('days').append(bar)})
 $('range').textContent='Day 1 – '+days.length+' · Peak '+money(Math.max(...days))
 drawCosts(items,title)
}
function drawCosts(items,title){
 for(const id of ['people','games']) $(id).textContent=items.length?'':'No requests this month.'
 for(const id of ['people','games']){
   const groups=new Map()
   for(const r of items){
     const name=id==='people'?r.author||'Unassigned':title(r)
     if(!groups.has(name)) groups.set(name,null)
     if(r.usd!=null) groups.set(name,(groups.get(name)||0)+r.usd)
   }
   for(const [name,value] of groups) line(id,name,value)
 }
 historyRows(items,title)
}
function checkButton(box,p){
 if(!p.pr||!['Needs attention','Timed out'].includes(p.state))return
 const link=document.createElement('a')
 link.href='https://github.com/steele22374/zachary/pull/'+p.pr
 link.textContent='Review PR #'+p.pr+' ↗'
 link.target='_blank';link.rel='noreferrer'
 const button=document.createElement('button')
 button.textContent='Retry checks · no API cost'
 button.onclick=()=>verify('recheck',{target:p.id},'Retry checks and continue publishing the existing game without generating it again?')
 box.append(link,document.createElement('br'),button)
}
function historyRows(items,title){
 $('history').textContent=items.length?'':'No requests this month.'
 for(const r of items){
   const row=line('history',(r.kind||'Build')+' · '+title(r),r.usd,
   new Date(r.stamp*1000).toISOString().slice(5,16).replace('T',' ')+' UTC · '+(r.author||'Unassigned')+' · '+r.state+(r.stage&&!['Live','Canceled','Resuming'].includes(r.state)?' · '+r.stage:'')+(r.model?' · '+namesAI[r.model]+' / '+namesAI[r.effort]:'')+(r.input==null?'':' · '+fmt(r.input+r.output)+' tokens')+(r.error?' · '+r.error:'')+(r.pr?' · PR #'+r.pr:'')+(r.help?' · '+r.help:''))
   checkButton(row.firstChild,r)
   if(r.kind==='New'&&r.title&&!r.pr&&['Needs attention','Timed out'].includes(r.state)){
     const a=document.createElement('a')
     a.href='https://zb-game-hub.pages.dev/#retry='+encodeURIComponent(r.title)
     a.textContent='Find saved idea to retry ↗'
     a.target='_blank';a.rel='noreferrer'
     row.firstChild.append(a)
   }
 }
}
function report(e){
 $('error').textContent=e.message
 $('error').scrollIntoView({block:'center'})
}
async function load(gen=version){
 const result=await post('data',{})
 if(gen!==version)return
 const {email,remember,expires}=result.account
 $('accountTitle').textContent=email?'Parent sign-in · Google linked':'Parent sign-in · Set up Google'
 $('linkGoogle').hidden=$('connect').hidden=!!email
 $('disconnect').hidden=!email
 $('linked').textContent=email?'Linked to '+email+'. Disconnecting will sign out all parent sessions.':''
 $('origin').textContent=location.origin
 const remaining=expires*1000-Date.now()
 $('session').textContent='Signed in until '+new Date(expires*1000).toLocaleString()+'. '+(remember?'This browser is remembered.':'This is a short session.')
 clearTimeout(expiry)
 const check=()=>{
  const left=expires*1000-Date.now()
  if(left>0)expiry=setTimeout(check,Math.min(left,86400000))
  else{lock();$('notice').textContent='Your session ended. Sign in to continue.'}
 }
 expiry=setTimeout(check,Math.min(remaining,86400000))
 const month=$('month').value
 overview=result;roster();showChoices(result);showQueue(result.queue,result.usage)
 rows=result.rows; budget=result.budget
 $('dailyLimit').value=result.usage.dailyLimit
 $('monthlyLimit').value=result.usage.monthlyLimit
 $('budget').value=budget; $('paused').checked=result.paused
 $('devices').textContent=result.devices+' trusted browsers'
 const months=new Set([new Date().toISOString().slice(0,7),...rows.map(monthOf),...overview.opens.map(r=>r.day.slice(0,7))].sort().reverse())
 $('month').replaceChildren(...Array.from(months,m=>new Option(m,m)))
 if(months.has(month))$('month').value=month
 draw()
 $('gate').hidden=true; $('panel').hidden=$('lock').hidden=false
}
$('townList').onclick=async()=>{
 const node=$('townBackups'),gen=version
 try{
   const {backups}=await post('data',{action:'town-list'})
   if(gen!==version)return
   node.textContent=backups.length?'':'No backups yet.'
   for(const b of backups){
     const row=document.createElement('p'),button=document.createElement('button')
     const title=b.label+' · '+new Date(b.stamp).toLocaleString()+' · #'+b.revision
     row.textContent=title+' '
     button.textContent='Restore'
     button.onclick=()=>verify('town-restore',{town:b.town,stamp:b.stamp},'Replace this town with '+title+'?')
     row.append(button);node.append(row)
   }
 }catch(e){report(e)}
}
async function init(){
 const gen=version
 try{
  const info=await post('info',{})
  if(gen!==version)return
  configured=info.configured
  $('google').hidden=!info.google
  if(info.signedIn)await load(gen)
  else gate(!configured)
 }catch(e){report(e)}
}
async function unlock(){
 const gen=version,pin=$('pin').value
 $('error').textContent=$('notice').textContent=''
 if(!/^[0-9]{6}$/.test(pin)){ $('error').textContent='Enter six digits.';return }
 if(!$('setup').hidden && pin!==$('confirm').value){$('error').textContent='The PINs must match.';return}
 $('enter').disabled=true
 try{
  if(!$('setup').hidden){
   await post('setup',{key:$('key').value,pin})
   signouts?.postMessage('signed-out')
   configured=true
   $('google').hidden=true
   if(gen!==version)return
  }
  await post('login',{pin,remember:$('remember').checked})
  await load(gen)
 }catch(e){report(e)}
 finally{for(const id of ['key','pin','confirm']) $(id).value='';$('enter').disabled=false}
}
async function googleStart(link){
 const remember=link?overview.account.remember:$('remember').checked
 const pin=$('accountPin').value
 $('accountPin').value=''
 try{
  await post('start',{link,pin,client:$('client').value.trim(),remember})
  location.assign('/parent/google')
 }catch(e){report(e)}
}
const signouts=typeof BroadcastChannel==='function'?new BroadcastChannel('parent-signout'):null
if(signouts)signouts.onmessage=()=>{lock();init()}
async function signOut(route='logout',details={}){
 lock()
 try{
  await post(route,details)
  signouts?.postMessage('signed-out')
  await init()
 }catch(e){report(Error('Could not confirm sign-out. '+e.message+' Reload to check.'))}
}
async function update(action,details){
 const gen=version
 $('verify').close()
 $('notice').textContent=$('error').textContent=''
 try{
  if(action==='queue-cancel')return await refreshQueue({action,...details})
  if(action==='logout-all')return await signOut(action)
  if(action==='unlink'){
    const pin=$('accountPin').value
    $('accountPin').value=''
    await post('unlink',{pin})
    signouts?.postMessage('signed-out')
    lock();await init();return
  }
  if(action==='family-name')details.label=$('rename').value.trim()
  const choice=k=>({model:$(k+'Model').value,effort:$(k+'Effort').value})
  await post('data',{action,...details,ai:{create:choice('create'),edit:choice('edit')},budget:Number($('budget').value),paused:$('paused').checked})
  if(gen!==version)return
  if(action.startsWith('family-'))await refreshFamily(gen)
  else await load(gen)
  if(gen!==version)return
  if(action==='town-restore')$('townList').click()
 if(action==='limits'){$('queueNote').className='';$('queueNote').textContent='Limits saved.';return}
  $('notice').textContent=action==='recheck'?'Checking the existing build.':['approve','retry','resume'].includes(action)?'Build queued.':'Changes saved.'
 }catch(e){report(e)}
}
$('month').onchange=draw
function verify(action,details={},message){
 $('renameField').hidden=action!=='family-name'
 $('confirmText').textContent=message||({ai:'Save these AI settings for future builds?',revoke:'Forget every trusted build browser and disconnect all family books linked to them?',approve:'Approve and build this idea using API credits?',retry:'Generate this game again using API credits?',decline:'Decline this idea?',resume:'Resume this saved build?',unlink:'Disconnect Google and sign out everywhere?', 'logout-all':'Sign out of Parent Hub on every device?'})[action]
 $('apply').onclick=()=>update(action,details)
 $('verify').showModal()
 if(action==='family-name')$('rename').focus()
}
$('google').onclick=()=>googleStart(false)
$('connect').onclick=()=>googleStart(true)
$('disconnect').onclick=()=>verify('unlink')
$('logoutAll').onclick=()=>verify('logout-all')
$('cancel').onclick=()=>$('verify').close()
$('saveAI').onclick=()=>verify('ai')
$('limitForm').onsubmit=e=>{
 e.preventDefault()
 const dailyLimit=$('dailyLimit').valueAsNumber,monthlyLimit=$('monthlyLimit').valueAsNumber
 const pause=$('paused').checked?'Pause new and waiting requests.':'Allow requests within these limits.'
 verify('limits',{dailyLimit,monthlyLimit},'Save '+fmt(dailyLimit)+' requests per day, '+fmt(monthlyLimit)+' per month and a $'+$('budget').value+' monthly budget? '+pause)
}
$('revoke').onclick=()=>verify('revoke')
$('enter').onclick=unlock
$('gate').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!$('enter').disabled){e.preventDefault();unlock()}}
$('reset').onclick=()=>gate($('setup').hidden)
$('lock').onclick=()=>signOut()
window.onpagehide=lock
window.onpageshow=e=>{if(e.persisted)init()}
document.onvisibilitychange=()=>{
 if(document.hidden||!overview)return
 if(Date.now()>=overview.account.expires*1000){lock();return}
 const gen=version
 post('info',{}).then(info=>{
   if(gen===version&&!info.signedIn){lock();$('google').hidden=!info.google}
 }).catch(()=>{if(gen===version){lock();report(Error('Reconnect and reload to check your session.'))}})
}
init()
</script></html>`
