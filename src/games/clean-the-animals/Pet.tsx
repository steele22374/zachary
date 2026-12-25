import {colors,pets,spots,type Look} from './salon'

const ink='#432939'
const sides=[-1,1]
function Flower({color}:{color:string}){
  return <g fill={color} strokeWidth="1.6">
    {[0,72,144,216,288].map(a=><ellipse key={a} transform={'rotate('+a+')'} cy="-11" rx="8" ry="10"/>)}
    <circle r="8" fill="#ffe051"/>
  </g>
}
function Bow({color}:{color:string}){
  return <g fill={color} strokeWidth="3">
    {sides.map(d=><g key={d} transform={'scale('+d+' 1)'}>
      <path d="M3 -4 Q43 -39 37 0 Q43 39 3 5Z"/>
      <path d="M9 0 L24 -5 L23 4Z" fill="#6f2257" stroke="none" opacity=".35"/>
    </g>)}
    <rect x="-9" y="-10" width="18" height="20" rx="6"/>
  </g>
}
const star='M0 -22 L7 -8 L22 -6 L11 5 L14 21 L0 14 L-14 21 L-11 5 L-22 -6 L-7 -8Z'
const heart='M0 20 C-47 -8 -13 -31 0 -13 C13 -31 47 -8 0 20Z'
function Outfit({look}:{look:Look}){
  const [head,neck,glasses,cheek]=look.map(l=>l.item)
  const [h,n,g,b]=look.map(l=>colors[l.color][1])
  return <>
    <g transform="translate(180 239)" fill={n} strokeWidth="3">
      {neck===0&&<path d="M-64 -21 Q0 -4 64 -21 L4 41Z"/>}
      {neck===1&&<Bow color={n}/>}
      {neck===2&&Array.from({length:11},(_,i)=><circle key={i} cx={(i-5)*12} cy={13-(i-5)**2} r="7"/>)}
      {neck===3&&<><rect x="-58" y="-19" width="116" height="20" rx="10"/><circle cy="9" r="16" fill="#ffdb52"/><path d="M-6 13 H6 M0 13 V23" fill="none"/></>}
      {neck===4&&<><path d="M18 -10 L58 47 L31 54 L2 -6Z"/><rect x="-66" y="-19" width="132" height="28" rx="14"/><path d="M-43 -18 V7 M-30 -18 V7 M38 -18 V7" stroke="white"/></>}
    </g>
    {glasses>=0&&<g stroke={g} strokeWidth="7" fill="none">
      <path d="M160 153 Q180 143 200 153 M105 150 L83 143 M255 150 L277 143"/>
      {sides.map(d=><g key={d} transform={'translate('+(180+46*d)+' 153)'}>
        {glasses===0?<circle r="28"/>:glasses===3?<rect x="-30" y="-20" width="60" height="42" rx="16" fill="#24213c" fillOpacity=".9"/>:
          glasses===4?<path d="M-32 -23 L33 -23 L24 19 H-24Z"/>:<path transform="scale(1.41)" strokeWidth="5" d={glasses===1?heart:star}/>}
        <path d="M-16 -8 L-10 -14" stroke="white" strokeWidth="4"/>
      </g>)}
    </g>}
    {cheek>=0&&sides.map(d=><g key={d} transform={'translate('+(180+63*d)+' 190) scale(.51)'} fill={b} stroke="white" strokeWidth="2">
      {cheek===0?<><circle cx="-14" r="6"/><circle cy="-10" r="6"/><circle cx="14" r="6"/></>:cheek===3?<Flower color={b}/>:<path d={cheek===1?heart:cheek===2?star:'M0 -25 Q3 -2 21 0 Q3 2 0 25 Q-3 2 -21 0 Q-3 -2 0 -25'}/>}
    </g>)}
    <g transform="translate(180 76)" fill={h} strokeWidth="3">
      {head===0&&<g transform="translate(-43 12) rotate(-25)"><Bow color={h}/></g>}
      {head===1&&<path d="M-33 5 L-43 -33 L-17 -17 L0 -46 L17 -17 L43 -33 L33 5Z"/>}
      {head===2&&<g transform="translate(52 14) scale(1.4)"><Flower color={h}/></g>}
      {head===3&&<><path d="M-28 1 L-34 -43 Q0 -53 34 -43 L28 1Z"/><path d="M-28 -12 H28" stroke="white" strokeWidth="8"/><ellipse rx="45" ry="7"/></>}
      {head===4&&<><path d="M-65 20 Q0 -38 65 20" fill="none" stroke={h} strokeWidth="11"/>{[-30,0,30].map(x=><path key={x} transform={'translate('+x+' '+(x?-6:-19)+') scale(.7)'} d={star}/>)}</>}
    </g>
  </>
}

