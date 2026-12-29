import {useEffect,useRef,useState} from 'react'
import {frames} from '../../engine/input'
import {chime,note} from '../../shared/audio'
import {advance,begin,flight,gap,jump,pad,top,zones} from './climb'
import {Backdrop,Bot,skies,Star,Tower} from './Sky'

type Move={player:number,from:number,x:number,y:number,time:number}
type Match={levels:number[],moves:number,last:Move|null}
export function initialRace():Match{return {levels:[0,0],moves:0,last:null}}
type Props={state:Match,side:number|null,turn:number,busy:boolean,play:(next:Match,turn:0|1)=>void,menu:()=>void}
const integer=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<=max
const bounded=(n:number,max:number)=>Number.isFinite(n)&&n>=0&&n<=max
function valid(s:Match,turn:number){
  if(!s||!integer(turn,1)||!Array.isArray(s.levels)||s.levels.length!==2||!s.levels.every(n=>integer(n,top))||!integer(s.moves,10000000))return false
  if(s.moves===0)return s.last===null&&s.levels[0]===0&&s.levels[1]===0&&turn===0
  const m=s.last
  if(!m||m.player!==1-turn||!integer(m.from,top-1)||!bounded(m.x,400)||!bounded(m.y,620)||!bounded(m.time,100000000))return false
  return s.levels[turn]<top&&simulate(m,flight).s.level===s.levels[m.player]
}
function stand(level:number,time:number){
  const s=begin({flag:level,stars:[]})
  s.time=time;s.x=pad(level,time).x
  return s
}
// Both screens replay the same timed jump from the shared move.
function simulate(m:Move,seconds:number){
  const s=stand(m.from,m.time)
  jump(s,m.x,m.y)
  let cause=''
  let stopped=0
  const count=Math.min(96,Math.floor(seconds*120+.00001))
  for(let i=0;i<count;i++){
    const event=advance(s,flight/96)
    if(event){cause=event;stopped=(i+1)/120;break}
  }
  if(count===96&&s.mode==='jump'){
    cause=advance(s,.000001)||'';stopped=flight
  }
  if(s.mode==='ready'||s.mode==='won')s.camera+=(s.level*gap-s.camera)*(1-Math.exp(-11*Math.max(0,seconds-stopped)))
  return {s,cause,fall:s.mode==='oops'?Math.max(0,seconds-stopped):0}
}
export function Race(props:Props){
  if(!valid(props.state,props.turn)||(props.side!==null&&!integer(props.side,1)))return <div className="df-choose"><div className="df-sheet"><h2>Race interrupted</h2><button onClick={props.menu}>Choose mode</button></div></div>
  return <RaceTurn key={props.state.moves} {...props}/>
}
function RaceTurn({state,side,turn,busy,play,menu}:Props){
  const [clock,setClock]=useState(0)
  const sent=useRef(false)
  const last=state.last
  const winner=state.levels.indexOf(top)
  const replay=last!==null&&clock<1.45
  const player=replay&&last?last.player:winner>=0?winner:turn
  const allowed=!busy&&!replay&&winner<0&&(side===null||side===turn)
  const time=state.moves*1.5+Math.max(0,clock-(last?1.45:0))
  const motion=replay&&last?simulate(last,clock):null
  const s=motion?motion.s:stand(state.levels[player],time)
  const zone=Math.min(5,Math.floor(s.level/5))
  const [a,b,c]=skies[zone]
  const other=1-player
  const rivalLevel=state.levels[other]
  const rivalPad=pad(rivalLevel,s.time)
  const rivalX=rivalPad.x+(rivalPad.x>200?-1:1)*38
  const rivalY=500+s.camera-rivalLevel*gap
  const finished=winner>=0&&!replay
  const result=motion?.cause||''
  useEffect(()=>{
    if(finished)return
    return frames(ms=>{if(ms)setClock(t=>t+Math.min(ms,80)/1000);return true})
  },[finished])
  useEffect(()=>{
    if(last)note(235,870,.18,.01,.06,'triangle')
  },[last?.player,last?.time])
  useEffect(()=>{
    if(!result)return
    if(result==='won')chime(5)
    else if(result==='land'||result==='flag')chime(1)
    else note(310,85,.27)
  },[result])
  useEffect(()=>{if(!busy)sent.current=false},[busy])
  function takeJump(x:number,y:number){
    if(!allowed||sent.current)return
    const move={player:turn,from:state.levels[turn],x:Math.max(0,Math.min(400,x)),y:Math.max(0,Math.min(620,y)),time}
    const levels=[...state.levels]
    levels[turn]=simulate(move,flight).s.level
    sent.current=true
    play({levels,moves:state.moves+1,last:move},turn===0?1:0)
  }
  const readyText=side===null?'Player '+(turn+1)+'’s turn':side===turn?'Your turn!':'Player '+(turn+1)+' is aiming…'
  const feedback=result==='won'?'To the top!':result==='flag'?'Flag reached!':result==='land'?'Nice jump!':result==='drone'?'Dodge the drone!':result==='spikes'?'Watch the spikes!':'So close!'
  return <div className="df-race" style={{background:'linear-gradient('+a+','+b+' 68%,'+c+')'}}>
    <div className="df-scoreboard">
      {[0,1].map(i=><div key={i} className={'df-racer df-racer'+i+(i===player?' df-active':'')}>
        <svg width="42" height="46" viewBox="-40 -57 70 66" aria-hidden="true"><Bot blue={i===1}/></svg>
        <div><b>{side===i?'You · P'+(i+1):'Player '+(i+1)}</b><span>{replay&&last&&last.player===i&&!result?last.from:state.levels[i]} / {top}</span>
          <div className="df-line"><i style={{width:(replay&&last&&last.player===i&&!result?last.from:state.levels[i])/top*100+'%'}}/></div>
        </div>
      </div>)}
    </div>
    <div className="df-space">
      <div className="df-board df-raceboard" role="button" tabIndex={allowed?0:-1} aria-disabled={!allowed} aria-label={readyText+' Jump to the next platform'}
        onPointerDown={e=>{
          if(!allowed||e.button!==0)return
          const r=e.currentTarget.getBoundingClientRect()
          takeJump((e.clientX-r.left)*400/r.width,(e.clientY-r.top)*620/r.height)
        }}
        onKeyDown={e=>{
          if((e.key==='Enter'||e.key===' ')&&!e.repeat&&allowed){e.preventDefault();takeJump(pad(s.level+1,s.time).x,390)}
        }}>
        <svg viewBox="0 0 400 620" width="400" height="620" role="img" aria-label="Two robots racing up the sky tower">
          <Backdrop zone={zone}/>
          <Tower s={s} fall={motion?.fall||0} blue={player===1}/>
          {rivalY>-30&&rivalY<650&&<g transform={'translate('+rivalX+' '+rivalY+') scale(.77)'}>
            <Bot blue={other===1}/>
            <rect x="-20" y="-81" width="40" height="22" rx="10" fill={other===0?'#b52b50':'#234da8'} stroke="white" strokeWidth="2"/>
            <text y="-65" textAnchor="middle" fill="white" fontSize="16" fontWeight="800">P{other+1}</text>
          </g>}
          {s.mode==='ready'&&!replay&&winner<0&&<g transform={'translate('+s.x+' 428)'}>
            <path d="M-11 -7H11L0 5Z" fill={player===0?'#ff536e':'#479aff'} stroke="white" strokeWidth="3"/>
          </g>}
          {result&&(result==='land'||result==='flag'||result==='won')&&Array.from({length:12},(_,i)=><g key={i} transform={'translate('+s.x+' '+(500+s.camera-s.y-25)+') rotate('+i*30+') translate(0 '+(-32-clock*38)+')'}><Star size={.4}/></g>)}
        </svg>
        <div className="df-race-label">{replay?'Player '+(player+1)+' jumps!':readyText}<small>{zones[zone]} · First to {top} wins</small></div>
        {allowed&&s.level===0&&<div className="df-tip" style={{left:pad(1,0).x/4+'%'}}>Tap here! ▼</div>}
        {replay&&result&&<strong className="df-banner">{feedback}</strong>}
        <div className="df-guide"><b>{replay?'One jump each · Take turns':allowed?'Tap the next platform to jump!':busy?'Getting ready…':'Watch the other climber!'}</b>
          <small>{allowed?(s.level===0?'Miss a jump? Keep your place!': 'Time your jump · Avoid spikes and drones'):'First robot to the trophy wins!'}</small>
        </div>
      </div>
    </div>
    {finished&&<section className="df-overlay"><div className="df-sheet">
      <svg width="165" height="100" viewBox="0 0 165 100" style={{width:165}} aria-hidden="true">
        <g transform="translate(85 87) scale(1.35)"><Bot flying blue={winner===1}/></g>
        <g transform="translate(25 42)"><Star/></g><g transform="translate(139 30)"><Star/></g>
      </svg>
      <h2>{side===winner?'You win!':'Player '+(winner+1)+' wins!'}</h2>
      <p>First to reach the top!<br/>Player 1: {state.levels[0]} · Player 2: {state.levels[1]}</p>
      {side===null||side===turn?<button disabled={busy} onClick={()=>play(initialRace(),0)}>Race again</button>:<p>Waiting for a rematch…</p>}
      <button onClick={menu}>Choose mode</button>
    </div></section>}
  </div>
}
