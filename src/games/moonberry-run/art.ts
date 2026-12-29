import {sparkle,type Pen} from '../chip-dash/art.ts'
import {city} from '../chip-dash/city.ts'
import {crew,pos,x,y,W,H,type Run} from './run.ts'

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
export function pilot(c:Pen,i:number,t:number,run=false){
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
function spirit(c:Pen,i:number,t:number,shy=false){
  const color=spirits[i]
  c.save();c.translate(0,3*Math.sin(4*t+i));c.rotate(.1*Math.cos(4*t+i))
  const body='M-24 3Q-30 -19 -11 -23Q-3 -26 -5 -33Q9 -32 13 -21Q31 -16 23 7Q19 21 32 17Q23 34 4 23Q-22 24 -24 3Z'
  shape(c,body,color,3)
  shape(c,'M-21 6Q-7 21 21 7Q18 20 27 20Q18 27 5 20Q-14 22 -21 6','#53176150')
  shape(c,'M-19 -8Q-15 -22 -4 -20Q-5 -16 -19 -8','#ffffffb0')
  for(const d of [-1,1]){
    dot(c,d*23,9,6,ink);dot(c,d*23,9,4,color)
    dot(c,d*14,6,3,'#ffbbce')
    if(!shy){
      dot(c,d*9,-3,6,white);dot(c,d*9-1,-2,4,ink);dot(c,d*9-2,-4,1.5,white)
    }else box(c,d*9-5,-4,10,3,1,ink)
  }
  shape(c,shy?'M-5 9Q0 -1 5 9Z':'M-5 3Q0 5 5 3Q1 15 -5 3Z',ink)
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
  place(c,337,193,3.65);c.rotate(.13);pilot(c,hero,t,true);c.restore()
  for(let i=0;i<4;i++){
    place(c,48+i*55,199-i*27,1.33-i*.10);spirit(c,i,t);c.restore()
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
  c.fillStyle='#10163e';c.fillRect(0,0,W*cell,H*cell)
  for(let i=0;i<170;i++)dot(c,(i*137)%(W*cell),(i*i*29)%(H*cell),1.3,'#85bbff60')
  // Paint the whole network in passes, so joins share a continuous rim.
  for(const [width,fill] of [[59,ink],[55,color],[51,'#303b77'],[43,'#1c2555']] as const){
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
  box(c,6.15*cell,6.15*cell,4.7*cell,2.7*cell,22,'#080e31',4)
  c.strokeStyle=color;c.lineWidth=5;c.stroke()
  box(c,7.8*cell,6*cell,1.4*cell,16,8,'#ff9ae1')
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
export function paint(c:Pen,s:Run,t:number){
  const pulse=Math.sin(t*5)
  for(const n of s.berries){
    const a=X(n),b=Y(n)
    dot(c,a,b,10,'#ff829228');dot(c,a,b,6,'#ff6597');dot(c,a-2,b-2,2.5,'#fff5dd')
    box(c,a+1,b-10,7,4,2,'#65ffbf')
  }
  for(const n of s.snacks){
    place(c,X(n),Y(n),.86+.08*pulse)
    dot(c,0,0,27,'#feca3c');dot(c,0,0,24,'#32255e')
    snack(c,s.hero);sparkle(c,-20,-16,7);c.restore()
  }
  s.ghosts.forEach((g,i)=>{
    if(g.wait>0){
      place(c,(6.85+i*1.1)*cell,7.5*cell,.85);spirit(c,i,t);c.restore()
      return
    }
    const p=pos(g)
    wrap(c,p.x,p.y,()=>{
      c.scale(.84,.84)
      spirit(c,i,t,s.power>0)
    })
  })
  const p=pos(s.player)
  wrap(c,p.x,p.y,()=>{
  c.scale(.91,.91)
  if(s.power||s.safe){
    c.strokeStyle=s.power?'#ffe047':'#80faff';c.lineWidth=4
    c.beginPath();c.arc(0,0,30+pulse*2,0,Math.PI*2);c.stroke()
    if(s.power)for(let i=0;i<6;i++)sparkle(c,38*Math.cos(t*4+i),38*Math.sin(t*4+i),6)
  }
  if(s.player.d===-1)c.scale(-1,1)
  pilot(c,s.hero,t,!!s.player.d)
  })
  for(const b of s.bursts){
    for(let i=0;i<9;i++){
      const r=(.58-b.time)*95
      dot(c,X(b.n)+Math.cos(i*2.8)*r,Y(b.n)+Math.sin(i*2.8)*r,b.time*9,b.color)
    }
  }
  if(s.flash){c.fillStyle='rgba(255,60,90,'+s.flash+')';c.fillRect(0,0,W*cell,H*cell)}
}
