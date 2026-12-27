import { Interior } from './Scene'
import { maxFloors, palette, type House } from './house'

type Point={x:number,y:number}
type Props={house:House,selected?:number,focus?:(x:number,y:number|null)=>void}

function Passage({from,to,house}:{from:Point,to:Point,house:House}){
  const {theme}=house
  const vertical=from.x===to.x
  const tree=theme==='Tree house'
  const cave=theme==='Underground'
  const sea=theme==='Underwater'
  const path=tree&&!vertical?
    `M${from.x} ${from.y+38} Q${(from.x+to.x)/2} ${(from.y+to.y)/2+222} ${to.x} ${to.y+38}`:
    `M${from.x} ${from.y} L${to.x} ${to.y}`
  return <g fill="none" strokeLinejoin="round">
    {tree?<g stroke="#613638">
      {!vertical&&<path d={path} transform="translate(0 -55)" strokeWidth="8"/>}
      <path d={path} strokeWidth={vertical?66:30}/>
      <path d={path} stroke={vertical?'#ffcc76':'#ffdf92'} strokeWidth={vertical?52:19} strokeDasharray={vertical?'12 17':'18 5'}/>
      {!vertical&&<path d={path} strokeWidth="57" strokeDasharray="5 38" transform="translate(0 -28)"/>}
    </g>:<>
      <path d={path} stroke={cave?'#a66849':'#242451'} strokeWidth={cave?114:86}/>
      <path d={path} stroke={cave?'#49233b':sea?'#76f8ed':'#c5d8f2'} strokeWidth={cave?90:67}/>
      <path d={path} stroke={cave?'#271a30':sea?'#198bc3':'#546496'} strokeWidth={cave?70:54} strokeDasharray={cave||sea?'none':'7 21'}/>
      <path d={path} stroke={cave?'#ffc86b':'#edffff'} strokeWidth={cave?14:9} strokeDasharray={cave?'12 32':'none'}/>
    </>}
  </g>
}

