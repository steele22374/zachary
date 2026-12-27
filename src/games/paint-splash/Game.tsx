import {useEffect,useRef,useState,type PointerEvent} from 'react'
import type {GameControls} from '../../shared/types'
import {SoundButton} from '../../shared/SoundButton'
import {Icon} from '../../shared/Icons'
import {chime,note} from '../../shared/audio'
import {pages,modern} from './pages'
import {stamps,isStamp,type Stamp,fit,zoom,type Point,type View,sheetSettings,tools,bookAction,same,width,height,type Entry,type Pen} from './paint'
import {studio} from './studio'
import {SymbolArt} from './Symbols'
import './splash.css'

const colors=['#ff335c','#ff82bc','#ff832f','#ffcb17','#fff080','#9fe444','#24b672','#12cfc9','#44bdff','#2472ea','#6046d9','#bd63ed','#ffceac','#b96b44','#703a3a','#a2a8bc','#292342','#ffffff']
const symbols=['🖌️','💦','🪣',<SymbolArt name="erase"/>]
const badges:Record<keyof typeof modern,string>={Animals:'🐶',Fashion:'👗',Ocean:'🐠',Magic:'🦄',Treats:'🍦',Explore:'🚀',Patterns:'🦋'}
const categories=Object.keys(badges) as (keyof typeof modern)[]
type Dialog='pages'|'book'|'view'|'delete'|'clear'|'leave'
export function Cover(){
  return <div className="ps-cover"><svg viewBox="0 0 400 190" aria-hidden="true">
    <path d="M-8 175Q59 -61 242 42T410 42V200H-8" fill="#31cfc4"/>
    <g transform="translate(171 98) rotate(-9)" stroke="#392351" strokeWidth="5">
      <rect x="-105" y="-77" width="210" height="154" rx="12" fill="#fffaf2"/>
      <path d="M-46 -25Q-74 -90 -21 -44T17 -32Q79 -88 51 -28T63 15Q107 66 28 40T-15 38Q-65 95 -49 31T-73 7Q-119 -33 -46 -25Z" fill="#ff5892"/>
      <circle cx="-17" cy="-10" r="5"/><circle cx="17" cy="-10" r="5"/><path d="M-14 5Q0 25 14 5" fill="none"/>
    </g>
    <g transform="translate(275 108) rotate(40)" stroke="#392351" strokeWidth="5">
      <rect x="-14" y="-104" width="28" height="109" rx="14" fill="#ffce46"/>
      <path d="M-15 0H15Q47 41 -12 76Q-2 53 -15 40Q-36 15 -15 0Z" fill="#975bff"/>
      <rect x="-20" y="-16" width="40" height="29" rx="6" fill="#edf9ff"/>
    </g>
    {[0,1,2,3].map(i=><circle key={i} cx={[29,322,364,45][i]} cy={[44,151,127,141][i]} r={10+i*2} fill={colors[i+1]} stroke="#392351" strokeWidth="4"/>)}
  </svg></div>
}
type Sheet={page:string,show:boolean,lock:boolean}
const blank:Sheet={page:'',show:false,lock:false}
export function Game(controls:GameControls){
  const canvas=useRef<HTMLCanvasElement>(null),overlay=useRef<HTMLCanvasElement>(null)
  const engine=useRef<ReturnType<typeof studio>|null>(null)
  const active=useRef<number|null>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const [screen,setScreen]=useState<Dialog>('pages')
  const [category,categoryTo]=useState(categories[0])
  const [sheet,setSheet]=useState(blank)
  const fashion=Object.hasOwn(modern.Fashion,sheet.page)
  const [pen,setPen]=useState<Pen>({tool:'Brush',color:colors[0],size:28,lock:false})
  const [entries,list]=useState<Entry[]>([])
  const [selected,choose]=useState<Entry>()
  const [history,updateHistory]=useState([false,false])
  const [message,say]=useState('')
  const [error,warn]=useState('')
  const [busy,setBusy]=useState(true)
  const dirty=useRef(false)
  const pending=useRef<{page:string,source?:Entry}>({page:''})
  function announce(text:string){
    say(text)
  }
  useEffect(()=>{
    if(!message)return
    const id=setTimeout(()=>say(''),2400)
    return ()=>clearTimeout(id)
  },[message])
  useEffect(()=>{
    const art=studio(canvas.current!,overlay.current!)
    engine.current=art
    let current=true
    async function init(){
      let draft:Entry|undefined
      try{
        const all:Entry[]=await bookAction(s=>s.getAll())
        if(!current)return
        draft=all.find(e=>e.id===0)
        const saved=all.filter(e=>e.id).reverse()
        list(saved)
        dirty.current=!!draft&&!saved.some(e=>same(e,draft!))
      }catch{say('Picture storage unavailable')}
      if(!current)return
      try{
        await art.load(draft?.page??'',draft?.paint)
        if(current&&draft){
          const savedSheet=sheetSettings(draft.page,draft.show,draft.lock)
          setSheet(savedSheet)
          if(savedSheet.show)setPen(p=>({...p,tool:'Fill'}))
        }
      }catch{await art.load('');say('Could not open the last painting')}
      if(current)setBusy(false)
    }
    void init()
    return ()=>{current=false}
  },[])
  function open(next:Dialog){
    warn('')
    setScreen(next)
    if(!dialog.current?.open)dialog.current?.showModal()
    dialog.current?.scrollTo(0,0)
  }
  function close(){dialog.current?.close()}
  function snapshot(s=sheet){return engine.current!.picture(s.page,s.show,s.lock)}
  function changed(s=sheet){
    dirty.current=true
    updateHistory(engine.current!.history())
    const draft={...engine.current!.picture(s.page,false,s.lock),show:s.show,preview:"",id:0}
    void bookAction(store=>store.put(draft)).catch(()=>say('Draft could not be saved'))
  }
  async function save(){
    const pic=snapshot()
    if(entries.some(e=>same(e,pic))){
      dirty.current=false
      announce('Already in your book!')
      return true
    }
    const entry={...pic,id:Math.max(Date.now(),(entries[0]?.id??0)+1)}
    try{
      await bookAction(s=>s.add(entry))
      list(old=>[entry,...old])
      dirty.current=false
      chime(2)
      announce('Saved to your picture book!')
      return true
    }catch{
      warn('Could not save. Download your painting or free some space.')
      say('Could not save to your book')
      return false
    }
  }
  async function switchTo(page:string,source?:Entry,discard=false){
    setBusy(true)
    try{
      if(!discard&&dirty.current&&!await save()){
        pending.current={page,source}
        open('leave')
        return
      }
      await engine.current!.load(page,source?.paint)
      const next=sheetSettings(page,source?.show,source?.lock)
      reset()
      setSheet(next)
      setPen(p=>({...p,tool:next.show?'Fill':'Brush'}))
      updateHistory([false,false])
      dirty.current=false
      close()
      await (source?bookAction(s=>s.put({...source,id:0})):bookAction(s=>s.delete(0))).catch(()=>say('Draft storage unavailable'))
    }catch{warn('Could not open this picture. Try another page.')}
    finally{setBusy(false)}
  }
  async function remove(){
    if(!selected)return
    try{
      await bookAction(s=>s.delete(selected.id))
      list(old=>old.filter(p=>p.id!==selected.id))
      choose(undefined)
      open('book')
    }catch{warn('Could not delete this picture.')}
  }
  const [view,setView]=useState(fit)
  const [hand,setHand]=useState(false)
  const viewport=useRef<HTMLDivElement>(null)
  const fingers=useRef(new Map<number,Point>())
  const gesture=useRef<{view:View,center:Point,span:number}|null>(null)
  const first=useRef<Point|null>(null)
  function reset(){
    setView(fit)
    setHand(false)
  }
  useEffect(()=>{
    const observer=new ResizeObserver(reset)
    observer.observe(viewport.current!)
    return ()=>observer.disconnect()
  },[])
  function moveView(base:View,level:number,from:Point=fit,to:Point=fit){
    const paper=canvas.current!,stage=viewport.current!
    const next=zoom(base,level,from,to,{x:paper.clientWidth,y:paper.clientHeight},{x:stage.clientWidth,y:stage.clientHeight})
    setView(next)
    if(next.scale===1)setHand(false)
  }
  function measure(){
    const [a,b=a]=fingers.current.values()
    const box=viewport.current!.getBoundingClientRect()
    return {center:{x:(a.x+b.x-box.left-box.right)/2,y:(a.y+b.y-box.top-box.bottom)/2},
      span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  function paperPoint(p:Point){
    const box=canvas.current!.getBoundingClientRect()
    return {x:(p.x-box.left)*width/box.width,y:(p.y-box.top)*height/box.height}
  }
  function begin(p:Point){
    return engine.current!.start(p,{...pen,lock:sheet.show&&sheet.lock,guide:sheet.show})
  }
  function down(e:PointerEvent<HTMLDivElement>){
    if(busy||e.button!==0||fingers.current.size>=2)return
    e.preventDefault()
    const pos={x:e.clientX,y:e.clientY}
    fingers.current.set(e.pointerId,pos)
    e.currentTarget.setPointerCapture(e.pointerId)
    if(fingers.current.size===2||hand||gesture.current){
      if(active.current!==null&&!first.current)engine.current!.cancel()
      active.current=null
      first.current=null
      gesture.current={view,...measure()}
      return
    }
    const p=paperPoint(pos)
    if(p.x<0||p.y<0||p.x>=width||p.y>=height)return
    active.current=e.pointerId
    first.current=p
  }
  function move(e:PointerEvent<HTMLDivElement>){
    if(!fingers.current.has(e.pointerId))return
    const pos={x:e.clientX,y:e.clientY}
    fingers.current.set(e.pointerId,pos)
    const g=gesture.current
    if(g){
      const now=measure()
      moveView(g.view,g.view.scale*now.span/g.span,g.center,now.center)
      return
    }
    if(e.pointerId!==active.current||pen.tool==='Fill'||isStamp(pen.tool))return
    if(first.current){
      if(!begin(first.current)){active.current=null;return}
      first.current=null
    }
    engine.current!.dab(paperPoint(pos))
  }
  function end(e:PointerEvent<HTMLDivElement>){
    if(!fingers.current.delete(e.pointerId))return
    if(gesture.current){
      gesture.current=fingers.current.size?{view,...measure()}:null
      return
    }
    if(e.pointerId!==active.current)return
    active.current=null
    const start=first.current
    first.current=null
    if(start&&(e.type!=='pointerup'||!begin(start)))return
    if(pen.tool==='Fill'||isStamp(pen.tool))note(360,750,.12)
    engine.current!.end()
    changed()
  }
  function pick(color:string){
    setHand(false)
    setPen({...pen,color,tool:pen.tool==='Eraser'?'Brush':pen.tool})
  }
  function download(pic:Entry|ReturnType<typeof snapshot>){
    const link=document.createElement('a')
    link.download=(pic.page||'Paint Splash')+'.png'
    link.href=pic.preview
    link.click()
  }
  return <main className="ps">
    <header>
      <a href="#hub" aria-label="Home" className="circle"><Icon name="home"/></a>
      <h1>Paint <em>Splash</em></h1>
      <button className="ps-new" disabled={busy} onClick={()=>open('pages')}>➕ New</button>
      <button className="ps-save" disabled={busy} onClick={async()=>{setBusy(true);try{await save()}finally{setBusy(false)}}}>📸 Save</button>
      <button aria-label="Picture book" disabled={busy} onClick={()=>open('book')}>📖 {entries.length}</button>
      <SoundButton {...controls}/>
    </header>
    <section className="ps-easel">
      <div className="ps-actions">
        <button disabled={!history[0]||busy} aria-label="Undo" onClick={()=>{engine.current!.undo();changed()}}>↶</button>
        <button disabled={!history[1]||busy} aria-label="Redo" onClick={()=>{engine.current!.undo(true);changed()}}>↷</button>
        <b>{sheet.page||'Free paint'}</b>
        <button disabled={busy} onClick={()=>open('clear')}><SymbolArt name="clear"/> Clear</button>
        <button aria-label="Download painting" disabled={busy} onClick={()=>download(snapshot())}><SymbolArt name="download"/></button>
      </div>
      <div className="ps-stage" ref={viewport} onPointerDown={down} onPointerMove={move}
        onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onContextMenu={e=>e.preventDefault()}>
        <div className="ps-paper" data-hand={hand} style={{transform:`translate(${view.x}px,${view.y}px) scale(${view.scale})`}}>
          <canvas ref={canvas} aria-label="Painting canvas"/>
          <canvas ref={overlay} hidden={!sheet.show} aria-hidden="true"/>
        </div>
        {message&&<div className="ps-notice" role="status">{message}</div>}
      </div>
      <div className="ps-options">
        <button disabled={busy} aria-pressed={!sheet.page} onClick={()=>switchTo('')}><SymbolArt name="paper"/> Free paint</button>
        {sheet.page?<>

          <button disabled={busy} aria-pressed={sheet.show} onClick={()=>{
            const next=sheetSettings(sheet.page,!sheet.show,false)
            setSheet(next)
            if(!next.show&&pen.tool==='Fill')setPen({...pen,tool:'Brush'})
            changed(next)
          }}><SymbolArt name={sheet.show?'eye':'hidden'}/> Show guide</button>
          <button disabled={busy||!sheet.show} aria-pressed={sheet.lock} onClick={()=>{
            const next=sheetSettings(sheet.page,sheet.show,!sheet.lock)
            setSheet(next)
            changed(next)
          }}><SymbolArt name={sheet.lock?'locked':'open'}/> Stay in the lines</button>
        </>:<button disabled={busy} onClick={()=>open('pages')}>🎨 Coloring pages · {pages.length}</button>}
      </div>
    </section>
    <aside>
      <div className="ps-zoom">
        <button aria-label="Zoom out" disabled={view.scale===1} onClick={()=>moveView(view,view.scale/1.5)}>−</button>
        <button aria-label="Fit canvas" onClick={reset}><SymbolArt name="fit"/> {Math.round(view.scale*100)}%</button>
        <button aria-label="Zoom in" disabled={view.scale===6} onClick={()=>moveView(view,view.scale*1.5)}>+</button>
        <button aria-pressed={hand} disabled={view.scale===1} onClick={()=>setHand(!hand)}>✋ Pan</button>
      </div>
      <div className="ps-tools">{tools.map((tool,i)=><button key={tool} aria-pressed={!hand&&tool===pen.tool} onClick={()=>{setHand(false);setPen({...pen,tool})}}><span>{symbols[i]}</span>{tool==='Fill'?'Tap fill':tool}</button>)}</div>
      {fashion&&<div className="ps-stamps" role="group" aria-label="Fashion stamps">
        {(Object.keys(stamps) as Stamp[]).map(tool=><button key={tool} aria-label={tool+' stamp'}
          aria-pressed={!hand&&pen.tool===tool} onClick={()=>{setHand(false);setPen({...pen,tool})}}>
          <svg viewBox="-55 -55 110 110" aria-hidden="true"><path d={stamps[tool]} fill={pen.color} fillRule="evenodd" stroke="#352555" strokeWidth="4"/></svg>
        </button>)}
      </div>}
      <div className="ps-sizes">{[8,16,28,52,96].map((size,i)=><button aria-label={['Tiny','Small','Medium','Big','Huge'][i]} key={size}
        aria-pressed={pen.size===size} onClick={()=>setPen({...pen,size,tool:pen.tool==='Fill'?'Brush':pen.tool})}><i style={{width:6+i*6,background:pen.color}}/></button>)}</div>
      <div className="ps-palette">{colors.map((color,i)=><button key={color} aria-label={['Red','Pink','Orange','Gold','Yellow','Lime','Green','Mint','Sky','Blue','Indigo','Purple','Peach','Brown','Cocoa','Gray','Black','White'][i]} aria-pressed={color===pen.color} style={{background:color}} onClick={()=>pick(color)}/>)}</div>
      <label><input type="color" aria-label="Custom color" value={pen.color} onChange={e=>pick(e.target.value)}/> 🎨 Mix a color</label>
    </aside>
    <dialog ref={dialog} aria-label="Paint Splash studio" onCancel={e=>{if(busy)e.preventDefault()}}>
      <div className="ps-top"><h2>{{pages:'Choose a canvas',book:'My picture book',view:selected?.page||'Free paint',delete:'Delete this picture?',clear:'Clear the paint?',leave:'Your painting is unsaved'}[screen]}</h2>
        <button aria-label="Close" disabled={busy} onClick={close}>×</button></div>
      {error&&<p role="alert">{error}</p>}
      {screen==='pages'&&<>
        <button className="ps-save" disabled={busy} onClick={()=>switchTo('')}><SymbolArt name="paper"/> Blank canvas</button>
        <p>Or pick a page and tap to color. We’ll save your painting first.</p>
        <nav>{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>categoryTo(c)}><span className="ps-badge" aria-hidden="true">{badges[c]}</span> {c}</button>)}</nav>
        <div className="ps-gallery">{pages.filter(p=>p.category===category).map(p=><button disabled={busy} key={p.name} onClick={()=>switchTo(p.name)}>
          <img src={p.src} alt=""/>{p.name}</button>)}</div>
      </>}
      {screen==='book'&&(entries.length?<div className="ps-gallery">{entries.map((pic,i)=><button key={pic.id} onClick={()=>{choose(pic);open('view')}}>
        <img loading="lazy" src={pic.preview} alt=""/>{pic.page||'Free paint'} · {entries.length-i}</button>)}</div>:<p>Tap 📸 Save to put your first painting here!</p>)}
      {selected&&(screen==='view'||screen==='delete')&&<>
        <img className="ps-print" src={selected.preview} alt={selected.page||'Free paint'}/>
        <nav>{screen==='view'?<>
          <button disabled={busy} onClick={()=>open('book')}><span aria-hidden="true" className="ps-badge">📖</span> All pictures</button>
          <button disabled={busy} className="ps-save" onClick={()=>switchTo(selected.page,selected)}><span aria-hidden="true" className="ps-badge">✏️</span> Edit a copy</button>
          <button disabled={busy} onClick={()=>download(selected)}><SymbolArt name="download"/> Download</button>
          <button className="ps-danger" disabled={busy} onClick={()=>open('delete')}><SymbolArt name="trash"/> Delete</button>
        </>:<><button className="ps-save" onClick={()=>open('view')}><SymbolArt name="keep"/> Keep it</button><button className="ps-danger" onClick={remove}><SymbolArt name="trash"/> Yes, delete</button></>}</nav>
      </>}
      {screen==='clear'&&<nav><button className="ps-save" onClick={close}><SymbolArt name="keep"/> Cancel</button><button className="ps-danger" onClick={()=>{engine.current!.clear();changed();close()}}><SymbolArt name="clear"/> Clear paint</button></nav>}
      {screen==='leave'&&<nav><button className="ps-save" onClick={close}><SymbolArt name="keep"/> Keep painting</button><button onClick={()=>download(snapshot())}>Download</button><button className="ps-danger" disabled={busy} onClick={()=>switchTo(pending.current.page,pending.current.source,true)}><SymbolArt name="trash"/> Discard & switch</button></nav>}
    </dialog>
  </main>
}
