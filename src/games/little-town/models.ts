import * as T from 'three'
import {floorCount,type Tile} from './town.ts'

// The town is built from the same handful of unit meshes at every zoom level.
// Chamfered edges give the larger pieces a molded, painted-wood look.
function bevel(){
  const geo=new T.BoxGeometry(1,1,1,3,3,3)
  const {position,normal}=geo.attributes
  const v=new T.Vector3(),n=new T.Vector3()
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i)
    n.set(Math.abs(v.x)>.4?Math.sign(v.x):0,Math.abs(v.y)>.4?Math.sign(v.y):0,Math.abs(v.z)>.4?Math.sign(v.z):0).normalize()
    position.setXYZ(i,Math.sign(v.x)*.42+n.x*.08,Math.sign(v.y)*.42+n.y*.08,Math.sign(v.z)*.42+n.z*.08)
    normal.setXYZ(i,n.x,n.y,n.z)
  }
  return geo
}
const cube=new T.BoxGeometry(),soft=bevel(),orb=new T.SphereGeometry(.5,10,7)
const tube=new T.CylinderGeometry(.5,.5,1,14),cone=new T.CylinderGeometry(.035,.5,1,12)
const triangle=new T.CylinderGeometry(.5,.5,1,3).rotateX(-Math.PI/2).translate(0,-.125,0).scale(2/Math.sqrt(3),4/3,1)
const paint=new Map<string,T.MeshStandardMaterial>()
const milk='#fff7db',snow='#fffdf7',ink='#283857',glass='#5189ad',sky='#b8f7ff',pine='#178677',leaf='#49c47c',mint='#98e46f',
  wood='#b96a46',oak='#ffbb72',lemon='#ffca39',cherry='#f34458',pink='#ff91b8',blue='#4284eb',pool='#44d9ef',lilac='#a080eb'
type G=T.Group
function part(g:G,geo:T.BufferGeometry,c:string,x:number,y:number,z:number,w:number,h:number,d:number){
  let material=paint.get(c)
  if(!material){
    material=new T.MeshStandardMaterial({color:c,roughness:.8})
    paint.set(c,material)
  }
  const m=new T.Mesh(geo,material)
  m.scale.set(w,h,d)
  m.position.set(x,y,z)
  m.castShadow=m.receiveShadow=true
  g.add(m)
  return m
}
function group(g:G,x=0,y=0,z=0,scale=1){
  const p=new T.Group()
  p.position.set(x,y,z)
  p.scale.setScalar(scale)
  g.add(p)
  return p
}
function box(g:G,c:string,x:number,y:number,z:number,w:number,h:number,d:number,round=false){
  return part(g,round?soft:cube,c,x,y,z,w,h,d)
}
function ball(g:G,c:string,x:number,y:number,z:number,w:number,h=w,d=w){
  return part(g,orb,c,x,y,z,w,h,d)
}
function post(g:G,c:string,x:number,y:number,z:number,w:number,h:number,d=w){
  return part(g,tube,c,x,y,z,w,h,d)
}
function badge(g:G,c:string,x:number,y:number,z:number,w:number,d=.03){
  const b=post(g,c,x,y,z,w,d)
  b.rotation.x=Math.PI/2
  return b
}
const sides=[-1,1]
const quarter=Math.PI/2

