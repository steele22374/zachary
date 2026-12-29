import {useState} from 'react'
import {Icon} from '../../shared/Icons'
import {SoundButton} from '../../shared/SoundButton'
import {chime,note} from '../../shared/audio'
import type {GameControls} from '../../shared/types'
import {places,friends,find,score,spots,start,type Friend} from './hunt'
import {Animal} from './Friends'
import {Backdrop,Hideout} from './Scenery'
import './find.css'

function Picture({name}:{name:Friend}){
  return <svg viewBox="-54 -55 108 105" aria-hidden="true"><Animal name={name}/></svg>
}

export function Cover(){
  return <div className="fa-cover"><svg viewBox="0 0 720 365" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <Backdrop place={0}/>
    <g transform="translate(188 281) scale(2.4)"><Animal name="Bunny"/></g>
    <g transform="translate(506 237) scale(2.2)"><Animal name="Owl"/></g>
    <g transform="translate(352 201) scale(3.5)"><Animal name="Fox"/></g>
    {[0,1,2,3].map(i=><g key={i} transform={'translate('+i*233+' 352) scale(2)'}><Hideout place={0} index={i} front/></g>)}
  </svg></div>
}

export function Game(controls:GameControls){
  const [hunt,setHunt]=useState(start)
  const [place,select]=useState<number|null>(null)
  const [hint,setHint]=useState(-1)
  const [last,setLast]=useState(-1)
  const [rustle,setRustle]=useState({index:-1,n:0})
  const points=score(hunt)
  const complete=points===places.length*30
  const world=place===null?null:hunt[place]
  function go(i:number|null){
    select(i)
    setHint(-1)
    setLast(-1)
    setRustle({index:-1,n:0})
    note(440,740,.12)
  }
  function tap(index:number){
    if(place===null||!world||world.found.includes(index))return
    const next=find(hunt,place,index)
    if(next===hunt){
      setRustle({index,n:rustle.n+1})
      note(270,140,.12)
      return
    }
    setHunt(next)
    setLast(index)
    setHint(-1)
    chime(world.found.length===2?2:1)
  }
  return <main className="fa">
    <header>
      <a className="circle" aria-label="Home" href="#hub"><Icon name="home"/></a>
      <h1>Find the animal</h1>
      <SoundButton {...controls}/>
    </header>
    <div className="fa-wrap">
      {world&&place!==null?<div className="fa-bar">
        <button aria-label="Choose a habitat" onClick={()=>go(null)}>❮ 🗺️</button>
        <b>{places[place][0]}</b>
        <span aria-live="polite">⭐ {points}</span>
      </div>:<div className="fa-bar"><b>{complete?'All friends found!':'Pick a place!'}</b><span>⭐ {points}</span></div>}
      {world&&place!==null?<section className="fa-search">
        <div className="fa-tray">
          {friends(place).map((name,i)=>{
            const found=world.found.includes(world.hidden[i])
            return <div key={name} className={found?'fa-yes':''}><Picture name={name}/><span>{name}</span>{found&&<strong>✓</strong>}</div>
          })}
          <button aria-label="Show a hint" onClick={()=>{
            setHint(world.hidden.find(i=>!world.found.includes(i))??-1)
            note(600,960,.16)
          }} disabled={world.found.length===3}>💡</button>
        </div>
        <div className="fa-scene">
          <svg viewBox="0 0 720 560" aria-hidden="true">
            <Backdrop place={place}/>
            {spots.map(([x,y],i)=>{
              const which=world.hidden.indexOf(i)
              const done=world.found.includes(i)
              return <g key={i} transform={'translate('+x+' '+y+')'}>
                <g key={rustle.index===i?rustle.n:0} className={rustle.index===i?'fa-shake':''}>
                  <Hideout place={place} index={i}/>
                  {which>=0&&!done&&<g transform={'translate(0 '+(-31+which*4)+') rotate('+((i%3-1)*12)+') scale(.95)'}>
                    <g className="fa-peek"><Animal name={friends(place)[which]}/></g>
                  </g>}
                  <Hideout place={place} index={i} front/>
                </g>
                {hint===i&&<circle className="fa-ring" cy="-35" r="46" fill="none" stroke="#fff763" strokeWidth="7"/>}
              </g>
            })}
            {world.found.map(i=><g key={i} transform={'translate('+spots[i][0]+' '+(spots[i][1]-44)+')'}>
              <g className="fa-pop">
                <circle r="50" fill="#fff2b8" stroke="#ffbe44" strokeWidth="5"/>
                <Animal name={friends(place)[world.hidden.indexOf(i)]}/>
                <path d="M23 27L33 38L52 15" stroke="#118e74" strokeWidth="9" fill="none" strokeLinecap="round"/>
              </g>
              {i===last&&<text className="fa-float" textAnchor="middle" fontSize="38" y="-45" fill="#ffec53" stroke="#57305a" strokeWidth="6" paintOrder="stroke">+10</text>}
            </g>)}
          </svg>
          {spots.map(([x,y],i)=><button className="fa-spot" key={i} disabled={world.found.includes(i)}
            aria-label={world.hidden.includes(i)?friends(place)[world.hidden.indexOf(i)]:'Look here '+(i+1)}
            style={{left:x/7.2+'%',top:(y-32)/5.6+'%'}} onClick={()=>tap(i)}/>)}
        </div>
        {world.found.length===3?<div className="fa-win" role="status">
          <b>{complete?'🏆 All 18 found!':'✨ You found all 3!'}</b>
          {complete?<button onClick={()=>{setHunt(start());go(null)}}>↻ Play again</button>:
          <button onClick={()=>go(null)}>🗺️ More places ➜</button>}
        </div>:<p>Tap the hidden friends!　{world.found.length} / 3</p>}
      </section>:<>
        <div className="fa-map">
          {places.map(([name],i)=><button key={name} onClick={()=>go(i)} aria-label={name}>
            <svg viewBox="0 0 720 475" aria-hidden="true">
              <Backdrop place={i}/>
              <g transform="translate(360 295) scale(4.2)"><Animal name={friends(i)[0]}/></g>
              {[0,1,2].map(j=><g key={j} transform={'translate('+(j*290+70)+' 437) scale(2.4)'}><Hideout place={i} index={j+2} front/></g>)}
            </svg>
            <div>{name}<span>{hunt[i].found.length===3?'✅':hunt[i].found.length+'/3'}</span></div>
          </button>)}
        </div>
        {complete?<button onClick={()=>setHunt(start())}>↻ Play again</button>:<p>3 friends in each place　·　⭐ +10 each</p>}
      </>}
    </div>
  </main>
}
