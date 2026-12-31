import {useEffect,useRef,useState,type CSSProperties} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {Buddy} from './Buddy'
import {stories} from './stories'
import {timings} from './timing'
import {bookmark,remember,indexAt,clock} from './playback'
import './box.css'

const sheets=import.meta.glob<string>('./*.jpg',{eager:true,import:'default',query:'?url'})
const icons={
 home:'M2 11L12 2L22 11M5 9V21H10V14H14V21H19V9',
 back:'M11 4L3 12L11 20M4 12H21',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 music:'M9 17V6L20 3V15M9 10L20 7M9 17A3.5 3 0 1 1 2 17A3.5 3 0 1 1 9 17M20 15A3.5 3 0 1 1 13 15A3.5 3 0 1 1 20 15',
 play:'M6 3L21 12L6 21Z',pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
 prev:'M5 5V19M19 5L9 12L19 19Z',next:'M19 5V19M5 5L15 12L5 19Z',
 loop:'M3 11V9Q3 5 7 5H20L17 2M20 5L17 8M21 13V15Q21 19 17 19H4L7 22M4 19L7 16',
 restart:'M3 5V11H9M3 11A9 9 0 1 1 6 19'
}
function Icon({name}:{name:keyof typeof icons}){
 return <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.2" fill={['play','pause','prev','next'].includes(name)?'currentColor':'none'} strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>
}
type Mode='story'|'song'
function track(id:string,mode:Mode){
 return new URL('recca/'+id+(mode==='story'?'-story':'')+'.mp3',document.baseURI).href
}
export default function Game(props:GameControls){
 const player=useRef<HTMLAudioElement>(null)
 const serial=useRef(0),loaded=useRef(''),pending=useRef(0)
 const [selected,setSelected]=useState(-1),[mode,setMode]=useState<Mode>('story')
 const [time,position]=useState(0),[length,duration]=useState(0)
 const [playing,setPlaying]=useState(false),[loop,repeat]=useState(false)
 const [problem,message]=useState(''),[ended,finished]=useState(false)
 const [waiting,wait]=useState(false)
 const home=selected<0,story=mode==='story',friend=stories[Math.max(selected,0)]
 const starts=timings[friend.id],page=indexAt(starts,time)
 const lyric=time<friend.lines[0].at-.25?-1:indexAt(friend.lines.map(l=>l.at),time+.16)
 const spread=story?page:Math.min(3,Math.floor(time/Math.max(length,1)*4))
 const picture=sheets['./'+friend.id+'.jpg']
 useEffect(()=>{
   const audio=player.current!
   return ()=>{
     serial.current++
     audio.pause()
     audio.removeAttribute('src')
     audio.load()
   }
 },[])
 function play(){
   const audio=player.current!,request=++serial.current
   message('');finished(false);wait(true)
   audio.play().catch(e=>{
     if(serial.current!==request)return
     wait(false);setPlaying(false)
     message(e.name==='NotAllowedError'?'Tap play to listen':'Tap play to try again')
   })
 }
 function load(index:number,kind:Mode,at=0){
   const audio=player.current!
   serial.current++
   setSelected(index);setMode(kind);position(at);duration(0)
   loaded.current=track(stories[index].id,kind)
   pending.current=at
   audio.src=loaded.current
   play()
 }
 function seek(to:number){
   const a=player.current!
   const t=Math.min(Math.max(to,0),length||Infinity)
   if(a.readyState)a.currentTime=t
   else pending.current=t
   position(t);finished(false)
 }
 function toggle(){
   const a=player.current!
   if(a.error){load(selected,mode,time);return}
   if(!a.paused){serial.current++;a.pause();wait(false);setPlaying(false)}
   else{if(ended)seek(0);play()}
 }
 function close(){
   const a=player.current!
   loaded.current='';serial.current++
   a.pause();a.removeAttribute('src');a.load()
   setSelected(-1);setPlaying(false);wait(false);repeat(false);message('')
 }
 function step(direction:number){
   if(!story){seek(time+direction*10);return}
   if(page===3&&direction===1){load(selected,'song');return}
   seek(starts[Math.max(0,page+direction)])
 }
 function complete(){
   if(story)remember(friend.id,0)
   if(loop){seek(0);play()}
   else if(story)load(selected,'song')
   else{finished(true);setPlaying(false);wait(false)}
 }
 return <div className="rb" style={{'--accent':friend.color} as CSSProperties}>
  <audio ref={player} preload="metadata" muted={props.muted}
    onLoadedMetadata={e=>{
     const a=e.currentTarget
     if(a.currentSrc!==loaded.current)return
     duration(a.duration)
     if(pending.current&&pending.current<a.duration-1)a.currentTime=pending.current
     pending.current=0
    }}
    onTimeUpdate={e=>{
     const a=e.currentTarget
     if(home||a.currentSrc!==loaded.current||!a.readyState||a.ended)return
     position(a.currentTime)
     if(story)remember(friend.id,starts[indexAt(starts,a.currentTime)])
    }}
    onWaiting={()=>wait(true)}
    onPlaying={()=>{wait(false);setPlaying(true);message('')}}
    onPause={()=>setPlaying(false)} onEnded={complete}
    onError={()=>{if(loaded.current){wait(false);setPlaying(false);message('Tap play to try again')}}}
  />
  <div className="rb-stars" aria-hidden="true">{Array.from({length:43},(_,i)=><i key={i} style={{left:(i*37.2)%100+'%',top:(i*i*17.4+6)%100+'%',animationDelay:-i*.31+'s'}}/>)}</div>
  <header>
   {home?<a href="#hub" aria-label="Home"><Icon name="home"/></a>:<button onClick={close} aria-label="Choose another character"><Icon name="back"/></button>}
   <div><h1>Recca <span>Box</span></h1><small>By Rose &amp; Becca</small></div>
   <SoundButton {...props}/>
  </header>
  {home?<main className="rb-home">
   <h2>Who’s telling tonight’s story?</h2>
   <div className="rb-shelf">
    {stories.map((s,i)=><button key={s.id} aria-label={s.name} onClick={()=>load(i,'story',bookmark(s.id))} style={{'--accent':s.color,'--delay':-i*.42+'s'} as CSSProperties}>
     <div className="rb-dome"><Buddy index={i}/></div>
     <b>{s.name}</b>{bookmark(s.id)>0&&<span className="rb-saved"><Icon name="book"/></span>}
    </button>)}
   </div>
   <p><Icon name="book"/> Tap a friend for a story and a song <Icon name="music"/></p>
  </main>:<main className={'rb-player'+(playing?' rb-playing':'')}>
   <div className="rb-book">
    <div className="rb-view">
     <div className="rb-page" key={friend.id+spread} style={{backgroundImage:'url('+picture+')',backgroundPosition:(spread%2?'99%':'1%')+' '+(spread>1?'99%':'1%')}} role="img" aria-label={friend.name+', illustration '+(spread+1)}/>
     <button className="rb-mini" aria-label="Choose a friend" onClick={close}><Buddy index={selected}/></button>
     {!story&&<span className="rb-meter" aria-hidden="true">{[1,2,3,4,5].map(i=><i key={i} style={{animationDelay:-i*.28+'s'}}/>)}</span>}
    </div>
    <section className="rb-details">
     <div className="rb-tabs">
      <button aria-pressed={story} onClick={()=>{if(!story)load(selected,'story',bookmark(friend.id))}}><Icon name="book"/>Story</button>
      <button aria-pressed={!story} onClick={()=>{if(story)load(selected,'song')}}><Icon name="music"/>Song</button>
     </div>
     <h2>{story?friend.title:friend.song}</h2>
     {story?<p className="rb-text" key={page}>{friend.pages[page]}</p>:<div className="rb-lines">
       <b>{ended?'Bravo, '+friend.name+'!':lyric<0?'♫   ♫   ♫':friend.lines[lyric].line}</b>
       {!ended&&<span>{friend.lines[lyric+1]?.line||'♫   ♫   ♫'}</span>}
     </div>}
     {story&&<div className="rb-dots">{starts.map((t,i)=><button key={t} onClick={()=>seek(t)} aria-label={'Page '+(i+1)} aria-pressed={page===i}/>)}</div>}
     <div className="rb-control">
      {(props.muted||problem||waiting)&&<button className="rb-status" onClick={props.muted?props.toggleSound:toggle}>{props.muted?'Tap to hear':problem||'Loading…'}</button>}
      <label>{clock(time)}<input type="range" aria-label="Playback position" min={0} step=".1" max={length||1} value={length?Math.min(length,time):0} disabled={!length} onChange={e=>seek(+e.target.value)}/>{clock(length)}</label>
      <div className="rb-buttons">
       <button aria-label="Start over" onClick={()=>{seek(0);play()}}><Icon name="restart"/></button>
       <button aria-label={story?'Previous page':'Back ten seconds'} onClick={()=>step(-1)}><Icon name="prev"/></button>
       <button className="rb-play" aria-label={playing?'Pause':'Play'} onClick={toggle}><Icon name={playing?'pause':'play'}/></button>
       <button aria-label={story?page===3?'Play song':'Next page':'Forward ten seconds'} onClick={()=>step(1)}><Icon name="next"/></button>
       <button aria-label="Repeat" aria-pressed={loop} onClick={()=>repeat(!loop)}><Icon name="loop"/></button>
      </div>
     </div>
    </section>
   </div>
  </main>}
 </div>
}
