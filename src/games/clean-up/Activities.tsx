import {useState,useEffect,useEffectEvent,type CSSProperties} from 'react'
import {note} from '../../shared/audio'
import {shuffled,type Job} from './chores'
import {MatchThree,sets} from './MatchThree'
import {SearchRoom} from './SearchRoom'

type Props={job:Job,complete:()=>void}
const baskets={
  fridge:[['🍎','🍌','🍇'],['🥕','🥦','🌽'],['🥛','🧀','🧈']],
  toys:[['🧸','🐻','🐼'],['🚗','🚌','🚕'],['⚽','🏀','🏈']],
  sort:[['🔴','👚','🧣'],['🔵','👖','🧢'],['⚪','🥼','🥋']],
  away:[['🧦','🧦','🧦'],['👕','👕','👕'],['👖','👖','👖']]
}

function Catch({job,complete}:{job:keyof typeof baskets,complete:()=>void}){
  const groups=baskets[job]
  const [queue]=useState(()=>shuffled(groups.flatMap(([label,...icons],basket)=>
    icons.map(icon=>({icon,label,basket})))))
  const [caught,setCaught]=useState(0)
  const [lane,setLane]=useState(1)
  const [basket,setBasket]=useState(-1)
  const [turn,setTurn]=useState(0)
  const [paused,setPaused]=useState(false)
  const [result,setResult]=useState<'hit'|'miss'|''>('')
  const item=queue[caught]
  const duration=4200-caught*260
  const land=useEffectEvent(()=>{
    if(basket===item.basket){
      setResult('hit')
      note(480+caught*75,1220,.25)
      if(caught===queue.length-1)complete()
    }else{
      setResult('miss')
      note(340,170,.25)
    }
  })
  useEffect(()=>{
    const hide=()=>{if(document.hidden)setPaused(true)}
    document.addEventListener('visibilitychange',hide)
    return ()=>document.removeEventListener('visibilitychange',hide)
  },[])
  useEffect(()=>{
    if(!result||paused||(result==='hit'&&caught===queue.length-1))return
    const timer=setTimeout(()=>{
      if(result==='hit')setCaught(caught+1)
      setResult('')
      setBasket(-1)
      setLane((lane+1+Math.floor(Math.random()*2))%3)
      setTurn(turn+1)
    },630)
    return ()=>clearTimeout(timer)
  },[result,caught,paused,lane,turn,queue.length])
  const select=(i:number)=>{
    if(paused||result||basket===i)return
    setBasket(i)
    note(380,700,.1)
  }
  return <>
    <div className="cu-score"><p>🧺 {caught+Number(result==='hit')} / {queue.length}</p>
      <button aria-label={paused?'Resume':'Pause'} onClick={()=>setPaused(!paused)}>{paused?'▶️':'⏸️'}</button>
    </div>
    <div className="cu-rain" style={{'--lane':lane} as CSSProperties}>
      <div className="cu-cloud">☁️</div>
      <div key={turn} className={'cu-drop '+result} onAnimationEnd={e=>{
        if(e.animationName==='cu-rainfall'&&!result)land()
      }} style={{animationDuration:duration+'ms',animationPlayState:paused?'paused':'running'}}>
        {item.icon}<small>{item.label}</small>
      </div>
      {basket!==-1&&<div className="cu-catcher" key={basket} style={{'--from':basket-lane} as CSSProperties}>🧺<small>{groups[basket][0]}</small></div>}
      {result&&<b>{result==='hit'?'🌟':'↩️'}</b>}
      {paused&&<button aria-label="Continue catching" onClick={()=>setPaused(false)}>▶️</button>}
    </div>
    <div className="cu-baskets">{groups.map(([label],i)=>
      <button key={label} aria-pressed={basket===i} onClick={()=>select(i)}>🧺<small>{label}</small></button>
    )}</div>
    <b>👆 Pick a basket!</b>
  </>
}

function Memory({complete}:Pick<Props,'complete'>){
  const [deck]=useState(()=>shuffled(['🩴','🥿','👟','🥾','👠','🛼'].flatMap(icon=>[icon,icon])))
  const [open,setOpen]=useState<number[]>([])
  const [found,setFound]=useState<number[]>([])
  useEffect(()=>{
    if(open.length!==2)return
    const timer=setTimeout(()=>setOpen([]),950)
    return ()=>clearTimeout(timer)
  },[open])
  function flip(i:number){
    if(open.length===2||open.includes(i)||found.includes(i))return
    if(open.length&&deck[open[0]]===deck[i]){
      note(670,1280,.28)
      setFound([...found,open[0],i])
      setOpen([])
      if(found.length+2===deck.length)complete()
    }else{
      note(330,open.length?240:560,.14)
      setOpen([...open,i])
    }
  }
  return <>
    <p>👟 Find pairs! {found.length/2} / 6</p>
    <div className="cu-memory">{deck.map((icon,i)=>{
      const visible=found.includes(i)||open.includes(i)
      return <button key={i} aria-label={'Card '+(i+1)+(visible?' '+icon:'')} aria-pressed={visible}
        disabled={found.includes(i)} onClick={()=>flip(i)}>
        <span>{visible?icon:'?'}</span>
      </button>
    })}</div>
  </>
}

export function Activity({job,complete}:Props){
  if(job in sets)return <MatchThree job={job as keyof typeof sets} complete={complete}/>
  if(job in baskets)return <Catch job={job as keyof typeof baskets} complete={complete}/>
  if(job==='pairs')return <Memory complete={complete}/>
  return <SearchRoom wash={job==='wash'} water={job==='water'} complete={complete}/>
}
