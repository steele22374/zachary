import type {HomeType} from './house'

function Forest({season}:{season:number}){
  const leaves=['#3ba968','#d06c44','#bc79bf'][season]
  const sunlit=['#94df5f','#ffce58','#ffafd0'][season]
  return <>
    <circle cx="615" cy="94" r="57" fill="#fffac3" stroke="#fff8bd66" strokeWidth="20"/>
    {[65,193,365,562,745].map((x,i)=><g key={x} transform={'translate('+x+' '+(70+i*91%126)+')'}>
      <path d="M-31 425L-13 87L-66 36L0 68L69 13L17 89L38 425" fill="#885443" opacity=".43"/>
      {[-75,0,75].map((a,j)=><circle key={j} cx={a} cy={j===1?-24:18} r="78" fill={leaves} opacity=".42"/>)}
    </g>)}
    <path d="M0 417Q120 291 374 416Q661 308 800 375V500H0" fill={leaves}/>
    {[0,800].map(x=><g key={x} transform={'translate('+x+' 0) scale('+(x?-1:1)+' 1)'}>
      <path d="M16 500Q80 225 17 5L91 0L104 156L221 69L100 200L99 500" fill="#995837" stroke="#673d42" strokeWidth="9"/>
      {[0,1,2,3,4,5].map(i=><g key={i} transform={'translate('+[0,95,180,240,0,115][i]+' '+[97,66,39,-39,417,489][i]+')'}>
        <circle r="82" fill={leaves}/><circle cx="-12" cy="-22" r="65" fill={sunlit}/>
        <path d="M-38 -39Q-20 -64 8 -61" stroke="#ffffff75" strokeLinecap="round" strokeWidth="10" fill="none"/>
        <circle cx="29" cy="10" r="9" fill="#fc6586"/>
      </g>)}
    </g>)}
  </>
}

function Cavern({season}:{season:number}){
  const gem=['#60fbec','#ff9ddb','#ffdc7b'][season]
  return <>
    <path d="M0 0H800V85L653 130L491 86L320 117L127 100L0 156Z" fill="#bd7954"/>
    <path d="M0 0H800V50Q680 25 444 61T0 47Z" fill="#75ce75"/>
    <path d="M0 54Q180 90 440 61T800 50" stroke="#408450" strokeWidth="13" fill="none"/>
    <path d="M62 78l42 159 42 -140 19 62 29 -73M527 94l29 92 24 -82 50 111 28 -114" fill="#925346"/>
    <path d="M0 493V380L62 338L118 370L245 353L495 431L728 331L800 354V500" fill="#764557"/>
    {Array.from({length:19},(_,i)=><ellipse key={i} cx={i*127%800} cy={144+i*137%339} rx="17" ry="9" fill="#ffcca626"/>)}
    {[40,104,687,763,238,567].map((x,i)=><g key={x} transform={'translate('+x+' '+(i<4?411:496)+') rotate('+(i%2?15:-20)+')'}>
      <path d="M-27 0V-75L0 -120L26 -75V0Z" fill={gem} stroke="#472d61" strokeWidth="6"/>
      <path d="M0 -112V-61L-24 -74M0 -61V0H-23V-73" fill="white" opacity=".46"/>
      <path d="M26 -150l5 15 12 4 -12 4 -5 16 -5 -16 -12 -4 12 -4Z" fill="#fff"/>
    </g>)}
    <path d="M306 0V95M344 0V95M306 16H344M306 41H344M306 66H344M306 90H344" stroke="#ffe398" strokeWidth="7"/>
  </>
}

