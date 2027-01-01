import {initial,palette,shades,hairColors,type Design} from './design'

const spectrum=['#ff5288','#ff9149','#ffdc46','#40dda0','#48c8ff','#a580ff']
export function Rainbow(){
 return <g>
  <path d="M9 72A41 41 0 0 1 91 72" stroke="#fffdf5" strokeWidth="16" fill="none"/>
  {spectrum.map((c,i)=><path key={c} d={'M'+(7+i*5)+' 72a'+(43-i*5)+' '+(43-i*5)+' 0 0 1 '+(86-10*i)+' 0'} stroke={c} strokeWidth="6" fill="none"/>)}
  {[0,61].map(x=><path key={x} transform={'translate('+x+' 0)'} d="M9 86C-3 86 -2 70 5 69C5 55 24 53 26 66C42 60 44 85 30 86Z" fill="white" stroke="#9876d2" strokeWidth="2.5"/>)}
  <path d="M50 53L54 63L65 67L54 71L50 82L46 71L35 67L46 63Z" fill="#ffdf42" stroke="#eb8d26" strokeWidth="2"/>
 </g>
}

export function Team({d=initial}:{d?:Design}){
 const coat=palette[d.coat],hair=hairColors[d.hair],suit=palette[d.outfit],skin=shades[d.skin]
 const mane=(i:number)=>d.mane===8?spectrum[i%6]:palette[d.mane]
 return <g stroke="#46275e" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
  <ellipse cx="51" cy="94" rx="38" ry="4" fill="#47204d44" stroke="none"/>
  <path d="M34 66C6 41 15 77 2 79Q14 94 30 72" fill={mane(0)}/>
  {[1,2,3,4].map(i=><path key={i} d={'M30 '+(63+i*2)+'Q20 '+(52+i*5)+' 15 '+(70+i*2)+'L'+(5+i*2)+' '+(78+i)} stroke={mane(i)} fill="none" strokeWidth="2.5"/>)}
  {[36,56,27,66].map((x,i)=><g key={x} transform={'translate('+x+' 75) rotate('+(i<2?10:-8)+')'}>
   <rect x="-4.7" width="9.4" height="19" rx="4" fill={coat}/><path d="M-5 14H5V19H-5Z" fill={mane(5)}/>
  </g>)}
  <path d="M22 70C22 53 45 60 56 58L68 41L81 59L73 74Q70 84 45 82Q21 83 22 70" fill={coat}/>
  <path d="M29 58Q49 53 63 58L58 73H33Z" fill={suit}/>
  {d.wing!==2&&<path d={d.wing===0?'M40 64Q18 62 10 42Q22 49 26 47L24 39Q44 44 40 64':'M39 65C-1 68 16 50 19 54C-8 25 38 30 39 65'} fill={d.wing===0?'#fffefa':mane(3)}/>}
  {d.wing!==2&&<path d="M35 59L23 51M33 61L23 57" stroke={mane(1)} fill="none"/>}
  <g fill={hair}>
    {d.style!==5&&<rect x="22" y="12" width="37" height={d.style===1?22:35} rx="15"/>}
    {d.style===3&&[19,61].map(x=><ellipse key={x} cx={x} cy="32" rx="7" ry="12"/>)}
    {d.style===4&&<path d="M30 14Q9 3 9 32Q6 38 3 37Q19 48 21 25Z"/>}
  </g>
  <path d="M35 42L32 59H50L47 42Z" fill={suit}/>
  <path d="M38 57L46 65L45 72" fill="none" stroke="#48295d" strokeWidth="7"/>
  <path d="M42 69V75H51L50 71H47V69Z" fill="#ad5d42"/>
  <path d="M45 47L56 54" stroke={suit} strokeWidth="6"/>
  <circle cx="56" cy="54" r="3.5" fill={skin}/>
  <rect x="24" y="14" width="34" height="30" rx="14" fill={skin}/>
  {d.style!==5&&<path d={d.style===1?'M22 30L24 14L43 8L56 13L60 25L50 21L46 25L38 21Z':'M22 32C15 3 62 1 59 29Q51 26 48 19Q40 27 27 25Z'} fill={hair}/>}
  {d.style===2&&Array.from({length:7},(_,i)=><circle key={i} cx={41-17*Math.cos(i*.52)} cy={24-10*Math.sin(i*.52)} r="6" fill={hair} stroke="none"/>)}
  {[34,49].map(x=><g key={x} stroke="none"><ellipse cx={x} cy="30" rx="2.4" ry="3.2" fill="#291538"/><circle cx={x+.6} cy="29" r=".85" fill="white"/><ellipse cx={x<40?30:53} cy="35" rx="3" ry="1.6" fill="#fa728b" opacity=".7"/></g>)}
  <path d="M39 35Q42 39 45 35" fill="none" strokeWidth="1.4"/>
  {d.hat===0&&<path d="M31 15L28 4L36 9L41 1L46 9L54 4L51 15Z" fill="#ffdb4d"/>}
  {d.hat===1&&<path d="M34 14Q15 -2 21 20L33 16Q49 24 44 4Z" fill="#ff5689"/>}
  {d.hat===2&&<path d="M21 22C20 -3 61 -3 60 20L65 23H56L47 20Z" fill={suit}/>}
  {d.hat===3&&[0,1,2,3,4].map(i=><circle key={i} cx={26+i*7} cy={13+(i-2)**2} r="4" fill={spectrum[i]}/>)}
  {[4,3,2,1,0].map(i=><path key={i} transform={'translate('+(-i*1.6)+' '+i*5+')'} d="M72 36Q54 31 56 46L52 48Q63 53 72 42Z" fill={mane(i)} strokeWidth="1"/>)}
  <path d="M64 42L60 28Q68 29 72 37Q87 34 89 48L96 56Q99 68 86 69L69 64Q54 59 64 42" fill={coat}/>
  <path d="M75 38L94 18L86 42Z" fill={palette[d.horn]}/>
  <path d="M83 31L89 32M80 35L87 37" stroke="#af6c39" strokeWidth="1.1"/>
  <path d="M64 42Q71 28 89 41Q84 49 71 44Z" fill={mane(0)}/>
  <path d="M68 41Q76 36 85 42" stroke={mane(2)} fill="none"/>
  <ellipse cx="88" cy="61" rx="9" ry="7" fill="#ffaabb"/>
  <circle cx="91" cy="59" r="1.5" fill="#55344e" stroke="none"/>
  <ellipse cx="76" cy="51" rx="4" ry="5" fill="#281939" stroke="none"/>
  <circle cx="77" cy="49" r="1.6" fill="white" stroke="none"/>
  <path d="M69 57L73 58" stroke="#ff7b9f" strokeWidth="3"/>
  <text x="31" y="76" fontSize="13" textAnchor="middle" strokeWidth=".45" fill="#ffca2c">{['★','♥','☾','✿'][d.mark]}</text>
 </g>
}