function tree(g:G,x:number,z:number,s=1,style='apple'){
  const p=group(g,x,0,z,s)
  post(p,wood,0,.2,0,.095,.4)
  if(style==='pine'){
    for(let i=0;i<3;i++)part(p,cone,[pine,'#27a481','#4cca8b'][i],0,.39+.17*i,0,.58-.085*i,.43,.58-.085*i)
  }else if(style==='palm'){
    post(p,wood,0,.51,0,.078,.45)
    for(let i=0;i<7;i++){
      const frond=group(p,0,.71,0)
      frond.rotation.y=i*2.4
      ball(frond,[pine,leaf,mint][i%3],.16,0,0,.48,.105,.17).rotation.z=i%2?.24:-.2
    }
    ball(p,wood,0,.64,.07,.12)
  }else{
    const bloom=style==='blossom'
    ball(p,bloom?'#f979a4':pine,0,.49,0,.63,.55,.6)
    ball(p,bloom?pink:leaf,-.085,.62,0,.55,.54,.52)
    ball(p,bloom?'#ffbed1':mint,.12,.68,.07,.37,.39,.38)
    if(style==='apple')for(const [u,v,w] of [[-.2,.61,.208],[.1,.52,.275],[.26,.59,-.1],[-.09,.77,-.19]])ball(p,cherry,u,v,w,.08)
  }
}
function flowers(g:G,x:number,y:number,z:number,c:string,s=1){
  const p=group(g,x,y,z,s)
  ball(p,pine,0,.06,0,.31,.17,.19)
  for(const d of [-1,0,1])ball(p,d===0?milk:c,d*.092,d===0?.16:.123,.02,.091)
}
function bench(g:G,x:number,z:number,c=oak){
  const p=group(g,x,0,z)
  for(const d of sides)box(p,ink,d*.225,.095,0,.043,.19,.19)
  box(p,c,0,.19,0,.65,.05,.23,true)
  box(p,c,0,.312,-.106,.65,.17,.045,true).rotation.x=-.14
}
function lamp(g:G,x:number,z:number){
  post(g,ink,x,.35,z,.042,.7)
  post(g,ink,x,.07,z,.094,.14)
  ball(g,'#fff59d',x,.72,z,.15,.2,.15)
  part(g,cone,ink,x,.836,z,.22,.108,.22)
  ball(g,lemon,x,.899,z,.046)
}
function road(g:G,links:number,n:number,crossing?:boolean){
  const gray='#646f88'
  box(g,'#e4dcd1',0,.009,0,.999,.018,.999)
  box(g,gray,0,.019,0,.69,.005,.69)
  for(let i=0;i<4;i++){
    const arm=group(g)
    arm.rotation.y=-i*quarter
    if(links&(1<<i)){
      box(arm,gray,0,.019,-.4225,.69,.005,.155)
      box(arm,milk,0,.022,-.405,.025,.003,.154)
    }else box(arm,'#fff1db',0,.029,-.35,.69,.022,.037)
  }
  const junction=[7,11,13,14,15].includes(links)
  const northSouth=!!(links&5)
  const marked=crossing??(junction||((links===5||links===10)&&(northSouth?Math.floor(n/32):n%32)%6===0))
  if(!marked&&(links===5||links===10))box(g,milk,0,.022,0,.025,.003,.28).rotation.y=links===5?0:quarter
  if(marked){
    const directions=junction?[0,1,2,3].filter(i=>links&(1<<i)):[northSouth?0:1]
    for(const i of directions){
      const strip=group(g)
      strip.rotation.y=-i*quarter
      for(let j=-2;j<=2;j++)box(strip,milk,j*.118,.025,junction?-.292:0,.074,.005,junction?.101:.237)
    }
  }
}
function windowPane(g:G,x:number,y:number,z:number,c:string,w=.154,h=.172){
  box(g,c,x,y,z,w,h,.035,true)
  box(g,glass,x,y,z+.019,w*.8,h*.8,.016)
  box(g,sky,x,y+.016,z+.028,w*.64,h*.54,.006)
  box(g,milk,x,y,z+.034,.014,h*.85,.012)
  box(g,c,x,y-h*.5,z+.018,w+.026,.023,.06)
}
function clock(g:G,x:number,y:number,z:number,r:number){
  badge(g,ink,x,y,z,r)
  badge(g,milk,x,y,z+.011,r*.82)
  box(g,ink,x,y+.12*r,z+.03,.016,r*.3,.014)
  box(g,ink,x+r*.1,y,z+.03,r*.25,.016,.014)
  badge(g,cherry,x,y,z+.04,.03)
}
function pennant(g:G,x:number,y:number,z:number,c:string){
  post(g,ink,x,y+.117,z,.015,.25)
  ball(g,lemon,x,y+.25,z,.03)
  box(g,c,x+.097,y+.19,z,.185,.093,.012)
}
function roof(g:G,t:Tile,y:number){
  const {style,wall,roof,trim}=t
  box(g,trim,0,y,0,.839,.07,.716,true)
  if(style===0||style===2){
    const h=style===2?.32:.218
    part(g,triangle,wall,0,y+h*.5,0,.817,h,.68)
    for(const d of sides){
      const r=group(g,.22*d,y+h*.5+.028,0)
      r.rotation.z=-d*Math.atan(h/.44)
      const w=Math.hypot(.44,h)
      box(r,roof,0,0,0,w+.045,.075,.806,true)
      for(const a of [-.24,0,.24])box(r,roof,0,.037,a,w+.038,.014,.021)
      box(r,trim,0,0,.405,w+.042,.043,.019)
    }
    post(g,roof,0,y+h+.045,0,.091,.83).rotation.x=quarter
    if(t.kind==='School'||t.kind==='Town Hall'||t.kind==='Train Station')clock(g,0,y+.113,.37,.177)
    else {
      badge(g,trim,0,y+.1,.347,.107)
      badge(g,glass,0,y+.1,.358,.067)
    }
    if(style===2){
      box(g,wall,-.264,y+.212,-.154,.119,.25,.129,true)
      box(g,trim,-.264,y+.345,-.154,.158,.05,.164)
    }
  }else{
    box(g,roof,0,y+.062,0,.878,.102,.756,true)
    box(g,trim,0,y+.122,0,.729,.028,.613,true)
    if(style===1){
      box(g,roof,-.205,y+.178,-.135,.206,.143,.199,true)
      post(g,ink,-.205,y+.253,-.135,.117,.018)
    }else{
      for(const z of [-.119,.124]){
        box(g,ink,0,y+.175,z,.56,.032,.21).rotation.x=.26
        for(const x of [-.185,0,.185])box(g,blue,x,y+.19,z,.163,.021,.192).rotation.x=.26
      }
    }
  }
}

function decorate(g:G,t:Tile){
  const {decor,roof,trim}=t
  for(const d of sides){
    const x=.317*d
    if(decor===1){
      box(g,wood,x,.088,.413,.285,.104,.117,true)
      flowers(g,x,.134,.407,d===1?lemon:pink,.91)
    }
    if(decor===2){
      box(g,milk,x,.119,.455,.346,.045,.022)
      for(const a of [-1,0,1]){
        box(g,milk,x+a*.117,.108,.452,.07,.216,.05,true)
        part(g,cone,trim,x+a*.117,.232,.452,.088,.05,.075)
      }
    }
    if(decor===3)lamp(group(g,d*.4,0,.406,.64),0,0)
    if(decor===4){
      for(let i=0;i<5;i++){
        ball(g,i%2?pine:leaf,x+.036*Math.sin(i*2),.11+i*.115,.344,.133,.18,.133)
        if(i%2)ball(g,pink,x,.11+i*.115,.411,.06)
      }
    }
    if(decor===5){
      for(const a of [-1,0,1]){
        const h=a===0?.65:.535
        post(g,milk,x+.084*a,h*.5,.424,.009,h)
        ball(g,a===0?lemon:a<0?roof:pool,x+.084*a,h,.424,.138,.178,.138)
      }
    }
  }
}