function Spot({stage,i}:{stage:number,i:number}){
  const [x,y]=spots[i]
  return <g transform={'translate('+x+' '+y+') rotate('+(i%2?18:-16)+')'} strokeWidth="2">
    {stage===0?<g fill="#906047" stroke="#684334">
      <path d="M-19 -5 Q-23 -26 -5 -17 Q8 -30 13 -13 Q32 -8 18 5 Q19 24 1 16 Q-19 26 -15 10 Q-35 2 -19 -5"/>
      <circle cx="23" cy="-19" r="4"/><circle cx="-22" cy="18" r="5"/><path d="M-9 -8 Q-3 -14 4 -9" stroke="#c99267" fill="none" strokeWidth="5"/>
    </g>:stage===1?<g fill="#eaffff" stroke="#81cfe9">
      {[[0,0,19],[-15,8,12],[15,6,13],[15,-15,8],[-12,-12,9]].map(([a,b,r])=><circle key={a+','+b} cx={a} cy={b} r={r}/>)}
      <circle r="10" fill="#a5e5ff"/><circle cx="-3" cy="-4" r="4" stroke="none" fill="white"/>
    </g>:stage===2?<><path d="M0 -24 Q-31 15 0 18 Q31 15 0 -24" fill="#54c9fa" stroke="#347fc8"/><path d="M-7 2 L-5 -3" stroke="white" strokeWidth="5"/></>:
      stage===3?<path d="M-21 -9 L-8 -1 L-10 -17 L4 -4 L14 -17 L13 -1 L23 -3 Q-4 27 -21 -9Z" fill="#fff2c9" stroke="#ae6a45" strokeWidth="3"/>:
      <path d="M0 -12 Q1 -2 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -2 0 -12" fill="#ffe780" stroke="white"/>}
  </g>
}

