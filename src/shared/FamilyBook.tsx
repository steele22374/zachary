import { albumKey as storageKey, deviceName, Invite, NameInput, saveName } from './Device'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { studio, studioPopup } from '../menu/studio'
import './family.css'

type Entry<T> = { id:string, cursor:number, mine:number, author:string, photo:T }
type Game = 'dream-house'|'frosty'|'clean-the-animals'


export function FamilyBook<T>({game,photo,Print,read,back}:{
  game:Game, photo?:T, Print:ComponentType<{photo:T}>, read:(raw:string)=>T, back:()=>void
}) {
  const [name,changeName]=useState(deviceName)
  const [status,setStatus]=useState<'link'|'ready'|'loading'|'error'>('loading')
  const [items,setItems]=useState<Entry<T>[]>([])
  const [selected,select]=useState<Entry<T>>()
  const [history,pages]=useState<number[]>([])
  const [canInvite,setCanInvite]=useState(false)
  const [more,setMore]=useState(false)
  const [published,setPublished]=useState('')
  const [message,say]=useState('')
  const [code,setCode]=useState('')
  const [removing,confirm]=useState(false)
  const popup=useRef<Window|null>(null)
  const [sharing,setSharing]=useState(!!photo)

  useEffect(()=>{
    function receive(event:MessageEvent){
      if(event.origin!==studio || !popup.current || event.source!==popup.current ||
        !/^[0-9a-f]{12}$/.test(event.data?.albumCode))return
      void run('connect',{code:event.data.albumCode})
    }
    window.addEventListener('message',receive)
    if(sharing) {
      try {setStatus(localStorage.getItem(storageKey)?'ready':'link')} catch {setStatus('error')}
    } else void run('list')
    return ()=>window.removeEventListener('message',receive)
  },[sharing])

  async function run(action:string,fields:Record<string,unknown>={},trail=history){
    setStatus('loading')
    say('')
    try {
      let secret=localStorage.getItem(storageKey)
      if(!secret && action==='connect'){
        secret=(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','')
        localStorage.setItem(storageKey,secret)
      }
      if(!secret){setStatus('link');return}
      const response=await fetch(studio+'/albums',{method:'POST',credentials:'omit',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({action,game,secret,label:deviceName(),...fields})})
      const data=await response.json()
      if(!response.ok){
        setStatus(response.status===401||action==='connect'?'link':'error')
        say(data.error||'Try again.')
        return
      }
      if(action==='connect'){
        popup.current?.postMessage('linked',studio)
        if(!sharing) return await run('list',{},[])
      } else if(action==='share'){
        setSharing(false)
        setPublished(data.added?'Shared with family! ✓':'Already in the family book!')
        setStatus('ready')
        return
      } else if(action==='remove'){
        setPublished('')
        select(undefined)
        confirm(false)
        return await run('list',{},[])
      } else {
        const entries:Entry<T>[]=data.entries.map((r:Entry<T>)=>({...r,photo:read(JSON.stringify([r.photo]))}))
        setItems(entries)
        setCanInvite(data.canInvite===true)
        setMore(data.more)
        pages(trail)
      }
      setStatus('ready')
    }catch{setStatus('error');say('Check your connection and browser storage.')}
  }
  function list(trail:number[]){
    select(undefined)
    confirm(false)
    void run('list',{before:trail.at(-1)},trail)
  }
  return <section className="family-book">
    <div className="fb-actions">
      <button onClick={back}>‹ My pictures</button>
      {!sharing && <button disabled={status==='loading'} onClick={()=>list([])}>↻ Refresh</button>}
    </div>
    {message && <p role="alert">{message}</p>}
    {status==='loading'? <p role="status">Opening family book…</p> :
      status==='error'? <p>Return to My pictures and try again.</p> :
      status==='link'? <>
        <h3>Link your family books</h3>
        <p>Already joined? Tap Family sign in on the game hub. Otherwise, ask a grown-up for a link or QR code from Parent Hub → Family.</p>
        <details><summary>Already trusted for game builds?</summary>
        <button className="fb-main" onClick={()=>{popup.current=window.open(studioPopup+'#family?'+encodeURIComponent(deviceName()),'_blank')}}>Connect with Game Studio ↗</button>
        <p>Or enter your one-time code</p>
          <input aria-label="Family book code" maxLength={12} value={code} onChange={e=>setCode(e.target.value.trim().toLowerCase())}/>
          <button disabled={!/^[0-9a-f]{12}$/.test(code)} onClick={()=>run('connect',{code})}>Connect</button>
        </details>
      </> : sharing && photo? <>
        <Print photo={photo}/>
        <h3>Share this picture with family?</h3>
        <p>Only linked family browsers can see this copy. It stays shared until you remove it from Family.</p>
        <NameInput value={name} change={changeName}/>
        {name.trim()?<button className="fb-main" onClick={()=>{
          try {void run('share',{photo,author:saveName(name)})}
          catch{say('Enter a short nickname starting with a letter or number.')}
        }}>Share as {name.trim()}</button>:<div className="fb-actions">{['Becca','Zachary','Family'].map(author=>
          <button className="fb-main" key={author} onClick={()=>run('share',{photo,author})}>By {author}</button>)}</div>}
      </> : selected? <>
        <Print photo={selected.photo}/>
        <h3>By {selected.author}</h3>
        {removing?<><p>Stop sharing? Your own picture stays in your book.</p>
          <div className="fb-actions"><button onClick={()=>confirm(false)}>Keep sharing</button>
            <button className="fb-remove" onClick={()=>run('remove',{id:selected.id})}>Yes, remove</button></div></>:
          <div className="fb-actions"><button onClick={()=>select(undefined)}>All family pictures</button>
            {!!selected.mine&&<button className="fb-remove" onClick={()=>confirm(true)}>Stop sharing</button>}</div>}
      </> : <>
        {canInvite && <Invite game={game}/>}
        {published&&<p role="status">{published}</p>}
        {!items.length&&<p>No family pictures here yet. Open a saved picture and tap Share with family.</p>}
        <div className="fb-grid">{items.map(item=><button key={item.id} onClick={()=>select(item)}>
          <Print photo={item.photo}/><b>By {item.author}</b></button>)}</div>
        <div className="fb-actions">
          {!!history.length&&<button onClick={()=>list(history.slice(0,-1))}>‹ Newer</button>}
          {more&&<button onClick={()=>list([...history,items[items.length-1].cursor])}>Older ›</button>}
        </div>
      </>}
  </section>
}
