import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {deviceName} from '../../shared/Device'
import {Icon} from '../../shared/Icons'
import {chime,note} from '../../shared/audio'
import {frames} from '../../engine/input'
import {nextStage,camera,stride,changePieces,cash,money,price,receipt,aisle,entrance,icon,name,pick,route,shelves,start,visit,type Pos} from './store'
import {Cart} from './Shopper'
import './store.css'
export {Cover} from './Shopper'

const register=shelves.length
function savedStage(key:string){
  try{
    const value=Number(localStorage.getItem(key))
    if(value===1||value===2)return value
  }catch{/* Private browsing can disable saves. */}
  return 0
}
function Shop({stage,stock,basket,open}:{stage:number,stock:string[][],basket:string[],open:(n:number)=>void}){
  const world=useRef<HTMLDivElement>(null)
  const shopper=useRef<SVGGElement>(null)
  const facing=useRef(0)
  const pos=useRef<Pos>(start)
  const [trip,go]=useState<{dest:Pos,shelf?:number}|null>(null)
  useEffect(()=>{
    if(!trip)return
    const path=route(pos.current,trip.dest)

    return frames(ms=>{
      const p=pos.current,q=path[0]
      const d=Math.hypot(q.x-p.x,q.y-p.y),speed=ms*.35
      if(d<=speed){pos.current=q;path.shift()}
      else pos.current={x:p.x+(q.x-p.x)*speed/d,y:p.y+(q.y-p.y)*speed/d}
      const {x,y}=pos.current
      if(world.current)world.current.style.transform='translateX('+(-camera(x,stage)/4.2)+'%)'
      if(d)facing.current=Math.atan2(q.x-p.x,p.y-q.y)*180/Math.PI
      if(!path.length&&trip.shelf!==undefined)facing.current=trip.shelf===register?180:0
      shopper.current?.setAttribute('transform','translate('+x+' '+y+') rotate('+facing.current+')')
      if(path.length)return true
      go(null)
      if(trip.shelf!==undefined){open(trip.shelf)}
      return false
    })
  },[trip,open,stage])
  function travel(direction:number){
    const row=Math.max(1,Math.min(3,Math.round((pos.current.y-28)/156)))
    go({dest:{x:start.x+direction*stride,y:28+row*156}})
  }
  return <div className="sl-map" onClick={e=>{
    const r=e.currentTarget.getBoundingClientRect()
    go({dest:aisle({x:(e.clientX-r.left)*420/r.width+camera(pos.current.x,stage),y:Math.max(stage?80:0,(e.clientY-r.top)*590/r.height)},stage)})
  }}>
    <div className="sl-world" ref={world}>
    {shelves.slice(0,stock.length).map(([label,color],i)=><button key={label} className="sl-unit" aria-label={label}
      style={{'--paint':color,left:(entrance(i).x-66)/4.2+'%',top:(entrance(i).y-131)/5.9+'%'} as CSSProperties}
      onClick={e=>{e.stopPropagation();go({dest:entrance(i),shelf:i})}}>
      <b>{label}</b>
      {[0,1].map(k=><span key={k}>{stock[i].slice(k*4,k*4+4).map(icon).join('')}</span>)}
    </button>)}
    <svg viewBox="0 0 420 590" className="sl-walker" aria-hidden="true">
      {trip&&<ellipse cx={trip.dest.x} cy={trip.dest.y} rx="20" ry="8" fill="#fff8" stroke="#208375" strokeDasharray="5 3" strokeWidth="3"/>}
      <g ref={shopper} transform="translate(210 496)"><Cart items={basket.map(icon)} walking={!!trip}/></g>
    </svg>
    </div>
    <button className={'sl-counter'+(basket.length===6?' sl-ready':'')} onClick={e=>{
      e.stopPropagation();go({dest:start,shelf:register})
    }} aria-label="Checkout"><span>🧾</span> Checkout <span>💵</span></button>
    {stage>0&&<nav className="sl-nav" aria-label="Walk to aisles" onClick={e=>e.stopPropagation()}>
      <button onClick={()=>travel(-1)}>← Left</button>
      <button onClick={()=>travel(0)}>Middle</button>
      {stage===2&&<button onClick={()=>travel(1)}>Right →</button>}
    </nav>}
  </div>
}

