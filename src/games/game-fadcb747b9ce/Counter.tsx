import {useEffect,useRef,type PointerEvent} from 'react'
import {model} from './model'
import {renderer} from './render'
import {extras,flavors,type Treat} from './shop'

export function Dessert({treat,cover=false}:{treat:Treat,cover?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null)
  const spin=useRef(()=>{})
  const pointer=useRef<{id:number,x:number}|undefined>(undefined)
  const angle=useRef(.25)
  const draw=useRef(()=>{})
  const stop=useRef(()=>{})
  useEffect(()=>{
    const canvas=ref.current!
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const image=ctx.createImageData(canvas.width,canvas.height)
    const paint=renderer(model(treat),canvas.width,canvas.height)
    let id=0
    function render(){
      id=0
      image.data.set(paint(angle.current))
      ctx!.putImageData(image,0,0)
    }
    stop.current=()=>{cancelAnimationFrame(id);id=0}
    draw.current=()=>{if(!id)id=requestAnimationFrame(render)}
    spin.current=()=>{
      stop.current()
      const start=performance.now(),from=angle.current
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){
        angle.current+=Math.PI/2
        render()
        return
      }
      function turn(now:number){
        const progress=Math.min(1,(now-start)/2300)
        angle.current=from+Math.PI*(1-Math.cos(Math.PI*progress))
        render()
        if(progress<1)id=requestAnimationFrame(turn)
      }
      id=requestAnimationFrame(turn)
    }
    render()
    return ()=>stop.current()
  },[treat])
  function move(e:PointerEvent<HTMLCanvasElement>){
    const p=pointer.current
    if(!p||p.id!==e.pointerId)return
    angle.current+=(e.clientX-p.x)*Math.PI*2/e.currentTarget.clientWidth
    p.x=e.clientX
    draw.current()
  }
  const description=[treat.base,...treat.scoops.map(i=>flavors[i][0]),...treat.toppings.map(i=>extras[i][0])].join(', ')
  return <div className="ic-turn">
    <canvas ref={ref} width={cover?200:344} height={cover?272:472} aria-label={description}
      onPointerDown={e=>{
        if(cover||!e.isPrimary)return
        stop.current()
        e.currentTarget.setPointerCapture(e.pointerId)
        pointer.current={id:e.pointerId,x:e.clientX}
      }}
      onPointerMove={move} onPointerUp={e=>{move(e);pointer.current=undefined}}
      onPointerCancel={()=>{pointer.current=undefined}}/>
    {!cover&&<button aria-label="Spin ice cream" onClick={()=>spin.current()}>⟳ 360°</button>}
  </div>
}

export const guests=['Pip','Lulu','Maple','Coco','Peach','Mochi']
export function Guest({id,mood}:{id:number,mood:number}){
  const color=['#c48755','#fff4df','#ffad5c','#ab775e','#ffabba','#fff'][id]
  const dark=id===5?'#423552':id===3?'#7d4741':color
  const pink='#ff90a4'
  const eye='#43233a'
  return <svg className="ic-guest" aria-hidden="true" viewBox="0 0 160 164" fill={color} stroke={eye} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 168Q18 111 80 111T138 168" fill={['#5acbc9','#fb759d','#98a4ff','#facf57','#76cfff','#ff9860'][id]}/>
    {[0,1].map(i=><g key={i} transform={i?'translate(160 0) scale(-1 1)':''}>
      {id===1?<ellipse cx="52" cy="46" rx="15" ry="43" transform="rotate(-13 52 46)"/>:
        id===2||id===4?<path d="M19 81L23 19Q26 13 66 49Z"/>:
        id===3?<path d="M55 46Q0 23 6 107Q9 128 40 102Z" fill={dark}/>:
        <circle cx="38" cy="48" r="24" fill={dark}/>}
      {id!==3&&<ellipse cx="41" cy="45" rx="8" ry={id===1?26:10} stroke="none" fill={pink}/>}
    </g>)}
    <rect x="15" y="40" width="130" height="100" rx="51"/>
    <ellipse cx="80" cy="109" rx="31" ry="24" fill="#fff4dd" stroke="none"/>
    {[0,1].map(i=><g key={i} transform={i?'translate(160 0) scale(-1 1)':''}>
      {id===5&&<ellipse cx="51" cy="83" rx="18" ry="21" fill={dark}/>}
      <ellipse cx="38" cy="103" rx="11" ry="6" fill={pink} stroke="none"/>
      {mood===2?<path d="M39 86q11 -17 22 0" stroke={id===5?'white':eye} strokeWidth="6" fill="none"/>:
        <g className="ic-eyes"><ellipse cx="51" cy="83" rx="7" ry="10" fill={eye}/><circle cx="49" cy="79" r="3.5" fill="white" stroke="none"/></g>}
      <ellipse cx="32" cy="151" rx="16" ry="11"/>
    </g>)}
    <path d="M75 96Q80 92 85 96L80 101Z" fill={eye}/>
    <path d={mood===0?'M71 117q9 -12 18 0':mood===2?'M65 107Q80 139 95 107Z':'M70 108q10 13 20 0'} fill={mood===2?pink:'none'}/>
    {mood===2&&<text x="112" y="39" stroke="none" fontSize="34">💕</text>}
  </svg>
}
