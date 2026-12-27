import {useState,useEffect} from 'react'
import {note} from '../../shared/audio'
import {shuffled,type Job} from './chores'
import {MatchThree,sets} from './MatchThree'
import {SearchRoom} from './SearchRoom'
import {baskets,Catch} from './Catch'

type Props={job:Job,complete:()=>void}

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
