import { memo, useEffect, useRef, useState } from 'react'
import { clamp, locations, starPath, type Round, type Point } from './stars'

type Props={
  round:Round
  camera:Point
  setCamera:(position:Point)=>void
  progress:number[][]
  restart:()=>void
  open:(index:number)=>void
}

const Dust=memo(function Dust(){
  return <svg className="fc-dust" width="100%" height="100%" aria-hidden="true">
    {Array.from({length:850},(_,i)=><circle key={i} cx={((i*73.31+4)%100)+'%'} cy={((i*i*17.47+3)%100)+'%'}
      r={i%9===0?1.9:1} fill={i%5?'#c6ddff':'#ffcaff'} opacity={.3+(i%6)/10}/>)}
  </svg>
})

export function Atlas({round:{shapes,trails},camera,setCamera,progress,open,restart}:Props){
  const all=progress.every((lines,i)=>lines.length===trails[i].length)
  const [hint,setHint]=useState(false)
  const viewport=useRef<HTMLDivElement>(null)
  const pan=useRef<{id:number,x:number,y:number,start:Point}|null>(null)
  const moved=useRef(false)
  const [x,y]=camera
  const current=useRef(camera)
  const update=useRef(setCamera)
  useEffect(()=>{
    const el=viewport.current!
    function wheel(e:WheelEvent){
      if(e.ctrlKey)return
      e.preventDefault()
      const scale=e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1
      const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX
      const dy=e.shiftKey?0:e.deltaY
      current.current=[clamp(current.current[0]+dx*scale/el.clientWidth),clamp(current.current[1]+dy*scale/el.clientHeight)]
      update.current(current.current)
    }
    el.addEventListener('wheel',wheel,{passive:false})
    return ()=>el.removeEventListener('wheel',wheel)
  },[])
  function go(a:number,b:number){
    current.current=[clamp(a),clamp(b)]
    setCamera(current.current)
  }
  return <>
    <div className="fc-atlas" ref={viewport} tabIndex={0} role="region" aria-label="Explore the sky. Drag, scroll or use arrow keys."
      onKeyDown={e=>{
        const step:Record<string,Point>={ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,-.3],ArrowDown:[0,.3]}
        const delta=step[e.key]
        if(delta){e.preventDefault();go(x+delta[0],y+delta[1])}
      }}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return
        moved.current=false
        pan.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:camera}
      }}
      onPointerMove={e=>{
        const d=pan.current
        if(!d||d.id!==e.pointerId)return
        const dx=d.x-e.clientX,dy=d.y-e.clientY
        if(!moved.current&&Math.hypot(dx,dy)<6)return
        if(!moved.current)e.currentTarget.setPointerCapture(e.pointerId)
        moved.current=true
        go(d.start[0]+dx/e.currentTarget.clientWidth,d.start[1]+dy/e.currentTarget.clientHeight)
      }}
      onPointerUp={e=>{if(e.pointerId===pan.current?.id)pan.current=null}}
      onPointerCancel={()=>{pan.current=null}}
      onPointerLeave={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))pan.current=null}}>
      <div className="fc-world" style={{transform:`translate(${-x*100/3}%,${-y*100/3}%)`}}>
        <Dust/>
        {shapes.map((shape,i)=>{
          const [cx,cy]=locations[i]
          const done=progress[i].length===trails[i].length
          return <button className={'fc-cluster'+(done?' traced':'')} key={shape.name}
            aria-label={done?shape.name+' found':`Trace star group ${i+1}`}
            style={{left:cx*100/3+'%',top:cy*100/3+'%'}}
            onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))go(cx-.5,cy-.5)}}
            onPointerUp={e=>{if(!done&&pan.current?.id===e.pointerId&&!moved.current)open(i)}}
            onClick={e=>{if(!done&&e.detail===0)open(i)}}
            disabled={done}>
            <svg viewBox="0 0 660 390" aria-hidden="true">
              {progress[i].map(n=>{
                const [a,b]=trails[i][n]
                return <line key={n} x1={shape.stars[a][0]} y1={shape.stars[a][1]}
                  x2={shape.stars[b][0]} y2={shape.stars[b][1]} className="fc-linked" strokeWidth="6"/>
              })}
              {shape.stars.map(([sx,sy],j)=><g key={j} transform={`translate(${sx} ${sy})`}>
                <circle r="31" fill={done?'#6decff':'#ffd35c'} opacity=".16"/>
                <path d={starPath} fill={done?'#c8ffff':'#ffdc65'} stroke="#fff9da" strokeWidth="3"/>
              </g>)}
            </svg>
            {done&&<span>✓ {shape.name}</span>}
          </button>
        })}
      </div>
    </div>
    <footer className="fc-footer fc-search">
      <div className="fc-instruction">{all?'Explore your finished sky!':'Drag the sky. Tap a group of gold stars!'}</div>
      <div className="fc-tools">
        <div className="fc-map" aria-label="Sky map">
          <div style={{left:x*100/3+'%',top:y*100/3+'%'}}/>
          {locations.map(([cx,cy],i)=>{
            const done=progress[i].length===trails[i].length
            return (done||hint||progress[i].length>0)&&<span key={i} style={{left:cx*100/3+'%',top:cy*100/3+'%',color:done?'#8afaff':'#ffdc65'}}>{done?'✓':'★'}</span>
          })}
        </div>
        {all?<button className="fc-return" onClick={restart}>Play again</button>:<button className="fc-return" aria-pressed={hint} onClick={()=>setHint(!hint)}>{hint?'Hide hints':'Show hints'}</button>}
      </div>
    </footer>
  </>
}
