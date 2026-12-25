import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import './sky.css'

import { shapes, starPath, drawSky, emptySky, type Point } from './stars'
import { Atlas } from './Atlas'

const sparkle = 'M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10'
function Sky() {
  return <div className="fc-sky" aria-hidden="true">
    {Array.from({length: 135}, (_,i) => <i key={i} style={{left: `${(i*73.31+4)%100}%`,top: `${(i*i*17.47+3)%92}%`,width: i%9===0?4:2,height: i%9===0?4:2,animationDelay:`-${i%7}s`}}/>)}
    <svg className="fc-moon" width="115" height="115" viewBox="0 0 120 120">
      <path fill="#fff2b0" d="M78 12 A49 49 0 1 0 107 85 A46 46 0 0 1 78 12"/>
      <path d="M28 63q5 7 10 0m10 5q5 7 10 0M37 77q4 5 9 1" fill="none" stroke="#815880" strokeWidth="3" strokeLinecap="round"/>
      <ellipse cx="24" cy="73" rx="6" ry="3" fill="#ffb598"/><ellipse cx="59" cy="79" rx="6" ry="3" fill="#ffb598"/>
      <path d={sparkle} transform="translate(94 31)" fill="#ffe476"/><path d={sparkle} transform="translate(78 50) scale(.6)" fill="white"/>
    </svg>
    <svg className="fc-hills" width="1440" height="270" viewBox="0 0 1440 270" preserveAspectRatio="none">
      <path fill="#6156a5" d="M0 24L180 127 283 80 505 202 697 145 832 178 1040 96 1160 147 1336 47 1440 91V270H0Z"/>
      <path fill="#393d85" d="M0 72Q160 89 380 185T813 201Q1020 135 1190 169L1440 45V270H0Z"/>
      <path fill="#202960" d="M0 117Q270 185 507 222T930 218Q1200 182 1440 100V270H0Z"/>
      {Array.from({length:55},(_,i)=>{const x=i*27;const y=133+105*Math.sin(x/1440*Math.PI);return <path key={i} transform={`translate(${x} ${y}) scale(${.35+(i*17%11)/15})`} fill="#202960" d="M0 -96L-19 -51H-10L-28 -25H-16L-36 7H36L16 -25H28L10 -51H19Z"/>})}
      <path fill="#101943" d="M0 165Q290 278 698 248T1440 154V270H0Z"/>
      {Array.from({length:24},(_,i)=>{const x=i<12?i*31:1440-(i-12)*31;return <path key={i} fill="#101943" transform={`translate(${x} ${185+Math.min(x,1440-x)*.19}) scale(${.58+(i*13%9)/10})`} d="M0 -125L-23 -68H-13L-34 -34H-19L-43 8H43L19 -34H34L13 -68H23Z"/>})}
    </svg>
  </div>
}