function shopSign(g:G,t:Tile,y:number){
  const p=group(g,0,y,.38)
  p.scale.z=.85
  box(p,t.trim,0,0,0,.386,.173,.067,true)
  switch(t.kind){
    case 'Ice Cream':
      part(p,cone,oak,0,-.054,.07,.114,.149,.114).rotation.z=Math.PI
      for(const d of sides)ball(p,d===1?pink:milk,d*.045,.025,.07,.109)
      ball(p,pool,0,.094,.07,.124)
      break
    case 'Bakery':
      ball(p,'#dd7938',0,0,.064,.283,.13,.093)
      for(const d of [-1,0,1])box(p,milk,d*.066,.016,.11,.017,.072,.018,true).rotation.z=-.39
      break
    case 'Pet Shop':
      ball(p,t.door,0,-.023,.047,.123,.088,.054)
      for(const d of [-1,0,1])badge(p,t.door,d*.067,.051-Math.abs(d)*.016,.046,.045)
      break
    case 'Cafe':
      badge(p,wood,.079,0,.045,.078)
      post(p,wood,0,0,.064,.134,.092)
      post(p,milk,0,.047,.064,.145,.015)
      box(p,wood,0,-.053,.075,.236,.021,.08)
      break
    case 'Aquarium':
      ball(p,'#ff784a',-.023,0,.072,.186,.12,.059)
      part(p,triangle,lemon,.092,0,.065,.132,.099,.03).rotation.z=quarter
      badge(p,ink,-.067,.013,.103,.022)
      break
    case 'Cinema':
      for(let i=0;i<5;i++){
        const point=group(p,0,0,.046)
        point.rotation.z=i*Math.PI*.4
        part(point,triangle,lemon,0,.036,0,.083,.086,.028)
      }
      for(const d of sides)for(const u of [1,2])ball(p,lemon,d*(.063+u*.044),0,.045,.025)
      break
    case 'Library':
      for(const d of [-1,0,1])box(p,[blue,cherry,leaf][d+1],.064*d,0,.046,.046,.11,.04).rotation.z=d*.15
      break
    default:
      box(p,t.door,0,-.016,.044,.198,.099,.038,true)
      for(const d of sides)badge(p,ink,d*.056,-.071,.055,.031)
      box(p,t.door,-.109,.039,.044,.03,.09,.024).rotation.z=.49
  }
}
function building(g:G,t:Tile){
  const {kind,wall,roof:cap,door,trim,style}=t
  const treehouse=kind==='Treehouse'
  const garage=kind==='Fire Station'||kind==='Train Station'
  const shop=['Shop','Cafe','Ice Cream','Bakery','Cinema','Aquarium','Library','Pet Shop'].includes(kind)
  const floors=floorCount(t)
  const base=.048+(treehouse?.296:0)
  const h=base+(shop?.666:.533)+(floors-1)*.325
  box(g,'#b3dc8d',0,.018,0,.965,.036,.965,true)
  box(g,milk,0,.034,.39,.261,.028,.204)
  if(treehouse){
    post(g,wood,0,.194,0,.233,.388)
    for(const d of sides){
      tree(g,d*.30,-.29,.679,'pine')
      box(g,wood,d*.083,.214,.406,.03,.43,.034).rotation.x=-.29
    }
    for(let i=0;i<4;i++)box(g,oak,0,.092+i*.085,.452-i*.024,.197,.028,.03)
  }
  box(g,trim,0,base,0,.849,.079,.73,true)
  box(g,wall,0,(base+h)*.5,0,.777,h-base,.65,true)
  for(const d of sides){
    const flank=group(g,d*.388,0,0)
    flank.rotation.y=d*quarter
    for(let i=0;i<floors;i++)for(const u of sides)
      windowPane(flank,u*.148,i? h-(floors-i-.5)*.325 : base+.28,0,trim,.154,.16)
    box(g,trim,d*.357,(base+h)*.5,.298,.063,h-base,.068)
  }
  const back=group(g)
  back.rotation.y=Math.PI
  for(let i=0;i<floors;i++){
    const y=i? h-(floors-i-.5)*.325 : base+.28
    for(const d of sides)windowPane(back,d*.171,y,.324,trim,.179,.191)
    if(i===0&&floors===1){
      box(back,door,0,y-.133,.372,.569,.067,.094,true)
      for(const d of sides)flowers(back,d*.141,y-.112,.39,cap,.708)
    }
  }
  if(garage){
    for(let i=1;i<floors;i++)for(const d of [-1,0,1])windowPane(g,d*.24,h-(floors-i-.5)*.325,.324,trim)
    box(g,ink,0,base+.191,.328,.518,.378,.041,true)
    for(let i=0;i<5;i++)box(g,door,0,base+.042+i*.066,.352,.469,.055,.027)
    for(const d of [-1,0,1])box(g,sky,d*.15,base+.242,.369,.11,.048,.014)
    if(kind==='Fire Station'){
      box(g,trim,0,base+.43,.35,.286,.052,.096,true)
      for(const d of sides)ball(g,d<0?cherry:blue,d*.084,base+.483,.346,.073)
    }
  }else{
    box(g,trim,0,base+.168,.333,.216,.343,.042,true)
    box(g,door,0,base+.149,.352,.176,.3,.035,true)
    box(g,glass,0,base+.222,.372,.104,.096,.016,true)
    ball(g,lemon,.054,base+.125,.378,.029)
    for(let i=0;i<floors;i++){
      const y=i? h-(floors-i-.5)*.325 : base+.29
      for(const d of sides)windowPane(g,d*.241,y-(shop&&!i?.07:0),.322,trim,shop?.179:.148,shop?.226:.176)
      if(i>0){
        box(g,trim,0,y-.163,.32,.796,.036,.076)
        if(kind==='Apartments')windowPane(g,0,y,.322,trim)
      }
    }
    if(shop){
      for(let i=-4;i<=4;i++){
        const c=i%2===0?cap:milk
        box(g,c,i*.088,base+.437,.401,.089,.033,.179).rotation.x=.354
        ball(g,c,i*.088,base+.392,.473,.09,.091,.053)
      }
      shopSign(g,t,base+.578)
    }
    if(kind==='Hospital'){
      badge(g,snow,0,h-.157,.359,.232)
      for(const a of [0,quarter])box(g,cherry,0,h-.157,.394,.058,.176,.019).rotation.z=a
    }
    if(kind==='School'||kind==='Town Hall')pennant(g,-.251,h+.12,-.175,door)
    if(kind==='Police'){
      badge(g,blue,0,h-.168,.343,.207)
      for(const a of [0,Math.PI])part(g,triangle,lemon,0,h-.168,.366,.133,.133,.018).rotation.z=a
    }
    if(kind==='Cottage'||kind==='House'||treehouse){
      box(g,cap,0,base+.37,.391,.283,.04,.147,true).rotation.x=.213
      if(kind==='Cottage')tree(g,-.334,.312,.54,'blossom')
    }
    if(kind==='Town Hall')for(const d of sides)post(g,milk,d*.135,.286,.423,.047,.503)
  }
  roof(g,t,h)
  if(kind==='Fire Station'||kind==='Police')pennant(g,.217,h+.163,-.16,kind==='Police'?blue:cherry)
  if(style===3&&floors>1)box(g,cap,0,h-.28,.385,.79,.032,.149,true)
}

