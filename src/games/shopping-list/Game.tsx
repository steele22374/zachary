import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {chime,note} from '../../shared/audio'
import {frames} from '../../engine/input'
import {aisle,entrance,icon,name,pick,route,shelves,start,visit,type Pos} from './store'
import {Shopper} from './Shopper'
import './store.css'
export {Cover} from './Shopper'

function Shop({stock,open}:{stock:string[][],open:(n:number)=>void}){
  const shopper=useRef<SVGGElement>(null)
  const pos=useRef<Pos>(start)
  const [trip,go]=useState<{dest:Pos,shelf?:number}|null>(null)
  useEffect(()=>{
    if(!trip)return
    const path=route(pos.current,trip.dest)
    let steps=0
    return frames(ms=>{
      const p=pos.current,q=path[0]
      const d=Math.hypot(q.x-p.x,q.y-p.y),speed=ms*.49
      if(d<=speed){pos.current=q;path.shift()}
      else pos.current={x:p.x+(q.x-p.x)*speed/d,y:p.y+(q.y-p.y)*speed/d}
      const {x,y}=pos.current
      steps+=ms
      const hop=path.length?Math.abs(Math.sin(steps*.021))*5:0
      shopper.current?.setAttribute('transform','translate('+x+' '+(y+8-hop)+')')
      if(path.length)return true
      go(null)
      if(trip.shelf!==undefined){open(trip.shelf)}
      return false
    })
  },[trip,open])
  return <div className="sl-map" onClick={e=>{
    const r=e.currentTarget.getBoundingClientRect()
    go({dest:aisle({x:(e.clientX-r.left)*420/r.width,y:(e.clientY-r.top)*524/r.height})})
  }}>
    {shelves.map(([label,color],i)=><button key={label} className="sl-unit" aria-label={label}
      style={{'--paint':color,left:i%2?'56.43%':'12.14%',top:(53+156*Math.floor(i/2))/5.24+'%'} as CSSProperties}
      onClick={e=>{e.stopPropagation();go({dest:entrance(i),shelf:i})}}>
      <b>{label}</b>
      {[0,1].map(k=><span key={k}>{stock[i].slice(k*4,k*4+4).map(icon).join('')}</span>)}
    </button>)}
    <svg viewBox="0 0 420 524" className="sl-walker" aria-hidden="true">
      {trip&&<ellipse cx={trip.dest.x} cy={trip.dest.y+10} rx="20" ry="8" fill="#fff8" stroke="#208375" strokeDasharray="5 3" strokeWidth="3"/>}
      <g ref={shopper} transform="translate(210 504)"><Shopper/></g>
    </svg>
  </div>
}

export function Game(controls:GameControls){
  const [{list,stock},setTrip]=useState(visit)
  const [basket,put]=useState<string[]>([])
  const [shelf,open]=useState<number|null>(null)
  const [hint,say]=useState('')
  const [round,reset]=useState(0)
  const done=basket.length===list.length
  function choose(item:string){
    const next=pick(list,basket,item)
    if(next===basket){say(name(item)+' isn’t on our list.');note(230,195,.12);return}
    put(next);say(name(item)+' in the cart!');chime(1)
    if(next.length===list.length){chime(3,.24);chime(3,.65)}
  }
  return <main className="sl-game">
    <header><a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>Shopping List</h1><SoundButton {...controls}/></header>
    <div className="sl-layout">
      <aside><h2>📝 My list</h2>
        {list.map(item=><div key={item} className={basket.includes(item)?'sl-checked':''}>
          <span>{basket.includes(item)?'✓':icon(item)}</span> {name(item)}
        </div>)}
      </aside>
      <section className="sl-play">
        <div className="sl-room" hidden={shelf!==null}>
          <Shop key={round} stock={stock} open={open}/>
        </div>
        {shelf!==null&&<div className="sl-close" style={{'--paint':shelves[shelf][1]} as CSSProperties}>
          <div><button onClick={()=>{open(null);say('')}}>‹ Store</button><h2>{shelves[shelf][0]}</h2></div>
          <div className="sl-stock">
            {stock[shelf].map(item=><button key={item} aria-label={name(item)} disabled={basket.includes(item)} onClick={()=>choose(item)}>
              <span>{basket.includes(item)?'✓':icon(item)}</span>{name(item)}
            </button>)}
          </div>
        </div>}
        <footer aria-live="polite">{hint||(shelf===null?'Tap the floor to walk or a shelf to look closer.':'Tap something on your list!')}</footer>
      </section>
    </div>
    {done&&<section className="sl-win" role="dialog" aria-label="Shopping complete">
      {Array.from({length:52},(_,i)=><i key={i} style={{left:(i*47%100)+'%',animationDelay:(i%13)*.11+'s',background:['#ff728e','#ffe859','#72fadd','#baa1ff'][i%4]}}/>)}
      <div><strong>🎉</strong><h2>You found everything!</h2>
        <p>{list.map(icon).join(' ')}</p>
        <button onClick={()=>{setTrip(visit());put([]);say('');open(null);reset(n=>n+1)}}>New shopping list</button>
        <a href="#hub">Back to games</a>
      </div>
    </section>}
  </main>
}
