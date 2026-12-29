import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Icon} from '../../shared/Icons'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
import {note,chime,rumble} from '../../shared/audio'
import {frames} from '../../engine/input'
import {banner,board,paint,pilot,snack} from './art'
import {crew,districts,dirs,aim,start,steer,tick,W,H,type Run,type Cue} from './run'
import './run.css'

function Marquee({hero,still=false}:{hero:number,still?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const c=ref.current!.getContext('2d')!
    banner(c,1,hero)
    if(still)return
    let t=0
    return frames(ms=>{t+=ms/1000;banner(c,t,hero);return true})
  },[hero,still])
  return <canvas className="mr-sky" ref={ref} width="800" height="335" aria-hidden="true"/>
}
export function Cover(){return <Marquee hero={0} still/>}
function Badge({hero,food=false}:{hero:number,food?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const c=ref.current!.getContext('2d')!
    c.resetTransform();c.clearRect(0,0,160,160);c.translate(80,food?80:94)
    c.scale(food?3:2,food?3:2);c.lineJoin='round'
    if(food)snack(c,hero)
    else pilot(c,hero,0)
  },[hero,food])
  return <canvas width="160" height="160" ref={ref} aria-hidden="true"/>
}
function sound(cue:Cue){
  switch(cue){
    case 'berry':note(700,1120,.09,0,.045);break
    case 'boost':note(240,1350,.29);chime(1,.16);break
    case 'pop':note(440,1700,.15);break
    case 'bump':rumble(.2,510);note(285,66,.32);break
    case 'open':case 'clear':chime(2);break
  }
}

export function Game(controls:GameControls){
  const [hero,choose]=useState(0)
  const [run,launch]=useState<Run>()
  return <main className="mr">
    <header>
      <a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>MOONBERRY <em>RUN</em></h1>
      <SoundButton {...controls}/>
    </header>
    {run?<Race run={run} launch={launch}/>:<section className="mr-select">
      <div className="mr-preview"><Marquee hero={hero}/><b>By Dad</b></div>
      <h2>Pick your pilot</h2>
      <div className="mr-crew">
        {crew.map(([name,animal],i)=><button key={name} aria-label={name+' the '+animal} aria-pressed={hero===i} onClick={()=>{choose(i);note(330+i*70,650+i*70,.12)}}>
          <Badge hero={i}/>{name}
        </button>)}
      </div>
      <div className="mr-fuel"><Badge hero={hero} food/><strong>{crew[hero][2]}</strong> boosts your shield & magnet</div>
      <button className="mr-action" onClick={()=>{chime(1);launch(start(hero))}}>▶ Start run</button>
    </section>}
  </main>
}

const arrows=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
function Race({run:s,launch}:{run:Run,launch:(next?:Run)=>void}){
  const ref=useRef<HTMLCanvasElement>(null)
  const drag=useRef<{x:number,y:number,id:number}|null>(null)
  const [,refresh]=useState(0)
  const update=()=>refresh(n=>n+1)
  const {phase,level,hero}=s
  const playing=phase==='play'||phase==='ready'
  function pause(){
    if(s.phase==='play')s.phase='pause'
    else if(s.phase==='pause')s.phase='play'
    update()
  }
  useEffect(()=>{
    const c=ref.current!.getContext('2d')!
    const background=document.createElement('canvas')
    background.width=780;background.height=660
    board(background.getContext('2d')!,s)
    let t=0,elapsed=0,last=''
    function key(e:KeyboardEvent){
      const i=arrows.indexOf(e.key)
      if(i>=0){e.preventDefault();if(!e.repeat)steer(s,dirs[i])}
      if(e.key==='Escape'&&!e.repeat)pause()
    }
    function hide(){if(document.hidden&&s.phase==='play')pause()}
    window.addEventListener('keydown',key)
    document.addEventListener('visibilitychange',hide)
    const stop=frames(ms=>{
      if(s.phase!=='pause')t+=ms/1000
      elapsed+=ms
      while(elapsed>=1000/120){
        tick(s,1/120,sound)
        elapsed-=1000/120
      }
      c.drawImage(background,0,0)
      paint(c,s,t)
      const status=[s.phase,s.points,s.lives,Math.ceil(s.power)].join('/')
      if(last!==status){last=status;update()}
      return true
    })
    return ()=>{
      stop();window.removeEventListener('keydown',key)
      document.removeEventListener('visibilitychange',hide)
      if(s.phase==='play')s.phase='pause'
    }
  },[s])
  function move(e:PointerEvent<HTMLCanvasElement>,end=false){
    const a=drag.current
    if(!a||a.id!==e.pointerId)return
    const dx=e.clientX-a.x,dy=e.clientY-a.y
    if(Math.hypot(dx,dy)>12){
      steer(s,Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*W)
      drag.current=null
    }else if(end){
      const box=e.currentTarget.getBoundingClientRect()
      aim(s,(e.clientX-box.left)*W/box.width-.5,(e.clientY-box.top)*H/box.height-.5)
      drag.current=null
    }
  }
  return <section className="mr-race">
    <div className="mr-hud">
      <span>♥ {s.lives}</span><b>★ {s.points}</b><span>{s.total-s.berries.size}/{s.total} 🫐</span>
      <button aria-label="Pause" disabled={phase!=='play'} onClick={pause}>Ⅱ</button>
    </div>
    <div className="mr-field">
      <canvas width="780" height="660" ref={ref} aria-label="Tap a path to run there, swipe or use arrow keys"
        onPointerDown={e=>{
          if(!playing||!e.isPrimary)return
          drag.current={x:e.clientX,y:e.clientY,id:e.pointerId}
          e.currentTarget.setPointerCapture(e.pointerId)
        }} onPointerMove={e=>move(e)} onPointerUp={e=>move(e,true)} onPointerCancel={()=>{drag.current=null}}/>
      {!playing&&<div className="mr-modal">
        <h2>{phase==='pause'?'Paused':phase==='clear'?'District clear!':phase==='lost'?'Try again!':'All six lit up!'}</h2>
        <b>★ {s.points}</b>
        <button className="mr-action" onClick={()=>{
          if(phase==='pause')pause()
          else if(phase==='clear')launch(start(hero,level+1,s.points,Math.min(5,s.lives+1)))
          else launch(start(hero))
        }}>{phase==='pause'?'▶ Resume':phase==='clear'?'Next district ➜':'↻ Play again'}</button>
        <button onClick={()=>launch()}>Pick another pilot</button>
      </div>}
    </div>
    <div className="mr-panel">
      <strong>{level+1}/6 · {districts[level]}</strong>
      <div aria-live="polite">{!s.berries.size?'✿ Return to the glowing flower!':phase==='ready'?'Tap a path or swipe to run':s.power?'⚡ Shield + magnet · '+Math.ceil(s.power)+'s':'Collect berries, dodge ghosts!'}</div>
      <div className="mr-pad">{dirs.map((d,i)=><button key={d} disabled={!playing} aria-label={arrows[i].slice(5)} onClick={()=>steer(s,d)}>{['↑','←','↓','→'][i]}</button>)}</div>
    </div>
  </section>
}
