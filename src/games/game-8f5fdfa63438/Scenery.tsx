import {useId} from 'react'

// sky, horizon, hills, ground, deep foliage, leaves, highlights, accent
const palette=[
 ['#62d7e1','#fff5b0','#75c692','#bdda73','#226652','#3c9860','#86ca50','#ff7667'],
 ['#79efee','#1597cd','#317eb2','#ffc985','#18547d','#118da0','#69e1ca','#ff837c'],
 ['#70d6ed','#ffefae','#ef9a6a','#ffd18a','#297875','#62ac76','#9bd773','#e85f6b'],
 ['#7188d9','#ffd7dc','#99b7ee','#edfbff','#586eaa','#92bbed','#c9eaff','#e68ac1'],
 ['#71dfbd','#ffe7a0','#53ad8b','#8cd173','#185451','#208065','#81c94c','#ff9b39'],
 ['#7ecaff','#fffbc8','#8dce86','#c9e872','#47834c','#7ab849','#acdc59','#ff79a3']
]

function Blossom({color}:{color:string}){
  return <g fill={color}>
    {[0,72,144,216,288].map(r=><ellipse key={r} transform={'rotate('+r+')'} cy="-9" rx="6" ry="8"/>)}
    <circle r="6" fill="#fff199"/>
  </g>
}

export function Backdrop({place:p}:{place:number}){
  const [sky,horizon,hill,land,dark,mid,light,accent]=palette[p]
  const id=useId()
  return <>
    <defs>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset="1" stopColor={horizon}/>
      </linearGradient>
    </defs>
    <rect width="720" height="560" fill={land}/>
    <rect width="720" height={p===1?475:235} fill={'url(#'+id+')'}/>
    {p!==1?<g>
      <circle cx="465" cy="74" r="48" fill="#fff9b1"/>
      <circle cx="465" cy="74" r="58" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="4"/>
      <path fill="#fff" opacity=".8" d="M73 89Q67 66 111 68C125 24 180 27 195 61Q258 59 253 89ZM391 102Q406 76 448 86Q470 48 508 82Q555 71 569 102Z"/>
      <path fill={hill} d="M0 147Q141 64 288 156Q414 223 546 131Q624 76 720 114V318H0Z"/>
      {p===3&&<><path fill="#7388d3" d="M0 220L180 53L248 137L315 79L505 239Z"/><path fill="white" d="M108 120L180 53L241 128L198 105L171 129L148 102ZM267 121L315 79L366 122L320 111L313 128L293 108Z"/></>}
      {p===2&&<path fill="#c47553" d="M0 186L85 114L103 30H155L174 115H220L245 173L314 200ZM555 198L591 87H628L635 59H670L703 181Z"/>}
      <path fill={land} d="M0 187Q150 220 324 169Q480 128 720 215V560H0Z"/>
      <path fill={p===2?'#ffeaad':p===3?'#b6e5ff':p===5?'#ffdf92':'#6bddd5'} d="M348 165Q600 190 311 267Q87 335 418 397Q619 438 509 560H277Q437 471 323 441Q18 332 269 255Q524 189 348 165"/>
    </g>:<>
      <path d="M66 0H195L13 435H0ZM307 0H524L290 485H191ZM574 0H607L458 440H398Z" fill="#fffbdd" opacity=".17"/>
      <path d="M0 82Q113 135 150 300T410 333Q637 344 720 128V520H0" fill={hill} opacity=".6"/>
      <path d="M0 387Q177 311 333 408T720 360V560H0Z" fill={land}/>
      {Array.from({length:26},(_,i)=><circle key={i} className="fa-drift" cx={i*167%720} cy={i*47%400} r={3+i%9} fill="#ffffff" fillOpacity=".15" stroke="#fff" strokeOpacity=".7" strokeWidth="2"/>)}
    </>}
    {[0,1].map(k=><g key={k} transform={k?'translate(720) scale(-1 1)':''}>
      {(p===0||p===4)&&<>
        <path d="M-10 277Q65 185 31-40H97Q74 77 106 102Q171 53 203-23H230Q198 60 104 137Q88 232 154 258Z" fill="#8a5155"/>
        <path d="M62 63Q82 142 58 211" fill="none" stroke="#bd7560" strokeWidth="13" strokeLinecap="round"/>
        {p===4&&<path d="M112 0Q230 232 277 0M209 0Q279 183 347 0" fill="none" stroke={dark} strokeWidth="7"/>}
        {[0,1,2,3,4,5].map(i=><circle key={i} cx={i*57} cy={60-16*i} r={66-i*4} fill={i%2?mid:dark}/>)}
      </>}
      {p===5&&<g transform="translate(103 94)">
        <path d="M-36 80L-20 0H20L36 80Z" fill="#fff2d8"/><path d="M-30 0L0-36L30 0Z" fill="#df5762"/>
        <g className="fa-mill">{[0,90,180,270].map(i=><path key={i} transform={'rotate('+i+')'} d="M0 0L-8-57H11L7-18Z" fill="white" stroke="#ae6852" strokeWidth="3"/>)}</g>
        <circle r="8" fill="#ee8c55"/>
      </g>}
      {Array.from({length:8},(_,i)=><g key={i} transform={'translate('+i*47+' '+(550+i%2*16)+') rotate('+(i*13-45)+')'}>
        <ellipse cy="-26" ry="51" rx="28" fill={i%2?mid:dark}/>
        <path d="M0-58V15" stroke={light} strokeWidth="4"/>
      </g>)}
    </g>)}
    {Array.from({length:52},(_,i)=><g key={i} transform={'translate('+(19+i*193%688)+' '+(179+i*67%363)+')'}>
      <ellipse rx={5+i%7} ry="3" fill={i%3?'#fff':'#352344'} opacity={i%3?.5:.16}/>
      {i%4===1&&<g transform="scale(.62)"><Blossom color={i%3?accent:'#ffe460'}/></g>}
    </g>)}
  </>
}

