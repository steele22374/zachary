import {useId} from 'react'

// All five figurines share the same tabletop scale and separate moveable parts.
export function Buddy({index:i}:{index:number}){
 const id=useId().replace(/:/g,'')
 const fur=['#fff1dc','#49d5bc','#fff7fa','#fff7e8','#ffae46'][i]
 const edge=['#d78775','#148681','#9a72c0','#705166','#a9492e'][i]
 const ink='#352540',cream='#fff5d9',mint='#2cad99',rose='#f76772',navy='#233364'
 const ear= i===3?ink:fur
 const suit=[mint,'#ffca59','#6785ed','#ec4647',mint][i]
 return <svg viewBox="0 0 200 216" aria-hidden="true" className="rb-buddy" style={{width:200,height:216}} fill={fur} stroke={edge} strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round">
  <defs>
   <radialGradient id={id+'f'} cx=".4" cy=".28" r=".8"><stop stopColor={fur}/><stop offset=".67" stopColor={fur}/><stop offset="1" stopColor={edge} stopOpacity=".5"/></radialGradient>
  </defs>
  <g className="rb-tail">
   {i===1&&<>{[-1,1].map(d=><path key={d} transform={`translate(100 0) scale(${d} 1)`} fill="#50bbae" d="M31 161Q62 119 89 131Q76 135 82 151Q63 144 61 164Q47 154 31 174Z"/>)}<path d="M122 184Q168 197 168 151L182 164Q177 207 115 196Z"/></>}
   {i===2&&<path fill="#c58afa" d="M123 169C161 151 158 130 179 147S173 195 141 189Q157 184 153 174L128 192Z"/>}
   {i===4&&<path d="M134 183Q168 191 162 160C154 125 194 133 182 173Q172 207 121 197Z"/>}
  </g>
  <ellipse cx="100" cy="162" rx="45" ry="38" fill={i===3?ink:fur}/>
  <path fill={suit} d="M62 145Q100 152 138 145L137 177Q100 206 63 177Z"/>
  {[-1,1].map(d=><g key={d} transform={`translate(100 0) scale(${d} 1)`}>
   <ellipse cx="30" cy="188" rx="22" ry="16" fill={i===3?ink:fur}/>
   <ellipse className="rb-paw" cx="42" cy="155" rx="13" ry="21" transform="rotate(28 42 155)" fill={i===3?ink:fur}/>
   {i===0&&<circle cx="19" cy="165" r="5" fill="#ffdc69"/>}
  </g>)}
  {i===2&&<path stroke="#e89041" fill="#ffef74" d="M100 148L105 159L118 160L108 169L111 181L100 174L89 181L92 169L82 160L95 159Z"/>}
  {i===3&&<path fill={cream} d="M84 164Q100 155 116 164Q114 180 100 181T84 164Z"/>}
  {i===4&&<path fill={navy} d="M67 146L100 166L133 146M100 166L86 181L104 178L118 185L108 163Z"/>}
  <g className="rb-head">
   {[-1,1].map(d=><g key={d} transform={`translate(100 0) scale(${d} 1)`}>
    {i===0?<g className="rb-ear"><path d="M40 66C75 27 106 141 76 142Q53 148 40 66Z"/><path fill="#ffb3ad" stroke="none" d="M55 76Q85 78 83 129Q63 135 55 76Z"/></g>
    :i===3?<circle cx="49" cy="61" r="23" fill={ink}/>
    :<><path fill={ear} d="M23 63Q45 32 61 36Q69 51 56 90Z"/><path stroke="none" fill="#ff978e" d="M36 61L55 45L53 73Z"/></>}
    {i===1&&<path fill="#ff806a" d="M12 55Q29 48 32 23Q46 46 35 61Z"/>}
   </g>)}
   <path fill={`url(#${id}f)`} d="M100 44C150 44 163 79 163 106C163 164 37 164 37 106C37 74 57 44 100 44Z"/>
   {i===0&&<g transform="translate(56 65)" stroke="#e6982a" strokeWidth="2">
    {Array.from({length:9},(_,j)=><ellipse key={j} transform={`rotate(${40*j})`} cy="-12" rx="6" ry="11" fill="#ffdc42"/>)}
    <circle r="9" fill="#9c4b29"/></g>}
   {i===1&&<><path fill="#ff856c" d="M88 48L98 29L109 47Z"/><ellipse cx="100" cy="121" rx="36" ry="22" fill="#9debc6"/></>}
   {i===2&&<><path fill="#c395fa" d="M68 52Q102 17 145 61Q161 71 149 88Q131 61 112 63Q98 90 63 73Q82 66 68 52Z"/><path stroke="#da9339" fill="#ffe281" d="M84 55L99 9L111 55Q96 63 84 55ZM91 36L103 31M87 48L106 41"/></>}
   {i===3&&<path fill="#fffdf4" d="M67 61L63 45C22 28 70 3 79 22Q99 -4 119 21C145 5 171 38 137 46L132 63Q100 56 67 61ZM68 49Q94 42 136 49"/>}
   {i===4&&<>
    <path fill="#fa644c" d="M132 44Q145 0 189 16L173 22L183 27Q148 29 134 52Z"/>
    <path fill={navy} stroke="#dc8839" d="M43 75L27 34Q41 45 62 39Q100 -18 138 39Q161 44 173 34L157 75Q100 53 43 75Z"/>
    <path fill="#ffdc5a" stroke="none" d="M100 23L105 35L118 39L105 43L100 55L95 43L82 39L95 35Z"/>
    <ellipse cx="100" cy="122" rx="35" ry="20" fill={cream} stroke="none"/>
   </>}
   {[-1,1].map(d=><g key={d} transform={`translate(100 0) scale(${d} 1)`}>
    {i===3&&<ellipse fill={ink} cx="28" cy="97" rx="19" ry="25" transform="rotate(-26 28 97)"/>}
    {i===1&&<circle fill="none" stroke="#674196" strokeWidth="5" cx="27" cy="95" r="24"/>}
    {i===4&&<path fill="none" stroke={ink} d="M42 118L70 111M42 123L69 128"/>}
    <g className="rb-eye" stroke="none"><ellipse fill="#261a37" cx="27" cy="97" rx="9" ry="13"/><circle fill="white" cx="24" cy="92" r="3.7"/><circle fill="white" cx="30" cy="102" r="1.8"/></g>
    <ellipse cx="39" cy="117" rx="10" ry="5" fill="#fb8c89" stroke="none" opacity=".8"/>
   </g>)}
   {i===1&&<path stroke="#674196" strokeWidth="5" d="M96 95H104"/>}
   <path fill={i===0||i===4?rose:ink} stroke="none" d="M92 111Q100 106 108 111Q103 125 92 111"/>
   <path d="M87 121Q92 130 100 120Q108 130 113 121" fill="none" stroke={ink}/>
  </g>
 </svg>
}
