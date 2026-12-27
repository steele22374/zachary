import {useState,type PointerEvent} from 'react'
import {note} from '../../shared/audio'
import {shuffled,type Job} from './chores'

type Props = {job:Job, complete:()=>void}
const wipe = {
  dishes:['🧽','🍝','🫘','🥦'], mirror:['🧻','💧','🫧','💧'], bath:['🧽','🟤','🫧','🟤'],
  rug:['🌀','🍿','🍪','🥨'], leaves:['🧹','🍂','🍁','🍃']
}
const bins = {
  fridge:[['🍎','🍌','🍇'],['🥕','🥦','🌽'],['🥛','🧀','🧈']],
  toys:[['🧸','🐻','🐼'],['🚗','🚌','🚕'],['⚽','🏀','🏈']],
  sort:[['🔴','👚','🧣'],['🔵','👖','🧢'],['⚪','🥼','🥋']],
  away:[['🧦','🧦','🧦'],['👕','👕','👕'],['👖','👖','👖']]
}
function pop(i:number){note(360+i*55,820+i*70,.13)}

function Scrub({job,complete}:{job:keyof typeof wipe,complete:()=>void}){
  const [pattern]=useState(()=>shuffled([0,1,2,0,1,2,0,1,2]))
  const [spots,setSpots]=useState([0,1,2,3,4,5,6,7,8])
  const [round,setRound]=useState(0)
  const [last,setLast]=useState(-1)
  const [tool,...dirt]=wipe[job]
  function clear(i:number){
    if(!spots.includes(i))return
    setLast(i)
    pop(9-spots.length)
    if(spots.length===1){
      if(job==='dishes' && round<2){
        setRound(round+1)
        setSpots(shuffled([0,1,2,3,4,5,6,7,8]))
        setLast(-1)
        return
      }
      complete()
    }
    setSpots(spots.filter(n=>n!==i))
  }
  function sweep(e:PointerEvent<HTMLDivElement>){
    const box=e.currentTarget.getBoundingClientRect()
    const x=Math.floor((e.clientX-box.left)*3/box.width)
    const y=Math.floor((e.clientY-box.top)*3/box.height)
    if(x>=0&&x<3&&y>=0&&y<3)clear(y*3+x)
  }
  return <>
    <p>{tool} Swipe or tap! {job==='dishes'&&[0,1,2].map(i=><span key={i}>{i<round?'✅':'🍽️'}</span>)}</p>
    <div key={round} className={'cu-surface '+job}>
      <div className="cu-spots" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);sweep(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))sweep(e)}}>
        {Array.from({length:9},(_,i)=><button key={i} disabled={!spots.includes(i)} aria-label={'Clean spot '+(i+1)} onClick={e=>{if(!e.detail)clear(i)}}>
          {spots.includes(i)?<span>{dirt[pattern[(i+round)%9]]}</span>:<b>{i===last?tool:'✨'}</b>}
        </button>)}
      </div>
    </div>
  </>
}

function Sort({job,complete}:{job:keyof typeof bins,complete:()=>void}){
  const groups=bins[job]
  const [items]=useState(()=>shuffled(groups.flatMap((group,i)=>group.slice(1).map(icon=>({icon,i})))))
  const [at,setAt]=useState(0)
  const [miss,setMiss]=useState(-1)
  const item=items[at]
  function place(i:number){
    if(!item)return
    if(i!==item.i){note(300,185,.15);setMiss(i);return}
    setMiss(-1)
    pop(at)
    setAt(at+1)
    if(at===items.length-1)complete()
  }
  return <>
    <p>Tap its home! {at} / {items.length}</p>
    <div className="cu-item" key={at}>{item?.icon}{item&&<small>{groups[item.i][0]}</small>}</div>
    <div className="cu-bins">{groups.map(([label],i)=><button key={label} onClick={()=>place(i)}
      className={miss===i?'cu-wiggle':''} onAnimationEnd={()=>setMiss(-1)}>
      <small>{items.slice(0,at).filter(x=>x.i===i).map((x,j)=><b key={j}>{x.icon}</b>)}</small>
      <span>{label}</span>
    </button>)}</div>
  </>
}

function Match({complete}:Pick<Props,'complete'>){
  const [cards]=useState(()=>shuffled(['🩴','🥿','👟','🥾','🩴','🥿','👟','🥾']))
  const [picked,setPicked]=useState(-1)
  const [done,setDone]=useState<number[]>([])
  function pick(i:number){
    if(picked===i){setPicked(-1);return}
    if(cards[picked]!==cards[i]){setPicked(i);pop(0);return}
    setDone([...done,picked,i])
    pop(done.length+1)
    setPicked(-1)
    if(done.length===6)complete()
  }
  return <><p>Find two the same!</p><div className="cu-pairs">{cards.map((icon,i)=>
    <button key={i} disabled={done.includes(i)} aria-pressed={picked===i} onClick={()=>pick(i)}>{done.includes(i)?'✨':icon}</button>)}</div></>
}

function Build({job,complete}:Props){
  const wash=job==='wash'
  const steps=wash?['👕','🧦','👖','🧴','▶️']:['🛏️','🟪','☁️','🧸']
  const [order]=useState(()=>shuffled(steps))
  const [step,setStep]=useState(0)
  const [miss,setMiss]=useState('')
  function tap(icon:string){
    if(icon!==steps[step]){setMiss(icon);note(300,175,.1);return}
    pop(step)
    setStep(step+1)
    if(step===steps.length-1)complete()
  }
  return <>
    <p>{step<steps.length?<>Tap 👉 {steps[step]}</>:'✨'}</p>
    {wash?<div className="cu-washer"><div className={step===5?'cu-spin':''}>{steps.slice(0,Math.min(3,step))}{step>=4&&'🫧'}</div></div>:
      <div className="cu-bed">{step>0&&'🛏️'}{step>=2&&<i/>}{step>=3&&<b>☁️</b>}{step>=4&&<span>🧸</span>}</div>}
    <div className="cu-row">{order.map(icon=><button key={icon} className={miss===icon?'cu-wiggle':''} onAnimationEnd={()=>setMiss('')} disabled={steps.indexOf(icon)<step} onClick={()=>tap(icon)}>{icon}</button>)}</div>
  </>
}

function Water({complete}:Pick<Props,'complete'>){
  const [plants,setPlants]=useState([0,0,0])
  return <><p>💧 Tap to grow!</p><div className="cu-plants">{plants.map((size,i)=>
    <button key={i} disabled={size===3} onClick={()=>{
      const next=plants.map((n,j)=>i===j?n+1:n)
      setPlants(next);pop(size*3)
      if(next.every(n=>n===3))complete()
    }}><b key={size}>{['🌱','🌿','🪴',['🌻','🌷','🌸'][i]][size]}</b>{'💧'.repeat(3-size)||'✨'}</button>)}</div></>
}

export function Activity({job,complete}:Props){
  if(job in wipe)return <Scrub job={job as keyof typeof wipe} complete={complete}/>
  if(job in bins)return <Sort job={job as keyof typeof bins} complete={complete}/>
  if(job==='pairs')return <Match complete={complete}/>
  if(job==='water')return <Water complete={complete}/>
  return <Build job={job} complete={complete}/>
}
