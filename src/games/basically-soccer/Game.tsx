import {useEffect,useState} from 'react'
import {Icon} from '../../shared/Icons'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
import {note,chime,rumble} from '../../shared/audio'
import {Aim,Flight} from './ShotView'
import {Ball,Keeper,Pitch,Striker} from './Pitch'
import {board,kicks,scored,type Attempt,initial,windup,duration,outcome,computerShot,type Shot} from './match'
import './soccer.css'

const lanes=['Left','Center','Right']
type Phase='aim'|'ready'|'windup'|'flying'|'result'

export function Cover(){
  return <div className="bs-cover"><Pitch/><div><Keeper/></div><div><Ball/></div></div>
}

export function Game(controls:GameControls){
  const [players,setPlayers]=useState(0)
  return <main className="bs">
    <header>
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>Basically <em>Soccer</em></h1>
      <SoundButton {...controls}/>
    </header>
    {players?<Match duo={players===2} exit={()=>setPlayers(0)}/>:<div className="bs-layout">
      <div className="bs-field">
        <Pitch/>
        <div className="bs-cat"><Keeper/></div>
        <div className="bs-player"><Striker/></div>
        <Flight shot={initial} active={false} finished={false} saved={false}/>
        <strong className="bs-banner">★ By Becca ★</strong>
      </div>
      <section className="bs-panel">
        <h2>5 kicks each!</h2>
        <div>Shoot first, then switch sides and defend.</div>
        <div className="bs-row">
          <button onClick={()=>setPlayers(1)}>⚽ Solo</button>
          <button onClick={()=>setPlayers(2)}>🤝 2 players</button>
        </div>
      </section>
    </div>}
  </main>
}

function Match({duo,exit}:{duo:boolean,exit:()=>void}){
  const [previous,setPrevious]=useState<Attempt[]>([])
  const [phase,setPhase]=useState<Phase>('aim')
  const [shot,setShot]=useState(initial)
  const [dive,setDive]=useState<number|null>(null)
  const attempt=outcome(shot,dive)
  const {target,miss}=attempt
  const history=phase==='result'?[...previous,attempt]:previous
  const {halves,scores,kicker,over}=board(history)
  const finished=phase==='result'
  const flying=phase==='flying'
  const side=finished && history.length===kicks?0:kicker
  const humanKeep=duo || side===1
  const names=duo?['P1','P2']:['You','CPU']
  const halftime=finished && history.length===kicks
  const goal=finished && scored(history[history.length-1])
  const result=scores[0]===scores[1]?'Draw!':scores[0]>scores[1]?(duo?'P1 wins!':'You win!'):names[1]+' wins!'

  function shoot(selection:Shot){
    setShot(selection)
    note(140,320,.16)
    setPhase('windup')
  }
  useEffect(()=>{
    if(phase!=='windup')return
    const timer=setTimeout(()=>{
      note(190,40,.2)
      rumble(.12,800)
      setPhase('flying')
    },windup)
    return ()=>clearTimeout(timer)
  },[phase])
  useEffect(()=>{
    if(!flying || humanKeep) return
    // A slower, straighter ball gives the computer more time to read it.
    const read=.8-.005*shot.power-.12*Math.abs(shot.spin)
    const guess=Math.random()<read?target%3:(target+1+Math.floor(Math.random()*2))%3
    const timer=setTimeout(()=>setDive(guess),duration(shot)*.48)
    return ()=>clearTimeout(timer)
  },[flying,humanKeep,shot,target])

  useEffect(()=>{
    if(!flying) return
    const timer=setTimeout(()=>setPhase('result'),duration(shot))
    return ()=>clearTimeout(timer)
  },[flying,shot])
  useEffect(()=>{
    if(!finished) return
    if(goal){rumble(.45,1600);chime(2)}
    else if(miss) note(500,120,.35)
    else {note(240,75,.2);note(390,640,.13,.13)}
  },[finished,goal,miss])

  function next(){
    setPrevious(over?[]:history)
    setDive(null)
    setShot(initial)
    setPhase(!over && !duo && kicker===1?'ready':'aim')
  }
  const lane=target%3
  const keeperX=dive===null?0:dive-1
  const message=over?result:halftime?'Switch sides!':finished?(miss?'Over the bar!':goal?'Goal!':'Saved!'):
    phase==='ready'?'You’re in goal!':phase==='windup'?'Here we go!':flying?(humanKeep?(dive===null?'Dive now!':'Here it comes!'):'Watch the goalie!'):
    (duo?names[side]+' · ':'')+'Tap anywhere on the net to shoot!' 
  return <div className="bs-layout">
    <div className="bs-field">
      <Pitch/>
      <div className="bs-score">
        {names.map((name,i)=><div key={name}>
          {name} <b>{scores[i]}</b>
          {Array.from({length:kicks},(_,j)=><i key={j}>{halves[i][j]?(scored(halves[i][j])?'●':'×'):''}</i>)}
        </div>)}
      </div>
      <div className="bs-cat" style={{left:50+keeperX*21+'%',top:dive===null?'48%':(dive===lane && target<3?'37%':'50%'),transform:'rotate('+keeperX*58+'deg)'}}>
        <Keeper blue={side===1}/>
      </div>
      <div className={'bs-player '+(phase==='windup'||flying?'bs-kick':'')}><Striker pink={side===1}/></div>
      {phase==='aim' && <Aim shot={shot} change={setShot} shoot={shoot}/>} 
      <Flight key={previous.length} shot={shot} active={flying} finished={finished} saved={!goal&&!miss}/>
      {finished && <strong className="bs-banner">{miss?'↑ TOO HIGH!':goal?'★ GOAL! ★':'🧤 SAVED!'}</strong>}
    </div>
    <section className="bs-panel">
      <small>{over?'Full time':halftime?'Half time':'Kick '+(halves[side].length+(finished?0:1))+' / 5'} · ⚽ {names[side]}　🧤 {names[1-side]}</small>
      <h2 aria-live="polite">{message}</h2>
      {finished?<div className="bs-row">
        {over && <button onClick={exit}>Menu</button>}
        <button onClick={next}>{over?'Play again':halftime?(duo?'P2 kicks':'Be goalie'):'Next kick'} ➜</button>
      </div>:phase==='ready'?<>
        <div>Watch the ball, then tap a direction to dive.</div>
        <button onClick={()=>shoot(computerShot())}>🧤 Ready!</button>
      </>:<>
        {(duo||side===0) && <fieldset disabled={phase!=='aim'} className="bs-controls">
          <label>⚡ {shot.power}%
            <input type="range" aria-label="Kick power" min="25" max="100" value={shot.power}
              onChange={e=>setShot({...shot,power:Number(e.target.value)})}/>
          </label>
          <div className="bs-row">
            {['↶','↑','↷'].map((icon,i)=><button key={icon} aria-label={['Curl left','Straight','Curl right'][i]}
              aria-pressed={shot.spin===i-1} onClick={()=>setShot({...shot,spin:i-1})}>{icon}</button>)}
            <button onClick={()=>shoot(shot)}>⚽ Kick!</button>
          </div>
        </fieldset>}
        {humanKeep && <>
        <div>🧤 {names[1-side]} · Dive when the ball flies</div>
        <div className="bs-row">{lanes.map((name,i)=><button key={name} disabled={!flying||dive!==null} aria-pressed={dive===i} onClick={()=>setDive(i)}>
          {['↙','↑','↘'][i]} {name}
        </button>)}</div>
        </>}
      </>}
    </section>
  </div>
}
