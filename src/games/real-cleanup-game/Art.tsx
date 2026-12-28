import type {Room,Point,State} from './room'

export function Tool({brush}:{brush:boolean}){
  return brush?<g transform="rotate(37)" strokeWidth="5">
    <rect x="-10" y="-91" width="20" height="89" rx="10" fill="#ff8da2"/>
    <path d="M0 -76V-43" stroke="white" strokeWidth="4"/>
    <rect x="-21" y="-24" width="42" height="54" rx="19" fill="#fff"/>
    <path d="M-21 -10h11m-12 13h11m-10 13h11M21 -10H11m11 13H11m10 13H11" stroke="#61b6cf" strokeWidth="4"/>
  </g>:<g transform="rotate(-18)">
    <rect x="-41" y="-21" width="82" height="53" rx="14" fill="#5cc9ad"/>
    <rect x="-41" y="-30" width="82" height="49" rx="14" fill="#ffdc55"/>
    <path d="M-28 -16h4m43 18h6m-48 4h2" stroke="#ea9950" strokeWidth="7"/>
    <path d="M-11 -10v3m22 -3v3M-5 0q5 7 10 0" fill="none"/>
  </g>
}

export function Furniture({room}:{room:Room}){
  return <g>
    <ellipse cx="300" cy="311" rx="99" ry="13" fill="#84424a" stroke="none" opacity=".2"/>
    {room.clean==='toilet'?<>
      <rect x="230" y="67" width="140" height="136" rx="18" fill="#edfaff"/>
      <rect x="224" y="59" width="152" height="21" rx="10" fill="white"/>
      <rect x="247" y="92" width="33" height="13" rx="6" fill="#8bcedb"/>
      <ellipse cx="300" cy="170" rx="73" ry="61" fill="white"/>
      <ellipse cx="300" cy="170" rx="55" ry="44" fill="#e0f1fc" stroke="#badce5"/>
      <path d="M253 238H347L360 309H240Z" fill="#dcf3fa"/>
      <path d="M211 223Q213 291 300 291T389 223" fill="#fff"/>
      <ellipse cx="300" cy="223" rx="90" ry="46" fill="white"/>
      <ellipse cx="300" cy="223" rx="68" ry="30" fill="#7ee4ef"/>
      <path d="M248 222Q269 203 296 207" stroke="#fff" strokeWidth="7" fill="none"/>
    </>:room.clean==='mirror'?<>
      <rect x="215" y="87" width="170" height="218" rx="76" fill="#fe809b"/>
      <rect x="226" y="98" width="148" height="194" rx="69" fill="#aff1ff"/>
      <path d="M242 187L319 111M244 226L355 115M266 259L363 162" stroke="#fff" strokeWidth="12" opacity=".77"/>
      <path d="M300 87Q244 28 249 88T300 87Q356 29 351 88T300 87Z" fill="#eb67a7"/>
      <circle cx="300" cy="87" r="15" fill="#ffdf66"/>
      <rect x="204" y="295" width="192" height="17" rx="8" fill="#ffd392"/>
    </>:room.clean==='plate'?<>
      <path d="M242 230V119Q242 65 295 65T348 119" strokeWidth="27" fill="none"/>
      <path d="M242 230V119Q242 65 295 65T348 119" strokeWidth="16" stroke="#fff" fill="none"/>
      <path d="M209 220H391L377 304H223Z" fill="#58c5d3"/>
      <circle cx="300" cy="219" r="85" fill="#fff"/>
      <circle cx="300" cy="219" r="66" fill="#fff8d8" stroke="#fca350" strokeWidth="7"/>
      {[236,266,305,345,370].map((x,i)=><circle key={x} cx={x} cy={294-i%2*7} r={14+i%2*6} fill="#fff" stroke="#8cddeb"/>)}
    </>:<>
      <path d="M241 243L231 312H252L265 243M359 243L369 312H348L335 243" fill="#bc7850"/>
      <rect x="210" y="180" width="180" height="99" rx="38" fill="#ef9549"/>
      <rect x="210" y="165" width="180" height="97" rx="38" fill="#ffdf8c"/>
      <path d="M237 194H263M326 236H361" stroke="#efb05c"/>
      <text x="300" y="135" stroke="none" fontSize="75">🪁</text>
    </>}
  </g>
}

