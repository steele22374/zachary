import {lazy,Suspense} from 'react'
import type {GameControls,GameEntry} from '../../shared/types'
import {Doll} from './Art'
import {person} from './model'
const Player=lazy(()=>import('./Game'))
function Cover(){
 return <svg viewBox="0 0 424 200" style={{display:'block',width:'100%',background:'#134d53'}} aria-hidden="true">
  <path fill="#d3f6ed" d="M0 162Q215 124 424 158V200H0Z"/>
  {[22,95,141,220,322,382,290].map((x,i)=><text key={x} x={x} y={i%2?45:24} fontSize="22" fill="white">❄</text>)}
  <text x="120" y="163" fontSize="160">🎄</text>
  <svg x="20" y="6" style={{width:137}} height="185"><Doll p={{...person(0),extra:2}}/></svg>
  <svg x="267" y="6" style={{width:137}} height="185"><Doll p={person(1)}/></svg>
  <text x="160" y="186" fontSize="85">🎁</text>
 </svg>
}
function Game(props:GameControls){return <Suspense fallback={<div style={{background:'#185854',height:'100dvh'}}/>}><Player {...props}/></Suspense>}
export const santaTime:GameEntry={id:'santa-time',title:'Santa Time',creator:'Becca & Rose',players:'1 player',Game,Cover}
