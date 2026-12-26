import {useEffect,useRef,useState} from 'react'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {deviceName} from '../../shared/Device'
import {chime,note} from '../../shared/audio'
import type {GameControls} from '../../shared/types'
import {frames,point,useDrag} from '../../engine/input'
import {create,fire,resize,rules,tick,wave} from './physics'
import {Arena,Cover} from './Art'
import './Game.css'
export {Cover} from './Art'

export function Game(controls:GameControls){
  const board=useRef<HTMLDivElement>(null)
  const [s]=useState(()=>create(400))
  const [,draw]=useState(0)
  const [mode,set]=useState<'intro'|'playing'|'paused'|'done'>('intro')
  const [key]=useState(()=>'laser-best-'+deviceName())
  const [best,record]=useState(()=>{try{return Number(localStorage.getItem(key))||0}catch{return 0}})
  const last=useRef(-1)
  const drag=useDrag(mode==='playing',e=>{
    if(e.type!=='pointerdown'&&s.time-last.current<.14)return
    last.current=s.time
    const banks=s.banks
    const n=fire(s,point(e,s.w,640))
    note(880,155,.115,0,.04,'triangle')
    if(n)chime(s.banks>banks||n>1?2:1)
    draw(i=>i+1)
  })
  useEffect(()=>{
    const el=board.current!
    const observer=new ResizeObserver(()=>{
      if(el.clientHeight){
        resize(s,Math.max(340,Math.min(960,640*el.clientWidth/el.clientHeight)))
        draw(i=>i+1)
      }
    })
    observer.observe(el)
    return ()=>observer.disconnect()
  },[s])
  useEffect(()=>{
    if(mode!=='playing')return
    function pause(){set('paused')}
    document.addEventListener('visibilitychange',pause)
    window.addEventListener('blur',pause)
    const stop=frames(ms=>{
      tick(s,ms/1000);draw(i=>i+1)
      if(s.time<rules.seconds)return true
      if(s.score>best){
        record(s.score)
        try{localStorage.setItem(key,String(s.score))}catch{/* Session only */}
      }
      chime(3);set('done')
      return false
    })
    return ()=>{stop();window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',pause)}
  },[s,mode,best,key])
  function start(){
    if(mode!=='paused'){Object.assign(s,create(s.w));last.current=-1}
    note(250,950,.18);set('playing')
  }
  return <main className="lb-game">
    <header><a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <strong>★ {s.score}</strong><b>{Math.ceil(rules.seconds-s.time)}s</b>
      <button className="circle" disabled={mode!=='playing'} aria-label="Pause" onClick={()=>set('paused')}>Ⅱ</button>
      <SoundButton {...controls}/>
    </header>
    <div className="lb-space"><div className="lb-board" ref={board} {...drag}>
      <Arena s={s}/>
      <div className="lb-status">Wave {wave(s)+1}　{s.burst?'TRIPLE BEAM!':s.slow?'SLOW-MO!':s.combo+' streak'}</div>
      {mode!=='playing'&&<section className="lb-panel">
        <h1>{mode==='intro'?'Laser Ball':mode==='done'?'Time’s up!':'Paused'}</h1>
        {mode==='intro'?<>
          <p>Tap the falling balls or swipe to fire!</p>
          <Cover/>
          <p>Tap a <em>◆</em> on either mirror for a 3× bank shot. Fill the meter for triple lasers!</p>
          <small>★ Triple points　❄ Slow time　ϟ Zap all</small>
        </>:<><strong>★ {s.score}</strong><p>{s.hits} popped · {s.banks} bank shots<br/>Best streak {s.best}</p></>}
        <button onClick={start}>{mode==='paused'?'Resume':mode==='intro'?'Play 60 seconds':'Play again'}</button>
        <small>High score {best}</small>
      </section>}
    </div></div>
  </main>
}
