import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const extras=['Flowers','Flag','Streamers','Plain'] as const
export type Bike={frame:string,rims:string,extra:typeof extras[number],riding:boolean}
export const starter:Bike={frame:'#15b5b0',rims:'#ffbd32',extra:'Flowers',riding:false}
export function loadBike(raw:string|null):Bike{
  try{
    const b=JSON.parse(raw||'null')
    if([b.frame,b.rims].every(c=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c))&&extras.includes(b.extra)&&typeof b.riding==='boolean')return b
  }catch{}
  return starter
}

// Bake the frame and each wheel separately so decorations cost no extra draws.
function batch(group:T.Group){
  const parts:T.BufferGeometry[]=[]
  for(const m of [...group.children]){
    if(!(m instanceof T.Mesh))continue
    m.updateMatrix()
    const geo=m.geometry.applyMatrix4(m.matrix)
    const colors=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
    const {r,g,b}=m.material.color
    for(let i=0;i<colors.count;i++)colors.setXYZ(i,r,g,b)
    geo.setAttribute('color',colors)
    parts.push(geo)
    m.removeFromParent()
    m.material.dispose()
  }
  group.add(new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true})))
  for(const part of parts)part.dispose()
}

// Local +Z is forward. The kid and both wheels share a single ground origin.
export function cyclist(child:T.Group,{frame,rims,extra}:Bike){
  const root=new T.Group()
  root.name='cyclist'
  const dark='#343251',white='#fff7e2'
  function mesh(parent:T.Group,geometry:T.BufferGeometry,color:string,x:number,y:number,z:number){
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color}))
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  function ball(color:string,x:number,y:number,z:number,w:number,h=w,l=w){
    mesh(root,new T.SphereGeometry(1,14,10),color,x,y,z).scale.set(w,h,l)
  }
  type Point=[number,number,number]
  function tube(color:string,a:Point,b:Point,r=.012){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a))
    const m=mesh(root,new T.CylinderGeometry(r,r,v.length(),8),color,...a)
    m.position.addScaledVector(v,.5)
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  const wheels=[-.144,.144].map(z=>{
    const hub=new T.Group()
    root.add(hub)
    hub.position.set(0,.095,z)
    for(const [radius,width,color] of [[.081,.014,dark],[.067,.008,rims]] as const)
      mesh(hub,new T.TorusGeometry(radius,width,7,24),color,0,0,0).rotation.y=Math.PI/2
    for(let i=0;i<4;i++)mesh(hub,new T.BoxGeometry(.006,.137,.006),white,0,0,0).rotation.x=i*Math.PI/4
    ball(rims,0,.095,z,.019)
    return hub
  })
  const seat:Point=[0,.219,-.055],crank:Point=[0,.127,.01],fork:Point=[0,.225,.096]
  for(const side of [-1,1]){
    const rear:Point=[side*.024,.095,-.144]
    tube(frame,rear,seat,.009)
    tube(frame,rear,crank,.009)
    tube(frame,[side*.023,.095,.144],fork,.009)
    ball(rims,side*.09,.302,.022,.026,.014,.017)
  }
  tube(frame,seat,crank)
  tube(frame,crank,fork,.016)
  tube(frame,fork,[0,.19,-.035])
  tube(dark,fork,[0,.302,.022])
  tube(dark,[-.097,.302,.022],[.097,.302,.022])
  ball(dark,0,.221,-.055,.05,.016,.059)
  ball(rims,0,.127,.01,.04,.032,.032)
  ball(white,0,.245,.104,.023)
  if(extra==='Flowers'){
    mesh(root,new T.CylinderGeometry(.062,.043,.068,12),rims,0,.248,.163)
    for(let i=-1;i<=1;i++){
      const x=.04*i,y=.312-.018*Math.abs(i)
      for(let j=0;j<5;j++)ball(i===0?'#ff5287':white,x+.018*Math.sin(j*1.257),y+.018*Math.cos(j*1.257),.165,.014)
      ball('#ffb51a',x,y,.18,.012)
    }
  }else if(extra==='Flag'){
    tube(dark,[0,.095,-.144],[0,.512,-.23],.005)
    mesh(root,new T.ConeGeometry(.049,.138,3),rims,0,.466,-.29).rotation.x=-Math.PI/2
    ball(frame,0,.51,-.23,.017)
  }else if(extra==='Streamers'){
    for(const d of [-1,1])for(let i=0;i<3;i++)
      tube([rims,frame,'#ff559a'][i],[d*.105,.302,.022],[d*(.138+i*.016),.18+i*.03,-.04-i*.034],.008)
  }
  child.position.set(0,.147,-.047)
  root.add(child)
  ball(frame,0,.528,-.052,.148,.094,.145)
  ball(rims,0,.509,.046,.131,.014,.078)
  ball(rims,0,.531,-.052,.032,.096,.146)
  wheels.forEach(batch)
  batch(root)
  const legs=[-1,1].map(d=>{
    child.getObjectByName('arm'+d)!.rotation.set(-1.22,0,0)
    return child.getObjectByName('leg'+d)!
  })
  function pedal(distance:number){
    for(const wheel of wheels)wheel.rotation.x=distance/.095
    const phase=distance*4
    legs[0].rotation.x=-.68+.54*Math.sin(phase)
    legs[1].rotation.x=-.68-.54*Math.sin(phase)
    child.position.y=.147+.005*Math.cos(phase*2)
  }
  pedal(0)
  return {model:root,pedal}
}
