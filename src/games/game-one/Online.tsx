import { RoomCode, joinDigits } from '../../shared/RoomCode'
import { deviceName, NameInput, saveName } from '../../shared/Device'
import { useEffect, useRef, useState } from 'react'
import { studio } from '../../menu/studio'
import { names, winner, type Game, type Item, type Move, type Side } from './game'
import './online.css'

type Seat = {code:string,token:string}
type Hit = {side:Side,move:Move,target:number,reward:number}
export type Match = {
  side:Side, code:string, ready:boolean, rev:number, game:Game & {players?:Partial<Record<Side,string>>}, hit:Hit|null, again:Side|null
}
type Command = {action:'attack',move:Move,target:number}|{action:'buy',item:Item}|{action:'again'}
const storage='pvr-online-seat-v1'
function restore():Seat|null {
  try {
    const seat=JSON.parse(sessionStorage.getItem(storage)||'null')
    return seat && /^\d{4}$/.test(seat.code) && /^[a-f0-9]{64}$/.test(seat.token) ? seat : null
  } catch {return null}
}
function save(seat:Seat|null) {
  try {
    if(seat)sessionStorage.setItem(storage,JSON.stringify(seat))
    else sessionStorage.removeItem(storage)
  } catch { /* Private tabs can still play until reloaded. */ }
}

class RoomError extends Error {
  status:number
  constructor(status:number,message:string){super(message);this.status=status}
}

async function request(data:object) {
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),12000)
  try {
    const response=await fetch(studio+'/pvr',{method:'POST',credentials:'omit',signal:controller.signal,
      headers:{'Content-Type':'text/plain'},body:JSON.stringify(data)})
    const result=await response.json()
    if(!response.ok) throw new RoomError(response.status,result.error||'Please try again.')
    return result
  } finally {clearTimeout(timer)}
}

