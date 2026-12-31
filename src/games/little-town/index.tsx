import {lazy,Suspense} from 'react'
import type {GameControls,GameEntry} from '../../shared/types'
import {Cover} from './Cover'
const Town=lazy(()=>import('./Game'))
function Game(props:GameControls){
 return <Suspense fallback={<div style={{background:'#d7f9ef',height:'100dvh',display:'grid',placeItems:'center'}}>Opening Little Town…</div>}><Town {...props}/></Suspense>
}
export const littleTown:GameEntry={id:'little-town',creator:'Becca',title:'Little Town',players:'Family',Cover,Game}
