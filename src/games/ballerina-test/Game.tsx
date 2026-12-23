import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import { note } from '../../shared/audio'
import type { GameControls } from '../../shared/types'
import { DressingRoom } from './DressingRoom'
import { Dancer, costume } from './Dancer'
import { Multiplayer, type Match } from '../../shared/Multiplayer'
import { opening, perform, dancer, type Ballet, type Action } from './round'
import { starter, moves, position, judge, goal } from './dance'
import './ballet.css'

function Theatre({spot}:{spot?:number}){
  return <svg className="bt-set" viewBox="0 0 800 340" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({length:51},(_,i)=><path key={i} transform={`translate(${(i*137)%800} ${(i*i*17)%272}) scale(${.4+i%4*.26})`}
      fill={i%2?'#ffe198':'#fff'} d="M0 -8Q1 0 6 0Q1 1 0 8Q-1 1 -6 0Q-1 0 0 -8"/>)}
    <path fill="#ffd2ae" d="M0 272H800V340H0Z"/>
    <path stroke="#e69381" strokeWidth="2" d="M0 287H800M0 310H800M0 337H800M400 272V340M200 272L130 340M600 272L670 340M310 272L280 340M490 272L520 340"/>
    {[0,1].map(i=><g key={i} transform={i?'translate(800 0) scale(-1 1)':''}>
      {spot===i&&<path fill="#fff7cb" opacity=".27" d="M284 0H352L304 298H80Z"/>}
      <path fill="#a61559" stroke="#ffcc68" strokeWidth="6" d="M-6 -6H189Q154 134 56 183Q91 219 107 308Q45 338 -6 310Z"/>
      <path fill="#ed3972" d="M-2 0H140Q121 109 43 184Q71 216 73 314L-2 311Z"/>
      <path fill="none" stroke="#bd195d" strokeWidth="15" d="M83 0Q80 131 23 184Q42 217 33 315"/>
      <path d="M0 196L60 178" stroke="#ffcd62" strokeWidth="15"/>
      <path d="M0 0Q90 127 256 23Q336 79 405 35V-4H0" fill="#dc2362" stroke="#ffcd62" strokeWidth="5"/>
      <path d="M0 0Q126 76 255 0Q325 43 404 0" fill="#fd5681"/>
      <path d="M259 26V71" stroke="#ffdf80" strokeWidth="3"/>
      <path d="M259 56L264 67 276 68 267 76 270 88 259 82 248 88 251 76 242 68 254 67Z" fill="#ffdb65"/>
    </g>)}
  </svg>
}

export function Cover(){
  return <div className="bt-cover"><Theatre/>
    <svg viewBox="0 0 450 210" aria-hidden="true">
      <g transform="translate(146 30) scale(1.06)"><Dancer pose={0} player={0}/></g>
      <g transform="translate(280 12)"><Dancer pose={1} player={1}/></g>
    </svg>
  </div>
}

export function Game(props:GameControls){
  return <main className="bt">
    <header>
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>The Ballerina Test <small>by Rose</small></h1>
      <SoundButton {...props}/>
    </header>
    <Multiplayer initial={opening} art={<div className="bt-poster"><Cover/></div>}>
      {match=><Dance {...match}/>}
    </Multiplayer>
  </main>
}

