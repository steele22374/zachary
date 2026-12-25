type Brush = CanvasRenderingContext2D
export const flavors = [
  ['#ff335f','#aa084e','#ffb7b1','POP'],
  ['#23ecae','#008889','#caff69','ZIP'],
  ['#ac6cff','#5325bc','#ffcaff','ZAP'],
  ['#15cbff','#085bc7','#b6ffff','ICE'],
  ['#ffb111','#e95004','#fff472','★'],
]
const ink='#10133e'
export function oval(c:Brush,x:number,y:number,w:number,h:number,fill:string,outline=0) {
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,Math.PI*2)
  c.fillStyle=fill
  c.fill()
  if(outline){ c.strokeStyle=ink;c.lineWidth=outline;c.stroke() }
}
function path(c:Brush,d:string,color:string,width=0){
  const p=new Path2D(d)
  c.fillStyle=color;c.fill(p)
  if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke(p)}
}
export function label(c:Brush,str:string,x:number,y:number,font:number,color:string){
  c.textAlign='center';c.textBaseline='middle'
  c.font='italic 1000 '+font+'px "Lilita One", "Arial Black",sans-serif'
  c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=font*.17
  c.strokeText(str,x,y+font*.055)
  c.strokeText(str,x,y)
  c.fillStyle=color;c.fillText(str,x,y)
}

// Render each flavor once. Moving cans and cut pieces reuse the same artwork.
export function makeCan(index:number){
  const canvas=document.createElement('canvas')
  canvas.width=288;canvas.height=448
  const c=canvas.getContext('2d')!
  c.translate(144,224);c.scale(4,4)
  const [bright,dark,light,word]=flavors[index]
  c.lineJoin='round'
  oval(c,0,44,24,6,'#c2e3ff',3)
  const body=new Path2D('M-24 -45 L-29 -37 V38 Q-28 48 0 48 Q28 48 29 38 V-37 L24 -45 Z')
  const g=c.createLinearGradient(-29,0,29,0)
  g.addColorStop(0,dark);g.addColorStop(.21,bright);g.addColorStop(.42,bright);g.addColorStop(1,dark)
  c.fillStyle=g;c.fill(body)
  c.save();c.clip(body)
  path(c,'M-36 7 Q2 22 37 -39 L35 -13 Q-10 32 -36 27 Z',light)
  path(c,'M-35 30 Q0 32 34 -10 L33 -6 Q0 37 -35 34Z','#fff')
  for(let i=0;i<16;i++)oval(c,(i*19)%54-27,(i*43)%76-36,1+i%3,1+i%3,'#ffffff50')
  path(c,'M-22 -38 L-16 -37 V41 L-22 39Z','#ffffff52')
  path(c,'M20 -42 L29 -38 V40 L20 44Z','#0e114839')
  c.restore()
  c.strokeStyle=ink;c.lineWidth=3;c.stroke(body)
  oval(c,0,-45,26,6,'#f5ffff',3)
  oval(c,0,-45,20,3,'#7592b4')
  oval(c,6,-45,7,2,'#fff')
  c.rotate(-.16)
  path(c,'M-3 -32 L12 -32 L2 -13 L14 -13 L-6 31 L-2 11 L-14 11Z',index===4?'#fff':'#ffeb47',1.7)
  label(c,word,0,1,index===4?34:21,'white')
  return canvas
}
export function hero(c:Brush,w:number,h:number,images:HTMLCanvasElement[]){
  c.save();c.translate(w/2,h/2);const scale=Math.min(w/340,h/180);c.scale(scale,scale)
  for(let i=0;i<26;i++){
    c.save();c.rotate(i*2.4);c.scale(1, .45)
    const r=89+i*31%85
    oval(c,r,0,10+i%17,3+i%7,i%3?'#37f8ff':'#fff')
    c.restore()
  }
  path(c,'M-157 48 L-93 4 L-155 -57 L-63 -22 L-35 -88 L2 -32 L54 -79 L50 -27 L152 -49 L99 -2 L161 39 L63 35 L69 76 L4 47 L-91 77 L-71 32Z','#23deff',5)
  for(const [x,y,a,i,k] of [[-77,5,-.52,1,1.08],[77,4,.47,4,1.08],[0,-4,-.14,0,1.47]]){
    c.save();c.translate(x,y);c.rotate(a)
    c.drawImage(images[i],-36*k,-56*k,72*k,112*k);c.restore()
  }
  path(c,'M-163 72 Q-51 57 162 -60 Q21 38 -163 72Z','#47fff4',2)
  path(c,'M-151 70 Q-30 47 161 -60 Q4 39 -151 70Z','white')
  for(const [x,y] of [[-121,-57],[127,30],[48,-70],[-72,65]]){
    c.save();c.translate(x,y)
    path(c,'M0 -16 Q2 -2 11 0 Q2 2 0 16 Q-2 2 -11 0 Q-2 -2 0 -16Z','#fff')
    c.restore()
  }
  c.restore()
}
