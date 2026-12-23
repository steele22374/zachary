import { award, goal, judge, moves, nextMove, starter } from './dance.ts'

export function costume(player:number){
  return {character:0,skin:player?3:1,hair:player?0:1,style:player,dress:player,skirt:0,accessory:0}
}
type Look=ReturnType<typeof costume>
type Tap={pose:number,mark:number,score:number}
export function opening(){
  return {looks:[costume(0),costume(1)],labels:['',''],ready:[false,false],
    cue:nextMove(-1),round:1,stars:[0,0],turn:0,taps:[null,null] as (Tap|null)[],again:[false,false]}
}
export type Ballet=ReturnType<typeof opening>
export type Action={kind:'dress',label:string,look:Look}|{kind:'dance',pose:number,mark:number}|{kind:'next'}
export const dancer=(s:Ballet)=>starter(s.round)^s.turn

// Both screens use the same choreography. Only a move and the locally frozen
// meter position cross the network. The server judges and awards stars.
export function perform(s:Ballet,side:number,a:Action,local=false):Ballet|null{
  if(a?.kind==='dress'){
    if(typeof a.label!=='string'||a.label.length>12||!a.look)return null
    const {character,skin,hair,style,dress,skirt,accessory}=a.look
    if([character,skin,hair,style,dress,skirt,accessory].some((v,i)=>!Number.isInteger(v)||v<0||v>=[2,6,6,4,6,4,4][i]))return null
    const labels=[...s.labels],looks=[...s.looks],ready=[...s.ready]
    labels[side]=a.label.trim()
    looks[side]={character,skin,hair,style,dress,skirt,accessory}
    ready[side]=true
    return {...s,labels,looks,ready}
  }
  if(!s.ready.every(Boolean))return null
  const player=dancer(s)
  if(a?.kind==='dance'&&side===player&&!s.taps[player]){
    const {pose,mark}=a
    if(!Number.isInteger(pose)||pose<0||pose>=moves.length||!Number.isFinite(mark)||mark<0||mark>100)return null
    const taps=[...s.taps]
    taps[player]={pose,mark,score:judge(pose,s.cue,mark)}
    return {...s,taps,stars:s.turn?award(s.stars,taps.map(t=>t?.score??0)):s.stars}
  }
  const tap=s.taps[player]
  if(a?.kind!=='next'||!tap)return null
  if(s.stars.includes(goal)){
    if(s.again[side])return null
    const again=[...s.again]
    again[side]=true
    if(!local&&!again.every(Boolean))return {...s,again}
    return {...opening(),ready:s.ready,labels:s.labels,looks:s.looks}
  }
  // The next dancer starts their own meter, even on consecutive turns.
  if(side!==(s.turn?player:1-player))return null
  const cue=nextMove(s.cue,tap.pose)
  return s.turn?{...s,cue,round:s.round+1,taps:[null,null],turn:0}:{...s,cue,turn:1}
}
