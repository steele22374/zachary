import {useEffect,useState} from 'react'
import {Icon} from '../../shared/Icons'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
import {note,chime,rumble} from '../../shared/audio'
import {Ball,Keeper,Pitch} from './Pitch'
import {board,kicks,scored,type Attempt} from './match'
import './soccer.css'

const lanes=['Left','Center','Right']
const flight=1250
type Phase='aim'|'ready'|'flying'|'result'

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
        <div className="bs-ball"><Ball/></div>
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
  const [target,setTarget]=useState(0)
  const [dive,setDive]=useState<number|null>(null)
  const history=phase==='result'?[...previous,{target,dive}]:previous
  const {halves,scores,kicker,over}=board(history)
  const finished=phase==='result'
  const flying=phase==='flying'
  const side=finished && history.length===kicks?0:kicker
  const humanKeep=duo || side===1
  const names=duo?['P1','P2']:['You','CPU']
  const halftime=finished && history.length===kicks
  const goal=finished && scored(history[history.length-1])
  const result=scores[0]===scores[1]?'Draw!':scores[0]>scores[1]?(duo?'P1 wins!':'You win!'):names[1]+' wins!'

  function shoot(zone:number){
    note(170,45,.18)
    setTarget(zone)
    setPhase('flying')
  }
  useEffect(()=>{
    if(!flying || humanKeep) return
    const timer=setTimeout(()=>setDive(Math.floor(Math.random()*3)),540)
    return ()=>clearTimeout(timer)
  },[flying,humanKeep])

  // The flight clock stays fixed when the keeper commits to a lane.
  useEffect(()=>{
    if(!flying) return
    const timer=setTimeout(()=>setPhase('result'),flight)
    return ()=>clearTimeout(timer)
  },[flying])
  useEffect(()=>{
    if(!finished) return
    const attempt={target,dive}
    if(scored(attempt)){rumble(.45,1600);chime(2)}
    else {note(240,75,.2);note(390,640,.13,.13)}
  },[finished,target,dive])

  function next(){
    setPrevious(over?[]:history)
    setDive(null)
    setPhase(!over && !duo && kicker===1?'ready':'aim')
  }
  const lane=target%3
  const keeperX=dive===null?0:dive-1
  const active=flying||finished
  const message=over?result:halftime?'Switch sides!':finished?(goal?'Goal!':'Saved!'):
    phase==='ready'?'You’re in goal!':flying?(humanKeep?(dive===null?'Dive now!':'Here it comes!'):'Watch the goalie!'):
    (duo?names[side]+' · ':'')+'Tap the net to shoot'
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
      {phase==='aim' && <div className="bs-aim">
        {Array.from({length:6},(_,i)=><button key={i} aria-label={'Shoot '+(i<3?'high ':'low ')+lanes[i%3]} onClick={()=>shoot(i)}><span/></button>)}
      </div>}
      <div key={previous.length} className="bs-ball" style={active?{
        left:50+(lane-1)*25+'%',top:target<3?'33%':'53%',
        transform:'rotate('+(lane===0?-540:540)+'deg) scale(.56)',transitionDuration:flight+'ms'
      }:undefined}><Ball/></div>
      {finished && <strong className="bs-banner">{goal?'★ GOAL! ★':'🧤 SAVED!'}</strong>}
    </div>
    <section className="bs-panel">
      <small>{over?'Full time':halftime?'Half time':'Kick '+(halves[side].length+(finished?0:1))+' / 5'} · ⚽ {names[side]}　🧤 {names[1-side]}</small>
      <h2 aria-live="polite">{message}</h2>
      {finished?<div className="bs-row">
        {over && <button onClick={exit}>Menu</button>}
        <button onClick={next}>{over?'Play again':halftime?(duo?'P2 kicks':'Be goalie'):'Next kick'} ➜</button>
      </div>:phase==='ready'?<>
        <div>Watch the ball, then tap a direction to dive.</div>
        <button onClick={()=>shoot(Math.floor(Math.random()*6))}>🧤 Ready!</button>
      </>:humanKeep?<>
        <div>{names[1-side]} · Block the shot while it flies</div>
        <div className="bs-row">{lanes.map((name,i)=><button key={name} disabled={!flying||dive!==null} aria-pressed={dive===i} onClick={()=>setDive(i)}>
          {['↙','↑','↘'][i]} {name}
        </button>)}</div>
      </>:<div>Pick a target to beat the keeper!</div>}
    </section>
  </div>
}