export function Storage({room,side,state,lit}:{room:Room,side:number,state:State,lit:boolean}){
  const basket=room.clean==='toilet'||(room.clean==='table'&&!side)
  const tint=side?'#4bcab9':'#ff8c85'
  return <g transform={'translate('+(side?496:104)+' 0)'}>
    {lit&&<rect x="-93" y="116" width="186" height="200" rx="30" fill="#fff2a1" stroke="#fff" strokeWidth="9" className="rc-glow"/>}
    <ellipse cx="0" cy="308" rx="87" ry="12" stroke="none" fill="#76453f" opacity=".2"/>
    {basket?<g>
      <path d="M-84 202L-65 301H65L84 202Z" fill={tint}/>
      <path d="M-62 227L-55 277M62 227L55 277" stroke="white" opacity=".65" strokeWidth="9"/>
      <ellipse cy="195" rx="84" ry="23" fill="#764552"/>
      <rect x="-87" y="195" width="174" height="19" rx="9" fill={tint}/>
    </g>:<g>
      <rect x="-81" y="118" width="162" height="187" rx="13" fill="#c07650"/>
      <rect x="-68" y="132" width="136" height="84" rx="8" fill="#874c45"/>
      <rect x="-71" y="224" width="142" height="70" rx="10" fill={tint}/>
      <rect x="-88" y="107" width="176" height="21" rx="9" fill="#ffcb87"/>
    </g>}
    <rect x="-48" y="230" width="96" height="54" rx="18" fill="#fffbe8" strokeWidth="3"/>
    <text y="269" fontSize="32" stroke="none">{room.items[side]}{room.items[side+2]}</text>
    {state.putAway.filter(i=>i%2===side).map((i,j)=>
      <text className="rc-place" key={i} x={(j-1)*41} y={basket?194:202} fontSize="42" stroke="none">{room.items[i]}</text>)}
  </g>
}

export function Background({room}:{room:Room}){
  return <>
    <rect width="600" height="530" fill={room.color} stroke="none"/>
    <g stroke="white" opacity=".38" strokeWidth="3">
      {Array.from({length:10},(_,i)=><path key={i} d={'M'+(i*64)+' 0V295'}/>)}
      {room.clean==='toilet'&&[64,128,192,256].map(y=><path key={y} d={'M0 '+y+'h600'}/>)}
    </g>
    <path d="M0 288H600V530H0" stroke="none" fill="#f8c995"/>
    <path d="M0 329H600M0 401H600M0 483H600M114 330L58 402M354 401L378 483M508 330L558 402" stroke="#df9c6c" strokeWidth="3"/>
    <rect y="273" width="600" height="20" fill="#fffbef" stroke="#b87969" strokeWidth="3"/>
    <ellipse cx="300" cy="417" rx="255" ry="95" fill="#fff6e2" stroke={room.color} strokeWidth="12"/>
    <ellipse cx="300" cy="417" rx="228" ry="76" fill="none" stroke={room.color} strokeDasharray="10 14"/>
    <path d="M28 0Q105 83 203 0M397 0Q495 83 572 0" fill="none" strokeWidth="3"/>
    {[61,108,161,440,490,541].map((x,i)=><g key={x} transform={'translate('+x+' '+[26,41,31,31,41,26][i]+')'}>
      <path d="M-14 -2L0 24L14 -2Z" fill={['#ff8295','#ffe579','#9c86ee'][i%3]} strokeWidth="3"/>
    </g>)}
  </>
}

export function Dirt({clean,tool,brush}:{clean:number,tool?:Point,brush:boolean}){
  return <>
    <g opacity={1-clean} fill="#ab784c" stroke="#835032" strokeWidth="2">
      {[[264,218,14],[316,207,18],[341,228,9],[286,238,10],[298,223,6],[247,234,4]].map(([x,y,r])=>
        <circle key={x} cx={x} cy={y} r={r}/>)}
    </g>
    {clean===1?<text x="300" y="238" fontSize="61" stroke="none" className="rc-place">✨</text>:
      <g transform={'translate('+(tool?.x??327)+' '+(tool?.y??235)+')'}>
        <g className={tool?'':'rc-demo'}>
          {tool&&[[-29,25],[3,29],[30,18]].map(([x,y])=><circle key={x} cx={x} cy={y} r="12" fill="white" stroke="#7cd9eb" className="rc-bubble"/>)}
          <Tool brush={brush}/>
        </g>
      </g>}
  </>
}
