import * as T from 'three'
import type {Tile,Kind} from './town.ts'

export type Action='Slide'|'Swing'|'Bench'|'Chair'|'Sofa'|'Bed'
export type Ride='Slide'|'Swing'|'Bench'
export function equipment(kind:Kind):Ride|undefined{
  if(kind==='Playground')return 'Slide'
  if(kind==='Swing')return 'Swing'
  if(kind==='Bench'||kind==='Park'||kind==='Bus Stop')return 'Bench'
}
const half=Math.PI/2
const smooth=(n:number)=>T.MathUtils.smoothstep(n,0,1)
const axis=new T.Vector3(0,1,0)
export function pose(body:T.Object3D,sit=0,arms=0,stride=0){
  for(const d of [-1,1]){
    body.getObjectByName('leg'+d)!.rotation.x=-sit*half+stride*d
    body.getObjectByName('arm'+d)!.rotation.set(-sit*.55-stride*d,0,d*arms)
  }
}
export function swingAngle(seconds:number){
  return .79*Math.sin(seconds*3.4)*smooth(seconds/1.1)
}

// Work in the lot's local coordinates so the ladder, seat and rider turn together.
export function ride(body:T.Object3D,tile:Tile,action:Ride,seconds:number,origin:T.Vector3){
  const yaw=tile.rotation*half
  let x=0,y=0,z=0,scale=1,pitch=0,turn=0,sit=1,arms=0,stride=0
  if(action==='Bench'){
    z=tile.kind==='Park'?.241:tile.kind==='Bus Stop'?.055:0
    z+=.028
    y=.15
    pitch=-.04+.035*Math.sin(seconds*2)
  }else if(action==='Swing'){
    const small=tile.kind==='Playground'
    const k=small?.49:1
    scale=k*1.02
    x=small?-.281:0
    pitch=swingAngle(seconds)
    y=k*(.674-.49*Math.cos(pitch))
    z=(small?.056:0)-k*.49*Math.sin(pitch)
    arms=.84
    sit=.83+.14*Math.cos(seconds*3.4)
  }else{
    const t=seconds%5
    scale=.87
    x=.198
    if(t<1.65){
      // Climb the four rungs, then turn to face downhill.
      const climb=t/1.65
      z=-.314
      y=.412*climb
      sit=0
      stride=.54*Math.sin(climb*Math.PI*8)
      arms=2.35
    }else if(t<2.25){
      const f=smooth((t-1.65)/.6)
      sit=f
      arms=2.35
      y=.412+.09*Math.sin(f*Math.PI)-.038*f
      z=-.314+.108*f
    }else if(t<3.25){
      const f=(t-2.25)**2
      z=-.206+.513*f
      y=.374-.365*f
      pitch=-.28
      arms=2.45
    }else{
      const f=(t-3.25)/1.75
      const stand=smooth(f*6)
      sit=1-stand
      arms=2.45*sit
      stride=.56*Math.sin(f*8*Math.PI)*stand
      x+=.218*Math.sin(Math.PI*f)
      z=.307-.621*smooth(f)
      y=.012*Math.abs(stride)
      turn=Math.atan2(.218*Math.PI*Math.cos(Math.PI*f),-3.726*f*(1-f))
    }
  }
  const blend=smooth(seconds/.36)
  body.position.set(x,y,z).applyAxisAngle(axis,yaw).add(origin)
  body.scale.setScalar(scale)
  body.rotation.set(pitch,yaw+turn,0,'YXZ')
  pose(body,sit*blend,arms*blend,stride)
}

export function rest(body:T.Object3D,item:Tile['items'][string],origin:T.Vector3,seconds:number){
  const yaw=item.rotation*half
  const sleep=item.kind==='Bed'
  const breath=Math.sin(seconds*2.4)
  body.scale.setScalar(sleep?1.8:2.08)
  body.rotation.set(sleep?-half+.13+.012*breath:-.065+.024*breath,yaw,0,'YXZ')
  body.position.set(0,sleep?.57:.261,sleep?.373:.08).applyAxisAngle(axis,yaw).add(origin)
  pose(body,sleep?0:.92,sleep?.36:.13)
  body.getObjectByName('head')!.rotation.z=.05*breath
}
