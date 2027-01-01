import {toys,type Person,type Cookie} from './model'

export const skin=['#ffe1c4','#ffc190','#e89c67','#c07b54','#965438','#65372f']
export const hair=['#251c29','#67362b','#ae5431','#ffd36c','#e689bc','#eee1d4','#8253bb']
export const colors=['#e33b60','#9657cc','#2692db','#099c81','#16477c','#f58333','#cc346d','#5da936']
export const icing=['#fff5de','#f9799d','#41bc89','#66b6f4','#a269db','#67352d','#ffd444']
export const dough=['#e6a455','#a6663e','#79432e']
export const extras=['None','Bow','Santa hat','Antlers','Glasses','Crown','Beard','Earmuffs']
export function Doll({p,sleep=false}:{p:Person,sleep?:boolean}){
 const s=skin[p.skin],h=hair[p.hair],c=colors[p.pjs],a=p.style
 return <svg className="st-doll" style={{width:"100%"}} viewBox="0 0 120 165" aria-hidden="true">
  <ellipse cx="60" cy="157" rx="41" ry="6" fill="#43203744"/>
  {[2,3,4,5].includes(a)&&<rect x="18" y="31" width="84" height="86" rx="34" fill={h}/>}
  {a===3&&[20,100].map(x=><ellipse key={x} cx={x} cy="74" rx="17" ry="30" fill={h}/>)}
  {a===5&&<circle cx="60" cy="29" r="24" fill={h}/>}
  {[0,1].map(i=><g key={i} transform={i?'translate(120) scale(-1 1)':''}>
   <path d="M48 119L45 149M42 102L23 121" fill="none" stroke={c} strokeWidth="19" strokeLinecap="round"/>
   <circle cx="20" cy="124" r="9" fill={s}/><rect x="29" y="143" width="26" height="14" rx="7" fill="#fff9e9"/>
  </g>)}
  <rect x="33" y="88" width="54" height="48" rx="15" fill={c}/>
  <path d="M35 126H85M37 131H83" stroke="#ffffff88" strokeWidth="3"/>
  <text x="60" y="119" textAnchor="middle" fill="white" fontSize="22">{['♥','★','❄','◆'][p.pjs%4]}</text>
  <g fill={s}><circle cx="20" cy="70" r="10"/><circle cx="100" cy="70" r="10"/><rect x="19" y="26" width="82" height="72" rx="34"/></g>
  <g fill={h}>
   {a===1&&<path d="M17 65Q7 32 33 28L27 18L54 24L71 12L72 22Q108 22 101 63L82 44L65 54L64 44L35 52L36 44Z"/>}
   {[2,3,5].includes(a)&&<path d="M15 73Q8 14 60 20Q108 15 105 75Q91 68 74 39Q55 57 24 57L21 75Z"/>}
   {a===4&&Array.from({length:9},(_,i)=><circle key={i} cx={60-38*Math.cos(i*Math.PI/8)} cy={55-24*Math.sin(i*Math.PI/8)} r="15"/>)}
   {a===6&&<path d="M40 38Q49 13 74 24Q87 38 60 45Q73 32 58 32Z"/>}
  </g>
  {p.extra===6&&<path d="M21 76Q60 88 99 76Q92 110 60 109Q27 106 21 76" fill={h}/>}
  {[42,78].map(x=><g key={x}><ellipse cx={x+(x>50?6:-6)} cy="79" rx="8" ry="4" fill="#f46e6c88"/>
   {sleep?<path d={'M'+(x-7)+' 67 q7 9 14 0'} fill="none" stroke="#392332" strokeWidth="3"/>:<><ellipse cx={x} cy="68" rx="5" ry="7" fill="#322233"/><circle cx={x+1} cy="65" r="2" fill="white"/></>}
   {p.extra===4&&<circle cx={x} cy="69" r="14" fill="none" stroke="#34223c" strokeWidth="4"/>}
  </g>)}
  {p.extra===4&&<path d="M56 68H64" stroke="#34223c" strokeWidth="4"/>}
  <path d="M53 81Q60 89 67 81" fill="none" stroke="#582a32" strokeWidth="3" strokeLinecap="round"/>
  {p.extra===1&&<path d="M83 28Q52 -2 62 39L84 33Q114 51 103 10Z" fill="#fa3468" stroke="#ff99b4" strokeWidth="3"/>}
  {p.extra===2&&<><path d="M19 40Q81 -26 112 41L87 30L97 40Z" fill="#e32a45"/><path d="M21 41Q59 27 97 41" stroke="white" strokeWidth="15" strokeLinecap="round" fill="none"/><circle cx="110" cy="43" r="9" fill="white"/></>}
  {p.extra===3&&<path d="M39 35L24 7M82 35L97 7M31 22L13 17M89 22L107 17" stroke="#935127" strokeWidth="8" strokeLinecap="round"/>}
  {p.extra===5&&<path d="M37 32L31 8L48 20L60 2L72 20L89 8L83 32Z" fill="#ffd53c" stroke="#ee9523" strokeWidth="3"/>}
  {p.extra===7&&<><path d="M15 65C6 -2 114 -2 105 65" fill="none" stroke={c} strokeWidth="8"/><circle cx="15" cy="67" r="14" fill={c}/><circle cx="105" cy="67" r="14" fill={c}/></>}
  {sleep&&<g><rect x="15" y="102" width="90" height="53" rx="13" fill={c}/><rect x="12" y="97" width="96" height="15" rx="7" fill="#fff3da"/><text x="60" y="144" textAnchor="middle" fill="white" fontSize="28">☾</text></g>}
 </svg>
}

