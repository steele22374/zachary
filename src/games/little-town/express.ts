import * as T from 'three'

// The ridge railway runs just off the buildable grid. All clients see the
// same train, flight and nightly firework display from the shared clock.
export function express(scene:T.Scene){
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,10,7),cone=new T.ConeGeometry(.5,1,8)
 const materials=new Map<number,T.MeshLambertMaterial>()
 function add(parent:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number,geo:T.BufferGeometry=cube){
   if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
   const m=new T.Mesh(geo,materials.get(c)!)
   m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
   return m
 }
 const navy=0x304967,ivory=0xfff9df,red=0xff505b
 const ridge=new T.Group()
 scene.add(ridge)
 for(let i=0;i<10;i++){
   const x=i*3.85-1,h=3+2*Math.cos(i*1.34)
   add(ridge,i%2?0x84b9ac:0x6b99a4,x,h/2-.2,-5,6,h,6,cone)
   add(ridge,ivory,x,h*.85-.16,-5,1.89,h*.31,1.89,cone)
 }
 add(ridge,0xd69560,15.5,-.04,-1,37,.18,.86)
 for(const z of [-1.15,-.85])add(ridge,navy,15.5,.067,z,37,.04,.046)
 const train=new T.Group(),plane=new T.Group()
 scene.add(train,plane)
 for(let i=0;i<4;i++){
   const x=-i*.82
   add(train,i?0x1fb299:red,x,.29,0,.77,.34,.4)
   add(train,ivory,x,.49,0,.79,.067,.44)
   add(train,navy,x,.346,0,.64,.128,.41)
   for(const d of [-1,1])add(train,navy,x+d*.224,.134,0,.16,.16,.44,sphere)
 }
 add(train,navy,.24,.6,0,.11,.22,.12)
 add(train,0xffdf55,.395,.27,0,.074,.11,.11,sphere)
 add(plane,ivory,0,0,0,1.55,.35,.36,sphere)
 add(plane,red,.03,.04,0,.36,.067,1.66)
 add(plane,red,-.55,.19,0,.22,.36,.06).rotation.z=.42
 add(plane,navy,.35,.13,0,.34,.16,.19,sphere)
 add(plane,red,.75,0,0,.19,.21,.21,sphere)
 const prop=add(plane,navy,.865,0,0,.033,.64,.05)
 const flash=new T.InstancedMesh(sphere,new T.MeshBasicMaterial(),32),tmp=new T.Object3D()
 flash.frustumCulled=false;scene.add(flash)
 for(let i=0;i<32;i++)flash.setColorAt(i,new T.Color([0xffea7e,0x73fbff,0xff96d2][i%3]))
 return (t:number,hour:number,x:number,z:number,show:boolean)=>{
   const phase=t%40
   const position=phase<9?phase*2-2:phase<12?16:16+(phase-12)*2
   train.position.set(phase<20?position:33-Math.min(36,(phase-20)*2),0,-1)
   train.rotation.y=phase<20?0:Math.PI
   const flight=t%32
   plane.position.set(flight*2.6-20,2.5+.55*Math.sin(t),3+4*Math.sin(t*.35))
   plane.rotation.z=.08*Math.cos(t);prop.rotation.x=t*23
   flash.visible=show&&(hour>=20||hour<5)&&t%5<1.8
   if(!flash.visible)return
   const u=t%5/1.8
   for(let i=0;i<32;i++){
     const a=i*2.4,r=(i%3+2)*u*.48
     tmp.position.set(x+Math.cos(a)*r,1.4+Math.sin(a)*r-u*u+.65,z+Math.sin(3*a)*r*.65)
     tmp.scale.setScalar(.095*(1-u*u));tmp.updateMatrix();flash.setMatrixAt(i,tmp.matrix)
   }
   flash.instanceMatrix.needsUpdate=true
 }
}
