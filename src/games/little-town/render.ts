import {playgroundSwing,equipment,playAlong,pose,rest,ride,swingAngle,type Ride,type Action} from './play'
import {express} from './express'
import * as T from 'three'
import { model,roomModel,furnitureIcon } from './models'
import {cyclist,starter,type Bike} from "./bike"
import { releaseSeconds,animal,createLife,personModel,headModel } from './life'
import { newPerson,roomAt,makeTile,type Kind,daySeconds,key,size,wet,type World,type Tile } from './town'

type Mode='town'|'room'|'closet'
type Weather='sun'|'rain'|'snow'
type Hooks={
  pick(index:number,personId?:string,double?:boolean,ride?:Ride):void
  action(value:{n:number,kind:Action}|null):void
  cursor(index:number):void
  activity(text:string):void
  stroke(indices:number[]):void
}
export type Renderer=ReturnType<typeof createRenderer>
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
const half=Math.PI/2
const road=(t?:Tile)=>t?.kind==='Road'||t?.kind==='Bridge'||t?.kind==='Path'
const center=(n:number,inside=false)=>new T.Vector3(inside?n%5-2:n%size,0,inside?Math.floor(n/5)-2:Math.floor(n/size))
const palettes=[
  ['#9adc71','#a5e27a','#a4dd6e','#8dd565','#b7ed7b'],
  ['#82cb61','#90d867','#89ce61','#73c760','#a5dd68'],
  ['#edba64','#e4be74','#efc56b','#d99b51','#efa553'],
  ['#d5eff9','#ecfbff','#e4f7fc','#bed4e4','#faffff']
]

function release(root:T.Object3D){
  root.traverse(m=>{
    if(m instanceof T.InstancedMesh)m.dispose()
    if(m instanceof T.Mesh||m instanceof T.Sprite){
      if(m instanceof T.Mesh)m.geometry.dispose()
      for(const mat of Array.isArray(m.material)?m.material:[m.material]){
        mat.map?.dispose()
        mat.dispose()
      }
    }
  })
  root.removeFromParent()
}

// Stamp the same painted parts together. Ten identical cottages cost about as
// many draw calls as one. Only the small district that changed is rebuilt.
function district(objects:T.Object3D[],paint:T.MeshLambertMaterial){
  const root=new T.Group()
  const buckets=new Map<T.BufferGeometry,T.Mesh[]>()
  const swings=new Map<number,T.Object3D>()
  const motion:{pivot:T.Object3D,axis:'y'|'z',base:number,speed:number}[]=[]
  function collect(o:T.Object3D){
    if(o.userData.swing||o.userData.spin||o.userData.wheel){
      const axis=o.userData.spin?'y':'z'
      const frame=new T.Group()
      frame.matrixAutoUpdate=false
      if(o.parent)frame.matrix.copy(o.parent.matrixWorld)
      const pivot=o.clone()
      if(o.userData.swing)swings.set(o.userData.lot,pivot)
      else motion.push({pivot,axis,base:pivot.rotation[axis],speed:o.userData.spin||o.userData.wheel})
      frame.add(pivot)
      root.add(frame)
      return
    }
    if(o instanceof T.Mesh){
      const pieces=buckets.get(o.geometry)??[]
      pieces.push(o)
      buckets.set(o.geometry,pieces)
    }
    o.children.forEach(collect)
  }
  for(const o of objects){o.updateMatrixWorld(true);collect(o)}
  const groups:T.InstancedMesh[]=[]
  for(const [geometry,parts] of buckets){
    const batch=new T.InstancedMesh(geometry,paint,parts.length)
    batch.castShadow=batch.receiveShadow=true
    const lots:number[]=[]
    parts.forEach((part,i)=>{
      batch.setMatrixAt(i,part.matrixWorld)
      batch.setColorAt(i,(part.material as T.MeshStandardMaterial).color)
      lots.push(part.userData.lot)
    })
    batch.userData.lots=lots
    batch.userData.equipment=parts.map(p=>p.userData.equipment)
    groups.push(batch)
    root.add(batch)
  }
  return {root,groups,swings,update(t:number,active:number,elapsed:number,swingsAt:Map<number,number>){
      for(const [n,p] of swings)p.rotation.x=n===active?swingAngle(elapsed):swingAngle(swingsAt.get(n)??0)
      for(const a of motion)a.pivot.rotation[a.axis]=a.base+t*a.speed},
    remove(){root.removeFromParent();groups.forEach(g=>g.dispose())}}
}

function landscape(season:number,paint:T.MeshLambertMaterial,w:World={tiles:{},people:{}}){
  const water=(x:number,z:number)=>wet(w,x,z)
  const grass=palettes[season]||palettes[0]
  let seed=14
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const cube=new T.BoxGeometry(),pebble=new T.IcosahedronGeometry(.5,0)
  const colors=new Map<string,T.MeshBasicMaterial>()
  const parts:T.Mesh[]=[]
  function put(x:number,y:number,z:number,w:number,h:number,d:number,c:string,geo:T.BufferGeometry=cube){
    if(!colors.has(c))colors.set(c,new T.MeshBasicMaterial({color:c}))
    const m=new T.Mesh(geo,colors.get(c))
    m.position.set(x,y,z);m.scale.set(w,h,d)
    parts.push(m)
    return m
  }
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    seed=14+key(x,z)*193
    if(water(x,z))continue
    const sandy=z>=28
    const base=sandy?['#ffe2a1','#ffdda1','#ffde91']:grass.slice(0,3)
    const edge=!x||x===size-1||z===0||water(x-1,z)||water(x+1,z)||water(x,z-1)||water(x,z+1)
    if(edge){
      put(x,-.163,z,1.07,.19,1.07,'#ecbb7e')
      put(x,-.196,z,1.19,.094,1.19,'#fff1ad')
    }
    put(x,-.045,z,1,.09,1,base[Math.floor(rnd()*base.length)])
    if(edge&&rnd()<.42){
      const side=x===0||water(x-1,z)?-1:1
      const xx=z===29?x+(rnd()-.5)*.65:x+side*.53,zz=z===29?z+.56:z+(rnd()-.5)*.6
      put(xx,-.095,zz,.23,.19,.28,sandy?'#faa874':'#ada3a2',pebble)
      put(xx-.1,-.116,zz+.12,.13,.17,.13,'#ffdaa1',pebble)
    }
    const a=x+rnd()*.7-.35,b=z+rnd()*.7-.35
    for(let i=0;i<3;i++){
      put(a+.061*i,.002,b+rnd()*.09,.04,.004,.074,sandy?'#ecbf7c':grass[3+i%2]).rotation.y=(i-1)*.38
    }
  }
  const terrain=district(parts,paint)
  for(const group of terrain.groups)group.castShadow=false
  colors.forEach(c=>c.dispose())
  return {root:terrain.root,remove(){terrain.remove();cube.dispose();pebble.dispose()}}
}

