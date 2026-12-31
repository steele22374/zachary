import * as T from 'three'
import {sidewalks,along,type Walk} from './sidewalks.ts'
import {cyclist,extras,starter} from "./bike.ts"
import {newPerson,buildings,size,wet,daySeconds,type Person,type World,type Kind} from './town.ts'

const pi = Math.PI
const ink='#352943', milk='#fff6da', blush='#ff7e80', gold='#ffba39'
const sphere = new T.SphereGeometry(.5,10,7)
const block = new T.BoxGeometry()
const cone = new T.CylinderGeometry(.31,.5,1,14)
const tube = new T.CylinderGeometry(.5,.5,1,14)

// Bake all the details of one rigid body part into a single draw call.
// This keeps even the smallest features visible when zooming in.
function part(root:T.Group, name:string,x=0,y=0,z=0){
  const vertices:number[]=[], normals:number[]=[], colors:number[]=[], indices:number[]=[]
  const point=new T.Vector3(), color=new T.Color()
  const transform=new T.Matrix4(), normalMatrix=new T.Matrix3()
  const angles=new T.Euler(), quaternion=new T.Quaternion(), size=new T.Vector3()
  function add(shape:T.BufferGeometry){
    return (paint:string,px:number,py:number,pz:number,w:number,h=w,d=w,rz=0,rx=0,ry=0)=>{
      transform.compose(point.set(px,py,pz),quaternion.setFromEuler(angles.set(rx,ry,rz)),size.set(w,h,d))
      normalMatrix.getNormalMatrix(transform)
      color.set(paint)
      const {position,normal}=shape.attributes
      const offset=vertices.length/3
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i).applyMatrix4(transform)
        vertices.push(point.x,point.y,point.z)
        point.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix)
        normals.push(point.x,point.y,point.z)
        colors.push(color.r,color.g,color.b)
      }
      const idx=shape.index!
      for(let i=0;i<idx.count;i++)indices.push(idx.getX(i)+offset)
    }
  }
  function finish(){
    const geom=new T.BufferGeometry()
    for(const [key,values] of [['position',vertices],['normal',normals],['color',colors]] as const)
      geom.setAttribute(key,new T.Float32BufferAttribute(values,3))
    geom.setIndex(indices)
    const mesh=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true}))
    mesh.position.set(x,y,z)
    mesh.name=name
    mesh.castShadow=true
    root.add(mesh)
    return mesh
  }
  return {oval:add(sphere),box:add(block),flare:add(cone),cylinder:add(tube),finish}
}

export function headModel(root:T.Group,p:Person,asleep=false){
  const {oval,flare,cylinder,box,finish}=part(root,'head',0,.3,0)
  const {hair,skin,hairStyle:style,hat,hatStyle,face}=p
  oval(skin,0,0,0,.238,.216,.214)
  oval(hair,0,.028,-.031,.255,.204,.212)
  oval(hair,-.032,.076,.064,.158,.07,.09,.31)
  oval(hair,.066,.071,.056,.112,.073,.092,-.38)
  if(style===5) oval(hair,0,.072,-.14,.135,.205,.123,0,-.7)
  if(style===1) oval(hair,0,-.03,-.07,.254,.202,.154)
  if(style===3) for(let i=-2;i<=2;i++)
    flare(hair,.039*i,.114-.010*i*i,-.007,.064,.114,.11,-i*.3)
  if(style===4) for(let i=-3;i<=3;i++)
    oval(hair,.033*i,.095-.005*i*i,.051,.075,.077,.08)
  for(const d of [-1,1]){
    oval(skin,.111*d,-.011,0,.049,.051,.038)
    oval(blush,.069*d,-.035,.084,.035,.015,.009,0,0,d*.52)
    oval(hair,.106*d,.034,.033,.043,style===1?.177:.078,.08)
    if(style===2){
      oval(p.shirt,.111*d,.071,-.036,.086)
      oval(hair,.135*d,.088,-.041,.096)
    }
    if(face===1)for(let k=0;k<3;k++)
      oval('#c35a46',(.054+.011*k)*d,-.029-(k%2)*.01,.096-k*.006,.006)
    if(face===2||face===4){
      oval(ink,.047*d,0,.102,.089,.075,.016,0,0,d*.31)
      oval(face===2?'#ffebc5':'#534185',.047*d,0,.108,.076,.063,.016,0,0,d*.31)
      box(ink,0,0,.112,.022,.009,.008)
    }
    if(face===4){
      oval('#b9f4ff',.047*d-.006,.008,.119,.035,.007,.008,.78)
    }else if(asleep){
      oval(ink,.044*d,0,face===2?.119:.102,.037,.008,.011)
    }else if(face===3&&d===1){
      oval(ink,.044,0,.102,.038,.009,.007,.18)
    }else{
      const z=face===2?.119:.102
      oval(ink,.044*d,0,z,.027,.041,.017)
      oval('#ffffff',.044*d-.004,.008,z+.007,.01)
    }
  }
  oval(ink,0,-.035,.103,face===5?.023:.034,face===5?.032:.021,.009)
  if(face!==5){
    oval(skin,0,-.026,.107,.039,.014,.009)
    oval('#ff8685',0,-.042,.106,.017,.008,.006)
  }
  if(hatStyle===1){
    oval(hat,0,.096,-.009,.282,.125,.268)
    oval(hat,0,.074,.103,.21,.027,.176)
    oval(milk,0,.121,.107,.044,.04,.015)
  }
  if(hatStyle===2){
    oval(hat,.017,.113,-.016,.27,.076,.24,.15)
    cylinder(hat,.036,.154,-.016,.023,.031,.023)
  }
  if(hatStyle===3){
    cylinder(hat,0,.124,0,.177,.041,.177)
    for(let i=0;i<6;i++){
      const x=.072*Math.sin(i*pi/3),z=.072*Math.cos(i*pi/3)
      flare(hat,x,.157,z,.049,.056,.045)
      oval(gold,x,.186,z,.025)
    }
    oval('#ff4987',0,.132,.092,.037,.042,.019)
  }
  if(hatStyle===4)for(const d of [-1,1]){
    oval(hat,.06*d,.159,-.005,.067,.173,.052,-d*.22)
    oval(blush,.06*d,.159,.008,.038,.128,.034,-d*.22)
  }
  if(hatStyle===5){
    oval(hat,0,.11,0,.247,.149,.23)
    cylinder(hat,0,.093,0,.26,.043,.246)
    oval(milk,0,.184,0,.059)
  }
  return finish()
}

