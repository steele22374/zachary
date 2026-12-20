import { memo, useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import './Pizza.css'

import { advance, clock, fresh, pads, refill, reward, spinTime, tap, togglePause, tricks, windowFor, type Round } from './party'

const ink = '#382449'

function Slice({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={ink} strokeWidth="4" strokeLinejoin="round">
    <path d="M-31 -24 Q0 -39 31 -24 L5 34 Q0 41 -5 34Z" fill="#ffda4d"/>
    <path d="M-28 -16 Q-35 -13 -38 -22 Q-40 -29 -32 -33 Q0 -48 32 -33 Q42 -28 37 -20 Q34 -14 27 -16 Q0 -28 -28 -16Z" fill="#ed8b37"/>
    <path d="M-28 -28 Q-5 -38 16 -32" fill="none" stroke="#ffcd75" strokeLinecap="round"/>
    <g fill="#f04b42" stroke="#ad373d" strokeWidth="2.5"><circle cx="-12" cy="-7" r="7"/><circle cx="12" cy="-10" r="6"/><circle cx="1" cy="13" r="6"/></g>
  </g>
}

function Kitty({ puff = 0, star = false, happy = false, stride = 0 }: { puff?: number; star?: boolean; happy?: boolean; stride?: number }) {
  const r = 48 + puff * 6
  return <g stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${r - 12} 23 q45 24 50 -9 q3 -18 -12 -13 q-8 3 -5 11 q0 10 -26 0`} fill="#ff9748"/>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d={`M${r * .48 + stride * 10} ${r * .56 + side*stride*6} q${star ? 39 : 16} ${star ? 13 : 30} 5 28 q-24 -2 -24 -24`} fill="#fff1d1"/>
      <path d={`M${r * .55} ${-r * .39} L${r * .79} ${-r - 15} Q${r * .85} ${-r - 24} ${r * .94} ${-r} L${r} ${-r * .12}`} fill="#ff9e42"/>
      <path d={`M${r * .66} ${-r * .57} L${r * .82} ${-r - 3} L${r * .9} ${-r * .43}`} stroke="none" fill="#ff8a9c"/>
    </g>)}
    <ellipse rx={r} ry={r * .93} fill="#ffab48"/>
    <ellipse cy={r * .46} rx={r * .64} ry={r * .42} fill="#fff1cd" stroke="none"/>
    <path d={`M-13 ${-r * .85} l4 12 M0 ${-r * .9} v15 M13 ${-r * .85} l-4 12`} stroke="#dc682c" strokeWidth="6"/>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d={`M${r * .79} 8 q${star ? 36 : 26} ${star ? -34 : -12} ${star ? 39 : 21} ${star ? -14 : 4} q-3 14 -24 13`} fill="#ffad50"/>
      <ellipse cx="28" cy="2" rx="9" ry="5" fill="#ff7c76" stroke="none"/>
      {happy ? <path d="M12 -10 q6 -10 12 0" fill="none"/> : <><ellipse cx="18" cy="-12" rx="5.5" ry="8" fill={ink} stroke="none"/><circle cx="20" cy="-15" r="2" fill="white" stroke="none"/></>}
      <path d={`M${r * .7} -5 l13 -5 M${r * .72} 2 l12 3`} strokeWidth="3"/>
    </g>)}
    <path d="M-10 5 Q0 28 10 5Z" fill="#f56a83" strokeWidth="3.5"/>
    <path d="M-4 -2 H4 L0 2Z" fill={ink} strokeWidth="3"/>
    <path d="M-12 4 q6 6 12 -2 q6 8 12 2" fill="none" strokeWidth="3.5"/>
  </g>
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-65 15 Q-86 -13 -49 -22 Q-39 -64 -3 -50 Q24 -76 45 -38 Q82 -37 77 -9 Q105 13 68 19 H-53Z" fill="#dcf7ff"/><path d="M-65 7 Q-86 -18 -49 -26 Q-39 -67 -3 -54 Q24 -80 45 -42 Q82 -41 77 -13 Q105 8 68 10 H-53Z" fill="white"/></g>
}

function Park({stretch}:{stretch:number}) {
  return <g>
    <g transform={`scale(1 ${1/stretch})`}>
    <Cloud x={-260} y={110} s={1.1}/><Cloud x={227} y={148} s={.9}/><Cloud x={-410} y={203} s={1.4}/><Cloud x={430} y={70} s={1.3}/>
    </g>
    <g transform={`translate(0 ${158*(1-1/stretch)}) scale(1 ${1/stretch})`} fill="none" strokeWidth="13" opacity=".85">{['#ff7491', '#ffb84b', '#fff282', '#74e4bb', '#a996ff'].map((c,i) => <path key={c} d={`M165 305 a${151-i*13} ${151-i*13} 0 0 1 ${302-i*26} 0`} stroke={c}/>)}</g>
    <path d="M-1200 330 Q-500 170 -262 267 Q-70 340 120 268 Q350 182 610 290 L1200 330 V600 H-1200Z" fill="#84dcae"/>
    <path d="M-1200 329 Q-300 248 0 319 Q340 245 1200 335 V600 H-1200Z" fill="#55c4a5"/>
    {[-480,-368,-235,233,355,490].map((x,i) => <g key={x} transform={`translate(${x} ${345 + i%2*12}) scale(1 ${1/stretch})`}>
      <rect x="-9" y="-79" width="18" height="92" rx="6" fill="#a06c69"/>
      <path d="M0 -34 C-72 -30 -60 -85 -40 -93 Q-36 -146 0 -143 Q38 -147 41 -94 Q75 -32 0 -34" fill={i%2 ? '#229e8f' : '#31b291'}/>
      <path d="M-32 -94 Q-28 -128 0 -129" stroke="#6fd89e" strokeWidth="10" strokeLinecap="round" fill="none"/>
    </g>)}
    <path d="M-1200 348 Q0 320 1200 348 V800 H-1200Z" fill="#b7ec74"/>
    <path d="M-1200 404 Q0 360 1200 404 V800 H-1200Z" fill="#94dc69"/>
    {Array.from({length: 24}, (_,i) => <path key={i} d={`M${i*49-575} ${365+(i*31)%100} l5 5 5 -9`} stroke="#68be64" strokeWidth="4" strokeLinecap="round" fill="none"/>)}
    {[-1,1].map(side => <g key={side} transform={`scale(${side} ${1/stretch})`}>
      <path d="M115 -22 Q255 122 540 -15" stroke={ink} strokeWidth="3.5" fill="none"/>
      {Array.from({length: 9}, (_,i) => {
        const t = (i+.55)/9
        const x = 115+280*t+145*t*t
        const y = -22+288*t-281*t*t
        return <path key={i} transform={`translate(${x} ${y}) rotate(${40-76*t})`} d="M-15 0 H15 L0 30Z" fill={['#ff6689','#ffe15e','#a48aff','#5ce7be'][i%4]} stroke={ink} strokeWidth="3" strokeLinejoin="round"/>
      })}
    </g>)}
  </g>
}

function Trampoline({ squash, color='#ff75a5' }: { squash: number, color?:string }) {
  return <g stroke={ink} strokeWidth="6" strokeLinejoin="round">
    <ellipse cy="445" rx="204" ry="22" fill="#64bc68" stroke="none"/>
    {[-143,143].map(x => <path key={x} d={`M${x-14} 385 v46 q0 17 16 17 h17 v-14 h-14 v-49Z`} fill="#8d85bc"/>)}
    <g transform={`translate(0 ${squash})`}>
      <path d="M-191 374 V396 C-188 440 188 440 191 396 V374Z" fill="#7d4abc"/>
      <ellipse cy="374" rx="191" ry="40" fill={color}/>
      <ellipse cy="374" rx="160" ry="28" fill="#54427d" strokeWidth="4"/>
      <ellipse cy="374" rx="112" ry="18" fill="none" stroke="#9884d1" strokeDasharray="10 7" strokeWidth="3"/>
      <path d="M-166 392 q32 12 72 13 M92 405 q42 -3 72 -13" stroke="#ffbdd5" strokeWidth="6" strokeLinecap="round" fill="none"/>
      {[-60,0,60].map(x => <path key={x} d={`M${x-8} 414 l8 8 8 -8`} stroke="#ffe473" strokeWidth="4" fill="none" strokeLinecap="round"/>)}
    </g>
  </g>
}

const Scenery=memo(Park)
const PizzaTable=memo(function CakeTable(){
  return <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
    <ellipse cy="7" rx="96" ry="13" fill="#519b62" opacity=".48" stroke="none"/>
    {[-65,65].map(x=><rect key={x} x={x-7} y="-63" width="14" height="70" rx="5" fill="#d48d63"/>)}
    <path fill="#fff5d9" d="M-92 -62L-74 -95H74L92 -62V-21Q77 -10 62 -21Q46 -10 31 -21Q16 -10 0 -21Q-15 -10 -31 -21Q-46 -10 -62 -21Q-77 -10 -92 -21Z"/>
    <path d="M-90 -62H90" strokeWidth="3"/>
    {Array.from({length:9},(_,i)=><rect key={i} x={i*20-90} y={i%2?-41:-61} width="20" height="20" fill="#ff6763" stroke="none"/>)}
    <ellipse cy="-79" rx="77" ry="23" fill="white"/>
    <ellipse cy="-84" rx="68" ry="21" fill="#ec8c43"/>
    <ellipse cy="-89" rx="62" ry="17" fill="#ffdf56" stroke="#bc5426" strokeWidth="3"/>
    {[-45,-24,-9,14,32,47].map((x,i)=><ellipse key={x} cx={x} cy={-88+(i%2?4:-5)} rx="8" ry="4" fill="#e74739" stroke="none"/>)}
    <g transform="translate(-14 -122) rotate(24)"><Slice scale={.87}/></g>
    <g transform="translate(22 -134) rotate(-18)"><Slice scale={.93}/></g>
  </g>
})
function Clock({seconds}:{seconds:number}){
  return <g stroke={ink} strokeWidth="5" strokeLinecap="round">
    <circle r="70" fill="#fa7b57"/>
    <circle r="59" fill="#fff9db" strokeWidth="3"/>
    {Array.from({length:12},(_,i)=><path key={i} d={i%3?'M0 -50v4':'M0 -51v10'} transform={`rotate(${30*i})`} strokeWidth={i%3?3:6}/>)}
    <path d="M0 0V-30" transform={`rotate(${60+.5*seconds})`} strokeWidth="8"/>
    <path d="M0 5V-43" transform={`rotate(${seconds*6})`} stroke="#ea4344"/>
    <circle r="5" fill={ink}/>
    <rect x="-62" y="48" width="124" height="51" rx="18" fill={seconds>=105?'#ffda51':'white'}/>
    <text y="87" textAnchor="middle" fill={ink} stroke="none" fontSize="39">{clock(seconds)}</text>
  </g>
}

function Puppy({time,second}:{time:number,second:boolean}){
  const fur=second?'#c58a5c':'#fff0ca'
  const ear=second?'#784338':'#b96c38'
  const chew=time>.81&&time<1.68
  const leave=time>=1.68
  const t=leave?1-(time-1.68)/.8:Math.min(1,time/.81)
  const x=second?1040-t*880:-185+227*t
  const kick=Math.sin(time*26)
  return <g transform={`translate(${x} ${(second?39:57)-Math.abs(kick)*6}) scale(${second!==leave?-.91:.91} .91)`} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" fill={fur}>
    <path d="M-21 -14 Q-52 -19 -46 -35 Q-41 -42 -36 -31 L-15 -23Z" transform={`rotate(${kick*22} -21 -14)`}/>
    {[-1,1].map(i=><rect key={i} x={i*16-10} y="-12" width="13" height="18" rx="6" transform={`rotate(${kick*32*i} ${i*16-4} -10)`}/>)}
    <ellipse cx="-5" cy="-20" rx="28" ry="17"/>
    <g transform={`translate(22 ${chew?-13+kick*4:-32}) rotate(${chew?24:0})`}>
      <path d="M9 -19Q34 -23 29 6Q25 14 15 4" fill={ear}/>
      <rect x="-22" y="-23" width="44" height="43" rx="18"/>
      <path d="M-13 -20Q-37 -22 -31 5Q-26 15 -16 6L-9 -13Z" fill={ear}/>
      <path d="M3 8v9q5 14 10 0v-8" fill="#ff849c"/>
      <ellipse cx="8" cy="7" rx="14" ry="9" fill="white"/>
      <g fill={ink} stroke="none"><circle cx="-4" cy="-5" r="3.4"/><circle cx="15" cy="-5" r="3.4"/><ellipse cx="10" cy="3" rx="6" ry="4"/></g>
    </g>
  </g>
}
function Crumbs({age,index}:{age:number,index:number}){
  const fall=Math.min(1,age*2.6)
  return <g opacity={Math.min(1,(1.55-age)*5)}>
    {[0,1,2,3].map(i=><circle key={i} cx={146+(i%2*59-79+13*Math.sin(index+i))*fall} cy={-75+(110+i*7)*fall*fall} r={4+i%2*2} fill={i%2?'#f55332':'#ffdb45'} stroke="#ac522d" strokeWidth="2"/>)}
  </g>
}

function Pad({i,active,squash}:{i:number,active:boolean,squash:number}){
  const {color,name}=pads[i]
  return <g>
    {active&&<ellipse rx="104" ry="30" fill="#fff" stroke="#fff" strokeDasharray="6 8" strokeWidth="7"/>}
    <g transform="scale(.5 .67) translate(0 -374)">
      {i===0?<Trampoline color={color} squash={squash}/>:<g transform={`translate(0 ${squash})`} stroke={ink} strokeWidth="6">
        <ellipse cy="442" rx="194" ry="20" fill="#60b568" stroke="none"/>
        <path d="M-185 374V419C-172 462 172 462 185 419V374Z" fill={i===1?'#3499ba':'#de4a69'}/>
        {i===1?<path d="M-144 424l34 -28 34 35M76 431l34 -35 34 28" fill="none" stroke="#fff18e" strokeWidth="13"/>:
          <path d="M-168 415l40 -17 42 39 50 -34 40 35 44 -35 46 32 36 -37 36 19" fill="none" stroke="#ffec85" strokeWidth="10"/>}
        <ellipse cy="374" rx="185" ry="39" fill={color}/>
        <ellipse cy="374" rx="135" ry="24" fill={i===1?'#266092':'#fff0ac'} strokeWidth="4"/>
      </g>}
    </g>
    <g transform="translate(0 64)">
      <rect x="-65" y="-21" width="130" height="42" rx="21" stroke={ink} strokeWidth="4" fill={active?color:'#fff9e5'}/>
      <text fontSize="29" textAnchor="middle" y="10" fill={ink}>{name}</text>
    </g>
  </g>
}

function Scene({g,ratio,travel}:{g:Round,ratio:number,travel:(i:number)=>void}){
  const tall=ratio<1.32
  const w=tall?660:1000
  const h=Math.max(tall?510:409, Math.min(tall?855:600,w/ratio))
  const y=h-108
  const loc=tall?[[194,y],[350,y],[538,y-h*.19],[338,y-h*.39]]:[[238,y],[407,y],[643,y-h*.13],[875,y]]
  const [ax,ay]=loc[g.from], [bx,by]=loc[g.to]
  const jump=g.mode==='jump',running=g.mode==='run'
  const t=g.phase, arc=4*t*(1-t), time=g.elapsed
  const stride=running?Math.sin(time*33):0
  const step=running?t:jump?g.glide*g.glide*(3-2*g.glide):0
  const x=ax+(bx-ax)*step
  // Sprint at ground level, then spring up to the raised equipment.
  const slope=running?(g.from===0?Math.max(0,(t-.52)/.48):Math.min(1,t/.48)):step
  const floor=ay+(by-ay)*slope
  const leap=running?Math.sin(Math.PI*slope)*42:0
  const height=jump?Math.min(Math.max(38,floor-144),(g.from===2 ? .55 : g.from===3 ? .32 : .44)*h):0
  const jumpArc=arc+(1-arc)*(1-t)*g.launch
  const feet=floor-leap-jumpArc*height-Math.abs(stride)*11
  const puff=g.slices
  const size=tall ? .72:.81
  const cy=feet-(56+puff*3)*size
  const progress=g.spin>0?1-g.spin/spinTime:0
  const wave=Math.sin(Math.PI*progress)
  const rotation=g.move===0?360*progress:g.move===3?-360*progress:wave*16
  const scale=g.move===1?Math.cos(progress*4*Math.PI):1
  const age=g.bites.length?time-g.puppies:-1
  const selected=g.target
  const left=Math.max(0,(g.deadline-time)/windowFor(g.combo))
  const clockScale=Math.min(tall?1.1:1,(y-155)/180)
  const tableScale=Math.min(1,(y-166)/172)
  return <svg className="pp-scene" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
    <g transform={`translate(${w/2} 0) scale(${w/1000} ${h/490})`}><Scenery stretch={Math.max(1,h*1000/(490*w))}/></g>
    <g transform={`translate(${tall?91:110} ${12+clockScale*70}) scale(${clockScale})`}><Clock seconds={time}/></g>
    <g transform={`translate(${tall?96:108} ${y}) scale(1 ${tableScale*.93})`} onClick={()=>travel(0)} className="pp-tap"><PizzaTable/></g>
    {[2,1,3].map(n=><g key={n} className="pp-tap" onClick={()=>travel(n)} transform={`translate(${loc[n].join(' ')}) scale(${tall ? .86:1})`}>
      <rect x="-110" y="-106" width="220" height="197" fill="transparent"/>
      <Pad i={n-1} active={selected===n} squash={jump&&g.from===n&&t<.12?16*Math.sin(t/.12*Math.PI):0}/>
    </g>)}
    <g pointerEvents="none">
      {jump&&g.from===2&&t<.48&&<g transform={`translate(${x} ${cy+36}) scale(1 ${Math.sin(t/.48*Math.PI)})`}>
        <path d="M-24 0Q-39 28 0 96Q39 28 24 0" fill="#ff7144" stroke={ink} strokeWidth="3"/>
        <path d="M-15 0Q-23 20 0 66Q23 20 15 0" fill="#fff38e"/>
      </g>}
      <ellipse cx={x} cy={ay+(by-ay)*step} rx={39-arc*14} ry="8" fill="#272046" opacity=".35"/>
      {jump&&g.to!==g.from&&g.to!==0&&<path d={`M${x} ${cy} Q${(x+bx)/2} ${cy-60} ${bx} ${by-10}`} stroke="white" strokeWidth="6" strokeDasharray="3 14" strokeLinecap="round" fill="none"/>}
      {g.spin>0&&<g transform={`translate(${x} ${cy})`}>
        {Array.from({length:10},(_,i)=><path key={i} transform={`rotate(${i*36+progress*70}) translate(0 ${-48-progress*64})`} d="M0 -14L4 -3 12 0 4 4 0 14 -4 4 -12 0 -4 -3Z" stroke={ink} strokeWidth="2" fill={['#ffef62','#fff','#ff719e'][i%3]} opacity={1-progress*.8}/>)}
      </g>}
      <g transform={`translate(${x} ${cy}) rotate(${rotation+stride*8}) scale(${(running&&bx<ax?-1:1)*size*scale} ${size*(1+wave*.14)})`}>
        <Kitty puff={puff} star={g.spin>0&&g.move===2} stride={stride} happy={g.spin>0||g.pop>0}/>
      </g>
      {g.pop>0&&<text x={x} y={Math.max(33,cy-69-(.55-g.pop)*26)} fill="#fff16c" stroke={ink} strokeWidth="7" paintOrder="stroke" textAnchor="middle" fontSize="34">{g.message}</text>}
      <g className="pp-cleanup" transform={`translate(0 ${y})`}>
        {g.bites.map((b,i)=>time-b<1.55&&age<1.64&&<Crumbs key={i} age={Math.max(time-b,(age-.9)*2.1)} index={i}/>)}
        {age>=0&&age<2.48&&<><Puppy time={age} second={false}/><Puppy time={age} second/></>}
      </g>
    </g>
    {selected>0&&<g key={g.hits} className="pp-target" data-pad={selected}
      onClick={()=>travel(selected)} transform={`translate(${loc[selected][0]} ${loc[selected][1]-(tall?89:99)})`}>
      <circle r="80" fill="transparent"/>
      <circle r="67" fill="#382449" stroke="white" strokeWidth="5"/>
      <circle r="56" fill="none" stroke={left<.3?'#ff5148':'#73fcd0'} strokeWidth="11"
        pathLength="1" strokeDasharray={`${left} 1`} transform="rotate(-90)"/>
      <circle r="46" fill={left<.3?'#ff9567':'#ffe157'}/>
      <text y="12" textAnchor="middle" fontSize={g.combo>=18?33:42} fill={ink}>{reward(g.combo)}</text>
      <path d="M-15 65 L0 83 15 65" fill="#382449"/>
    </g>}
  </svg>
}

export function Cover(){
  return <svg className="pp-cover" viewBox="0 0 424 200" aria-hidden="true">
    <rect width="424" height="200" fill="#71dbff"/>
    <Cloud x={49} y={65} s={.8}/><Cloud x={351} y={92} s={.91}/>
    <path d="M0 147Q89 90 222 145Q350 87 424 130V200H0Z" fill="#7acb89"/>
    <path d="M0 151Q202 130 424 151V200H0Z" fill="#b0ed6a"/>
    <g transform="translate(212 -50) scale(.55 .54)"><Trampoline squash={0}/></g>
    <g transform="translate(203 78) rotate(-14) scale(.84)"><Kitty puff={2} star happy/></g>
    <g transform="translate(76 73) rotate(-25)"><Slice scale={1.24}/></g>
    <g transform="translate(340 128) rotate(18)"><Slice scale={1.1}/></g>
    <g transform="translate(47 122)"><Puppy time={1.07} second={false}/></g>
    {[116,284].map((x,i)=><path key={i} transform={`translate(${x} ${i?94:36})`} d="M0 -19L5 -5 17 0 5 5 0 19 -5 5 -17 0 -5 -5Z" stroke={ink} strokeWidth="3" fill="#ffe156"/>)}
  </svg>
}

export function Game(props: GameControls) {
  const state = useRef<Round>(fresh())
  const [game, setGame] = useState<Round>(fresh)
  const audio = useRef<AudioContext | null>(null)
  const muted = useRef(props.muted)
  muted.current = props.muted

  function tone(freq: number, duration = .12, delay = 0) {
    if (muted.current || typeof AudioContext === 'undefined') return
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext())
      if (ctx.state === 'suspended') void ctx.resume()
      const osc = ctx.createOscillator()
      const volume = ctx.createGain()
      const start = ctx.currentTime + delay
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)
      osc.frequency.exponentialRampToValueAtTime(freq*1.25, start+duration)
      volume.gain.setValueAtTime(.001, start)
      volume.gain.exponentialRampToValueAtTime(.1, start+.012)
      volume.gain.exponentialRampToValueAtTime(.001, start+duration)
      osc.connect(volume).connect(ctx.destination)
      osc.start(start)
      osc.stop(start+duration+.01)
    } catch { /* Silent play is available without audio. */ }
  }


  const stage=useRef<HTMLDivElement>(null)
  const [ratio,setRatio]=useState(1.8)
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      if(width&&height)setRatio(width/height)
    })
    observer.observe(stage.current!)
    let frame=0
    function update(now:number){
      const g=state.current
      if(g.started>=0&&g.pausedAt<0&&g.mode!=='over'){
        const misses=g.misses, prevSecond=Math.floor(g.elapsed), moving=g.mode!=='table'||g.bites.length>0
        advance(g,now)
        if(misses!==g.misses)tone(145,.25)
        if(g.elapsed>=120)[700,500,350].forEach((n,i)=>tone(n,.25,i*.15))
        if(moving||prevSecond!==Math.floor(g.elapsed))setGame({...g})
      }
      frame=requestAnimationFrame(update)
    }
    frame=requestAnimationFrame(update)
    return ()=>{
      observer.disconnect()
      cancelAnimationFrame(frame)
      if(audio.current)void audio.current.close()
      audio.current=null
    }
  },[])

  function travel(i:number){
    const g=state.current
    const {hits,misses,slices}=g
    tap(g,i,performance.now())
    if(g.hits!==hits){
      tone(400+Math.min(g.combo,15)*35)
      tone(720+Math.min(g.combo,15)*35,.1,.07)
    }else if(g.misses!==misses)tone(145,.25)
    else if(g.slices!==slices)tone(275+g.slices*80)
    setGame({...g})
  }
  const paused=game.pausedAt>=0
  const hint=paused?'Party paused · The clock is stopped':game.mode==='run'?game.to?'Get ready for the glowing number!':'Miss! Back for pizza…':
    game.mode==='table'?game.started<0?'Eat 3 slices to start · Party ends at 4:00':`Eat ${refill-game.slices} more to bounce!`:
    game.target?'Tap the number before the ring runs out!':tricks[game.move]+'!'
  return <main className="pp-game">
    <header className="pp-header">
      <a href="#hub" className="circle pp-home" aria-label="Home"><svg width="26" height="26" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 14 15 3 27 14 V26 H19 V18 H11 V26 H3Z" fill="#ff9d49" stroke={ink} strokeWidth="3" strokeLinejoin="round"/></svg></a>
      <h1>Pizza <span>Party!</span></h1>
      <SoundButton {...props}/>
    </header>
    <div className="pp-hud">
      <div className="pp-card"><span>Score</span><strong>{game.score.toLocaleString()}</strong></div>
      <div className="pp-card pp-chain"><span>Streak</span><strong>🔥 {game.combo}</strong></div>
      <div className="pp-card"><span>Best streak</span><strong>★ {game.best}</strong></div>
    </div>
    <div ref={stage} className="pp-play" aria-label="Trampoline park">
      <Scene g={game} ratio={ratio} travel={travel}/>
    </div>
    <section className="pp-panel" aria-label="Game controls">
      <div className="pp-hint">{hint}</div>
      {game.mode==='table'||(game.mode==='run'&&!game.to)?
        <div className="pp-station">
        <button className="pp-action pp-eat" disabled={paused||game.mode!=='table'} onClick={()=>travel(0)}>
          Eat pizza
          {[0,1,2].map(i=><svg key={i} viewBox="-44 -44 88 88" style={{opacity:i<game.slices?1:.35}}><Slice/></svg>)}
        </button>
        <button className="pp-action pp-pause" disabled={game.mode!=='table'} onClick={()=>{
          togglePause(state.current,performance.now())
          setGame({...state.current})
        }}>
          <svg viewBox="0 0 20 20" width="18" aria-hidden="true"><path fill={ink} d={paused?'M4 2L18 10 4 18Z':'M3 2H8V18H3ZM12 2H17V18H12Z'}/></svg>
          {paused?'Resume':'Pause'}
        </button>
        </div>:
        <div className="pp-buttons">
          {pads.map((pad,i)=><button key={i} className="pp-action pp-pad" style={{background:pad.color}}
            disabled={!game.target} onClick={()=>travel(i+1)}>{pad.name}</button>)}
        </div>}
      <p>Tap the target or its matching pad. Each hit gives you less time and more points!</p>
    </section>
    {game.mode==='over'&&<div className="pp-shade"><section role="dialog" aria-modal="true" aria-label="Party results" className="pp-result">
      <svg viewBox="-100 -85 200 170"><Kitty puff={1} star happy/></svg>
      <h2>4:00 · Party’s over!</h2>
      <strong>★ {game.score.toLocaleString()} points</strong>
      <p>{game.hits} hits · {game.misses} misses · Best streak {game.best}</p>
      <button autoFocus className="pp-again" onClick={()=>{state.current=fresh();setGame({...state.current})}}>Play again</button>
    </section></div>}
  </main>
}
