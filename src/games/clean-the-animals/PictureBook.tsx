import {useEffect,useRef,useState} from 'react'
import {FamilyBook} from '../../shared/FamilyBook'
import {chime} from '../../shared/audio'
import {Pet} from './Pet'
import {pets,readPicture,removePicture,savePicture,snapshot,type Book,type Picture} from './salon'

function Print({photo}:{photo:Picture}){
  return <figure className="ca-print">
    <Pet {...photo}/>
    <figcaption>{photo.name??pets[photo.id][0]}{photo.points!==undefined&&' · '+photo.points+'/100'}</figcaption>
  </figure>
}

export function PictureBook({book,persist,current}:{
  book:Book,persist:(b:Book)=>boolean,current:Pick<Picture,'name'|'id'|'look'|'care'>
}){
  const album=useRef<HTMLDialogElement>(null)
  const [page,turn]=useState<number>()
  const [family,share]=useState<Picture|'browse'>()
  const [confirm,ask]=useState(false)
  const [notice,say]=useState('')
  const [error,fail]=useState(false)
  const {photos}=book
  useEffect(()=>{
    if(!notice)return
    const timer=setTimeout(()=>say(''),1900)
    return ()=>clearTimeout(timer)
  },[notice])
  function snap(){
    const updated=savePicture(book,snapshot(current))
    if(updated===book)return say('Already in your book!')
    if(!persist(updated))return say('Couldn’t save. Check browser storage.')
    say('Saved to your picture book!')
    chime(1)
  }
  function browse(){
    turn(undefined);ask(false);fail(false);share(undefined);say('')
  }
  function remove(){
    if(page===undefined)return
    if(!persist(removePicture(book,photos[page])))return fail(true)
    browse()
  }
  return <>
    <button className="circle" aria-label="Snap a picture" title="Snap a picture" onClick={snap}>📸</button>
    <button className="ca-book" aria-label="Picture book" title="Picture book" onClick={()=>{browse();album.current?.showModal()}}>📖 {photos.length}</button>
    {notice&&<span role="status" className="ca-notice">{notice}</span>}
    <dialog className="ca-album" ref={album} aria-label="Salon picture book" onClose={browse}>
      <button className="ca-close" aria-label="Close book" onClick={()=>album.current?.close()}>×</button>
      <h2>{family?'Family pictures':'My picture book'}</h2>
      {family?<FamilyBook game="clean-the-animals" photo={family==='browse'?undefined:family}
        Print={Print} read={readPicture} back={()=>share(undefined)}/>:
        page===undefined?<>
          <p>{photos.length} saved · {new Set(photos.map(p=>p.id)).size} of {pets.length} animals</p>
          <button className="family-open" onClick={()=>share('browse')}>💛 Family pictures</button>
          {!photos.length?<p>Tap 📸 to save a look. Judged looks save automatically!</p>:
            <div className="ca-grid">{photos.map((p,i)=><button key={i} aria-label={'Open '+(p.name??pets[p.id][0])+' picture '+(photos.length-i)}
              onClick={()=>turn(i)}><Print photo={p}/></button>)}</div>}
        </>:<>
          <Print photo={photos[page]}/>
          {confirm?<>
            <p>Delete this picture from your book? Shared copies stay in Family.</p>
            {error&&<p role="alert">Couldn’t delete. Check browser storage.</p>}
            <div className="fb-actions"><button onClick={()=>{ask(false);fail(false)}}>Keep it</button>
            <button onClick={remove}>Yes, delete</button></div>
          </>:<>
            <div className="fb-actions">
              <button aria-label="Previous picture" disabled={page===0} onClick={()=>turn(page-1)}>‹</button>
              <button onClick={browse}>All pictures</button>
              <button aria-label="Next picture" disabled={page===photos.length-1} onClick={()=>turn(page+1)}>›</button>
            </div>
            <button className="family-open" onClick={()=>share(snapshot(photos[page],photos[page].taken))}>Share with family</button>
            <button className="ca-delete" onClick={()=>ask(true)}>Delete picture</button>
          </>}
        </>}
    </dialog>
  </>
}
