import {useRef,useState,type PointerEvent} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {note,chime} from '../../shared/audio'
import {Background,Dirt,Furniture,Storage,Tool} from './Art'
import {rooms,spots,begin,rub,start,finished,put,inside,type Point,type Stroke} from './room'
import './real.css'

export function Cover(){
  return <div className="rc-cover"><svg viewBox="0 0 400 200" fill="none" stroke="#513047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" textAnchor="middle" aria-hidden="true">
    <path d="M0 150Q110 120 206 155T400 135V210H0" fill="#ffe1a8" stroke="none"/>
    <g transform="translate(-111 -36) scale(.72)"><Furniture room={rooms[0]}/></g>
    <g transform="translate(180 135) scale(1.34)"><Tool brush/></g>
    <g transform="translate(295 122) rotate(22) scale(1.48)"><Tool brush={false}/></g>
    <text x="217" y="53" fontSize="50" stroke="none" fill="#fff">✨</text>
  </svg></div>
}

type Gesture={id:number,item:number,stroke:Stroke,clean:number}
function point(e:PointerEvent<SVGSVGElement>){
  const r=e.currentTarget.getBoundingClientRect()
  return {x:(e.clientX-r.left)*600/r.width,y:(e.clientY-r.top)*530/r.height}
}
export function Game(controls:GameControls){
  const [index,setIndex]=useState(0)
  const [states,setStates]=useState(()=>rooms.map(start))
  const gesture=useRef<Gesture|null>(null)
  const [held,setHeld]=useState<{item:number,p:Point}>()
  const room=rooms[index],state=states[index]
  function cancel(){
    gesture.current=null
    setHeld(undefined)
  }
  function update(next:typeof state){
    setStates(prev=>prev.map((s,i)=>index===i?next:s))
    if(finished(next))chime(3)
    else note(470,860,.16)
  }
  function down(e:PointerEvent<SVGSVGElement>){
    if(!e.isPrimary||gesture.current||e.button!==0)return
    const p=point(e)
    const item=state.places.findIndex((place,i)=>{
      const pos=spots[place]
      return !state.putAway.includes(i)&&Math.hypot(p.x-pos.x,p.y-pos.y)<=55
    })
    if(item===-1&&(state.clean===1||(!inside(p)&&!(room.clean==='toilet'&&Math.hypot(p.x-380,p.y-166)<40))))return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current={id:e.pointerId,item,stroke:begin(p),clean:state.clean}
    setHeld({item,p})
  }
  function move(e:PointerEvent<SVGSVGElement>){
    const g=gesture.current
    if(!g||g.id!==e.pointerId)return
    const p=point(e)
    if(g.item===-1){
      const next=rub(g.stroke,p,g.clean)
      g.stroke=next.stroke
      if(next.clean!==g.clean){
        g.clean=next.clean
        update({...state,clean:g.clean})
        if(g.clean===1){cancel();return}
      }
    }
    setHeld({item:g.item,p})
  }
  function up(e:PointerEvent<SVGSVGElement>){
    const g=gesture.current
    if(!g||g.id!==e.pointerId)return
    if(g.item>=0){
      const next=put(state,g.item,point(e))
      if(next!==state)update(next)
    }else move(e)
    cancel()
  }
  const done=finished(state)
  return <main className="rc">
    <header>
      <a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>Real Cleanup Game</h1>
      <SoundButton {...controls}/>
    </header>
    <div className="rc-layout">
      <nav aria-label="Choose a room">{rooms.map((r,i)=>
        <button key={r.name} aria-label={r.name} aria-pressed={index===i} style={{background:r.color}} onClick={()=>{cancel();setIndex(i)}}>
          <span>{r.icon}</span>{r.name}{finished(states[i])&&<b>✨</b>}
        </button>)}
      </nav>
      <div className="rc-scene">
        <svg key={index} className="rc-room" viewBox="0 0 600 530" stroke="#52334b" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" textAnchor="middle"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={cancel}
          aria-label={room.name+' • Drag items to '+room.labels.join(' or ')+'. Rub the '+room.clean+' back and forth.'}>
          <Background room={room}/>
          {[0,1].map(side=><Storage key={side} room={room} side={side} state={state} lit={held!==undefined&&held.item>=0&&held.item%2===side}/>)}
          <Furniture room={room}/>
          <Dirt clean={state.clean} brush={room.clean==='toilet'} tool={held?.item===-1?held.p:undefined}/>
          {room.items.map((icon,i)=>{
            if(state.putAway.includes(i)||held?.item===i)return null
            const p=spots[state.places[i]]
            return <g key={i} transform={'translate('+p.x+' '+p.y+')'} className="rc-object">
              <ellipse cy="26" rx="33" ry="9" stroke="none" fill="#8f575733"/>
              <text y="20" fontSize="65" stroke="none" transform={'rotate('+(i%2?9:-11)+')'}>{icon}</text>
            </g>
          })}
          {held&&held.item>=0&&<text x={held.p.x} y={held.p.y+4} fontSize="83" stroke="none" className="rc-lift">{room.items[held.item]}</text>}
        </svg>
        {done&&<button className="rc-again" aria-label="Clean this room again" onClick={()=>update(start())}>🔄</button>}
      </div>
      <div className="rc-tip" aria-live="polite">{done?'✨ All clean!':<>
        {state.putAway.length<6&&<span>👆 Drag & sort</span>}
        {state.clean<1&&<span>↔ Scrub the {room.clean}</span>}
      </>}</div>
    </div>
  </main>
}
