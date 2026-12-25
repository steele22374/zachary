import {flavors,oval} from './art'
import {BOTTLE,CASH,CHIPS,POPCORN,type Point} from './game'

type Particle = Point & {vx:number,vy:number,r:number,life:number,kind:number,style:number,spin:number}
type Jet = Point & {angle:number,age:number,kind:number}
const rand=Math.random
const chip=new Path2D('M-1 -0.6 Q0 -0.9 1 -0.6 L0 1 Z')

export function splash(c:CanvasRenderingContext2D){
  let jets:Jet[]=[], bits:Particle[]=[]
  function scatter(p:Point,kind:number,angle:number,speed:number,style:number){
    bits.push({x:p.x,y:p.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-2,
      kind,style,spin:rand()*12-6,life:.42+rand()*.49,r:.045+rand()*.105})
  }
  function explode(p:Point,kind:number,cut:number){
    if(kind<=BOTTLE)jets.push({x:p.x,y:p.y,kind,age:0,angle:cut+Math.PI/2})
    const n=kind<=BOTTLE?36:23
    for(let i=0;i<n;i++){
      scatter(p,kind,rand()*Math.PI*2,2+rand()*9,i%4)
    }
  }
  function paint(dt:number,size:number){
    jets=jets.filter(j=>(j.age+=dt)<.48)
    for(const j of jets){
      const t=j.age/.48,pressure=1-t
      const color=flavors[j.kind][0]
      c.save();c.translate(j.x,j.y)
      c.globalAlpha=pressure
      c.beginPath();c.arc(0,0,size*(.5+Math.sqrt(t)*2),0,Math.PI*2)
      c.lineWidth=size*.13*pressure;c.strokeStyle='#ffffffad';c.stroke()
      c.globalAlpha=Math.min(1,pressure*3)
      for(const side of [-1,1]){
        const angle=j.angle+(side<0?Math.PI:0)+.14*Math.sin(16*t)
        const length=size*(j.kind===BOTTLE?4.7:3.7)*Math.min(1,t*6)*Math.sqrt(pressure)
        c.save();c.rotate(angle)
        c.lineCap='round'
        for(const branch of [-1,0,1]){
          const bend=length*(branch*.22+.08*Math.sin(12*t+branch))
          const end=length*(branch===0?1:.72)
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.42,-bend*.14,end,bend)
          const thick=size*pressure*(branch===0 ? .48 : .19)
          c.strokeStyle=color;c.lineWidth=thick;c.stroke()
          c.strokeStyle='white';c.lineWidth=thick*.41;c.stroke()
          oval(c,end,bend,thick*.68,thick*.58,'white')
        }
        c.restore()
        // Feed the fountain for several frames, even after the shell splits.
        for(let i=Math.floor((j.age-dt)*100);i<Math.floor(j.age*100);i++){
          scatter(j,j.kind,angle+(rand()-.5)*.68,(9+rand()*11)*pressure,i%4)
        }
      }
      c.restore()
    }
    if(bits.length>660)bits.splice(0,bits.length-660)
    bits=bits.filter(b=>(b.life-=dt)>0)
    for(const b of bits){
      b.vy+=dt*26
      b.x+=b.vx*size*dt;b.y+=b.vy*size*dt
      const r=size*b.r*Math.min(1,b.life*5)
      c.save();c.translate(b.x,b.y)
      if(b.kind<=BOTTLE){
        c.rotate(Math.atan2(b.vy,b.vx))
        if(b.style===0){
          oval(c,0,0,r,r,'#ffffff44')
          c.lineWidth=r*.21;c.strokeStyle='#fff';c.stroke()
        }else oval(c,0,0,r*(1+Math.min(1.5,Math.hypot(b.vx,b.vy)*.09)),r,
          b.style===1?'#fff':flavors[b.kind][b.style===2?0:2])
        if(r>2)oval(c,-r*.35,-r*.38,r*.38,r*.22,'white')
      }else{
        c.rotate(b.spin*b.life);c.scale(r*1.65,r*1.65)
        if(b.kind===CHIPS){
          c.fillStyle=b.style===1?'#ff9322':'#ffe053';c.fill(chip)
          c.lineWidth=.13;c.strokeStyle='#b9581e';c.stroke(chip)
          oval(c,0,0,.12,.12,'#eb7728')
        }else if(b.kind===POPCORN){
          oval(c,0,.18,.84,.65,'#ffcc5b')
          oval(c,-.4,0,.48,.49,'#fff6ce');oval(c,.35,0,.5,.5,'white')
          oval(c,0,-.42,.55,.48,'white')
        }else if(b.kind===CASH){
          c.fillStyle='#24845e';c.fillRect(-1.2,-.64,2.4,1.28)
          c.fillStyle='#98ef92';c.fillRect(-1,-.48,2,.96)
          oval(c,0,0,.39,.39,'#218555')
        }
      }
      c.restore()
    }
  }
  return {explode,paint}
}