function Shell({house,index}:{house:House,index:number}){
  const {theme,roofStyle:plan,windows,outside}=house
  const trim=palette[house.roof],body=palette[house.siding],door=palette[house.door]
  const glass=windows===2?'#ffda65':'#71e7fc'
  const light=['#63ffdb','#ff9ddb','#ffe873'][house.yard]
  if(theme==='Underground')return <g stroke="#442138">
    <path d="M-171 17L-151 -64 -91 -103 -25 -118 68 -111 134 -81 171 -14 156 69 107 103 -109 107 -157 68Z" fill={body}/>
    <path d="M-151 14Q-153 -94 -43 -94Q101 -111 138 -49Q180 65 103 90H-105Q-154 84 -151 14Z" fill="#321b37"/>
    {[-1,1].map(k=><g key={k} transform={`scale(${k} 1)`}>
      <path d="M91 84L85 31 105 8 116 44 127 24 142 38 126 88Z" fill={light}/>
      <path d="M104 22L109 67M129 38L125 63" stroke="white" strokeWidth="4"/>
      <path d="M57 -93L82 -39 97 -84 112 -64 128 -90Z" fill={trim}/>
    </g>)}
    {outside&&index%3!==1&&<>
      <path d="M-79 67Q-47 44 0 61T90 59V86H-79Z" fill={door}/>
      <path d="M0 -90V-53" stroke="#e89d55"/>
      <circle cy="-43" r="27" fill={glass} stroke={door}/>
      <circle cy="-43" r="11" fill="#ffffc9"/>
      {[-1,1].map(k=><g key={k} transform={`translate(${k*39} 22) scale(${k} 1)`}>
        <rect x="-9" width="18" height="46" rx="7" fill="#ffe3b2"/>
        <path d="M-36 6Q-18 -53 21 -20L34 6Z" fill={index%2?light:trim}/>
        <circle cx="6" cy="-13" r="6" fill="white" stroke="none"/>
      </g>)}
    </>}
    {outside&&index%3===1&&<>
      <path d="M-76 86V-4Q-74 -66 0 -66Q76 -64 76 -4V86Z" fill={door}/>
      <path d="M-49 83V-7Q-52 -43 0 -43Q50 -43 49 -7V83Z" fill="#1d1429"/>
      <path d="M-92 93L-23 22M92 93L23 22M-62 78H62M-39 52H39" stroke="#cb935f" strokeWidth="10"/>
      <rect x="-19" y="-64" width="38" height="32" rx={windows===1?16:5} fill={glass}/>
    </>}
    {plan===1?<g fill="#fff4c6"><path d="M-91 -91l69 -17" stroke="#fff4c6" strokeWidth="14"/>{[-87,-30].map(x=><circle key={x} cx={x} cy={x===-87?-91:-107} r="14"/>)}</g>:
      plan===2?<path d="M-168 69Q-111 99 -30 95T167 72L147 106Q59 130 -156 105Z" fill="#ff582e" stroke="#ffc832"/>:
      <path d="M-64 -99L-50 -138 -29 -121 -17 -147 2 -111 -13 -95Z" fill={light}/>}
  </g>
  if(theme==='Tree house')return <g stroke="#563041">
    <path fill={body} d={plan===1?'M-110 90Q-217 -10 -104 -84H104Q217 -10 110 90Z':'M-143 92L-151 -69 0 -102 151 -69 143 92Z'}/>
    {[-44,-12,20,52].map(y=><path key={y} d={`M-138 ${y}H138`} opacity=".35"/>)}
    <path fill={trim} d={plan===1?'M-160 -50Q-156 -119 -14 -126L-2 -153 15 -149 10 -126Q154 -120 160 -50Q0 -80 -160 -50Z':
      plan===2?'M-161 -50V-128H-117V-92H-56V-128H56V-92H117V-128H161V-50Z':
      'M-178 -50Q-159 -96 -99 -98Q-54 -160 1 -125Q64 -156 98 -98Q159 -97 178 -50Q127 -19 78 -60Q8 -18 -48 -57Q-127 -19 -178 -50Z'}/>
    <path d="M-144 -78Q0 -14 144 -78" fill="none"/>
    {[-112,-58,0,58,112].map(x=><circle key={x} cx={x} cy={-45-x*x/660} r="10" fill={x===0?'#ff778c':'#fff684'} strokeWidth="4"/>)}
    {outside&&<>
      <path d="M-35 86V9A35 35 0 0 1 35 9V86Z" fill={door}/><circle cx="16" cy="43" r="6" fill="#fff29c"/>
      {[-92,92].map(x=><g key={x} transform={`translate(${x} 14)`}><rect x="-31" y="-30" width="62" height="60" rx={windows===0?6:30} fill={glass}/><path d="M0 -30V30M-30 0H30"/></g>)}
    </>}
    <rect x="-168" y="83" width="336" height="24" rx="9" fill="#ffc973"/>
    <path d="M-150 94H150" strokeDasharray="9 30" strokeWidth="7"/>
  </g>
  const moon=theme==='Moon base'
  return <g stroke="#252855">
    {moon?<g>
      <path d="M-107 -59L-137 -133M98 -50L133 -115" strokeWidth="10"/>
      <circle cx="-137" cy="-133" r="13" fill="#ff5270"/>
      <path d="M93 -139Q84 -75 165 -84Z" fill="#f8faff"/>
      {plan===1&&[-1,1].map(k=><path key={k} d="M111 63L120 -67 146 -117 169 -68 169 70Z" fill={trim} transform={`scale(${k} 1)`}/>)}
      {plan===2?<path d="M-81 -78L-54 -138H54L81 -78Z" fill={trim}/>:<path d="M-105 -44C-105 -155 105 -155 105 -44Z" fill={glass}/>}
      <path d="M-54 -70Q-35 -142 0 -112Q38 -137 55 -70M0 -117V-48" fill="none"/>
    </g>:<>
      <path d="M-115 53L-163 96 -74 78M115 53L163 96 74 78" fill={trim}/>
      {plan===1&&<path d="M110 0L186 -56V52Z" fill={trim}/>}
      {plan===1?<path d="M-22 -66V-128H32V-103H5V-66Z" fill={door}/>:
        <path d="M-124 1C-140 -173 140 -173 124 1" fill="#92fffa" fillOpacity=".7"/>}
      {plan===2&&<path d="M-111 -65L-127 -123 -52 -92 0 -151 52 -92 127 -123 111 -65Z" fill={trim}/>}
      {[0,1,2].map(i=><circle key={i} cx={115+i*19} cy={-70-i*29} r={13-i*3} fill="#ceffff80" stroke="white" strokeWidth="4"/>)}
    </>}
    <rect x="-153" y="-76" width="306" height="165" rx={moon?34:82} fill={body}/>
    <path d="M-124 60H124L109 100H-109Z" fill={trim}/>
    {outside&&<>
      <rect x="-130" y="-51" width="260" height="96" rx="47" fill="#30406b"/>
      {[-85,85].map(x=><g key={x} transform={`translate(${x} -4)`}>
        <rect x="-29" y="-29" width="58" height="58" rx={windows===0?8:29} fill={glass} stroke="#f4faff"/>
        <path d="M-13 0L-2 -13" stroke="white"/>
      </g>)}
      <rect x="-43" y="-38" width="86" height="118" rx="19" fill={door}/>
      <path d="M0 -35V78"/><circle cy="13" r="22" fill={glass}/><circle cy="13" r="9" fill="#fff"/>
      {[-100,-71,71,100].map(x=><circle key={x} cx={x} cy="78" r="7" strokeWidth="3" fill="#7effcd"/>)}
    </>}
    <path d="M-65 -92Q-51 -106 -22 -106" stroke="white" fill="none"/>
    {moon&&index%2===1&&<path d="M-90 -78H90L64 -127H-64Z M-79 -103H79M-31 -125L-39 -78M31 -125L39 -78M0 -125V-78" fill="#4557b7" stroke="#a3ccff" strokeWidth="5"/>}
  </g>
}

