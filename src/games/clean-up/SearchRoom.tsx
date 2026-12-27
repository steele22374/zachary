import {useState} from 'react'
import {note} from '../../shared/audio'
import {shuffled} from './chores'

const laundry=['👕','🧦','👖','🧴','▶️']
const bedding=['🛏️','🟪','☁️','🧸']
const garden=['🌰','🪏','💧','☀️','🦋']
const places=[[17,23],[78,17],[16,82],[81,79],[46,89]]

export function SearchRoom({wash,water,complete}:{wash:boolean,water:boolean,complete:()=>void}){
  const steps=wash?laundry:water?garden:bedding
  const [spots]=useState(()=>shuffled(places))
  const [step,setStep]=useState(0)
  const [miss,setMiss]=useState(-1)
  const finished=step===steps.length
  function take(i:number){
    if(i!==step){setMiss(i);note(340,200,.14);return}
    note(380+step*80,840+step*110,.24)
    setStep(step+1)
    setMiss(-1)
    if(i+1===steps.length)complete()
  }
  return <>
    <p className="cu-order">🔍 {steps.map((icon,i)=><span key={i} aria-current={i===step}>{i<step?'✅':icon}</span>)}</p>
    <div className="cu-room">
      <svg viewBox="0 0 400 320" stroke="#56354a" strokeWidth="4" strokeLinejoin="round" aria-hidden="true">
        <path d="M0 0H400V320H0Z" fill={wash?'#c4baff':water?'#b7efc3':'#ffbed5'}/>
        <path d="M0 207H400V320H0" fill="#ffcc96"/>
        <path d="M0 239H400M0 282H400M60 207L16 320M340 207L384 320M200 207V320" stroke="#e9a574"/>
        <rect x="148" y="12" width="104" height="90" rx="10" fill="#9ae9ff"/>
        <circle cx="216" cy="38" r="15" stroke="none" fill="#fff37a"/>
        <path d="M150 80Q170 54 201 80T250 72V98H150Z" fill="#7cce95" stroke="none"/>
        <path d="M200 14V100M150 57H250" stroke="#fff"/>
        <path d="M23 112H116V125H23ZM278 99H375V112H278Z" fill="#ffedca"/>
        <ellipse cx="200" cy="235" rx="135" ry="28" fill="#fff0ad"/>
        {wash?<g>
          <rect x="125" y="86" width="150" height="158" rx="15" fill="white"/>
          <rect x="136" y="96" width="72" height="16" rx="5" fill="#8cd5fd"/>
          <circle cx="245" cy="104" r="10" fill={finished?'#65da90':'#ff748c'}/>
          <circle cx="200" cy="176" r="54" fill="#cab7ed"/>
          <circle cx="200" cy="176" r="44" fill="#8adefe"/>
          <g className={finished?'cu-spin':''}>{steps.slice(0,Math.min(4,step)).map((s,i)=>
            <text key={i} x={164+i%2*34} y={173+Math.floor(i/2)*32} fontSize="29" stroke="none">{i===3?'🫧':s}</text>)}</g>
        </g>:water?<g>
          <path d="M132 182H268L250 240H150Z" fill="#ff8967"/>
          <rect x="123" y="163" width="154" height="24" rx="10" fill="#ffac67"/>
          {step>0&&<text key={step} x="200" y="166" textAnchor="middle" fontSize={36+step*12} stroke="none">
            {['','🌰','🌱','🌿','🌷','🌻'][step]}</text>}
          {finished&&<text x="246" y="95" fontSize="44" stroke="none">🦋</text>}
        </g>:<g>
          <rect x="61" y="130" width="42" height="109" rx="15" fill="#d57a53"/>
          <rect x="81" y="183" width="248" height="54" rx="10" fill="#e7996c"/>
          {step>=1&&<rect x="82" y="162" width="247" height="42" rx="13" fill="white"/>}
          {step>=2&&<path d="M145 160H312Q333 160 333 181V214H145Z" fill="#ad8bf7"/>}
          {step>=3&&<rect x="85" y="136" width="69" height="28" rx="14" fill="#fff6db"/>}
          {finished&&<text x="167" y="161" fontSize="62" stroke="none">🧸</text>}
        </g>}
      </svg>
      {steps.map((icon,i)=>{
        if(i<step)return null
        const [x,y]=wash&&i===4?[62,33]:spots[i]
        return <button key={icon} style={{left:x+'%',top:y+'%'}} className={miss===i?'cu-wiggle':i===step?'cu-find':''}
          onAnimationEnd={()=>{if(miss===i)setMiss(-1)}} onClick={()=>take(i)}>{icon}</button>
      })}
    </div>
    <b>{finished?'✨':'👆 Find '+steps[step]}</b>
  </>
}