export function Toy({id}:{id:number}){
 return <span className="st-toy" role="img" aria-label={toys[id]} style={{backgroundPosition:[0,19.7,39.5,59.8,80,100][id%6]+'% '+[0,21,43,64,82,100][Math.floor(id/6)]+'%'}}/>
}
export const shapes=['Star','Heart','Tree','Round','Flower','Bell']
const paths=['M50 4L65 32L97 38L74 61L79 94L50 78L21 94L26 61L3 38L35 32Z','M50 92C-44 27 31 -14 50 27C69 -14 144 27 50 92Z','M50 4L83 40H72L91 62H78L96 82H61V96H39V82H4L22 62H9L28 40H17Z','M50 5A45 45 0 1 1 49.99 5Z','M32 27C32 -5 68 -5 68 27C99 15 107 54 78 59C102 93 54 101 50 78C46 101 -2 93 22 59C-7 54 1 15 32 27Z','M41 19Q50 -4 59 19Q81 24 81 54L94 77H6L19 54Q19 24 41 19M39 84Q50 108 61 84Z']
export function Biscuit({c}:{c:Cookie}){
 return <svg viewBox="-4 -4 108 112" className="st-cookie" aria-label={shapes[c.shape]+' cookie'}>
  <path d={paths[c.shape]} fill={dough[c.dough]} stroke="#994d24" strokeWidth="4" strokeLinejoin="round"/>
  <path d={paths[c.shape]} transform="translate(9 9) scale(.82)" fill={icing[c.icing]}/>
  {c.topping===1&&<path d="M32 51L44 44L53 56L66 49" stroke="#fff" strokeWidth="6" fill="none"/>}
  {c.topping===2&&<text x="50" y="64" textAnchor="middle" fontSize="36" fill="white">❄</text>}
  {c.topping===3&&<><circle cx="39" cy="49" r="4"/><circle cx="61" cy="49" r="4"/><path d="M42 58Q50 68 58 58" stroke="#50213e" strokeWidth="3" fill="none"/></>}
  {[0,4].includes(c.topping)&&Array.from({length:13},(_,i)=><rect key={i} x={48+Math.cos(i*2.4)*Math.sqrt(i)*5} y={48+Math.sin(i*2.4)*Math.sqrt(i)*5} width="5" height={c.topping?5:9} rx="2.5" fill={c.topping?'#512b20':icing[i%7]}/>)}
 </svg>
}
