import { useEffect, useRef, useState } from 'react'
import { studio } from '../menu/studio'
import './device.css'

const deviceKey='hub-device-name-v1'
export const albumKey='family-books-v1'
export function deviceName() {
  try { return localStorage.getItem(deviceKey)||'' } catch { return '' }
}
function validatedName(value:string){
  const name=value.trim()
  if(name && (name.length>20 || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'_\u002D]*$/u.test(name))) throw Error('Start with a letter or number. Use a short nickname.')
  return name
}
export function saveName(value:string){
  const name=validatedName(value)
  if(name) localStorage.setItem(deviceKey,name)
  else localStorage.removeItem(deviceKey)
  noteVisit()
  return name
}
export function noteVisit(game?:string){
  if(!studio)return
  let secret
  try{secret=localStorage.getItem(albumKey)||undefined}catch{/* anonymous open */}
  if(!game&&!secret)return
  void fetch(studio+'/activity',{method:'POST',credentials:'omit',keepalive:true,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({game,secret,label:secret?deviceName():undefined})
  }).catch(()=>{})
}
export function NameInput({value,change}:{value:string,change:(value:string)=>void}) {
  return <label className="hub-name">Device nickname
    <input value={value} onChange={e=>change(e.target.value)} maxLength={20} autoComplete="off" placeholder="e.g. Blue Penguin"/>
  </label>
}

function invitation(){return /^#family-invite=([a-f0-9]{32})$/.exec(location.hash)?.[1]}

type Mode='nickname'|'accept'|'login'|'enroll'|'connected'

async function familyRequest(data:Record<string,unknown>){
  const response=await fetch(studio+'/albums',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({game:'frosty',...data})})
  const result=await response.json()
  if(!response.ok)throw Error(result.error||'Could not connect. Try again.')
  return result
}

export function Device({account,onChange}:{account?:string,onChange:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [name,setName]=useState(deviceName)
  const [value,change]=useState(name)
  const [mode,setMode]=useState<Mode>('nickname')
  const [pin,setPin]=useState('')
  const [confirm,setConfirm]=useState('')
  const [error,warn]=useState('')
  const [busy,pending]=useState(false)
  const joining=mode==='accept'||mode==='enroll'
  const family=mode!=='nickname'

  function clear(){
    setPin('');setConfirm('');warn('')
  }
  function open(next:Mode){
    clear()
    setMode(next)
    change(deviceName())
    dialog.current?.showModal()
  }
  useEffect(()=>{
    function check(){
      if(invitation())open('accept')
    }
    check()
    window.addEventListener('hashchange',check)
    return ()=>window.removeEventListener('hashchange',check)
  },[])

  function clearLink(){
    if(invitation())history.replaceState(null,'',location.pathname+location.search+'#hub')
    clear()
  }
  async function signIn(){
    open('login')
    try{
      const secret=localStorage.getItem(albumKey)
      if(!secret)return
      pending(true)
      const result=await familyRequest({action:'profile',secret})
      if(result.connected){
        setMode(result.name?'connected':'enroll')
        if(result.name)change(result.name)
      }
    }catch{warn('Could not check this device. Please try again.')}
    finally{pending(false)}
  }
  async function save(){
    try{
      pending(true)
      warn('')
      if(!family){setName(saveName(value));onChange();dialog.current?.close();return}
      const label=validatedName(value)
      if(joining&&pin!==confirm){warn('The PINs don’t match. Try again.');return}
      const secret=mode==='login'?undefined:localStorage.getItem(albumKey)||(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','')
      const result=await familyRequest({action:mode,code:invitation(),secret,label,pin})
      if(result.already){warn('Already connected. Open Family sign in on the hub to check your account.');return}
      localStorage.setItem(albumKey,result.secret||secret)
      setName(saveName(result.name))
      onChange()
      change(result.name)
      clearLink()
      setMode('connected')
    }catch(e){warn(e instanceof Error?e.message:'Check your connection and browser storage.')}
    finally{pending(false)}
  }
  return <>
    <div className="hub-family">
      <button className="device-label" onClick={()=>open('nickname')}>✎ {name||'Name this device'}</button>
      <button className="device-label" onClick={signIn}>{account ? 'Playing as '+account : 'Family sign in'}</button>
    </div>
    <dialog className="device-card" ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}} onClose={clearLink}>
      {mode==='connected'?<><h2>Welcome, {value}!</h2><p>Your favorites, family books and races are connected.</p>
        <a href="#dream-house">Dream House</a><a href="#frosty">Frosty</a><a href="#chip-dash">Astra Bot</a>
        <button onClick={()=>{clear();change('');setMode('login')}}>Switch player</button></>:<>
        <h2>{mode==='accept'?'Join the family':mode==='enroll'?'Set up family sign in':family?'Family sign in':'Name this device'}</h2>
        {joining&&<p>Choose a nickname and PIN for your favorites, family pictures and races. Use them on other devices. Pick a different PIN from the parent PIN.</p>}
        {mode==='accept'&&<p>Only join if you know who invited you.</p>}
        {family?<>
          <label className="hub-name">Family name
            <input value={value} maxLength={20} onChange={e=>change(e.target.value)} autoComplete="off" placeholder="Your nickname"/>
          </label>
          <label className="hub-name">4-digit PIN
            <input type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))}/>
          </label>
          {joining&&<label className="hub-name">Repeat PIN
            <input type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={confirm} onChange={e=>setConfirm(e.target.value.replace(/\D/g,''))}/>
          </label>}
        </>:<>
          <NameInput value={value} change={change}/>
          <p>Use a nickname, not a full name. It appears on new shared pictures, online battles and the parent hub. Changing it doesn’t change your family sign-in name. Guest favorites are saved under this nickname on this browser.</p>
        </>}
        {error&&<p role="alert">{error}</p>}
        <button disabled={busy||family&&(!value.trim()||pin.length!==4||joining&&confirm.length!==4)} onClick={save}>
          {busy?'Please wait…':mode==='accept'?'Join family':mode==='enroll'?'Save family PIN':family?'Sign in':'Save name'}
        </button>
      </>}
      <button disabled={busy} className="dismiss" onClick={()=>dialog.current?.close()}>{mode==='connected'?'Back to hub':'Cancel'}</button>
    </dialog>
  </>
}

