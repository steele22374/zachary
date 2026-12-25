import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {note} from '../../shared/audio'
import {point,useDrag} from '../../engine/input'
import type {GameControls} from '../../shared/types'
import {hero,makeCan} from './art'
import {arena,initial} from './arena'
import './soda.css'

function Cans(){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const c=ref.current!.getContext('2d')!
    c.clearRect(0,0,1020,540)
    hero(c,1020,540,[0,1,2,3,4,5,6].map(makeCan))
  },[])
  return <canvas ref={ref} width="1020" height="540" aria-hidden="true"/>
}
export function Cover(){return <div className="sn-cover"><Cans/></div>}

const key='soda-ninja-best-v1'
function record(){
  try{return Number(localStorage.getItem(key))||0}catch{return 0}
}
export function Game(controls:GameControls){
  const board=useRef<HTMLCanvasElement>(null)
  const engine=useRef<ReturnType<typeof arena>|null>(null)
  const [mode,setMode]=useState<'ready'|'playing'|'paused'|'over'>('ready')
  const [stats,setStats]=useState(initial)
  const [best,setBest]=useState(record)
  const [round,setRound]=useState(0)
  const active=mode==='playing'
  const running=active||mode==='paused'
  useEffect(()=>{
    if(!round||!running)return
    const game=arena(board.current!,setStats,result=>{
      const high=Math.max(record(),result.score)
      setBest(high)
      try{localStorage.setItem(key,String(high))}catch{/* Private browsing */}
      setMode('over')
    })
    engine.current=game
    function hide(){if(document.hidden)setMode('paused')}
    document.addEventListener('visibilitychange',hide)
    return ()=>{
      document.removeEventListener('visibilitychange',hide)
      game.dispose();engine.current=null
      setMode(m=>m==='playing'||m==='paused'?'ready':m)
    }
  },[round,running])
  useEffect(()=>{engine.current?.pause(!active)},[active])
  function start(){
    note(250,830,.14)
    if(mode!=='paused'){setStats(initial);setRound(n=>n+1)}
    setMode('playing')
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const el=e.currentTarget
    engine.current?.swipe(point(e,el.clientWidth,el.clientHeight),e.type==='pointerdown')
  }
  const drag=useDrag(active,move)
  return <main className="sn-game">
    <header>
      <a className="circle" aria-label="Home" href="#hub"><Icon name="home"/></a>
      {running&&<div className="sn-score" aria-label="Score and time">
        <b>{stats.score}</b><span className={stats.seconds<=5?'sn-low':''}>{stats.seconds}s</span>
      </div>}
      {active&&<button className="circle" aria-label="Pause" onClick={()=>setMode('paused')}>Ⅱ</button>}
      <SoundButton {...controls}/>
    </header>
    <div className="sn-field" {...drag} onPointerUp={e=>{
      if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)
      drag.onPointerUp(e)
    }}>
      <canvas ref={board} aria-label="Slice drinks and snacks. Avoid cash bags."/>
    </div>
    {!active&&<section className={'sn-menu sn-'+mode}>
      <div className="sn-poster">
        {mode!=='paused'&&<Cans/>}
        <h1>{mode==='ready'?<>SODA <em>NINJA</em></>:mode==='over'?'TIME’S UP!':'PAUSED'}</h1>
      </div>
      {mode==='over'?<>
        <strong>{stats.score} points</strong>
        <p>{stats.hits} cans · Best streak {stats.combo} · Record {best}</p>
      </>:<p>Slice drinks & snacks for combos!<br/><b>Gold 5×</b> · Avoid cash bags (−50) · 45s</p>}
      <button className="sn-play" onClick={start}>{mode==='ready'?'Start slicing':mode==='paused'?'Resume':'Play again'} ▸</button>
      {mode==='ready'&&<small>Best {best}　·　By Dad</small>}
      {mode==='paused'&&<button className="sn-reset" onClick={()=>setMode('ready')}>End round</button>}
    </section>}
  </main>
}