function ocean(){
  const mat=new T.ShaderMaterial({
    uniforms:{time:{value:0},day:{value:1}},
    vertexShader:`varying vec2 v;
      void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec2 v;
      uniform float time,day;
      void main(){
        float t=time;
        vec2 p=v*vec2(.83,2.5);
        p.x+=.13*sin(p.y*.7+t);
        p.y+=.1*sin(p.x*1.3+t*.73);
        float n=sin(v.x*.44+t*.3+cos(v.y*.65))*.5+cos(v.y*.26+t*.23)*.5;
        vec3 c=mix(vec3(.017,.44,.64),vec3(.12,.82,.81),.5+.48*n);
        vec2 q=fract(p)-.5;
        float f=.5+.5*sin(dot(floor(p),vec2(13.13,7.35))+t*1.31);
        c+=vec3(.6,.46,.35)*(1.-smoothstep(.09,.145,length(vec2(q.x*.7,q.y))))*smoothstep(.75,1.,f);
        gl_FragColor=vec4(c*mix(vec3(.065,.14,.29),vec3(1.),day),1.);
        #include <colorspace_fragment>
      }`
  })
  const plane=new T.Mesh(new T.PlaneGeometry(900,900),mat)
  plane.rotation.x=-half
  plane.position.y=-.153
  return plane
}

function marker(color:string){
  const g=new T.Group()
  const mat=new T.MeshBasicMaterial({color,depthTest:true,depthWrite:false,transparent:true,opacity:.96})
  const geom=new T.BoxGeometry()
  for(const x of [-1,1])for(const z of [-1,1])for(const vertical of [false,true]){
    const m=new T.Mesh(geom,mat)
    m.scale.set(vertical?.055:.27,.025,vertical?.27:.055)
    m.position.set(x*(vertical?.477:.37),.04,z*(vertical?.37:.477))
    m.renderOrder=5
    g.add(m)
  }
  g.visible=false
  return g
}

function nameTag(name:string){
  const el=document.createElement('canvas')
  el.width=256;el.height=76
  const c=el.getContext('2d')!
  c.fillStyle='#22304b';c.beginPath();c.roundRect(2,2,252,60,28);c.fill()
  c.beginPath();c.moveTo(112,60);c.lineTo(128,76);c.lineTo(144,60);c.fill()
  c.font='bold 30px sans-serif';c.textAlign='center';c.fillStyle='#fff8d5'
  c.fillText(name,128,43,220)
  const tex=new T.CanvasTexture(el)
  tex.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false}))
  sprite.renderOrder=9
  return sprite
}

