import {useState,useEffect} from 'react'
import {note} from '../../shared/audio'
import {mode,shuffled,type Job,type JobsFor} from './chores'
import {MatchThree} from './MatchThree'
import {SearchRoom} from './SearchRoom'
import {Picture} from './Picture'
import {Catch} from './Catch'

type Props={job:Job,complete:()=>void}

const decks={
  bath:['🛁','🧼','🧽','🦆','🫧','🧴'],
  away:['🧦','👖','👕','👗','🧤','🩳'],
  pairs:['🩴','🥿','👟','🥾','👠','🛼']
}
function Memory({job,complete}:{job:JobsFor<'memory'>,complete:()=>void}){
  const [deck]=useState(()=>shuffled(decks[job].flatMap(icon=>[icon,icon])))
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
    <p>{decks[job][0]} Find pairs! {found.length/2} / 6</p>
    <div className="cu-memory">
      <Picture job={job}/>
      {deck.map((icon,i)=>{
      const visible=found.includes(i)||open.includes(i)
      return <button key={i} aria-label={'Card '+(i+1)+(visible?' '+icon:'')} aria-pressed={visible}
        disabled={found.includes(i)} onClick={()=>flip(i)}>
        <span>{visible?icon:'?'}</span>
      </button>
    })}</div>
  </>
}

export function Activity({job,complete}:Props){
  if(mode[job]==='match')return <MatchThree job={job as JobsFor<'match'>} complete={complete}/>
  if(mode[job]==='catch')return <Catch job={job as JobsFor<'catch'>} complete={complete}/>
  if(mode[job]==='memory')return <Memory job={job as JobsFor<'memory'>} complete={complete}/>
  return <SearchRoom wash={job==='wash'} water={job==='water'} complete={complete}/>
}
