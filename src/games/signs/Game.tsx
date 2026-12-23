import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import { note, chime } from '../../shared/audio'
import type { GameControls } from '../../shared/types'
import { answer, begin, lessons, time, videos } from './quiz'
import hands from './hands.svg'
import './signs.css'

function Hand({letter}:{letter:string}){
  return <svg className="sg-hand" role="img" aria-label="ASL hand sign"><use href={hands+'#'+letter}/></svg>
}
export function Cover(){
  return <div className="sg-cover" aria-hidden="true">
    {['A','S','L'].map(l=><div key={l}><Hand letter={l}/><b>{l}</b></div>)}
  </div>
}

function Demo({value,slow=false,ready}:{value:string,slow?:boolean,ready?:()=>void}){
  const ref=useRef<HTMLVideoElement>(null)
  const [blocked,setBlocked]=useState(false)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    if(ref.current)ref.current.playbackRate=slow?.65:1
  },[slow])
  function start(){
    const video=ref.current
    if(!video)return
    if(failed){setFailed(false);video.load()}
    video.playbackRate=slow?.65:1
    void video.play().catch(()=>setBlocked(true))
  }
  useEffect(()=>{start()},[])
  if(!videos[value])return <div className="sg-card"><Hand letter={value}/></div>
  return <div className="sg-video">
    <video ref={ref} src={'./signs/'+videos[value]+'.mp4'} muted playsInline loop autoPlay
      disablePictureInPicture aria-label="ASL demonstration" onError={()=>setFailed(true)}
      onPlaying={()=>{setBlocked(false);ready?.()}} onPause={()=>setBlocked(true)}/>
    {(failed||blocked)&&<button className="sg-go" onClick={start}>{failed?'Retry video':'Play sign ▶'}</button>}
  </div>
}

