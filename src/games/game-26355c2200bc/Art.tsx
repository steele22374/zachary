import {memo} from 'react'
import {bounce,gun,rail,rules,type Ball,type State} from './physics'
const colors={pink:'#ff4288',mint:'#39f8cd',ice:'#73cfff',bolt:'#b786ff',gold:'#ffca3d'}
export function Orb({x,y,kind}:{x:number,y:number,kind:Ball['kind']}){
  return <g transform={'translate('+x+' '+y+')'}>
    <circle r="33" fill={colors[kind]} opacity=".15"/>
    <circle r="25" cy="2" fill="#341563" stroke={colors[kind]} strokeWidth="3"/>
    <circle r="24" fill={colors[kind]} stroke="#fff" strokeWidth="1.6"/>
    <path d="M-22 4Q0 26 22 4A22 22 0 0 1 -22 4" fill="#5f1970" opacity=".32"/>
    <ellipse cx="-9" cy="-15" rx="8" ry="4" fill="#fff" opacity=".85" transform="rotate(-16 -9 -15)"/>
    {kind==='pink'||kind==='mint'?<g fill="#20134e"><ellipse cx="-8" rx="3" ry="5"/><ellipse cx="8" rx="3" ry="5"/>
      <path d="M-6 6Q0 16 6 6Z"/><circle cx="-15" cy="6" r="3" fill="#ff858e"/><circle cx="15" cy="6" r="3" fill="#ff858e"/></g>:
      <text y="10" fill="#281452" fontSize="29" textAnchor="middle">{kind==='ice'?'❄':kind==='gold'?'★':'ϟ'}</text>}
  </g>
}
function Cannon({x,y,angle}:{x:number,y:number,angle:number}){
  return <g transform={'translate('+x+' '+y+')'} stroke="#130e3f" strokeWidth="4" strokeLinejoin="round">
    <path d="M-57 28L-42 2L0 -13L42 2L57 28Z" fill="#7a5fe9"/>
    <g transform={'rotate('+angle*180/Math.PI+')'}>
      <rect x="-12" y="-53" width="24" height="52" rx="7" fill="#5cfaff"/>
      <path d="M-22 -3L-18 -37H18L22 -3Z" fill="#eafaff"/>
      <rect x="-18" y="-58" width="36" height="15" rx="5" fill="#9372ff"/>
      <path d="M-11 -52H10" stroke="#9affff"/>
    </g>
    <circle r="26" fill="#ecebff"/><circle r="18" fill="#6152c8"/>
    <path d="M0 -12L-9 2H0L-2 13L10 -3H2L5 -12Z" fill="#74fff9" stroke="none"/>
  </g>
}
const Skyline=memo(function Skyline({w}:{w:number}){
  return <>
    {Array.from({length:55},(_,i)=><circle key={i} r={i%6===0?1.7:.8} cx={i*73%w} cy={i*137%470} fill="#e5dfff" opacity=".6"/>)}
    <g transform={'translate('+w*.73+' 162) rotate(-17)'}>
      <circle r="60" fill="#cd71ff" opacity=".14"/><circle r="45" fill="#9155ca"/>
      <path d="M-42 -15Q-8 -4 44 -9M-27 -35L21 -36M-35 24H36" stroke="#ae6be4" strokeWidth="6"/>
      <ellipse rx="81" ry="11" fill="none" stroke="#f8a6ff" strokeWidth="5"/>
    </g>
    {Array.from({length:Math.ceil(w/32)},(_,i)=><g key={i} transform={'translate('+i*32+' '+(412+i*43%100)+')'}>
      <path d="M0 150V0H9V-13H13V0H31V150" fill="#221857"/>
      <path d="M4 10H15M4 22H15M21 47H27M21 58H27" stroke={i%2?'#6840ac':'#498ec7'} strokeWidth="5"/>
    </g>)}
    <path d={'M0 553H'+w+'V640H0Z'} fill="#151444" stroke="#ff66c8" strokeWidth="3"/>
    {Array.from({length:15},(_,i)=><path key={i} d={'M'+w/14*i+' 553l'+(i-7)*20+' 87'} stroke="#563c9e" strokeWidth="2"/>)}
    <path d={'M0 572H'+w+'M0 603H'+w} stroke="#563c9e" strokeWidth="2"/>
    {[rail,w-rail].map(x=><g key={x} transform={'translate('+x+' 0)'}>
      <rect x="-10" y="3" width="20" height="584" rx="10" fill="#3469e3" stroke="#4dfbff" strokeWidth="3"/>
      <path d="M-3 12V577" stroke="#beffff" strokeWidth="4"/>
      <path d="M4 15V578" stroke="#74f8ff" strokeWidth="5" strokeDasharray="22 16"/>
    </g>)}
  </>
})
export function Arena({s}:{s:State}){
  return <svg className="lb-field" viewBox={'0 0 '+s.w+' 640'} preserveAspectRatio="none" aria-label="Laser arena">
    <Skyline w={s.w}/>
    {s.balls.map(b=><g key={b.id}>
      {[rail,s.w-rail].map(x=><g key={x} transform={'translate('+x+' '+bounce(s.w,x,b)+')'}>
        <circle r="15" fill="#fff" opacity=".4"/><circle r="11" fill="#211452" stroke="#fff" strokeWidth="2"/>
        <path d="M0 -8L7 0L0 8L-7 0Z" fill={colors[b.kind]}/>
      </g>)}
      <Orb {...b}/>
    </g>)}
    {s.glow>0&&s.beams.map((path,i)=><g key={i} opacity={s.glow/.17}>
      {[20,9,4].map((v,j)=><polyline key={v} points={path.map(p=>p.x+','+p.y).join(' ')} fill="none" stroke={['#ff47fb80',s.burst?'#ffcb24':'#36f9ff','#fff'][j]} strokeWidth={v} strokeLinejoin="round"/>)}
    </g>)}
    <Cannon x={s.w/2} y={gun} angle={s.angle}/>
    {s.effects.map((e,i)=><g key={i} transform={'translate('+e.x+' '+e.y+')'} opacity={Math.min(1,(.62-e.age)*4)}>
      {Array.from({length:12},(_,j)=><rect key={j} transform={'rotate('+j*30+')'} y={17+e.age*100} width="5" height="12" rx="2" fill={j%2?'white':colors[e.kind]}/>)}
      <text x={Math.min(s.w-67,Math.max(67,e.x))-e.x} y={Math.max(27-e.y,-e.age*86)} textAnchor="middle" fill="#fff" stroke="#231248" strokeWidth="5" paintOrder="stroke" fontSize="23">{e.label}</text>
    </g>)}
    {Array.from({length:rules.charge},(_,i)=><rect key={i} x={s.w/2-64+i*22} y="626" width="18" height="9" rx="3" fill={s.burst?'#ffbe30':s.charge>i?'#70ffff':'#62549e'}/>)}
  </svg>
}
export function Cover(){
  return <svg className="lb-cover" viewBox="0 0 320 200">
    <path d="M21 4V185" stroke="#53faff" strokeWidth="16"/>
    <path d="M160 188L21 120L194 35" stroke="#54edff" strokeWidth="13" fill="none"/>
    <path d="M160 188L21 120L194 35" stroke="#fff" strokeWidth="5" fill="none"/>
    <Cannon x={160} y={188} angle={-1.1}/>
    <g transform="translate(182 41) scale(1.35)"><Orb x={0} y={0} kind="pink"/></g>
    <Orb x={75} y={42} kind="gold"/><Orb x={255} y={115} kind="mint"/>
  </svg>
}
