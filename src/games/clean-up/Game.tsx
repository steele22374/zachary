import {useState,useEffect,type CSSProperties} from 'react'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {chime,note} from '../../shared/audio'
import type {GameControls} from '../../shared/types'
import {colors,houses,rooms,titles,finish,fresh,jobs,restart,type Progress,type Job} from './chores'
import {Cottage,Sponge} from './Art'
import {Picture} from './Picture'
import {sets} from './MatchThree'
import {Activity} from './Activities'
import './clean.css'

const key='becca-clean-up-v1'
function load():Progress{
  try{
    const data=JSON.parse(localStorage.getItem(key)??'null')
    if(Number.isSafeInteger(data?.coins)&&houses.every((_,i)=>Array.isArray(data.done[i])))return data
  }catch{/* Private browsing can block storage. */}
  return fresh()
}

export function Cover(){
  return <div className="cu-cover"><Cottage id={0}/><Sponge/><span>✨</span></div>
}
const hints:Record<Job,string>={
  dishes:'🍽️',fridge:'🍎',toys:'🧸',bed:'🛏️',mirror:'🪞',bath:'🛁',sort:'🧺',wash:'🫧',away:'🧦',rug:'🍿',pairs:'👟',leaves:'🍂',water:'🌷'
}

export function Game(controls:GameControls){
  const [progress,setProgress]=useState(load)
  const [house,setHouse]=useState(-1)
  const [room,setRoom]=useState(-1)
  const [reward,setReward]=useState(0)
  const [playing,setPlaying]=useState<Job>()
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch{/* Keep playing in memory. */}},[progress])
  const done=progress.done[house]??[]
  const total=house<0?0:jobs(house).length
  const current=rooms[room]
  const next=current?.jobs.find(job=>!done.includes(job))
  function back(){
    setReward(0)
    if(playing){setPlaying(undefined);setRoom(-1)}
    else setHouse(-1)
  }
  function complete(){
    if(!playing||reward)return
    const updated=finish(progress,house,playing)
    setReward(updated.coins-progress.coins)
    setProgress(updated)
    chime(updated.done[house].length===total?5:3,.35)
  }
  return <main className="cu" style={{'--paint':colors[house]??colors[0],'--wall':current?.wall??'#fffbea'} as CSSProperties}>
    <header>
      <a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      {house>=0&&<button className="circle" aria-label={playing?'Rooms':'Houses'} onClick={back}>↩</button>}
      <h1>Clean Up</h1>
      <strong aria-label="Allowance" key={progress.coins}>🪙 {progress.coins}</strong>
      <SoundButton {...controls}/>
    </header>
    <section>
      {house<0?<><h2><Sponge/> Pick a house!</h2>
        <div className="cu-houses">{houses.map((name,i)=>
          <button key={name} onClick={()=>{note(400,760,.18);setHouse(i)}} style={{'--paint':colors[i]} as CSSProperties}>
            <Cottage id={i}/><b>{name}</b><small>{i+3} rooms {progress.done[i].length===jobs(i).length?'🏆':progress.done[i].length?'⭐':''}</small>
          </button>)}</div>
        <p>🧽 +2 🪙　 🏡 +5 🪙</p>
      </>:!playing?<><h2>{houses[house]} <small>⭐ {done.length}/{total}</small></h2>
        <div className="cu-house">
          <div className="cu-roof"><Sponge/></div>
          <div className={'cu-rooms '+(house>=2?'cu-wide':'')}>{rooms.slice(0,house+3).map((r,i)=>{
            const job=r.jobs.find(j=>!done.includes(j))
            return <button key={r.name} disabled={!job} style={{'--wall':r.wall} as CSSProperties} onClick={()=>{
              setRoom(i);setPlaying(job);note(460,820,.18)
            }}><b>{r.name}</b><span>{r.icon}</span>
            <small>{r.jobs.map(j=><i key={j}>{done.includes(j)?'✅':hints[j]}</i>)}</small></button>
          })}</div>
        </div>
        {done.length===total?<button className="cu-go" onClick={()=>setProgress(restart(progress,house))}>🔄 Play again</button>:<p>👆 Pick a room!</p>}
      </>:<div className="cu-board" key={playing}>
        <h2><Sponge/> {titles[playing]}</h2>
        <div className="cu-task" inert={!!reward}><Activity job={playing} complete={complete}/></div>
        {!!reward&&<div className="cu-prize" role="status">
          {Array.from({length:22},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:(i%7)*.12+'s'}}>{['✨','🪙','💖'][i%3]}</i>)}
          <article>{playing in sets?<Picture job={playing as keyof typeof sets}/>:<Sponge/>}<h2>{reward>2?'🏆 All clean!':next?'Great job!':'Room clean!'}</h2>
            <p>+2 🪙 {reward>2&&' + 5 🪙'}</p>
            <button className="cu-go" onClick={()=>{
              if(next){setReward(0);setPlaying(next)}
              else back()
            }}>{next?hints[next]+' Next ➜':'🏡 Rooms'}</button>
          </article>
        </div>}
      </div>}
    </section>
  </main>
}
