import {useState,useRef,useId,useEffect,type PointerEvent,type CSSProperties} from 'react'
import {chime,note} from '../../shared/audio'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
import {names,sizes,edge,shuffle,shape,fits,readBook,type RecordBook} from './puzzle'
import './puzzle.css'

// Bundle the photos with the lazy game chunk. SVG and HTML can share the
// same JPEG even offline or when the hub runs under a project subpath.
const images=import.meta.glob<string>('./photos/[0-9]*.jpg',{eager:true,import:'default',query:'?inline'})
const photo=(id:number)=>images['./photos/'+id+'.jpg']

const paths={
 home:'M3 11L12 3L21 11M5 10V21H10V14H14V21H19V10',
 back:'M15 4L7 12L15 20',next:'M9 4L17 12L9 20',close:'M5 5L19 19M19 5L5 19',
 star:'M12 2L15 8.5L22 9.5L17 14.5L18.2 22L12 18.5L5.8 22L7 14.5L2 9.5L9 8.5Z',
 piece:'M3 4H9C6 -1 18 -1 15 4H20V10C25 7 25 18 20 15V21H14C17 15 6 15 9 21H3V15C9 18 9 7 3 10Z',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
 guide:'M3 4H21V20H3ZM3 16L9 10L14 15L17 12L21 16M16 8H16.2',
 hint:'M9 17C9 14 5 14 5 9A7 7 0 0 1 19 9C19 14 15 14 15 17ZM10 21H14',
 border:'M4 4H20V20H4ZM9 9H15V15H9Z',
 mix:'M3 6C13 6 11 18 21 18M17 14L21 18L17 22M3 18Q7 18 9 15M14 9Q17 6 21 6L17 2M21 6L17 10',
 reset:'M4 10A8 8 0 1 1 6 18M4 4V10H10',
 play:'M6 3L21 12L6 21Z',check:'M3 12L9 18L21 5'
}
type Symbol=keyof typeof paths
function Mark({icon}:{icon:Symbol}){
 return <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill={['star','piece','play'].includes(icon)?'currentColor':'none'}><path d={paths[icon]}/></svg>
}
function Piece({i,n,url}:{i:number,n:number,url:string}){
 const id=useId()
 return <svg viewBox={[(i%n)*100-28,Math.floor(i/n)*100-28,156,156].join(' ')} aria-hidden="true">
  <defs><clipPath id={id}><path d={shape(i,n)}/></clipPath></defs>
  <image xlinkHref={url} width={n*100} height={n*100} clipPath={'url(#'+id+')'}/>
  <path fill="none" d={shape(i,n)} stroke="#fff9ec" strokeWidth="2"/>
 </svg>
}
const saveKey='becca.jigsaw.1'
function load(){
 try{return readBook(localStorage.getItem(saveKey))}catch{return {}}
}
type Drag={i:number,x:number,y:number,pointer:number,startX:number,startY:number,moved:boolean}
export default function Game(props:GameControls){
 const [book,setBook]=useState(load)
 const [stars,setStars]=useState<string[]>(()=>{
   try{
     const saved=JSON.parse(localStorage.getItem(saveKey+'.stars')||'[]')
     if(Array.isArray(saved))return saved.filter(k=>typeof k==='string')
   }catch{}
   return []
 })
 const [storageError,warn]=useState(false)
 const [screen,show]=useState<'album'|'setup'|'play'|'win'>('album')
 const [pic,pick]=useState(0),[n,size]=useState(3),[guide,setGuide]=useState(()=>{
   try{return localStorage.getItem(saveKey+'.help')!=='peek'}catch{return true}
 })
 function fade(value:boolean){
   setGuide(value)
   try{localStorage.setItem(saveKey+'.help',value?'guide':'peek')}catch{warn(true)}
 }
 const [tray,order]=useState<number[]>([]),[page,turn]=useState(0),[edges,filter]=useState(false)
 const [selected,select]=useState(-1),[hint,hintAt]=useState(-1),[miss,retry]=useState(false)
 const [dialog,pop]=useState<'peek'|'reset'|null>(null)
 const [drag,move]=useState<Drag|null>(null)
 const board=useRef<HTMLDivElement>(null)
 const album=useRef<HTMLDivElement>(null),scroll=useRef(0)
 const id=useId(),key=pic+'-'+n,url=photo(pic),total=n*n
 const placed=book[key]||[],ids=Array.from({length:total},(_,i)=>i)
 const solved=(p:number,s:number)=>stars.includes(p+'-'+s)||book[p+'-'+s]?.length===s*s
 const complete=(p:number)=>sizes.some(s=>solved(p,s))
 const won=names.filter((_,i)=>complete(i)).length
 const remaining=tray.filter(i=>!placed.includes(i)),outside=remaining.filter(i=>edge(i,n))
 const only=edges&&outside.length>0
 const pool=only?outside:remaining
 const pages=Math.max(1,Math.ceil(pool.length/4)),current=Math.min(page,pages-1)
 const hand=pool.slice(current*4,current*4+4)
 const active=screen==='play'
 function save(next:RecordBook){
   setBook(next)
   try{localStorage.setItem(saveKey,JSON.stringify(next));warn(false)}catch{warn(true)}
 }
 function clear(){select(-1);hintAt(-1);move(null);retry(false)}
 function back(){clear();pop(null);show(active?'setup':'album')}
 useEffect(()=>{
   if(screen==='album'&&album.current)album.current.scrollTop=scroll.current
 },[screen])
 useEffect(()=>{
   function escape(e:KeyboardEvent){if(e.key==='Escape'){if(dialog)pop(null);else if(screen!=='album')back()}}
   window.addEventListener('keydown',escape)
   return ()=>window.removeEventListener('keydown',escape)
 })
 function begin(reset=false){
   if(reset||placed.length===total){
     save({...book,[key]:[]})
   }
   clear();order(shuffle(ids));turn(0);filter(false);pop(null);show('play');note(430,690,.12)
 }
 function choose(i:number){select(i);hintAt(-1);retry(false)}
 function place(i:number,x:number,y:number){
   move(null)
   if(i<0||placed.includes(i))return
   if(!fits(i,n,x,y)){retry(true);note(260,180,.09);return}
   clear()
   const list=[...placed,i]
   save({...book,[key]:list})
   if(list.length===total){
     const next=Array.from(new Set([...stars,key]))
     setStars(next)
     try{localStorage.setItem(saveKey+'.stars',JSON.stringify(next))}catch{warn(true)}
     chime(5);show('win')
   }
   else{note(490,820,.09);if(only&&outside.length===1){turn(0);filter(false)}}
 }
 function start(e:PointerEvent<HTMLButtonElement>,i:number){
   if(!e.isPrimary||e.button!==0||drag)return
   e.currentTarget.setPointerCapture(e.pointerId)
   choose(i)
   move({i,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,pointer:e.pointerId,moved:false})
 }
 function pointer(e:PointerEvent<HTMLButtonElement>,end=false){
   if(!drag||drag.pointer!==e.pointerId||!board.current)return
   const x=e.clientX,y=e.clientY
   const moved=drag.moved||Math.hypot(x-drag.startX,y-drag.startY)>6
   if(!end){move({...drag,x,y,moved});return}
   move(null)
   if(!moved)return
   const r=board.current.getBoundingClientRect()
   const u=(x-r.left)/r.width,v=(y-r.top)/r.height
   if(u>=0&&u<=1&&v>=0&&v<=1)place(drag.i,u,v)
 }
 function card(i:number){
   const progress=sizes.find(s=>book[i+'-'+s]?.length&&book[i+'-'+s].length<s*s)
   return <button key={i} className="bp-card" onClick={()=>{
     scroll.current=album.current?.scrollTop||0;pick(i);if(progress)size(progress);show('setup');note(540,700,.1)
   }}><img draggable={false} src={photo(i)} alt=""/><span>{names[i]}</span>
    {complete(i)&&<b><Mark icon="star"/></b>}
    {progress&&<progress aria-label="In progress" value={book[i+'-'+progress].length} max={progress*progress}/>}
   </button>
 }
 return <div className={'bp bp-screen-'+screen}>
  <header>
   {screen==='album'?<a href="#hub" aria-label="Home"><Mark icon="home"/></a>:<button aria-label="Back" onClick={back}><Mark icon="back"/></button>}
   <h1>{active?names[pic]:<>Build the <em>Puzzle</em></>}</h1>
   {active&&<strong>{placed.length} / {total}</strong>}
   <SoundButton {...props}/>
  </header>
  {storageError&&<small>Storage unavailable · Playing without saving</small>}
  {screen==='album'&&<div className="bp-scroll" ref={album}>
   <div className="bp-intro"><Mark icon="piece"/><h2>Pick a picture</h2><b><Mark icon="star"/> {won} / 20</b></div>
   <div className="bp-gallery">{names.map((_,i)=>card(i))}</div>
  </div>}
  {screen==='setup'&&<div className="bp-scroll"><div className="bp-setup">
    <div className="bp-print"><img src={url} alt=""/><h2>{names[pic]}</h2></div>
    <div className="bp-options">
     <h2>How many pieces?</h2>
     <div className="bp-counts">{sizes.map(s=><button key={s} aria-pressed={s===n} onClick={()=>size(s)}>
       <span style={{backgroundSize:100/s+'% '+100/s+'%'}}/>{s*s}
       {solved(pic,s)&&<Mark icon="star"/>}
     </button>)}</div>
     <h2>Picture help</h2>
     <div className="bp-choices">{[true,false].map(v=><button key={String(v)} aria-pressed={guide===v} onClick={()=>fade(v)}>
      <Mark icon={v?'guide':'eye'}/>{v?'Faded guide':'Peek only'}</button>)}</div>
     <button className="bp-go" onClick={()=>begin()}><Mark icon="play"/>{placed.length===total?'Play again':placed.length?'Continue · '+placed.length+' / '+total:'Start puzzle'}</button>
    </div>
  </div></div>}
  {active&&<>
   <div className="bp-tools">
    <button aria-pressed={guide} onClick={()=>fade(!guide)}><Mark icon="guide"/>Guide</button>
    <button onClick={()=>pop('peek')}><Mark icon="eye"/>Peek</button>
    <button aria-pressed={only} disabled={!outside.length} onClick={()=>{clear();filter(!only);turn(0)}}><Mark icon="border"/>Edges</button>
    <button onClick={()=>{const i=selected<0?hand[0]:selected;choose(i);hintAt(i)}}><Mark icon="hint"/>Hint</button>
    <button aria-label="Shuffle" onClick={()=>{clear();order(shuffle(ids));turn(0)}}><Mark icon="mix"/></button>
    <button aria-label="Restart" onClick={()=>pop('reset')}><Mark icon="reset"/></button>
   </div>
   <div className="bp-field">
    <div className="bp-area"><div className="bp-board" ref={board}>
     <svg viewBox={`0 0 ${100*n} ${100*n}`} aria-hidden="true">
      <defs><clipPath id={id}>{placed.map(i=><path key={i} d={shape(i,n)}/>)}</clipPath></defs>
      {guide&&<image xlinkHref={url} width={n*100} height={n*100} opacity=".32"/>}
      <image xlinkHref={url} width={n*100} height={n*100} clipPath={'url(#'+id+')'}/>
      {ids.map(i=><path key={i} d={shape(i,n)} fill="none" stroke={placed.includes(i)?'#fff8':'#25446766'} strokeWidth="1.25" vectorEffect="non-scaling-stroke"/>)}
      {hint>=0&&<path className="bp-glow" d={shape(hint,n)}/>}
     </svg>
     <div className="bp-targets" style={{gridTemplateColumns:`repeat(${n},1fr)`}}>
      {ids.map(i=><button key={i} disabled={placed.includes(i)} aria-label={'Spot '+(i+1)} onClick={()=>place(selected,(i%n+.5)/n,(Math.floor(i/n)+.5)/n)}/>)}
     </div>
    </div></div>
    <div className="bp-rack">
     <div className="bp-tip" role="status">{miss?'Almost! Try another spot':selected>=0?'Tap its spot':only?'Outside pieces':'Drag a piece or tap to pick'}</div>
     <div className="bp-hand">
      <button aria-label="Previous pieces" disabled={pages===1} onClick={()=>{clear();turn((current+pages-1)%pages)}}><Mark icon="back"/></button>
      <div className="bp-pieces">{hand.map(i=><button key={i} aria-label={'Piece '+(i+1)} aria-pressed={selected===i}
        onPointerDown={e=>start(e,i)} onPointerMove={e=>pointer(e)} onPointerUp={e=>pointer(e,true)}
        onPointerCancel={()=>move(null)} onLostPointerCapture={()=>move(null)} onClick={e=>{if(e.detail===0)choose(i)}}>
        <Piece i={i} n={n} url={url}/></button>)}</div>
      <button aria-label="Next pieces" disabled={pages===1} onClick={()=>{clear();turn((current+1)%pages)}}><Mark icon="next"/></button>
     </div>
     {pages>1&&<small>{current+1} / {pages}</small>}
    </div>
   </div>
   {drag?.moved&&<div className="bp-float" style={{left:drag.x,top:drag.y,width:(board.current?.clientWidth||300)/n*1.56}}><Piece i={drag.i} n={n} url={url}/></div>}
   {dialog==='peek'&&<button className="bp-modal" aria-label="Close picture" onClick={()=>pop(null)}><img src={url} alt={names[pic]}/><b><Mark icon="close"/> Tap to close</b></button>}
   {dialog==='reset'&&<div className="bp-modal"><div role="dialog" aria-label="Restart puzzle"><h2>Start this puzzle over?</h2>
     <button onClick={()=>pop(null)}><Mark icon="back"/>Keep going</button><button onClick={()=>begin(true)}><Mark icon="reset"/>Restart</button></div></div>}
  </>}
  {screen==='win'&&<div className="bp-winbox">
   {Array.from({length:48},(_,i)=><i key={i} style={{left:i*37%100+'%',animationDelay:(i%13)*.11+'s',background:['#fa7054','#ffcc36','#18c6ad','#945aea'][i%4]} as CSSProperties}/>)}
   <h2><Mark icon="star"/> You did it!</h2><img src={url} alt={names[pic]}/>
   <b>{total} pieces · {names[pic]}</b>
   <div><button onClick={()=>show('album')}><Mark icon="piece"/>Pictures</button><button onClick={()=>{pick((pic+1)%names.length);show('setup')}}>Next puzzle<Mark icon="next"/></button></div>
  </div>}
 </div>
}
