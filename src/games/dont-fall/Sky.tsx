import {memo} from 'react'
import {drone,drones,gap,laserDelay,pad,top,type State} from './climb'

export const skies=[
  ['#2460cd','#50d4f5','#ffedb1'],['#7137cc','#ff8183','#ffdd6c'],
  ['#2b145f','#883de1','#fc79c7'],['#112958','#087e9e','#85ffbf'],
  ['#201350','#5736aa','#ff9b83'],['#100e3e','#3941a9','#98eaff'],
]
export const ink='#191c4f'
export function Star({size=1}:{size?:number}){
  return <g transform={'scale('+size+')'}>
    <path d="M0 -16L5 -6L16 -4L8 4L10 15L0 10L-10 15L-8 4L-16 -4L-5 -6Z" fill="#ffda33" stroke={ink} strokeWidth="2.6" strokeLinejoin="round"/>
    <path d="M-5 -3L-2 -4L0 -9" fill="none" stroke="#fffcc0" strokeWidth="3" strokeLinecap="round"/>
  </g>
}
export function Bot({flying=false,blue=false}:{flying?:boolean,blue?:boolean}){
  return <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
    {flying&&<path d="M-10 -3 Q-11 11 -6 17 L0 8 L6 22 Q13 6 10 -3" fill="#ff9527" stroke="#fff089"/>}
    <path d="M-9 -19 Q-28 -24 -39 -13 L-32 -13 L-34 -7 Q-24 -16 -7 -11" fill={blue?'#428aff':'#ff4357'}/>
    <rect x="-12" y="-21" width="24" height="17" rx="6" fill={blue?'#79eaff':'#fafaff'}/>
    <path d="M-4 -13 H4 L0 -8Z" fill="#ff7553" strokeWidth="1"/>
    {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
      <rect x="3" y={flying?-10:-7} width="12" height="7" rx="3" fill="#ffb023"/>
      <circle cx={flying?20:15} cy={flying?-23:-12} r="5" fill="#ffc02b"/>
    </g>)}
    <path d="M0 -37 L5 -49" fill="none"/>
    <circle cx="5" cy="-49" r="4.3" fill={blue?'#58dcff':'#fe5362'}/>
    <rect x="-20" y="-41" width="40" height="25" rx="10" fill={blue?'#9ceaff':'#faffff'}/>
    <rect x="-14" y="-36" width="30" height="16" rx="7" fill="#22295d" strokeWidth="1.5"/>
    <path d="M-6 -30 V-26 M7 -30 V-26" stroke="#69ffff" strokeWidth="4"/>
    <path d="M-12 -16 Q0 -12 13 -16" fill="none" stroke={blue?'#428aff':'#ff5252'} strokeWidth="4"/>
  </g>
}

