import {useState} from 'react'
import {Icon} from './icons'
import {buy,games,menus,useItem,type Pocket} from './role'
import type {Kind} from './town'

const roll=(max:number)=>Math.floor(Math.random()*max)
function puzzle(){
  const a=1+roll(9),b=1+roll(9)
  return {a,b,answers:[a+b,a+b+1,a+b-1].sort(()=>Math.random()-.5)}
}

export function Activities({kind,page,pocket,finish}:{kind:Kind,page:'bag'|'shop'|'play',pocket:Pocket,finish:(p:Pocket,text:string)=>void}){
 const [math]=useState(puzzle)
 const [hits,setHits]=useState<number[]>([])
 const [hint,say]=useState('')
 const [targets]=useState(()=>Array.from({length:9},(_,i)=>i).sort(()=>Math.random()-.5).slice(0,4))
 function win(){
   finish({...pocket,coins:pocket.coins+3,stars:pocket.stars+1},'Great job! +3 coins and a star')
 }
 const wallet=<div className="lt-wallet"><Icon name="Coin"/>{pocket.coins}<Icon name="Star"/>{pocket.stars}<Icon name="Bag"/>{pocket.bag.length}/8</div>
 if(page==='bag')return <>
   <h2>My backpack</h2>{wallet}
   <p>{pocket.bag.length?'Tap to use an item and get a star!':'Visit a shop to fill your bag.'}</p>
   <div className="lt-stock">{pocket.bag.map((item,i)=><button key={i} onClick={()=>finish(useItem(pocket,i),
    item==='Book'?'Story time! +1 star':item==='Ball'?'Bounce! +1 star':'Yum! +1 star')}><Icon name={item}/>{item}</button>)}</div>
 </>
 if(page==='shop')return <>
   <h2>{kind}</h2>{wallet}
   <p>{pocket.bag.length>=8?'Your bag is full. Use something first!':pocket.coins<2?'Play an activity to earn coins.':'Pick something to take with you.'}</p>
   <div className="lt-stock">{menus[kind]?.map(item=><button key={item} disabled={pocket.coins<2||pocket.bag.length>=8}
     onClick={()=>finish(buy(pocket,item),item+' packed!')}><Icon name={item}/>{item}<small>2 coins</small></button>)}</div>
 </>
 if(kind==='School')return <>
   <h2>Math class</h2>
   <div className="lt-chalk">{math.a} + {math.b} = ?</div>
   <div className="lt-stock">{math.answers.map(n=><button key={n} onClick={()=>n===math.a+math.b?win():say('Try again!')}>{n}</button>)}</div>
   <p role="status">{hint||'Pick the answer to earn 3 coins.'}</p>
 </>
 const [title,,goal,other]=games[kind as keyof typeof games]||games.House
 return <>
   <h2>{title}</h2>
   <div className="lt-wallet">Tap <Icon name={goal}/> {hits.length} / 4</div>
   <div className="lt-stock">{Array.from({length:9},(_,i)=>{
     const found=hits.includes(i),target=targets.includes(i)
     const icon=target?goal:other
     return <button key={i} aria-label={icon} disabled={found} onClick={()=>{
       if(!target)return say('Try a different one')
       if(hits.length===3)return win()
       setHits([...hits,i]);say('Nice!')
     }}><Icon name={found?'Done':icon}/></button>
   })}</div>
   <p role="status">{hint||'Find all four to earn 3 coins.'}</p>
 </>
}