export function Game(props: GameControls) {
  const [round,setRound] = useState(drawSky)
  const { shapes, trails } = round
  const [level,setLevel] = useState(0)
  const [exploring,setExploring]=useState(true)
  const [progress,setProgress]=useState(emptySky)
  const [camera,setCamera]=useState<Point>([1,1])
  const links=progress[level]
  const finished=progress.map((lines,i)=>lines.length===trails[i].length)
  const count=finished.filter(Boolean).length
  const [selected,setSelected] = useState<number | null>(null)
  const [cursor,setCursor] = useState<Point | null>(null)
  const [hint,setHint] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const drag = useRef<{id:number; start:number; moved:boolean; traced:number[]} | null>(null)
  const board = useRef<SVGSVGElement>(null)
  const shape = shapes[level]
  const edges = trails[level]
  const done = links.length === edges.length
  const last = count === shapes.length
  useEffect(() => () => { void audio.current?.close(); audio.current = null; drag.current = null },[])
  useEffect(() => { if(props.muted && audio.current) { void audio.current.close(); audio.current=null } },[props.muted])
  function chime(count:number,win=false) {
    if(props.muted || typeof AudioContext === 'undefined') return
    const ctx = audio.current ?? (audio.current = new AudioContext())
    if(ctx.state==='suspended') void ctx.resume()
    const notes = [392,440,523,587,659,784,880,1046]
    const melody = win ? [523,659,784,1046] : [notes[count%notes.length]]
    melody.forEach((frequency,i)=>{
      const oscillator=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+i*.12
      oscillator.frequency.value=frequency
      gain.gain.setValueAtTime(.001,t); gain.gain.exponentialRampToValueAtTime(.11,t+.018); gain.gain.exponentialRampToValueAtTime(.001,t+.55)
      oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(t); oscillator.stop(t+.56)
    })
  }
  function connect(a:number,b:number,traced=links) {
    const index=edges.findIndex(([x,y])=>(a===x && b===y)||(a===y && b===x))
    if(index<0 || traced.includes(index)) { setHint(true); return null }
    const next=[...traced,index]
    setProgress(old=>old.map((lines,i)=>i===level?next:lines)); setHint(false); chime(next.length,next.length===edges.length)
    setSelected(edges.some((edge,i)=>!next.includes(i)&&edge.includes(b))?b:null)
    return next
  }
  function tap(i:number) {
    if(done) return
    if(selected===null) {
      if(!edges.some((edge,j)=>edge.includes(i)&&!links.includes(j))){setHint(true);return}
      setSelected(i);setHint(false);chime(0)
    }
    else if(selected===i) setSelected(null)
    else connect(selected,i)
  }
  function position(e:ReactPointerEvent<SVGSVGElement>):Point {
    const matrix=board.current?.getScreenCTM()
    if(!matrix) return [-100,-100]
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse())
    return [p.x,p.y]
  }
  function nearest([x,y]:Point) {
    let best=43, found=-1
    shape.stars.forEach(([sx,sy],i)=>{const d=Math.hypot(x-sx,y-sy);if(d<best){best=d;found=i}})
    return found
  }
  function down(e:ReactPointerEvent<SVGSVGElement>) {
    if(done || drag.current || e.button!==0) return
    const start=nearest(position(e))
    if(start<0){setSelected(null);return}
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,start,moved:false,traced:links}
  }
  function move(e:ReactPointerEvent<SVGSVGElement>) {
    const d=drag.current
    if(!d || d.id!==e.pointerId) return
    const p=position(e), s=shape.stars[d.start]
    if(Math.hypot(p[0]-s[0],p[1]-s[1])>40) d.moved=true
    if(!d.moved || d.traced.length===edges.length) return
    setCursor(p);setSelected(d.start)
    const end=nearest(p)
    if(end<0 || end===d.start) return
    const next=connect(d.start,end,d.traced)
    if(!next) return
    d.traced=next;d.start=end
    if(!edges.some((edge,i)=>edge.includes(end)&&!next.includes(i))){
      drag.current=null;setCursor(null);setSelected(null)
    }
  }
  function release(e:ReactPointerEvent<SVGSVGElement>) {
    const d=drag.current
    if(!d || d.id!==e.pointerId) return
    drag.current=null;setCursor(null)
    const end=nearest(position(e))
    if(end>=0 && end!==d.start) connect(d.start,end,d.traced)
    else if(!d.moved) tap(d.start)
    else setSelected(edges.some((edge,i)=>edge.includes(d.start)&&!d.traced.includes(i))?d.start:null)
  }
  function explore(reset=false) {
    if(reset){
      setRound(drawSky())
      setLevel(0)
      setProgress(emptySky())
      setCamera([1,1])
    }
    drag.current=null
    setSelected(null);setHint(false);setCursor(null)
    setExploring(true)
  }
  return <main className="fc-game">
    <Sky/>
    <header className="fc-head">
      <a className="circle fc-home" href="#hub" aria-label="Home"><svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true"><path fill="currentColor" d="M2 13L12 3Q14 1 16 3L26 13Q28 16 24 16H23V24Q23 26 21 26H17V17H11V26H7Q5 26 5 24V16H4Q0 16 2 13"/></svg></a>
      <h1>Find the <span>Constellation</span></h1>
      <div className="fc-audio"><SoundButton {...props}/></div>
    </header>
    <section className="fc-level" aria-label={`${count} of ${shapes.length} constellations found`}>
      <div className="fc-dots">{shapes.map((s,i)=><svg key={s.name} width="19" height="19" viewBox="-26 -26 52 52" aria-hidden="true"><path d={starPath} fill={finished[i]?'#ffdf67':'#4b508a'} stroke={finished[i]?'#fff2ac':'#858ccc'} strokeWidth="3"/></svg>)}</div>
      <h2 aria-live="polite">{exploring?`${count} of ${shapes.length} found`:done?`You found the ${shape.name}!`:'Trace the stars'}</h2>
    </section>
    {exploring?<Atlas round={round} camera={camera} setCamera={setCamera} progress={progress}
      restart={()=>explore(true)} open={i=>{setLevel(i);setExploring(false);chime(0)}}/>:<>
    <div className="fc-play">
      <svg ref={board} className="fc-board" width="660" height="390" viewBox="0 0 660 390" aria-label={done?shape.name:'Trace from star to star to discover the mystery constellation'} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={()=>{drag.current=null;setCursor(null);setSelected(null)}}>
        {edges.map(([a,b],i)=>{
          const linked=links.includes(i), active=selected===a||selected===b
          if(!linked && !active) return null
          return <line key={i} x1={shape.stars[a][0]} y1={shape.stars[a][1]} x2={shape.stars[b][0]} y2={shape.stars[b][1]} className={linked?'fc-linked':'fc-guide fc-active'}/>
        })}
        {cursor && selected!==null && <line className="fc-linked" x1={shape.stars[selected][0]} y1={shape.stars[selected][1]} x2={cursor[0]} y2={cursor[1]}/>}
        {shape.stars.map(([x,y],i)=>{
          const lit=edges.some((edge,j)=>edge.includes(i)&&links.includes(j))
          const available=edges.some((edge,j)=>edge.includes(i)&&!links.includes(j))
          const target=selected===null ? available && (lit || (links.length===0 && i===0)) : selected!==i && edges.some((edge,j)=>edge.includes(selected)&&edge.includes(i)&&!links.includes(j))
          return <g key={`${level}-${i}`} role="button" aria-label={`Star ${i+1}${target?', trace here':available?'':', complete'}`} aria-pressed={selected===i} tabIndex={done?-1:0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(i)}}} className={`fc-star ${lit?'fc-lit':''} ${done?'fc-win':''}`} transform={`translate(${x} ${y})`}>
            <circle r="38" fill="transparent"/>
            <circle className="fc-focus" r="32" fill="none" stroke={selected===i?'#fff':target?'#80faff':'transparent'} strokeWidth="3" strokeDasharray={target?'4 6':undefined}/>
            <circle r="25" fill="#ffda55" opacity=".12"/>
            <path className="fc-gem" d={starPath} stroke="#fff5c9" strokeWidth="2.5" strokeLinejoin="round" fill={lit?'#fff9c8':'#ffd451'}/>
            <path d="M-13 -4L-5 -6L0 -16" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".85"/>
            {done && <g className="fc-burst" fill="#fff2a1"><path d={sparkle} transform="translate(26 -26)"/><path d={sparkle} transform="translate(-30 16) scale(.65)"/></g>}
          </g>
        })}
      </svg>
    </div>
    <footer className="fc-footer" aria-live="polite">
      {done ? <><div className="fc-message">{last?'All 5 constellations found!':'Beautiful work!'}</div><div className="fc-results">{last&&<button className="fc-return" onClick={()=>explore()}>See the sky</button>}<button className="fc-next" onClick={()=>explore(last)}>{last?'Play again':'Back to the sky'} <span aria-hidden="true">→</span></button></div></> : <>
        <div className="fc-instruction">{hint?'Try a star with a glowing ring!':selected!==null?'Keep tracing to a glowing star!':links.length===0?'Trace the stars to find the hidden shape!':'Start another trail at a glowing ring!'}</div>
        <div className="fc-tools">
        <button className="fc-return" onClick={()=>explore()}>← Sky</button>
        <div className="fc-progress"><span>{links.length} / {edges.length} lines</span><div><b style={{width:`${links.length/edges.length*100}%`}}/></div></div>
        </div>
      </>}
    </footer>
    </>}
  </main>
}