export function Game(controls:GameControls){
  const [key]=useState(()=>'shopping-list-expansion-'+deviceName())
  const [{list,stock,stage},setTrip]=useState(()=>visit(undefined,savedStage(key)))
  const [basket,put]=useState<string[]>([])
  const [shelf,open]=useState<number|null>(null)
  const [hint,say]=useState('')
  const [round,reset]=useState(0)
  const [done,paid]=useState(false)
  const ready=basket.length===list.length
  const {total,change}=receipt(basket)
  function pay(){
    if(!ready||done||change<0)return
    try{localStorage.setItem(key,String(Math.max(savedStage(key),nextStage(stage))))}catch{/* Keep the upgrade in memory. */}
    paid(true)
    note(840,1320,.14);chime(3,.24);chime(3,.65)
  }
  function choose(item:string){
    const next=pick(list,basket,item)
    if(next===basket){say(name(item)+' isn’t on our list.');note(230,195,.12);return}
    put(next);say(name(item)+' in the cart!');chime(1)
    if(next.length===list.length){open(null);say('All packed! Tap Checkout to pay.')}
  }
  return <main className="sl-game">
    <header><a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>Shopping List</h1><b className="sl-cash">💵 {money(done?change:cash)}</b><SoundButton {...controls}/></header>
    <div className="sl-layout">
      <aside><h2>📝 My list</h2>
        {list.map(item=><div key={item} className={basket.includes(item)?'sl-checked':''}>
          <span>{basket.includes(item)?'✓':icon(item)}</span> {name(item)}
        </div>)}
      </aside>
      <section className="sl-play">
        <div className="sl-room" hidden={shelf!==null}>
          <Shop key={round} stage={stage} stock={stock} basket={basket} open={open}/>
        </div>
        {shelf===register&&<section className="sl-receipt">
          <h2>🧾 Checkout</h2>
          {basket.length===0&&<p>Your cart is empty.</p>}
          {basket.map(item=><div key={item}><span>{item}</span><b>{money(price(item))}</b></div>)}
          <div className="sl-total"><b>Total</b><b>{money(total)}</b></div>
          {ready?<button onClick={pay}>Pay with {money(cash)}</button>:<p>Find the rest of your list to pay.</p>}
          <button onClick={()=>{open(null);say('')}}>‹ Back to store</button>
        </section>}
        {shelf!==null&&shelf!==register&&<div className="sl-close" style={{'--paint':shelves[shelf][1]} as CSSProperties}>
          <div><button onClick={()=>{open(null);say('')}}>‹ Store</button><h2>{shelves[shelf][0]}</h2></div>
          <div className="sl-stock">
            {stock[shelf].map(item=><button key={item} aria-label={name(item)} disabled={basket.includes(item)} onClick={()=>choose(item)}>
              <span>{basket.includes(item)?'✓':icon(item)}</span>{name(item)}<small>{money(price(item))}</small>
            </button>)}
          </div>
        </div>}
        {shelf!==register&&<footer aria-live="polite">{hint||(shelf===null?(stage?'Tap an arrow to explore more shelves!':'Tap the floor to walk or a shelf to look closer.'):'Tap something on your list!')}</footer>}
      </section>
    </div>
    {done&&<section className="sl-win" role="dialog" aria-label="Shopping complete">
      {Array.from({length:52},(_,i)=><i key={i} style={{left:(i*47%100)+'%',animationDelay:(i%13)*.11+'s',background:['#ff728e','#ffe859','#72fadd','#baa1ff'][i%4]}}/>)}
      <div><strong>🎉</strong><h2>All paid!</h2>
        <p>Paid {money(cash)} − {money(total)}</p>
        <b className="sl-change">Your change is {money(change)}</b>
        <p className="sl-pieces">{changePieces(change).map((v,i)=><span key={i} className={v<100?"sl-coin":""}>{v<100?v+"¢":"$"+v/100}</span>)}</p>
        <p>{list.map(icon).join(' ')}</p>
        {stage<2&&<p className="sl-unlock">✨ Three new shelves on the {stage===0?'left':'right'}!</p>}
        <button onClick={()=>{paid(false);setTrip(visit(stock,nextStage(stage)));put([]);say('');open(null);reset(n=>n+1)}}>New shopping list</button>
        <a href="#hub">Back to games</a>
      </div>
    </section>}
  </main>
}
