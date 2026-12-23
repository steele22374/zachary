import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import { note, chime } from '../../shared/audio'
import type { GameControls } from '../../shared/types'
import { answer, begin, letters, time } from './quiz'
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

export function Game(props:GameControls){
  const [quiz,setQuiz]=useState<ReturnType<typeof begin>|null>(null)
  const [elapsed,setElapsed]=useState(0)
  const [miss,setMiss]=useState('')
  const start=useRef(0)
  const target=quiz?.queue[0]
  const running=!!target
  function play(){
    setQuiz(begin())
    setElapsed(0)
    setMiss('')
    start.current=performance.now()
  }
  useEffect(()=>{
    if(!running)return
    const timer=window.setInterval(()=>setElapsed(performance.now()-start.current),90)
    return ()=>clearInterval(timer)
  },[running])
  useEffect(()=>{
    if(!miss)return
    const timer=window.setTimeout(()=>{
      setQuiz(q=>q&&answer(q,miss))
      setMiss('')
    },1350)
    return ()=>clearTimeout(timer)
  },[miss])
  function choose(l:string){
    if(!quiz||!target||miss)return
    if(l!==target){
      setMiss(l)
      note(330,220,.22)
      return
    }
    const next=answer(quiz,l)
    if(!next.queue.length){
      setElapsed(performance.now()-start.current)
      chime(3)
    }else note(620,880,.11)
    setQuiz(next)
  }
  useEffect(()=>{
    if(!running)return
    function press(e:KeyboardEvent){
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||document.querySelector('dialog[open]'))return
      const letter=e.key.toUpperCase()
      if(quiz?.options.includes(letter))choose(letter)
    }
    window.addEventListener('keydown',press)
    return ()=>window.removeEventListener('keydown',press)
  })
  return <main className="sg">
    <header><a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>Signs</h1><SoundButton {...props}/>
    </header>
    {!quiz?<section className="sg-intro">
      <Cover/>
      <h2>Race the alphabet!</h2>
      <p>Which letter is the hand signing in American Sign Language? Tap it fast. Missed signs come back until you get all 26.</p>
      <button className="sg-go" onClick={play}>Start the clock ▶</button>
    </section>:target?<section className="sg-play">
      <div className="sg-stats"><span>Got it <b>{26-quiz.queue.length}/26</b></span>
        <span>Time <b>{time(elapsed)}</b></span><span>Errors <b>{quiz.errors+Number(!!miss)}</b></span></div>
      <progress value={26-quiz.queue.length} max="26" aria-label="Letters learned"/>
      <div className="sg-card"><Hand letter={target}/></div>
      <h2 aria-live="polite">{miss?'That was '+target+'!':'Which letter?'}</h2>
      <div className="sg-grid">
        {quiz.options.map((l,i)=><button key={i} disabled={!!miss} onClick={()=>choose(l)}
          className={miss?l===target?'sg-yes':l===miss?'sg-no':'sg-dim':''}>{l}{miss&&(l===target?' ✓':l===miss?' ×':'')}</button>)}
      </div>
    </section>:<section className="sg-end">
      <Icon name="star"/><h2>All 26 signs!</h2>
      <p>Time <b>{time(elapsed)}</b> · Errors <b>{quiz.errors}</b></p>
      <button className="sg-go" onClick={play}>Play again</button>
      <h3>{quiz.errors?'Signs you missed':'Perfect round!'}</h3>
      <div className="sg-missed">{letters.filter(l=>quiz.misses[l]).map(l=>
        <div key={l}><Hand letter={l}/><b>{l}</b> · {quiz.misses[l]} {quiz.misses[l]===1?'miss':'misses'}</div>)}</div>
    </section>}
  </main>
}
