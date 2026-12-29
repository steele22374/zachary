import {useEffect,useState,type MouseEvent} from 'react'
import {duration,project,type Shot} from './match'
import {Ball} from './Pitch'

export function Aim({shot,change,shoot}:{shot:Shot,change:(s:Shot)=>void,shoot:(s:Shot)=>void}){
  function aimAt(x:number,y:number):Shot{
    return {...shot,x:Math.max(90,Math.min(630,x)),y:Math.max(120,Math.min(330,y))}
  }
  function point(e:MouseEvent<HTMLButtonElement>){
    const box=e.currentTarget.getBoundingClientRect()
    return aimAt(90+540*(e.clientX-box.left)/box.width,120+210*(e.clientY-box.top)/box.height)
  }
  const end=project(shot,1)
  const color='#ffed50'
  return <>
    <svg viewBox="0 0 720 520" className="bs-overlay" aria-hidden="true">
      {Array.from({length:11},(_,i)=>{
        const p=project(shot,(i+1)/13)
        return <circle key={i} cx={p.x} cy={p.y} r={7-i*.35} fill={color} stroke="#272747" strokeWidth="2"/>
      })}
      <g transform={'translate('+end.x+' '+end.y+')'} stroke={color} strokeWidth="5" fill="none">
        <circle r="24" fill="#20164777"/>
        <path d="M-34 0H-16M34 0H16M0-34V-16M0 34V16"/>
        <circle r="4" fill={color}/>
      </g>
    </svg>
    <button className="bs-aim" aria-label="Tap the net to shoot, or aim with arrow keys and press Enter"
      onPointerMove={e=>{if(e.pointerType==='mouse')change(point(e))}}
      onClick={e=>shoot(e.detail===0?shot:point(e))}
      onKeyDown={e=>{
        if(!e.key.startsWith('Arrow'))return
        e.preventDefault()
        change(aimAt(shot.x+(e.key==='ArrowLeft'?-25:e.key==='ArrowRight'?25:0),
          shot.y+(e.key==='ArrowUp'?-20:e.key==='ArrowDown'?20:0)))
      }}/>
  </>
}

export function Flight({shot,active,finished,saved}:{shot:Shot,active:boolean,finished:boolean,saved:boolean}){
  const [progress,setProgress]=useState(0)
  useEffect(()=>{
    if(!active)return
    const start=performance.now()
    let id:number
    function frame(now:number){
      const t=Math.min(1,Math.max(0,(now-start)/duration(shot)))
      setProgress(t)
      if(t<1)id=requestAnimationFrame(frame)
    }
    id=requestAnimationFrame(frame)
    return ()=>cancelAnimationFrame(id)
  },[active,shot])
  const t=finished?1:progress
  const p=project(shot,t)
  return <svg className="bs-overlay" viewBox="0 0 720 520" aria-hidden="true">
    <ellipse cx={p.x} cy={p.ground} rx={p.r*1.15} ry={p.r*.24} fill="#02325655"/>
    {active && Array.from({length:9},(_,i)=>{
      const q=project(shot,Math.max(0,t-(9-i)*.018))
      return <circle key={i} cx={q.x} cy={q.y} r={q.r*(i+1)/11} fill={shot.power>80?'#ffcd36':'#77faff'} opacity={.1+i*.08}/>
    })}
    <g transform={'translate('+p.x+' '+p.y+') scale('+p.r/51+') rotate('+t*(shot.spin||1)*650+')'}>
      <g className={finished?(saved?'bs-catch':'bs-hit'):''}>
        <Ball nested/>
      </g>
    </g>
  </svg>
}
