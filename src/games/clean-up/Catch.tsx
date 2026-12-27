import {useState,useRef,useEffect,useEffectEvent,type PointerEvent} from 'react'
import {note} from '../../shared/audio'
import {shuffled} from './chores'
import {duration,position,overlaps,type Point} from './catching'

export const baskets={
  fridge:[['🍎','🍌','🍇'],['🥕','🥦','🌽'],['🥛','🧀','🧈']],
  toys:[['🧸','🐻','🐼'],['🚗','🚌','🚕'],['⚽','🏀','🏈']],
  sort:[['🔴','👚','🧣'],['🔵','👖','🧢'],['⚪','🥼','🥋']],
}
type Kind=keyof typeof baskets
const names={fridge:'Grocery bag',toys:'Toy box',sort:'Laundry hamper'}

function Container({job,index}:{job:Kind,index:number}){
  const color=(job==='sort'?['#ff6969','#62aaff','#fff']:['#ffad60','#5be2bb','#ff88bb'])[index]
  return <svg viewBox="0 0 110 82" aria-hidden="true" fill={color} stroke="#503047" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    {job==='toys'?<>
      <rect x="8" y="4" width="94" height="38" rx="11"/>
      <path d="M5 26L12 16H98L105 26Z" fill="#7b454b"/>
      <rect x="5" y="26" width="100" height="52" rx="7"/>
      <path d="M17 29V75M93 29V75" stroke="#fff4ab" strokeWidth="8"/>
      <path d="M46 26H64V37H46Z" fill="#ffdd56"/>
    </>:job==='fridge'?<>
      <path d="M32 35Q32 -19 55 17Q78 -19 78 35" fill="none"/>
      <path d="M13 18H97L104 77H6Z"/>
      <path d="M12 26H98M8 67H102" stroke="#ffefbd" strokeWidth="6"/>
      <path d="M36 19Q55 55 74 19" fill="none"/>
    </>:<>
      <path d="M7 17L17 76H93L103 17Z"/>
      <path d="M25 34L30 62M85 34L80 62" strokeWidth="7"/>
      <rect x="3" y="8" width="104" height="16" rx="8"/>
    </>}
    <text x="55" y="66" fontSize="30" textAnchor="middle" stroke="none">{baskets[job][index][0]}</text>
  </svg>
}

type Bin=Point&{index:number}
export function Catch({job,complete}:{job:Kind,complete:()=>void}){
  const groups=baskets[job]
  const [queue]=useState(()=>shuffled(groups.flatMap(([label,...icons],basket)=>
    icons.map(icon=>({icon,label,basket})))))
  const [caught,setCaught]=useState(0)
  const [x,setX]=useState(()=>15+Math.random()*70)
  const [bin,setBin]=useState<Bin>()
  const drag=useRef<{id:number,x:number,y:number}|null>(null)
  const field=useRef<HTMLDivElement>(null)
  const drop=useRef<HTMLDivElement>(null)
  const elapsed=useRef(0)
  const [paused,setPaused]=useState(false)
  const [result,setResult]=useState<'hit'|'miss'|''>('')
  const item=queue[caught]
  function dock(){
    drag.current=null
    setBin(undefined)
  }
  function land(hit:boolean){
    dock()
    setResult(hit?'hit':'miss')
    if(hit){
      note(480+caught*75,1220,.25)
      if(caught===queue.length-1)complete()
    }else note(340,170,.25)
  }
  const frame=useEffectEvent((delta:number)=>{
    elapsed.current+=delta
    const y=4+73*elapsed.current/duration(caught)
    if(drop.current)drop.current.style.top=y+'%'
    if(bin&&overlaps(bin,{x,y})){
      land(bin.index===item.basket)
      return false
    }
    if(y>=77){land(false);return false}
    return true
  })
  useEffect(()=>{
    const hide=()=>{if(document.hidden)setPaused(true)}
    document.addEventListener('visibilitychange',hide)
    return ()=>document.removeEventListener('visibilitychange',hide)
  },[])
  useEffect(()=>{
    if(paused||result){dock();return}
    let previous=performance.now()
    let id=requestAnimationFrame(tick)
    function tick(now:number){
      if(frame(Math.max(0,Math.min(64,now-previous))))id=requestAnimationFrame(tick)
      previous=now
    }
    return ()=>cancelAnimationFrame(id)
  },[paused,result])
  useEffect(()=>{
    if(!result||paused||(result==='hit'&&caught===queue.length-1))return
    const timer=setTimeout(()=>{
      if(result==='hit')setCaught(caught+1)
      elapsed.current=0
      setX(x<50?52+Math.random()*33:15+Math.random()*33)
      setResult('')
    },420)
    return ()=>clearTimeout(timer)
  },[result,caught,paused,x,queue.length])
  function dragPosition(e:PointerEvent<HTMLButtonElement>,index:number){
    const start=drag.current
    if(!start||start.id!==e.pointerId||!field.current||paused||result)return
    if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<5)return
    const box=field.current.getBoundingClientRect()
    return {index,...position(100*(e.clientX-box.left)/box.width,100*(e.clientY-box.top)/box.height-5)}
  }
  return <>
    <div className="cu-score"><p>{groups[item.basket][0]} {caught+Number(result==='hit')} / {queue.length}</p>
      <button aria-label={paused?'Resume':'Pause'} onClick={()=>setPaused(!paused)}>{paused?'▶️':'⏸️'}</button>
    </div>
    <div className="cu-rain" ref={field}>
      <div className="cu-cloud" style={{left:x+'%'}}>☁️</div>
      <div key={x} className={'cu-drop '+result} ref={drop} style={{left:x+'%'}}>
        {item.icon}<small>{item.label}</small>
      </div>
      {groups.map(([label],index)=>{
        const active=bin?.index===index
        return <button key={label} aria-label={names[job]+' '+label} className={active?'cu-bin held':'cu-bin'}
          style={{left:(active?bin.x:(index+.5)*100/3)+'%',top:(active?bin.y:89)+'%',zIndex:active?2:1}}
          onPointerDown={e=>{
            if(!e.isPrimary||result||paused)return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current={id:e.pointerId,x:e.clientX,y:e.clientY}
          }}
          onPointerMove={e=>{
            const next=dragPosition(e,index)
            if(next)setBin(next)
          }}
          onPointerUp={e=>{
            if(drag.current?.id!==e.pointerId)return
            // Count a quick drag that ends between two animation frames.
            const end=dragPosition(e,index)
            if(end&&overlaps(end,{x,y:4+73*elapsed.current/duration(caught)}))land(index===item.basket)
            else dock()
          }}
          onPointerCancel={dock}
          onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)dock()}}
          onBlur={()=>{if(active&&!drag.current)dock()}}
          onKeyDown={e=>{
            if(!e.key.startsWith('Arrow')||paused||result)return
            e.preventDefault()
            const origin=active?bin:{x:(index+.5)*100/3,y:74}
            setBin({index,...position(origin.x+(e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0),
              origin.y+(e.key==='ArrowUp'?-10:e.key==='ArrowDown'?10:0))})
          }}>
          <Container job={job} index={index}/>
        </button>
      })}
      {result&&<b style={{left:x+'%'}}>{result==='hit'?'🌟':'↩️'}</b>}
      {paused&&<button className="cu-resume" aria-label="Continue catching" onClick={()=>setPaused(false)}>▶️</button>}
    </div>
    <b>👆 Drag to catch!</b>
  </>
}
