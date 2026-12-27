import { useRef, useState, type PointerEvent } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import { Icon } from '../../shared/Icons'
import { chime, note } from '../../shared/audio'
import { Art } from './Furniture'
import { Garden, Interior, itemStyle, Outside, Roof } from './Scene'
import { Habitat } from './Habitat'
import { catalog, collections, areas, plans, types, dropInRoom, groups, key, maxFloors, palette, patterns, piece, place, readHouse, rooms, starter, type House, type Item, type Room } from './house'
import { HouseBook } from './HouseBook'
import './dream.css'

export function Cover() {
  return <span className="dh-cover"><Garden yard={0}/>
    <span className="dh-mini"><Roof house={starter}/><Outside house={starter} entry/></span>
    <span className="dh-mini"><Roof house={starter}/><Interior room={rooms[8]}/></span>
  </span>
}

function load() {
  try { return { house:readHouse(localStorage.getItem(key)), saved:true } }
  catch { return {house:starter, saved:false} }
}

function Paint({value, change}: {value:number, change:(color:number)=>void}) {
  return <div className="dh-paint">{palette.map((c,i)=>
    <button key={c} aria-pressed={i===value} aria-label={['Rose','Peach','Yellow','Green','Mint','Blue','Purple','Lilac','Cream','Brown','Plum','Midnight'][i]}
      style={{background:c}} onClick={()=>change(i)}>{i===value?'✓':''}</button>)}</div>
}

function Tabs({labels, current, pick}:{labels:string[],current:string,pick:(s:string)=>void}) {
  return <div className="dh-tabs">{labels.map(label=>
    <button key={label} aria-pressed={current===label} onClick={()=>pick(label)}>{label}</button>)}</div>
}

// Pointer events handle both taps and drags here. Suppress the browser’s follow-up gestures.
function captureTouches(el: HTMLDivElement | null) {
  if (!el) return
  const prevent = (event: TouchEvent) => event.preventDefault()
  el.addEventListener("touchstart", prevent, { passive:false })
  return () => el.removeEventListener("touchstart", prevent)
}

