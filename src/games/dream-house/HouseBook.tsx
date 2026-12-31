import { FamilyBook } from '../../shared/FamilyBook'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { chime, note } from '../../shared/audio'
import { deletePicture, photosFrom, savePicture, type Photo } from './album'
import { Garden, Interior, Outside, Roof } from './Scene'
import { Habitat } from './Habitat'
import { plans, newHouse, types, rooms, starter, type HomeType, type House } from './house'

export function Print({photo}: {photo:Photo}) {
  const {house,room,taken}=photo
  const theme=house.theme??'Classic'
  const detail=room && house.columns[room[0]][room[1]]
  const columns=house.columns.filter(c=>c.length)
  const height=Math.max(...columns.map(c=>c.length))
  return <span className="dh-print-frame">
    <span className="dh-shot" data-home={theme}>
      <Garden theme={theme} yard={house.yard}/>
      {detail ? <span className="dh-sample"><Interior theme={theme} room={detail}/></span> : theme!=='Classic'?<Habitat house={house}/> :
        <span className="dh-shot-house" style={{width:Math.min(94,columns.length*59/(height+.5))+'%'}}>
          {columns.map((col,x)=><span className="dh-column" key={x}>
            <Roof house={house}/>
            {col.map((r,y)=><span key={y} className="dh-cell">
              {house.outside?<Outside house={house} entry={x===0 && y===0}/>:<Interior room={r}/>}
            </span>).reverse()}
          </span>)}
        </span>}
    </span>
    <small>{theme!=='Classic'&&theme+' · '}{detail?.name ?? (house.outside?'Outside':'Inside')} · {new Date(taken).toLocaleDateString()}</small>
  </span>
}

// Strip hidden interiors and other rooms before sending a picture.
function sharedView({house,room,taken}:Photo):Photo {
  if(room) return {taken,room:[0,0],house:{...starter,theme:house.theme,yard:house.yard,columns:[[house.columns[room[0]][room[1]]],[],[]]}}
  return {taken,house:house.outside?{...house,columns:house.columns.map(c=>c.map(()=>rooms[rooms.length-1]))}:house}
}

function loadBook() {
  try { return photosFrom(localStorage) }
  catch { return null }
}

