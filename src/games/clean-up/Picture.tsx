const themes={
  dishes:['#ffdc99','#fff1ce','Kitten chef'],
  mirror:['#c9adff','#fff8ff','Bunny with a bow'],
  bath:['#a4edff','#ffda4b','Duck in the bath'],
  rug:['#f9b7d5','#d99f78','Sleepy puppy'],
  leaves:['#c0ed98','#ff974e','Fox in the leaves']
}

export function Picture({job}:{job:keyof typeof themes}){
  const [sky,fur,name]=themes[job]
  const bath=job==='bath',fox=job==='leaves',cat=job==='dishes',dog=job==='rug'
  return <svg className="cu-picture" role="img" aria-label={name} viewBox="0 0 300 300" stroke="#513047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="300" height="300" fill={sky} stroke="none"/>
    <circle cx="150" cy="144" r="131" fill="#ffffff68" stroke="none"/>
    {[0,1].map(side=><g key={side} transform={side?'translate(300 0) scale(-1 1)':''}>
      <path d="M35 99l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" fill="#fff88b" strokeWidth="3"/>
      {fox||cat?<><path d="M60 147Q38 16 65 41L119 97Z" fill={fur}/><path d="M70 114L64 65L98 103Z" stroke="none" fill="#ff9e98"/></>:
        dog?<path d="M103 95Q64 22 33 142T98 192" fill="#865347"/>:
        !bath?<><ellipse cx="103" cy="81" rx="29" ry="66" fill={fur} transform="rotate(-14 103 81)"/><ellipse cx="100" cy="74" rx="14" ry="43" fill="#ffacd1" stroke="none" transform="rotate(-14 100 74)"/></>:null}
    </g>)}
    <ellipse cx="150" cy="161" rx="101" ry="88" fill={fur}/>
    {fox&&<path d="M53 154Q107 142 150 194Q198 141 247 154C246 275 57 279 53 154Z" fill="#fff2d5" stroke="none"/>}
    {cat&&<path d="M109 92L103 69C59 68 64 17 117 31C133 3 174 5 188 33C236 19 242 75 198 71L190 92Z" fill="white"/>}
    {bath&&<path d="M134 80Q100 34 145 62Q157 21 177 58L165 76" fill={fur}/>}
    {job==='mirror'&&<g fill="#ff579d" transform="translate(206 97) rotate(16)"><path d="M0 0Q-49 -44 -38 8T0 0Q43 -43 43 -5T0 0"/><circle r="13" fill="#ffe368"/></g>}
    {[0,1].map(side=><g key={side} transform={side?'translate(300 0) scale(-1 1)':''}>
      <ellipse cx="86" cy="183" rx="18" ry="10" fill="#ff98a8" stroke="none"/>
      {dog?<path d="M87 154q14 16 29 0" fill="none"/>:<><ellipse cx="106" cy="156" rx="11" ry="15" fill="#513047"/><circle cx="103" cy="150" r="5" fill="white" stroke="none"/></>}
      {cat&&<path d="M73 174L30 162M73 189L28 194"/>}
    </g>)}
    {bath?<ellipse cx="150" cy="190" rx="37" ry="16" fill="#ff963d"/>:<><path d="M141 177Q150 171 159 177L150 185Z" fill="#513047"/><path d="M128 192Q139 209 150 186Q164 209 174 192" fill="none"/></>}
    <path d="M-8 248Q65 211 150 248T310 232V310H-8Z" fill={bath?'#39bcfb':fox?'#86c753':'#fa829e'}/>
    <g stroke="none" fontSize="44" textAnchor="middle">{Array.from({length:5},(_,i)=><text key={i} x={32+i*59} y={266+i%2*23}>{bath?'🫧':fox?'🍁':cat?'🍓':dog?'⭐':'🌷'}</text>)}</g>
  </svg>
}