function tower(g:G,t:Tile){
  const {wall,trim,roof,door,style,kind}=t
  const top=1.093+.036*style
  if(kind==='Lighthouse'){
    post(g,trim,0,.052,0,.767,.104)
    for(let i=0;i<5;i++)post(g,i%2?wall:roof,0,.189+i*.163,0,.573-i*.058,.166)
    for(const d of [-1,0,1])windowPane(g,0,.522+d*.153,.204-d*.029,trim,.094,.12)
    box(g,door,0,.197,.281,.15,.228,.049,true)
    post(g,trim,0,.937,0,.54,.085)
    post(g,'#ffe591',0,(.975+top)/2,0,.313,top-.975)
    const light=group(g,0,(.975+top)/2,0)
    light.userData.spin=1.7
    ball(light,snow,0,0,.156,.079)
    part(g,cone,roof,0,top+.097,0,.478,.194,.478)
    ball(g,lemon,0,top+.199,0,.063)
  }else if(kind==='Castle'){
    box(g,wall,0,.321,0,.684,.642,.563,true)
    for(let i=-2;i<=2;i++)box(g,trim,i*.13,.682,.231,.073,.109,.087)
    for(const x of sides)for(const z of sides){
      const p=group(g,x*.315,0,z*.271)
      const h=(z===1?.677:.903)+.039*style
      post(p,wall,0,h/2,0,.247,h)
      post(p,trim,0,h,0,.293,.102)
      part(p,cone,roof,0,h+.203,0,.327,.35,.327)
      box(p,glass,0,h-.147,.123,.054,.129,.031,true)
      ball(p,lemon,0,h+.385,0,.054)
    }
    box(g,door,0,.147,.295,.292,.294,.053)
    badge(g,door,0,.291,.295,.29,.056)
    for(const d of sides)ball(g,lemon,d*.045,.221,.332,.049)
    pennant(g,0,.724,0,door)
  }else{
    post(g,wall,0,.432,0,.477,.864)
    post(g,trim,0,.236,0,.514,.086)
    part(g,cone,roof,0,.983,0,.629,.348,.629)
    box(g,door,0,.141,.231,.147,.282,.028,true)
    const rotor=group(g,0,.818,.329)
    rotor.userData.wheel=-1.04
    for(let i=0;i<4;i++){
      const wing=group(rotor)
      wing.rotation.z=i*quarter
      box(wing,wood,0,.22,0,.037,.46,.027)
      box(wing,trim,.059,.297,0,.108,.318,.016)
    }
    badge(rotor,door,0,0,.019,.106,.094)
  }
}
function ride(g:G,t:Tile){
  const colors=[t.door,lemon,leaf,pink,blue,t.roof,pool,cherry]
  if(t.kind==='Ferris Wheel'){
    box(g,t.trim,0,.061,0,.924,.122,.58,true)
    for(const d of sides)box(g,t.roof,d*.129,.401,-.111,.069,.701,.084).rotation.z=d*.371
    const wheel=group(g,0,.714,0)
    wheel.userData.wheel=.37
    for(let i=0;i<8;i++){
      const p=group(wheel)
      p.rotation.z=i*Math.PI/4
      box(p,t.trim,0,.216,0,.031,.432,.027)
      box(p,t.roof,0,.392,0,.348,.043,.042).rotation.z=Math.PI/8
      badge(p,colors[i],0,.423,.024,.159,.109)
      badge(p,sky,0,.423,.081,.097,.015)
    }
    badge(wheel,lemon,0,0,.065,.201,.049)
    badge(wheel,milk,0,0,.095,.101)
  }else{
    post(g,t.trim,0,.066,0,.941,.132)
    const turn=group(g,0,.133,0)
    turn.userData.spin=.7
    post(turn,t.wall,0,.272,0,.139,.547)
    part(turn,cone,t.roof,0,.705,0,.978,.307,.978)
    post(turn,t.trim,0,.537,0,.977,.046)
    ball(turn,lemon,0,.871,0,.086)
    for(let i=0;i<6;i++){
      const horse=group(turn)
      horse.rotation.y=i*Math.PI/3
      post(horse,lemon,0,.269,.331,.025,.534)
      ball(horse,colors[i],0,.211,.331,.257,.142,.143)
      ball(horse,colors[i],.092,.313,.331,.128)
      ball(horse,ink,.113,.327,.388,.023)
      ball(horse,lemon,0,.491,.438,.053)
    }
  }
}

