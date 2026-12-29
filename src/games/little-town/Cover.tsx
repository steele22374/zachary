import {useId} from 'react'

export function Cover(){
  const id=useId().replace(/[^a-zA-Z0-9]/g,'')
  const blue='#3873a6',white='#fff9df',red='#fc565c',yellow='#ffcf40'
  const hue=(name:string)=>'url(#lt'+id+name+')'
  return <svg viewBox="0 0 640 400" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      {[
        ['sky','#4dc6ff','#c9fbff'],['hill','#bde845','#43c883'],['path','#ffe788','#ffb558'],
        ['hair','#9b4a39','#482942'],['face','#ffe4b4','#ffb082'],['hat','#ff9485','#f93561']
      ].map(([key,a,b])=><linearGradient id={'lt'+id+key} key={key} x2="0" y2="1">
        <stop stopColor={a}/><stop offset="1" stopColor={b}/>
      </linearGradient>)}
    </defs>
    <rect width="640" height="400" fill={hue('sky')}/>
    <circle cx="348" cy="70" r="61" fill="#fff" opacity=".3"/>
    <circle cx="348" cy="70" r="45" fill="#fff49b"/>
    {[[5,123,1],[296,111,.72],[541,55,.6],[214,55,.42]].map(([x,y,s])=>
      <path key={x} transform={'translate('+x+' '+y+') scale('+s+')'} fill="white"
        d="M0 0C-12-21 6-37 26-31C30-76 96-91 115-44C140-58 166-40 164-22Q196-28 203 0Z"/>)}
    <path fill="#6dd4ce" d="M0 184Q80 105 155 163Q250 77 344 173Q471 92 527 127Q586 89 640 140V260H0Z"/>
    <path fill="#4fbba1" d="M0 176Q66 119 156 183Q281 128 384 185Q548 107 640 125V234H0Z"/>
    <g transform="translate(544 151)" strokeWidth="7" stroke={white} fill="none">
      <path d="M-40 82L0 0 40 82" stroke={blue} strokeWidth="13"/>
      <circle r="84"/>
      {Array.from({length:10},(_,i)=><g key={i} transform={'rotate('+i*36+')'}>
        <path d="M0 0V-84" strokeWidth="3"/>
        <circle cy="-84" r="14" fill={[yellow,red,'#4edbb9','#c880ff'][i%4]} strokeWidth="3"/>
      </g>)}
      <circle r="18" fill={yellow}/>
    </g>
    <path d="M0 206Q141 153 301 208Q433 154 640 190V400H0Z" fill={hue('hill')}/>
    <path d="M0 252Q100 216 180 262T360 246T640 224V400H0Z" fill="#92dd50"/>
    <path d="M272 224Q401 235 342 271T344 400H142Q119 358 261 304T260 227Z" fill={hue('path')}/>
    <path d="M247 324L215 338M183 360Q166 377 184 389" stroke="#fff8bf" strokeWidth="12" fill="none" strokeLinecap="round"/>
    {[[17,233,1.2],[85,188,.71],[175,222,1.14],[341,213,.76],[384,213,.95],[403,300,.78],[29,327,1.26],[628,266,1]].map(([x,y,s])=>
      <g key={x} transform={'translate('+x+' '+y+') scale('+s+')'}>
        <ellipse rx="35" ry="9" fill="#31a86e"/>
        <path d="M0 0V-71" stroke="#995038" strokeWidth="12"/>
        <circle cy="-68" r="42" fill="#089f7b"/>
        <circle cy="-80" cx="-4" r="38" fill="#23c481"/>
        <circle cy="-94" cx="-14" r="23" fill="#7bdf60"/>
        <circle cx="-24" cy="-72" r="7" fill={red}/>
        <circle cx="12" cy="-54" r="7" fill={red}/>
      </g>)}
    <g transform="translate(244 230)">
      <ellipse rx="90" ry="14" fill="#51b552"/>
      <rect x="-65" y="-73" width="130" height="73" rx="5" fill="#ffb052"/>
      <path fill="#196287" d="M-76-65L-62-97H63L76-65Z"/>
      <path fill="#248cb2" d="M-76-71L-62-100H63L76-71Z"/>
      <rect x="-27" y="-132" width="54" height="132" rx="3" fill={white}/>
      <path stroke={blue} strokeWidth="5" d="M0-146V-200"/>
      <path fill={red} d="M2-201Q21-212 45-196L45-173Q23-185 2-176Z"/>
      <path d="M-36-124L0-173 36-124Z" fill={red}/>
      <circle cy="-96" r="21" fill="white" stroke={blue} strokeWidth="5"/>
      <path d="M0-108V-96L9-92" fill="none" stroke={blue} strokeWidth="5" strokeLinecap="round"/>
      <path fill={blue} d="M-16 0V-34A16 16 0 0 1 16-34V0Z"/>
      {[-46,46].map(x=><rect key={x} x={x-10} y="-52" width="20" height="34" fill="#57bae2" stroke={white} strokeWidth="5"/>)}
    </g>
    <g transform="translate(113 312) rotate(-5)" strokeLinejoin="round">
      <ellipse cy="4" rx="107" ry="18" fill="#40a550"/>
      <path fill="#c65742" d="M42-101H71V-178H42Z"/>
      <path stroke={white} strokeWidth="13" d="M36-172H77"/>
      <path fill={white} d="M-82 0V-96L0-169 82-96V0Z"/>
      <path d="M-98-92L0-178 98-92" fill="none" stroke="#cd3250" strokeWidth="32" strokeLinecap="round"/>
      <path d="M-98-101L0-185 98-101" fill="none" stroke={red} strokeWidth="26" strokeLinecap="round"/>
      <circle cy="-110" r="19" fill="#76d4f4" stroke="#faab55" strokeWidth="8"/>
      <path d="M-23 0V-51A23 23 0 0 1 23-51V0Z" fill="#139581"/>
      <circle cx="12" cy="-30" r="5" fill={yellow}/>
      {[-52,52].map(x=><g key={x} transform={'translate('+x+' -52)'}>
        <rect x="-17" y="-22" width="34" height="44" rx="5" fill="#4cb2e6" stroke="#ffbb55" strokeWidth="6"/>
        <path d="M0-19V18M-14 0H14" stroke={white} strokeWidth="4"/>
        <path d="M-24 22H24L19 36H-19Z" fill="#b75441"/>
        {[-15,0,15].map(u=><circle key={u} cx={u} cy="18" r="9" fill={u===0?yellow:red}/>)}
      </g>)}
    </g>
    <path fill="#24b575" d="M0 364Q27 309 77 342Q118 308 150 366Q194 351 206 400H0ZM274 400Q287 348 337 362Q347 304 418 337Q485 290 571 325Q602 279 640 313V400Z"/>
    {[[24,362],[68,384],[111,348],[152,383],[320,381],[369,356],[610,345]].map(([x,y],i)=>
      <g key={x} transform={'translate('+x+' '+y+')'}>
        {Array.from({length:5},(_,j)=><circle key={j} transform={'rotate('+72*j+')'} cy="-10" r="9" fill={i%2?'#ff8eb5':white}/>)}
        <circle r="8" fill={yellow}/>
      </g>)}
    <g transform="translate(488 232) rotate(8)" strokeLinejoin="round" strokeLinecap="round">
      <circle r="128" cy="-13" fill={hue('hair')}/>
      <path d="M73 124Q119 152 150 117" fill="none" stroke="#f69070" strokeWidth="43"/>
      <path d="M-64 132Q-95 139-145 93" fill="none" stroke={yellow} strokeWidth="56"/>
      <g transform="translate(-159 76) rotate(-26)" fill="#ffca97" stroke="#ffca97" strokeWidth="22">
        <circle r="24"/><path d="M-24 1L-41-12M-13-15L-17-38M9-16L17-34M20 1L36-6"/>
      </g>
      <path d="M-94 198L-88 113Q-72 68 0 77Q70 77 87 119L99 198Z" fill={yellow}/>
      <path d="M-84 211V129H78V211M-61 145L-67 95M53 145L55 94" stroke="#2f93e1" strokeWidth="24" fill="#2f93e1"/>
      <circle cx="-61" cy="143" r="9" fill={white}/><circle cx="53" cy="143" r="9" fill={white}/>
      <ellipse rx="25" ry="30" cx="-111" cy="29" fill="#ffb084"/>
      <ellipse rx="25" ry="30" cx="111" cy="29" fill="#ffb084"/>
      <rect x="-114" y="-97" width="228" height="199" rx="94" fill={hue('face')}/>
      <path fill={hue('hair')} d="M-118 23Q-113-10-92-40Q-51-23-7-60Q38-22 76-33Q108-23 112 16L118-54Q90-143-24-127Q-119-107-118 23Z"/>
      {[-1,1].map(d=><g key={d}>
        <ellipse cx={d*49-8} cy="13" rx="16" ry="22" fill="#372544"/>
        <circle cx={d*49-13} cy="5" r="7" fill="white"/>
        <ellipse cx={d*79-7} cy="46" rx="20" ry="11" fill="#ff8a79"/>
      </g>)}
      <path d="M-31 41Q-9 47 11 41C9 81-29 76-31 41Z" fill="#562740"/>
      <path d="M-25 60Q-11 49 5 60Q-10 77-25 60Z" fill={red}/>
      <path d="M-134-69C-133-229 119-211 133-55Q44-105-134-69Z" fill={hue('hat')}/>
      <circle cy="-175" r="14" fill="#ec3b58"/>
      <path d="M-134-70Q-21-114 133-55Q37-76-118-38Q-191-28-134-70Z" fill="#c92758"/>
      <path d="M-146-75Q-7-124 122-58Q8-92-125-45Q-195-38-146-75Z" fill="#ff7164"/>
      <path d="M-21-162L-11-141 13-139-4-122 0-99-21-110-43-99-38-122-56-139-31-141Z" fill="#fff28a"/>
    </g>
  </svg>
}
