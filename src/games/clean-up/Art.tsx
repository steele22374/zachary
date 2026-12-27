import {colors} from './chores'

export function Cottage({id}:{id:number}){
  const roof=colors[id]
  return <svg className="cu-cottage" viewBox="0 0 240 190" aria-hidden="true" stroke="#56354a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="120" cy="169" rx="111" ry="15" fill="#5eab74" stroke="none" opacity=".4"/>
    <rect x="39" y="81" width="162" height="89" rx="10" fill={['#fff3cb','#fff4fd','#fff1d8','#dffff4'][id]}/>
    <path d="M41 99H199" stroke="#60334b" strokeOpacity=".13" strokeWidth="14"/>
    {[0,1].map(side=><g key={side} transform={side?'translate(240 0) scale(-1 1)':''}>
      <g fill={roof}>{[
        <path d="M44 76L47 19Q48 9 58 16L95 43Z"/>,
        <ellipse cx="80" cy="39" rx="15" ry="37" transform="rotate(-19 80 39)"/>,
        <circle cx="63" cy="46" r="25"/>,
        <path d="M87 44Q48 -1 25 52T57 85Z" fill="#976058"/>
      ][id]}{id!==3&&<ellipse cx={id===1?77:62} cy="39" rx="8" ry={id===1?26:10} fill="#ffe3df" stroke="none" transform="rotate(-18 72 39)"/>}</g>
      <rect x="52" y="111" width="33" height="33" rx="8" fill="#99e6ff"/>
      <path d="M68 113V142M54 127H83M49 146H88" strokeWidth="3"/>
      <path d="M19 167Q7 141 28 144Q36 125 49 147Q69 141 67 167Z" fill="#77dc89"/>
      <path d="M33 156h1m13 2h1" stroke="#fff497" strokeWidth="7"/>
    </g>)}
    <path d="M25 82L89 38Q120 17 151 38L215 82Q230 100 206 100H34Q10 100 25 82Z" fill={roof}/>
    <path d="M57 71L99 43Q117 33 131 38" stroke="white" opacity=".45" fill="none" strokeWidth="6"/>
    <g className="cu-blink" strokeWidth="9"><path d="M95 70v3m50 -3v3"/></g>
    <path d="M81 82h6m66 0h6" stroke="#ffccd3" strokeWidth="8"/>
    <path d="M110 78q5 10 10 1 5 9 10 -1" fill="none"/>
    <path d="M99 170V132a21 21 0 0 1 42 0V170Z" fill={roof}/>
    <circle cx="131" cy="148" r="4" fill="#ffec76" strokeWidth="2"/>
    <path d="M120 136Q102 123 120 124Q138 123 120 136" stroke="none" fill="white"/>
    <rect x="88" y="167" width="64" height="8" rx="4" fill="#fff4df"/>
  </svg>
}

export function Sponge(){
  return <svg className="cu-pal" viewBox="0 0 110 100" aria-hidden="true" stroke="#51314a" strokeWidth="4" strokeLinecap="round">
    <path d="M34 77l-7 12h-9m53 -12 7 12h9M21 58Q8 63 5 46m84 12q14 5 16 -13" fill="none"/>
    <rect x="16" y="21" width="78" height="60" rx="16" fill="#ffae3e"/>
    <rect x="16" y="16" width="78" height="57" rx="16" fill="#ffe255"/>
    <path d="M26 26Q12 8 40 10Q53 -7 65 12Q95 3 84 25Q75 34 65 24Q54 35 45 24Q32 33 26 26Z" fill="#fff"/>
    <path d="M36 43v3m38 -3v3" strokeWidth="7" className="cu-blink"/>
    <path d="M47 51q8 14 16 0" fill="#ff769a"/>
    <path d="M28 54h6m42 0h6" stroke="#ff927a" strokeWidth="6"/>
    <path d="M26 36h1m11 27h1m30 0h1" stroke="#f3b541" strokeWidth="5"/>
  </svg>
}
