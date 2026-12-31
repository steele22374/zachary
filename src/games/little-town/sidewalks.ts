import {size,type World} from './town.ts'

type Point={x:number,z:number,y:number}
type Node=Point&{edges:Node[]}
export type Walk={points:Point[],length:number,distances:number[]}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)

// The renderer and the pedestrian graph must agree on every painted stripe.
// N/E/S/W bits are stop lines on a junction. A straight road crosses at its center.
export function crossings(links:number,n:number,override?:boolean){
  const junction=[7,11,13,14,15].includes(links)
  const vertical=!!(links&5)
  const regular=(links===5||links===10)&&(vertical?Math.floor(n/size):n%size)%6===0
  const enabled=override??(junction||regular)
  return {arms:enabled&&junction?links:0,middle:enabled&&!junction,vertical}
}

function connect(a:Node,b:Node){
  a.edges.push(b)
  b.edges.push(a)
}
function line(points:Point[]):Walk{
  let length=0
  const distances=points.map((p,i)=>i?length+=distance(points[i-1],p):0)
  return {points,length,distances}
}

export function along(w:Walk,offset:number){
  const {points,distances}=w
  let i=1
  while(i<points.length-1&&distances[i]<offset)i++
  const a=points[i-1],b=points[i]??a
  const t=Math.max(0,Math.min(1,(offset-distances[i-1])/(distances[i]-distances[i-1]||1)))
  return {x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z),y:a.y+t*(b.y-a.y),yaw:Math.atan2(b.x-a.x,b.z-a.z)}
}

export function sidewalks(world:World,walks:number[]){
  // Clockwise from NW. Only connect opposing curbs at a crosswalk.
  const rings=new Map<number,Node[]>()
  for(const n of walks){
    const kind=world.tiles[n]?.kind
    const r=kind==='Road'?.425:kind==='Bridge'?.32:.15
    const y=kind==='Bridge'?.1:kind?.025:.004
    rings.set(n,[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([x,z])=>({
      x:n%size+x*r,z:Math.floor(n/size)+z*r,y,edges:[]
    })))
  }
  for(const [n,p] of rings){
    const tile=world.tiles[n]
    const adjacent=[n-size,n%size<size-1?n+1:-1,n+size,n%size?n-1:-1]
    const links=adjacent.reduce((v,m,i)=>rings.has(m)?v|(1<<i):v,0)
    const {arms,middle,vertical}=crossings(links,n,tile?.crossing)
    for(let i=0;i<4;i++){
      const next=rings.get(adjacent[i])
      const a=i*2,b=(a+2)%8
      if(!next||tile?.kind==='Path'||!tile||arms&(1<<i)){
        connect(p[a],p[a+1]);connect(p[a+1],p[b])
      }
      if(next&&i<2){
        connect(p[a],next[(a+6)%8])
        connect(p[b],next[(a+4)%8])
      }
    }
    if(tile?.kind==='Road'&&middle){
      const i=vertical?3:1
      connect(p[i],p[i+4])
      // On bends a midpoint may itself be in a traffic lane.
      for(const j of [i,i+4])if(p[j].edges.length===1){
        connect(p[j],p[j-1]);connect(p[j],p[(j+1)%8])
      }
    }
  }
  function nearest(n:number,point:Point){
    const nodes=rings.get(n)?.filter(p=>p.edges.length)
    return nodes?.reduce((a,b)=>distance(a,point)<distance(b,point)?a:b)
  }
  function route(start:number,end:number,from:Point,to:Point){
    if(distance(from,to)<.001)return line([to])
    const a=nearest(start,from),b=nearest(end,to)
    if(!a||!b)return line([from])
    const queue=[a],prev=new Map<Node,Node|null>([[a,null]])
    let closest=a
    for(let i=0;i<queue.length;i++){
      const p=queue[i]
      if(distance(p,to)<distance(closest,to))closest=p
      if(p===b){closest=p;break}
      for(const q of p.edges)if(!prev.has(q)){
        prev.set(q,p);queue.push(q)
      }
    }
    const path:Point[]=[]
    if(closest===b&&distance(to,b)>.001)path.push(to)
    for(let node:Node|null=closest;node;node=prev.get(node)??null)path.push(node)
    if(distance(from,a)>.001)path.push(from)
    return line(path.reverse())
  }
  return route
}