// Keep the original column/room addresses so old pictures can be edited in place.
export function Habitat({house,selected,focus}:Props){
  const {columns,theme,outside,roofStyle}=house
  const cave=theme==='Underground',tree=theme==='Tree house',moon=theme==='Moon base'
  const offsets=[[75,-44,47],[-60,65,0],[61,0,-68]][roofStyle]
  const point=(col:number,row:number)=>({
    x:col*456+202,
    y:(cave?1:-1)*(offsets[col]+row*334)
  })
  const nodes=columns.flatMap((c,col)=>c.map((room,row)=>({room,col,row,...point(col,row)})))
  const bases=nodes.filter(n=>!n.row)
  const adding=focus&&!outside
  const slots=columns.flatMap((c,col)=>adding&&c.length<maxFloors?[{col,...point(col,c.length)}]:[])
  const ys=[...nodes.map(n=>n.y),...slots.filter(s=>!columns[s.col].length).map(s=>s.y)]
  const top=Math.min(0,...ys)-(cave?210:adding?240:172)
  const bottom=Math.max(0,...ys)+(cave&&adding?228:tree?210:160)
  const height=bottom-top
  const width=nodes.length===1&&!adding?640:1316
  const start=width===640?nodes[0].x-width/2:0
  const pos=(x:number,y:number)=>({left:(x-start)*100/width+'%',top:(y-top)*100/height+'%'})
  const entrance=bases.find(n=>n.col===1)??bases[0]
  return <span className="dh-map" style={{width:`min(99cqw, ${94*width/height}cqh)`,aspectRatio:width+'/'+height}}>
    <svg viewBox={`${start} ${top} ${width} ${height}`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {moon&&bases.map(({x,y,col})=><g key={col} transform={`translate(${x} ${y+140})`}>
        <path d="M-244 980V71L-182 11Q-173 -11 -103 -10H88Q160 -26 196 22L248 68V980Z" fill="#aaa6db"/>
        <path d="M-244 71L-182 11Q-173 -11 -103 -10H88Q160 -26 196 22L248 68Q-32 16 -244 71" fill="#ded9ff"/>
        <ellipse cy="28" rx="58" ry="10" fill="#9288c2"/>
        <ellipse cx="90" cy="60" rx="23" ry="7" fill="#8178b9"/>
      </g>)}
      {bases.map(({x,y,col})=><g key={col} transform={`translate(${x} ${y})`}>
        {tree?<g stroke="#583340">
          <path d={`M-65 ${bottom-y+900}L-35 163 -137 84 -94 76 0 121 97 76 134 87 34 167 55 ${bottom-y+900}`} fill="#a65f36"/>
          <path d="M-7 185L-14 320M21 155L9 238" stroke="#e59455" fill="none"/>
          <path d="M82 104V299M125 104V299M82 127H125M82 158H125M82 189H125M82 220H125M82 251H125M82 282H125" stroke="#ffdb83" strokeWidth="10"/>
        </g>:moon?<g stroke="#292552">
          <path d="M-108 75L-147 139H-88L-56 75M108 75L147 139H88L56 75" fill="#a4aed8"/>
          <path d="M-160 144H-78M160 144H78" strokeWidth="16"/>
        </g>:null}
      </g>)}
      {cave&&entrance&&<g transform={`translate(${entrance.x} ${entrance.y})`}>
        <path d={`M0 -40V${top-entrance.y-900}`} stroke="#391e33" strokeWidth="76"/>
        <path d={`M0 -40V${top-entrance.y-900}`} stroke="#ecb569" strokeWidth="53" strokeDasharray="9 22"/>
        <path d="M-51 -125V-170H51V-125M-64 -167H64" stroke="#ffce70" fill="none" strokeWidth="15"/>
      </g>}
      {bases.slice(1).map((n,i)=><Passage key={i} house={house} from={bases[i]} to={n}/>)}
      {nodes.filter(n=>n.row).map(n=><Passage key={n.x+'-'+n.y} house={house} from={point(n.col,n.row-1)} to={n}/>)}
      {nodes.map(n=><g key={n.x+'-'+n.y} transform={`translate(${n.x} ${n.y})`}>
        <Shell house={house} index={nodes.length===1?1:n.col+n.row}/>
      </g>)}
    </svg>
    {!outside&&nodes.map(({x,y,col,row,room})=>{
      const style={...pos(x,y+7),width:26900/width+'%'}
      return focus?<button key={col+'-'+row} className="dh-pod" style={style} aria-label={`Edit ${room.name} ${col+1}-${row+1}`} onClick={()=>focus(col,row)}>
        <Interior room={room} theme={theme}/>
      </button>:<span key={col+'-'+row} className="dh-pod" style={style}><Interior room={room} theme={theme}/></span>
    })}
    {slots.map(({x,y,col})=><button key={col} className="dh-plus" style={pos(x,columns[col].length?y+(cave?-164:154):y)}
      aria-pressed={selected===col} aria-label={`Build in column ${col+1}`} onClick={()=>focus?.(col,null)}>+</button>)}
  </span>
}
