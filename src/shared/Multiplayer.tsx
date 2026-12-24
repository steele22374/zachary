import { useEffect, useRef, useState, type ReactNode } from 'react'
import { studio } from '../menu/studio'
import { RoomCode, joinDigits } from './RoomCode'
import './multiplayer.css'

type Seat={code:string,token:string}
type Room<T>={code:string,side:number,ready:boolean,rev:number,state:T,turn:number}
export type Match<T>={
  state:T, side:number|null, turn:number, busy:boolean,
  play:(state:T,turn:number)=>Promise<boolean>,
  act:(move:object,localState:T|null)=>Promise<boolean>
}

async function request(game:string,data:object){
  const r=await fetch(studio+'/rooms',{method:'POST',credentials:'omit',signal:AbortSignal.timeout(25000),
    headers:{'Content-Type':'text/plain'},body:JSON.stringify({game,...data})})
  const result=await r.json()
  if(!r.ok)throw Object.assign(new Error(result.error||'Please try again.'),{status:r.status})
  return result
}

export function Multiplayer<T>({initial,children,art}:{initial:()=>T,children:(m:Match<T>)=>ReactNode,art?:ReactNode}){
  const [game]=useState(()=>location.hash.slice(1).split('?')[0])
  const storage='match-v1-'+game
  const [digits,setDigits]=useState(joinDigits)
  const [seat,setSeat]=useState<Seat|null>(()=>{
    try{return joinDigits()?null:JSON.parse(sessionStorage.getItem(storage)||'null')}catch{return null}
  })
  const [room,setRoom]=useState<Room<T>>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [closing,setClosing]=useState(false)
  const sending=useRef(false)
  const local=room?.side===-1

  function remember(value:Seat|null){
    setSeat(value)
    try{if(value)sessionStorage.setItem(storage,JSON.stringify(value));else sessionStorage.removeItem(storage)}catch{/* private tab */}
  }
  function clear(){
    remember(null)
    setRoom(undefined)
    setDigits('')
    setClosing(false)
    setError('')
  }
  function leave(){
    if(seat)void request(game,{...seat,action:'leave'}).catch(()=>{})
    clear()
  }
  useEffect(()=>{
    function scan(){
      if(!seat&&location.hash.startsWith('#'+game+'?')&&joinDigits()){
        setDigits(joinDigits())
        setRoom(undefined)
        history.replaceState(null,'','#'+game)
      }
    }
    scan()
    window.addEventListener('hashchange',scan)
    return ()=>window.removeEventListener('hashchange',scan)
  },[seat,game])

  function failed(e:unknown){
    if(e instanceof Error&&'status' in e){
      if(e.status===410)clear()
      setError(e.message)
    }else setError(seat?'Connection lost. Reconnecting…':'Check your internet and try again.')
  }
  useEffect(()=>{
    if(!seat||busy)return
    let alive=true,timer:number,running=false
    async function poll(){
      if(document.hidden||running||sending.current)return
      running=true
      try{
        const next=await request(game,{...seat,action:'sync',rev:room?.rev})
        if(!alive||sending.current)return
        if(!next.unchanged)setRoom(next)
        setError('')
      }catch(e){if(alive&&!sending.current)failed(e)}
      finally{
        running=false
        if(alive)timer=window.setTimeout(poll,1200)
      }
    }
    function resume(){clearTimeout(timer);void poll()}
    timer=window.setTimeout(poll,room&&!error?1200:0)
    document.addEventListener('visibilitychange',resume)
    window.addEventListener('online',resume)
    return ()=>{alive=false;clearTimeout(timer);document.removeEventListener('visibilitychange',resume);window.removeEventListener('online',resume)}
  },[seat,room,busy,game,error])

  async function send(data:{action:string, [key:string]:unknown}){
    if(sending.current)return false
    sending.current=true
    setBusy(true)
    setError('')
    try{
      const next=await request(game,data).catch(e=>{
        if(data.action!=='join'||e.status)throw e
        return request(game,data)
      })
      if(!seat&&'token' in data)remember({code:next.code,token:String(data.token)})
      setRoom(next)
      return true
    }catch(e){failed(e);return false}
    finally{sending.current=false;setBusy(false)}
  }
  function enter(join:boolean){
    const token=(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','')
    void send(join?{action:'join',token,code:digits}:{action:'host',token,state:initial()})
  }
  async function play(state:T,turn:number,move?:object){
    if(!room)return false
    if(local){setRoom({...room,state,turn});return true}
    return send({action:'play',...seat,rev:room.rev,...(move?{move}:{state,turn})})
  }

  const message=error&&<div role="alert" className="mp-error">{error}</div>
  if(!room?.ready)return <div className="mp-lobby">
    {!seat&&art}
    <section className="mp-card">
      {seat?<>{room?<><h2>Invite Player 2</h2>
        <RoomCode game={game} code={room.code}/>
        Scan or enter room <strong>{room.code}</strong>
        <small>Waiting for a friend · Code lasts 10 minutes</small></>:<h2>Rejoining…</h2>}
        <button onClick={leave}>Cancel match</button>
      </>:<>
        <h2>{digits.length===4?'Join a friend':'Play online'}</h2>
        {digits.length!==4&&<button className="mp-go" disabled={busy} onClick={()=>enter(false)}>Start a game</button>}
        <form onSubmit={e=>{e.preventDefault();if(digits.length===4)enter(true)}}>
          <input type="text" autoComplete="off" aria-label="Room code" inputMode="numeric" placeholder="Code" maxLength={4}
            value={digits} onChange={e=>setDigits(e.target.value.replace(/\D/g,''))}/>
          <button className="mp-go" disabled={busy||digits.length!==4}>Join game</button>
        </form>
        <small role="status">{busy?'Connecting…':'Start a game to share a QR code or 4 digits.'}</small>
        <button disabled={busy} onClick={()=>{setError('');setRoom({code:'',state:initial(),side:-1,turn:0,ready:true,rev:0})}}>Two players · One device</button>
      </>}
      {message}
    </section>
  </div>
  return <>
    <div className="mp-bar">
      {closing?<><span>End game{seat?' for both':''}?</span><button onClick={leave}>End</button><button onClick={()=>setClosing(false)}>Stay</button></>:
        <><span>{seat?'Online · You’re Player '+(room.side+1):'Two players · One device'}</span>
        <button disabled={busy} onClick={()=>setClosing(true)}>Leave</button></>}
    </div>
    {message}
    {children({state:room.state,turn:room.turn,side:local?null:room.side,busy:busy||closing,play,
      act:(move,next)=>local&&!next?Promise.resolve(false):play(next??room.state,0,move)})}
  </>
}