export function personModel(p:Person):T.Group{
  const g=new T.Group()
  const {oval,box,flare,cylinder,finish}=part(g,'body')
  const {shirt,pants,shoes,outfit}=p
  oval(pants,0,.097,0,.135,.069,.109)
  flare(shirt,0,.15,0,.155,.106,.126)
  oval(shirt,0,.19,0,.128,.057,.11)
  if(outfit===0){
    oval(milk,0,.157,.061,.045,.045,.01)
    oval(gold,0,.157,.068,.027,.027,.009)
  }
  if(outfit===2){
    flare(shirt,0,.104,0,.199,.076,.163)
    for(let i=0;i<12;i++){
      const angle=i*pi/6
      oval(milk,.09*Math.cos(angle),.086,.073*Math.sin(angle),.014)
    }
    oval(pants,0,.157,.063,.104,.014,.016)
    for(const d of [-1,1])oval(pants,d*.015,.157,.075,.033,.022,.011,d*.4)
  }
  if(outfit===3)for(const h of [0,.033])cylinder(milk,0,.12+h,0,.146-h*.5,.012,.124-h*.4)
  if(outfit===4){
    oval(shirt,0,.201,-.041,.199,.085,.15)
    oval(shirt,0,.115,.058,.098,.039,.029)
  }
  if(outfit===1){
    box(pants,0,.125,.054,.097,.077,.023)
    box(shirt,0,.126,.068,.051,.028,.008)
    box(milk,0,.139,.071,.053,.006,.009)
  }
  for(const d of [-1,1]){
    if(outfit===1){
      box(pants,.038*d,.168,.044,.021,.07,.019,0,-.18)
      oval(gold,.038*d,.152,.068,.014)
    }
    if(outfit===4)oval(milk,d*.016,.16,.06,.009,.05,.012)
    if(outfit===5)oval(pants,d*.019,.182,.059,.047,.032,.022)
    const leg=part(g,'leg'+d,.036*d,.092,0)
    leg.oval(pants,0,-.037,0,.052,.093,.059)
    leg.oval(milk,0,-.073,.012,.064,.032,.098)
    leg.oval(shoes,0,-.062,.012,.063,.042,.096)
    leg.finish()
    const arm=part(g,'arm'+d,.064*d,.184,0)
    arm.oval(p.skin,.021*d,-.067,0,.041,.061,.046,-.28*d)
    arm.oval(shirt,.014*d,-.031,0,.054,.075,.066,.3*d)
    arm.finish()
  }
  finish()
  headModel(g,p)
  g.userData.person=p.id
  return g
}

export function animal(kind:number){
  const g=new T.Group()
  const {oval,flare,finish}=part(g,'pet')
  const coat=['', '#de8849','#ffc04a','#ffefe9','#ffdd41',milk,'#9b5236'][kind]
  const ear=kind===1?'#8e482b':kind===5?ink:coat
  oval(coat,0,.072,-.027,.107,.107,.157)
  oval(coat,0,.12,.036,.172,.151,.146)
  if(kind===6){
    for(const d of [-1,1]){
      oval(coat,d*.088,.137,.028,.069,.077,.045)
      oval('#ffc28e',d*.09,.137,.051,.047,.054,.016)
      oval('#ffdaae',d*.03,.129,.091,.079,.085,.029)
    }
    oval('#ffdaae',0,.097,.101,.095,.056,.038)
    oval(coat,-.008,.196,.023,.04,.056,.045,.55)
    for(let j=0;j<15;j++){
      const a=j*.33,r=.062-.002*j
      oval(coat,.046+Math.sin(a)*r,.148-Math.cos(a)*r,-.102,.023)
    }
  }
  for(const d of [-1,1]){
    for(const z of [-.073,.022])oval(ear,.032*d,.029,z,.037,.058,.045)
    if(kind===1)oval(ear,d*.082,.124,.027,.043,.117,.061,d*.21)
    if(kind===2)flare(ear,d*.057,.176,.03,.057,.065,.052,-d*.2)
    if(kind===3){
      oval(ear,d*.037,.211,.021,.04,.116,.039,-d*.19)
      oval(blush,d*.037,.211,.033,.024,.086,.028,-d*.19)
    }
    if(kind===5){
      oval(ink,.057*d,.178,.016,.057)
      oval(ink,.032*d,.124,.099,.043,.049,.018,d*.3)
    }
    oval(ink,.032*d,.124,.104,.016,.025,.017)
    oval(milk,.032*d-.003,.13,.112,.007)
  }
  oval(kind===4?'#ff842b':ink,0,.104,kind===6?.122:.111,kind===4?.066:.021,.017,kind===4?.053:.012)
  oval(coat,0,.091,-.104,.042,kind===2?.143:.056,.058,0,-.37)
  finish()
  return g
}