export function createRenderer(canvas:HTMLCanvasElement,hooks:Hooks){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(),stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,250)
  const life=createLife(scene)
  const ring=new T.Mesh(new T.RingGeometry(.18,.23,36),new T.MeshBasicMaterial({color:0xffe750,side:T.DoubleSide}))
  ring.rotation.x=-Math.PI/2
  ring.visible=false
  scene.add(ring)
  let highlighted:string|null=null
  function highlight(id:string|null){highlighted=id}
  const sky=new T.HemisphereLight(0xfffbf2,0xffddd4,1.76),sun=new T.DirectionalLight(0xfff2d5,2)
  const studioLight=new T.DirectionalLight(0xfff5df,2)
  studioLight.position.set(4,9,7)
  stage.background=new T.Color(0xb5e9f1)
  stage.add(studioLight,new T.HemisphereLight(0xfffbf3,0xffe7eb,2.05))
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.012;sun.shadow.bias=-.0003
  Object.assign(sun.shadow.camera,{near:.1,far:90,left:-10,right:10,top:10,bottom:-10})
  sun.shadow.camera.updateProjectionMatrix()
  const sea=ocean()
  const animateExpress=express(scene)
  scene.add(sky,sun,sun.target,sea)
  const paint=new T.MeshLambertMaterial()
  let season=0,terrain=landscape(season,paint),weather:Weather='sun',fixed:number|null=null
  scene.add(terrain.root)
  const hover=marker('#fffdf0'),selected=marker('#ffdc45')
  const remotes=new Map<string,{tag:T.Sprite,marker:T.Group,until:number}>()
  scene.add(hover,selected)
  const districts=new Map<number,{stamp:string,group:ReturnType<typeof district>}>()
  let world:World={tiles:{},people:{}},mode:Mode='town',room=-1,who='',following:string|null=null,selection:number|null=null
  let roadMode=false,previewTile:Tile|null=null,previewIndex=-1
  let level=1
  let staged:T.Group|undefined
  const mid=new T.Vector3(16,0,15),goal=mid.clone()
  let span=9,goalSpan=span,angle=.52,goalAngle=angle,tilt=.77
  let width=0,height=0,aspect=1
  function resize(){
    width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight)
    aspect=width/height
    renderer.setSize(width,height,false)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas);resize()

  const grid=new T.GridHelper(size,size,'#fffadb','#fffadb')
  grid.position.set((size-1)/2,.012,(size-1)/2)
  grid.material.transparent=true;grid.material.opacity=.56
  grid.material.depthWrite=false;grid.visible=false
  scene.add(grid)
  let ghost:T.Group|undefined
  function updateGhost(){
    grid.visible=roadMode||!!previewTile
    if(!ghost)return
    const n=selection??over
    ghost.visible=mode==='town'&&selection==null&&n>=0&&!world.tiles[n]
    if(ghost.visible)ghost.position.copy(center(n))
  }
  function plot(i:number){return i===previewIndex&&previewTile?previewTile:world.tiles[i]}
  function syncDistricts(){
    for(let z=0;z<size;z+=8)for(let x=0;x<size;x+=8){
      const id=key(x,z)
      const entries:{tile:Tile,n:number,links:number}[]=[]
      for(let b=z;b<z+8;b++)for(let a=x;a<x+8;a++){
        const n=key(a,b),tile=plot(n)
        if(!tile)continue
        const links=road(tile)?
          (b>0&&road(plot(n-size))?1:0)|(a<size-1&&road(plot(n+1))?2:0)|
          (b<size-1&&road(plot(n+size))?4:0)|(a>0&&road(plot(n-1))?8:0):0
        entries.push({tile,n,links})
      }
      const stamp=JSON.stringify(entries)
      const old=districts.get(id)
      if(old?.stamp===stamp)continue
      old?.group.remove()
      const group=district(entries.map(({tile,n,links})=>{
        const root=model(tile,links,n)
        root.position.copy(center(n))
        if(!road(tile))root.rotation.y=tile.rotation*half
        root.traverse(o=>{
          o.userData.lot=n
          o.userData.equipment??=o.parent?.userData.equipment
        })
        return root
      }),paint)
      districts.set(id,{stamp,group})
      group.root.traverse(obj=>{if(obj instanceof T.Mesh && !(obj instanceof T.InstancedMesh))obj.castShadow=false})
      scene.add(group.root)
      shadowDirty=true
    }
  }
  // A second stage avoids rebuilding the town while decorating a single room.
  const plinth=new T.Group()
  for(const [r,y,h,c] of [[.35,-.04,.036,0x5e7eb0],[.343,-.02,.04,0xffe2a7],[.31,.001,.003,0xfffaf1]]){
    const step=new T.Mesh(new T.CylinderGeometry(r,r,h,48),new T.MeshLambertMaterial({color:c}))
    step.position.y=y;plinth.add(step)
  }
  stage.add(plinth)
  const stageFill=new T.Color('#b5e9f1')
  const indoors=new T.Group()
  stage.add(indoors)
  let occupants=''
  function clearResidents(){
    for(const child of [...indoors.children])release(child)
    occupants=''
  }
  function location(id:string):number|null{return life.people.get(id)?.userData.inside??null}
  function atHome(id:string,n:number){return location(id)===n}
  let hero:string|null=null,walkTo=-1,cheerUntil=0
  let outdoor:{n:number,kind:Ride,start:number,from:T.Vector3,transfer?:{from:T.Vector3,pet?:T.Vector3,scale:number,rotation:T.Quaternion}}|null=null
  let resting:{n:number,start:number,from:T.Vector3}|null=null
  function furnishings(w=world){
    const tile=w.tiles[room]
    return tile?roomAt(tile,level).items:{}
  }
  function stop(){
    if(!outdoor&&!resting)return
    const actor=hero&&life.people.get(hero)
    if(actor&&outdoor){
      if(outdoor.start)actor.position.copy(outdoor.from)
      actor.scale.setScalar(1)
      actor.rotation.set(0,0,0)
    }
    if(resting){
      const n=resting.n
      const items=furnishings()
      walkTo=[n+5,n+1,n-1,n-5].find(i=>i>=0&&i<25&&!items?.[i]&&Math.abs(i%5-n%5)<=1)??-1
    }
    if(outdoor?.start&&following)goalSpan=2.65
    outdoor=null;resting=null;hooks.action(null)
  }
  const lingering=new Map<string,{n:number,kind:Ride,start:number,until:number}>()
  const swingsAt=new Map<number,number>()
  let releasedGuest='',releasedFloor=1
  let design=starter,showBike=false
  let mount:ReturnType<typeof cyclist>|undefined
  function dismount(){
    if(!mount)return
    for(const child of mount.model.parent?.children??[])if(child instanceof T.Mesh)child.visible=true
    release(mount.model)
    mount=undefined
  }
  function bike(next:Bike,preview:boolean){
    if(next===design&&showBike===preview)return
    dismount()
    design=next
    showBike=preview
    if(mode==='closet'&&preview)refreshStage()
  }
  function control(id:string|null){
    dismount()
    if(hero&&outdoor?.start){
      const {n,kind,start,transfer,from}=outdoor
      lingering.set(hero,{n,kind,start:start+(transfer?620:360),until:Date.now()/1000+releaseSeconds})
      life.buddy(hero)?.position.copy(from)
    }
    if(hero&&mode==='room'){releasedGuest=hero;releasedFloor=level}
    if(id)lingering.delete(id)
    stop();hero=id;life.control(id)
  }
  function finishPlay(now:number,time:number){
    swingsAt.clear()
    for(const [id,r] of lingering){
      const actor=life.people.get(id),tile=world.tiles[r.n]
      if(!actor?.userData.released||!tile||!equipment(tile.kind)){
        lingering.delete(id);continue
      }
      const elapsed=Math.max(0,(now-r.start)/1000)
      const exit=T.MathUtils.smoothstep(time-r.until,-.8,0)
      const curb=actor.position.clone()
      ride(actor,tile,r.kind,elapsed,center(r.n))
      if(r.kind==='Swing')swingsAt.set(r.n,elapsed)
      const pet=life.buddy(id)
      if(pet){
        const end=pet.position.clone()
        playAlong(pet,actor,r.kind,elapsed,1)
        pet.position.lerp(end,exit)
        pet.scale.lerp(new T.Vector3(1,1,1),exit)
      }
      actor.position.lerp(curb,exit)
      actor.scale.lerp(new T.Vector3(1,1,1),exit)
      actor.quaternion.slerp(new T.Quaternion(),exit)
      actor.position.y+=.14*Math.sin(exit*Math.PI)
    }
  }
  function walk(n:number){stop();walkTo=n}
  function useFurniture(n:number){
    const item=furnishings()[n]
    const guest=indoors.children.find(g=>g.userData.resident===hero)
    if(!guest||!item||!(item.kind==='Chair'||item.kind==='Sofa'||item.kind==='Bed'))return false
    if(resting?.n===n){stop();return true}
    walkTo=-1;cheerUntil=0
    resting={n,start:0,from:guest.position.clone()}
    hooks.action({n,kind:item.kind})
    return true
  }
  function send(id:string,n:number,requested?:Ride){
    if(!hero||id!==hero)return life.send(id,n)
    const kind=requested??equipment(world.tiles[n].kind)
    const actor=life.people.get(id)!
    const last=actor.position.clone()
    if(outdoor?.start&&outdoor.n===n&&kind){
      if(kind!==outdoor.kind){
        outdoor={n,kind,start:0,from:outdoor.from,transfer:{
          from:last,pet:life.buddy(id)?.position.clone(),scale:actor.scale.x,rotation:actor.quaternion.clone()
        }}
      }
      return true
    }
    if(outdoor?.start)actor.position.copy(outdoor.from)
    if(!life.send(id,n)){actor.position.copy(last);return false}
    stop()
    if(kind)outdoor={n,kind,start:0,from:new T.Vector3()}
    return true
  }
  function cheer(){cheerUntil=performance.now()+1250}
  function household(now:number){
    const paused=level===releasedFloor&&life.people.get(releasedGuest)?.userData.released?releasedGuest:null
    const residents=Object.values(world.people).filter(p=>atHome(p.id,room)&&(level===1||hero===p.id||paused===p.id))
    const ids=residents.map(p=>p.id).join(',')
    if(ids!==occupants){
      clearResidents()
      occupants=ids
      const items=furnishings()
      const squares=Array.from({length:25},(_,i)=>i).sort((i,j)=>{
        const cost=(n:number)=>(items[n]?100:0)+Math.abs(n%5-2)+Math.abs(Math.floor(n/5)-3)
        return cost(i)-cost(j)
      })
      residents.forEach((p,i)=>{
        const guest=personModel(p),n=squares[i%25]
        guest.userData.resident=p.id
        guest.position.set(n%5-2,0,Math.floor(n/5)-2)
        guest.scale.setScalar(2.08)
        if(items[n]||i>=25)guest.position.set((i%9-4)*.55,0,2.5+Math.floor(i/9)*.35)
        if(p.pet){
          const pet=animal(p.pet)
          pet.position.set(.2,0,.045)
          pet.name="companion"
          guest.add(pet)
        }
        indoors.add(guest)
      })
    }
    indoors.children.forEach((guest,i)=>{
      if(paused===guest.userData.resident)return
      guest.rotation.y=angle+.22*Math.sin(now*.001+i)
      guest.position.y=.012+.013*Math.sin(now*.004+i)
      if(hero===guest.userData.resident){
        const pet=guest.getObjectByName('companion')
        const awake=guest.getObjectByName('head')!
        let asleep=guest.getObjectByName('asleep')
        awake.visible=true
        if(asleep)asleep.visible=false
        if(resting){
          if(!resting.start)resting.start=now
          const {n,from,start}=resting
          const item=furnishings()[n]
          if(item){
            const dest=center(n,true)
            const elapsed=(now-start)/1000
            const reach=Math.max(.22,from.distanceTo(dest)/4)
            const f=T.MathUtils.smoothstep(elapsed,0,reach)
            const settle=T.MathUtils.smoothstep(f,.52,1)
            rest(guest,item,dest,elapsed)
            const height=guest.position.y
            guest.position.lerp(from,1-f)
            guest.position.y=height*settle+.1*Math.sin(Math.PI*settle)+.05*(1-settle)*Math.abs(Math.sin(elapsed*14))
            guest.rotation.x*=settle
            if(f<.52){
              guest.rotation.y=Math.atan2(dest.x-from.x,dest.z-from.z)
              pose(guest,0,0,.55*Math.sin(elapsed*14))
            }
            if(item.kind==='Bed'&&settle>.8){
              if(!asleep){
                asleep=headModel(guest as T.Group,world.people[hero!],true)
                asleep.name='asleep'
              }
              awake.visible=false
              asleep.visible=true
              asleep.rotation.copy(awake.rotation)
            }
            if(pet){
              pet.position.set(.46,0,.35).applyAxisAngle(new T.Vector3(0,1,0),item.rotation*half)
              pet.position.y=-guest.position.y
              pet.quaternion.copy(guest.quaternion).invert()
              pet.position.applyQuaternion(pet.quaternion).divideScalar(guest.scale.x)
              pet.rotateY(angle)
            }
            return
          }
        }
        guest.scale.setScalar(2.08)
        guest.rotation.x=0
        pose(guest)
        if(pet){pet.position.set(.2,0,.045);pet.rotation.set(0,0,0)}
        if(walkTo>=0){
          const dx=walkTo%5-2-guest.position.x,dz=Math.floor(walkTo/5)-2-guest.position.z
          const d=Math.hypot(dx,dz)
          if(d>.025){
            guest.position.x+=dx*Math.min(1,.12/d)
            guest.position.z+=dz*Math.min(1,.12/d)
            guest.rotation.y=Math.atan2(dx,dz)
            guest.position.y+=.07*Math.abs(Math.sin(now*.017))
          }
        }
        if(now<cheerUntil){
          guest.position.y+=.38*Math.abs(Math.sin((cheerUntil-now)*.01))
          guest.rotation.y+=(cheerUntil-now)*Math.PI*2/1250
        }
      }
    })
  }
  function clearStage(){
    walkTo=-1
    clearResidents()
    if(!staged)return
    if(mode==='closet')release(staged)
    else staged.removeFromParent()
    staged=undefined
  }
  function refreshStage(){
    clearStage()
    plinth.visible=mode==='closet'
    stage.background=stageFill.set(mode==='closet'?'#bfeefa':'#9dccdd')
    const tile=previewTile??world.tiles[room]
    if(mode==='room'&&tile)staged=roomModel({...tile,...roomAt(tile,level)},level===0)
    if(mode==='closet'&&world.people[who]){
      const p=world.people[who]
      staged=showBike?cyclist(personModel({...p,hatStyle:0}),design).model:personModel(p)
      if(!showBike&&p.pet){
        const friend=animal(p.pet)
        friend.position.set(.204,0,.092)
        friend.rotation.y=-.25
        friend.scale.setScalar(1.22)
        staged.add(friend)
      }
    }
    if(staged)stage.add(staged)
  }
  function sync(w:World){
    if(outdoor&&w.tiles[outdoor.n]?.kind!==world.tiles[outdoor.n]?.kind)stop()
    if(resting&&furnishings(w)[resting.n]?.kind!==furnishings()[resting.n]?.kind)stop()
    if(w.ground!==world.ground){
      terrain.remove()
      terrain=landscape(season,paint,w)
      scene.add(terrain.root)
      shadowDirty=true
    }
    if(hero&&w.people[hero]!==world.people[hero])dismount()
    world=w
    updateGhost()
    syncDistricts()
    life.sync(world)
    // Buildings and trees cast cached shadows. Excluding moving characters
    // prevents shadows lingering on the pavement after they walk away.
    scene.traverse(obj=>{
      if(obj instanceof T.Mesh && !(obj instanceof T.InstancedMesh))obj.castShadow=false
    })
    if(mode!=='town')refreshStage()
  }
  let saved={goal:goal.clone(),span,angle}
  function view(next:Mode,n:number,id?:string,floor=1){
    if(mode===next&&room===n&&who===(id||'')&&level===floor)return
    stop()
    tapped=undefined
    level=floor
    if(mode==='town')saved={goal:goal.clone(),span:goalSpan,angle:goalAngle}
    clearStage()
    previewIndex=-1;previewTile=null
    selection=null;selected.visible=hover.visible=false
    room=n;who=id||'';mode=next;following=null
    const area=mode==='town'?scene:stage
    area.add(hover,selected)
    if(mode==='town'){
      goal.copy(saved.goal);span=saved.span;angle=saved.angle;tilt=.77
      syncDistricts()
    }else{
      const closet=mode==='closet'
      goal.set(0,closet?(showBike?.31:.235):.67,0)
      span=closet?.79:7.48
      angle=closet?(showBike?-1.04:.1):.46
      tilt=closet?.16:.66
      refreshStage()
    }
    goalSpan=span;goalAngle=angle;shadowDirty=true
    mid.copy(goal)
    applyCamera()
  }
  function select(n:number|null){
    selection=n
    updateGhost()
    selected.visible=n!=null&&n>=0&&mode!=='closet'
    if(n!=null)selected.position.copy(center(n,mode==='room'))
    if(mode==='town'&&previewTile&&n!==previewIndex){
      previewIndex=n??-1;syncDistricts()
    }
  }
  function preview(tile:Tile|null){
    previewTile=tile
    if(ghost)ghost.removeFromParent()
    ghost=undefined
    if(mode==='town'){
      if(tile){
        ghost=model(tile,0)
        ghost.rotation.y=tile.rotation*half
        ghost.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=false})
        scene.add(ghost)
      }
      const previous=previewIndex
      previewIndex=tile?selection??-1:-1
      updateGhost()
      if(previous>=0||previewIndex>=0)syncDistricts()
    }else refreshStage()
  }
  function cursor(id:string,name:string,n:number){
    const old=remotes.get(id)
    if(n<0||n>=size*size){
      if(old){release(old.tag);release(old.marker);remotes.delete(id)}
      return
    }
    const user=old??{tag:nameTag(name),marker:marker('#ff7291'),until:0}
    if(!old){scene.add(user.tag,user.marker);remotes.set(id,user)}
    user.until=performance.now()+6000
    user.marker.position.copy(center(n))
    user.marker.visible=true
    user.tag.position.copy(user.marker.position)
  }
  function stopFollow(){
    if(following!=null)hooks.activity('')
    following=null
  }
  function follow(id:string|null){
    if(id===null){stopFollow();return}
    lastActivity='';following=id
    goalSpan=2.65
  }
  function focus(n:number){
    stopFollow()
    if(n<0||mode==='closet')return
    goal.copy(center(n,mode==='room'))
    goal.y=mode==='room'?.4:.33
    goalSpan=mode==='room'?4.25:4
  }
  function zoom(factor:number){
    const before=goalSpan
    goalSpan=mode==='town'?clamp(goalSpan/factor,1.4,44):mode==='room'?clamp(goalSpan/factor,3,10):clamp(goalSpan/factor,.61,1.1)
    if(Math.abs(before-goalSpan)>1)shadowDirty=true
  }
  function rotate(quarter:number){goalAngle+=quarter*half}
  function climate(hour:number|null,skyMode:Weather,s:number){
    fixed=hour;weather=skyMode
    if(s!==season){
      season=s;terrain.remove()
      terrain=landscape(s,paint,world)
      scene.add(terrain.root)
    }
  }
  function applyCamera(){
    const w=span*Math.max(1,aspect),h=span*Math.max(1,1/aspect)
    camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
    camera.position.set(Math.cos(tilt)*Math.sin(angle),Math.sin(tilt),Math.cos(tilt)*Math.cos(angle)).multiplyScalar(95).add(mid)
    camera.lookAt(mid)
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  const cast=new T.Raycaster()
  const ground=new T.Plane(new T.Vector3(0,1,0),0)
  function at(x:number,y:number){
    const rect=canvas.getBoundingClientRect()
    cast.setFromCamera(new T.Vector2(2*(x-rect.left)/width-1,1-2*(y-rect.top)/height),camera)
    return cast.ray.intersectPlane(ground,new T.Vector3())||new T.Vector3()
  }
  function floorIndex(p:T.Vector3){
    const side=mode==='room'?5:size
    const x=Math.round(p.x)+(side===5?2:0),z=Math.round(p.z)+(side===5?2:0)
    return x<0||z<0||x>=side||z>=side?-1:z*side+x
  }
  let tapped:{id:string,x:number,y:number,time:number}|undefined
  function pick(x:number,y:number){
    if(mode==='closet')return
    const n=floorIndex(at(x,y))
    const previous=tapped
    tapped=undefined
    const now=performance.now()
    if(mode==='town'&&previous&&now-previous.time<400&&Math.hypot(x-previous.x,y-previous.y)<26&&life.people.has(previous.id)){
      hooks.pick(n,previous.id,true)
      return
    }
    if(mode==='room'&&staged){
      const surface=cast.intersectObject(staged,true).find(hit=>hit.object.userData.lot!==undefined)
      if(surface){hooks.pick(surface.object.userData.lot);return}
    }
    if(mode==='town'&&!roadMode&&!previewTile){
      // A projected touch target is kinder to small fingers than a mesh hit
      // when a resident is only a few pixels wide at neighborhood scale.
      const rect=canvas.getBoundingClientRect()
      let nearest='',dist=clamp(.21*Math.min(width,height)/span,11,36)
      const v=new T.Vector3()
      for(const [id,p] of life.people){
        if(!p.visible)continue
        p.getWorldPosition(v)
        v.y+=.22
        v.project(camera)
        const d=Math.hypot((v.x+1)*width/2-x+rect.left,(1-v.y)*height/2-y+rect.top)
        if(d<dist){dist=d;nearest=id}
      }
      if(nearest){
        const twice=previous?.id===nearest&&now-previous.time<400
        if(!twice)tapped={id:nearest,x,y,time:now}
        hooks.pick(n,nearest,twice);return
      }
      const batches=[...districts.values()].flatMap(b=>b.group.groups)
      const seats=[...districts.values()].flatMap(b=>[...b.group.swings.values()])
      const hit=cast.intersectObjects<T.Object3D>([...batches,...seats],true)[0]
      if(hit?.object.userData.equipment==='Swing'){
        hooks.pick(hit.object.userData.lot,undefined,false,'Swing');return
      }
      if(hit&&hit.instanceId!=null){
        hooks.pick(hit.object.userData.lots[hit.instanceId],undefined,false,hit.object.userData.equipment?.[hit.instanceId]);return
      }
    }
    if(n>=0)hooks.pick(n)
  }

  const brush=new T.InstancedMesh(new T.BoxGeometry(.94,.035,.94),new T.MeshBasicMaterial({
    color:'#ffe169',opacity:.69,transparent:true,depthTest:false
  }),size*size)
  brush.frustumCulled=false;brush.renderOrder=4
  brush.count=0;scene.add(brush)
  const path=new Set<number>()
  let last=-1,over=-1
  function addStep(n:number){
    last=n
    if(path.has(n))return
    const p=center(n)
    brush.setMatrixAt(path.size,new T.Matrix4().makeTranslation(p.x,.07,p.z))
    path.add(n);brush.count=path.size;brush.instanceMatrix.needsUpdate=true
  }
  function extend(n:number){
    if(n===last||n<0)return
    if(last!==-1){
      const p=center(last),q=center(n)
      while(p.x!==q.x||p.z!==q.z){
        if(Math.abs(q.x-p.x)>Math.abs(q.z-p.z))p.x+=Math.sign(q.x-p.x)
        else p.z+=Math.sign(q.z-p.z)
        addStep(key(p.x,p.z))
      }
    }else addStep(n)
  }
  function resetStroke(){
    path.clear();brush.count=0;last=-1
  }
  function previewErase(indices:number[]){
    resetStroke()
    for(const n of indices)addStep(n)
    brush.computeBoundingSphere()
  }
  function drawRoad(on:boolean,erase=false){
    brush.material.color.set(erase?'#ff565c':'#ffe169')
    roadMode=on;updateGhost();if(!on)resetStroke()}

  type Point={x:number,y:number}
  const pointers=new Map<number,Point>()
  let origin:Point={x:0,y:0},dragging=false,multi=false,painting=false
  function down(e:PointerEvent){
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size>1){
      multi=true;painting=false;resetStroke();return
    }
    origin={x:e.clientX,y:e.clientY}
    multi=false;dragging=false
    painting=mode==='town'&&roadMode
    if(painting)extend(floorIndex(at(origin.x,origin.y)))
  }
  function pan(old:Point,next:Point){
    if(mode==='closet')return
    const delta=at(old.x,old.y).sub(at(next.x,next.y))
    stopFollow()
    goal.add(delta)
    const min=mode==='room'?-2:0,max=mode==='room'?2:size-1
    goal.x=clamp(goal.x,min,max);goal.z=clamp(goal.z,min,max)
    mid.copy(goal)
  }
  function hoverAt(n:number){
    if(over===n)return
    over=n
    hover.visible=n>=0&&mode!=='closet'
    if(n>=0)hover.position.copy(center(n,mode==='room'))
    if(mode==='town'){
      if(n>=0)hooks.cursor(n)
      updateGhost()
    }
  }
  function move(e:PointerEvent){
    const p=pointers.get(e.pointerId)
    const next={x:e.clientX,y:e.clientY}
    if(!p){
      if(!pointers.size&&e.pointerType==='mouse')hoverAt(floorIndex(at(next.x,next.y)))
      return
    }
    pointers.set(e.pointerId,next)
    if(pointers.size===2){
      const other=[...pointers.values()].find(v=>v!==next)!
      const ax=p.x-other.x,ay=p.y-other.y,bx=next.x-other.x,by=next.y-other.y
      const a=Math.hypot(ax,ay),b=Math.hypot(bx,by)
      if(Math.min(a,b)>8){
        zoom(b/a)
        goalAngle+=Math.atan2(ax*by-ay*bx,ax*bx+ay*by)
        span=goalSpan;angle=goalAngle
        pan({x:(p.x+other.x)/2,y:(p.y+other.y)/2},{x:(next.x+other.x)/2,y:(next.y+other.y)/2})
      }
      return
    }
    if(multi)return
    if(!dragging&&Math.hypot(origin.x-next.x,origin.y-next.y)<6)return
    dragging=true
    if(painting){
      const n=floorIndex(at(next.x,next.y))
      hoverAt(n);extend(n)
    }else if(mode==='closet'||e.shiftKey){
      goalAngle-=(next.x-p.x)/width*Math.PI*2;angle=goalAngle
    }else pan(p,next)
  }
  function up(e:PointerEvent){
    if(!pointers.delete(e.pointerId)||pointers.size)return
    if(e.type==='pointerup'&&!multi){
      if(painting&&path.size)hooks.stroke([...path])
      else if(!dragging)pick(e.clientX,e.clientY)
    }
    painting=false;resetStroke()
    if(e.pointerType!=='mouse')hoverAt(-1)
  }
  function leave(){hoverAt(-1)}
  function wheel(e:WheelEvent){
    e.preventDefault()
    zoom(Math.exp(clamp(-e.deltaY*.0017,-.5,.5)))
  }
  const events=new AbortController()
  const signal=events.signal
  canvas.style.touchAction='none'
  canvas.addEventListener('pointerdown',down,{signal})
  canvas.addEventListener('pointermove',move,{signal})
  canvas.addEventListener('pointerup',up,{signal})
  canvas.addEventListener('lostpointercapture',up,{signal})
  canvas.addEventListener('pointercancel',up,{signal})
  canvas.addEventListener('pointerleave',leave,{signal})
  canvas.addEventListener('wheel',wheel,{passive:false,signal})
  const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(.5,0),new T.MeshBasicMaterial({
    color:0xffffff,transparent:true,opacity:.82,depthWrite:false
  }),300)
  flakes.frustumCulled=false
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(flakes)
  const transform=new T.Object3D()
  const fillColor=new T.Color()
  let shadowDirty=true,shadowHour=-1
  const shadowCenter=new T.Vector3()
  function light(seconds:number,hour:number){
    // Twelve minutes per day. The simulation clock always runs, including when
    // the household is away, unless the player chooses a fixed local time.
    const h=Math.sin((hour-6)*Math.PI/12)
    const d=T.MathUtils.smoothstep(h,-.3,.31)
    const dusk=Math.max(0,1-Math.abs(h)*3.1)
    sky.color.set('#a5baff').lerp(fillColor.set('#fffaf6'),d)
    sky.groundColor.set('#8975c4').lerp(fillColor.set('#ffded2'),d)
    sun.color.set('#b0cafa').lerp(fillColor.set('#fff2e2'),d).lerp(fillColor.set('#ff9b53'),dusk)
    const clear=weather==='sun'
    sky.intensity=1.22+d*(clear?.72:1.08)
    sun.intensity=(.68+d*1.24)*(clear?1:.6)
    if(shadowDirty||Math.abs(shadowHour-hour)>.25||shadowCenter.distanceToSquared(mid)>9){
      shadowCenter.copy(mid)
      shadowHour=hour;shadowDirty=false
      const r=clamp(span*1.15+4,9,26)
      Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r})
      sun.shadow.camera.updateProjectionMatrix()
      sun.position.set(-11+Math.cos((hour-6)*Math.PI/12)*7,16+8*h,8).multiplyScalar(1.8).add(mid)
      sun.target.position.copy(mid)
      renderer.shadowMap.needsUpdate=true
    }
    sea.material.uniforms.time.value=seconds%2000
    sea.material.uniforms.day.value=d
    flakes.visible=!clear
    if(clear)return
    const snow=weather==='snow',w=clamp(span*1.7,6,36)
    flakes.material.color.set(snow?'#ffffff':'#b9f5ff')
    flakes.material.opacity=snow?.9:.52
    transform.rotation.z=snow?0:-.21
    const scale=clamp(span/8,.6,2)
    transform.scale.setScalar(scale*.047)
    if(!snow)transform.scale.set(scale*.015,scale*.26,scale*.015)
    const t=seconds%2000
    for(let i=0;i<flakes.count;i++){
      const y=6-(t*(snow?.97:6.15)+i*.4361)%6
      const x=((i*31.6691)%1-.5)*w
      const z=((i*19.5365)%1-.5)*w
      transform.position.set(mid.x+x+(snow?.33*Math.sin(i+t):y*.21),y,mid.z+z)
      transform.updateMatrix()
      flakes.setMatrixAt(i,transform.matrix)
    }
    flakes.instanceMatrix.needsUpdate=true
  }
  let lastFrame=0,lastActivity='',token=0
  const followPosition=new T.Vector3()
  function frame(now:number){
    token=requestAnimationFrame(frame)
    if(document.hidden||!canvas.clientWidth||!canvas.clientHeight)return
    if(now-lastFrame<15)return
    const dt=Math.min(.1,(now-lastFrame)/1000)
    lastFrame=now
    const time=Date.now()/1000
    const hour=(time%daySeconds)*24/daySeconds
    if(mode!=='closet')life.update(time,hour,following)
    if(mode==='town'){
      finishPlay(now,time)
      let elapsed=0
      const rider=hero&&life.people.get(hero)
      if(outdoor&&rider&&rider.userData.arrived===outdoor.n){
        const {n,kind}=outdoor
        if(!outdoor.start){
          outdoor.start=now
          if(!outdoor.transfer)outdoor.from.copy(rider.position)
          hooks.action({n,kind})
          if(following){
            goalSpan=kind==='Swing'&&world.tiles[n].kind==='Playground'?1.32:1.5
            if(kind!=='Bench'){
              const target=world.tiles[n].rotation*half+(kind==='Swing'?1.02:.56)
              goalAngle=angle+Math.atan2(Math.sin(target-angle),Math.cos(target-angle))
            }
          }
        }
        const transfer=outdoor.transfer
        const timeOnLot=(now-outdoor.start)/1000
        const duration=transfer?.62:.36
        const blend=T.MathUtils.smoothstep(timeOnLot,0,duration)
        elapsed=Math.max(0,timeOnLot-duration)
        ride(rider,world.tiles[n],kind,elapsed,center(n))
        const pet=life.buddy(rider.userData.person)
        if(pet){
          const approach=transfer?.pet??pet.position.clone()
          playAlong(pet,rider,kind,elapsed,1)
          pet.position.lerp(approach,1-blend)
        }
        if(transfer){
          rider.quaternion.slerp(transfer.rotation,1-blend)
          rider.scale.setScalar(T.MathUtils.lerp(transfer.scale,rider.scale.x,blend))
        }
        rider.position.lerp(transfer?.from??outdoor.from,1-blend)
        const hop=.19*Math.sin(Math.PI*blend)
        rider.position.y+=hop
        if(pet)pet.position.y+=hop
        rider.userData.activity=kind==='Swing'?'Swinging!':kind==='Slide'?'Wheee!':'Taking a break'
      }else if(outdoor?.start)stop()
      if(hero&&rider&&design.riding&&!outdoor?.start&&location(hero)===null){
        if(!mount){
          mount=cyclist(personModel({...world.people[hero],hatStyle:0}),design)
          for(const child of rider.children)if(child instanceof T.Mesh)child.visible=false
          rider.add(mount.model)
        }
        rider.position.y=rider.userData.groundY
        if(rider.userData.distance!=null){
          mount.pedal(rider.userData.distance)
          rider.userData.activity='Riding my bike'
        }else rider.rotation.y=-.65
      }else dismount()
      const chosen=highlighted&&life.people.get(highlighted)
      ring.visible=!!chosen&&!outdoor?.start
      if(chosen){ring.position.copy(chosen.position);ring.position.y+=.012}
      animateExpress(time,fixed??hour,mid.x,mid.z,span>4)
      if(following){
        const p=life.people.get(following)
        if(p){
          p.getWorldPosition(followPosition)
          if(outdoor?.start){
            goal.copy(center(outdoor.n));goal.y=.32
            if(outdoor.kind==='Swing'&&world.tiles[outdoor.n].kind==='Playground'){
              const yaw=world.tiles[outdoor.n].rotation*half
              goal.x+=playgroundSwing.x*Math.cos(yaw)
              goal.z-=playgroundSwing.x*Math.sin(yaw)
              goal.y=.255
            }
          }
          else{goal.copy(followPosition);goal.y+=.23}
          if(lastActivity!==p.userData.activity){
            lastActivity=p.userData.activity
            hooks.activity(lastActivity)
          }
        }else stopFollow()
      }else lastActivity=''
      for(const {group} of districts.values())group.update(now/1000,outdoor?.kind==="Swing"&&outdoor.start?outdoor.n:-1,elapsed,swingsAt)
      for(const [id,u] of remotes){
        if(now>u.until){cursor(id,'',-1);continue}
        const s=clamp(span*.155,.44,4.2)
        u.tag.position.y=1.3+s*.15
        u.tag.scale.set(s,s*76/256,1)
      }
      light(time,fixed??hour)
    }else if(mode==='room'&&staged){
      household(now)
      // Hide any near wall as the camera turns around the dollhouse.
      const walls=staged.children.slice(-2)
      walls[0].visible=Math.sin(angle)>-.03
      walls[1].visible=Math.cos(angle)>-.03
    }else if(mode==='closet'&&staged){
      staged.position.y=.012+Math.sin(now*.0028)*.008
      staged.rotation.y=.13*Math.sin(now*.0017)
    }
    const k=1-Math.exp(-dt*8)
    mid.lerp(goal,k)
    span+=(goalSpan-span)*k
    angle+=(goalAngle-angle)*k
    if(mode==='town')tilt+=((following?(outdoor?.start&&outdoor.kind!=='Slide'?.46:.94):.77)-tilt)*k
    selected.scale.setScalar(.98+.041*Math.sin(now*.005))
    applyCamera()
    renderer.render(mode==='town'?scene:stage,camera)
  }
  applyCamera()
  token=requestAnimationFrame(frame)
  function dispose(){
    cancelAnimationFrame(token)
    events.abort();observer.disconnect()
    life.dispose()
    clearStage()
    for(const {group} of districts.values())group.remove()
    districts.clear()
    terrain.remove()
    ghost?.removeFromParent();grid.removeFromParent();grid.dispose()
    paint.dispose()
    sun.shadow.dispose()
    release(scene);release(stage)
    renderer.dispose()
  }
  return {bike,previewErase,control,stop,useFurniture,leave:life.leave,walk,cheer,highlight,location,send,atHome,sync,focus,select,follow,zoom,rotate,view,preview,drawRoad,climate,cursor,dispose}
}

