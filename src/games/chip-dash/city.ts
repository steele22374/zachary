import { sparkle, type Pen } from './art.ts'

const bulbs=['#ff4564','#ffdd64','#55ffd1','#ffa8e7']
const period = 1500
const skies = [
  ['#071434','#103c71','#278aa5','#8de3dd'],
  ['#08113e','#134996','#238fab','#ff937e'],
  ['#261046','#91257b','#ee576e','#ffbb73'],
  ['#060d25','#182e71','#6148c0','#e56ac6'],
]
const layers: HTMLCanvasElement[] = []
function skyline(layer: number) {
  if (layers[layer]) return layers[layer]
  const canvas = document.createElement('canvas')
  canvas.width = period * 2
  canvas.height = 900
  const c = canvas.getContext('2d')!
  c.scale(2,2)
  let seed = 113 + layer
  function rand(n: number) {
    seed = Math.imul(48271,seed) >>> 0
    return Math.floor(n * seed / 4294967296)
  }
  function rect(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  for (let x = 0; x < period;) {
    const w = 38 + layer * 29 + rand(40)
    const y = 200 + layer * 53 + rand(135) - (rand(5)===1 ? 80 : 0)
    const face = ['#32628a','#244576','#132c52'][layer]
    const side = ['#457498','#36598a','#194267'][layer]
    const light = ['#ffce74','#fc9a83','#8dede4','#ffd097'][rand(4)]
    const step = 7 + layer*3
    const top = rand(40)
    rect(x+8,y-top,w*.55,top,face)
    if (rand(3) === 0) {
      rect(x+17,y-top-54,3,55,face)
      rect(x+16,y-top-54,5,4,'#ffa3a2')
      rect(x+12,y-top-22,13,24,face)
    }
    rect(x,y,w,450-y,face)
    rect(x,y,w*.28,450-y,side)
    rect(x,y,w,2,light)
    for (let i = x+6; i < x+w-6; i+=step) {
      for (let j = y+9; j < 450; j+=step) {
        if (rand(3)) rect(i,j,step-4,rand(2)?3:5,rand(5) ? side : light)
      }
    }
    if (layer && rand(3)===0) {
      rect(x+5,y+4,3,210,light)
      rect(x+11,y+4,1,210,light)
    }
    rect(x+7,y-top-3,w*.55+2,4,'#b5eafa')
    rect(x-1,y-3,w+2,6,'#daffff')
    if (layer===2) {
      for(let i=6;i<w;i+=13) {
        const dy=7+Math.sin(i/w*Math.PI)*12
        rect(x+i,y+dy,5,6,bulbs[(i+Math.floor(x))%4])
      }
    }
    x += w+rand(15)
  }
  if (layer===2) {
    for(let i=0;i<10;i++){
      c.save()
      c.translate(75+i*150,437)
      const size=i%3===0?1.12:.62+rand(32)/100
      c.scale(size,size)
      c.fillStyle='#132e49'
      c.fillRect(-6,-50,12,50)
      for(let j=0;j<4;j++){
        c.save()
        c.translate(0,-20-j*32)
        c.scale(1-j*.16,1-j*.09)
        c.fillStyle=j%2?'#087369':'#07575a'
        c.fill(new Path2D('M-67 0Q-20 -30 0 -78Q20 -30 67 0Q0 15 -67 0'))
        c.fillStyle='#d5f6ff'
        c.fill(new Path2D('M-67 0L-48 -15Q-24 -3 -6 -13Q12 -1 45 -17L67 0Q0 15 -67 0'))
        for(let k=-2;k<=2;k++){
          c.fillStyle=bulbs[(k+j+2)%4]
          c.beginPath()
          c.arc(k*15,-19-k*k*1.6,3.7,0,Math.PI*2)
          c.fill()
        }
        c.restore()
      }
      c.fillStyle='#ffe477'
      c.fill(new Path2D('M0 -191L4 -180L16 -180L7 -173L10 -161L0 -168L-10 -161L-7 -173L-16 -180L-4 -180Z'))
      c.restore()
    }
  }
  layers[layer]=canvas
  return canvas
}

export function city(c: Pen, width: number, floor: number, distance: number, time: number, intro = false) {
  c.save()
  const s = floor / 450
  c.scale(s,s)
  const w = width/s
  const sky = c.createLinearGradient(0,0,0,440)
  const palette = skies[intro ? 0 : Math.floor(distance/5000) % skies.length]
  palette.forEach((color,i)=>sky.addColorStop([0,.27,.5,.7][i],color))
  sky.addColorStop(1,'#d3edff')
  c.fillStyle=sky
  c.fillRect(0,0,w,450)
  for (let i=1;i<86;i++) {
    const x = (i*137.16)%w
    const y = (i*i*39)%199
    c.fillStyle = '#ffe2ec'
    c.fillRect(x,y,1.5,1.5)
    if (i%12===0) sparkle(c,x,y,4+2*Math.sin(i+time*.05))
  }
  const x = w*(intro ? .76 : .68)
  const glow = c.createRadialGradient(x,147,60,x,147,170)
  glow.addColorStop(0,'#cafffeaa')
  glow.addColorStop(1,'#cafffe00')
  c.fillStyle=glow
  c.fillRect(x-170,0,340,320)
  c.fillStyle='#fffad9'
  c.beginPath()
  c.arc(x,147,68,0,Math.PI*2)
  c.fill()
  for (let i=0;i<20;i++) {
    c.fillStyle='#ffbbda44'
    c.fillRect(w-((i*151+distance*.012)%(w+180)),119+(i*37)%130,38+(i*23)%130,1+i%4)
  }
  for (let i=0;i<3;i++) {
    const img = skyline(i)
    for (let left = -(distance * [.04,.12,.32][i] / s % period);left < w;left+=period)
      c.drawImage(img,left,0,period,450)
  }
  // Snow stays behind the player, obstacles and collectibles.
  for(let i=0;i<Math.min(240,w/5);i++){
    const speed=1+i%4
    const x=(i*173.73+Math.sin(time*.022+i)*10-distance*.08-time*.22)%w
    c.fillStyle=i%3?'#ffffff99':'#ffffffde'
    c.beginPath()
    c.arc(x<0?x+w:x,(i*i*13.17+time*speed*.39)%450,.55+speed*.36,0,Math.PI*2)
    c.fill()
  }
  c.restore()
  c.fillStyle='#0b133666'
  c.fillRect(0,floor-75,width,75)
  c.fillStyle='#11143a'
  c.fillRect(0,floor-34,width,5)
  for(let i= -(distance*.7%125); i<width; i+=125) {
    c.fillRect(i,floor-40,10,40)
    c.fillStyle='#fff'
    c.fillRect(i,floor-40,10,3)
    c.fillStyle='#11143a'
  }
  const road = c.createLinearGradient(0,floor,0,floor+220)
  road.addColorStop(0,'#334a99')
  road.addColorStop(.35,'#141d50')
  road.addColorStop(1,'#080d29')
  c.fillStyle=road
  c.fillRect(0,floor,width,2000)
  for (let i = -(distance%145); i<width+190; i+=145) {
    c.fillStyle='#121635'
    c.beginPath()
    c.moveTo(i,floor)
    c.lineTo(i+3,floor)
    c.lineTo(i-144,floor+220)
    c.lineTo(i-155,floor+220)
    c.fill()
    c.fillStyle='#808bfe'
    c.fillRect(i+8,floor+10,96,3)
    c.fillStyle='#43f5ff'
    c.fillRect(i+2,floor+31,26,3)
    c.fillStyle='#5361ae'
    c.fillRect(i-40,floor+70,75,4)
  }
  c.fillStyle='#efffff'
  c.fillRect(0,floor+16,width,8)
  c.fillStyle='#e62349'
  for(let i=-(distance%38);i<width+38;i+=38){
    c.beginPath()
    c.moveTo(i,floor+16)
    c.lineTo(i+19,floor+16)
    c.lineTo(i+11,floor+24)
    c.lineTo(i-8,floor+24)
    c.fill()
  }
  c.fillStyle='#54ecff'
  c.fillRect(0,floor-4,width,5)
  c.fillStyle='#fff'
  c.fillRect(0,floor-3,width,2)
  c.fillStyle='#0d1031'
  c.fillRect(0,floor+23,width,7)
}
