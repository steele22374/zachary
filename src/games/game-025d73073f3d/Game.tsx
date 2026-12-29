import { useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import './water.css'

export const players = '1 player'
const parks = [
  {name:'Sunny Splash',sky:'#79dbff',sea:'#18c9d5',deep:'#078ac7',land:'#ffe79a',leaf:'#33c78a',accent:'#ff655f',slide:'#ffb82f',hill:'#65cfad'},
  {name:'Candy Cove',sky:'#ffc9ea',sea:'#ad92ff',deep:'#7961d6',land:'#fff0bc',leaf:'#ff87bc',accent:'#f45297',slide:'#70eddf',hill:'#e89fdb'},
  {name:'Snowflake Bay',sky:'#a7dbff',sea:'#4ebbe9',deep:'#3178c4',land:'#f5ffff',leaf:'#60b9c5',accent:'#9062df',slide:'#ff8276',hill:'#90bbe3'}
]
const ink='#26375c'
const colors=['#ffcf43','#ff8eb1','#75e1cb','#ad9aff','#ff9564','#85cdfb']
const names=['Puddle Duck','Berry Bunny','Minty Bear','Lilac Kitty','Peach Pup','Bubble Penguin']
const range=(n:number)=>Array.from({length:n},(_,i)=>i)
function Face({x=0,y=0}:{x?:number,y?:number}){
  return <g transform={`translate(${x} ${y})`} fill={ink} stroke='none'>{[-1,1].map(s=><g key={s}><ellipse cx={s*17} cy='1' rx='4.4' ry='6'/><circle cx={s*17-1} cy='-1' r='1.6' fill='white'/><ellipse cx={s*25} cy='10' rx='7' ry='4' fill='#ff8290'/></g>)}<path d='M-6 7Q0 15 6 7' fill='none' stroke={ink} strokeWidth='3' strokeLinecap='round'/></g>
}
function Toy({id=0,x=0,y=0,s=1}:{id?:number,x?:number,y?:number,s?:number}){
 const c=colors[id]
 return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth='3' strokeLinejoin='round' fill={c}>
  <ellipse cy='36' rx='36' ry='35'/><ellipse cy='42' rx='22' ry='23' fill='#fff5db' stroke='none'/>
  {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}><ellipse cx='28' cy='60' rx='15' ry='13'/><ellipse cx='37' cy='31' rx='12' ry='19' transform='rotate(-32 37 31)'/>{id===1?<g transform='rotate(12 20 -37)'><rect x='10' y='-74' width='21' height='57' rx='11'/><rect x='16' y='-66' width='9' height='39' rx='5' fill='#ffe5dc' stroke='none'/></g>:id===2?<circle cx='30' cy='-30' r='15'/>:id===3?<path d='M12 -30L37 -51L42 -13Z'/>:id===4?<ellipse cx='39' cy='-4' rx='14' ry='29' fill='#be7555'/>:null}</g>)}
  <rect x='-43' y='-36' width='86' height='72' rx='33'/>{id===5&&<path d='M0 -13C-34 -42 -53 26 0 31C53 26 34 -42 0 -13' fill='white' stroke='none'/>}
  <Face/>{(id===0||id===5)?<ellipse cy='10' rx='12' ry='6' fill='#ff9239' strokeWidth='2'/>:<ellipse cy='5' rx='4' ry='3' fill={ink} stroke='none'/>}
  <path d='M-28 -20Q-22 -28 -10 -27' fill='none' stroke='white' strokeOpacity='.65' strokeLinecap='round' strokeWidth='5'/>
  <path d='M-14 34L0 40L14 34V49L0 43L-14 49Z' fill='#ff5e71' strokeWidth='2'/><circle cy='41' r='4' fill='#ffda52' strokeWidth='2'/>
 </g>
}
const riders=[
 {name:'Max',skin:'#ffca99',hair:'#854629',shirt:'#428cff',style:0},
 {name:'Jay',skin:'#a85e3d',hair:'#382b39',shirt:'#ff764f',style:1},
 {name:'Leo',skin:'#f5aa72',hair:'#302d48',shirt:'#32c7ac',style:2},
 {name:'Finn',skin:'#ffdbb4',hair:'#e99b38',shirt:'#9067e8',style:0},
 {name:'Mia',skin:'#c47b51',hair:'#4a3040',shirt:'#f65996',style:3},
 {name:'Zoe',skin:'#ffceab',hair:'#b34d32',shirt:'#18b9da',style:4},
 {name:'Kai',skin:'#8c5038',hair:'#302638',shirt:'#ffbd36',style:2},
 {name:'Luna',skin:'#efad83',hair:'#372943',shirt:'#ae75ee',style:3}
]
function Rider({id,x=0,y=0,s=1,tilt=0}:{id:number,x?:number,y?:number,s?:number,tilt?:number}){
 const {skin,hair,shirt,style}=riders[id]
 return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt})`} stroke={ink} strokeWidth='3' strokeLinejoin='round' strokeLinecap='round'>
 <ellipse cy='43' rx='59' ry='20' fill={shirt}/><ellipse cy='40' rx='40' ry='12' fill='#35527c'/>
 {[-1,1].map(d=><g key={d} transform={`scale(${d} 1)`}><path d='M17 35Q43 30 51 3' strokeWidth='19' fill='none'/><path d='M17 35Q43 30 51 3' stroke={shirt} strokeWidth='13' fill='none'/><circle cx='52' cy='1' r='9' fill={skin}/>{style===3&&<circle cx='34' cy='-29' r='17' fill={hair}/>}{style===4&&<path d='M29 -24Q62 -12 39 25L21 14Z' fill={hair}/>}</g>)}
 <path d='M-26 45L-22 18Q0 7 22 18L26 45Z' fill={shirt}/><path d='M-20 33H20' stroke='white' strokeWidth='6'/>
 <rect x='-37' y='-37' width='74' height='63' rx='29' fill={skin}/>
 {style===1?<g fill={hair}>{range(7).map(i=><circle key={i} cx={-31+i*10.3} cy={-21-Math.sin(i*Math.PI/6)*15} r='12'/>)}</g>:<path fill={hair} d={style===2?'M-36 -6Q-48 -24 -30 -36L-33 -46L-13 -41L-5 -53L6 -42L24 -49L22 -39Q47 -32 36 -5L24 -22Q3 -12 -21 -21Z':style===0?'M-36 -6Q-48 -30 -24 -39Q-7 -48 9 -40L29 -46L24 -36Q45 -32 36 -7L25 -19Q4 -9 -14 -19L-26 -13L-24 -24Z':'M-36 -3Q-48 -43 0 -44Q47 -42 36 -3L25 -21Q14 -13 2 -25Q-13 -10 -28 -16Z'}/>}
 <g transform='translate(0 -3) scale(.83)'><Face/></g>
 <path d='M-53 42Q0 73 53 42' fill='none' strokeWidth='21'/><path d='M-53 42Q0 73 53 42' fill='none' stroke={shirt} strokeWidth='15'/><path d='M-53 42Q0 73 53 42' fill='none' stroke='white' strokeWidth='15' strokeDasharray='13 33' strokeLinecap='butt'/>
 {[-1,1].map(d=><ellipse key={d} cx={d*15} cy='51' rx='10' ry='13' fill={skin} transform={`rotate(${d*14} ${d*15} 51)`}/>)}
 </g>
}
function Cloud({x,y,s=1}:{x:number,y:number,s?:number}){return <path transform={`translate(${x} ${y}) scale(${s})`} d='M0 0C-27 0 -22 -29 2 -27C7 -65 59 -64 67 -32C99 -45 117 0 86 0Z' fill='white' opacity='.91'/>}
function Tree({x,y,s,p}:{x:number,y:number,s:number,p:number}){
 const t=parks[p]
 return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth='3' strokeLinejoin='round'>
 {p===0?<><path d='M-12 0Q8 -69 -8 -109L3 -109Q26 -59 10 0Z' fill='#c97c4b'/>{range(6).map(i=><path key={i} transform={`translate(0 -100) rotate(${i*53-136})`} d='M0 0Q-37 -54 1 -77Q-4 -55 10 -37L3 -35L14 -29Q20 -9 0 0Z' fill={i%2?t.leaf:'#81dc62'}/>)}<circle cy='-99' r='10' fill='#ed9b46'/></>:p===1?<><path d='M0 0V-104' strokeWidth='13'/><path d='M0 0V-104' stroke='white' strokeWidth='7'/><circle cy='-103' r='45' fill={t.leaf}/><path d='M0 -103C-17 -111 -8 -132 10 -123C47 -103 6 -53 -25 -85Q-47 -111 -18 -140' fill='none' stroke='white' strokeWidth='10'/></>:<><path d='M0 0V-75' strokeWidth='13'/>{[0,-37,-70].map((k,i)=><g key={k} transform={`translate(0 ${k}) scale(${1-i*.14})`}><path d='M-50 -12L0 -95L50 -12Q0 7 -50 -12Z' fill={t.leaf}/><path d='M-35 -37L0 -95L35 -37Q19 -23 6 -40Q-9 -20 -35 -37Z' fill='white'/></g>)}</>}
 </g>
}
function Wheel({p}:{p:number}){
 return <g transform='translate(210 210)' stroke={ink} strokeWidth='4' strokeLinejoin='round'>
 <path d='M-57 139L0 0L57 139H38L0 39L-38 139Z' fill='#f7fbff'/>
 <g className='ww-spin'><circle r='112' fill='none' strokeWidth='12'/><circle r='112' fill='none' stroke='white' strokeWidth='6'/><circle r='87' fill='none' stroke='#fff6d7' strokeWidth='5'/>{range(10).map(i=><g key={i} transform={`rotate(${36*i})`}><path d='M0 0V-112' strokeWidth='3'/><g transform={`translate(0 -112) rotate(${-36*i})`}><g className='ww-unspin'><rect x='-18' y='-5' width='36' height='33' rx='10' fill={colors[i%6]}/><rect x='-14' y='-2' width='28' height='15' rx='5' fill='#e6fbff' strokeWidth='2'/><path d='M-22 0Q0 -26 22 0Z' fill={i%2?parks[p].accent:'#ffcf43'}/></g></g></g>)}</g>
 <circle r='32' fill='#ffda4c'/><Face y={-3}/></g>
}
const slidePaths=['M535 114C598 101 706 132 669 181S467 172 466 228S696 233 681 294Q677 326 593 350','M515 124C422 125 388 180 457 202S635 207 586 260S423 259 411 342']
function Slide({p,rider}:{p:number,rider:number}){
 const t=parks[p]
 return <g stroke={ink} strokeWidth='4' strokeLinejoin='round'>
 {[509,564,638].map(x=><path key={x} d={`M${x} 342V144`} stroke='#5474a2' strokeWidth='12'/>)}
 <path d='M487 108H586V151H487Z' fill='#fcac61'/><path d='M496 112V66H578V112' fill='#665486'/><path d='M478 74L537 31L596 74Z' fill={t.accent}/><path d='M537 34V7L575 17L537 26' fill='#ffe252'/>
 {slidePaths.map((d,i)=><g key={d} fill='none' strokeLinecap='round'><path d={d} strokeWidth='44'/><path d={d} stroke={i?t.accent:t.slide} strokeWidth='36'/><path d={d} transform='translate(0 -7)' stroke='#fff9d6' strokeOpacity='.82' strokeWidth='7'/></g>)}
 {slidePaths.map((path,i)=><g key={i} className='ww-slidingPal'><animateMotion path={path} dur={i?'5.2s':'6.4s'} begin={i?'-2.6s':'-.7s'} repeatCount='indefinite'/><Rider id={i?(rider===1?0:1):rider} y={-15} s={.39} tilt={i?-9:9}/></g>)}
 <path d='M379 355Q338 327 380 333Q348 291 403 325Q425 279 430 332Q470 307 455 351M555 356Q518 332 565 333Q542 296 591 329Q615 293 621 329Q670 310 642 355' fill='white' stroke='#8ce9ff'/></g>
}
function Booth({p}:{p:number}){return <g transform='translate(300 274)' stroke={ink} strokeWidth='4' strokeLinejoin='round'>
 <rect x='5' y='28' width='186' height='109' rx='10' fill='#58457d'/><Toy id={p*2} x={55} y={70} s={.65}/><Toy id={p*2+1} x={137} y={70} s={.65}/>
 <path d='M0 99H196V151H0Z' fill='#ffab48'/><rect x='-8' y='91' width='211' height='16' rx='7' fill='#fff6d9'/>
 {range(7).map(i=><path key={i} d={`M${i*24+14} 0h24l${(i-2)*5} 34q-14 23 -29 0Z`} fill={i%2?'#fff8e8':parks[p].accent}/>)}<rect x='9' y='-12' width='178' height='20' rx='10' fill='#ffd34f'/>{range(8).map(i=><circle key={i} cx={23+i*21} cy='-2' r='5' fill='white' stroke='none'/>)}</g>}
function MapArt({p,rider=0}:{p:number,rider?:number}){
 const t=parks[p]
 return <svg className='ww-art' viewBox='0 0 800 500' width='800' height='500' aria-hidden='true'>
 <circle cx='365' cy='89' r='62' fill='#fff6b2' opacity='.45'/><circle cx='365' cy='89' r='47' fill='#ffe578' stroke='#fff5bf' strokeWidth='6'/><Face x={365} y={88}/>
 <Cloud x={-15} y={97}/><Cloud x={621} y={74} s={1.3}/><Cloud x={279} y={162} s={.8}/>
 <path d='M-400 315Q-50 95 102 287Q240 193 369 292Q540 154 660 284Q775 94 1200 315V343H-400Z' fill={t.hill}/>
 <path d='M-400 317H1200V515H-400Z' fill={t.sea}/>
 {range(33).map(i=><path key={i} d={`M${(i*137)%980-90} ${330+(i*29)%165}q11 7 29 0`} stroke='white' strokeWidth='4' opacity='.6' strokeLinecap='round' fill='none'/>)}
 <ellipse cx='401' cy='383' rx='367' ry='66' fill={t.deep} opacity='.45'/><ellipse cx='401' cy='369' rx='364' ry='69' fill={t.land} stroke='#fff' strokeWidth='8'/>
 <Tree x={111} y={344} s={1.02} p={p}/><Tree x={706} y={342} s={1.05} p={p}/><Wheel p={p}/><Slide p={p} rider={rider}/>
 <ellipse cx='531' cy='358' rx='158' ry='27' fill={t.sea} stroke='white' strokeWidth='5'/><Booth p={p}/>
 <Tree x={35} y={445} s={1.22} p={p}/><Tree x={774} y={454} s={1.25} p={p}/>
 <g className='ww-bob'><ellipse cx='153' cy='464' rx='82' ry='14' fill={t.deep} opacity='.54'/><Rider id={rider} x={154} y={390} s={1.24} tilt={-6}/></g>
 <g transform='translate(654 427) rotate(22)' stroke={ink} strokeWidth='3'><circle r='38' fill='#fff7cf'/><path d='M0 -38Q-32 0 0 38Q34 0 0 -38Z' fill={t.accent}/><path d='M0 -38Q-39 -20 -38 0Q-12 -8 0 -38M0 -38Q39 -20 38 0Q12 -8 0 -38' fill='#56c9fa'/><circle cy='-30' r='9' fill='white'/></g>
 </svg>
}
export function Cover(){return <div className='ww-cover'><div><MapArt p={0}/></div><strong>Water World</strong></div>}

type Screen='pick'|'riders'|'park'|'wheel'|'slide'|'booth'|'pop'|'pairs'|'won'|'bag'|'river'|'fountain'|'bonus'
function Star({x,y,s=1}:{x:number,y:number,s?:number}){
 return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth='3' strokeLinejoin='round'><path d='M0 -34L11 -12L35 -9L18 8L22 32L0 20L-22 32L-18 8L-35 -9L-11 -12Z' fill='#ffda46'/><path d='M-14 -6L-6 -8L0 -21' fill='none' stroke='white' strokeWidth='4' strokeLinecap='round'/><g transform='scale(.48)'><Face/></g></g>
}
function PoolScene({p,rider,river,lane=1,drop=0,target=1,lit=-1}:{p:number,rider:number,river:boolean,lane?:number,drop?:number,target?:number,lit?:number}){
 const t=parks[p]
 return <svg className='ww-poolArt' width='450' height='300' viewBox='0 0 450 300' aria-hidden='true'>
 <rect width='450' height='300' fill={t.sky}/><circle cx='353' cy='45' r='28' fill='#ffeb86'/><Cloud x={30} y={50} s={.65}/><Cloud x={359} y={71} s={.58}/>
 <path d='M0 105Q55 13 140 96Q249 4 330 88Q408 31 450 99V140H0Z' fill={t.hill}/><path d='M0 93Q128 72 225 102Q370 65 450 97V151H0Z' fill={t.land}/>
 <Tree x={25} y={116} s={.62} p={p}/><Tree x={425} y={112} s={.57} p={p}/>
 <path d='M0 120Q110 98 225 119Q330 96 450 120V300H0Z' fill={t.sea} stroke='white' strokeWidth='6'/>
 {range(25).map(i=><path key={i} d={`M${i*73%450} ${134+(i*37+drop*90)%163}q8 6 20 0`} fill='none' stroke='white' strokeWidth='3' strokeLinecap='round' opacity='.58'/>)}
 {river?<><path d='M0 300L152 81H298L450 300Z' fill={t.deep} opacity='.45'/>{[-1,1].map(d=><g key={d}><path d={`M${225+d*75} 81L${225+d*225} 300`} stroke='white' strokeWidth='8'/><path d={`M${225+d*75} 81L${225+d*225} 300`} stroke={t.accent} strokeWidth='7' strokeDasharray='17 17' strokeDashoffset={-drop*68}/><path d={`M${225+d*25} 90L${225+d*75} 300`} stroke='white' strokeWidth='3' strokeDasharray='9 13' opacity='.65'/></g>)}
 <g transform={`translate(${225+(target-1)*(52+drop*68)} ${90+drop*147})`}><ellipse cy='18' rx='29' ry='7' fill={t.deep}/><g className='ww-bob'><Star x={0} y={0} s={.55+drop*.45}/></g></g>
 <g style={{transform:`translate(${225+(lane-1)*120}px, 212px)`,transition:'transform .13s ease-out'}}><ellipse cy='49' rx='61' ry='14' fill={t.deep}/>{[-1,1].map(d=><path key={d} d={`M${d*35} 52q${d*48} -43 ${d*25} 0q${d*42} -14 ${d*18} 9`} fill='white'/>)}<Rider id={rider} s={.91} tilt={lane*6-6}/></g></>:<>{range(3).map(i=>{const on=lit===i;const c=['#ff7693','#ffcf43','#a892ff'][i];return <g key={i} transform={`translate(${85+i*140} ${i===1?193:214})`}>
 <ellipse cy='22' rx='68' ry='20' fill={t.deep}/><ellipse cy='15' rx='62' ry='18' fill='#e8ffff' stroke={ink} strokeWidth='3'/>
 <g className={on?'ww-jet':''} opacity={on?1:.45}><path d={on?'M-16 -26Q-61 -161 -15 -114Q0 -199 16 -116Q62 -158 16 -26Z':'M-16 -26Q-24 -82 -8 -66Q0 -105 9 -67Q32 -83 16 -26Z'} fill={on?'#e3ffff':'#a3faff'} stroke='#37bdec' strokeWidth='4'/>{on&&range(7).map(j=><circle key={j} cx={Math.sin(j*5)*46} cy={-93-j*10} r={4+j%3} fill='white'/>)}</g>
 <g transform={`translate(0 ${on?-22:0})`}><rect x='-45' y='-45' width='90' height='67' rx='30' fill={c} stroke={ink} strokeWidth='4'/><ellipse cy='-44' rx='20' ry='7' fill={t.deep} stroke={ink} strokeWidth='3'/><Face y={-15}/><path d='M-34 -20Q-32 -32 -21 -33' stroke='white' strokeWidth='5' fill='none' strokeLinecap='round'/>{on&&<Star x={0} y={-94} s={.72}/>}</g>
 <circle cy='47' r='19' fill={on?'#fff3a1':'white'} stroke={ink} strokeWidth='3'/><text y='54' textAnchor='middle' fill={ink} fontSize='22' fontWeight='800'>{i+1}</text></g>})}</>}
 </svg>
}
function RiverGame({p,rider,ping,finish}:{p:number,rider:number,ping:(n:number)=>void,finish:()=>void}){
 const [lane,setLane]=useState(1)
 const [target,setTarget]=useState(0)
 const [drop,setDrop]=useState(0)
 const [score,setScore]=useState(0)
 const [running,setRunning]=useState(false)
 const [message,setMessage]=useState('Steer under the smiling stars!')
 const laneRef=useRef(1)
 const sound=useRef(ping);sound.current=ping
 const done=useRef(finish);done.current=finish
 useEffect(()=>{
  if(!running)return
  let frame=0,elapsed=0,last=performance.now(),count=0,goal=0
  const tick=(now:number)=>{
   elapsed+=Math.min(70,now-last);last=now
   const progress=Math.min(1,elapsed/(3000-count*130));setDrop(progress)
   if(progress>=1){
    if(laneRef.current===goal){count++;setScore(count);sound.current(5+count*2);setMessage('Nice catch!');if(count===6){done.current();return}}
    else{setMessage('Almost! Try the next star.');sound.current(-4)}
    goal=(goal+1+Math.floor(Math.random()*2))%3;setTarget(goal);elapsed=0;setDrop(0)
   }
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)
 },[running])
 function steer(i:number){laneRef.current=i;setLane(i);ping(i+1)}
 return <><h2>Star River</h2><p>{message} • {score} / 6</p><div className='ww-pool'><PoolScene p={p} rider={rider} river lane={lane} target={target} drop={drop}/>{running&&<div className='ww-lanes'>{range(3).map(i=><button key={i} aria-label={['Left lane','Middle lane','Right lane'][i]} onClick={()=>steer(i)}/>)}</div>}</div>
 {running?<div className='ww-pads'>{['← Left','Middle','Right →'].map((label,i)=><button key={label} className={'ww-btn '+(lane===i?'ww-yellow':'')} aria-pressed={lane===i} onClick={()=>steer(i)}>{label}</button>)}</div>:<button className='ww-btn ww-yellow' onClick={()=>{setRunning(true);setMessage('Tap a lane to steer!');ping(7)}}>Start floating!</button>}</>
}
function FountainGame({p,rider,ping,finish}:{p:number,rider:number,ping:(n:number)=>void,finish:()=>void}){
 const [sequence,setSequence]=useState<number[]>([])
 const [watch,setWatch]=useState(false)
 const [lit,setLit]=useState(-1)
 const [step,setStep]=useState(0)
 const [hint,setHint]=useState('Watch the fountains, then copy them!')
 const sound=useRef(ping);sound.current=ping
 const flash=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>()=>{if(flash.current!==null)clearTimeout(flash.current)},[])
 useEffect(()=>{
  if(!watch)return
  const timers:ReturnType<typeof setTimeout>[]=[]
  sequence.forEach((n,i)=>{
   timers.push(setTimeout(()=>{setLit(n);sound.current([0,5,9][n])},600+i*900))
   timers.push(setTimeout(()=>setLit(-1),1200+i*900))
  })
  timers.push(setTimeout(()=>{setWatch(false);setHint('Your turn! Tap in the same order.')},500+sequence.length*900))
  return()=>timers.forEach(clearTimeout)
 },[watch,sequence])
 function show(seq:number[],text:string){if(flash.current!==null)clearTimeout(flash.current);setLit(-1);setStep(0);setSequence(seq);setWatch(true);setHint(text)}
 function tap(i:number){
  if(watch||!sequence.length)return
  if(i!==sequence[step]){ping(-5);show(sequence,'Let’s watch that one again!');return}
  ping([0,5,9][i]);setLit(i);if(flash.current!==null)clearTimeout(flash.current);flash.current=setTimeout(()=>setLit(-1),320)
  if(step+1===sequence.length){if(sequence.length===5){finish();return}show([...sequence,Math.floor(Math.random()*3)],'Great! Watch for one more splash.')}else setStep(step+1)
 }
 return <><h2>Fountain Friends</h2><p>{hint}</p><div className='ww-pool'><PoolScene p={p} rider={rider} river={false} lit={lit}/><div className='ww-lanes'>{range(3).map(i=><button key={i} aria-label={`Fountain ${i+1}`} disabled={watch||!sequence.length} onClick={()=>tap(i)}/>)}</div></div>
 {sequence.length?<><div className='ww-notes'>Round {sequence.length-1} / 4 {sequence.map((n,i)=><span key={i} style={{background:i<step?['#ff7693','#ffcf43','#a892ff'][n]:'#fff'}}>{i<step?n+1:'?'}</span>)}</div><button className='ww-btn ww-yellow' disabled={watch} onClick={()=>show(sequence,'Watch closely!')}>Watch again</button></>:<button className='ww-btn ww-yellow' onClick={()=>show([Math.floor(Math.random()*3),Math.floor(Math.random()*3)],'Watch closely!')}>Start the show!</button>}</>
}
function Ride({p,slide,back,rider,change}:{p:number,slide:boolean,back:()=>void,rider:number,change:()=>void}){
 const [time,setTime]=useState(0)
 const [look,setLook]=useState(0)
 const [lap,setLap]=useState(0)
 const t=parks[p]
 useEffect(()=>{let frame=0;const start=performance.now();const tick=(now:number)=>{const v=Math.min(1,(now-start)/(slide?10500:18000));setTime(v);if(v<1)frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[slide,lap])
 const high=Math.sin(time*Math.PI)
 const horizon=slide?165+high*28:115+high*205
 const bend=(z:number)=>400+Math.sin(time*16+z*3)*135*(1-z)-look*65*(1-z)
 const track=(w:number)=>[...range(41).map(i=>i/40),...range(41).map(i=>1-i/40)].map((z,i)=>`${bend(z)+(i<41?-1:1)*(16+z*z*w)},${horizon+z*365}`).join(' ')
 return <div className='ww-ride'><svg viewBox='0 0 800 540' width='800' height='540' preserveAspectRatio='xMidYMid slice' style={{background:t.sky}}>
 <g transform={`translate(${-look*120} ${horizon-180})`}><circle cx='575' cy='80' r='50' fill='#ffe483'/><Cloud x={42} y={80}/><Cloud x={649} y={120}/><Cloud x={300} y={45}/>
 <path d='M-500 180Q-30 -72 192 180Q452 6 567 180Q852 -70 1250 180' fill={t.hill}/><rect x='-500' width='1800' y='180' height='750' fill={t.sea}/>
 {range(40).map(i=><path key={i} d={`M${i*113%1200-200} ${188+i*53%365}h${10+i%4*8}`} stroke='white' strokeOpacity='.65' strokeWidth='4' strokeLinecap='round'/>)}
 {[-1,1].map(d=><g key={d} transform={`translate(${400+d*(205+(slide?time*100:25*Math.cos(time*6)))} ${218+high*33}) scale(.55)`}><ellipse rx='212' ry='46' fill={t.land} stroke='white' strokeWidth='6'/><Tree x={-111} y={0} s={1.1} p={p}/><Tree x={111} y={0} s={1} p={p}/><g transform='translate(-390 -382)'>{d===1?<Booth p={p}/>:<g transform='translate(173 35)'><Wheel p={p}/></g>}</g></g>)}</g>
 {slide?<><polygon points={track(390)} fill={t.slide} stroke={ink} strokeWidth='5'/><polygon points={track(329)} fill='#fff6bf'/><polygon points={track(302)} fill={t.deep}/><polygon points={track(260)} fill='#58e4ff'/>{range(13).map(i=>{const z=(i/13+time*4)%1;return <path key={i} d={`M${bend(z)-z*z*231} ${horizon+z*365}q${z*z*231} ${z*30} ${z*z*462} 0`} stroke='white' strokeWidth={z*8} fill='none' opacity='.7'/>})}{[.24,.5].map((base,i)=>{const z=base+.035*Math.sin(time*19+i)+Math.max(0,time-.88)*.55;const x=bend(z)+Math.sin(time*16+z*3)*z*20;const y=horizon+z*365+Math.sin(time*45+i)*4;const size=i?1.18:.52;return <g key={i} transform={`translate(${x} ${y}) scale(${size})`}><ellipse cy='58' rx='74' ry='14' fill={t.deep} opacity='.45'/>{range(12).map(j=><circle key={j} cx={(j%2?1:-1)*(52+(j*7+time*165)%36)} cy={52-Math.abs(Math.sin(time*36+j))*28} r={3+j%5} fill='white' opacity='.85'/>)}<Rider id={i?rider:rider===1?0:1} tilt={Math.cos(time*16+z*3)*12}/></g>})}{time>.88&&range(24).map(i=><circle key={i} cx={400+Math.sin(i*12)*360} cy={545-(time-.88)*(1700+i%5*540)} r={10+i%6*5} fill='white' opacity='.85'/>)}</>:<><path d='M22 520V117Q22 16 124 16H676Q778 16 778 117V520' fill='none' stroke={ink} strokeWidth='55'/><path d='M22 520V117Q22 16 124 16H676Q778 16 778 117V520' fill='none' stroke={t.accent} strokeWidth='43'/><rect y='400' width='800' height='160' fill={t.accent} stroke={ink} strokeWidth='7'/><Rider id={rider} x={400} y={350} s={1.65} tilt={-5}/><rect y='453' width='800' height='31' rx='12' fill='#fff5d6' stroke={ink} strokeWidth='6'/></>}
 </svg><div className='ww-rideTitle'>{time===1?(slide?'Splashdown!':'Back at the dock!'):slide?`${riders[rider].name}’s Super Slide`:'Sky Wheel'}<progress value={time} max={1}/></div>
 <div className='ww-row ww-rideBar'>{time<1?<><button className='ww-btn' onClick={()=>setLook(Math.max(-1,look-1))} disabled={look===-1}>← Look</button><button className='ww-btn ww-yellow' onClick={back}>Park</button><button className='ww-btn' onClick={()=>setLook(Math.min(1,look+1))} disabled={look===1}>Look →</button></>:<><button className='ww-btn' onClick={()=>{setTime(0);setLook(0);setLap(lap+1)}}>Ride again</button><button className='ww-btn' onClick={change}>Switch rider</button><button className='ww-btn ww-yellow' onClick={back}>Park</button></>}</div></div>
}
function shuffle(){const a=[0,1,2,3,0,1,2,3];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function Game(props:GameControls){
 const [p,setP]=useState(0)
 const [screen,setScreen]=useState<Screen>('pick')
 const [rider,setRider]=useState(0)
 const [riderNext,setRiderNext]=useState<'park'|'slide'|'wheel'>('park')
 const [riderBack,setRiderBack]=useState<'pick'|'park'>('pick')
 const [money,setMoney]=useState(40)
 const [lastBonus,setLastBonus]=useState<'river'|'fountain'>('river')
 function bonus(game:'river'|'fountain'){setLastBonus(game);setMoney(m=>m+5);setScreen('bonus');ping(17)}
 const [toys,setToys]=useState<number[]>([])
 const [hits,setHits]=useState<number[]>([])
 const [open,setOpen]=useState<number[]>([])
 const [deck,setDeck]=useState(shuffle)
 const [reset,setReset]=useState(false)
 const [origin,setOrigin]=useState<Screen>('park')
 const audio=useRef<AudioContext|null>(null)
 const t=parks[p]
 useEffect(()=>()=>{void audio.current?.close();audio.current=null},[])
 function ping(n=0){if(props.muted||typeof AudioContext==='undefined')return;try{const a=audio.current??(audio.current=new AudioContext());if(a.state==='suspended')void a.resume();const o=a.createOscillator(),g=a.createGain();o.frequency.value=370*Math.pow(2,n/12);o.type='sine';g.gain.setValueAtTime(.09,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.25);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.26)}catch{return}}
 useEffect(()=>{if(open.length===2){const timer=setTimeout(()=>setOpen([]),850);return()=>clearTimeout(timer)}},[open])
 const go=(s:Screen)=>{ping(3);setScreen(s);setReset(false)}
 function chooseRider(next:'park'|'slide'|'wheel'){
  setRiderNext(next);setRiderBack(screen==='pick'?'pick':'park');go('riders')
 }
 function play(s:'pop'|'pairs'){if(money<5)return;setMoney(money-5);setHits([]);setOpen([]);setDeck(shuffle());go(s)}
 function win(id:number){setToys([...toys,id]);setScreen('won');ping(17)}
 function flip(i:number){if(open.length===2||open.includes(i)||hits.includes(i))return;ping(i);if(!open.length){setOpen([i]);return}if(deck[open[0]]===deck[i]){const next=[...hits,open[0],i];setHits(next);setOpen([]);if(next.length===8)win(p*2+1)}else setOpen([...open,i])}
 const map=screen==='pick'||screen==='park'
 const riding=screen==='slide'||screen==='wheel'
 const prize=toys[toys.length-1]??0
 return <main className='ww-root' style={{background:`linear-gradient(${t.sky} 0%,${t.sky} 50%,${t.sea} 62%,${t.deep})`}}>
 <header className='ww-header'><a href='#hub' aria-label='Home' className='circle'><svg viewBox='0 0 32 32' width='30' height='30'><path d='M3 15L16 4L29 15M7 13V28H13V19H19V28H25V13' fill='none' stroke='currentColor' strokeWidth='3.5' strokeLinecap='round' strokeLinejoin='round'/></svg></a><div className='ww-wallet'><span>$</span>${money}</div>{!riding&&screen!=='pop'&&screen!=='pairs'&&screen!=='river'&&screen!=='fountain'&&screen!=='bag'&&<button className='ww-wallet' onClick={()=>{setOrigin(screen);go('bag')}} aria-label={`My plushies, ${toys.length}`}><svg width='36' height='36' viewBox='-55 -54 110 132'><Toy id={2}/></svg>{toys.length}</button>}<div className='ww-space'/><SoundButton {...props}/></header>
 {riding?<Ride p={p} rider={rider} slide={screen==='slide'} back={()=>go('park')} change={()=>chooseRider(screen==='slide'?'slide':'wheel')}/>:<>
 <div className={'ww-world '+(map?'':'ww-blur')}>
 <div className='ww-top'><h1>{screen==='pick'?'Water World':t.name}</h1><div className='ww-sub'>{screen==='pick'?'Pick a park to explore!':'Tap a ride or visit the games!'}</div></div>
 <div className='ww-map' key={p}><MapArt p={p} rider={rider}/>{screen==='park'&&<><button className='ww-pin' style={{left:'26%',top:'29%'}} onClick={()=>go('wheel')}>Sky Wheel<small>FREE</small></button><button className='ww-pin' style={{left:'72%',top:'35%'}} onClick={()=>go('slide')}>Super Slide<small>FREE</small></button><button className='ww-pin ww-gamepin' style={{left:'49%',top:'75%'}} onClick={()=>go('booth')}>Games<small>4 TO PLAY</small></button></>}</div>
 {screen==='pick'?<div className='ww-bottom'><div className='ww-row'><button aria-label='Previous park' className='ww-btn ww-arrow' onClick={()=>{setP((p+2)%3);ping()}}>‹</button><div className='ww-name'>{t.name}<div>{parks.map((park,i)=><i key={park.name} className={i===p?'ww-current':''}/>)}</div></div><button aria-label='Next park' className='ww-btn ww-arrow' onClick={()=>{setP((p+1)%3);ping()}}>›</button></div><button className='ww-btn ww-yellow ww-enter' onClick={()=>chooseRider('park')}>Pick your rider →</button></div>:screen==='park'?<div className='ww-row ww-bottom ww-parkBar'><button className='ww-btn' onClick={()=>go('pick')}>← Parks</button><button className='ww-btn ww-switch' onClick={()=>chooseRider('park')} aria-label={`Switch rider, now ${riders[rider].name}`}><svg width='40' height='40' viewBox='-66 -56 132 126'><Rider id={rider}/></svg>Switch rider</button><button className='ww-btn ww-yellow' onClick={()=>go('booth')}>Play games!</button></div>:null}
 </div>
 {!map&&<div className='ww-overlay'><section className='ww-panel' aria-live='polite'>
 {screen==='riders'&&<><h2>Pick your rider!</h2><p>Tap a friend to {riderNext==='park'?'enter the park':riderNext==='slide'?'zoom down the slide':'ride the wheel'}!</p><div className='ww-riders'>{riders.map((person,i)=><button key={person.name} className='ww-riderCard' aria-pressed={rider===i} onClick={()=>{setRider(i);go(riderNext)}}><svg width='110' height='112' viewBox='-70 -61 140 136' aria-hidden='true'><ellipse cy='59' rx='58' ry='9' fill='#3889bd' opacity='.25'/><g className='ww-bob' style={{animationDelay:`-${i*.38}s`}}><Rider id={i} tilt={i%2?5:-5}/></g></svg><b>{person.name}</b></button>)}</div><button className='ww-btn' onClick={()=>go(riderBack)}>← Back</button></>}
 {screen==='booth'&&<><h2>Prize Pier</h2><p>Earn $5 in the pool or win a plush!</p><div className='ww-choices ww-pier'>{(['river','fountain'] as const).map((s,i)=><button key={s} className='ww-choice ww-poolChoice' onClick={()=>go(s)}><div className='ww-preview'><PoolScene p={p} rider={rider} river={!i} target={0} drop={.45} lit={1}/></div><b>{i?'Fountain Friends':'Star River'}</b><span>{i?'Copy the splashes':'Catch 6 stars'}</span><strong>Free • Earn $5</strong></button>)}{(['pop','pairs'] as const).map((s,i)=><button key={s} className='ww-choice' disabled={money<5} onClick={()=>play(s)}><svg viewBox='-65 -80 130 160' width='130' height='160'><Toy id={p*2+i}/></svg><b>{i?'Plush Pairs':'Balloon Pop'}</b><span>{i?'Find 4 matches':'Pop 6 balloons'}</span><strong>{money>=5?'Play • $5':'$5'}</strong></button>)}</div><button className='ww-btn' onClick={()=>go('park')}>← Back to park</button>{money<5&&<button className='ww-btn ww-yellow' onClick={()=>{setOrigin('booth');go('bag')}}>My plushies</button>}</>}
 {screen==='river'&&<><RiverGame p={p} rider={rider} ping={ping} finish={()=>bonus('river')}/><button className='ww-btn' onClick={()=>go('booth')}>← Games</button></>}
 {screen==='fountain'&&<><FountainGame p={p} rider={rider} ping={ping} finish={()=>bonus('fountain')}/><button className='ww-btn' onClick={()=>go('booth')}>← Games</button></>}
 {screen==='bonus'&&<><h2>{lastBonus==='river'?'Star catcher!':'Splash superstar!'}</h2><div className='ww-prize'><svg width='330' height='250' viewBox='-150 -125 300 250'>{range(16).map(i=><path key={i} transform={`rotate(${i*22.5})`} d='M0 -98V-111' stroke={colors[i%6]} strokeWidth='7' strokeLinecap='round'/>)}<circle r='86' fill='#ffda46' stroke={ink} strokeWidth='4'/><circle r='75' fill='#ffed8e' stroke='#f2a42a' strokeWidth='5'/><Rider id={rider} y={-19} s={1.08}/><Star x={-74} y={-51} s={.72}/><Star x={74} y={-51} s={.72}/><rect x='-68' y='39' width='136' height='53' rx='24' fill='#fffbea' stroke={ink} strokeWidth='4'/><text y='78' fontSize='37' fontWeight='900' fill={ink} textAnchor='middle'>+$5</text></svg></div><p>You earned $5! Try a plush game at Prize Pier.</p><div className='ww-row'><button className='ww-btn' onClick={()=>go(lastBonus)}>Play again</button><button className='ww-btn ww-yellow' onClick={()=>go('booth')}>More games</button></div></>}
 {screen==='pop'&&<><h2>Balloon Pop</h2><p>Tap every balloon! • {hits.length} / 6</p><div className='ww-balloons'>{range(6).map(i=><button key={i} aria-label={`Pop balloon ${i+1}`} disabled={hits.includes(i)} style={{animationDelay:`-${i*.47}s`,animationDuration:`${2.1+i*.23}s`}} onClick={()=>{ping(hits.length*2);setHits([...hits,i]);if(hits.length===5)win(p*2)}}><svg viewBox='-53 -60 106 151' width='106' height='151'>{hits.includes(i)?<g className='ww-burst'>{range(8).map(j=><path key={j} transform={`rotate(${j*45})`} d='M0 -18V-42' stroke={colors[i]} strokeWidth='8' strokeLinecap='round'/>)}</g>:<><path d='M0 35Q-14 53 0 65T0 88' stroke={ink} strokeWidth='2' fill='none'/><path d='M0 33L-8 48H8Z' fill={colors[i]} stroke={ink} strokeWidth='3'/><ellipse cy='-6' rx='41' ry='47' fill={colors[i]} stroke={ink} strokeWidth='3'/><Face/><path d='M-26 -24Q-21 -35 -9 -37' stroke='white' strokeWidth='7' strokeLinecap='round' fill='none'/></>}</svg></button>)}</div></>}
 {screen==='pairs'&&<><h2>Plush Pairs</h2><p>Turn over two matching pals! • {hits.length/2} / 4</p><div className='ww-cards'>{deck.map((id,i)=><button key={i} aria-label={open.includes(i)||hits.includes(i)?names[id]:`Turn card ${i+1}`} className={hits.includes(i)?'ww-match':''} onClick={()=>flip(i)}>{open.includes(i)||hits.includes(i)?<svg width='110' height='155' viewBox='-55 -80 110 155'><Toy id={id}/></svg>:'?'}</button>)}</div></>}
 {screen==='won'&&<><h2>Big plush won!</h2><div className='ww-prize'><svg viewBox='-100 -90 200 180' width='330' height='300'>{range(20).map(i=><path key={i} transform={`rotate(${i*18})`} d='M0 -74V-82' stroke={colors[i%6]} strokeWidth='6' strokeLinecap='round'/>)}<Toy id={prize}/></svg></div><h3>{names[prize]}</h3><p>Added to your plush collection!</p><div className='ww-row'><button className='ww-btn' onClick={()=>go('park')}>Back to park</button><button className='ww-btn ww-yellow' onClick={()=>go('booth')}>More games</button></div></>}
 {screen==='bag'&&<><h2>My plushies</h2><p>{new Set(toys).size} / 6 pals collected • {toys.length} plushies</p><div className='ww-shelf'>{names.map((name,i)=>{const count=toys.filter(id=>id===i).length;return <div key={name}><svg width='110' height='155' viewBox='-55 -80 110 155' style={{opacity:count?1:.28}}><Toy id={i}/></svg><b>{name}{count?` ×${count}`:''}</b><small>{parks[Math.floor(i/2)].name}</small></div>})}</div>{reset?<><p>Start over with $40 and an empty collection?</p><div className='ww-row'><button className='ww-btn' onClick={()=>setReset(false)}>Cancel</button><button className='ww-btn ww-yellow' onClick={()=>{setMoney(40);setToys([]);setP(0);go('pick')}}>Start over</button></div></>:<div className='ww-row'><button className='ww-btn' onClick={()=>go(origin)}>← Back</button><button className='ww-btn ww-yellow' onClick={()=>setReset(true)}>New visit</button></div>}</>}
 </section></div>}
 </>}
 </main>
}
