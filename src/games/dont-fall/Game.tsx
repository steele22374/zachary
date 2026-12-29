import {useEffect,useRef,useState} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {Multiplayer} from '../../shared/Multiplayer'
import {Race,initialRace} from './Race'
import {Icon} from '../../shared/Icons'
import {chime,note,rumble} from '../../shared/audio'
import {deviceName} from '../../shared/Device'
import {frames,point,useDrag} from '../../engine/input'
import {advance,begin,checkpoint,flight,jump,laserDelay,pad,restart,restore,top,zones} from './climb'
import {Backdrop,Bot,skies,Star,Tower} from './Sky'
import './sky.css'

export function Cover(){
  return <svg viewBox="0 0 320 200" className="df-cover" aria-hidden="true">
    <rect width="320" height="200" fill="#3185ec"/>
    <g transform="translate(0 -72) scale(.8)"><Backdrop zone={2}/></g>
    <path d="M0 165L112 127L52 200H0ZM190 200L295 95L320 120V200Z" fill="#522bb7"/>
    <path d="M0 184H99M238 157H320" stroke="#161947" strokeWidth="25"/>
    <path d="M0 175H99M238 148H320" stroke="#65ffd3" strokeWidth="10"/>
    <g transform="translate(115 158) rotate(-12) scale(1.72)"><Bot flying/></g>
    <g transform="translate(205 119) rotate(14) scale(1.72)"><Bot flying blue/></g>
    <g transform="translate(281 140)" stroke="#191c4f" strokeWidth="3" strokeLinejoin="round">
      <path d="M0 4V-65"/><path d="M0 -65H32L24 -52L32 -39H0Z" fill="#ffda33"/>
      <path d="M5 -61H13V-53H5ZM13 -53H21V-45H13Z" fill="#191c4f" stroke="none"/>
    </g>
    <g transform="translate(246 58) scale(1.4)"><Star/></g>
    <g transform="translate(50 103)"><Star/></g>
  </svg>
}
type Spark={x:number,y:number,vx:number,vy:number,age:number,color:string}
function confetti(x:number,amount:number){
  return Array.from({length:amount},(_,i)=>({
    x,y:500,vx:(Math.random()-.5)*410,vy:-110-Math.random()*Math.min(720,amount*16),age:0,
    color:['#ffe050','#ff516a','#74fff1','#fff','#95ff69'][i%5]
  }))
}
function load(key:string){
  try{return restore(localStorage.getItem(key))}catch{return restore(null)}
}
export function Game(controls:GameControls){
  const [mode,setMode]=useState<'menu'|'solo'|'race'>('menu')
  const menu=()=>setMode('menu')
  if(mode==='solo')return <Solo {...controls} menu={menu}/>
  return <main className="df-game df-select">
    <header>
      <a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>Don’t Fall</h1>
      {mode==='race'&&<button className="df-modes" onClick={menu}>Modes</button>}
      <SoundButton {...controls}/>
    </header>
    {mode==='menu'?<div className="df-choose">
      <div className="df-sheet df-choice">
        <div className="df-picture"><Cover/></div>
        <h2>How will you climb?</h2>
        <button onClick={()=>setMode('solo')}>Solo<small>Climb at your own pace and collect stars</small></button>
        <button onClick={()=>setMode('race')}>Two Players<small>First to the top wins! · Online or together</small></button>
      </div>
    </div>:<div className="df-match">
      <Multiplayer initial={initialRace}>{({state,side,turn,busy,play})=><Race state={state} side={side} turn={turn} busy={busy} play={(next,nextTurn)=>{void play(next,nextTurn)}} menu={menu}/>}</Multiplayer>
    </div>}
  </main>
}
function Solo({menu,...controls}:GameControls&{menu:()=>void}){
  const [key]=useState(()=>'dont-fall-v1-'+deviceName())
  const [s]=useState(()=>begin(load(key)))
  const [,draw]=useState(0)
  const paused=useRef(false)
  const fall=useRef(0)
  const banner=useRef({text:'',until:0})
  const sparks=useRef<Spark[]>([])
  const held=useRef(new Set<string>())
  const ready=s.mode==='ready'
  const won=s.mode==='won'
  const zone=Math.min(5,Math.floor(s.level/5))
  const [a,b,c]=skies[zone]
  function save(){
    try{
      if(s.mode==='won')localStorage.removeItem(key)
      else localStorage.setItem(key,JSON.stringify({flag:checkpoint(s.level),stars:s.stars}))
    }catch{/* Checkpoints still work during play. */}
  }
  function pause(value:boolean){
    paused.current=value
    held.current.clear()
    draw(v=>v+1)
  }
  function reset(all=false){
    if(all)Object.assign(s,begin({flag:0,stars:[]}))
    else restart(s)
    banner.current={text:'',until:0}
    fall.current=0;sparks.current=[]
    pause(false);save()
  }
  function launch(x:number,y?:number){
    if(paused.current||s.mode!=='ready')return
    jump(s,x,y)
    note(235,870,.18,.01,.06,'triangle')
    sparks.current.push(...confetti(s.x,7))
  }
  const drag=useDrag(!paused.current&&!won,e=>{
    const {x,y}=point(e,400,620)
    if(e.type==='pointerdown')launch(x,y)
    else if(s.mode==='jump'){
      const reach=(flight-s.air)*440
      s.aim=Math.max(s.x-reach,Math.min(s.x+reach,x))
    }
  })

  useEffect(()=>{
    function keyDown(e:KeyboardEvent){
      if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
      if(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]'))return
      if(e.code==='KeyP'&&!e.repeat&&s.mode!=='won'){pause(!paused.current);return}
      if(paused.current||s.mode==='won')return
      if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
        e.preventDefault()
        held.current.add(e.code)
      }
      if(['Space','ArrowUp','KeyW'].includes(e.code)){
        if(e.code==='Space'&&e.target instanceof HTMLButtonElement)return
        e.preventDefault()
        if(!e.repeat)launch(pad(s.level+1,s.time).x)
      }
    }
    function keyUp(e:KeyboardEvent){held.current.delete(e.code)}
    function hide(){if(document.hidden&&s.mode!=='won')pause(true)}
    function blur(){held.current.clear()}
    window.addEventListener('blur',blur)
    window.addEventListener('keydown',keyDown)
    window.addEventListener('keyup',keyUp)
    document.addEventListener('visibilitychange',hide)
    let last=performance.now()
    const stop=frames(ms=>{
      const now=performance.now()
      const elapsed=(now-last)/1000
      last=now
      if(paused.current||!ms)return true
      if(s.mode==='won'&&!sparks.current.length)return true
      const secs=ms/1000
      if(s.mode==='oops'){
        fall.current+=secs
        if(fall.current>.88){
          const zapped=s.idle>laserDelay
          reset()
          // An unattended game should only cost one penalty.
          if(zapped)pause(true)
        }
      }else{
        const keys=held.current
        const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
        const ticks=Math.ceil(secs*120)
        for(let i=0;i<ticks;i++){
          if(dir&&s.mode==='jump')s.aim=Math.min(390,Math.max(10,s.x+dir*355*(flight-s.air)))
          const before=s.stars.length
          const event=advance(s,secs/ticks,elapsed/ticks)
          if(!event)continue
          if(event==='miss'||event==='drone'||event==='spikes'||event==='laser'){
            const message={miss:'Try again!',drone:'Dodge the drone!',spikes:'Watch the spikes!',laser:'Zapped!'}[event]
            const lost=before-s.stars.length
            banner.current={text:message+(lost?'  −'+lost+' ★':''),until:Infinity}
            if(event==='laser')note(1600,80,.35,.01,.07,'sawtooth')
            else note(310,75,.34)
            rumble(.14,650)
            save()
            break
          }
          const star=s.stars.length>before
          sparks.current.push(...confetti(s.x,event==='land'?(star?17:8):72))
          if(event!=='land'){
            banner.current={text:'Checkpoint '+s.level/5+' saved!',until:s.time+1.2}
            chime(3)
          }else if(star)chime(1)
          else note(240,430,.08)
          save()
          break
        }
      }
      sparks.current=sparks.current.filter(p=>{
        p.x+=p.vx*secs;p.y+=p.vy*secs;p.vy+=800*secs;p.age+=secs
        return p.age<1.9&&p.y<640
      })
      draw(v=>v+1)
      return true
    })
    return ()=>{
      stop();held.current.clear()
      window.removeEventListener('blur',blur)
      window.removeEventListener('keydown',keyDown)
      window.removeEventListener('keyup',keyUp)
      document.removeEventListener('visibilitychange',hide)
    }
  },[s,key])
  const next=s.level+1
  return <main className="df-game" style={{background:'linear-gradient('+a+','+b+' 68%,'+c+')'}}>
    <header>
      <a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>Don’t Fall</h1>
      <div className="df-counter"><span>★</span> {s.stars.length}</div>
      <button className="circle" aria-label="Pause" disabled={won} onClick={()=>pause(true)}>Ⅱ</button>
      <SoundButton {...controls}/>
    </header>
    <div className="df-space"><div className="df-board" {...drag}>
      <svg viewBox="0 0 400 620" aria-label="Sky tower" role="img">
        <Backdrop zone={zone}/>
        <Tower s={s} fall={fall.current}/>
        {sparks.current.map((p,i)=><rect key={i} x={p.x} y={p.y} width="5" height="9" rx="1" transform={'rotate('+p.age*440+' '+p.x+' '+p.y+')'} fill={p.color}/>)}
      </svg>
      <div className="df-track">
        <div><strong>{zones[zone]}</strong> <span>{s.level} / {top}</span></div>
        <div className="df-line"><i style={{width:s.level/top*100+'%'}}/></div>
      </div>
      {ready&&s.level===0&&<div className="df-tip" style={{left:pad(1,0).x/4+'%'}}>Tap here! ▼</div>}
      {!won&&banner.current.until>s.time&&<strong className="df-banner">{banner.current.text}</strong>}
      {!won&&<div className="df-guide">
        <b>{s.level===0?'Tap the next platform to jump!':s.level===3?'Land away from the red spikes!':s.level===5?'Aim ahead of orange moving platforms!':s.level===7?'Wait for the drone to pass!':'Aim for the stars · Avoid red!'}</b>
        <small>{ready?'⚡ Laser in '+Math.ceil(laserDelay-s.idle)+'s · Tap higher for a taller jump':'Drag to steer · Space to jump · ← → to steer'}</small>
      </div>}
    </div></div>
    {(paused.current||won)&&<section className="df-overlay">
      <div className="df-sheet">
        <div className="df-medal">{won?'🏆':'🚩'}</div>
        <h2>{won?'You made it!':'Paused'}</h2>
        <p>{won?'30 jumps · '+s.stars.length+' of 30 stars':'Jump '+next+' · '+zones[zone]}</p>
        {!won&&<><button onClick={e=>{e.currentTarget.blur();pause(false)}}>Resume</button>
          <button onClick={e=>{e.currentTarget.blur();reset()}}>Retry from {checkpoint(s.level)?'flag '+checkpoint(s.level)/5:'start'}</button></>}
        {(won||s.level>=5)&&<button onClick={e=>{e.currentTarget.blur();reset(true)}}>{won?'Climb again':'Start over'}</button>}
        <button onClick={menu}>Choose mode</button>
      </div>
    </section>}
  </main>
}
