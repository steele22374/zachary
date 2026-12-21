const ink='#422249'
const arms=[
  'M-12 90Q-40 80 -54 55 M12 90Q40 80 54 55',
  'M-12 90C-62 62 -51 9 -6 9 M12 90C62 62 51 9 6 9',
  'M-12 90Q-41 92 -63 81 M12 90Q41 92 63 81',
  'M-12 90Q-26 113 -40 118 M12 90Q26 113 40 118',
  'M-12 90Q-34 105 -48 95 M12 90Q34 105 48 95'
]
const legs=[
  'M-7 122L-66 149 M7 122L66 149',
  'M-6 122L-4 181 M6 122L28 145 1 160',
  'M-6 122L-4 181 M6 122L63 111',
  'M-6 122L-19 145 4 170 M6 122L19 145 -4 170',
  'M-6 122L-10 181 M6 122L10 181'
]
const shoes=[
  [[-66,149,-23],[66,149,23]],
  [[-4,181,75],[1,160,-30]],
  [[-4,181,75],[63,111,-13]],
  [[4,170,20],[-4,170,-20]],
  [[-10,181,-20],[10,181,20]]
]

export function Dancer({player,pose=4}:{player:number,pose?:number}){
  const skin=player?'#ba714e':'#ffcea9', hair=player?'#361d36':'#8c3d32'
  const dress=player?'#3bcadc':'#ff6199', shadow=player?'#3265bd':'#ca2f78'
  const light=player?'#bcfff5':'#ffd5eb'
  return <g stroke={ink} strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round" fill={skin}
    transform={pose===3?'translate(0 11)':pose===0?'translate(0 -4)':undefined}>
    {[16,11].map(w=><path key={w} d={legs[pose]} strokeWidth={w} stroke={w===16?ink:'#fff1ec'} fill="none"/>)}
    {shoes[pose].map(([x,y,a],i)=><ellipse key={i} cx={x} cy={y} rx="10" ry="6" fill={dress} transform={`rotate(${a} ${x} ${y})`}/>)}
    {[15,10].map(w=><path key={w} d={arms[pose]} strokeWidth={w} stroke={w===15?ink:skin} fill="none"/>)}
    <path d="M-14 85L-11 111H11L14 85Q0 76 -14 85" fill={dress}/>
    <path d="M-13 88Q0 102 13 88" stroke={light} strokeWidth="5" fill="none"/>
    <path d="M-12 106Q-40 116 -45 132Q-29 145 0 138Q29 145 45 132Q40 116 12 106Z" fill={shadow}/>
    <path d="M-12 105Q-36 110 -47 126Q-39 136 -27 129Q-16 139 0 131Q16 139 27 129Q39 136 47 126Q36 110 12 105Z" fill={dress}/>
    <path d="M-9 111L-27 126M0 112V128M9 111L27 126" stroke={light} strokeWidth="4"/>
    <path d="M-11 106H11" stroke="#ffdf70" strokeWidth="6"/>
    <g transform={pose===3?'translate(0 11) rotate(13 0 60)':pose===2?'rotate(-10 0 60)':undefined}>
      <circle cy="23" r="16" fill={hair}/>
      {player&&[-12,0,12].map(x=><circle key={x} cx={x} cy={x?22:15} r="10" fill={hair} stroke="none"/>)}
      <circle cy="52" r="35" fill={hair}/>
      <path d="M-17 23L-22 10 -8 16 0 3 8 16 22 10 17 23Q0 18 -17 23" fill="#ffdb59"/>
      <circle cy="14" r="3" fill={dress} stroke="none"/>
      {[-1,1].map(s=><circle key={s} cx={32*s} cy="65" r="7"/>)}
      <path d="M-32 59Q-31 45 -14 35Q-5 47 31 52Q39 85 0 87Q-32 86 -32 59"/>
      {player&&[-24,-11,3,17,27].map(x=><circle key={x} cx={x} cy={39+x*.24} r="10" stroke="none" fill={hair}/>)}
      {[-1,1].map(s=><g key={s} transform={`scale(${s} 1)`}>
        <ellipse cx="22" cy="71" rx="7" ry="4" fill="#fa677a" opacity=".65" stroke="none"/>
        {pose===3?<path d="M9 63Q14 69 20 62" fill="none"/>:<>
          <ellipse cx="14" cy="61" rx="4.5" ry="6.7" fill={ink} stroke="none"/>
          <path d="M16 59l4 -3"/>
          <circle cx="13" cy="59" r="2" fill="white" stroke="none"/>
        </>}
        <circle cx="34" cy="70" r="3" fill="#fff284" stroke="none"/>
      </g>)}
      <path d="M-6 72Q0 81 6 72" fill="none"/>
    </g>
  </g>
}