// The catalogue is photographed with the actual pieces. Its single small
// context is shared between buttons; no render loop or per-card canvas.
const pictures=new Map<string,string>()
let booth:T.WebGLRenderer|undefined
export function thumbnail(kind:Kind):string{
  return photograph(kind,()=>model(makeTile(kind,kind.length%8),5))
}
export function propIcon(k:Tile['items'][string]['kind']){
  return photograph('item-'+k,()=>furnitureIcon(k))
}
export function lookIcon(part:string,i:number){
  return photograph('look-'+part+i,()=>personModel({...newPerson(0,0),hatStyle:0,[part]:i}),true)
}
export function petIcon(k:number){
  return photograph('pet-'+k,()=>animal(k),true)
}
export function styleIcon(style:number,decor:number){
  return photograph('house-'+style+'-'+decor,()=>model({...makeTile('House'),style,decor},0))
}
function photograph(key:string,make:()=>T.Group,temporary=false){
  const cached=pictures.get(key)
  if(cached)return cached
  if(!booth){
    booth=new T.WebGLRenderer({alpha:true,antialias:true})
    booth.setSize(128,128,false)
  }
  const scene=new T.Scene()
  const light=new T.DirectionalLight(0xfff4d7,2.35)
  light.position.set(-3,5,5)
  const obj=make()
  scene.add(obj,light,new T.HemisphereLight(0xfffdfa,0xffe5cf,1.93))
  const box=new T.Box3().setFromObject(obj)
  const target=box.getCenter(new T.Vector3())
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
  camera.position.set(3,3,6).add(target)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  box.applyMatrix4(camera.matrixWorldInverse)
  camera.zoom=1.96/Math.max(box.max.x-box.min.x,box.max.y-box.min.y)
  camera.updateProjectionMatrix()
  booth.render(scene,camera)
  const image=booth.domElement.toDataURL()
  if(temporary)release(obj)
  pictures.set(key,image)
  return image
}