type Drag = {id:number, index:number, x:number, y:number, start:Item, moved?:Item}
const finishes = ['Walls','Floor','Pattern']
const colors = ['siding','roof','door'] as const
const exterior = ['Siding','Roof','Door','Style','House type']
const settings={
  Classic:['Yard','Spring','Twilight','Beach'],
  'Tree house':['Leaves','Spring','Autumn','Blossom'],
  Underground:['Gems','Mint','Pink','Gold'],
  'Moon base':['Planet','Earth','Mars','Saturn'],
  Underwater:['Fish','Orange','Pink','Gold']
}
export function DreamHouse(controls:GameControls) {
  const [initial] = useState(load)
  const [house,setHouse] = useState(initial.house)
  const [saved,setSaved] = useState(initial.saved)
  const [past,history] = useState<House[]>([])
  const [future,forward] = useState<House[]>([])
  const [col,column] = useState(0)
  const [row,floor] = useState<number|null>(null)
  const [selected,select] = useState<number|null>(null)
  const [tab,setTab] = useState('Cozy')
  const removal = useRef<HTMLDialogElement>(null)
  const [preview,show] = useState<Item>()
  const book = useRef<{newHouse:()=>void}>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const pickup = useRef<{id:number, x:number, y:number, item:Item, moved:boolean} | null>(null)
  const [carried,carry] = useState<{item:Item, x:number, y:number, inside?:Item}>()
  const drag = useRef<Drag|null>(null)
  const room = row===null ? undefined : house.columns[col][row]
  const item = selected===null ? undefined : room?.items[selected]
  const outside = house.outside
  const theme=house.theme??'Classic'
  const [setting,a,b,c]=settings[theme]
  const styles=[
    [theme==='Classic'?'Roof':'Plan','roofStyle',plans[theme]],
    ['Glass','windows',['Square','Round','Golden']],
    [setting,'yard',[a,b,c]]
  ] as const
  const entry = house.columns.findIndex(c=>c.length)
  const height = Math.max(...house.columns.map(c=>c.length))
  const full = house.columns.every(c=>c.length===maxFloors)
  const level = house.columns[col].length
  const featured=collections[theme]
  const group = catalog[tab as keyof typeof catalog]

  function save(next:House) {
    setHouse(next)
    if (!initial.saved) return
    try { localStorage.setItem(key,JSON.stringify(next)); setSaved(true) }
    catch { setSaved(false) }
  }
  function update(next:House) {
    history([...past.slice(-39),house])
    forward([])
    save(next)
  }
  function focus(x:number,y:number|null) {
    column(x); floor(y); select(null); setTab(featured[0]??'Cozy')
    drag.current=null
    pickup.current=null
    carry(undefined)
    show(undefined)
  }
  function undo(redo:boolean) {
    const source = redo?future:past
    const next = source.at(-1)
    if (!next) return
    history(redo?[...past,house]:past.slice(0,-1))
    forward(redo?future.slice(0,-1):[...future,house])
    if (row!==null && !next.columns[col][row]) focus(col,null)
    select(null)
    save({...next,outside:outside && next.columns.some(c=>c.length)})
  }
  function replace(rooms:Room[]) {
    update({...house,columns:house.columns.map((c,x)=>x===col?rooms:c)})
  }
  function edit(patch:Partial<Room>) {
    replace(house.columns[col].map((r,i)=>i===row?{...r,...patch}:r))
  }
  function change(next:Item,index=selected) {
    if (room) edit({items:room.items.map((it,i)=>i===index?next:it)})
  }
  function layer(front:boolean) {
    if (!room || !item) return
    const rest=room.items.filter((_,i)=>i!==selected)
    edit({items:front?[...rest,item]:[item,...rest]})
    select(front?rest.length:0)
  }
  function add(it:Item) {
    if (!room) return
    select(room.items.length)
    edit({items:[...room.items,it]})
    note(630,920,.12)
  }
  function pickUp(e:PointerEvent<HTMLButtonElement>, item:Item) {
    if (!e.isPrimary || e.button!==0 || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pickup.current={id:e.pointerId,x:e.clientX,y:e.clientY,item,moved:false}
  }
  function moveFromMenu(e:PointerEvent<HTMLButtonElement>) {
    const d=pickup.current
    const el=canvas.current
    if (!d || d.id!==e.pointerId || !el) return
    const {clientX:x,clientY:y}=e
    if (!d.moved && Math.hypot(x-d.x,y-d.y)<8) return
    d.moved=true
    const rect=el.getBoundingClientRect()
    const inside=dropInRoom(d.item,x-rect.left-el.clientLeft,y-rect.top-el.clientTop,el.clientWidth,el.clientHeight)
    carry({item:d.item,x,y,inside})
    return inside
  }
  function drop(e:PointerEvent<HTMLButtonElement>) {
    const d=pickup.current
    if (!d || d.id!==e.pointerId) return
    if (e.type==='pointerup') {
      const inside=moveFromMenu(e)
      if (!d.moved) add(d.item)
      else if (inside) add(inside)
    }
    pickup.current=null
    carry(undefined)
  }
  function start(e:PointerEvent<HTMLButtonElement>,index:number,start:Item) {
    if (!e.isPrimary || e.button!==0 || pickup.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,index,start,x:e.clientX,y:e.clientY}
    select(index)
  }
  function move(e:PointerEvent<HTMLButtonElement>) {
    const d=drag.current
    if (!d || d.id!==e.pointerId) return
    const scale=300/e.currentTarget.parentElement!.getBoundingClientRect().width
    d.moved=place(d.start,d.start.x+(e.clientX-d.x)*scale,d.start.y+(e.clientY-d.y)*scale)
    show(d.moved)
  }
  function end(e:PointerEvent<HTMLButtonElement>) {
    const d=drag.current
    if (d?.id!==e.pointerId) return
    if (e.type==='pointerup' && d.moved) change(d.moved,d.index)
    drag.current=null
    show(undefined)
  }
  function switchHouse(next:House) {
    if (!initial.saved) return false
    try { localStorage.setItem(key,JSON.stringify(next)) }
    catch { return false }
    focus(next.columns.findIndex(c=>c.length),null)
    if (next.outside) setTab(next.theme?'Style':'Siding')
    history([])
    forward([])
    setHouse(next)
    setSaved(true)
    return true
  }
  function removeSelected() {
    removal.current?.close()
    if (!room) return
    if (item) {
      edit({items:room.items.filter((_,i)=>i!==selected)})
      select(null)
    } else {
      replace(house.columns[col].filter((_,i)=>i!==row))
      focus(col,null)
    }
    note(360,130,.18)
  }

  function wall() {
    focus(col,null)
    setTab(theme==='Classic'?'Siding':'Style')
    save({...house,outside:!outside})
    chime(1)
  }
  const wallColor=colors[exterior.indexOf(tab)] ?? 'siding'

  return <main className="dh" data-home={theme}>
    {theme==='Classic'&&<Garden yard={house.yard}/>}
    <header>
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <div><h1>{room?.name ?? (theme==='Classic'?'Build a Dream House':theme)}</h1>
        <small role="status">{saved?'✓ Saved here':'Saving unavailable'}</small></div>
      <HouseBook ref={book} house={house} room={row===null?undefined:[col,row]} replace={switchHouse}/>
      <SoundButton {...controls}/>
    </header>
    <div className="dh-bar">
      {!room && <button className="dh-new" onClick={()=>book.current?.newHouse()}>＋ New house</button>}
      {room && <button className="dh-house-done" onClick={()=>focus(col,null)} aria-label="✓ Done · House">✓ Done<span> · House</span></button>}
      {room && <button className="dh-bin" aria-label={item?'Delete item':'Delete room'}
        title={item?'Delete item':'Delete room'} onClick={()=>removal.current?.showModal()}>
        <svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7H24M10 7V3H18V7M6 7L8 25H20L22 7M12 12V20M16 12V20"/>
        </svg>
      </button>}
      <button disabled={!height} onClick={wall}>{outside?'See inside':'See outside'}</button>
      <button aria-label="Undo" disabled={!past.length} onClick={()=>undo(false)}>↶</button>
      <button aria-label="Redo" disabled={!future.length} onClick={()=>undo(true)}>↷</button>
    </div>
    <div className="dh-stage">
      {theme!=='Classic'&&<Garden theme={theme} yard={house.yard}/>}
      {room ? <div className="dh-zoom" ref={canvas} data-drop={!!carried?.inside} onClick={e=>{if(e.target===e.currentTarget) select(null)}}>
        <Interior theme={theme} room={room} empty/>
        {room.items.map((it,i)=><button className="dh-piece" aria-label={it.kind} key={i}
          aria-pressed={i===selected} style={itemStyle(i===selected && preview?preview:it)} data-moving={i===selected && !!preview}
          onClick={()=>select(i)} onPointerDown={e=>start(e,i,it)} onPointerMove={move}
          onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}><Art {...it}/></button>)}
        {carried?.inside && <span className="dh-piece dh-ghost" style={itemStyle(carried.inside)}><Art {...carried.item}/></span>}
      </div> : theme!=='Classic'? <Habitat house={house} selected={col} focus={focus}/> : <div className="dh-house" style={{width:`min(95cqw, ${(425)/(height+.67)}cqh, 900px)`}}>
        {house.columns.map((c,x)=><div key={x} className="dh-column">
          {!!c.length && <Roof house={house}/>}
          {!outside && c.length<maxFloors && <button className="dh-plus" aria-label={`Build in column ${x+1}`} aria-pressed={x===col}
            onClick={()=>focus(x,null)}>+</button>}
          {c.map((r,y)=>outside?<div key={y} className="dh-cell"><Outside house={house} entry={x===entry && y===0}/></div>:
            <button className="dh-cell" key={y} aria-label={`Edit ${r.name} ${x+1}-${y+1}`} onClick={()=>focus(x,y)}>
              <Interior theme={theme} room={r}/>
            </button>).reverse()}
        </div>)}
      </div>}
    </div>
    {carried && !carried.inside && <span className="dh-floating" style={{left:carried.x,top:carried.y}}>
      <Art {...carried.item}/>
    </span>}
    <section className="dh-panel">
      {outside ? <>
        <Tabs labels={theme==='Classic'?exterior:['Style','House type','Siding','Roof','Door']} current={tab} pick={setTab}/>
        {tab==='House type'?<Tabs labels={[...types]} current={theme} pick={v=>{
          const choice=types.find(t=>t===v)
          if(choice&&choice!==theme){
            update({...house,theme:choice==='Classic'?undefined:choice,roofStyle:0})
            chime(2)
          }
        }}/>:tab==='Style'?styles.map(([label,field,choices])=><div className="dh-line" key={field}><b>{label}</b>
          <Tabs labels={[...choices]} current={choices[house[field]]} pick={v=>update({...house,[field]:choices.findIndex(choice=>choice===v)})}/></div>):
          <Paint value={house[wallColor]} change={i=>update({...house,[wallColor]:i})}/>}
      </> : !room ? <>
        <h2>{full?'Tap a room to decorate':level===maxFloors?'Choose a + to build':theme==='Underground'?'Choose a + and dig a room':'Choose a + and a room to build'}</h2>
        {full && <div className="dh-grid dh-directory">{house.columns.flatMap((c,x)=>c.map((r,y)=>
          <button key={x+'-'+y} onClick={()=>focus(x,y)}>
            <span className="dh-sample"><Interior theme={theme} room={r}/></span>{r.name}
          </button>))}</div>}
        {!full && <div className="dh-grid">{[...areas[theme],...rooms.filter(r=>!areas[theme].includes(r))].map(r=><button key={r.name} aria-label={r.name} disabled={level===maxFloors} onClick={()=>{
          replace([...house.columns[col],r])
          focus(col,level)
          chime(1)
        }}><span className="dh-sample"><Interior theme={theme} room={r}/></span>{r.name}</button>)}</div>}
        {!full && <small>Tap a room in your house to decorate it.</small>}
      </> : item ? <>
        <div className="dh-line"><h2>{item.kind}</h2><button className="dh-done" onClick={()=>select(null)}>Done ✓</button></div>
        <Paint value={item.color} change={color=>change({...item,color})}/>
        <div className="dh-line">
          {[-12,12].map(d=><button key={d} aria-label={d<0?'Smaller':'Bigger'} disabled={d<0?item.size<=38:item.size>=178}
            onClick={()=>change(place({...item,size:Math.min(178,Math.max(38,item.size+d))},item.x,item.y))}>{d<0?'−':'+'}</button>)}
          <button onClick={()=>change({...item,flip:!item.flip})}>Flip</button>
          <button onClick={()=>add(place(item,item.x+24,item.y+12))}>Copy</button>

        </div>
        <div className="dh-line">
          <button disabled={selected===0} onClick={()=>layer(false)}>Send back</button>
          <button disabled={selected===room.items.length-1} onClick={()=>layer(true)}>Bring forward</button>
        </div>
        <small>Drag to move. Tap Done to add more.</small>
      </> : <>
        <Tabs labels={[...featured,'Room',...Object.keys(groups)]} current={tab} pick={setTab}/>
        {group ? <div className="dh-grid dh-catalog" key={tab} ref={captureTouches}>{group.map((kind,i)=>{
          const it=piece(kind,110+room.items.length%4*26,108,92,i)
          return <button key={kind} aria-label={'Add '+kind}
            onPointerDown={e=>pickUp(e,it)} onPointerMove={moveFromMenu}
            onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}
            onClick={e=>{if (e.detail===0) add(it)}}>
            <Art kind={kind} color={i}/>{kind}</button>
        })}</div> :
          <Finishes room={room} edit={edit}/>}
      </>}
    </section>
    <dialog ref={removal} className="dh-remove" aria-labelledby="dh-remove-title">
      <h2 id="dh-remove-title">{item ? `Delete this ${item.kind.toLowerCase()}?` : 'Delete this room and everything in it?'}</h2>
      {item ? <Art {...item}/> : room && <span className="dh-sample"><Interior room={room}/></span>}
      <div className="dh-line">
        <button onClick={()=>removal.current?.close()}>Keep it</button>
        <button className="dh-hammer" onClick={removeSelected} aria-label="Confirm delete">
          <svg viewBox="0 0 28 28" aria-hidden="true" fill="white" stroke="white" strokeWidth="2" strokeLinejoin="round">
            <path d="M3 21L15 9L19 13L7 25ZM9 9L15 3Q21 3 25 11L23 10L20 13L14 7L11 11Z"/>
          </svg> Delete
        </button>
      </div>
    </dialog>
  </main>
}

function Finishes({room,edit}:{room:Room,edit:(patch:Partial<Room>)=>void}) {
  const [mode,pick]=useState('Walls')
  const field=mode==='Walls'?'wall':'floor'
  return <>
    <Tabs labels={finishes} current={mode} pick={pick}/>
    {mode==='Pattern'?<Tabs labels={patterns} current={patterns[room.pattern]} pick={p=>edit({pattern:patterns.indexOf(p)})}/>:
      <Paint value={room[field]} change={i=>edit({[field]:i})}/>}

  </>
}