export function Game(props:GameControls){
  const [level,setLevel]=useState<number|null>(null)
  const lesson=lessons[level??0]
  const {items}=lesson
  const [index,setIndex]=useState(0)
  const [slow,setSlow]=useState(false)
  const [quiz,setQuiz]=useState<ReturnType<typeof begin>|null>(null)
  const [elapsed,setElapsed]=useState(0)
  const [miss,setMiss]=useState('')
  const [loaded,setLoaded]=useState(false)
  const start=useRef(0)
  const target=quiz?.queue[0]
  const running=!!target
  const review=quiz&&!target?items.filter(item=>quiz.misses[item]):[]
  function play(){
    setQuiz(begin(items))
    setElapsed(0)
    setMiss('')
    setLoaded(level===0)
    start.current=level===0?performance.now():0
  }
  function videoReady(){
    if(!start.current)start.current=performance.now()
    setLoaded(true)
  }
  useEffect(()=>{
    if(!running)return
    const timer=window.setInterval(()=>{if(start.current)setElapsed(performance.now()-start.current)},90)
    return ()=>clearInterval(timer)
  },[running])
  useEffect(()=>{
    if(!miss)return
    const timer=window.setTimeout(()=>{
      setLoaded(level===0)
      setQuiz(q=>q&&answer(q,miss))
      setMiss('')
    },1350)
    return ()=>clearTimeout(timer)
  },[miss,level])
  function choose(l:string){
    if(!quiz||!target||miss||!loaded)return
    if(l!==target){
      setMiss(l)
      note(330,220,.22)
      return
    }
    const next=answer(quiz,l)
    if(!next.queue.length){
      setElapsed(performance.now()-start.current)
      setIndex(0)
      chime(3)
    }else note(620,880,.11)
    setLoaded(level===0)
    setQuiz(next)
  }
  useEffect(()=>{
    if(!running||level!==0)return
    function press(e:KeyboardEvent){
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||document.querySelector('dialog[open]'))return
      const letter=e.key.toUpperCase()
      if(quiz?.options.includes(letter))choose(letter)
    }
    window.addEventListener('keydown',press)
    return ()=>window.removeEventListener('keydown',press)
  })
  function practice(list:string[]){
    const item=list[index]
    return <>
      <Demo key={item} value={item} slow={slow}/>
      <div className="sg-flip">
        <button aria-label="Previous sign" disabled={list.length===1} onClick={()=>setIndex((index+list.length-1)%list.length)}>←</button>
        <h2 aria-live="polite">{item}<small>{index+1} of {list.length}{quiz&&' · Missed '+quiz.misses[item]+'×'}</small></h2>
        <button aria-label="Next sign" disabled={list.length===1} onClick={()=>setIndex((index+1)%list.length)}>→</button>
      </div>
      {level!==0&&<button className="sg-speed" aria-pressed={slow} onClick={()=>setSlow(!slow)}>{slow?'✓ Slow motion':'Slow motion'}</button>}
    </>
  }
  return <main className="sg">
    <header><a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>Signs</h1><SoundButton {...props}/>
    </header>
    {level!==null&&<div className="sg-nav">
      <button onClick={()=>{setLevel(null);setQuiz(null);setMiss('');setSlow(false);setIndex(0)}}>‹ Lessons</button>
      <strong>{lesson.title}</strong>
    </div>}
    {level===null?<section className="sg-menu">
      <small>AMERICAN SIGN LANGUAGE</small>
      <h2>Choose a lesson</h2>
      {lessons.map((l,i)=><button key={l.title} onClick={()=>setLevel(i)}>
        <b>{l.badge}</b><span>{l.title}<small>{l.detail}</small></span><strong>›</strong>
      </button>)}
      <p>Study each sign, then race the clock. Missed signs come back until you get them right.</p>
      <details><summary>Video credits</summary>
        <p>ASL Signbank (2017–2026) by Julie A. Hochgesang, Onno Crasborn and Diane Lillo-Martin.
        Clips cropped, resized, muted and re-encoded under CC BY-NC-SA 4.0. <a href="./signs/credits.txt" target="_blank" rel="noreferrer">Sources and license</a></p>
      </details>
    </section>:!quiz?<section className="sg-study">
      {practice(items)}
      <button className="sg-go" onClick={play}>Start the clock ▶</button>
    </section>:target?<section className="sg-play">
      <div className="sg-stats"><span>Got it <b>{items.length-quiz.queue.length}/{items.length}</b></span>
        <span>Time <b>{time(elapsed)}</b></span><span>Errors <b>{quiz.errors+Number(!!miss)}</b></span></div>
      <progress value={items.length-quiz.queue.length} max={items.length} aria-label="Signs learned"/>
      <Demo key={quiz.queue.length+'-'+quiz.errors} value={target} ready={videoReady}/>
      <h2 aria-live="polite">{miss?'That was '+target+'!':loaded?lesson.prompt:'Loading sign…'}</h2>
      <div className={'sg-grid'+(level===2?' sg-words':'')}>
        {quiz.options.map((l,i)=><button key={i} disabled={!!miss||!loaded} onClick={()=>choose(l)}
          className={miss?l===target?'sg-yes':l===miss?'sg-no':'sg-dim':''}>{l}{miss&&(l===target?' ✓':l===miss?' ×':'')}</button>)}
      </div>
    </section>:<section className="sg-end">
      <Icon name="star"/><h2>All {items.length} signs!</h2>
      <p>Time <b>{time(elapsed)}</b> · Errors <b>{quiz.errors}</b></p>
      <button className="sg-go" onClick={play}>Play again</button>
      <h3>{quiz.errors?'Signs you missed':'Perfect round!'}</h3>
      {!!review.length&&<>
        <div className="sg-review">{review.map((l,i)=><button key={l} aria-pressed={index===i} onClick={()=>setIndex(i)}>{l} · {quiz.misses[l]}×</button>)}</div>
        {practice(review)}
      </>}
    </section>}
  </main>
}
