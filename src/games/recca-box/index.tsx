import {lazy,Suspense} from 'react'
import type {GameControls,GameEntry} from '../../shared/types'
import {Buddy} from './Buddy'

const Player=lazy(()=>import('./Game'))
function Game(props:GameControls){
 return <Suspense fallback={<div style={{height:'100dvh',background:'#211e59'}}/>}><Player {...props}/></Suspense>
}
function Cover(){
 return <svg viewBox="0 0 424 200" style={{display:'block',width:'100%',background:'#342570'}} aria-hidden="true">
  <path fill="#7862d7" d="M0 178Q200 -90 424 127V200H0Z"/>
  <rect fill="#e78560" y="168" width="424" height="38"/>
  <rect fill="#ffc867" y="164" width="424" height="12"/>
  {[1,4,0].map((i,k)=><g key={i} transform={`translate(${[12,252,120][k]} ${[23,31,2][k]})`}>
    <g transform={k===2?"scale(.9)":"scale(.74)"}><Buddy index={i}/></g>
  </g>)}
  {[22,137,280,397].map((x,j)=><path key={j} transform={`translate(${x} ${[31,48,75,120][j]})`} d="M0 -16Q2 -2 12 0Q2 3 0 16Q-2 3 -12 0Q-2 -2 0 -16" fill="#fff194"/>)}
 </svg>
}
export const reccaBox:GameEntry={id:'recca-box',creator:'Rose & Becca',title:'Recca Box',players:'1 player',Cover,Game}
