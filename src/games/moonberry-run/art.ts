import {sparkle,type Pen} from '../chip-dash/art.ts'
import {city} from '../chip-dash/city.ts'
import {hitDuration,moving,waking,pads,home,crew,pos,x,y,W,H,type Run} from './run.ts'

const ink='#090e32',ice='#adcefa',white='#f6ffff'
const neon=['#56edff','#fdab54','#ff7dc4','#c087ff','#78ffc3','#ffe56b']
const spirits=['#ff3e58','#369aff','#ff9128','#ff69bd']
function shape(c:Pen,path:string,fill:string,border=0){
  const p=new Path2D(path)
  c.fillStyle=fill;c.fill(p)
  if(border){c.lineWidth=border;c.strokeStyle=ink;c.stroke(p)}
}
function box(c:Pen,x:number,y:number,w:number,h:number,r:number,fill:string,border=0){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
  if(border){c.strokeStyle=ink;c.lineWidth=border;c.stroke()}
}
function dot(c:Pen,x:number,y:number,r:number,color:string){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function place(c:Pen,x:number,y:number,scale:number){
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin=c.lineCap='round'
}
export function runner(c:Pen,i:number,t:number,run=false){
  const color=crew[i][3],stride=run?Math.sin(t*18):0
  c.save()
  c.translate(0,run?-Math.abs(stride)*4:Math.sin(t*3)*1.6)
  shape(c,'M-9 8Q-28 -3 -40 11L-32 11L-40 19Q-27 8 -8 18Z','#ff335c',2)
  for(const d of [-1,1]){
    box(c,d*9-6+stride*d*6,21-d*stride*4,14,9,4,ice,2.6)
    box(c,d*9-5+stride*d*6,22-d*stride*4,11,4,2,white)
    box(c,d*16-5,10+d*stride*5,10,13,5,color,2.5)
  }
  box(c,-13,6,26,18,7,ice,3)
  box(c,-12,6,24,14,6,white)
  box(c,-13,8,27,6,3,'#ff315f',1.8)
  dot(c,0,18,4,ink);dot(c,0,18,2,color)
  c.rotate(.05*stride)
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    if(i===0||i===3){
      shape(c,i===0?'M5 -23L23 -35L24 -8Z':'M2 -22L29 -39L22 -5Z',white,3)
      shape(c,'M12 -21L21 -30L20 -14Z',color)
    }else if(i===1){
      c.rotate(.18)
      box(c,3,-45,12,31,6,white,3);box(c,6,-40,6,19,3,color)
    }else{
      const r=i===5?13:10
      dot(c,19,-22,r+2,ink);dot(c,19,-22,r,i===4?'#253560':white);dot(c,19,-22,r*.6,color)
    }
    c.restore()
  }
  box(c,-26,-26,52,38,16,ice,3.2)
  box(c,-25,-25,50,30,15,white)
  box(c,-23,-20,46,29,13,color,1.8)
  box(c,-21,-18,42,25,11,ink)
  shape(c,'M-18 -9Q-17 -17 -9 -16H14L-6 -11Z','#364971')
  for(const d of [-1,1]){
    c.shadowColor=color;c.shadowBlur=5
    box(c,d*9-2.5,-11,5,10,2.5,color)
    c.shadowBlur=0
    box(c,d*14-3,0,6,2,1,'#ff7999')
    if(i===4)dot(c,d*17,-22,4,ink)
    if(i===0||i===5)for(const v of [0,5])box(c,d*24-4,-3+v,8,2,1,ink)
  }
  shape(c,'M-3 -3Q0 3 3 -3Z',white,1)
  if(i===3)shape(c,'M-9 -25L0 -18L9 -25Z',color)
  c.restore()
}
function cloud(c:Pen,i:number,t:number,power=0,docked=false){
  const off=power>0,warn=waking(power)
  const flash=warn&&Math.cos(power*4*Math.PI)>.15
  const glow=warn?'#ffbc42':'#58faff'
  c.save()
  const color=spirits[i]
  if(!off){
    c.translate(0,2*Math.sin(5*t+i))
    c.shadowColor=color;c.shadowBlur=12
  }else{
    if(!docked){
      // Two little bolts converge on the sleeping cloud.
      for(const d of [-1,1]){
        c.save();c.scale(d,1)
        c.translate(0,3*Math.sin(t*6+i))
        c.shadowColor=glow;c.shadowBlur=8
        shape(c,'M39 -40L23 -33L29 -30L17 -17L39 -27L33 -30Z',flash?white:glow,2)
        if(warn)sparkle(c,36,13,flash?10:5)
        c.restore()
      }
    }
    c.shadowColor=glow;c.shadowBlur=docked?4:12
    c.scale(1,.94)
  }
  const body='M-17 15C-37 15 -37 -10 -22 -11C-20 -23 -9 -24 -5 -21C5 -35 24 -24 22 -10C38 -8 36 15 18 15Z'
  if(off){
    c.strokeStyle=flash?white:glow;c.lineWidth=docked?7:10
    c.stroke(new Path2D(body))
  }
  shape(c,body,off?(flash?color:'#384d76'):color,3)
  c.shadowBlur=0
  shape(c,'M-29 2Q-22 14 -10 8Q2 14 11 8Q24 12 30 0Q29 14 18 14H-17Q-28 14 -29 2','#270e5955')
  if(!off){
    shape(c,'M-3 -17Q6 -31 17 -17Q7 -21 -3 -17','#ffffffbc')
    c.save();c.translate(0,2*Math.sin(t*12))
    shape(c,'M-3 11H10L4 19H12L-6 35L-2 24H-10Z','#fff349',2)
    c.restore()
    for(const d of [-1,1]){
      dot(c,d*9,-4,7,white);dot(c,d*9-1,-3,4.6,ink);dot(c,d*9-2,-5,2,white)
      dot(c,d*17,4,3,'#ffbfcb')
      if(Math.sin(13*t+i)*d>.1){
        c.save();c.scale(d,1);shape(c,'M23 -13L27 -25L31 -21L40 -30L32 -14L28 -18Z','#fffb93',1);c.restore()
      }
    }
    shape(c,'M-4 3Q0 6 4 3Q0 14 -4 3',ink)
  }else{
    for(const d of [-1,1])box(c,d*10-6,-5,12,4,2,white)
    dot(c,0,5,3,ink)
    if(warn)shape(c,'M-2 10H10L3 19H11L-7 34L-2 23H-10Z',flash?white:glow,2)
    else box(c,-7,19,14,4,2,color)
  }
  c.restore()
}
export function snack(c:Pen,i:number){
  if(i===0){
    shape(c,'M-11 -6L-22 -13V13L-11 6Q5 23 22 0Q7 -22 -11 -6','#42e7ff',3)
    dot(c,10,-2,3,ink)
  }else if(i===1||i===3){
    shape(c,'M0 -8Q-17 -23 -4 -23L1 -16Q12 -28 14 -18Z','#70f77a',2)
    shape(c,i===1?'M-13 -7Q0 -17 13 -7Q12 3 0 22Q-11 6 -13 -7':'M0 -9C-24 -20 -21 18 -6 18H6C21 18 24 -20 0 -9',i===1?'#ff9226':'#ff3f61',3)
    box(c,-8,-6,7,4,2,white)
  }else if(i===2){
    box(c,-15,-12,30,30,9,'#ff9849',3);box(c,-16,-17,32,9,4,'#ffe844',3)
    box(c,-9,-6,18,14,5,white);dot(c,0,1,5,'#ffbc38')
  }else if(i===4){
    c.save();c.rotate(.44);box(c,-7,-19,14,40,4,'#95f056',3)
    box(c,-9,0,18,4,2,'#258159')
    shape(c,'M6 4Q9 -15 23 -14Q19 1 6 4M-4 -6Q-19 -4 -22 -17Q-9 -19 -4 -6','#52e898',2);c.restore()
  }else{
    shape(c,'M0 -9Q-13 -28 -18 -19Q-17 -11 0 -9','#87ff93',2)
    for(const [a,b] of [[0,14],[-6,3],[6,3],[-12,-7],[12,-7],[0,-7]]){
      dot(c,a,b,8,ink);dot(c,a,b,6,'#c686ff');dot(c,a-2,b-2,2,white)
    }
  }
}