// Addresses are tile indices. Build a navigation graph only when streets or
// destinations change. No timers, per-frame searches, or networked positions.
const X=(n:number)=>n%size,Z=(n:number)=>Math.floor(n/size)
const dist=(a:number,b:number)=>Math.abs(X(a)-X(b))+Math.abs(Z(a)-Z(b))
function hash(id:string){
  let n=1337
  for(const char of id)n=Math.imul(n^char.charCodeAt(0),16777619)
  return n>>>0
}
function network(nodes:number[]){
  const allowed=new Set(nodes)
  const graph=new Map(nodes.map(n=>[n,[n-1,n+1,n-size,n+size].filter(m=>allowed.has(m)&&dist(n,m)===1)]))
  function search(start:number,end?:number){
    const visits=[start],via=new Map([[start,start]])
    for(const n of visits){
      if(n===end)break
      for(const next of graph.get(n)??[]){
        if(via.has(next))continue
        via.set(next,n)
        visits.push(next)
      }
    }
    return {visits,via}
  }
  function path(start:number,end:number){
    const {via}=search(start,end)
    if(!via.has(end))return [start]
    const route=[end]
    while(end!==start){end=via.get(end)!;route.push(end)}
    return route.reverse()
  }
  return {search,path}
}

function cityMap(world:World){
  const tiles=world.tiles
  const lots=Object.keys(tiles).map(Number)
  const streets=lots.filter(n=>['Bridge','Road'].includes(tiles[n].kind))
  let walks=streets.concat(lots.filter(n=>tiles[n].kind==='Path'))
  // An empty town is still a place to walk. Once roads exist, people use them.
  if(!walks.length)walks=Array.from({length:size*size},(_,i)=>i)
    .filter(n=>!tiles[n]&&!wet(world,X(n),Z(n)))
  const paths=network(walks),drives=network(streets)
  const nearest=(n:number,choices:number[])=>choices.reduce((a,b)=>dist(n,b)<dist(n,a)?b:a,choices[0]??n)
  return {lots,walks,streets,paths,drives,nearest,tiles,walk:sidewalks(world,walks)}
}
type City=ReturnType<typeof cityMap>
const jobs:Record<string,Kind>={
  Baker:'Bakery',Doctor:'Hospital',Teacher:'School',Firefighter:'Fire Station',
  Librarian:'Library',Barista:'Cafe',Vet:'Pet Shop',Artist:'Town Hall',Student:'School',
  Builder:'Town Hall',Sailor:'Lighthouse',Shopkeeper:'Shop'
}
const hobbies:Record<string,Kind>={
  Reading:'Library',Dancing:'Carousel',Gardening:'Garden',Movies:'Cinema',Swimming:'Pool',
  Pets:'Pet Shop',Sports:'Playground',Rides:'Ferris Wheel',Music:'Park',Exploring:'Aquarium'
}
type Thought='heart'|'treat'|'moon'|'notes'|'sun'|'flower'
type Visit={time:number,spot:number,action:string,icon:Thought}
function schedule(city:City,p:Person,seed:number){
  const {nearest,lots,walks,paths,tiles}=city
  const home=nearest(p.home,walks)
  const reachable=paths.search(home).visits
  const entries:Visit[]=[]
  // Plan from a rested morning using the same clock and street graph on
  // every device. Walking and play use more energy than staying at work.
  let hunger=75,energy=100,here=home
  const stops=lots.map(n=>({n,spot:nearest(n,reachable)})).filter(s=>dist(s.spot,s.n)<=2)
  const appetite=13+seed%5
  function go(time:number,spot:number,action:string,icon:Thought){
    const blocks=paths.path(here,spot).length-1
    entries.push({time,spot,action,icon})
    hunger+=blocks*.23
    energy-=blocks*.18
    here=spot
  }
  function visit(time:number,wanted:Kind[],activity:string,icon:Thought){
    const options=stops.filter(s=>wanted.includes(tiles[s.n].kind))
    if(options.length){
      const target=options[(seed+Math.floor(time*2))%options.length]
      go(time,target.spot,activity+' · '+(tiles[target.n].name||tiles[target.n].kind),icon)
    }else go(time,reachable[hash(p.id+time)%reachable.length],p.pet?'Out with my pet':'Exploring town','sun')
  }
  const food=stops.filter(s=>dist(s.spot,s.n)===1&&['Bakery','Cafe','Ice Cream','Shop'].includes(tiles[s.n].kind))
  let last=''
  for(let time=6.5;time<=22;time+=.5){
    if(energy<=14||time===22){
      go(time,home,'Sweet dreams','moon')
      break
    }
    if(hunger>=70){
      // Breadth-first street order finds the closest reachable place, even
      // when the shop across the river looks nearer as the crow flies.
      const order=paths.search(here).visits
      const cafes=new Map(food.map(f=>[f.spot,f.n]))
      const stop=order.find(n=>cafes.has(n))
      const destination=stop===undefined?null:tiles[cafes.get(stop)!]
      go(time,stop??home,destination?'Eating · '+(destination.name||destination.kind):'Eating at home','treat')
      hunger=0
      last=''
    }else{
      const activity=time<8?'morning':time<12?'work':time<14?'errands':time<17?'play':time<19?'friends':'night'
      if(activity!==last){
        if(activity==='morning')visit(time,['Park','Garden'],'Morning stroll','sun')
        if(activity==='work')visit(time,[jobs[p.job]??'School'],p.job==='Student'?'Studying':'At work','sun')
        if(activity==='errands')visit(time,['Shop','Pet Shop','Town Hall','Library'],'Running errands','flower')
        if(activity==='play')visit(time,[hobbies[p.hobby]??'Playground'],p.hobby,'notes')
        if(activity==='friends')visit(time,['Fountain','Garden','Playground','Park'],'Meeting friends','heart')
        if(activity==='night')visit(time,['Cinema','Ferris Wheel','Train Station','Carousel'],'An evening out','notes')
        last=activity
      }
    }
    const active=last==='play'||last==='morning'
    hunger+=appetite*.5+(active?2:0)
    energy-=2.15+(seed%6)*.08+(active?.95:0)
  }
  return entries.map((to,i)=>{
    const from=entries[(i+entries.length-1)%entries.length]
    const next=entries[(i+1)%entries.length]
    const route=paths.path(from.spot,to.spot)
    const duration=((next.time-to.time+24)%24)*daySeconds/24
    const walkTime=Math.min(duration*.86,(route.length-1)/(.64+(seed%21)*.015))
    return {...to,route,walkTime}
  })
}
type Plan=ReturnType<typeof schedule>
function currentVisit(plan:Plan,hour:number,seed:number){
  // Stagger departures, with a few night-shift residents.
  const local=(hour+24+(seed%131-65)/60+(seed%5===0?10:0))%24
  let i=plan.length-1
  while(i>0&&plan[i].time>local)i--
  const visit=plan[local<plan[0].time?plan.length-1:i]
  const elapsed=(local-visit.time+24)%24*daySeconds/24
  const walking=elapsed<visit.walkTime
  const step=walking?(visit.route.length-1)*elapsed/visit.walkTime:visit.route.length-1
  return {visit,walking,step,progress:walking?elapsed/visit.walkTime:1}
}