export function useOnline(){
  const [nickname,setNickname]=useState(deviceName)
  const [seat,setSeat]=useState(restore)
  const [room,setRoom]=useState<Match>()
  const [pending,setPending]=useState(false)
  const [message,setMessage]=useState('')
  const [closed,setClosed]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const generation=useRef(0)
  const sending=useRef(false)

  function reset(){
    generation.current++
    save(null)
    setSeat(null)
    setRoom(undefined)
    setClosed(false)
    setMessage('')
    setPending(false)
    sending.current=false
    dialog.current?.close()
  }

  function failure(error:unknown){
    if(error instanceof RoomError && error.status===410){
      setClosed(true)
      save(null)
      dialog.current?.close()
    }
    setMessage(error instanceof RoomError?error.message:'Connection lost. Reconnecting…')
  }

  // Poll more slowly when we have the turn. Pause in hidden tabs and in the hub.
  useEffect(()=>{
    if(!seat || closed || pending)return
    let alive=true
    let timer:number
    let running=false
    const delay=room?.ready && room.side===room.game.active && !winner(room.game)?7000:1800
    async function sync(){
      if(!alive||document.hidden||running||sending.current)return
      running=true
      const version=generation.current
      try{
        const next=await request({...seat,action:'sync',rev:room?.rev})
        if(!alive||version!==generation.current)return
        if(!next.unchanged)setRoom(next)
        setMessage('')
      }catch(error){if(alive&&version===generation.current)failure(error)}
      finally{
        running=false
        if(alive)timer=window.setTimeout(sync,delay)
      }
    }
    function resume(){clearTimeout(timer);void sync()}
    timer=window.setTimeout(sync,room&&!message?delay:message?2500:0)
    document.addEventListener('visibilitychange',resume)
    window.addEventListener('online',resume)
    return ()=>{alive=false;clearTimeout(timer);document.removeEventListener('visibilitychange',resume);window.removeEventListener('online',resume)}
  },[seat,room,pending,closed,message])

  async function enter(code?:string){
    if(sending.current)return
    sending.current=true
    setPending(true)
    setMessage('')
    const token=(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','')
    try{
      let label
      try{label=saveName(nickname)}catch{
        setMessage('Use a short nickname starting with a letter or number.')
        return
      }
      const join=()=>request({action:code?'join':'host',token,code,nickname:label})
      // Retry a lost guest response with the same private seat credential.
      const next=await join().catch(error=>{
        if(!code || error instanceof RoomError)throw error
        return join()
      })
      const credentials={code:next.code,token}
      save(credentials)
      setSeat(credentials)
      setRoom(next)
      dialog.current?.close()
    }catch(error){setMessage(error instanceof RoomError?error.message:'Can’t connect. Check your internet and try again.')}
    finally{sending.current=false;setPending(false)}
  }

  async function send(command:Command){
    if(!room||!seat||sending.current||closed)return false
    sending.current=true
    generation.current++
    setPending(true)
    try{
      const next=await request({...seat,...command,rev:room.rev})
      setRoom(next)
      setMessage('')
      return true
    }catch(error){failure(error);return false}
    finally{sending.current=false;setPending(false)}
  }

  function leave(){
    if(seat&&!closed)void request({...seat,action:'leave'}).catch(()=>{})
    reset()
  }
  function open(){
    setNickname(deviceName())
    setMessage('')
    dialog.current?.showModal()
  }

  return {seat,room,pending,message,closed,enter,send,leave,dialog,open,nickname,setNickname}
}

export function OnlineBar({net,busy}:{net:ReturnType<typeof useOnline>,busy:boolean}){
  const {seat,room,pending,message,closed,enter,leave,open,dialog}=net
  const [digits,setDigits]=useState(joinDigits)
  useEffect(()=>{
    function scan(){
      const code=joinDigits()
      if(!seat&&code&&location.hash.startsWith('#game-one?')){
        setDigits(code)
        dialog.current?.showModal()
        history.replaceState(null,'','#game-one')
      }
    }
    scan()
    window.addEventListener('hashchange',scan)
    return ()=>window.removeEventListener('hashchange',scan)
  },[seat,dialog])
  return <>
    <div className="net-bar">
      {seat&&room?<><span className={'net-'+room.side}>You’re {names[room.side]}</span>
        <b>Room {room.code}</b>
        <button disabled={busy} onClick={open}>Leave</button></>:
        <><b>Same device</b><button disabled={busy} onClick={()=>{setDigits('');open()}}>🌐 Play online</button></>}
    </div>
    {seat && (closed||!room?.ready) && <div className="overlay net-lobby">
      <article>
        {closed?<h2>Match ended</h2>:room?<>
          <h2>You’re Purple!</h2>
          <p>Scan to join or enter this code.</p>
          <RoomCode game="game-one" code={room.code}/>
          <strong className="net-code">{room.code}</strong>
          <p>Waiting for Red to join…</p>
          <small>They tap Play online and enter the code. It expires in 10 minutes.</small>
        </>:<h2>Rejoining…</h2>}
        {message&&<p role="alert">{message}</p>}
        <button onClick={leave}>{closed?'Back to local play':'Cancel match'}</button>
      </article>
    </div>}
    <dialog ref={dialog} className="net-dialog" aria-label="Online play" onCancel={e=>{if(pending)e.preventDefault()}}>
      {seat?<><h2>Leave this match?</h2><p>This ends the game for both players.</p>
        <button onClick={leave}>Leave match</button>
        <button className="primary" onClick={()=>dialog.current?.close()}>Keep playing</button></>:
        <><h2>Play online</h2>
          <NameInput value={net.nickname} change={net.setNickname}/>
          <small>Your opponent sees this nickname. Leave it blank to play by team color.</small>
          <button className="net-host" disabled={pending} onClick={()=>enter()}>Start a game as Purple</button>
          <form onSubmit={e=>{e.preventDefault();if(digits.length===4)void enter(digits)}}>
            <label>Have a code?<input aria-label="Four-digit code" type="text" inputMode="numeric" autoComplete="off"
              placeholder="0000" maxLength={4} value={digits} disabled={pending}
              onChange={e=>setDigits(e.target.value.replace(/\D/g,''))}/></label>
            <button className="net-join" disabled={pending||digits.length!==4}>Join as Red</button>
          </form>
          {pending?<p role="status">Connecting…</p>:message&&<p role="alert">{message}</p>}
          <button disabled={pending} onClick={()=>dialog.current?.close()}>Stay on this device</button>
        </>}
    </dialog>
  </>
}
