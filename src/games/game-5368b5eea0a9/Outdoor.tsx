function Tree({x,y}:{x:number,y:number}){
  return <g transform={`translate(${x} ${y})`} strokeLinejoin="round" strokeWidth="4">
    <path d="M-14 0L-8 -100H8L14 0Z" fill="#bc7957" stroke="#805048"/>
    <path d="M0 -64C-94 -39 -103 -132 -56 -133C-66 -211 57 -211 53 -137C107 -132 91 -39 0 -64Z" fill="#59be80" stroke="#338376"/>
    <path d="M-59 -119Q-38 -123 -37 -145Q-19 -190 28 -152" fill="none" stroke="#a1e580" strokeWidth="13" strokeLinecap="round"/>
    {[-36,0,38].map((cx,i)=><circle key={cx} cx={cx} cy={i===1?-133:-97} r="9" fill="#ff7787" stroke="#ad5155"/>)}
  </g>
}

export function Outdoor({beach}:{beach:boolean}){
  return <>
    <rect width="800" height="440" fill="#94dfff"/>
    <circle cx="488" cy="100" r="44" fill="#fff4ad"/>
    <circle cx="488" cy="100" r="34" fill="#ffcf54"/>
    {[186,635].map(x=><path key={x} transform={`translate(${x} 119)`} fill="#fffaf1" d="M-78 0Q-82 -32 -43 -31C-32 -85 37 -80 39 -37Q74 -40 78 0Z"/>)}
    {beach?<g>
      <rect y="175" width="800" height="265" fill="#34c6df"/>
      <path d="M0 214Q200 250 460 209T800 217V440H0Z" fill="#69e3db"/>
      <path d="M0 260Q150 290 343 254T800 265V440H0Z" fill="#ffe0a3" stroke="#fff9db" strokeWidth="11"/>
      <g transform="translate(594 209)" stroke="#44345b" strokeWidth="3" strokeLinejoin="round">
        <path d="M-49 -13H49L31 4H-31Z" fill="#ff7b6c"/>
        <path d="M-1 -13V-91L-43 -25H-1" fill="#fffbed"/>
        <path d="M6 -78V-24H40Z" fill="#ffcc57"/>
      </g>
      {[0,1].map(i=><g key={i} transform={i?'translate(800 0) scale(-1 1)':''}>
        <path d="M0 291Q26 140 90 90" fill="none" stroke="#a26046" strokeWidth="24"/>
        <path d="M86 95Q0 116 -18 161Q-7 69 69 80Q13 27 -7 58Q45 -28 89 67Q134 -12 199 53Q136 40 102 82Q171 62 195 148Q134 91 86 95" fill="#55bc78" stroke="#237973" strokeWidth="4"/>
      </g>)}
      {[37,124,675,763].map(x=><path key={x} transform={`translate(${x} ${365+x%63})`} fill="#ff9485" d="M0 -16L5 -5 17 -4 7 4 11 16 0 9 -12 15 -7 3 -17 -4 -5 -5Z"/>)}
    </g>:<g>
      <path d="M0 174Q155 97 374 216Q617 68 800 178V440H0Z" fill="#68c987"/>
      <path d="M0 210Q164 145 400 242Q618 175 800 212V440H0Z" fill="#bce878"/>
      <Tree x={204} y={263}/><Tree x={654} y={251}/>
      {Array.from({length:34},(_,i)=><g key={i} transform={`translate(${(i*89+12)%800} ${256+i*47%173})`}>
        {[0,72,144,216,288].map(a=><circle key={a} transform={`rotate(${a})`} cy="-6" r="5" fill={i%2?'#ff9cbc':'#fffbea'}/>)}
        <circle r="4" fill="#ffc446"/>
      </g>)}
    </g>}
  </>
}
