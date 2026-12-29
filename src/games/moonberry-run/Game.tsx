import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {Icon} from '../../shared/Icons'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
import {note,chime,rumble} from '../../shared/audio'
import {frames} from '../../engine/input'
import {banner,board,paint,runner,snack,cell} from './art'
import {thumbSlice,binary,waking,crew,districts,dirs,direction,start,steer,release,tick,W,H,type Run,type Cue} from './run'
import './run.css'

const paths={
  play:'M6 3L21 12L6 21Z',
  pause:'M5 4H10V20H5ZM14 4H19V20H14Z',
  heart:'M12 21C-9 8 6 -2 12 6C18 -2 33 8 12 21Z',
  pad:'M3 15L12 6L21 15L18 18L12 12L6 18Z',
  again:'M3 3L7 6A10 10 0 1 1 3 15H7A6 6 0 1 0 10 9L13 12H3Z',
  star:'M12 2L15 9L23 10L17 15L19 22L12 18L5 22L7 15L1 10L9 9Z'
}
function Glyph({name,angle=0}:{name:keyof typeof paths,angle?:number}){
  return <svg className="mr-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path transform={'rotate('+angle+' 12 12)'} d={paths[name]} fill="currentColor" stroke="currentColor" strokeLinejoin="round"/>
  </svg>
}
function Register({label,value,bits}:{label:string,value:number,bits:number}){
  const digits=binary(value,bits)
  return <div className="mr-register" title={digits}>
    {label} {value}
    <div aria-hidden="true">{[...digits].map((digit,i)=><i key={i} data-bit={digit}/>)}</div>
  </div>
}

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
    else runner(c,hero,0)
  },[hero,food])
  return <canvas width="160" height="160" ref={ref} aria-hidden="true"/>
}
function sound(cue:Cue){
  switch(cue){
    case 'chip':note(700,1120,.09,0,.045);break
    case 'boost':note(240,1350,.29);chime(1,.16);break
    case 'pop':note(440,1700,.15);break
    case 'bump':rumble(.2,510);note(285,66,.32);break
    case 'clear':chime(2);break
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
      <h2>Pick your runner</h2>
      <div className="mr-crew">
        {crew.map(([name,animal],i)=><button key={name} aria-label={name+' the '+animal} aria-pressed={hero===i} onClick={()=>{choose(i);note(330+i*70,650+i*70,.12)}}>
          <Badge hero={i}/>{name}
        </button>)}
      </div>
      <div className="mr-fuel"><Badge hero={hero} food/><strong>{crew[hero][2]}</strong> bonus at halfway (+150)</div>
      <button className="mr-action" onClick={()=>{chime(1);launch(start(hero))}}><Glyph name="play"/> Start run</button>
    </section>}
  </main>
}

const arrows=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
function Thumbstick({run:s}:{run:Run}){
  const knob=useRef<HTMLSpanElement>(null)
  const held=useRef<number|null>(null)
  const lastSlice=useRef(-1)
  function move(e:PointerEvent<HTMLDivElement>){
    if(held.current!==e.pointerId)return
    const r=e.currentTarget.getBoundingClientRect()
    const dx=(e.clientX-r.left)*2/r.width-1,dy=(e.clientY-r.top)*2/r.height-1
    const slice=thumbSlice(dx,dy)
    const scale=slice>=0?r.width*.31/Math.max(.7,Math.hypot(dx,dy)):0
    knob.current!.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
    // A heading change alone must never reinterpret a held diagonal.
    if(slice===lastSlice.current)return
    lastSlice.current=slice
    if(slice>=0)steer(s,direction(slice,s.heading))
    else release(s,'stick')
  }
  function lift(e:PointerEvent<HTMLDivElement>){
    if(held.current!==e.pointerId)return
    held.current=null;lastSlice.current=-1;release(s,'stick')
    knob.current!.style.transform=''
  }
  return <div className="mr-stick" role="group" aria-label="Steering pad"
    onPointerDown={e=>{
      if(s.hit||held.current!==null||e.button!==0)return
      e.currentTarget.setPointerCapture(e.pointerId)
      held.current=e.pointerId
      move(e)
    }} onPointerMove={move} onPointerUp={lift} onPointerCancel={lift} onLostPointerCapture={lift}>
    {dirs.map((d,i)=><button key={d} aria-label={arrows[i].slice(5)}
      onClick={e=>{if(e.detail===0&&s.auto)steer(s,d)}}><Glyph name="pad" angle={-90*i}/></button>)}
    <span ref={knob}/>
  </div>
}