export function HouseBook({house,room,replace,ref}: {
  ref:Ref<{newHouse:()=>void}>
  house:House, room?:[number,number], replace:(house:House)=>boolean
}) {
  const [family,setFamily]=useState<'browse'|Photo>()
  const dialog=useRef<HTMLDialogElement>(null)
  const [photos,setPhotos]=useState(loadBook)
  const [page,turn]=useState<number|null>(null)
  const [plan,setPlan]=useState(0)
  const [choice,choose]=useState<HomeType>('Classic')
  const [mode,setMode]=useState<'book'|'new'|'copy'|'delete'>('book')
  const [notice,notify]=useState('')
  const [error,setError]=useState('')
  const selected=page===null ? undefined : photos?.[page]

  useEffect(()=>{
    if (!notice) return
    const timer=setTimeout(()=>notify(''),2200)
    return ()=>clearTimeout(timer)
  },[notice,photos])

  function open(next:'book'|'new') {
    setPhotos(loadBook())
    choose('Classic')
    setPlan(0)
    setMode(next)
    turn(null)
    setError('')
    notify('')
    setFamily(undefined)
    dialog.current?.showModal()
  }

  useImperativeHandle(ref,()=>({newHouse:()=>open('new')}))

  function snap(automatic=false) {
    try {
      const {photos,added}=savePicture(localStorage,{house,room:automatic?undefined:room,taken:Date.now()})
      setPhotos(photos)
      if (!added) {
        if (!automatic) notify('Already in your book!')
        return true
      }
      if (!automatic) {
        note(1400,260,.07)
        chime(1,.1)
        notify('Saved to your book!')
      }
      return true
    } catch {
      const message='Couldn’t save. Check browser storage.'
      if (automatic) setError(message)
      else notify(message)
      return false
    }
  }

  function remove() {
    if (!selected) return
    try {
      setPhotos(deletePicture(localStorage,selected))
      turn(null)
      setMode('book')
    } catch { setError('Couldn’t delete. Check browser storage.') }
  }

  function switchTo(next:House) {
    if ((house.columns.some(c=>c.length) && !snap(true)) || !replace(next)) {
      setError('Your house hasn’t changed. Check browser storage.')
      return
    }
    dialog.current?.close()
    chime(2)
  }

  return <>
    <button className="circle dh-camera" disabled={!house.columns.some(c=>c.length)} aria-label="Snap a picture" onClick={()=>snap()}>📸</button>
    <button className="circle dh-book" aria-label="Picture book" onClick={()=>open('book')}>
      📖{!!photos?.length && <b>{photos.length}</b>}
    </button>

    {notice && <span className="dh-notice" role="status">{notice}</span>}
    <dialog onClose={()=>setFamily(undefined)} className="dh-album" ref={dialog} aria-label="Dream house pictures">
      <div className="dh-line">
        <h2>{family?'Family pictures':mode==='delete'?'Delete this picture?':mode==='new'?'Start a new house?' : mode==='copy'?'Build from this picture?' : 'My picture book'}</h2>
        <button className="circle" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {family ? <FamilyBook game="dream-house" photo={family==='browse'?undefined:family} Print={Print}
        read={raw=>photosFrom({getItem:()=>raw})[0]} back={()=>setFamily(undefined)}/> : <>
      {mode==='book' && !selected && <button className="family-open" onClick={()=>setFamily('browse')}>💛 Family pictures</button>}
      {mode==='delete' && selected ? <>
        <Print photo={selected}/>
        <div className="dh-line">
          <button onClick={()=>{setError(''); setMode('book')}}>Keep it</button>
          <button onClick={remove}>Yes, delete</button>
        </div>
      </> : mode!=='book' ? <>
        {house.columns.some(c=>c.length) && <p>We’ll save your current house in the picture book first.</p>}
        {mode==='new'&&<div className="dh-choices">{types.map(t=>
          <button key={t} aria-label={t} aria-pressed={choice===t} onClick={()=>{choose(t);setPlan(0)}}>
            <Print photo={{house:{...newHouse(t,t===choice?plan:0),outside:true},taken:0}}/>
            <b>{choice===t?'✓ ':''}{t}</b>
          </button>)}</div>}
        {mode==='new'&&choice!=='Classic'&&<div className="dh-tabs dh-plans">
          {plans[choice].map((name,i)=><button key={name} aria-pressed={plan===i} onClick={()=>setPlan(i)}>{name}</button>)}
        </div>}
        <div className="dh-line">
          <button onClick={()=>dialog.current?.close()}>Cancel</button>
          <button onClick={()=>switchTo(mode==='copy' && selected ? selected.house :
            {...newHouse(choice,plan),outside:choice!=='Classic'})}>
            {mode==='copy'?'Edit a copy':'Start new house'}
          </button>
        </div>
      </> : !photos ? <p>Couldn’t open the picture book. Check browser storage.</p> :
        !photos.length ? <p>Tap 📸 to save your house or a favorite room!</p> :
        selected && page!==null ? <>
          <Print photo={selected}/>
          <div className="dh-line">
            <button aria-label="Previous picture" disabled={page===0} onClick={()=>turn(page-1)}>‹</button>
            <button onClick={()=>turn(null)}>All pictures</button>
            <button onClick={()=>setMode('copy')}>Edit house</button>
            <button aria-label="Next picture" disabled={page===photos.length-1} onClick={()=>turn(page+1)}>›</button>
          </div>
          <button className="family-open" onClick={()=>setFamily(sharedView(selected))}>Share with family</button>
          <button className="dh-trash" onClick={()=>setMode('delete')}>Delete picture</button>
        </> : <div className="dh-prints">
          {photos.map((photo,i)=><button key={i} aria-label={`Open picture ${photos.length-i}`} onClick={()=>turn(i)}>
            <Print photo={photo}/>
          </button>)}
        </div>}
      </>}
    </dialog>
  </>
}
