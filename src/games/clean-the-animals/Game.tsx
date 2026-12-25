import {useRef,useState,type PointerEvent} from 'react'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {deviceName} from '../../shared/Device'
import type {GameControls} from '../../shared/types'
import {chime,note} from '../../shared/audio'
import {point,useDrag} from '../../engine/input'
import {Pet} from './Pet'
import {blank,choices,colors,finish,grade,pets,request,restore,sections,spots,steps,stroke,type Visit} from './salon'
import './salon.css'

const fresh=()=>spots.map(()=>0)
const tools=['🧼','🚿','🧺','🪮']
const icons=['🎀','🧣','👓','✨']
const instructions=['Scrub the mud','Rinse the bubbles','Towel off the drops','Brush the tufts']
const sample=blank()
sample[0]={item:0,color:0}
sample[1]={item:3,color:3}
export function Cover(){
  return <div className="ca-cover"><Pet id={0} look={sample}/></div>
}
function Studio(){
  return <div className="ca-room" aria-hidden="true">
    <div className="ca-mirror"/>
    <div className="ca-shelf"><i/><i/><i/></div>
    <div className="ca-towels"><i/><i/><i/></div>
    <div className="ca-table"/>
  </div>
}

export function Game(controls:GameControls){
  const [key]=useState(()=>'clean-animals-v1-'+deviceName())
  const [book,setBook]=useState(()=>{
    try{return restore(localStorage.getItem(key))}catch{return restore(null)}
  })
  const [mode,setMode]=useState<'care'|'style'|'show'>('care')
  const [care,setCare]=useState(fresh)
  const [look,setLook]=useState(blank)
  const [wish,setWish]=useState(()=>request())
  const [slot,select]=useState(0)
  const [photo,setPhoto]=useState<Visit>()
  const [saved,setSaved]=useState(true)
  const album=useRef<HTMLDialogElement>(null)
  const previous=useRef<number[]>([])
  const pass=useRef(0)
  const finished=mode==='show'
  const id=finished?book.photos[0].id:book.queue[0]
  const [name,species]=pets[id]
  const step=Math.min(...care)
  const clean=step===steps.length
  const score=grade(care,look,wish)
  const remaining=care.filter(n=>n===step).length
  const wants=choices[wish.slot][wish.item]
  const [favorite,tint]=colors[wish.color]

  function style(){
    select(wish.slot)
    setMode('style')
  }
  function groom(from:number[],to:number[],stage:number){
    if(stage!==step||clean)return
    const updated=stroke(care,stage,from,to)
    const left=updated.filter(n=>n===stage).length
    if(left===remaining)return
    setCare(updated)
    if(!left){
      chime(1)
      if(stage===3)style()
    }else note(330+(6-left)*70,690,.11)
  }
  const drag=useDrag(mode==='care',(e:PointerEvent<HTMLDivElement>)=>{
    const p=point(e,360,350), here=[p.x,p.y]
    if(e.type==='pointerdown'){previous.current=here;pass.current=step}
    groom(previous.current,here,pass.current)
    previous.current=here
  })
  function wear(item:number,color=look[slot].color){
    setLook(look.map((l,i)=>i===slot?{item,color}:l))
    note(520,800,.12)
  }
  function judge(){
    if(finished)return
    const updated=finish(book,{id,look,wish,care,points:score.points})
    setBook(updated)
    try{localStorage.setItem(key,JSON.stringify(updated));setSaved(true)}catch{setSaved(false)}
    setMode('show')
    chime(score.stars)
  }
  function next(){
    setCare(fresh());setLook(blank());setWish(request());setMode('care')
  }
  return <main className="ca-game">
    <header>
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>Clean the Animals</h1>
      <strong className="ca-money">${book.cash}</strong>
      <button className="ca-book" onClick={()=>{setPhoto(undefined);album.current?.showModal()}}>📖 Looks {book.photos.length}/{pets.length}</button>
      <SoundButton {...controls}/>
    </header>
    <div className="ca-layout">
      <section className="ca-stage">
        <Studio/>
        <div className="ca-title"><b>{name}</b> the {species}</div>
        <div className="ca-client" {...drag}>
          <Pet id={id} look={look} care={care}/>
          {mode==='care'&&spots.map(([x,y],i)=>care[i]===step&&<button key={i}
            aria-label={steps[step]+' spot '+(i+1)} style={{left:x/3.6+'%',top:y/3.5+'%'}}
            onClick={e=>{if(e.detail===0)groom([x,y],[x,y],step)}}/>)}
        </div>
      </section>
      <section className="ca-panel">
        {finished?<div className="ca-result">
          <h2>{score.stars===5?'Salon superstar!':score.stars>=3?'Looking good!':'Nice start!'}</h2>
          <div className="ca-stars" aria-label={score.stars+' stars'}>{'★'.repeat(score.stars)}<span>{'★'.repeat(5-score.stars)}</span></div>
          <strong>{score.points}/100 · Earned ${score.points}</strong>
          <div className="ca-scores"><span>Wash & dry <b>{score.clean}/40</b></span><span>Brushing <b>{score.brush}/20</b></span><span>Style <b>{score.style}/20</b></span><span>Wishes <b>{score.wishPoints}/20</b></span></div>
          <p>{!clean?'Finish every grooming step for more points.':!score.match?'I wanted '+wants+' from '+sections[wish.slot]+'.':!score.favorite?'I love '+favorite.toLowerCase()+' accessories!':score.style<20?'Try styling two different areas.':'You nailed my dream look!'}</p>
          <button className="ca-primary" onClick={next}>Next animal →</button>
        </div>:<>
          <div className="ca-wish" aria-live="polite">
            <b>{name} loves</b>
            <span className={score.match?'met':''}>{sections[wish.slot]} · {wants} {score.match?'✓':''}</span>
            <span className={score.favorite?'met':''}><i style={{background:tint}}/>{favorite} {score.favorite?'✓':''}</span>
          </div>
          <nav>
            <button aria-pressed={mode==='care'} onClick={()=>setMode('care')}>Groom {clean?'✓':(step+1)+'/4'}</button>
            <button aria-pressed={mode==='style'} onClick={style}>Style ✦</button>
          </nav>
          {mode==='care'?<>
            <div className="ca-tools">{steps.map((tool,i)=><div key={tool} className={i===step?'current':i<step?'done':''}>
              <span>{i<step?'✓':tools[i]}</span>{tool}
            </div>)}</div>
            {clean?<button className="ca-primary" onClick={style}>Pick a look →</button>:<div aria-live="polite" className="ca-guide">
              <h2>{instructions[step]}</h2>
              <p>Tap or swipe over each spot</p>
              <progress max={spots.length} value={spots.length-remaining} aria-label={steps[step]}/>
              <b>{remaining} left</b>
            </div>}
          </>:<>
            <div className="ca-slots">{sections.map((s,i)=><button key={s} aria-pressed={slot===i} onClick={()=>select(i)}>
              {icons[i]} {s}{look[i].item>=0?' ✓':''}
            </button>)}</div>
            <div className="ca-items">{[...choices[slot],'None'].map((item,i)=>{
              const value=i===choices[slot].length?-1:i
              return <button key={item} aria-pressed={look[slot].item===value} onClick={()=>wear(value)}>{item}</button>
            })}</div>
            <div className="ca-colors">{colors.map(([label,color],i)=><button key={label} style={{background:color}} aria-label={label} aria-pressed={look[slot].color===i}
              onClick={()=>wear(look[slot].item<0?(slot===wish.slot?wish.item:0):look[slot].item,i)}>{look[slot].color===i?'✓':''}</button>)}</div>
            <p>{!clean?'More grooming earns more money!':score.style<20?'Style two areas for full style points.':'Two or more areas styled ✓'}</p>
            <button className="ca-primary" disabled={step===0} onClick={judge}>{step===0?'Shampoo first':'Judge my look!'}</button>
          </>}
        </>}
        {!saved&&<small>Storage full. This visit is only saved until you reload.</small>}
      </section>
    </div>
    <dialog className="ca-album" ref={album}>
      <button className="ca-close" aria-label="Close album" onClick={()=>album.current?.close()}>×</button>
      <h2>Salon lookbook</h2>
      <p>{book.visits} visits · {book.photos.length} of {pets.length} animals</p>
      {photo?<><Pet {...photo}/><h3>{pets[photo.id][0]} · {photo.points}/100</h3><button className="ca-primary" onClick={()=>setPhoto(undefined)}>All looks</button></>:
        book.photos.length?<div>{book.photos.map(v=><button key={v.id} onClick={()=>setPhoto(v)}><Pet {...v}/>{pets[v.id][0]} · {v.points}</button>)}</div>:
        <p>Finish a visit to save your first look! Your latest look for each animal goes here.</p>}
    </dialog>
  </main>
}
