import { Art } from './Furniture'
import { palette, type House, type Item, type Room } from './house'

export function itemStyle(item:Item) {
  return {left:item.x/3+'%', top:item.y/2+'%', width:item.size/3+'%', transform:`translate(-50%,-50%) scaleX(${item.flip?-1:1})`}
}

export function Interior({room, empty=false}: {room:Room, empty?:boolean}) {
  return <span className="dh-interior" aria-hidden="true" style={{background:palette[room.wall]}}>
    <span className={'dh-print print-'+room.pattern}>
      {room.pattern>=3 && Array.from({length:28},(_,i)=><i key={i}>{['★','♥','◯'][room.pattern-3]}</i>)}
    </span>
    <span className="dh-floor" style={{backgroundColor:palette[room.floor]}}/>
    {!empty && room.items.map((item,i)=><span className="dh-piece" style={itemStyle(item)} key={i}><Art {...item}/></span>)}
  </span>
}

export function Roof({house}: {house:House}) {
  const color=palette[house.roof]
  return <svg className="dh-roof" viewBox="0 0 300 90" aria-hidden="true" stroke="#502f59" strokeWidth="7" strokeLinejoin="round">
    {house.roofStyle===0 ? <>
      <path fill="#ffebd5" d="M0 90L150 13L300 90Z"/>
      <path fill={color} d="M-7 79L150 4L307 79L300 98L150 29L0 98Z"/>
      <circle cx="150" cy="62" r="19" fill="#96e8ff"/>
    </> : house.roofStyle===1 ?
      <path fill={color} d="M0 90V16H50V49H98V16H202V49H250V16H300V90Z"/> :
      <path fill={color} d="M-5 90Q20 -62 150 48Q280 -62 305 90Z"/>}
  </svg>
}

export function Outside({house, entry}:{house:House,entry:boolean}) {
  return <svg viewBox="0 0 300 200" aria-hidden="true" stroke="#502f59" strokeWidth="6" strokeLinejoin="round">
    <rect width="300" height="200" fill={palette[house.siding]} stroke="none"/>
    {[35,70,105,140,175].map(y=><path key={y} d={`M0 ${y}h300`} stroke="#fff" opacity=".28"/>)}
    {entry && <>
      <path d="M102 202V96A48 48 0 0 1 198 96V202Z" fill={palette[house.door]}/>
      <circle cx="150" cy="99" r="23" fill="#fff9ce"/><circle cx="179" cy="146" r="7" fill="#ffc857"/>
      <path d="M89 198H211" strokeWidth="12"/>
    </>}
    {(entry?[52,248]:[78,222]).map(x=><g key={x} transform={`translate(${x} 95) scale(${entry ? .7 : 1})`}>
      <rect x="-49" y="-54" width="98" height="108" rx={house.windows===0?12:48} fill={house.windows===2?'#ffe896':'#a9ecff'}/>
      <path d="M0 -54V54M-48 0H48"/>
      <rect x="-55" y="49" width="110" height="13" rx="6" fill="white"/>
      {[-32,0,32].map((v,i)=><circle key={v} cx={v} cy="47" r="13" fill={['#f66694','#ffeb67','#b492ff'][i]} strokeWidth="3"/>)}
    </g>)}
  </svg>
}

export function Garden({yard}:{yard:number}) {
  return <div className={'dh-garden yard-'+yard} aria-hidden="true">
    <i/><i/><i/>
    <svg viewBox="0 0 800 250" preserveAspectRatio="none">
      <path d="M0 72Q147 -32 378 85T800 37V250H0" fill={['#7ac993','#9684da','#6ec9d9'][yard]}/>
      <path d="M0 116Q280 35 800 102V250H0" fill={['#bee887','#eab9ed','#ffdf9b'][yard]}/>
      <path d="M315 250L389 161H419L487 250" fill="#fff1cb"/>
    </svg>
    {[false,true].map(right=><svg className={right?'tree east':'tree'} key={String(right)} viewBox="0 0 120 180" stroke="#513553" strokeWidth="4">
      <rect x="52" y="80" width="16" height="92" rx="5" fill="#ac6857"/>
      <path d="M60 125C-15 130 0 67 19 55C9 -4 106 -17 102 52C132 86 110 130 60 125Z" fill={['#5fbe88','#bd90f3','#4bc9ba'][yard]}/>
      <path d="M21 62Q16 16 67 17" fill="none" stroke="#ffffff80" strokeWidth="9" strokeLinecap="round"/>
      {[32,66,87,40].map((x,i)=><circle key={x} cx={x} cy={[75,47,85,101][i]} r="8" fill={yard===1?'#fff194':'#ff8394'} strokeWidth="2"/>)}
    </svg>)}
  </div>
}
