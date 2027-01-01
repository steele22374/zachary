import {useEffect,useRef,useState} from 'react'
import {Team,Rainbow} from './Art'
import {choices,shuffleDesign,type Design} from './design'
import './studio.css'

const labels={coat:'Coat',mane:'Mane & tail',horn:'Horn',wing:'Wings',mark:'Magic mark',skin:'Skin',hair:'Hair color',style:'Hairstyle',hat:'Headwear',outfit:'Outfit & saddle'}
const colors=['Pearl','Rose','Lavender','Sky','Mint','Gold','Cherry','Midnight','Rainbow']
const tabs=[['coat','mane','horn','wing','mark'],['skin','style','hair','hat','outfit']] as const
export default function Studio({design,finish,close}:{design:Design,finish:(design:Design)=>void,close:()=>void}){
 const [d,set]=useState(design)
 const [tab,switchTab]=useState(0)
 const modal=useRef<HTMLDialogElement>(null)
 const name=tab?'rider':'pony'
 useEffect(()=>{
   const el=modal.current!
   el.showModal()
   return ()=>el.close()
 },[])
 return <dialog className="bazeStudio" aria-label="Design your unicorn and rider" ref={modal} onCancel={e=>{e.preventDefault();close()}}>
  <div className="bazeShell">
    <div className="bazeStage">
      <svg viewBox="0 0 150 130" aria-label="Your unicorn and rider">
        <g transform="translate(3 -17) scale(1.44)" opacity=".63"><Rainbow/></g>
        <ellipse cx="76" cy="111" rx="65" ry="10" fill="#fff"/>
        <g transform="translate(20 7) scale(1.1)"><Team d={d}/></g>
      </svg>
      <strong>{d.rider.trim()||'Rider'} &amp; {d.pony.trim()||'Unicorn'}</strong>
      <button onClick={()=>set(shuffleDesign(d))}>✦ Surprise me</button>
    </div>
    <div className="bazeOptions">
      <div className="bazeTabs">{['Unicorn','Rider'].map((x,i)=><button key={i} aria-pressed={tab===i} onClick={()=>switchTab(i)}>{x}</button>)}
      <button aria-label="Close without saving" onClick={close}>×</button></div>
      <div className="bazeFields" key={tab}>
        <label>{tab?'Rider':'Unicorn'} name<input value={d[name]} maxLength={16} placeholder={tab?'Sunny':'Twinkle'} onChange={e=>set({...d,[name]:e.target.value})}/></label>
        {tabs[tab].map(k=><div key={k}><b>{labels[k]}</b><div className="bazeRow">{choices[k].map((v,i)=>{
         const color=v.startsWith('#')||v==='rainbow'
         const title=color?(k==='skin'?'Tone '+(i+1):k==='hair'?['Black','Brown','Red','Blonde','Pink','Purple','Aqua','Silver'][i]:colors[i]):v
         return <button key={i} aria-label={labels[k]+' '+title} aria-pressed={d[k]===i} onClick={()=>set({...d,[k]:i})}
          className={color?'bazeSwatch':''} style={color?{background:v==='rainbow'?'linear-gradient(120deg,#ff5a94,#ffda58,#62e8ad,#7694ff)':v}:undefined}>{color?d[k]===i?'✓':'':v}</button>
        })}</div></div>)}
      </div>
      <button className="bazeRide" onClick={()=>finish({...d,pony:d.pony.trim()||'Twinkle',rider:d.rider.trim()||'Sunny'})}>Let’s ride! ➜</button>
    </div>
  </div>
 </dialog>
}