function slide(g:G,t:Tile){
  g.userData.equipment="Slide"
  for(const d of sides){
    box(g,wood,d*.143,.277,-.269,.038,.554,.047)
    box(g,t.door,d*.143,.279,.037,.044,.756,.109,true).rotation.x=-.929
  }
  box(g,t.roof,0,.238,.037,.28,.769,.047,true).rotation.x=-.929
  for(let i=0;i<4;i++)box(g,t.trim,0,.064+i*.115,-.258,.246,.033,.048)
}
function swing(g:G,t:Tile){
  g.userData.equipment="Swing"
  const pivot=group(g,0,.674,0)
  pivot.userData.swing=true
  for(const d of sides){
    for(const a of sides)box(g,t.roof,d*.336,.333,a*.154,.046,.746,.043).rotation.x=-a*.425
    post(pivot,ink,d*.163,-.215,0,.02,.451)
  }
  box(g,t.trim,0,.674,0,.814,.077,.077,true)
  box(pivot,t.door,0,-.448,0,.422,.049,.191,true)
}
function garden(g:G,t:Tile){
  for(let j=0;j<3;j++){
    const z=(j-1)*.303
    box(g,wood,0,.035,z,.838,.067,.226,true)
    for(let i=0;i<3;i++)flowers(g,(i-1)*.266,.059,z,[t.roof,t.door,t.trim][j],.861)
  }
}
function waterFeature(g:G,t:Tile){
  if(t.kind==='Fountain'){
    for(let i=0;i<3;i++){
      const w=.898-i*.305,y=.088+i*.211
      post(g,t.trim,0,y,0,w,.113)
      post(g,pool,0,y+.055,0,w*.893,.052)
      post(g,t.wall,0,y+.135,0,w*.203,.227)
    }
    ball(g,lemon,0,.734,0,.118)
    for(let i=0;i<6;i++){
      const p=group(g)
      p.rotation.y=i*Math.PI/3
      for(let j=0;j<2;j++)post(p,pool,.139+.149*j,.477-.216*j,0,.031,.218).rotation.z=.144
    }
  }else if(t.kind==='Pool'){
    box(g,t.trim,0,.039,0,.966,.078,.896,true)
    box(g,pool,0,.079,0,.834,.036,.738,true)
    for(const x of [-.073,.073])box(g,ink,x,.145,.36,.017,.17,.082,true)
    for(let i=0;i<10;i++){
      const p=group(g,-.187,.114,-.097)
      p.rotation.y=i*Math.PI/5
      ball(p,i%2?milk:t.roof,.119,0,0,.073,.076,.099)
    }
  }else if(t.kind==='Sailboat'){
    ball(g,t.roof,0,.076,0,.856,.25,.401)
    box(g,t.trim,0,.156,0,.708,.107,.341,true)
    post(g,wood,0,.539,0,.031,.856)
    part(g,triangle,t.wall,-.198,.54,0,.373,.582,.037)
    part(g,triangle,t.door,.166,.474,0,.278,.459,.037)
    pennant(g,0,.773,0,t.roof)
  }else{
    post(g,pool,0,.019,0,.936,.037,.824)
    for(const d of sides){
      post(g,leaf,d*.231,.041,-.105,.204,.022)
      ball(g,pink,d*.231,.079,-.105,.094)
    }
    ball(g,lemon,0,.114,.16,.265,.168,.167)
    ball(g,lemon,.089,.217,.16,.146)
    ball(g,ink,.117,.232,.223,.022)
    ball(g,'#ff7046',.174,.191,.16,.112,.046,.094)
  }
}
function path(g:G,t:Tile,links:number){
  if(t.kind==='Bridge'){
    const p=group(g,0,.077,0)
    if((links&10)&&!(links&5))p.rotation.y=quarter
    box(p,wood,0,-.049,0,.889,.097,1)
    for(let i=-3;i<=3;i++)box(p,oak,0,.011,i/7,.943,.024,.131)
    for(const d of sides){
      box(p,t.roof,d*.449,.191,0,.058,.046,1)
      for(const z of [-.426,0,.426])box(p,t.trim,d*.449,.117,z,.074,.233,.067)
    }
  }else{
    box(g,'#ffe5b7',0,.014,0,.557,.028,.557,true)
    for(let i=0;i<4;i++)if(links&(1<<i)){
      const p=group(g)
      p.rotation.y=-i*quarter
      box(p,'#ffe5b7',0,.014,-.384,.549,.028,.232)
    }
    box(g,'#fff2d1',0,.028,0,.309,.013,.257,true)
  }
}
export function model(t:Tile,links:number,n=-1):G{
  const g=new T.Group()
  const {kind,wall,roof,trim,door}=t
  // A windowed podium raises landmarks without stretching their silhouette.
  if(['Airport','Castle','Lighthouse'].includes(kind)&&floorCount(t)>1){
    const base={...t,levels:undefined}
    const landmark=model(base,links)
    landmark.position.y=(floorCount(t)-1)*.32
    g.add(landmark)
    for(let i=0;i<floorCount(t)-1;i++){
      const y=.32*i
      box(g,wall,0,y+.16,0,.84,.32,.84)
      box(g,trim,0,y+.31,0,.88,.04,.88)
      for(let side=0;side<4;side++){
        const face=group(g)
        face.rotation.y=side*quarter
        for(const d of sides)windowPane(face,d*.23,y+.16,.42,trim)
      }
    }
    box(g,door,0,.14,.425,.17,.28,.04)
    return g
  }
  switch(kind){
    case 'Airport':
      box(g,wall,0,.2,0,.86,.4,.64,true)
      box(g,glass,0,.275,.303,.79,.16,.06)
      box(g,door,0,.139,.333,.154,.27,.043)
      box(g,roof,0,.416,0,.95,.07,.72,true)
      post(g,trim,-.225,.651,0,.205,.46)
      post(g,glass,-.225,.87,0,.376,.172)
      post(g,roof,-.225,.975,0,.409,.065)
      post(g,ink,-.225,1.09,0,.018,.23)
      ball(g,cherry,-.225,1.21,0,.072)
      box(g,trim,.18,.6,0,.15,.4,.14)
      box(g,door,.18,.825,0,.39,.064,.077)
      break
    case 'Road':road(g,links,n,t.crossing);break
    case 'Path':case 'Bridge':path(g,t,links);break
    case 'Castle':case 'Lighthouse':case 'Windmill':tower(g,t);decorate(g,t);break
    case 'Ferris Wheel':case 'Carousel':ride(g,t);break
    case 'Park':
      tree(g,-.251,-.256,.79,'blossom')
      tree(g,.258,-.217,.627,'pine')
      bench(g,0,.241,roof)
      flowers(g,.349,-.01,.391,door,.707)
      break
    case 'Playground':
      slide(group(g,.198,0,0,.87),t)
      swing(group(g,-.281,0,.056,.49),t)
      break
    case 'Swing':swing(g,t);break
    case 'Pool':case 'Pond':case 'Fountain':case 'Sailboat':waterFeature(g,t);break
    case 'Tree':tree(g,0,0,1,['apple','blossom','pine','palm'][t.style]);break
    case 'Palm':tree(g,0,0,1,'palm');break
    case 'Pine':tree(g,0,0,1,'pine');break
    case 'Bench':bench(g,0,0,door);break
    case 'Lamp':lamp(g,0,0);break
    case 'Flowers':flowers(g,0,0,0,door,2.29);break
    case 'Garden':garden(g,t);break
    case 'Hedge':
      box(g,pine,0,.179,0,.965,.358,.307,true)
      for(let i=-2;i<=2;i++)ball(g,leaf,i*.178,.296,0,.281,.258,.325)
      break
    case 'Fence':
      for(const d of sides)box(g,trim,0,.192+d*.066,0,.994,.049,.047)
      for(let i=-2;i<=2;i++){
        box(g,wall,i*.217,.178,.021,.121,.356,.069)
        part(g,triangle,wall,i*.217,.383,.021,.121,.054,.069)
      }
      break
    case 'Tent':
      part(g,triangle,roof,0,.348,0,.887,.691,.748)
      part(g,triangle,trim,0,.23,.374,.513,.46,.012)
      part(g,triangle,ink,0,.207,.39,.428,.413,.012)
      flowers(g,-.33,0,.402,door)
      break
    case 'Statue':
      post(g,trim,0,.09,0,.677,.18)
      post(g,wall,0,.231,0,.354,.167)
      ball(g,door,0,.522,0,.432,.492,.383)
      ball(g,door,0,.819,0,.522,.458,.446)
      for(const d of sides){
        ball(g,door,d*.189,1,0,.169)
        ball(g,ink,d*.104,.852,.211,.037)
        ball(g,door,d*.241,.625,0,.131,.276,.134).rotation.z=-d*.62
      }
      ball(g,trim,0,.78,.202,.191,.124,.078)
      ball(g,ink,0,.803,.244,.068)
      break
    case 'Bus Stop':
      bench(g,0,.055,door)
      for(const d of sides)box(g,trim,d*.364,.314,-.171,.047,.627,.048)
      box(g,roof,0,.65,0,.875,.061,.559,true)
      badge(g,blue,.365,.521,-.149,.177)
      box(g,milk,.365,.52,-.13,.097,.055,.014)
      break
    default:building(g,t);decorate(g,t)
  }
  return g
}