export function Invite({game}:{game:string}){
  const [qr,setQR]=useState<{path:string,size:number}>()
  const [showQR,toggleQR]=useState(false)
  const [link,setLink]=useState('')
  const [until,setUntil]=useState('')
  const [hint,say]=useState('')
  const [busy,pending]=useState(false)
  async function issue(action:string){
    pending(true)
    say('')
    try{
      const response=await fetch(studio+'/albums',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,game,secret:localStorage.getItem(albumKey)})})
      const result=await response.json()
      if(!response.ok){say(result.error);return}
      toggleQR(false)
      setQR(result.qr)
      if(result.canceled){setLink('');say('Unused link canceled.');return}
      const url=new URL(location.pathname,location.origin)
      url.hash='family-invite='+result.pass
      setLink(url.href)
      setUntil(new Date(result.expires*1000).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))
    }catch{say('Couldn’t connect. Please try again.')}
    finally{pending(false)}
  }
  return <details className="invite-panel">
    <summary>Invite family</summary>
    <p>This invitation lets one member see, share and invite in both books and access the Astra Bot family board. Send it only to family.</p>
    {link?<>
      <input readOnly aria-label="One-time invite link" value={link} onFocus={e=>e.target.select()}/>
      <small>Good for one use until {until}.</small>
      <div className="fb-actions">
        {qr&&<button aria-expanded={showQR} onClick={()=>toggleQR(!showQR)}>{showQR?'Hide QR code':'Show QR code'}</button>}
        {navigator.share&&<button onClick={()=>navigator.share({title:'Family picture books',url:link}).catch(()=>{})}>Share link</button>}
        <button onClick={async()=>{try{await navigator.clipboard.writeText(link);say('Copied!')}catch{say('Select and copy the link above.')}}}>Copy link</button>
      </div>
      {qr&&showQR&&<svg role="img" aria-label="One-time family invitation" viewBox={`0 0 ${qr.size} ${qr.size}`} style={{background:'white',width:'min(100%,320px)'}} shapeRendering="crispEdges"><path d={qr.path}/></svg>}
    </>:<p>Each new invitation replaces your previous unused link. It expires within 24 hours.</p>}
    <div className="fb-actions">
      <button disabled={busy} onClick={()=>issue('invite')}>{link?'Replace invitation':'Create link & QR code'}</button>
      <button disabled={busy} onClick={()=>issue('cancelInvite')}>Cancel unused link</button>
    </div>
    {hint&&<p role="status">{hint}</p>}
  </details>
}