function Dance({state,side,busy,act}:Match<Ballet>){
  const {stars,round,turn,cue,taps,labels,looks,ready}=state
  const [edit,setEdit]=useState<number|null>(null)
  const [look,setLook]=useState(costume(0))
  const [label,setLabel]=useState('')
  const [frozen,freeze]=useState<number|null>(null)
  const first=starter(round)
  const player=dancer(state)
  const mine=side===null||side===player
  const names=labels.map((name,i)=>name||'Player '+(i+1))
  const setup=side===null?ready.indexOf(false):ready[side]?-1:side
  const room=edit??(setup===-1?null:setup)
  const dressed=ready.every(Boolean)
  function submit(action:Action,i=side??player){
    return act(action,side===null?perform(state,i,action,true):null)
  }
  function dress(i:number){
    setLabel(labels[i])
    setLook(looks[i])
    setEdit(i)
  }
  const scores=taps.map(tap=>tap?.score??0)
  const poses=taps.map(tap=>tap?.pose)
  const marker=useRef<HTMLDivElement>(null)
  const shown=useRef(0)
  const held=useRef<number|null>(null)
  const waiting=taps[player]!==null
  const complete=turn===1&&waiting
  const over=stars.includes(goal)

  useEffect(()=>{
    if(waiting||room!==null||!dressed||frozen!==null)return
    held.current=null
    let last=performance.now()
    let elapsed=0
    let frame:number
    function swing(){
      const now=performance.now()
      if(held.current===null)elapsed+=now-last
      last=now
      shown.current=position(elapsed,round)
      if(marker.current)marker.current.style.left=shown.current+'%'
      frame=requestAnimationFrame(swing)
    }
    swing()
    return ()=>cancelAnimationFrame(frame)
  },[round,player,waiting,room,dressed,frozen])

  async function dance(index:number){
    if(waiting||busy||!mine||frozen!==null)return
    const mark=shown.current
    freeze(mark)
    const score=judge(index,cue,mark)
    const sent=await submit({kind:'dance',pose:index,mark})
    freeze(null)
    if(sent){
      const notes=score===0?[330,294]:score>=80?[523,659,784,1047]:[523,659,784]
      notes.forEach((hz,i)=>note(hz,hz,.45,i*.11))
    }
  }

  const next=complete?player:1-first
  const canContinue=side===null||(over?!state.again[side]:side===next)
  const best=scores[0]===scores[1]?-1:scores[0]>scores[1]?0:1
  const spot=waiting?undefined:player
  const winners=names.filter((_,i)=>over?stars[i]===goal:scores[i]>0&&scores[i]===Math.max(...scores))
  const result=over?stars[0]===stars[1]?'You both win!':`${names[stars.indexOf(goal)]} wins!`:
    best>=0?`${names[best]} earns a star!`:scores[0]?'A star each!':'Both missed! Try again.'
  if(room!==null)return <DressingRoom key={room} player={room} name={label} look={edit===null?costume(room):look}
    editing={dressed||side!==null} rename={setLabel} change={value=>{setEdit(room);setLook(value)}}
    back={()=>dress(0)} done={async()=>{
      if(!busy&&await submit({kind:'dress',label,look:edit===null?costume(room):look},room)){
        setEdit(null)
        setLabel('')
      }
    }}/>
  if(!dressed)return <div className="bt-wait">
    <svg viewBox="-70 -6 140 210"><Dancer player={side??0} look={looks[side??0]}/></svg>
    <h2>Ready, {names[side??0]}!</h2>
    <p>Waiting for your partner to dress up…</p>
  </div>
  return <>
    <div className="bt-score">
      {stars.map((count,i)=><div key={i} className={spot===i?'bt-active':''}>
        <span aria-label={count+' stars'}>{Array.from({length:goal},(_,j)=><span key={j} style={{color:j<count?'#ffcf38':'#fff'}} >★</span>)}</span>
        <button className="bt-edit" aria-label={`Dress up ${names[i]}`} disabled={busy||side!==null&&side!==i} onClick={()=>dress(i)}>{names[i]}{(side===null||side===i)&&' ✎'}</button>
      </div>)}
      <div>Round {round}<small>First to {goal} ★</small></div>
    </div>
    <div className="bt-stage">
      <Theatre spot={spot}/>
      {stars.map((_,i)=><div key={i} className={'bt-doll bt-side'+i+(spot===i?' lit':'')}>
        <div className="bt-name">{names[i]}</div>
        <svg viewBox="-76 -15 152 213" aria-hidden="true">
          <g key={poses[i]??'idle'} className={'bt-pose'+(poses[i]??'Idle')}>
            <Dancer player={i} look={looks[i]} pose={poses[i]}/>
          </g>
        </svg>
      </div>)}
      {complete&&winners.length?<div className="bt-cue bt-winner">
        <Icon name="star"/>
        {winners.map((name,i)=><div key={i}>{name}</div>)}
      </div>:<div className="bt-cue">
        <span>Match</span>
        <svg viewBox="-78 -5 156 200" aria-hidden="true"><Dancer player={player} look={looks[player]} pose={cue}/></svg>
        {moves[cue]}
      </div>}
    </div>
    <section className="bt-controls">
      <div className="bt-message" aria-live="polite">
        {complete?result:waiting?scores[first]? `${names[first]} scored ${scores[first]} / 100!`:'Oops! Different move':
          !mine?`${names[player]} is dancing…`:`${names[player]} • Tap ${moves[cue]} on the star!`}
      </div>
      <div className="bt-track" aria-hidden="true">
        {turn===1&&taps[first]&&<span className="bt-ghost" style={{left:taps[first].mark+'%',background:first?'#9eeff6':'#ffb8d2'}}/>}
        <div ref={marker} style={waiting||frozen!==null?{left:(taps[player]?.mark??frozen)+"%"}:undefined}/>
      </div>
      {!waiting?<div className="bt-choices">
        {moves.map((name,i)=><button key={name} disabled={!mine||busy||frozen!==null} onPointerDown={e=>{
          // Freeze immediately, but keep the button mounted until the tap finishes.
          if(!e.isPrimary||e.button!==0||held.current!==null)return
          held.current=e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
        }} onLostPointerCapture={e=>{
          if(held.current===e.pointerId)held.current=null
        }} onClick={()=>dance(i)}>
          <svg viewBox="-80 -4 160 204" aria-hidden="true"><Dancer player={player} look={looks[player]} pose={i}/></svg>
          {name}
        </button>)}
      </div>:<div className="bt-next">
        <div>{taps.map((tap,i)=>tap&&<span key={i}>{names[i]} · {moves[tap.pose]} · {tap.score}</span>)}</div>
        {canContinue?<button disabled={busy} onClick={()=>submit({kind:'next'},next)}>{over?'Play again':complete?'Next round':`${names[1-first]} ready`} ▶</button>:<strong>Waiting for {names[1-(side??0)]}…</strong>}
      </div>}
    </section>
  </>
}
