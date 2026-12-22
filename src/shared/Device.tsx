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

export function Device(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [name,setName]=useState(deviceName)
  const [value,change]=useState(name)
  const [code,setCode]=useState(invitation)
  const [joined,done]=useState('')
  const [error,warn]=useState('')
  const [busy,pending]=useState(false)
  useEffect(()=>{
    function check(){
      const pass=invitation()
      if(!pass)return
      setCode(pass)
      change(deviceName())
      warn('')
      done('')
      dialog.current?.showModal()
    }
    check()
    window.addEventListener('hashchange',check)
    return ()=>window.removeEventListener('hashchange',check)
  },[])

  function clearLink(){
    if(invitation())history.replaceState(null,'',location.pathname+location.search+'#hub')
    setCode(undefined)
  }
  async function save(){
    try{
      pending(true)
      warn('')
      if(!code){setName(saveName(value));dialog.current?.close();return}
      const label=validatedName(value)
      const secret=localStorage.getItem(albumKey)||(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','')
      localStorage.setItem(albumKey,secret)
      const response=await fetch(studio+'/albums',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({game:'frosty',action:'accept',code,secret,label})})
      const result=await response.json()
      if(!response.ok){warn(result.error||'Could not connect. Try again.');return}
      setName(saveName(label))
      clearLink()
      done(result.already?'Already connected!':'You’re in!')
    }catch(e){warn(e instanceof Error && e.message.startsWith('Start with')?e.message:'Check your connection and browser storage.')}
    finally{pending(false)}
  }
  return <>
    <button className="device-label" onClick={()=>{done('');warn('');change(deviceName());dialog.current?.showModal()}}>
      ✎ {name||'Name this device'}</button>
    <dialog className="device-card" ref={dialog} onCancel={e=>{if(busy)e.preventDefault()}} onClose={clearLink}>
      {joined?<><h2>{joined}</h2><p>Open either picture book and tap 💛 Family pictures.</p>
        <a href="#dream-house">Dream House</a><a href="#frosty">Frosty</a></>:<>
        <h2>{code?'Join the family books?':'Name this device'}</h2>
        {code&&<p>Join on this browser to see and share pictures in Dream House and Frosty and race on the Chip Dash family board. Only join if you know who sent this link.</p>}
        <NameInput value={value} change={change}/>
        <p>Use a nickname, not a full name. It appears on new shared pictures, in online battles and in the parent hub for registered browsers.</p>
        {error&&<p role="alert">{error}</p>}
        <button disabled={busy||!!code&&!value.trim()} onClick={save}>{busy?'Saving…':code?'Join family books':'Save name'}</button>
      </>}
      <button disabled={busy} className="dismiss" onClick={()=>dialog.current?.close()}>{joined?'Back to hub':'Cancel'}</button>
    </dialog>
  </>
}

export function Invite({game}:{game:string}){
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
    <p>This link lets one browser see, share and invite in both books and access the Chip Dash family board. Send it only to family.</p>
    {link?<>
      <input readOnly aria-label="One-time invite link" value={link} onFocus={e=>e.target.select()}/>
      <small>Good for one use until {until}.</small>
      <div className="fb-actions">
        {navigator.share&&<button onClick={()=>navigator.share({title:'Family picture books',url:link}).catch(()=>{})}>Share link</button>}
        <button onClick={async()=>{try{await navigator.clipboard.writeText(link);say('Copied!')}catch{say('Select and copy the link above.')}}}>Copy link</button>
      </div>
    </>:<p>Each new link replaces your previous unused link. It expires within 24 hours.</p>}
    <div className="fb-actions">
      <button disabled={busy} onClick={()=>issue('invite')}>{link?'Replace link':'Create one-time link'}</button>
      <button disabled={busy} onClick={()=>issue('cancelInvite')}>Cancel unused link</button>
    </div>
    {hint&&<p role="status">{hint}</p>}
  </details>
}
