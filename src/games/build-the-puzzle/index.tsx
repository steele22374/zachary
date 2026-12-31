import {lazy,Suspense} from 'react'
import type {GameControls,GameEntry} from '../../shared/types'
import {shape} from './puzzle'
import dog from './photos/thumb0.jpg?inline'
import kitten from './photos/thumb1.jpg?inline'
import panda from './photos/thumb4.jpg?inline'
const thumbs:Record<number,string>={0:dog,1:kitten,4:panda}
const Puzzle=lazy(()=>import('./Game'))
function Game(props:GameControls){
 return <Suspense fallback={<div style={{height:'100dvh',background:'#fff7e3'}}/>}><Puzzle {...props}/></Suspense>
}
function Cover(){
 return <svg viewBox="0 0 424 200" style={{width:'100%',display:'block',background:'#51cfbf'}} aria-hidden="true">
  {[[1,15,-8],[4,211,9],[0,110,-2]].map(([id,x,r])=><g key={id} transform={`translate(${x} 0) rotate(${r} 100 100)`}>
   <rect x="-5" y="-5" width="210" height="210" rx="9" fill="ivory"/>
   <image xlinkHref={thumbs[id]} width="200" height="200"/>
   {[0,1,2,3].map(i=><path key={i} d={shape(i,2)} stroke="#fff" strokeWidth="2" fill="none"/>)}
  </g>)}
 </svg>
}
export const buildThePuzzle:GameEntry={id:'build-the-puzzle',creator:'Becca',title:'Build the Puzzle',players:'1 player',Cover,Game}