export function Cover() {
  return <svg width="320" height="200" viewBox="0 0 320 200" style={{width:'100%',height:'100%',display:'block',overflow:'hidden',background:'#222461'}} aria-hidden="true">
    <ellipse cx="165" cy="230" rx="270" ry="178" fill="#30347e"/>
    {Array.from({length:44},(_,i)=><circle key={i} cx={(i*97)%320} cy={(i*i*13.2)%190} r={i%4===0?1.5:.8} fill="#c2d7ff"/>)}
    <path d="M53 13A28 28 0 1 0 76 55A29 29 0 0 1 53 13" fill="#fff2b0"/>
    <path d="M0 137L59 165 103 152 183 184 265 146 320 169V200H0Z" fill="#57549b"/>
    <path d="M0 151Q161 222 320 147V200H0Z" fill="#151e51"/>
    <g transform="translate(13 5) scale(.49)">
      <polyline points={shapes[0].paths[0].map(i=>shapes[0].stars[i].join(',')).join(' ')} stroke="#a3eeff" strokeWidth="6" fill="none"/>
      {shapes[0].stars.map(([x,y],i)=><path key={i} transform={`translate(${x} ${y})`} d={starPath} fill="#ffdc55" stroke="#fff5c2" strokeWidth="3"/>)}
    </g>
    <path d={sparkle} transform="translate(201 25)" fill="white"/><path d={sparkle} transform="translate(114 117)" fill="#fff0a9"/>
  </svg>
}
