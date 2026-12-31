import type {ReactElement} from 'react'
import {deviceName} from '../../shared/Device'
import {bookAction,type Entry} from '../paint-splash/paint'
import {Pet} from '../clean-the-animals/Pet'
import {pets,restore,readPicture} from '../clean-the-animals/salon'
import {Print as HousePrint} from '../dream-house/HouseBook'
import {photosFrom} from '../dream-house/album'
import {PhotoPrint} from '../frosty/PictureBook'
import {readPhotos} from '../frosty/album'
import '../dream-house/dream.css'
import '../frosty/frost.css'

export type Page={id:string,title:string,source:string,art:ReactElement}

// Keep the original book authoritative. The puzzle save only needs a stable
// reference, so deleting, renaming or sorting other pages never shifts progress.
export async function getPages(){
 const pages:Page[]=[],errors:string[]=[]
 function add(kind:string,taken:number,source:string,title:string,art:ReactElement){
   if(!Number.isSafeInteger(taken)||taken<=0)return
   pages.push({id:kind+ taken,title,source,art:<span className={'bp-art bp-'+kind} aria-hidden="true">{art}</span>})
 }
 try{
   const pictures:Entry[]=await bookAction(s=>s.getAll())
   for(const p of pictures.reverse()){
     if(!p?.id||typeof p.preview!=='string'||!p.preview.startsWith('data:image/png;base64,'))continue
     add('paint',p.id,'Paint Splash',typeof p.page==='string'&&p.page||'Free paint',<img src={p.preview} alt="" draggable={false}/>)
   }
 }catch{errors.push('Paint Splash')}
 try{
   const book=restore(localStorage.getItem('clean-animals-v1-'+deviceName()))
   for(const item of book.photos){
     const p=readPicture(JSON.stringify([item]))
     add('pet',p.taken,'Clean the Animals',p.name||pets[p.id][0],<Pet {...p}/>)
   }
 }catch{errors.push('Clean the Animals')}
 try{
   for(const p of photosFrom(localStorage)){
     const title=p.room?p.house.columns[p.room[0]][p.room[1]].name:p.house.theme||'My house'
     add('house',p.taken,'Dream House',title,<HousePrint photo={p}/>)
   }
 }catch{errors.push('Dream House')}
 try{
   for(const p of readPhotos(localStorage))add('snow',p.taken,'Frosty','Snowman',<PhotoPrint photo={p}/>)
 }catch{errors.push('Frosty')}
 return {pages,errors}
}
