import {useState} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {chime,note} from '../../shared/audio'
import {Dessert,Guest,guests} from './Counter'
import {customer,empty,extras,flavors,price,review,scoop,toggle,type Treat,type Base} from './shop'
import './shop.css'

const sample:Treat={base:'Cone',scoops:[3,2],toppings:[0,1]}
const bankKey='scoop-city-register-v1'
function load(){
  try{
    const saved=Number(localStorage.getItem(bankKey))
    if(Number.isSafeInteger(saved)&&saved>=0)return saved
  }catch{/* Play without storage. */}
  return 0
}

export function Cover(){
  return <div className="ic-cover" aria-hidden="true"><Guest id={1} mood={2}/><Dessert treat={sample} cover/></div>
}
function Vessel({base}:{base:Base}){
  return <svg className="ic-vessel" viewBox="0 0 44 44" stroke="#713746" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
    {base==='Cone'?<>
      <path d="M6 8H38L22 42Z" fill="#ffba51"/>
      <path d="M13 12L26 26M31 12L18 26M21 11L31 20M23 11L13 20" stroke="#b35d28" strokeWidth="2"/>
      <ellipse cx="22" cy="8" rx="16" ry="5" fill="#ce723b"/>
    </>:<>
      <path d="M4 11H40L35 36Q22 43 9 36Z" fill="#ff7b93"/>
      <path d="M12 12L16 37M32 12L28 37" stroke="white" strokeWidth="5"/>
      <ellipse cx="22" cy="11" rx="19" ry="6" fill="#fff1cc"/>
    </>}
  </svg>
}

function Ticket({order,treat}:{order:Treat,treat:Treat}){
  const list=(ids:number[],kind:'scoops'|'toppings')=>ids.map(i=>{
    const [name,icon]=kind==='scoops'?flavors[i]:extras[i]
    return <span className={treat[kind].includes(i)?'got':''} key={name}>
      <b style={{background:kind==='scoops'?flavors[i][2]:'#ffe9ca'}}>{icon}</b>{name}
    </span>
  })
  return <div className="ic-ticket">
    <span className={treat.base===order.base?'got':''}><b><Vessel base={order.base}/></b>{order.base}</span>
    <i/>{list(order.scoops,'scoops')}<i/>{list(order.toppings,'toppings')}
  </div>
}

export function Game(controls:GameControls){
  const [request,setRequest]=useState(()=>customer())
  const [history,setHistory]=useState<Treat[]>(()=>[empty()])
  const [receipt,setReceipt]=useState<ReturnType<typeof review>>()
  const [cash,setCash]=useState(load)
  const {order,guest}=request
  const treat=history[history.length-1]
  function build(next:Treat){
    if(receipt||next===treat)return
    note(370+next.scoops.length*90,900,.14)
    setHistory([...history.slice(-20),next])
  }
  function serve(){
    if(!treat.scoops.length||receipt)return
    const bill=review(order,treat)
    setReceipt(bill)
    setCash(cash+bill.total)
    try{localStorage.setItem(bankKey,String(cash+bill.total))}catch{/* Keep the till open in memory. */}
    chime(bill.happy+1)
  }
  function next(){
    setRequest(customer(request))
    setHistory([empty()])
    setReceipt(undefined)
    note(380,700,.18)
  }
  const title=guests[guest]
  return <main className="ic">
    <header>
      <a href="#hub" className="circle" aria-label="Home"><Icon name="home"/></a>
      <h1>Scoop City</h1>
      <strong key={cash} aria-label={'Register $'+cash}>💵 ${cash}</strong>
      <SoundButton {...controls}/>
    </header>
    <div className="ic-shop">
      <div className={'ic-customer mood'+receipt?.happy} key={guest}>
        <Guest id={guest} mood={receipt?.happy??-1}/>
        <div className="ic-bubble">
          <h2>{title} <span>{receipt?receipt.text:'Can I have this, please?'}</span> {!receipt&&<em>${price(order)}</em>}</h2>
          <Ticket order={order} treat={treat}/>
        </div>
      </div>
      <section className="ic-display" aria-label="Ice cream turntable">
        <div className="ic-plate"/>
        <Dessert treat={treat}/>
        <div className="ic-drag">↔ Drag to spin</div>
      </section>
      {receipt?<section className="ic-tools ic-receipt" aria-live="polite">
        <div className="ic-love">{['😕','😊','🤩'][receipt.happy]}</div>
        <h2>{title} paid you!</h2>
        <div><span>🍦 Order</span><b>${receipt.cost}</b></div>
        <div><span>💗 Tip</span><b>+${receipt.tip}</b></div>
        <div><span>Total</span><b>${receipt.total}</b></div>
        <button className="ic-serve" onClick={next}>Next customer ➜</button>
      </section>:<section className="ic-tools" aria-label="Make your ice cream">
        <div className="ic-base">
          {(['Cup','Cone'] as const).map(base=><button key={base} aria-pressed={treat.base===base}
            onClick={()=>{if(treat.base!==base)build({...treat,base})}}><Vessel base={base}/>{base}</button>)}
          <button aria-label="Undo" disabled={history.length===1} onClick={()=>setHistory(history.slice(0,-1))}>↶</button>
          <button aria-label="Start over" disabled={history.length===1} onClick={()=>setHistory([empty()])}>🗑️</button>
        </div>
        <h3>Scoops <small>{treat.scoops.length}/3</small></h3>
        <div className="ic-picks">{flavors.map(([name,icon,color],i)=>
          <button key={name} disabled={treat.scoops.length>=3} onClick={()=>build(scoop(treat,i))} aria-label={name+' scoop'}>
            <b style={{backgroundColor:color}}>{icon}</b>{name}
            {treat.scoops.includes(i)&&<i>{treat.scoops.filter(x=>x===i).length}</i>}
          </button>)}</div>
        <h3>Toppings <small>{treat.toppings.length}/2</small></h3>
        <div className="ic-picks">{extras.map(([name,icon],i)=>
          <button key={name} aria-pressed={treat.toppings.includes(i)} disabled={!treat.scoops.length||treat.toppings.length===2&&!treat.toppings.includes(i)}
            onClick={()=>build(toggle(treat,i))} aria-label={name+' topping'}>
            <b>{icon}</b>{name}
          </button>)}</div>
        <button className="ic-serve" disabled={!treat.scoops.length} onClick={serve}>🤝 Serve {title}</button>
      </section>}
    </div>
  </main>
}
