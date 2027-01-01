import {useEffect,useMemo,useRef,useState,type PointerEvent} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {chime,note} from '../../shared/audio'
import Studio from './Studio'
import {readDesign,initial,key as designKey,type Design} from './design'
import {Team,Rainbow} from './Art'
import {dirs,lights,sizes,generate,move,walls} from './maze'
import './maze.css'

function round(n:number){
  return {board:generate(n),cell:0,steps:0,trail:new Set<number>(),hint:false}
}
const keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','w','d','s','a']
const direction=(x:number,y:number)=>Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0
function rainbowCount(){
  try{return Number(localStorage.getItem('maze-baze-rainbows')??localStorage.getItem('maze-baze-cheese'))||0}catch{return 0}
}
export default function Game(props:GameControls){
  const [saved]=useState(readDesign)
  const [design,setDesign]=useState(saved??initial)
  const [editing,edit]=useState(!saved)
  function finish(d:Design){
    setDesign(d)
    try{localStorage.setItem(designKey,JSON.stringify(d))}catch{/* Private mode */}
    edit(false)
  }
  const [game,setGame]=useState(()=>round(9))
  const [light,setLight]=useState(0)
  const [total,setTotal]=useState(rainbowCount)
  const [pressed,press]=useState(-1)
  const [crumbs,setCrumbs]=useState(true)
  const {board,cell,steps,trail,hint}=game
  const {n,exit,toward}=board
  const path=useMemo(()=>walls(board),[board])
  const x=cell%n+.5,y=Math.floor(cell/n)+.5
  const won=cell===exit
  const timer=useRef<number|undefined>(undefined)
  const finger=useRef<{id:number,x:number,y:number,dragged:boolean}|null>(null)
  const current=useRef(game)
  function update(next:typeof game){
    current.current=next
    setGame(next)
  }
  function stop(){
    window.clearTimeout(timer.current)
    press(-1)
    finger.current=null
  }
  function start(size:number){
    stop()
    update(round(size))
  }
  function step(d:number){
    const old=current.current
    if(old.cell===old.board.exit)return
    const next=move(old.board,old.cell,d)
    if(next===old.cell)return
    const visited=new Set(old.trail)
    visited.add(old.cell)
    update({...old,cell:next,steps:old.steps+1,trail:visited,hint:false})
    if(next===old.board.exit){
      stop()
      chime(2)
      const count=total+1
      setTotal(count)
      try{localStorage.setItem('maze-baze-rainbows',String(count))}catch{/* Private mode */}
    }else note(520,800,.06,0,.026)
  }
  function hold(d:number){
    stop()
    press(d)
    step(d)
    function repeat(){
      step(d)
      if(current.current.cell!==current.current.board.exit)timer.current=window.setTimeout(repeat,155)
    }
    if(current.current.cell!==current.current.board.exit)timer.current=window.setTimeout(repeat,310)
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement||document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return
      const d=keys.indexOf(e.key.length===1?e.key.toLowerCase():e.key)
      if(d<0)return
      e.preventDefault()
      step(d%4)
    }
    window.addEventListener('keydown',key)
    window.addEventListener('blur',stop)
    return ()=>{
      window.removeEventListener('keydown',key)
      window.removeEventListener('blur',stop)
    }
  })
  useEffect(()=>()=>window.clearTimeout(timer.current),[])
  function swipe(e:PointerEvent<HTMLDivElement>){
    const f=finger.current
    if(!f||f.id!==e.pointerId)return
    const dx=e.clientX-f.x,dy=e.clientY-f.y
    const distance=Math.max(13,Math.min(38,e.currentTarget.clientWidth/n*.7))
    if(Math.max(Math.abs(dx),Math.abs(dy))<distance)return
    f.dragged=true
    f.x=e.clientX
    f.y=e.clientY
    step(direction(dx,dy))
  }
  function tap(e:PointerEvent<HTMLDivElement>){
    const f=finger.current
    if(!f||f.id!==e.pointerId)return
    if(!f.dragged){
      const r=e.currentTarget.getBoundingClientRect()
      const dx=(e.clientX-r.left)/r.width*n-x,dy=(e.clientY-r.top)/r.height*n-y
      if(Math.max(Math.abs(dx),Math.abs(dy))>.43)step(direction(dx,dy))
    }
    finger.current=null
  }
  const radius=light===1?3.15:1.65
  return <><div className="mazeBazeGame">
    <header>
      <a aria-label="Home" href="#hub"><svg viewBox="0 0 24 24"><path d="M2 11L12 2L22 11H19V21H14V14H10V21H5V11Z" fill="currentColor"/></svg></a>
      <h1>Maze <span>Baze</span><small>by Becca</small></h1>
      <div className="mazeBazeGame-score" aria-label={total+' rainbows collected'}><svg viewBox="0 0 100 100"><Rainbow/></svg>{total}</div>
      <SoundButton {...props}/>
    </header>
    <main>
      <div className="mazeBazeGame-frame">
        <div className="mazeBazeGame-board" onPointerDown={e=>{
          if(!e.isPrimary||won)return
          stop()
          e.currentTarget.setPointerCapture(e.pointerId)
          finger.current={id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false}
        }} onPointerMove={swipe} onPointerUp={tap} onPointerCancel={stop}>
          <svg viewBox={'0 0 '+n+' '+n} role="img" aria-label={'Unicorn at row '+(Math.floor(cell/n)+1)+', column '+(cell%n+1)+'. Rainbow at bottom right.'}>
            <defs>
              <radialGradient id="mb-light">
                <stop offset="0.72" stopColor="white"/><stop offset="1" stopColor="black"/>
              </radialGradient>
              <mask id="mb-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={n} height={n}>
                <rect width={n} height={n} fill="black"/>
                <circle cx={x} cy={y} r={radius} fill="url(#mb-light)"/>
              </mask>
              <pattern id="mb-tiles" width="2" height="2" patternUnits="userSpaceOnUse">
                <rect width="2" height="2" fill="#fff6ff"/>
                <path d="M0 0H1V1H0ZM1 1H2V2H1Z" fill="#f4e6ff"/>
              </pattern>
            </defs>
            <rect width={n} height={n} fill="#30245c"/>
            {light>0&&Array.from({length:n*2},(_,i)=><circle key={i} cx={(i*3.741+.2)%n} cy={(i*7.29+.6)%n} r=".042" fill="#abcaff" opacity=".55"/>)}
            <g mask={light?'url(#mb-mask)':undefined}>
              <rect width={n} height={n} fill="url(#mb-tiles)"/>
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={path} stroke="#c28ddd" strokeWidth=".18" transform="translate(0 .055)"/>
                <path d={path} stroke="#6642a3" strokeWidth=".18"/>
                <path d={path} stroke="#b183ec" strokeWidth=".095" transform="translate(0 -.038)"/>
              </g>
              {crumbs&&Array.from(trail,i=><circle key={i} cx={i%n+.5} cy={Math.floor(i/n)+.5} r=".105" fill={["#ed5196","#f49936","#b89c27","#20ab8b","#3c99d9","#9356d4"][i%6]}/>)}
              {hint&&<circle className="mazeBazeGame-pulse" cx={toward[cell]%n+.5} cy={Math.floor(toward[cell]/n)+.5} r=".29" fill="#f15973" stroke="white" strokeWidth=".08"/>}
            </g>
            <g transform={'translate('+(n-1)+' '+(n-1)+') scale(.01)'}><Rainbow/></g>
            <g transform={'translate('+(x-.5)+' '+(y-.5)+') scale(.01)'}><Team d={design}/></g>
          </svg>
        </div>
        {won&&<div className="mazeBazeGame-win" role="dialog" aria-label="Maze complete">
          <div><svg viewBox="0 0 180 105"><Team d={design}/><g transform="translate(90 15) scale(.85)"><Rainbow/></g></svg>
          <h2>Rainbow magic!</h2><p>{steps} steps · +1 rainbow</p>
          <button className="mazeBazeGame-new" onClick={()=>start(n)}>Play again</button></div>
        </div>}
      </div>
      <aside>
      <div className="mazeBazeGame-settings">
        <label>Maze size<select value={n} onChange={e=>{start(+e.target.value);e.target.blur()}}>{sizes.map(size=><option key={size} value={size}>{size} × {size}</option>)}</select></label>
        <label>How much can I see?<select value={light} onChange={e=>{setLight(+e.target.value);e.target.blur()}}>{lights.map((name,i)=><option key={name} value={i}>{name} · {['All','More','Less'][i]}</option>)}</select></label>
      </div>
      <section className="mazeBazeGame-controls">
        <div className="mazeBazeGame-tools">
          <div className="mazeBazeGame-steps">{steps} steps</div>
          <button aria-pressed={crumbs} onClick={()=>setCrumbs(!crumbs)}>Trail {crumbs?'on':'off'}</button>
          <button aria-pressed={hint} disabled={won} onClick={()=>update({...game,hint:!hint})}>{hint?'Hide hint':'Hint'}</button>
        </div>
        <div className="mazeBazeGame-pad">
          {dirs.map((name,i)=><button key={name} aria-label={name} className={pressed===i?'mazeBazeGame-held':''} disabled={won}
            onPointerDown={e=>{if(!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);hold(i)}}
            onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
            onClick={e=>{if(!e.detail)step(i)}}><svg viewBox="0 0 28 28" style={{transform:'rotate('+i*90+'deg)'}}><path d="M5 15L14 6L23 15M14 7V23" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5"/></svg></button>)}
          <svg viewBox="0 0 100 100"><Team d={design}/></svg>
        </div>
        <div className="mazeBazeGame-actions">
          <button className="bazeDress" onClick={()=>{stop();edit(true)}}>✦ Dress up</button>
          <button className="mazeBazeGame-new" onClick={()=>start(n)}>New maze</button>
        </div>
      </section>
      </aside>
    </main>
  </div>
  {editing&&<Studio design={design} finish={finish} close={()=>edit(false)}/>}</>
}