const Clouds=memo(function Clouds(){
  return <g fill="#fff">
    {[0,1,2,3,4,5].map(i=><path key={i} opacity={i%2?.22:.38}
      transform={'translate('+(i%2?310:-60)+' '+(i*121-6)+') scale('+(i%3*.22+.72)+')'}
      d="M0 0 Q4 -34 39 -30 C50 -85 111 -73 112 -32 Q150 -43 170 0Z"/>)}
  </g>
})
export const Backdrop=memo(function Backdrop({zone}:{zone:number}){
  return <>
    <g fill="white">
      {Array.from({length:48},(_,i)=><circle key={i} opacity={.25+(i%5)*.14} cx={i*149%399} cy={i*i*23%605} r={i%4===0?1.8:.9}/>)}
    </g>
    <g transform={'translate('+(zone%2?84:306)+' 103) rotate(-18)'}>
      <circle r="44" fill="#fff5cf" opacity=".17"/>
      <circle r="34" fill={zone>1?'#ffc2e4':'#fff3ad'}/>
      {zone>1&&<ellipse rx="58" ry="10" fill="none" stroke="#e3eaff" strokeWidth="6"/>}
    </g>
    <Clouds/>
    <path d="M0 440L52 350L84 408L153 298L253 445L340 336L400 390V620H0" fill="#353278" opacity=".18"/>
    <path d="M0 470L54 422L92 510L205 389L300 489L351 423L400 440V620H0Z" fill="#393583" opacity=".24"/>
    <g fill="#242061" opacity=".38">
      {Array.from({length:20},(_,i)=><g key={i} transform={'translate('+i*21+' '+(522+i*37%74)+')'}>
        <path d="M0 100V0H5V-7H17V0H22V100Z"/>
        <path d="M6 8H10M13 8H17M6 16H10M13 16H17" stroke="#ffef77" strokeWidth="4"/>
      </g>)}
    </g>
  </>
})
function Platform({n,s}:{n:number,s:State}){
  const {x,width,thorn,lift}=pad(n,s.time)
  const flag=n%5===0, next=n===s.level+1
  const color=flag?'#7eff91':lift?'#ffb348':'#6df9fb'
  const y=500+s.camera-n*gap
  return <g transform={'translate('+x+' '+y+')'} strokeLinejoin="round">
    {n===top&&<g transform="translate(0 -104)">
      {Array.from({length:12},(_,i)=><path key={i} d="M0 -40V-64" transform={'rotate('+(i*30+s.time*18)+')'} stroke="#fff78e" strokeWidth="5" strokeLinecap="round"/>)}
      <path d="M-29 -13H-46Q-46 16 -21 11 M29 -13H46Q46 16 21 11" stroke="#ffbe34" strokeWidth="7" fill="none"/>
      <path d="M-31 -23H31Q31 10 6 18V27H21V36H-21V27H-6V18Q-31 10 -31 -23Z" stroke={ink} strokeWidth="3" fill="#ffcc32"/>
      <Star size={.76}/>
    </g>}
    {flag&&<g transform="translate(-61 0)" stroke={ink} strokeWidth="3">
      <path d="M0 0V-66" strokeWidth="5"/>
      <path d="M0 -64H42L33 -50L42 -37H0Z" fill={n<=s.level?'#47eea0':'#ff667c'}/>
      <circle cy="-67" r="4" fill="#ffda5d"/>
      <text x="17" y="-45" textAnchor="middle" fill={ink} stroke="none" fontSize="15" fontWeight="800">{n===top?'★':n/5}</text>
    </g>}
    {next&&<rect x={-width/2-4} y="-5" width={width+8} height="32" fill="#fff" opacity=".6" rx="11"/>}
    <rect x={-width/2} y="0" width={width} height="24" rx="7" stroke={ink} strokeWidth="3" fill="#374077"/>
    <rect x={-width/2} y="0" width={width} height="10" rx="5" fill={color} stroke={ink} strokeWidth="2.5"/>
    <path d={'M'+(-width/2+8)+' 3H'+(width/2-8)} stroke="#fff" strokeWidth="2" opacity=".8"/>
    {[-1,1].map(d=><circle key={d} cx={d*(width/2-12)} cy="17" r="3" fill={color}/>)}
    {lift&&<path d="M-15 13L-21 17L-15 21M15 13L21 17L15 21" stroke="white" fill="none" strokeWidth="2"/>}
    {thorn!==null&&<path transform={'translate('+(thorn-x)+' 0)'} d="M-18 0L-11 -19L-4 -4L4 -23L10 -5L16 -15L19 0Z" stroke={ink} strokeWidth="2.6" fill="#ff3c5e"/>}
    {n>0&&!s.stars.includes(n)&&n>s.level&&<g transform={'translate(0 '+(-30+3*Math.sin(s.time*4+n))+')'}>
      <circle r="21" fill="#fff691" opacity=".32"/><Star size={.86}/>
    </g>}
    {drones.has(n)&&n>s.level&&<g transform={'translate('+(drone(n,s.time)-x)+' 36)'} stroke={ink} strokeWidth="2.6">
      <path d="M-12 -5L-25 -10L-21 5L0 0L21 5L25 -10L12 -5" fill="#ffda45"/>
      <rect x="-16" y="-11" width="32" height="24" rx="9" fill="#fa3256"/>
      <path d="M-10 -3L-3 0M10 -3L3 0" stroke="#fff" strokeWidth="4"/>
      <path d="M-4 6H4"/>
    </g>}
  </g>
}
export function Tower({s,fall,blue=false}:{s:State,fall:number,blue?:boolean}){
  const low=Math.max(0,s.level-2)
  const y=500+s.camera-s.y
  return <>
    {Array.from({length:Math.min(top,s.level+5)-low+1},(_,i)=><Platform key={i+low} n={i+low} s={s}/>)}
    {s.mode==='ready'&&s.level>0&&Math.abs(s.camera-s.y)>1&&
      <ellipse cx={s.x} cy={y} rx={80-Math.min(74,Math.abs(s.camera-s.y))} ry="10" fill="none" stroke="#fff" strokeWidth="4" opacity={Math.min(1,Math.abs(s.camera-s.y)/14)}/>}
    {s.mode==='ready'&&s.idle>=laserDelay-2&&<g transform={'translate('+s.x+' '+(y-21)+')'}>
      <path d="M0 -520V-33" stroke="#ff2859" strokeWidth="3" strokeDasharray="9 6"/>
      <circle r={33+(laserDelay-s.idle)*9} fill="none" stroke="#ff164c" strokeWidth="4" strokeDasharray="15 6"/>
      <path d="M-42 0H-26M42 0H26M0 -42V-26M0 42V26" stroke="#fff" strokeWidth="3"/>
    </g>}
    {s.mode==='oops'&&s.idle>laserDelay&&fall<.46&&<g opacity={1-fall/.46}>
      {[36,16,6].map((width,i)=><line key={width} x1={s.x} x2={s.x} y1="0" y2={y}
        stroke={['#ff174c66','#ff174c','#fff'][i]} strokeWidth={width}/>)}
      <circle cx={s.x} cy={y-20} r={16+fall*180} fill="none" stroke="#fff589" strokeWidth="7"/>
    </g>}
    {s.mode==='jump'&&[1,2,3,4].map(i=><circle key={i} cx={s.x+Math.sin(s.time*12+i)*5} cy={y+i*7} r={9-i} fill={['#fff5c0','#ffaa40','#ff4774','#a46dff','#50eeff'][i]} opacity={1-i*.18}/>)}
    <g transform={'translate('+s.x+' '+(y+fall*fall*240)+') rotate('+(fall?fall*280:s.mode==='jump'?Math.sign(s.aim-s.x)*10:0)+')'}>
      <g transform={'scale(1 '+(s.mode==='ready'?1+.026*Math.sin(s.time*6):1)+')'}><Bot flying={s.mode==='jump'} blue={blue}/> </g>
    </g>
  </>
}
