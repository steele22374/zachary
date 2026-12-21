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

export const skinTones=['#ffdfc7','#ffcea9','#e9a170','#ba714e','#874a35','#603424']
export const hairColors=['#361d36','#8c3d32','#e67930','#ffcc60','#e25199','#9253d9']
export const outfits=[
  ['#ff6199','#ca2f78','#ffd5eb'],['#3bcadc','#3265bd','#bcfff5'],
  ['#ad80ff','#7132aa','#eddbff'],['#52d696','#137e7b','#dcffe4'],
  ['#ffc245','#d16824','#fff7ac'],['#ef4260','#9d194a','#fff0e3']
]
export function costume(player:number){
  return {skin:player?3:1,hair:player?0:1,style:player,dress:player,skirt:0,accessory:0}
}
export type Look=ReturnType<typeof costume>

export function Dancer({player,pose=4,look=costume(player)}:{player:number,pose?:number,look?:Look}){
  const skin=skinTones[look.skin], hair=hairColors[look.hair]
  const [dress,shadow,light]=outfits[look.dress]
  return <g stroke={ink} strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round" fill={skin}
    transform={pose===3?'translate(0 11)':pose===0?'translate(0 -4)':undefined}>
    {[16,11].map(w=><path key={w} d={legs[pose]} strokeWidth={w} stroke={w===16?ink:'#fff1ec'} fill="none"/>)}
    {shoes[pose].map(([x,y,a],i)=><ellipse key={i} cx={x} cy={y} rx="10" ry="6" fill={dress} transform={`rotate(${a} ${x} ${y})`}/>)}
    {[15,10].map(w=><path key={w} d={arms[pose]} strokeWidth={w} stroke={w===15?ink:skin} fill="none"/>)}
    <path d="M-14 85L-11 111H11L14 85Q0 76 -14 85" fill={dress}/>
    <path d="M-13 88Q0 102 13 88" stroke={light} strokeWidth="5" fill="none"/>
    {look.skirt===0?<><path d="M-12 106Q-40 116 -45 132Q-29 145 0 138Q29 145 45 132Q40 116 12 106Z" fill={shadow}/>
      <path d="M-12 105Q-36 110 -47 126Q-39 136 -27 129Q-16 139 0 131Q16 139 27 129Q39 136 47 126Q36 110 12 105Z" fill={dress}/>
      <path d="M-9 111L-27 126M0 112V128M9 111L27 126" stroke={light} strokeWidth="4"/>
    </>:look.skirt===1?<g>
      <path d="M-12 106L-39 142Q0 164 39 142L12 106Z" fill={dress}/>
      <path d="M-32 138Q0 155 32 138" fill="none" stroke={light} strokeWidth="5"/>
      {[-18,0,18].map(x=><path key={x} transform={`translate(${x} ${x?129:121})`} d="M0 -7L2 -2 7 -2 3 1 4 7 0 4 -4 7 -3 1 -7 -2 -2 -2Z" fill="#fff297" stroke="none"/>)}
    </g>:<g>
      {[-64,-32,0,32,64].map(a=><path key={a} transform={`rotate(${a} 0 106)`} d="M0 106Q-26 127 0 147Q26 127 0 106Z" fill={a%64?light:dress}/>)}
    </g>}
    <path d="M-11 106H11" stroke="#ffdf70" strokeWidth="6"/>
    <g transform={pose===3?'translate(0 11) rotate(13 0 60)':pose===2?'rotate(-10 0 60)':undefined}>
      {look.style===2?[-1,1].map(side=><circle key={side} cx={side*31} cy="30" r="16" fill={hair}/>):<circle cy="23" r="16" fill={hair}/>}
      {look.style===1&&[-12,0,12].map(x=><circle key={x} cx={x} cy={x?22:15} r="10" fill={hair} stroke="none"/>)}
      <circle cy="52" r="35" fill={hair}/>
      {look.accessory===0&&<>
        <path d="M-17 23L-22 10 -8 16 0 3 8 16 22 10 17 23Q0 18 -17 23" fill="#ffdb59"/>
        <circle cy="14" r="3" fill={dress} stroke="none"/>
      </>}
      {look.accessory===1&&<g fill={dress}>
        <path d="M0 19Q-36 -12 -23 30Q-18 37 0 23Q18 37 23 30Q36 -12 0 19Z"/>
        <circle cy="20" r="7" fill={light}/>
      </g>}
      {look.accessory===2&&<g transform="translate(22 25)">
        {[0,72,144,216,288].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-9" rx="7" ry="9" fill={light} stroke={shadow}/>)}
        <circle r="6" fill="#ffce54"/>
      </g>}
      {[-1,1].map(s=><circle key={s} cx={32*s} cy="65" r="7"/>)}
      <path d="M-32 59Q-31 45 -14 35Q-5 47 31 52Q39 85 0 87Q-32 86 -32 59"/>
      {look.style===1&&[-24,-11,3,17,27].map(x=><circle key={x} cx={x} cy={39+x*.24} r="10" stroke="none" fill={hair}/>)}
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
