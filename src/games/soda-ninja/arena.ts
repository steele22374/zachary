import {frames} from '../../engine/input'
import {clamp} from '../../engine/physics'
import {note,rumble} from '../../shared/audio'
import {duration,launch,reward,sliced,type Point} from './game'
import {flavors,label,makeCan,oval} from './art'

type Moving = Point & {vx:number,vy:number,gravity:number}
type Can = Moving & {angle:number,spin:number,kind:number}
type Half = Can & {side:number,cut:number,life:number}
type Drop = Moving & {life:number,r:number,color:string}
export type Stats={score:number,seconds:number,hits:number,combo:number}
export const initial:Stats={score:0,seconds:duration,hits:0,combo:0}
const random=Math.random
const tau=Math.PI*2

export function arena(canvas:HTMLCanvasElement, update:(stats:Stats)=>void, finish:(stats:Stats)=>void){
  const c=canvas.getContext('2d')!
  const images=flavors.map((_,i)=>makeCan(i))
  let width=1,height=1,size=1
  let score=0,hits=0,elapsed=0,wave=0,next=0,chain=0,longest=0,last=-1
  let paused=false, ended=false
  let cans:Can[]=[], halves:Half[]=[], drops:Drop[]=[]
  let trail:(Point & {age:number})[]=[]
  let messages:(Point & {life:number,text:string})[]=[]
  let previous:Point|undefined
  function clear(){previous=undefined;trail=[]}
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const ratio=Math.min(window.devicePixelRatio||1,2)
    for(const item of [...cans,...halves,...drops]){
      item.x*=w/width;item.vx*=w/width
      item.y*=h/height;item.vy*=h/height;item.gravity*=h/height
    }
    width=w;height=h;size=clamp(Math.min(w*.122,h*.135),27,75)
    canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0)
    clear()
  }
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)

  function toss(){
    const pace=elapsed/duration
    const count=wave===0?2:Math.min(4,1+Math.floor(random()*(2+pace*2))+(pace>.8?1:0))
    const gold=wave%5===3?Math.floor(random()*count):-1
    const high=.18+random()*.22
    for(let i=0;i<count;i++){
      const flight=1.85-.49*pace+random()*.23
      const x=width*(i+.5)/count
      const drift=(random()-.5)*width*.34
      const from=clamp(x-drift,size,width-size)
      const to=clamp(x+drift,size,width-size)
      const kind=i===gold?4:(wave+i)%4
      cans.push({x:from,y:height+size,vx:(to-from)/flight,
        ...launch(height,size,(high+random()*.16)*height,flight),
        angle:random()-.5,spin:(random()-.5)*4,kind})
    }
    wave++
    next=elapsed+1.12-pace*.47+random()*.18
  }
  function burst(can:Can,cut:number){
    const {x,y,kind}=can
    chain=elapsed-last<.58?chain+1:1
    last=elapsed;longest=Math.max(longest,chain)
    const points=reward(kind===4,chain)
    score+=points;hits++
    for(const side of [-1,1]){
      halves.push({...can,cut:cut-can.angle,side,life:.57,spin:side*4,
        vx:can.vx-side*Math.sin(cut)*size*4,vy:side*Math.cos(cut)*size*4-size*4,gravity:size*24})
    }
    for(let i=0;i<44;i++){
      const a=i<23?cut+Math.PI/2+(i%2)*Math.PI+(random()-.5)*.92:random()*tau
      const v=size*(2+random()*10)
      drops.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-size*2,gravity:size*23,
        life:.29+random()*.42,r:size*(.026+random()*.105),
        color:i%4===0?'#fff':flavors[kind][i%2?0:2]})
    }
    messages.push({x,y,life:.62,text:(chain>1?Math.min(5,chain)+'× ':'')+'+'+points})
    rumble(.24,7600)
    note(210+chain*33,kind===4?1850:970,.095)
    note(730,1250,.07,.06,.045)
  }
  function swipe(p:Point,start:boolean){
    if(paused||ended)return
    if(start){previous=p;trail=[]}
    const a=previous
    if(!a)return
    if(!start && Math.hypot(p.x-a.x,p.y-a.y)<2)return
    trail.push({...p,age:0})
    const cut=Math.atan2(p.y-a.y,p.x-a.x)
    cans=cans.filter(can=>{
      if(!sliced(a,p,can,size))return true
      burst(can,cut)
      return false
    })
    previous=p
  }
  function draw(can:Can,half?:Half){
    c.save();c.translate(can.x,can.y);c.rotate(can.angle)
    if(half){
      c.globalAlpha=Math.min(1,half.life*4)
      c.rotate(half.cut)
      c.beginPath();c.rect(-2*size,0,4*size,2*size*half.side);c.clip()
      c.rotate(-half.cut)
    }
    if(can.kind===4&&!half){c.shadowColor='#ffe733';c.shadowBlur=22}
    c.drawImage(images[can.kind],-size*.72,-size*1.12,size*1.44,size*2.24)
    if(half){
      c.rotate(half.cut);oval(c,0,0,size*.59,size*.1,'#fff')
    }
    c.restore()
  }
  function move(item:Moving,dt:number){
    item.x+=item.vx*dt
    item.y+=item.vy*dt+item.gravity*dt*dt/2
    item.vy+=item.gravity*dt
  }
  let reported=-1,reportedScore=-1
  const stop=frames(ms=>{
    if(paused)return true
    const dt=ms/1000
    elapsed+=dt
    if(elapsed>=next && elapsed<duration-.52)toss()
    c.clearRect(0,0,width,height)
    halves=halves.filter(h=>(h.life-=dt)>0)
    for(const h of halves){move(h,dt);h.angle+=h.spin*dt;draw(h,h)}
    drops=drops.filter(d=>(d.life-=dt)>0)
    for(const d of drops){
      move(d,dt)
      const r=d.r*Math.min(1,d.life*5)
      c.save();c.translate(d.x,d.y);c.rotate(Math.atan2(d.vy,d.vx))
      oval(c,0,0,r*1.65,r,d.color)
      if(r>3)oval(c,-r*.4,-r*.36,r*.48,r*.22,'#ffffffbf')
      c.restore()
    }
    cans=cans.filter(can=>can.vy<0||can.y<height+size*1.3)
    for(const can of cans){move(can,dt);can.angle+=can.spin*dt;draw(can)}
    trail=trail.filter(p=>(p.age+=dt)<.15)
    c.lineCap='round'
    for(let i=1;i<trail.length;i++){
      const p=trail[i]
      c.beginPath();c.moveTo(trail[i-1].x,trail[i-1].y);c.lineTo(p.x,p.y)
      c.lineWidth=14*(1-p.age/.15);c.strokeStyle='#30fff9aa';c.stroke()
      c.lineWidth*=.45;c.strokeStyle='#fff';c.stroke()
    }
    messages=messages.filter(m=>(m.life-=dt)>0)
    for(const m of messages){
      m.y-=dt*size*1.7
      c.globalAlpha=Math.min(1,m.life*5)
      label(c,m.text,clamp(m.x,75,width-75),Math.max(23,m.y),Math.min(38,size*.65),'#ffef56')
    }
    c.globalAlpha=1
    const seconds=Math.max(0,Math.ceil(duration-elapsed))
    const stats={seconds,score,hits,combo:longest}
    if(seconds!==reported||score!==reportedScore){
      update(stats);reported=seconds;reportedScore=score
    }
    if(!seconds){ended=true;finish(stats);return false}
    return true
  })
  return {swipe, pause(value:boolean){paused=value;clear()}, dispose(){stop();observer.disconnect()}}
}