export function Pet({id,look,care=[]}:{id:number,look:Look,care?:number[]}){
  const [,species,fur,dark,light]=pets[id]
  const is=(...names:string[])=>names.includes(species)
  const fluffy=is('Sheep','Lion')
  return <svg viewBox="0 0 360 350" className="ca-pet" aria-label={species} role="img">
    <ellipse cx="180" cy="320" rx="116" ry="17" fill="#624068" opacity=".18"/>
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill={fur}>
      {!is('Rabbit','Koala','Panda','Hamster','Bear','Sheep','Pig')&&<g className="ca-tail">
        <path d="M230 295 Q306 314 299 235 Q348 232 320 296 Q289 336 230 312Z" fill={is('Fox','Dog')?dark:fur}/>
        {is('Raccoon','Tiger')&&<path d="M301 262 L325 265 M289 289 L310 302" stroke={dark} strokeWidth="13"/>}
      </g>}
      <ellipse cx="180" cy="255" rx="84" ry="68"/>
      <ellipse cx="180" cy="267" rx="48" ry="49" fill={light} stroke="none"/>
      {sides.map(d=><g key={d} transform={'translate(180 0) scale('+d+' 1)'}>
        <path d="M54 240 Q83 243 76 297 Q90 317 64 322 H39 Q18 317 32 296 L31 267" fill={is('Panda')?dark:fur}/>
        <path d="M42 320 L43 311 M57 321 L57 311" strokeWidth="3"/>
      </g>)}
      {fluffy&&Array.from({length:14},(_,i)=><circle key={i} transform={'translate(180 154) rotate('+i*360/14+') translate(0 -89)'} r={is('Lion')?42:32} fill={is('Lion')?dark:fur} stroke="none"/>)}
      {sides.map(d=><g key={d} transform={'translate(180 0) scale('+d+' 1)'}>
        {is('Cat','Tiger','Fox','Pig')?<><path d="M31 86 Q76 27 100 34 L94 139Z"/><path d="M55 91 L87 56 L86 112Z" fill="#ffaca8" stroke="none"/></>:
          is('Dog')?<path d="M63 85 Q101 51 127 127 Q154 206 102 203 Q73 199 69 156Z" fill={dark}/>:
          is('Rabbit')?<g transform="rotate(22 54 93)"><ellipse cx="54" cy="69" rx="28" ry="68"/><ellipse cx="54" cy="61" rx="14" ry="45" stroke="none" fill={dark}/></g>:
          is('Giraffe','Cow','Sheep')?<>{!is('Sheep')&&<path d="M42 90 L38 41 Q65 25 61 85Z" fill={is('Cow')?'#fff2aa':dark}/>}<path d="M61 95 Q100 62 128 79 Q109 125 69 120Z" fill={dark}/></>:
          <><circle cx="84" cy={is('Monkey')?150:99} r={is('Koala','Monkey')?44:34} fill={is('Panda','Monkey','Bear')?dark:fur}/><circle cx="85" cy={is('Monkey')?149:97} r={is('Koala','Monkey')?27:19} fill={is('Panda')?'#666278':'#ffb9ae'} stroke="none"/></>}
      </g>)}
      <path d="M79 161 Q79 65 180 65 Q281 65 281 161 Q291 234 180 232 Q69 234 79 161Z" fill={is('Sheep','Monkey')?light:fur}/>
      {is('Dog','Cow')&&<ellipse cx="131" cy="147" rx="39" ry="49" fill={dark} stroke="none" transform="rotate(18 131 147)"/>}
      {is('Cat','Tiger')&&[151,180,209].map(x=><path key={x} d={'M'+(x-9)+' 73 l9 35 9 -35Z'} fill={dark} stroke="none"/>)}
      {is('Giraffe')&&[[151,90],[199,102],[237,116],[107,123]].map(([x,y])=><circle key={x} cx={x} cy={y} r="13" fill={dark} stroke="none"/>)}
      {is('Raccoon')&&<path d="M86 149 Q110 110 180 137 Q250 110 274 149 Q251 200 180 168 Q109 200 86 149" fill={dark} stroke="none"/>}
      {is('Fox','Hamster')&&<path d="M84 164 Q151 168 180 197 Q210 168 277 164 Q278 228 180 229 Q82 228 84 164" fill={light} stroke="none"/>}
      {sides.map(d=><g key={d} transform={'translate(180 0) scale('+d+' 1)'}>
        {is('Panda')&&<ellipse cx="47" cy="151" rx="30" ry="37" transform="rotate(-32 47 151)" fill={dark}/>}
        <ellipse cx="65" cy="183" rx="19" ry="10" fill="#fc8291" opacity=".68" stroke="none"/>
        <g className="ca-eye">
          <ellipse cx="46" cy="152" rx="15" ry="19" fill="#342337" stroke="white" strokeWidth="2"/>
          <circle cx="41" cy="145" r="6" stroke="none" fill="white"/><circle cx="51" cy="157" r="3" stroke="none" fill="#ffe6bc"/>
        </g>
        {is('Cat','Tiger','Hamster')&&<path d="M77 178 L111 172 M77 187 L109 195" strokeWidth="3"/>}
      </g>)}
      {is('Pig','Cow','Giraffe')?<><ellipse cx="180" cy="186" rx="38" ry="22" fill={light}/><path d="M166 181 V187 M194 181 V187" strokeWidth="7"/><path d="M169 214 Q180 224 191 214" fill="none"/></>:<>
        <ellipse cx="180" cy="188" rx="36" ry="30" stroke="none" fill={light}/>
        <path d="M169 193 Q180 225 191 193" fill="#ff7788" strokeWidth="3"/>
        <path d="M159 188 Q166 202 180 188 Q194 202 201 188" fill={light}/>
        <ellipse cx="180" cy={is('Koala')?167:177} rx={is('Koala')?16:11} ry={is('Koala')?21:8} fill={is('Rabbit','Cat')?'#ff899c':ink}/>
        <ellipse cx="176" cy={is('Koala')?159:174} rx="4" ry="2" fill="white" stroke="none"/>
      </>}
      <Outfit look={look}/>
      {care.map((stage,i)=><Spot key={i+'-'+stage} i={i} stage={stage}/>)}
    </g>
  </svg>
}
