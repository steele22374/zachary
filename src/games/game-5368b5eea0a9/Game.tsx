import { useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import { Outdoor } from './Outdoor'
import './party.css'

const ink = '#432951'
const palettes = [ ['#ff628e','#ffcf45','#55d9ce'], ['#ad83ff','#ff8fce','#79baff'], ['#ff9460','#ffe367','#89dc71'] ]
const choices = [['Home','Park','Beach'],['Rainbow','Dreamy','Sunny'],['Berry','Chocolate','Lemon'],['Kitties','Bunnies','Bears'],['Small','Medium','Large']]
const prompts = ['Where’s the party?','Pick some balloons!','Choose a cake!','Invite your friends!','How big is the party?']
const defaults = [0,0,0,1,0]
const finale = choices.length
// Horizontal center, distance from the floor and width, in percent of the scene.
// The first spot belongs to Kitty. The other spots are for invited guests.
const layouts = [
  [[22,9,22],[78,9,22],[50,2,20]],
  [[12,26,17],[30,26,17],[70,26,17],[88,26,17],[40,2,16],[60,2,16]],
  [[10,42,14],[26,42,14],[74,42,14],[90,42,14],
   [9,3,15],[25.4,3,15],[41.8,3,15],[58.2,3,15],[74.6,3,15],[91,3,15]]
]
const fur = ['#ffb570','#fff5eb','#ba805c']

function Star({x,y,size=15,color='#ffdf55'}:{x:number,y:number,size?:number,color?:string}) {
  return <path transform={`translate(${x} ${y}) scale(${size/20})`} d='M0 -20 L6 -7 20 -5 10 5 12 19 0 12 -12 19 -10 5 -20 -5 -6 -7Z' fill={color} stroke={ink} strokeWidth='2.5' strokeLinejoin='round'/>
}

function Balloons({theme}:{theme:number}) {
  return <g stroke={ink} strokeWidth='3' strokeLinejoin='round'>
    {[-35,35,0].map((x,i)=><g key={i} transform={`translate(${x} ${i===2?-29:5}) rotate(${x/3})`}>
      <path d={`M0 39 Q${-x/2} 85 ${-x/2} ${i===2?178:148}`} fill='none' strokeWidth='2'/>
      <path d='M0 33 L-6 45 H6Z' fill={palettes[theme][i]}/>
      <path d='M0 38 C-16 36 -34 13 -34 -7 A34 34 0 0 1 34 -7 C34 13 16 36 0 38Z' fill={palettes[theme][i]}/>
      <path d='M-21 -10 Q-20 -22 -10 -26' stroke='white' opacity='.8' fill='none' strokeWidth='7' strokeLinecap='round'/>
      {i===2&&<Star x={3} y={3} size={13} color='#fff6cb'/>}
    </g>)}
    <path d='M0 147 Q-27 127 -21 151 Q-16 160 0 147 Q26 127 22 151 Q16 160 0 147Z' fill='#ff739f'/>
  </g>
}

function Cake({kind}:{kind:number}) {
  const base = ['#ff90b4','#98604d','#ffcf4a'][kind]
  const icing = ['#fff5eb','#633c41','#fff4a7'][kind]
  return <g stroke={ink} strokeWidth='3.5' strokeLinejoin='round'>
    <ellipse cy='1' rx='84' ry='16' fill='#b2ecfa'/>
    <path d='M-69 -52 H69 V-5 C69 14 -69 14 -69 -5Z' fill={base}/>
    <path d='M-68 -24 Q0 -9 68 -24' fill='none' stroke='#fff3db' strokeWidth='7'/>
    <path d='M-69 -51 C-69 -71 69 -71 69 -51 V-35 Q58 -21 49 -36 Q39 -46 31 -30 Q20 -18 11 -34 Q1 -43 -9 -32 Q-19 -18 -30 -32 Q-40 -44 -49 -35 Q-61 -21 -69 -36Z' fill={icing}/>
    {[-39,0,39].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?-7:0})`}>
      <rect x='-5' y='-78' width='10' height='26' rx='3' fill={palettes[0][i]}/>
      <path d='M0 -80 Q-12 -82 0 -98 Q12 -82 0 -80Z' fill='#ffbd37' strokeWidth='2.5'/>
    </g>)}
    {[-51,-25,3,28,53].map((x,i)=><path key={x} d={`M${x} -47 l5 ${i%2?4:-4}`} stroke={palettes[0][i%3]} strokeWidth='4' strokeLinecap='round'/>)}
  </g>
}

function Friend({kind,shade=0,happy=false}:{kind:number,shade?:number,happy?:boolean}) {
  const coat = shade===0?fur[kind]:shade===1?['#a9a2e8','#ffd0e4','#ddaa78'][kind]:['#ffeacf','#bce6fc','#f2c09e'][kind]
  return <g stroke={ink} strokeWidth='4' strokeLinecap='round' strokeLinejoin='round'>
    <ellipse cy='-4' rx='43' ry='10' fill='#704975' opacity='.17' stroke='none'/>
    <path d='M-26 -53 Q-49 -38 -54 -58 Q-64 -67 -69 -55 Q-72 -28 -34 -24 M26 -53 Q49 -38 54 -58 Q64 -67 69 -55 Q72 -28 34 -24' fill={coat}/>
    <path d='M-29 -65 Q-45 -28 -30 -10 Q-40 4 -9 0 L0 -10 9 0 Q40 4 30 -10 Q45 -28 29 -65Z' fill={coat}/>
    <ellipse cy='-29' rx='17' ry='15' fill='#fff3de' stroke='none'/>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      {kind===0?<path d='M15 -115 L44 -142 Q52 -145 50 -91Z' fill={coat}/>:kind===1?<g transform='rotate(13 29 -111)'><rect x='15' y='-170' width='29' height='71' rx='15' fill={coat}/><rect x='24' y='-159' width='11' height='45' rx='6' fill='#ff9db0' stroke='none'/></g>:<g><circle cx='40' cy='-117' r='21' fill={coat}/><circle cx='40' cy='-117' r='11' fill='#ffb5a4' stroke='none'/></g>}
    </g>)}
    <rect x='-56' y='-125' width='112' height='82' rx='39' fill={coat}/>
    {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
      <ellipse cx='35' cy='-72' rx='11' ry='6' fill='#ff849d' stroke='none'/>
      {happy?<path d='M13 -85 Q20 -96 27 -85' fill='none'/>:<ellipse cx='20' cy='-86' rx='4.5' ry='7' fill={ink} stroke='none'/>}
      {kind===0&&<path d='M42 -81 l18 -4 M43 -74 l18 3' strokeWidth='2.5'/>}
    </g>)}
    <path d='M-5 -78 H5 L0 -73Z' fill={ink} strokeWidth='2'/>
    <path d='M-10 -69 Q-6 -62 0 -71 Q6 -62 10 -69' fill='none' strokeWidth='3'/>
    <g transform='rotate(-9 0 -122)'>
      <path d='M-24 -121 L0 -172 24 -121 Q0 -113 -24 -121Z' fill={palettes[shade][0]}/>
      <path d='M-14 -140 L10 -150 M-20 -126 L16 -137' stroke='#fff5bb' strokeWidth='6'/>
      <circle cy='-173' r='9' fill='#ffdf58'/>
    </g>
  </g>
}

function Gift({x,y,color}:{x:number,y:number,color:string}) {
  return <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth='3' strokeLinejoin='round'>
    <rect x='-34' y='-53' width='68' height='53' rx='5' fill={color}/><rect x='-38' y='-62' width='76' height='18' rx='4' fill={color}/>
    <path d='M-7 -62 H7 V0 H-7Z M0 -63 Q-35 -93 -26 -66Z M0 -63 Q35 -93 26 -66Z' fill='#ffe371'/>
  </g>
}

function Indoor(){
  return <>
    <rect width='800' height='440' fill='#b9eee8'/>
    {Array.from({length:14},(_,i)=><rect key={i} x={i*60} width='30' height='320' fill='#cff7ed' opacity='.56'/>)}
    <path d='M0 290H800V440H0Z' fill='#f6bc8c'/>
    <g stroke='#da946f' strokeWidth='2' fill='none'><path d='M0 349H800 M0 412H800 M0 316H800 M130 316L105 349 M590 316L608 349 M350 349L343 412 M731 349L770 412 M61 412L40 440 M510 412L519 440'/></g>
    <rect y='282' width='800' height='21' fill='#fff1d4' stroke='#946570' strokeWidth='3'/>
    <g stroke={ink} strokeWidth='4'>
      <rect x='282' y='31' width='236' height='184' rx='30' fill='#fff7db'/>
      <rect x='294' y='43' width='212' height='160' rx='21' fill='#81d6fa'/>
      <circle cx='454' cy='90' r='26' fill='#ffdf60' stroke='none'/>
      <path d='M304 109 Q298 95 318 93 Q336 59 355 92 Q384 92 377 109Z M421 150 Q416 137 433 135 Q447 108 467 135 Q488 131 490 150Z' fill='#fff' stroke='none'/>
      <path d='M296 171 Q342 132 407 180 Q461 145 504 171 V185 Q504 201 486 201 H312 Q296 201 296 185Z' fill='#8cd887' stroke='none'/>
      <path d='M400 43V203 M294 123H506' stroke='#fffbed' strokeWidth='10'/>
      <rect x='269' y='202' width='262' height='17' rx='8' fill='#fff6df'/>
    </g>
  </>
}

function Room({picks,stage,cover=false}:{picks:number[],stage:number,cover?:boolean}) {
  return <svg className='sup-room' viewBox='0 0 800 440' width='800' height='440' aria-hidden='true'>
    {picks[0]===0?<Indoor/>:<Outdoor beach={picks[0]===2}/>}
    <path d='M-5 0 Q190 120 400 6 Q610 120 805 0' stroke={ink} strokeWidth='4' fill='none'/>
    {Array.from({length:16},(_,i)=>{const t=(i%8+.5)/8;const y=4+232*t*(1-t);return <path key={i} transform={`translate(${25+i*50} ${y}) rotate(${30-60*t})`} d='M-20 0 H20 L0 37Z' fill={['#ff709a','#ffdc57','#a98bfa','#52d2c9'][i%4]} stroke={ink} strokeLinejoin='round' strokeWidth='3'/>})}
    <Star x={207} y={138} size={17}/><Star x={590} y={111} size={12} color='#ff89ae'/><Star x={236} y={199} size={9} color='#fff'/><Star x={560} y={178} size={17}/>
    <g transform='translate(97 130)'><Balloons theme={picks[1]}/></g>
    <g transform='translate(704 130) scale(-1 1)'><Balloons theme={picks[1]}/></g>
    <ellipse cx='400' cy='376' rx='310' ry='56' fill='#d28b78' opacity='.45'/>
    <ellipse cx='400' cy='367' rx='306' ry='55' fill={['#aa8ee9','#f47789','#609eed'][picks[0]]} stroke={ink} strokeWidth='4'/>
    <ellipse cx='400' cy='367' rx='283' ry='43' fill='none' stroke='#e4ccff' strokeWidth='5' strokeDasharray='11 10'/>
    <Gift x={81} y={335} color='#f278a2'/><Gift x={727} y={342} color='#8c93ef'/>
    <g stroke={ink} strokeWidth='4' strokeLinejoin='round'>
      <path d='M279 274V339 H300L308 274 M521 274V339H500L492 274' fill='#b37159'/>
      <path d='M251 249 L239 307 Q257 330 278 307 Q298 330 319 307 Q339 330 360 307 Q380 330 400 307 Q420 330 440 307 Q461 330 481 307 Q502 330 522 307 Q543 330 561 307 L549 249Z' fill='#ff81a2'/>
      <ellipse cx='400' cy='249' rx='149' ry='24' fill='#fff2dc'/>
      <path d='M257 274 Q400 299 543 274' fill='none' stroke='#fff1cc' strokeWidth='7' strokeDasharray='4 14' strokeLinecap='round'/>
    </g>
    {[291,509].map(x=><g key={x} transform={`translate(${x} 246)`} stroke={ink} strokeWidth='3'><path d='M-14 -27 H14 L10 3 H-10Z' fill='#67daca'/><path d='M1 -27 L5 -41 14 -44' strokeLinecap='round' fill='none'/></g>)}
    {stage>=2?<g transform='translate(400 247)'><Cake kind={picks[2]}/></g>:<g><ellipse cx='400' cy='247' rx='80' ry='13' fill='#a6e8fa' stroke={ink} strokeWidth='3'/><ellipse cx='400' cy='246' rx='61' ry='7' fill='#e9fbff'/></g>}
    {stage<3&&<>
      <g transform='translate(186 385) scale(1.1)'><Friend kind={0}/></g>
      <Gift x={618} y={376} color='#69ddcd'/><Gift x={665} y={398} color='#ff99bc'/>
    </>}
    {cover&&<>
      <g transform='translate(186 385) scale(1.1)'><Friend kind={0}/></g>
      <g transform='translate(610 382)'><Friend kind={1} shade={1}/></g>
      <g transform='translate(404 418) scale(.8)'><Friend kind={1} shade={2}/></g>
    </>}
    {cover&&<><Star x={312} y={348} size={18}/><Star x={501} y={374} size={17}/></>}
  </svg>
}

function Preview({stage,index}:{stage:number,index:number}) {
  if(stage===0)return <svg viewBox='0 0 800 440' aria-hidden='true'>
    {index===0?<Indoor/>:<Outdoor beach={index===2}/>}
  </svg>
  if(stage===4)return <span className='sup-count'>{layouts[index].length-1}<small>guests</small></span>
  return <svg width='100' height='70' viewBox='0 0 100 70' aria-hidden='true'>
    {stage===1?<g transform='translate(50 25) scale(.39)'><Balloons theme={index}/></g>:stage===2?<g transform='translate(50 59) scale(.52)'><Cake kind={index}/></g>:<g transform='translate(50 69) scale(.36)'><Friend kind={index}/></g>}
  </svg>
}

export function Cover() {
  return <div className='sup-cover'><Room picks={defaults} stage={3} cover/></div>
}

export function Game(props:GameControls) {
  const [stage,setStage]=useState(0)
  const [picks,setPicks]=useState(defaults)
  const [score,setScore]=useState(0)
  const [dancer,setDancer]=useState(-1)
  const audio=useRef<AudioContext|null>(null)
  const muted=useRef(props.muted)
  muted.current=props.muted
  function tone(note:number,duration=.15) {
    if(muted.current||typeof AudioContext==='undefined') return
    const ctx=audio.current??(audio.current=new AudioContext())
    if(ctx.state==='suspended') void ctx.resume()
    const osc=ctx.createOscillator(), gain=ctx.createGain()
    osc.type='sine';osc.frequency.value=note
    gain.gain.setValueAtTime(.09,ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration)
    osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration)
  }
  useEffect(()=>()=>{if(audio.current) void audio.current.close();audio.current=null},[])
  useEffect(()=>{
    if(stage!==finale||props.muted) return
    let beat=0
    const notes=[262,330,392,523,440,392,330,392,294,349,440,587,523,440,392,330]
    const timer=window.setInterval(()=>{tone(notes[beat++%notes.length],.25)},350)
    return ()=>window.clearInterval(timer)
  },[stage,props.muted])
  function dance(i:number) {
    setDancer(i);setScore(n=>n+1);tone([659,784,988][i%3],.35)
  }
  function replay() {
    setStage(0);setScore(0);setDancer(-1);setPicks(defaults);tone(523)
  }
  return <main className='sup-game'>
    <header className='sup-head'>
      <a className='circle sup-home' href='#hub' aria-label='Home'><svg width='26' height='26' viewBox='0 0 28 28' aria-hidden='true'><path d='M3 13L14 3 25 13V25H17V17H11V25H3Z' stroke='currentColor' strokeWidth='3' strokeLinejoin='round' fill='#ffcf50'/></svg></a>
      <h1>Set Up the <em>Party!</em></h1><SoundButton {...props}/>
    </header>
    <div className='sup-board'>
      <section className='sup-scene' aria-label={choices[0][picks[0]]+' party'}>
        <Room picks={picks} stage={stage}/>
        {stage>=3&&layouts[picks[4]].map(([x,bottom,width],i)=>
          <button key={i} className="sup-dancer" disabled={stage!==finale}
            style={{width:width+'%',left:(x-width/2)+'%',bottom:bottom+'%',animationDelay:-i*.21+'s'}}
            aria-label={`Make ${i===0?'Kitty':`friend ${i}`} dance`} onClick={()=>dance(i)}>
            <svg width="150" height="195" viewBox="-75 -190 150 195" aria-hidden="true">
              <g key={dancer===i?score:0} className={dancer===i?'sup-jump':''}>
                <Friend kind={i===0?0:picks[3]} shade={i%3} happy={stage===finale}/>
              </g>
            </svg>
            {dancer===i&&<span key={score} className="sup-plus">★ +1</span>}
          </button>)}
        {stage===finale&&<>
          <div className='sup-confetti' aria-hidden='true'>{Array.from({length:36},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,background:palettes[i%3][Math.floor(i/3)%3],animationDelay:`-${(i*1.17)%4}s`,animationDuration:`${2.8+i%5*.45}s`}}/>)}</div>
        </>}
      </section>
      <section className='sup-panel'>
        {stage<finale?<>
          <div className='sup-instruction'><span className='sup-step'>{stage+1} / {finale}</span><h2>{prompts[stage]}</h2></div>
          <div className='sup-options'>
            {choices[stage].map((label,i)=><button key={label} className='sup-option' aria-pressed={picks[stage]===i} onClick={()=>{setPicks(old=>old.map((v,j)=>j===stage?i:v));tone([523,659,784][i])}}>
              <Preview stage={stage} index={i}/><span>{label}</span>{picks[stage]===i&&<b aria-hidden='true'>✓</b>}
            </button>)}
            <button className='sup-next' onClick={()=>{tone(784);setStage(stage+1)}}>{stage===finale-1?'Party!':'Next'} <span aria-hidden='true'>➜</span></button>
          </div>
          <div className='sup-hint'>{stage>0?<button onClick={()=>{setStage(stage-1);tone(392)}}>← Back</button>:<span>Tap your favorite, then tap Next.</span>}</div>
        </>:<div className='sup-finale'>
          <div aria-live='polite'><h2>{score>=10?'Party superstar!':'Let’s dance!'}</h2><p>{score>=10?'You did it! Keep dancing or start again.':'Tap the friends to collect 10 stars!'}</p></div>
          <div className='sup-score'><svg width='34' height='34' viewBox='-22 -22 44 44' aria-hidden='true'><Star x={0} y={0} size={20}/></svg> {score}{score<10?' / 10':''}</div>
          <button className='sup-next' onClick={replay}>Play again</button>
        </div>}
      </section>
    </div>
  </main>
}
