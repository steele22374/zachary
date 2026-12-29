import type {Friend} from './hunt'

const coats:Record<Friend,string>={
  Fox:'#fd8949',Raccoon:'#929bbb',Owl:'#bd8060',Clownfish:'#ff8235',Octopus:'#fc7ea3',
  'Sea turtle':'#7ed29e',Camel:'#df985b',Fennec:'#ffca76',Lizard:'#a1d855',
  'Polar bear':'#fffaf1',Seal:'#b2ccea','Arctic fox':'#eefbff',Tiger:'#ffb142',
  Monkey:'#aa6250',Toucan:'#444568',Bunny:'#fff3df',Mouse:'#b9aecb',Bee:'#ffda49'
}
const ink='#382740'
const cream='#fff3da'

export function Animal({name}:{name:Friend}){
  const c=coats[name]
  const fox=['Fox','Arctic fox','Fennec'].includes(name)
  const ears=['Tiger','Mouse','Polar bear','Monkey','Raccoon'].includes(name)
  return <g stroke={ink} strokeWidth="3.4" fill={c} strokeLinejoin="round" strokeLinecap="round">
    {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
      {fox&&<><path d="M9-21Q24-44 39-44L34-4Z"/><path fill="#ffada1" stroke="none" d="M18-22L34-37L30-13Z"/></>}
      {ears&&<><circle cx="29" cy={name==='Monkey'?-2:-21} r={name==='Mouse'?17:12}/><circle cx="29" cy={name==='Monkey'?-2:-21} fill="#ffa7a3" r="7" stroke="none"/></>}
      {name==='Bunny'&&<><ellipse cx="17" cy="-29" rx="10" ry="22"/><ellipse cx="17" cy="-32" rx="4" ry="14" fill="#ffa5aa" stroke="none"/></>}
      {name==='Bee'&&<><ellipse cx="32" cy="9" rx="13" ry="18" fill="#daffff"/><path d="M11-21L20-36"/><circle cx="20" cy="-36" r="4" fill={ink}/></>}
      {name==='Camel'&&<ellipse cx="27" cy="-20" rx="9" ry="13"/>}
      {name==='Owl'&&<path d="M10-20L34-33L30-4Z"/>}
      {name==='Octopus'&&<path d="M2 12Q2 46 18 26Q31 38 40 17Q31 21 28 9Z"/>}
      {['Sea turtle','Seal'].includes(name)&&<ellipse cx="33" cy="16" rx="11" ry="7" transform="rotate(30 33 16)"/>}
      {name==='Lizard'&&<circle cx="21" cy="-15" r="14"/>}
    </g>)}
    {name==='Clownfish'&&<path d="M-25 1L-47-15Q-52 1-46 19Z"/>}
    <rect x="-34" y="-26" width="68" height="54" rx="26"/>
    {fox&&<path d="M-33-3Q-6-4 0 12Q10-6 33-3Q32 27 1 26Q-30 27-33-3" stroke="none" fill={cream}/>}
    {name==='Clownfish'&&<path d="M-17-23Q-32 2-16 24M17-23Q32 2 16 24" fill="none" stroke={cream} strokeWidth="8"/>}
    {name==='Bee'&&<path d="M-23-18Q-1-8 23-18M-20 19Q0 14 20 19" strokeWidth="7" fill="none"/>}
    {name==='Tiger'&&<path d="M-6-25L0-14L5-25M-33-4L-25 0L-33 4M33-4L25 0L33 4" fill={ink}/>}
    {name==='Camel'&&<path d="M-10-24Q-13-34-8-33L-3-30Q-2-41 9-26" fill={c}/>}
    {name==='Sea turtle'&&<path d="M-8-18L0-22L8-18L5-12H-5Z" fill="#439674" stroke="none"/>}
    {['Polar bear','Tiger','Raccoon','Camel','Seal','Mouse','Bunny'].includes(name)&&<ellipse cy="11" rx={name==='Camel'?23:15} ry="11" fill={cream} stroke="none"/>}
    {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
      {['Monkey','Toucan','Owl','Raccoon'].includes(name)&&<ellipse cx="14" cy="0" rx="16" ry={name==='Raccoon'?11:17} fill={name==='Raccoon'?'#514761':cream} stroke="none"/>}
      {name==='Seal'&&<path d="M17 10L36 8M18 14L35 18" strokeWidth="2"/>}
      <ellipse cx="22" cy="8" rx="5" ry="3.4" fill="#ff8b93" stroke="none"/>
      <ellipse cx="13" cy="-1" rx="5" ry="6.5" fill={ink} stroke="none"/>
      <circle cx="11.6" cy="-3" r="2" fill="white" stroke="none"/>
    </g>)}
    {name==='Toucan'?<path d="M-4 8Q19-1 35 9L40 21Q19 16 2 19Z" fill="#ffab37"/>:
      name==='Owl'?<path d="M-5 7L0 14L5 7Z" fill="#ffcc58" strokeWidth="2"/>:
      <><path d="M-6 10Q-2 16 0 11Q4 16 7 10" fill="none" strokeWidth="2.5"/>
        {(ears||fox||['Bunny','Seal','Camel'].includes(name))&&<path d="M-5 6Q0 4 5 6L0 11Z" fill={ink} stroke="none"/>}</>}
  </g>
}