export function Hideout({place:p,index:i,front}:{place:number,index:number,front?:boolean}){
  const [,,,land,dark,mid,light,accent]=palette[p]
  const flip=i%2?-1:1
  const type=(i*3+p)%7
  if(!front&&[0,2,4,6].includes(type)){
    return <g transform={'scale('+flip+' 1)'}>
      <ellipse cy="14" rx="64" ry="14" fill="#291c43" opacity=".16"/>
      {p===1?<g fill="#f5a7b6" stroke="#bb6687" strokeWidth="4">
        <path d="M-14 5Q-100-51-62-67Q-51-91-32-78Q-3-101 7-73Q35-74 28-50Z"/>
        <path d="M-14 0L-62-65M-14 0L-32-77M-14 0L7-72" fill="none"/>
      </g>:p===3?<g>
        <path d="M-80 7A69 81 0 0 1 58 7" fill="#f9ffff" stroke="#97cdee" strokeWidth="4"/>
        <path d="M-74-22H52M-59-49H38M-12-48V-72M-42-49V-22M12-49V-24M-59-22V4M30-22V4" fill="none" stroke="#b1dcf7" strokeWidth="5"/>
        <path d="M-37 9V-17A29 29 0 0 1 21-17V9" fill={dark}/>
      </g>:p===2?<g>
        <path d="M-78 9L-68-33L-38-51L-34-86L-5-90L19-73L26-25L55-27L72 7Z" fill="#db8657"/>
        <path d="M-64-30L-35-49L-26-79L-6-82L-11-36L-41-19Z" fill="#ffad6b"/>
        <path d="M-63-10H-14M-34-56H-21" stroke="#a95747" strokeWidth="6" strokeLinecap="round"/>
      </g>:type===2||type===4?<g>
        <path d="M-67 1L-49-94H-6L0-44L36-77L52-63L19-24L28 9Z" fill="#82454a"/>
        <path d="M-43-80L-51-21M-28-62L-31-38" stroke="#bd7460" strokeWidth="7" strokeLinecap="round"/>
        <ellipse cx="-27" cy="-90" rx="23" ry="9" fill="#ffd296"/>
        <ellipse cx="-4" cy="-25" rx="27" ry="32" fill="#482d43"/>
        <path d="M34-63Q34-105 67-89Q71-62 34-63" fill={dark}/>
      </g>:<g>
        {[-60,-28,16,42].map((angle,j)=><path key={angle} transform={'rotate('+angle+')'} d="M0 8Q-24-42-4-100Q19-40 0 8" fill={j%2?light:mid}/>)}
        <g transform="translate(35 -66) scale(1.7)"><Blossom color={accent}/></g>
        <g transform="translate(-47 -33)"><Blossom color="#fffce6"/></g>
      </g>}
    </g>
  }
  if(front&&type===0&&p!==3&&p!==1)return <g>
    <rect x="-59" y="-18" width="116" height="43" rx="15" fill="#905251"/>
    <ellipse cx="46" cy="3" rx="19" ry="22" fill="#f6c282" stroke="#98554f" strokeWidth="5"/>
    <ellipse cx="46" cy="3" rx="9" ry="12" fill="none" stroke="#d28b5c" strokeWidth="4"/>
    <path d="M-40-7H16M-27 7H-3" stroke="#c17957" strokeWidth="5" strokeLinecap="round"/>
  </g>
  if(front&&(type===3||type===5))return <g transform={'scale('+flip+' 1)'}>
    <path d="M-67 10L-82-37L-43-12L-31-36L-11-9L7-18L22-6L49-43L49-18L78-31L59 13Q0 29-67 10" fill={mid}/>
    <path d="M-69 10Q-34-13-11 12Q0-15 22 5L54-9L44 19Q-15 33-69 10" fill={light}/>
    <g transform="translate(49 -22)"><Blossom color={p===3?'white':accent}/></g>
  </g>
  if(!front)return <g transform={'scale('+flip+' 1)'}>
    <ellipse cy="14" rx="71" ry="15" fill="#291c43" opacity=".16"/>
    {p===2?<g fill={mid} stroke={dark} strokeWidth="4">
      <path d="M-57 8V-32Q-83-36-73-67Q-64-76-63-53L-57-51V-83Q-42-106-31-82V-49Q-18-52-20-69Q-11-78-8-63Q-7-34-31-31V9Z"/>
      <path d="M-45-70V-16" stroke={light} strokeLinecap="round"/><g transform="translate(-46 -86) scale(.7)"><Blossom color={accent}/></g>
    </g>:p===3?<><path d="M-71 5L-59-69L-32-91L-12-31L24-49L60 7Z" fill={mid}/>
      <path d="M-59-69L-32-91L-12-31L-36-46L-44-16Z" fill="#fff"/></>:
      p===0&&i%2===0?<><path d="M-59 7H-21L-32-91H-47Z" fill="#985857"/><path d="M-39-115L-81-49H-65L-90-14H10L-14-49H-1Z" fill={dark}/><path d="M-39-115L-81-49Q-32-61-1-49Z" fill={mid}/></>:
      <g fill={mid}>{[-53,-28,5,38,63].map((a,j)=><g key={a} transform={'rotate('+a+')'}>
        <path d="M0 0Q-56-56 0-100Q42-67 0 0" fill={j%2?dark:mid}/>
        <path d="M0 0V-78" stroke={light} strokeWidth="4" opacity=".5"/>
      </g>)}</g>}
    {p===1&&<path d="M44 0V-80M44-23Q23-22 20-51M45-44Q69-42 65-70" fill="none" stroke="#ff8a73" strokeWidth="13" strokeLinecap="round"/>}
  </g>
  return <g transform={'scale('+flip+' 1)'}>
    {p===3||i%4===1?<><path d="M-70 8L-51-21L-26-14L6-25L35-18L52-28L73 15Q0 40-70 8" fill={p===3?light:'#a38982'}/><path d="M-70 8L-51-21L-26-14L6-25L35-18L52-28L69-3L34-7L-19 3Z" fill={p===3?'white':'#d8b49a'}/></>:
      <>{[-58,-30,0,29,56].map((x,j)=><ellipse key={x} cx={x} cy={j%2?-4:5} rx="24" ry={j%2?26:20} fill={j%2?mid:light}/>)}
      <path d="M-65 21Q-39-27-5 7Q29-26 70 21Q3 44-65 21Z" fill={dark}/></>}
    {p===0&&i%3===0?<g transform="translate(-49)">
      <rect x="-7" width="14" height="17" rx="4" fill="#fff4cf"/><path d="M-24 1Q0-48 24 1Q0 9-24 1" fill={accent}/><circle cy="-12" r="5" fill="white"/>
    </g>:<g transform="translate(-46 -8) scale(.88)"><Blossom color={i%3?accent:land}/></g>}
    <circle cx="35" cy="9" r="5" fill="#fff6c9"/><circle cx="47" cy="3" r="3" fill="#fff6c9"/>
  </g>
}