function Space({season}:{season:number}){
  return <>
    {Array.from({length:65},(_,i)=><circle key={i} cx={i*137%800} cy={i*73%393} r={i%4===0?3:1.6} fill="#fff"/>)}
    <g transform="translate(637 113) rotate(-16)">
      <circle r="74" fill="#8fdcff" opacity=".16"/>
      <circle r="63" fill={['#50a5ff','#ff8856','#9771ed'][season]} stroke="#caeeff" strokeWidth="5"/>
      {season===0?<path d="M-54 -25L-28 -52L3 -39L-5 -17L-32 -8L-29 15L-53 4ZM2 3L40 -13L55 2L21 18L16 52L-2 33Z" fill="#98ec86"/>:
        <ellipse rx="104" ry="14" fill="none" stroke="#ffe8ac" strokeWidth="9"/>}
    </g>
    <path d="M0 359L75 311L139 344L227 314L430 397L704 299L800 370V500H0" fill="#8681c2"/>
    <path d="M0 387Q254 310 492 398Q650 358 800 366V500H0" fill="#c0bdea"/>
    {[52,187,560,722].map((x,i)=><ellipse key={x} cx={x} cy={407+i*41%82} rx={i%2?56:30} ry="13" fill="#8886bd" stroke="#dfdcff" strokeWidth="5"/>)}
    <path d="M99 398V225L159 245L99 263" stroke="#eee9ff" strokeWidth="6" fill="#fc547e"/>
  </>
}

function Lagoon({season}:{season:number}){
  return <>
    <path d="M89 0L0 500H100L148 0M194 0L137 500H168L218 0M681 0L517 500H710L759 0" fill="#fff" opacity=".12"/>
    <path d="M0 411Q180 367 350 432T800 390V500H0" fill="#ffda9c"/>
    {Array.from({length:27},(_,i)=><circle key={i} cx={i*183%800} cy={i*69%426} r={4+i%7} fill="#cfffff38" stroke="#e2ffff9c" strokeWidth="2"/>)}
    {[85,193,647,722].map((x,i)=><g key={x} transform={'translate('+x+' '+(70+i*61%133)+') scale('+(i>1?-1:1)+' 1)'}>
      <path d="M-26 0L-47 -17V17Z" fill="#ffba50"/>
      <ellipse rx="31" ry="18" fill={['#ff9048','#ff80bb','#ffd258'][season]}/>
      <path d="M-9 -16L-9 16" stroke="white" strokeWidth="9"/><circle cx="16" cy="-3" r="4" fill="#26365f"/>
    </g>)}
    {[35,112,675,759].map((x,i)=><path key={i} transform={'translate('+x+' 450) scale(1 '+(i%2?.65:1)+')'} d="M0 0V-137M0 -50Q-35 -46 -35 -89M0 -83Q35 -79 35 -121" fill="none" stroke={i%2?'#ff788a':'#4ae7b7'} strokeWidth="16" strokeLinecap="round"/>)}
  </>
}

export function World({theme,season}:{theme:HomeType,season:number}){
  return <svg className="dh-world" aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="none">
    {theme==='Tree house'?<Forest season={season}/>:theme==='Underground'?<Cavern season={season}/>:theme==='Moon base'?<Space season={season}/>:<Lagoon season={season}/>}
  </svg>
}

export function Support({theme}:{theme:HomeType}){
  return <svg className="dh-support" aria-hidden="true" viewBox="0 0 300 130" preserveAspectRatio="none" stroke="#462950" strokeWidth="6" strokeLinejoin="round">
    {theme==='Tree house'?<>
      <path d="M105 130L123 66L35 0H78L147 40L216 0H258L178 67L191 130" fill="#a56444"/>
      <path d="M137 125L147 83M164 70L169 111" stroke="#734537"/>
      <path d="M223 0V130M270 0V130M223 32H270M223 59H270M223 86H270M223 113H270" stroke="#ffdd8a" strokeWidth="8"/>
      <rect x="-3" y="-4" width="306" height="20" rx="6" fill="#f2b171"/>
    </>:<>
      <path d="M56 0L27 93H76L98 0M244 0L273 93H224L202 0" fill="#9aa6d0"/>
      <rect x="5" y="86" width="87" height="22" rx="10" fill="#6179a4"/>
      <rect x="208" y="86" width="87" height="22" rx="10" fill="#6179a4"/>
    </>}
  </svg>
}