function Race({run:s,launch}:{run:Run,launch:(next?:Run)=>void}){
  const ref=useRef<HTMLCanvasElement>(null)
  const drag=useRef<{x:number,y:number,id:number}|null>(null)
  const [,refresh]=useState(0)
  const update=()=>refresh(n=>n+1)
  const {phase,level,hero}=s
  const playing=phase==='play'||phase==='ready'
  function pause(){
    if(s.phase==='play'){release(s);s.phase='pause'}
    else if(s.phase==='pause')s.phase='play'
    update()
  }
  useEffect(()=>{
    const c=ref.current!.getContext('2d')!
    const background=document.createElement('canvas')
    background.width=W*cell;background.height=H*cell
    board(background.getContext('2d')!,s)
    let t=0,elapsed=0,last=''
    function key(e:KeyboardEvent){
      const i=arrows.includes(e.key)?arrows.indexOf(e.key):['w','a','s','d'].indexOf(e.key.toLowerCase())
      if(i>=0){e.preventDefault();if(!e.repeat)steer(s,dirs[i],e.key)}
      if(e.key==='Escape'&&!e.repeat)pause()
    }
    function keyUp(e:KeyboardEvent){release(s,e.key)}
    function blur(){release(s)}
    window.addEventListener('keyup',keyUp)
    window.addEventListener('blur',blur)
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
      const status=[s.phase,s.points,s.lives,!!s.hit,!!s.flyups.length,Math.ceil(s.power)].join('/')
      if(last!==status){last=status;update()}
      return true
    })
    return ()=>{
      window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',blur)
      stop();window.removeEventListener('keydown',key)
      document.removeEventListener('visibilitychange',hide)
      if(s.phase==='play'){release(s);s.phase='pause'}
    }
  },[s])
  function move(e:PointerEvent<HTMLCanvasElement>,end=false){
    const a=drag.current
    if(!a||a.id!==e.pointerId)return
    const dx=e.clientX-a.x,dy=e.clientY-a.y
    if(Math.hypot(dx,dy)>12){
      steer(s,Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*W,'board')
      drag.current=null
    }else if(end)drag.current=null
  }
  return <section className="mr-race">
    <div className="mr-hud">
      <span aria-label={s.lives+' lives'}><Glyph name="heart"/> {s.lives}</span>
      <Register label="Score" value={s.points} bits={16}/>
      <Register label="Chips" value={s.chips.size} bits={8}/>
      <button aria-label="Pause" disabled={phase!=='play'} onClick={pause}><Glyph name="pause"/></button>
    </div>
    <div className="mr-field">
      <canvas width={W*cell} height={H*cell} ref={ref} aria-label="Steer with the thumbstick, swipes or arrow keys"
        onPointerDown={e=>{
          if(!playing||!e.isPrimary)return
          drag.current={x:e.clientX,y:e.clientY,id:e.pointerId}
          e.currentTarget.setPointerCapture(e.pointerId)
        }} onPointerMove={e=>move(e)} onPointerUp={e=>{move(e,true);release(s,'board')}} onPointerCancel={()=>{drag.current=null;release(s,'board')}} onLostPointerCapture={()=>release(s,'board')}/>
      {!playing&&(!(phase==='clear'||phase==='won')||!s.flyups.length)&&<div className="mr-modal">
        <h2>{phase==='pause'?'Paused':phase==='clear'?'District clear!':phase==='lost'?'Try again!':'All six lit up!'}</h2>
        <b><Glyph name="star"/> {s.points}</b>
        <button className="mr-action" onClick={()=>{
          if(phase==='pause')pause()
          else if(phase==='clear')launch(start(hero,level+1,s.points,Math.min(5,s.lives+1),s.auto))
          else launch(start(hero,0,0,5,s.auto))
        }}><Glyph name={phase==='lost'||phase==='won'?'again':'play'}/> {phase==='pause'?'Resume':phase==='clear'?'Next Board':'Play again'}</button>
        <button onClick={()=>launch()}>Pick another runner</button>
      </div>}
    </div>
    <div className="mr-panel">
      <div className="mr-info">
      <div className="mr-guide">
        <strong>{level+1}/6 · {districts[level]}</strong>
        <div aria-live="polite">{s.hit?'Zap!':phase==='ready'?(s.auto?'Drag to steer or swipe':'Hold to move'):s.power?(waking(s.power)?'Get away! ':'Stomp the clouds! ')+Math.ceil(s.power)+'s':s.bonus?'Bonus at the start!':s.switches.size?'Switches freeze clouds!':'Collect every chip!'}</div>
      </div>
      <button type="button" className="mr-auto" role="switch" aria-label="Auto-move"
        aria-checked={s.auto} onClick={()=>{s.auto=!s.auto;if(!s.auto&&!s.input)s.turn=0;update()}}>
        <span aria-hidden="true"/>{s.auto?'Auto-move':'Hold to move'}
      </button>
      </div>
      {playing&&<Thumbstick key={s.lives} run={s}/>}
    </div>
  </section>
}
