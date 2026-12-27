import {useState,useRef,useEffect,useEffectEvent,type CSSProperties,type PointerEvent} from 'react'
import {note} from '../../shared/audio'
import {adjacent,collapse,deal,goal,hint,matches,size,swap} from './puzzle'

export const sets={
  dishes:['🥄','🍽️','🍎','🧽','🥣'],
  mirror:['🫧','💎','🪞','🌟','💖'],
  bath:['🦆','🧼','🫧','🛁','🐳'],
  rug:['🍿','🍪','🍬','🥨','🍓'],
  leaves:['🍁','🌿','🌼','🍄','🦋']
}
const shades=['#a9eaff','#ffc9de','#b2f1bd','#ffe495','#d9c7ff']

export function MatchThree({job,complete}:{job:keyof typeof sets,complete:()=>void}){
  const [board,setBoard]=useState(deal)
  const [phase,setPhase]=useState<'ready'|'swap'|'back'|'pop'|'drop'|'won'>('ready')
  const [score,setScore]=useState(0)
  const [combo,setCombo]=useState(0)
  const [pair,setPair]=useState<number[]>([])
  const [fall,setFall]=useState<number[]>([])
  const [suggest,setSuggest]=useState<number[]>([])
  const start=useRef<{i:number,x:number,y:number}|null>(null)
  const removed=matches(board)
  function move(a:number,b:number){
    setSuggest([])
    if(a===b){setPair([]);return}
    if(!adjacent(a,b)){setPair([b]);return}
    setPair([a,b])
    setCombo(0)
    setPhase('swap')
    note(360,580,.1)
  }
  function pick(i:number){
    if(phase!=='ready')return
    setSuggest([])
    if(pair.length)move(pair[0],i)
    else setPair([i])
  }
  function release(e:PointerEvent<HTMLButtonElement>){
    const from=start.current
    start.current=null
    if(!from||phase!=='ready')return
    const dx=e.clientX-from.x,dy=e.clientY-from.y
    if(Math.max(Math.abs(dx),Math.abs(dy))<14){pick(from.i);return}
    const offset=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):size*Math.sign(dy)
    const to=from.i+offset
    if(to>=0&&to<board.length&&adjacent(from.i,to))move(from.i,to)
  }
  const advance=useEffectEvent(()=>{
    if(phase==='ready'){if(!pair.length)setSuggest(hint(board));return}
    if(phase==='back'){setPair([]);setPhase('ready');return}
    if(phase==='swap'){
      const next=swap(board,pair[0],pair[1])
      if(!matches(next).size){note(290,180,.14);setPhase('back');return}
      setBoard(next)
      setPair([])
      setPhase('pop')
      note(530,1100,.24)
    }
    if(phase==='pop'){
      const value=score+removed.size*10
      setScore(value)
      if(value>=goal){setPhase('won');complete();return}
      const result=collapse(board,removed)
      setBoard(result.next);setFall(result.fall);setPhase('drop')
    }
    if(phase==='drop'){
      if(removed.size){
        note(660+combo*60,1300,.24)
        setCombo(combo+1)
        setPhase('pop')
      }else{
        if(!hint(board).length)setBoard(deal())
        setPhase('ready')
      }
    }
  })
  useEffect(()=>{
    if(phase==='won')return
    const timer=setTimeout(advance,{ready:5100,swap:180,back:180,pop:300,drop:320}[phase])
    return ()=>clearTimeout(timer)
  },[phase,pair])
  return <>
    <div className="cu-score">
      <p>⭐ {score} / {goal}</p>
      <button aria-label="Show a swap" disabled={phase!=='ready'} onClick={()=>{setPair([]);setSuggest(hint(board))}}>💡</button>
    </div>
    <div className="cu-grid">
      {board.map((tile,i)=>{
        const other=pair[0]===i?pair[1]:pair[0]
        const moving=phase==='swap'&&pair.includes(i)
        const style={
          background:shades[tile],
          transform:moving?'translate('+((other%size-i%size)*100)+'%,'+((Math.floor(other/size)-Math.floor(i/size))*100)+'%)':undefined,
          '--fall':-(fall[i]||0)*100+'%'
        } as CSSProperties
        return <button key={i} style={style} aria-pressed={pair.includes(i)}
          aria-label={sets[job][tile]+' '+(i+1)}
          className={suggest.includes(i)?'hint':phase==='pop'&&removed.has(i)?'pop':phase==='drop'&&fall[i]?'drop':''}
          onPointerDown={e=>{
            if(!e.isPrimary||phase!=='ready')return
            e.currentTarget.setPointerCapture(e.pointerId)
            start.current={i,x:e.clientX,y:e.clientY}
          }}
          onPointerCancel={()=>{start.current=null}}
          onPointerUp={e=>{if(e.isPrimary)release(e)}}
          onClick={e=>{if(!e.detail)pick(i)}}>
          <span>{sets[job][tile]}</span>
        </button>
      })}
    </div>
    <b>{phase==='pop'?'✨ +'+removed.size*10+(combo?'  🔥 ×'+(combo+1):''):phase==='back'?'↩ Try again!':'👆 Swap two • Match 3'}</b>
  </>
}
