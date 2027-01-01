import {lazy,Suspense} from 'react'
import type {GameControls,GameEntry} from '../../shared/types'
import {Mouse,Cheese} from './Art'

function Cover(){
  return <svg viewBox="0 0 424 200" aria-hidden="true" style={{width:'100%',display:'block',background:'#144b51'}}>
    <path d="M0 36H88V0M0 148H40V200M168 0V59H256V0M370 0V60H424M172 200V148H238V105H318V158H424" stroke="#55bda1" strokeWidth="22" fill="none" strokeLinejoin="round"/>
    <g transform="translate(37 6) scale(1.87)"><Mouse/></g>
    <g transform="translate(274 34) rotate(9 50 50) scale(1.27)"><Cheese/></g>
    {[226,248,270].map((x,i)=><circle key={x} cx={x} cy={111-i*6} r="5" fill="#ffdf65"/>)}
  </svg>
}
const Player=lazy(()=>import('./Game'))
function Game(props:GameControls){
  return <Suspense fallback={<div style={{height:'100dvh',background:'#123e48'}}/>}><Player {...props}/></Suspense>
}
export const mazeBaze:GameEntry={id:'maze-baze',title:'Maze Baze',creator:'Becca',players:'1 player',Cover,Game}