function legs(g:G,w:number,d:number,h:number){
  for(const x of sides)for(const z of sides)
    box(g,wood,x*w*.5,h*.5,z*d*.5,.066,h,.066,true)
}
function furnitureModel(g:G,item:Tile['items'][string]){
  const {color:c,kind,rotation}=item
  g.rotation.y=rotation*quarter
  switch(kind){
    case 'Bed':
      legs(g,.65,.744,.2)
      box(g,wood,0,.172,0,.805,.154,.938,true)
      box(g,c,0,.413,-.412,.822,.625,.092,true)
      box(g,milk,0,.299,0,.77,.151,.915,true)
      box(g,c,0,.372,.156,.794,.147,.597,true)
      box(g,snow,0,.431,-.11,.817,.078,.105,true)
      for(const d of sides)ball(g,snow,d*.167,.431,-.24,.315,.156,.228)
      for(const d of [-1,0,1])box(g,milk,d*.226,.449,.327,.108,.01,.108).rotation.y=.785
      break
    case 'Sofa':
    case 'Chair':{
      const w=kind==='Sofa'?.924:.59
      legs(g,w-.185,.428,.184)
      box(g,c,0,.219,0,w,.173,.643,true)
      box(g,c,0,.497,-.24,w,.533,.199,true).rotation.x=-.13
      for(const d of sides)box(g,c,d*(w-.111)/2,.369,.041,.133,.293,.589,true)
      if(kind==='Sofa'){
        for(const d of sides){
          box(g,c,d*.164,.335,.059,.319,.106,.487,true)
          box(g,d<0?lemon:milk,d*.241,.52,-.041,.215,.241,.117,true).rotation.z=-.21*d
        }
      }else box(g,milk,0,.34,.064,.368,.101,.445,true)
      break
    }
    case 'Table':
      post(g,wood,0,.288,0,.147,.557)
      post(g,c,0,.057,0,.556,.083)
      post(g,c,0,.558,0,.904,.105)
      post(g,milk,0,.626,0,.329,.037)
      for(const d of [-1,0,1]){
        ball(g,d===0?mint:cherry,d*.071,.696,.057*d,.142)
        ball(g,leaf,d*.071+.042,.767,.057*d,.083,.032,.037).rotation.z=.59
      }
      break
    case 'Rug':
      post(g,c,0,.018,0,.99,.028,.903)
      for(let i=0;i<16;i++){
        const p=group(g)
        p.rotation.y=i*Math.PI/8
        post(p,milk,0,.034,.389,.043,.006)
      }
      for(let i=0;i<6;i++){
        const p=group(g)
        p.rotation.y=i*Math.PI/3
        ball(p,milk,0,.036,.151,.147,.016,.223)
      }
      post(g,lemon,0,.044,0,.231,.016)
      break
    case 'Lamp':
      post(g,c,0,.065,0,.467,.116)
      post(g,wood,0,.598,0,.077,1.144)
      ball(g,'#fff1a0',0,1.031,0,.337)
      post(g,c,0,1.184,0,.542,.383)
      post(g,milk,0,1.004,0,.573,.049)
      ball(g,lemon,0,1.411,0,.079)
      post(g,wood,.186,.932,0,.018,.2)
      ball(g,c,.186,.816,0,.07)
      break
    case 'Plant':
      post(g,c,0,.212,0,.463,.409)
      post(g,milk,0,.368,0,.495,.052)
      post(g,wood,0,.419,0,.453,.017)
      for(let i=0;i<11;i++){
        const p=group(g)
        p.rotation.y=i*2.4
        const f=i/11
        ball(p,[mint,leaf,pine][i%3],0,.56+.211*f,.209-.144*f,.203,.511+.218*f,.117).rotation.x=1.03-f
      }
      break
    case 'Books':
      box(g,wood,0,.628,-.232,.893,1.218,.056)
      for(const d of sides)box(g,c,d*.405,.63,-.053,.077,1.24,.457,true)
      for(let i=0;i<4;i++){
        box(g,c,0,.097+i*.38,-.052,.929,.079,.48,true)
        if(i===3)continue
        for(let j=0;j<7;j++){
          const h=.21+.028*((i+j)%4)
          const x=(j-3)*.101,y=.137+i*.38
          box(g,[pink,blue,leaf,lemon,lilac,cherry,milk][(j+i*2)%7],x,y+h/2,-.018,.092,h,.31,true)
          box(g,milk,x,y+.06,.139,.072,.019,.01)
        }
      }
      break
    case 'TV':
      box(g,c,0,.217,0,.934,.391,.481,true)
      for(const d of sides){
        box(g,milk,d*.212,.227,.239,.375,.255,.032,true)
        ball(g,c,d*.215,.219,.261,.057)
      }
      box(g,ink,0,.469,0,.129,.176,.132)
      box(g,ink,0,.778,0,.894,.549,.082,true)
      box(g,glass,0,.788,.043,.818,.436,.019)
      badge(g,lemon,-.229,.884,.057,.109)
      part(g,triangle,pine,-.114,.737,.061,.539,.304,.018)
      part(g,triangle,leaf,.163,.707,.076,.398,.244,.016)
      break
    case 'Desk':
      legs(g,.769,.418,.576)
      box(g,c,0,.603,0,.938,.096,.587,true)
      box(g,milk,.235,.373,0,.334,.431,.523,true)
      for(const d of sides){
        box(g,c,.235,.373+d*.101,.269,.291,.162,.047,true)
        box(g,wood,.235,.373+d*.101,.298,.094,.024,.039)
      }
      box(g,snow,-.138,.661,.056,.337,.014,.284).rotation.y=.121
      box(g,lemon,-.118,.681,.07,.023,.021,.218).rotation.y=.612
      post(g,pool,.315,.737,-.104,.147,.171)
      for(const d of [-1,0,1])post(g,[cherry,leaf,blue][d+1],.315+d*.031,.843,-.104,.024,.154).rotation.z=-d*.184
      break
    case 'Bath':
      legs(g,.657,.418,.166)
      box(g,c,0,.289,0,.908,.359,.58,true)
      box(g,milk,0,.453,0,.951,.127,.645,true)
      box(g,pool,0,.509,0,.8,.043,.515,true)
      for(let i=0;i<10;i++)ball(g,i%2?sky:milk,(i%5-2)*.144,.531,.141*Math.cos(i*2),.094+.033*(i%3))
      post(g,glass,.388,.581,-.191,.059,.35)
      box(g,glass,.309,.733,-.191,.201,.058,.057,true)
      break
    case 'Kitchen':
      box(g,c,0,.381,0,.935,.76,.62,true)
      box(g,milk,0,.772,0,.97,.09,.656,true)
      box(g,ink,0,.345,.318,.751,.42,.039,true)
      box(g,glass,0,.339,.345,.621,.293,.018,true)
      box(g,milk,0,.541,.378,.643,.049,.07,true)
      for(const d of [-1,0,1])badge(g,milk,d*.212,.651,.328,.077)
      for(const d of sides){
        post(g,ink,d*.21,.823,0,.334,.024)
        post(g,cherry,d*.21,.84,0,.219,.018)
        post(g,ink,d*.21,.85,0,.174,.018)
      }
      break
    case 'Toy':
      ball(g,c,0,.286,0,.441,.512,.366)
      ball(g,milk,0,.259,.134,.296,.313,.137)
      ball(g,c,0,.662,0,.668,.543,.482)
      for(const d of sides){
        ball(g,c,d*.268,.874,0,.239)
        ball(g,pink,d*.268,.882,.078,.132)
        ball(g,ink,d*.117,.694,.218,.066)
        ball(g,snow,d*.112,.71,.239,.024)
        ball(g,c,d*.239,.322,0,.149,.327,.168).rotation.z=d*.68
        ball(g,c,d*.198,.113,.141,.214,.229,.307)
      }
      ball(g,milk,0,.586,.228,.229,.154,.053)
      ball(g,ink,0,.598,.268,.089,.057,.048)
      break
    case 'Piano':
      box(g,c,0,.499,-.112,.948,.97,.338,true)
      box(g,c,0,.563,.164,.923,.114,.366,true)
      for(const d of sides)box(g,wood,d*.39,.276,.281,.067,.533,.063)
      for(let i=0;i<12;i++){
        box(g,snow,(i-5.5)*.073,.631,.217,.068,.039,.233)
        if(![2,6,9,11].includes(i))box(g,ink,(i-5)*.073,.669,.163,.033,.048,.132)
      }
      box(g,milk,0,.833,.064,.432,.264,.028)
      for(const d of [-1,0,1])box(g,ink,0,.833+d*.049,.081,.298,.015,.015)
      break
    case 'Wardrobe':
      legs(g,.711,.424,.181)
      box(g,c,0,.751,0,.933,1.282,.551,true)
      box(g,milk,0,1.391,0,.97,.087,.596,true)
      for(const d of sides){
        box(g,milk,d*.219,.761,.277,.402,1.175,.041,true)
        box(g,c,d*.219,.761,.298,.336,1.099,.029,true)
        ball(g,lemon,d*.092,.731,.333,.079)
      }
      break
  }
}

