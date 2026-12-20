import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { chime, note } from '../../shared/audio'
import { deletePicture, photosFrom, savePicture, type Photo } from './album'
import { Garden, Interior, Outside, Roof } from './Scene'
import { rooms, starter, type House } from './house'

function Print({photo}: {photo:Photo}) {
  const {house,room,taken}=photo
  const detail=room && house.columns[room[0]][room[1]]
  const columns=house.columns.filter(c=>c.length)
  const height=Math.max(...columns.map(c=>c.length))
  return <span className="dh-print-frame">
    <span className="dh-shot">
      <Garden yard={house.yard}/>
      {detail ? <span className="dh-sample"><Interior room={detail}/></span> :
        <span className="dh-shot-house" style={{width:Math.min(94,columns.length*59/(height+.5))+'%'}}>
          {columns.map((col,x)=><span className="dh-column" key={x}>
            <Roof house={house}/>
            {col.map((r,y)=><span key={y} className="dh-cell">
              {house.outside?<Outside house={house} entry={x===0 && y===0}/>:<Interior room={r}/>}
            </span>).reverse()}
          </span>)}
        </span>}
    </span>
    <small>{detail?.name ?? (house.outside?'Outside':'Inside')} · {new Date(taken).toLocaleDateString()}</small>
  </span>
}

function loadBook() {
  try { return photosFrom(localStorage) }
  catch { return null }
}

export function HouseBook({house,room,replace,ref}: {
  ref:Ref<{newHouse:()=>void}>
  house:House, room?:[number,number], replace:(house:House)=>boolean
}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const [photos,setPhotos]=useState(loadBook)
  const [page,turn]=useState<number|null>(null)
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
    setMode(next)
    turn(null)
    setError('')
    notify('')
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
    <dialog className="dh-album" ref={dialog} aria-label="Dream house pictures">
      <div className="dh-line">
        <h2>{mode==='delete'?'Delete this picture?':mode==='new'?'Start a new house?' : mode==='copy'?'Build from this picture?' : 'My picture book'}</h2>
        <button className="circle" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {mode==='delete' && selected ? <>
        <Print photo={selected}/>
        <div className="dh-line">
          <button onClick={()=>{setError(''); setMode('book')}}>Keep it</button>
          <button onClick={remove}>Yes, delete</button>
        </div>
      </> : mode!=='book' ? <>
        {house.columns.some(c=>c.length) && <p>We’ll save your current house in the picture book first.</p>}
        <div className="dh-line">
          <button onClick={()=>dialog.current?.close()}>Cancel</button>
          <button onClick={()=>switchTo(mode==='copy' && selected ? selected.house :
            {...starter,columns:[[],[rooms.find(r=>r.name==='Empty room')!],[]]})}>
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
          <button className="dh-trash" onClick={()=>setMode('delete')}>Delete picture</button>
        </> : <div className="dh-prints">
          {photos.map((photo,i)=><button key={i} aria-label={`Open picture ${photos.length-i}`} onClick={()=>turn(i)}>
            <Print photo={photo}/>
          </button>)}
        </div>}
    </dialog>
  </>
}
