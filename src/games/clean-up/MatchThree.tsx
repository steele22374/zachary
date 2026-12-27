import {useState,useRef,useEffect,useEffectEvent,type CSSProperties,type PointerEvent} from 'react'
import {Picture} from './Picture'
import {note} from '../../shared/audio'
import {adjacent,settle,clearTiles,shuffleRemaining,empty,deal,goal,hint,matches,size,swap} from './puzzle'

export const sets={
  dishes:['🥄','🍽️','🍎','🧽','🥣'],
  mirror:['🫧','💎','🪞','🌟','💖'],
  rug:['🍿','🍪','🍬','🥨','🍓'],
  leaves:['🍁','🌿','🌼','🍄','🦋']
}
const shades=['#a9eaff','#ffc9de','#b2f1bd','#ffe495','#d9c7ff']

export function MatchThree({job,complete}:{job:keyof typeof sets,complete:()=>void}){
  const [board,setBoard]=useState(deal)
  const [phase,setPhase]=useState<'ready'|'swap'|'back'|'pop'|'fall'|'shuffle'|'won'>('ready')
  const [motion,setMotion]=useState({distance:[] as number[],shift:[] as number[]})
  const dropping=motion.distance.some(Boolean)
  const sliding=motion.shift.some(Boolean)
  const duration=(dropping?300:0)+(sliding?240:0)
  const [score,setScore]=useState(0)
  const [combo,setCombo]=useState(0)
  const [pair,setPair]=useState<number[]>([])
  const [suggest,setSuggest]=useState<number[]>([])
  const start=useRef<{i:number,x:number,y:number}|null>(null)
  const cleared=clearTiles(board)
  const points=board.filter((n,i)=>n!==cleared[i]).length*10
  function move(a:number,b:number){
    setSuggest([])
    if(board[b]===empty)return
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
      setScore(score+points)
      const next=settle(cleared)
      setBoard(next.tiles)
      setMotion({distance:next.distance,shift:next.shift})
      if(cleared.every(n=>n===empty)){
        setPhase('won')
        note(680,1420,.4)
        complete()
      }else setPhase('fall')
    }
    if(phase==='fall'||phase==='shuffle'){
      if(matches(board).size){
        setCombo(combo+1)
        note(640+combo*80,1280,.24)
        setPhase('pop')
      }else if(!hint(board).length){
        setBoard(shuffleRemaining(board))
        setPhase('shuffle')
        note(290,860,.3)
      }else setPhase('ready')
    }
  })
  useEffect(()=>{
    if(phase==='won')return
    const timer=setTimeout(advance,{ready:5100,swap:180,back:180,pop:300,fall:duration+32,shuffle:680}[phase])
    return ()=>clearTimeout(timer)
  },[phase,pair,duration])
  return <>
    <div className="cu-score">
      <p>⭐ {score} / {goal}</p>
      <button aria-label="Show a swap" disabled={phase!=='ready'} onClick={()=>{setPair([]);setSuggest(hint(board))}}>💡</button>
    </div>
    <div className={'cu-grid '+phase} style={{'--travel':duration+'ms'} as CSSProperties}>
      <Picture job={job}/>
      {board.map((tile,i)=>{
        if(tile===empty)return <div key={i}/>
        const other=pair[0]===i?pair[1]:pair[0]
        const moving=phase==='swap'&&pair.includes(i)
        const style={
          background:shades[tile],
          '--drop':-100*(motion.distance[i]??0)+'%',
          '--slide':-100*(motion.shift[i]??0)+'%',
          transform:moving?'translate('+((other%size-i%size)*100)+'%,'+((Math.floor(other/size)-Math.floor(i/size))*100)+'%)':undefined
        } as CSSProperties
        return <button key={i} style={style} aria-pressed={pair.includes(i)}
          aria-label={sets[job][tile]+' '+(i+1)}
          className={suggest.includes(i)?'hint':phase==='pop'&&cleared[i]===empty?'pop':phase==='fall'&&(motion.distance[i]||motion.shift[i])?(sliding&&dropping?'both-axes':'one-axis'):''}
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
    {phase!=='won'&&
      <b className="cu-match-tip">{phase==='shuffle'?'🔀 Shuffle!':phase==='pop'?'✨ +'+points+(combo?'  🔥 ×'+(combo+1):''):phase==='back'?'↩ Try again!':'👆 Swap two • Match 3'}</b>}
  </>
}
