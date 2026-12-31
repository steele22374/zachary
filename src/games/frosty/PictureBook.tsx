import { FamilyBook } from '../../shared/FamilyBook'
import { useRef, useState, useEffect } from 'react'
import { chime, note } from '../../shared/audio'
import { deletePhoto, readPhotos, savePhoto, type Photo } from './album'
import { layout } from './snow'
import { Snowman } from './Snowman'
import { Village } from './Village'

export function PhotoPrint({ photo }: {photo:Photo}) {
  const stack = layout(photo.radii)
  const top = Math.min(stack[2].y - stack[2].r*1.95, stack[1].y - stack[1].r*2.8)
  const side = Math.max(365-top, stack[1].r*6.2)
  return <span className="frost-print">
    <span className="frost-photo">
      <Village/>
      <svg viewBox={`${200-side/2} ${370-side} ${side} ${side}`} aria-hidden="true">
        <ellipse cx="200" cy="342" rx={stack[0].r*1.2} ry="12" fill="#6997d8" opacity=".4"/>
        <Snowman count={3} stack={stack} outfit={photo.outfit} color={photo.color} tints={photo.tints}/>
      </svg>
    </span>
    <span>{new Date(photo.taken).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</span>
  </span>
}

function load() {
  try { return readPhotos(localStorage) }
  catch { return null }
}

export function PictureBook({ snowman }: { snowman?: Omit<Photo,'taken'> }) {
  const [family,setFamily]=useState<'browse'|Photo>()
  const dialog = useRef<HTMLDialogElement>(null)
  const [photos,setPhotos] = useState(load)
  const [page,turn] = useState<number|null>(null)
  const [removing,confirm] = useState(false)
  const [error,setError] = useState(false)
  const [notice,notify] = useState('')
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(()=>notify(''),2400)
    return () => clearTimeout(id)
  },[notice])

  function snap() {
    if (!snowman) return
    try {
      const result = savePhoto(localStorage,{...snowman,taken:Date.now()})
      setPhotos(result.photos)
      if (!result.added) {
        notify('Already in your book!')
        return
      }
      note(1400,260,.07)
      chime(1,.1)
      notify('Saved to your book!')
    } catch {
      notify('Couldn’t save. Check browser storage.')
    }
  }

  function remove() {
    if (!photos || page===null) return
    try {
      setPhotos(deletePhoto(localStorage,photos[page]))
      turn(null)
      confirm(false)
    } catch {
      setError(true)
    }
  }

  function open() {
    confirm(false)
    setError(false)
    setPhotos(load())
    turn(null)
    notify('')
    setFamily(undefined)
    dialog.current?.showModal()
  }

  return <>
    {snowman && <button className="circle frost-camera" aria-label="Snap a picture" title="Snap a picture" onClick={snap}>📸</button>}
    <button className="circle frost-book" aria-label="Picture book" title="Picture book" onClick={open}>
      📖{!!photos?.length && <b>{photos.length}</b>}
    </button>
    {notice && <span key={photos?.length} role="status" className="frost-notice">{notice}</span>}
    <dialog onClose={()=>setFamily(undefined)} ref={dialog} className="frost-album" aria-label="Frosty’s picture book">
      <div className="frost-book-heading">
        <h2>{family?'Family pictures':'My picture book'}</h2>
        <button className="circle" aria-label="Close book" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      {family ? <FamilyBook game="frosty" photo={family==='browse'?undefined:family} Print={PhotoPrint}
        read={raw=>readPhotos({getItem:()=>raw})[0]} back={()=>setFamily(undefined)}/> : <>
      {page===null && <button className="family-open" onClick={()=>setFamily('browse')}>💛 Family pictures</button>}
      {!photos ? <p>Can’t open your pictures. Check browser storage.</p> :
        !photos.length ? <p>Build a snowman, then tap 📸 to save your first picture!</p> :
        page===null ? <div className="frost-prints">
          {photos.map((photo,i)=><button key={i} aria-label={`Open picture ${photos.length-i}`} onClick={()=>turn(i)}>
            <PhotoPrint photo={photo}/>
          </button>)}
        </div> : <>
          <PhotoPrint photo={photos[page]}/>
          {removing ? <div className="frost-delete">
            <strong>{error ? 'Couldn’t delete. Check browser storage.' : 'Delete this picture?'}</strong>
            <button onClick={()=>{ confirm(false); setError(false) }}>Keep it</button>
            <button onClick={remove}>Yes, delete</button>
          </div> : <>
          <div className="frost-pages">
            <button className="circle" aria-label="Previous picture" disabled={!page} onClick={()=>turn(page-1)}>‹</button>
            <button onClick={()=>turn(null)}>All pictures</button>
            <button className="circle" aria-label="Next picture" disabled={page===photos.length-1} onClick={()=>turn(page+1)}>›</button>
          </div>
          <button className="family-open" onClick={()=>setFamily(photos[page])}>Share with family</button>
          <button className="frost-trash" onClick={()=>confirm(true)}>Delete picture</button>
          </>}
        </>}
      </>}
    </dialog>
  </>
}
