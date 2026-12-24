import { hubURL } from '../menu/studio'
import qr from 'qrcode-generator'
import { useMemo } from 'react'

export function joinDigits(){
  return location.hash.match(/\?join=(\d{4})$/)?.[1]??''
}
export function RoomCode({game,code}:{game:string,code:string}){
  const image=useMemo(()=>{
    const q=qr(0,'M')
    q.addData(hubURL+'#'+game+'?join='+code)
    q.make()
    return q.createDataURL(8,32)
  },[game,code])
  return <img src={image} alt={'Scan to join room '+code} style={{display:'block',width:'min(220px,58vw,34dvh)',margin:'10px auto',borderRadius:12}}/>
}
