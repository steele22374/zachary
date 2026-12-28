import {useId} from 'react'

export function Ball(){
  return <svg viewBox="-51 -51 102 102" aria-hidden="true" fill="#192244" stroke="#192244" strokeWidth="3" strokeLinejoin="round">
    <circle r="48" fill="white"/>
    <path fill="#c4d9f8" stroke="none" d="M-43 16Q18 51 36-27A46 46 0 0 1-43 16"/>
    {[0,72,144,216,288].map(a=><g key={a} transform={'rotate('+a+')'}>
      <path d="M-13-45L0-33 13-45Q0-49-13-45M0-33V-17"/>
    </g>)}
    <path d="M0-17L17-5 10 14H-10L-17-5Z"/>
  </svg>
}

export function Keeper({blue=false}:{blue?:boolean}){
  return <svg viewBox="-90 -90 180 180" fill="#ffac58" stroke="#242044" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
      <path d="M10 44L29 72" strokeWidth="18"/>
      <path d="M29 70L40 68Q51 70 46 80H23Z" fill="#fafaff"/>
      <path d="M20 21L60-5" strokeWidth="19"/>
      <path d="M21 20L58-4" stroke={blue?'#36deff':'#ff537a'} strokeWidth="11"/>
      <path d="M52 0Q35-28 52-24L56-21Q52-45 65-34Q81-36 82-19Q84-4 65 6Z" fill="white"/>
      <path d="M19-54L45-78Q52-79 49-31Z"/>
    </g>)}
    <path fill={blue?'#36deff':'#ff537a'} d="M-21 0H21L29 47H-29Z"/>
    <path d="M-29 44H29V54H-29Z" fill="#242044"/>
    <path d="M-5 23L2 19V35" stroke="white" fill="none"/>
    <rect x="-52" y="-61" width="104" height="73" rx="35"/>
    <path d="M-13-58L-10-49M0-58V-46M13-58L10-49" stroke="#da642a"/>
    <ellipse cy="-12" rx="28" ry="19" fill="#fff4ce" stroke="none"/>
    <path d="M-22-29V-22M22-29V-22" strokeWidth="9"/>
    <path d="M-10-12Q-7-4 0-12Q7-4 10-12M-3-16H3L0-13Z" fill="none" strokeWidth="4"/>
    <path d="M-37-15H-32M37-15H32" stroke="#ff7167" strokeWidth="7"/>
  </svg>
}

export function Pitch(){
  const id=useId()
  return <svg className="bs-pitch" viewBox="0 0 720 520" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor="#689aff"/><stop offset="1" stopColor="#ffb7bc"/>
      </linearGradient>
      <pattern id={id+'net'} width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M22 0H0V22" fill="none" stroke="white" strokeOpacity=".42" strokeWidth="3"/>
      </pattern>
    </defs>
    <rect width="720" height="300" fill={'url(#'+id+'sky)'}/>
    <circle cx="556" cy="81" r="53" fill="#fff6ae"/>
    <path d="M0 65H235Q225 45 185 49Q145-8 106 46Q60 24 47 58H0M479 98H720V83H660Q624 34 585 81Q505 69 479 98" fill="#ffedf0"/>
    <path d="M0 98Q360 184 720 98V300H0" fill="#443d83"/>
    {Array.from({length:5},(_,i)=><path key={i} d={'M-20 '+(110+i*32)+'q380 85 760 0'} fill="none" stroke={['#ffe584','#9ddfff','#fc8baa','#92fadd','#fff'][i]} strokeWidth="13" strokeDasharray="1 19" strokeLinecap="round"/>)}
    {[0,1].map(i=><g key={i} transform={i?'translate(720) scale(-1 1)':''}>
      <path d="M56 132V44" stroke="#342455" strokeWidth="9"/>
      <g transform="rotate(-12 56 44)">
        <rect x="11" y="20" width="90" height="45" rx="8" fill="#342455"/>
        <path d="M26 34H95M26 51H95" stroke="#fffed4" strokeWidth="12" strokeDasharray="1 19" strokeLinecap="round"/>
      </g>
    </g>)}
    <rect y="265" width="720" height="255" fill="#17b889"/>
    <path d="M0 295H720V336H0M0 395H720V475H0" fill="#46d392"/>
    <path d="M0 330H720M70 330L0 397M650 330L720 397M0 395H720" stroke="white" opacity=".8" strokeWidth="5"/>
    <rect x="90" y="120" width="540" height="210" fill="#172656" opacity=".72"/>
    <rect x="90" y="120" width="540" height="210" fill={'url(#'+id+'net)'}/>
    <path d="M84 330V114H636V330" stroke="#fff" strokeWidth="13" strokeLinejoin="round" fill="none"/>
    <ellipse cx="360" cy="470" rx="54" ry="12" fill="#087e72" opacity=".6"/>
  </svg>
}