export function furnitureIcon(kind:Tile['items'][string]['kind']){
  const g=new T.Group()
  furnitureModel(g,{kind,rotation:0,color:'#40bcb2'})
  return g
}
export function roomModel(t:Tile,basement=false):G{
  const g=new T.Group()
  box(g,wood,0,-.123,0,5.142,.224,5.142,true)
  for(let i=0;i<25;i++){
    const p=group(g,(i%5)-2,0,Math.floor(i/5)-2)
    box(p,t.floor,0,-.024,0,.983,.048,.983,true)
    const item=t.items[i]
    if(item)furnitureModel(group(p),item)
    p.traverse(o=>{if(o instanceof T.Mesh)o.userData.lot=i})
  }
  for(const left of [true,false]){
    const p=group(g)
    if(left)p.rotation.y=quarter
    box(p,t.inside,0,1.044,-2.558,5.212,2.108,.131)
    box(p,t.trim,0,2.127,-2.558,5.246,.103,.2,true)
    box(p,t.trim,0,.094,-2.491,5.053,.183,.095)
    for(const d of [-1,0,1]){
      const x=d*1.57
      if(basement){
        box(p,wood,x,1.89,-2.49,1.58,.12,.18)
        post(p,ink,x,1.70,-2.39,.036,.29)
        ball(p,lemon,x,1.51,-2.39,.28,.18,.28)
        ball(p,milk,x,1.45,-2.39,.19,.15,.19)
      }else if((d===0&&left)||(d!==0&&!left)){
        windowPane(p,x,1.385,-2.49,t.trim,1.089,.972)
        box(p,milk,x,1.38,-2.439,.916,.053,.037)
        box(p,wood,x,1.943,-2.365,1.392,.049,.046,true)
        for(const s of sides){
          box(p,t.roof,x+s*.486,1.432,-2.355,.246,1.073,.114,true)
          box(p,t.trim,x+s*.486,1.289,-2.291,.25,.068,.041)
        }
      }else if(!left)clock(p,x,1.533,-2.369,.512)
      else{
        box(p,wood,x,1.47,-2.451,.758,.653,.113,true)
        box(p,milk,x,1.47,-2.387,.677,.571,.035)
        badge(p,d<0?lemon:t.roof,x,1.529,-2.353,.267)
        part(p,triangle,d<0?leaf:lilac,x,1.389,-2.324,.517,.245,.017)
      }
    }
  }
  return g
}