export function banner(c:Pen,t:number,hero:number){
  city(c,800,276,t*32,t*50,true)
  place(c,337,193,3.65);c.rotate(.13);runner(c,hero,t,true);c.restore()
  for(let i=0;i<4;i++){
    place(c,48+i*55,199-i*27,1.33-i*.10);cloud(c,i,t);c.restore()
  }
  for(let i=0;i<3;i++){
    place(c,485+i*105,199-i*42+Math.sin(t*3+i)*10,1.65)
    snack(c,hero);sparkle(c,-15,-20,7);c.restore()
  }
}
export const cell=60
const X=(n:number)=>(x(n)+.5)*cell,Y=(n:number)=>(y(n)+.5)*cell
export function board(c:Pen,s:Run){
  const color=neon[s.level]
  c.fillStyle='#073a38';c.fillRect(0,0,W*cell,H*cell)
  for(let n=0;n<W*H;n++){
    if(s.tiles.has(n))continue
    place(c,X(n),Y(n),1)
    c.rotate((n%4)*Math.PI/2)
    c.strokeStyle='#268271';c.lineWidth=2.5
    for(const k of [-12,0,12]){
      c.beginPath();c.moveTo(-30,k-10);c.lineTo(-7,k-10);c.lineTo(13,k+10);c.lineTo(30,k+10);c.stroke()
    }
    if(n%3===0){
      box(c,-16,-7,32,14,3,'#b3bca0',2)
      box(c,-9,-8,18,16,2,'#193342')
      box(c,-4,-7,3,14,1,'#547571')
    }else for(const d of [-1,1]){
      dot(c,d*15,d*10,6,'#ba9457');dot(c,d*15,d*10,3,'#032622')
    }
    c.restore()
  }
  // Paint the whole network in passes, so joins share a continuous rim.
  for(const [width,fill] of [[59,'#052126'],[53,'#bc713b'],[49,'#ffce7e'],[45,'#16384a'],[39,'#0a1b31'],[5,color+'52']] as const){
    c.beginPath();c.lineCap='round'
    for(const n of s.tiles)for(const d of [1,W]){
      if(!s.tiles.has(n+d)||x(n+d)<x(n))continue
      c.moveTo(X(n),Y(n));c.lineTo(X(n+d),Y(n+d))
    }
    for(const edge of [0,W*cell]){
      c.moveTo(edge,7.5*cell);c.lineTo(edge===0?cell:edge-cell,7.5*cell)
    }
    c.lineWidth=width;c.strokeStyle=fill;c.stroke()
  }
  place(c,8.5*cell,7.5*cell,1)
  box(c,-150,-90,300,180,8,'#073a38')
  for(const d of [-1,1]){
    for(let j=-6;j<=6;j++)box(c,j*19-5,d*78-10,10,20,2,'#eac27b')
    for(let j=-3;j<=3;j++)box(c,d*137-10,j*18-5,20,10,2,'#eac27b')
  }
  box(c,-132,-74,264,148,14,'#364764',5)
  box(c,-125,-67,250,134,11,'#0c142c')
  c.fillStyle=color;c.font='bold 19px monospace';c.textAlign='center'
  c.fillText('CORE  0'+(s.level+1),0,-42)
  for(const d of [-1,1])for(const j of [-1,1])dot(c,d*110,j*52,5,'#647190')
  c.restore()
  for(const x of [12,W*cell-12]){
    place(c,x,7.5*cell,1)
    if(x===12)c.scale(-1,1)
    shape(c,'M-6 -14L9 0L-6 14L-1 0Z',color);c.restore()
  }
}
function wrap(c:Pen,col:number,row:number,draw:()=>void){
  const px=(col+.5)*cell,py=(row+.5)*cell
  place(c,px,py,1);draw();c.restore()
  if(px<34||px>W*cell-34){
    place(c,px+(px<34?1:-1)*W*cell,py,1);draw();c.restore()
  }
}
function lightSwitch(c:Pen,n:number,progress:number){
  const on=progress<.5
  const tilt=-Math.cos(progress*Math.PI)
  place(c,X(n),Y(n),1)
  c.shadowColor=on?'#5affaa':'#07132f';c.shadowBlur=on?12:3
  box(c,-20,-27,40,54,6,on?'#ecfff6':'#8e9ead',3)
  c.shadowBlur=0
  box(c,-14,-18,28,36,4,ink)
  for(const y of [-22,22]){
    dot(c,0,y,3,'#65768b')
    box(c,-2,y-1,4,2,1,ink)
  }
  // The lever pivots around the middle of a recessed vertical slot.
  box(c,-10,-15,20,30,3,on?'#167151':'#394456')
  const end=tilt*11
  box(c,-8,Math.min(0,end)-3,16,Math.abs(end)+6,2,on?'#5fffa1':'#aebaca')
  box(c,-10,end-4,20,9,2,on?'#caffde':'#dee8f3',2)
  box(c,-7,end-2,14,2,1,white)
  if(on)box(c,-2,6,4,7,1,white)
  else{dot(c,0,-9,4,'#d8e1ef');dot(c,0,-9,2,ink)}
  c.restore()
}
export function paint(c:Pen,s:Run,t:number){
  const pulse=Math.sin(t*5)
  for(const n of s.chips){
    const a=X(n),b=Y(n)
    c.fillStyle='#ffcf67'
    for(const k of [-7,-1,5]){
      c.fillRect(a-13,b+k,26,2.5);c.fillRect(a+k,b-13,2.5,26)
    }
    box(c,a-9,b-9,18,18,3,'#ffbb3c')
    box(c,a-6,b-6,12,12,2,'#fff8b0')
    dot(c,a-5,b-5,2,'#a45419')
  }
  for(const n of pads){
    // Start the flip as the runner clears the plate. Pausing stops it too.
    const flip=Math.min(1,Math.max(0,(s.clock-s.flippedAt-.12)/.26))
    lightSwitch(c,n,s.switches.has(n)?0:n===s.lastSwitch?flip:1)
  }
  if(s.bonus){
    place(c,X(home),Y(home),1)
    dot(c,0,0,26,'#562873');snack(c,s.hero);sparkle(c,-19,-17,6+2*pulse);c.restore()
  }
  // CPU lamps show the running clock, a chip pickup, an outage and a hit.
  const lamps=[Math.floor(s.clock*3)%2,s.bursts.some(b=>b.time>.27),s.power,s.flash]
  lamps.forEach((lit,i)=>{
    const a=W*cell/2+(i-1.5)*29,b=7.5*cell+47
    const color=['#3affae','#ffe451','#62dfff','#ff4f74'][i]
    dot(c,a,b,9,lit?color+'66':'#273556')
    dot(c,a,b,6,lit?color:'#121a31')
  })
  s.clouds.forEach((g,i)=>{
    if(g.wait>0){
      place(c,(6.85+i*1.1)*cell,7.5*cell,.85);cloud(c,i,t,s.power,true);c.restore()
      return
    }
    const p=pos(g)
    wrap(c,p.x,p.y,()=>{
      c.scale(.84,.84)
      cloud(c,i,t,s.power)
    })
  })
  const p=pos(s.player)
  wrap(c,p.x,p.y,()=>{
  if(s.hit){
    const u=1-s.hit/hitDuration
    const radius=30+80*u
    c.globalAlpha=Math.min(1,(1-u)*3)
    c.strokeStyle='#ff7998';c.lineWidth=6*(1-u)
    c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.stroke()
    for(let i=0;i<10;i++){
      c.save();c.rotate(i*Math.PI/5+u)
      c.translate(0,-radius)
      shape(c,'M-6 -17H5L1 -5H9L-5 16L-2 2H-9Z',i%2?'#ff7998':'#fff370',2)
      c.restore()
    }
    const size=(1+Math.sin(u*Math.PI)*.5)*(1-u**3)
    c.translate(Math.sin(u*42)*6,-Math.sin(u*Math.PI)*28)
    c.rotate(u*u*Math.PI*2);c.scale(size,size)
  }
  c.scale(.91,.91)
  if(s.stomp){
    const bounce=Math.sin(Math.PI*s.stomp/.28)
    c.translate(0,-15*bounce);c.scale(1-.09*bounce,1+.12*bounce)
  }
  if(s.power||s.safe){
    c.strokeStyle=s.power?'#ffe047':'#80faff';c.lineWidth=4
    c.beginPath();c.arc(0,0,30+pulse*2,0,Math.PI*2);c.stroke()
    if(s.power)for(let i=0;i<6;i++)sparkle(c,38*Math.cos(t*4+i),38*Math.sin(t*4+i),6)
  }
  if(s.player.d===-1)c.scale(-1,1)
  runner(c,s.hero,t,!!s.player.d&&moving(s)&&!s.hit)
  })
  for(const b of s.bursts){
    for(let i=0;i<9;i++){
      const r=(.58-b.time)*95
      dot(c,X(b.n)+Math.cos(i*2.8)*r,Y(b.n)+Math.sin(i*2.8)*r,b.time*9,b.color)
    }
  }
  c.save()
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  for(const f of s.flyups){
    const u=f.age/.72,big=f.value!==10
    const px=Math.max(51,Math.min(W*cell-51,(f.x+.5)*cell))
    const offset=(big?72:37)+58*u
    const py=(f.y+.5)*cell+(f.y<2?-1:1)*-offset
    c.globalAlpha=Math.min(1,(1-u)*2.4)
    c.font='900 '+(big?37:29)+'px "Lilita One",sans-serif'
    c.lineWidth=7;c.strokeStyle=ink;c.fillStyle=big?'#71ffed':'#fff29d'
    c.strokeText('+'+f.value,px,py);c.fillText('+'+f.value,px,py)
  }
  c.restore()
  if(s.flash){c.fillStyle='rgba(255,60,90,'+s.flash+')';c.fillRect(0,0,W*cell,H*cell)}
}