// Offset lanes in both straight runs and at corners. Blend the corner
// offsets into the next segment rather than snapping sideways at a bend.
type Stops=Map<number,{x:number,z:number}>
function bikePosition(route:number[],step:number,lane:number,city:City){
  const end=route.length-1
  const i=Math.min(Math.max(0,Math.floor(step)),Math.max(0,end-1))
  const f=Math.max(0,Math.min(1,step-i))
  function knot(j:number){
    const n=route[j]
    const prev=route[j-1]??n,next=route[j+1]??n
    const kind=city.tiles[n]?.kind
    const terminal=j===0||j===end
    const shift=kind==='Path'||!kind||terminal?0:kind==='Bridge'?lane*.78:lane
    return {x:X(n)+(Math.sign(Z(next)-Z(prev))*shift),
      z:Z(n)+(-Math.sign(X(next)-X(prev))*shift),y:kind==='Bridge'?.1:kind?.025:.004}
  }
  const a=knot(i),b=end?knot(i+1):a
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:a.y+(b.y-a.y)*f,
    yaw:Math.atan2(b.x-a.x,b.z-a.z)}
}

// Hand-drawn symbols always face the camera. There is one texture per
// thought in the entire town, including the little trailing bubble.
function thought(icon:Thought){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const c=canvas.getContext('2d')!
  function disc(x:number,y:number,r:number,fill:string,stroke=false){
    c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=fill;c.fill()
    if(stroke){c.lineWidth=5;c.strokeStyle=ink;c.stroke()}
  }
  disc(34,110,8,milk,true)
  disc(64,53,47,milk,true)
  if(icon==='heart'){
    c.fillStyle='#ff4964'
    c.fill(new Path2D('M64 85 C55 75 21 53 37 32 Q52 17 64 37 Q78 17 92 32 C108 53 73 76 64 85'))
  }else if(icon==='notes'){
    disc(47,73,11,'#9250bf');disc(81,63,11,'#9250bf')
    c.fillStyle='#9250bf';c.fill(new Path2D('M50 74V36L92 24V64H84V39L58 46V74Z'))
  }else if(icon==='flower'){
    for(let i=0;i<5;i++)disc(64+19*Math.sin(i*2*pi/5),53-19*Math.cos(i*2*pi/5),14,'#f963b5')
    disc(64,53,13,gold)
  }else if(icon==='treat'){
    c.fillStyle='#d18941';c.fill(new Path2D('M42 52H86L64 87Z'))
    disc(64,43,23,'#fa748e');disc(57,35,6,'#ffd8b3')
  }else if(icon==='moon'){
    disc(60,54,29,'#6565df');disc(73,43,25,milk);disc(79,44,7,gold)
  }else{
    disc(64,53,21,gold)
    for(let i=0;i<8;i++)disc(64+31*Math.cos(pi*i/4),53+31*Math.sin(pi*i/4),4,gold)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return new T.SpriteMaterial({map,transparent:true,depthWrite:false})
}

function release(g:T.Group){
  g.removeFromParent()
  g.traverse(m=>{
    if(m instanceof T.Mesh){
      m.geometry.dispose()
      m.material.dispose()
    }
  })
}

function resident(p:Person,city:City){
  const model=personModel(p),buddy=p.pet?animal(p.pet):null
  if(buddy)buddy.userData.person=p.id
  const seed=hash(p.id)
  const limb=(name:string)=>model.getObjectByName(name)!
  return {model,buddy,p,seed,walks:new WeakMap<Plan[number],Walk>(),stops:new Map() as Stops,petStops:new Map() as Stops,signature:JSON.stringify(p),plan:schedule(city,p,seed),
    head:limb('head'),arms:[limb('arm-1'),limb('arm1')],legs:[limb('leg-1'),limb('leg1')],
    bubble:null as T.Sprite|null}
}
type Actor=ReturnType<typeof resident>
export const releaseSeconds=6
type Trip={
  pauseAfterArrival?:boolean
  released?:{until:number,inside:number|null,pet?:T.Vector3}
  destination:number,visit:Plan[number],start:number,origin:T.Vector3,returning:boolean
}

// Share a sidewalk instead of piling several friends on the same point.
// The same landing is used for arrival and departure, including overnight.
function assignStops(city:City,actors:Map<string,Actor>,trips:Map<string,Trip>){
  const guests=new Map<number,Actor[]>()
  for(const a of actors.values()){
    a.walks=new WeakMap()
    a.stops.clear()
    a.petStops.clear()
    const stops=new Set(a.plan.map(v=>v.spot))
    const trip=trips.get(a.p.id)
    if(trip)stops.add(trip.visit.spot)
    for(const n of stops){
      if(!guests.has(n))guests.set(n,[])
      guests.get(n)!.push(a)
    }
  }
  for(const [n,list] of guests){
    const kind=city.tiles[n]?.kind
    const street=(k:number)=>city.walks.includes(k)
    const north=street(n-size),south=street(n+size)
    const west=X(n)>0&&street(n-1),east=X(n)<size-1&&street(n+1)
    const vertical=north||south
    const junction=kind==='Road'&&vertical&&(east||west)
    const side=kind==='Road'?.425:kind==='Bridge'?.32:.15
    list.sort((a,b)=>a.seed-b.seed).forEach((a,i)=>{
      // Stand in single file along the curb. At crossings only the four
      // corners are pavement, so continue onto the adjoining sidewalk.
      const trip=trips.get(a.p.id)
      const goal=trip&&!trip.returning&&trip.visit.spot===n?trip.destination:a.p.home
      const toward=vertical?X(goal)-X(n):Z(goal)-Z(n)
      const offset=side*(dist(goal,n)===1&&toward?Math.sign(toward):i%2?1:-1)
      const count=Math.ceil((list.length-i%2)/2)
      const drift=(Math.floor(i/2)-(count-1)*.5)*Math.min(.48,.68/count)
      const direction=junction&&dist(goal,n)===1&&Z(goal)!==Z(n)
        ?Math.sign(Z(goal)-Z(n)):south&&(!north||i%4<2)?1:-1
      const along=junction?direction*side:drift
      const companion=junction?direction*.66:along+(along>0?-.24:.24)
      const place=(d:number)=>vertical?{x:offset,z:d}:{x:d,z:offset}
      a.stops.set(n,place(along))
      a.petStops.set(n,place(companion))
    })
  }
}

function traffic(city:City){
  if(city.streets.length<4)return []
  const {drives,streets}=city
  const bikes=[]
  const paints=['#ff6a66','#ffb130','#5d90f3','#8c5dec','#3cdfbd','#ff83a9']
  const count=Math.min(paints.length,Math.ceil(streets.length/30))
  for(let i=0;i<count;i++){
    const start=streets[Math.floor(streets.length*(i+.5)/count)]
    const {visits}=drives.search(start)
    if(visits.length<4)continue
    const end=visits[visits.length-1]
    const route=drives.path(start,end)
    const kid=personModel({...newPerson(30+i,-1),hatStyle:0})
    const bike=cyclist(kid,{...starter,frame:paints[i],rims:paints[(i+2)%6],extra:extras[i%4]})
    bikes.push({route,...bike,delay:0,speed:1.18+i*.07})
  }
  return bikes
}
export function createLife(scene:T.Scene){
  const people=new Map<string,T.Group>()
  const actors=new Map<string,Actor>()
  const thoughts=new Map<Thought,T.SpriteMaterial>()
  const meetings=new Map<number,Actor>()
  const trips=new Map<string,Trip>()
  let clock=0
  let player:string|null=null
  let outside=false
  function control(id:string|null){
    if(id===player)return
    if(player){
      const actor=actors.get(player)
      if(actor&&city.walks.length){
        const {model,buddy}=actor
        const origin=model.position.clone()
        const tile=Math.round(origin.z)*size+Math.round(origin.x)
        const spot=city.nearest(tile,city.walks)
        const inside=model.userData.inside??null
        const visit:Plan[number]={spot,route:[spot],walkTime:0,time:0,action:'Taking a break',icon:'sun'}
        // The player may release halfway across a street. Clear the crossing
        // before pausing rather than waiting in the traffic lane.
        const dx=Math.abs(origin.x-X(spot)),dz=Math.abs(origin.z-Z(spot))
        const crossing=city.tiles[spot]?.kind==='Road'&&((dx<.345&&dz<.345)||
          (dx<.345&&city.walks.includes(spot+Math.sign(origin.z-Z(spot))*size))||
          (dz<.345&&city.walks.includes(spot+Math.sign(origin.x-X(spot)))))
        const current=trips.get(player)
        if(crossing&&current&&clock-current.start<current.visit.walkTime){
          current.pauseAfterArrival=true
        }else{
          trips.set(player,{destination:inside??spot,visit,start:clock,origin,returning:false,
            released:{until:clock+releaseSeconds,inside,pet:buddy?.position.clone()}})
        }
      }else trips.delete(player)
    }
    player=id
    outside=false
    if(id){
      const model=people.get(id)
      trips.delete(id)
      if(model){model.userData.inside=null;model.userData.released=false}
    }
    assignStops(city,actors,trips)
  }
  function leave(){
    outside=true
    if(player){
      const model=people.get(player)
      if(model)model.userData.inside=null
    }
  }
  let residents:Actor[]=[]
  let city:City
  let previousLayout=''
  let bikes:ReturnType<typeof traffic>=[]
  function remove(a:Actor){
    release(a.model)
    if(a.buddy)release(a.buddy)
    actors.delete(a.p.id)
    people.delete(a.p.id)
  }
  function sync(world:World){
    const layout=JSON.stringify([world.ground,Object.entries(world.tiles).map(([n,t])=>[n,t.kind,t.name,t.crossing])])
    const replan=previousLayout!==layout
    if(replan){
      for(const [id,trip] of trips){
        if(!world.tiles[trip.destination]||trip.visit.route.some(n=>city.tiles[n]?.kind!==world.tiles[n]?.kind))trips.delete(id)
      }
      previousLayout=layout
      city=cityMap(world)
      bikes.forEach(bike=>release(bike.model))
      bikes=traffic(city)
      bikes.forEach(bike=>scene.add(bike.model))
    }
    let changed=replan
    for(const a of actors.values())if(!world.people[a.p.id]){trips.delete(a.p.id);remove(a);changed=true}
    for(const p of Object.values(world.people)){
      const prior=actors.get(p.id)
      if(prior?.signature===JSON.stringify(p)){
        if(replan)prior.plan=schedule(city,p,prior.seed)
        continue
      }
      changed=true
      if(prior)remove(prior)
      if(prior?.p.home!==p.home)trips.delete(p.id)
      const a=resident(p,city)
      people.set(p.id,a.model)
      actors.set(p.id,a)
      scene.add(a.model)
      if(a.buddy)scene.add(a.buddy)
    }
    if(changed){
      assignStops(city,actors,trips)
      residents=[...actors.values()].sort((a,b)=>a.seed-b.seed)
    }
  }
  function bubble(a:Actor,icon:Thought,t:number,visible:boolean){
    if(!visible||typeof document==='undefined'){
      if(a.bubble)a.bubble.visible=false
      return
    }
    if(!thoughts.has(icon))thoughts.set(icon,thought(icon))
    const mat=thoughts.get(icon)!
    if(!a.bubble){
      a.bubble=new T.Sprite(mat)
      a.model.add(a.bubble)
    }
    a.bubble.visible=true
    a.bubble.material=mat
    a.bubble.position.set(.07,.69+.016*Math.sin(t*4),0)
    a.bubble.scale.setScalar(.31)
  }
  // Directions are local play. Keep saved homes and the daily plan intact.
  function send(id:string,destination:number){
    const a=actors.get(id),tile=city.tiles[destination]
    if(!a||!tile||!city.walks.length)return false
    const {x,z}=a.model.position
    const start=city.walks.reduce((best,n)=>
      Math.hypot(X(n)-x,Z(n)-z)<Math.hypot(X(best)-x,Z(best)-z)?n:best)
    const distance=dist(city.nearest(destination,city.walks),destination)
    const spot=city.paths.search(start).visits.find(n=>dist(n,destination)===distance)
    if(spot===undefined||distance>2)return false
    const route=city.paths.path(start,spot)
    if(id===player)outside=false
    const action=destination===a.p.home?'home':tile.name||tile.kind
    const visit:Plan[number]={route,spot,time:0,action,icon:'heart',walkTime:Math.max(.35,(route.length-1)/(player===id?2.7:1.55))}
    trips.set(id,{destination,visit,start:clock,origin:a.model.position.clone(),returning:false})
    assignStops(city,actors,trips)
    // A nearby door may require a long walk to the next marked crossing.
    const stop=a.stops.get(spot)!
    const path=city.walk(start,spot,a.model.position.clone(),{
      x:X(spot)+stop.x,z:Z(spot)+stop.z,y:city.tiles[spot]?.kind==='Bridge'?.1:.025
    })
    visit.walkTime=Math.max(.35,path.length/(player===id?2.7:1.55))
    a.walks.set(visit,path)
    return true
  }
  function journey(a:Actor,hour:number){
    const usual=currentVisit(a.plan,hour,a.seed)
    let trip=trips.get(a.p.id)
    if(!trip&&player===a.p.id){
      // A player can wait indefinitely, even across the next day's schedule.
      const {x,z}=a.model.position
      const spot=a.model.userData.activity&&city.walks.length
        ?city.nearest(Math.round(z)*size+Math.round(x),city.walks)
        :usual.visit.route[Math.round(usual.step)]
      const visit:Plan[number]={spot,route:[spot],walkTime:.1,time:0,action:'Ready',icon:'heart'}
      trip={destination:spot,visit,start:clock-1,origin:a.model.position.clone(),returning:false}
      trips.set(a.p.id,trip)
      assignStops(city,actors,trips)
    }
    if(!trip)return usual
    if(trip.released){
      // Join the current schedule on foot from the exact release position.
      const target=usual.visit.spot
      const offset=a.stops.get(target)!
      const path=city.walk(trip.visit.spot,target,trip.origin,{
        x:X(target)+offset.x,z:Z(target)+offset.z,y:city.tiles[target]?.kind==='Bridge'?.1:.025
      })
      trip.start=trip.released.until
      trip.released=undefined
      trip.returning=true
      trip.visit={...usual.visit,route:city.paths.path(trip.visit.spot,target),walkTime:Math.max(.15,path.length/1.1)}
      a.walks.set(trip.visit,path)
    }
    const elapsed=clock-trip.start
    if(player!==a.p.id&&elapsed>=trip.visit.walkTime+(trip.returning?0:trip.pauseAfterArrival?releaseSeconds:45)){
      if(usual.visit.spot===trip.visit.spot){
        if(!usual.walking){trips.delete(a.p.id);return usual}
      }else{
        const route=city.paths.path(trip.visit.spot,usual.visit.spot)
        trip.visit={...usual.visit,route,walkTime:(route.length-1)/1.55}
        trip.returning=true
        trip.start=clock
        trip.origin.copy(a.model.position)
      }
    }
    const visit=trip.visit
    const progress=Math.min(1,(clock-trip.start)/visit.walkTime)
    return {visit,progress,walking:progress<1,step:progress*(visit.route.length-1)}
  }
  function update(seconds:number,hour:number,following:string|null=null){
    const dt=Math.min(.25,Math.max(0,seconds-clock))
    clock=seconds
    const reserved=new Map<number,number>()
    meetings.clear()
    for(const a of residents){
      const {model,buddy,seed,head,arms,legs}=a
      const t=seconds+seed%257
      const pause=trips.get(a.p.id)?.released
      model.userData.released=!!pause&&pause.until>seconds
      if(pause&&pause.until>seconds){
        model.position.copy(trips.get(a.p.id)!.origin)
        model.userData.inside=pause.inside
        model.userData.activity='Taking a break'
        model.visible=pause.inside===null||following===a.p.id
        if(buddy&&pause.pet){
          buddy.position.copy(pause.pet)
          buddy.visible=model.visible
        }
        head.rotation.y=.2*Math.sin(t*2)
        bubble(a,'heart',t,pause.until-seconds>4.6)
        continue
      }
      model.scale.setScalar(1)
      model.rotation.x=model.rotation.z=0
      const {visit,walking,progress}=journey(a,hour)
      const trip=trips.get(a.p.id)
      const directed=trip&&!trip.returning
      const door=directed?trip.destination:a.p.home
      const inside=!(outside&&a.p.id===player)&&!walking&&(directed||visit.icon==='moon'||visit.action==='Eating at home')&&
        buildings.some(k=>k===city.tiles[door]?.kind)
      model.userData.arrived=directed&&!walking?door:null
      model.userData.inside=inside?door:null
      model.visible=!inside||following===a.p.id||player===a.p.id
      if(buddy)buddy.visible=model.visible
      const sleep=!walking&&visit.icon==='moon'
      let walk=a.walks.get(visit)
      if(!walk){
        const first=visit.route[0],last=visit.spot
        const landing=(n:number)=>{
          const offset=a.stops.get(n)
          return {x:X(n)+(offset?.x??0),z:Z(n)+(offset?.z??0),y:city.tiles[n]?.kind==='Bridge'?.1:.025}
        }
        const to=landing(last)
        const from=trip&&visit.action!=='Ready'?trip.origin:landing(first)
        walk=city.walk(first,last,from,to)
        a.walks.set(visit,walk)
      }
      const traveled=progress*walk.length
      model.userData.distance=walking?traveled:null
      const spot=along(walk,traveled)
      model.userData.groundY=spot.y
      // Reserve the whole crossing before stepping off the curb. Keep it
      // reserved until the pet has made it to the far sidewalk too.
      if(walking&&bikes.length){
        const lookAhead=traveled+walk.length/visit.walkTime*1.2
        for(let i=1;i<walk.points.length&&walk.distances[i-1]<=lookAhead;i++){
          if(walk.distances[i]<traveled-(buddy?.25:0))continue
          const p:Walk['points'][number]=walk.points[i-1],q:Walk['points'][number]=walk.points[i]
          const x=(p.x+q.x)/2,z=(p.z+q.z)/2
          const n=Math.round(z)*size+Math.round(x)
          if(city.tiles[n]?.kind!=='Road')continue
          const dx=Math.abs(x-Math.round(x)),dz=Math.abs(z-Math.round(z))
          if(dx<.345&&dz<.345||dx<.345&&city.walks.includes(n+Math.sign(z-Math.round(z))*size)||
            dz<.345&&city.walks.includes(n+Math.sign(x-Math.round(x))))reserved.set(n,Math.max(dx,dz)>.36?.72:.34)
        }
      }
      const bounce=Math.sin(t*13)
      const wave=!sleep&&!walking&&t%7<(a.p.personality==='Shy'?.4:1.8)
      const dance=!walking&&!sleep&&(visit.icon==='notes'||a.p.personality==='Silly')
      const seeking=visit.icon==='treat'?'Hungry · '+visit.action.replace(/^Eating(?: · | at )/,''):visit.icon==='moon'?'Sleepy · Going home':'Walking · '+visit.action
      model.userData.activity=player===a.p.id&&!walking&&(visit.action==='Ready'||outside)?'Tap a place to go':directed?(walking?(visit.action==='home'?'Going home':'Going to '+visit.action):'At '+visit.action):walking?seeking:visit.action
      model.position.set(spot.x,spot.y+(walking?.026*Math.abs(bounce):dance?.055*Math.abs(bounce):0),spot.z)
      model.rotation.y=walking?spot.yaw:sleep?.55:.62+.44*Math.sin(t*1.33)
      head.rotation.x=sleep?.37+.055*Math.sin(t*1.5):-.09+.05*Math.cos(t*3)
      head.rotation.z=.075*Math.sin(t*2.2)
      head.rotation.y=.18*Math.sin(t*2.7)
      const swing=walking?.68*bounce:0
      for(let i=0;i<2;i++){
        const side=i?1:-1
        legs[i].rotation.x=swing*side
        arms[i].rotation.x=-swing*side
        arms[i].rotation.z=wave&&i?2.25+.3*Math.sin(t*14):dance?side*(1+.4*bounce):0
      }
      if(buddy){
        buddy.rotation.set(0,0,0);buddy.scale.setScalar(1)
        const left=walk.length-traveled
        const trail=along(walk,traveled-Math.min(.24,left))
        if(left<.12||traveled<.12){
          const end=left<.12
          const n=end?visit.spot:visit.route[0]
          const rest=a.petStops.get(n)
          if(rest){
            const blend=1-(end?left:traveled)/.12
            const dx=X(n)+rest.x-trail.x,dz=Z(n)+rest.z-trail.z
            if(Math.hypot(dx,dz)<.65){trail.x+=dx*blend;trail.z+=dz*blend}
          }
        }
        buddy.position.set(trail.x,trail.y+.019*Math.abs(Math.cos(t*15)),trail.z)
        buddy.rotation.y=walking?trail.yaw:model.rotation.y-.4
      }
      bubble(a,visit.icon,t,t%17<3.4||walking&&['treat','moon'].includes(visit.icon))
      // Neighbors at the same stop greet one another in little pairs.
      if(!trip&&!inside&&!walking&&!sleep&&visit.icon!=='treat'&&seconds%13<5){
        const b=meetings.get(visit.spot)
        if(!b){meetings.set(visit.spot,a);continue}
        meetings.delete(visit.spot)
        const here=model.position,there=b.model.position
        const toward=Math.atan2(there.x-here.x,there.z-here.z)
        model.rotation.y=toward
        b.model.rotation.y=toward+pi
        model.userData.activity='Chatting with '+b.p.name
        b.model.userData.activity='Chatting with '+a.p.name
        bubble(a,'heart',t,true)
        bubble(b,'heart',t,false)
      }
    }
    for(const bike of bikes){
      const {route,model,speed}=bike
      const length=route.length-1
      function drive(time:number){
        const phase=(time*speed)%(length*2)
        const back=phase>length
        const pos=bikePosition(route,back?length*2-phase:phase,back?-.155:.155,city)
        if(back)pos.yaw+=pi
        return pos
      }
      let point=drive(seconds-bike.delay)
      if(reserved.size){
        const ahead=drive(seconds-bike.delay+.24)
        let wait=false
        for(const [n,clearance] of reserved){
          const d=Math.hypot(point.x-X(n),point.z-Z(n))
          if(d<clearance+.27&&d>clearance&&Math.hypot(ahead.x-X(n),ahead.z-Z(n))<d)wait=true
        }
        if(wait){
          bike.delay+=dt
          point=drive(seconds-bike.delay)
        }
      }
      model.position.set(point.x,point.y,point.z)
      model.rotation.y=point.yaw
      bike.pedal((seconds-bike.delay)*speed)
    }
  }
  function dispose(){
    actors.forEach(remove)
    bikes.forEach(bike=>release(bike.model))
    thoughts.forEach(mat=>{mat.map?.dispose();mat.dispose()})
    thoughts.clear();meetings.clear();residents=[];bikes=[];previousLayout=''
  }
  return {sync,update,people,send,control,leave,dispose,buddy:(id:string)=>actors.get(id)?.buddy}
}
