import { sparkle, type Pen } from './art.ts'

const period = 1500
const skies = [
  ['#100d42','#462294','#be459e','#ff976c'],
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
    const face = ['#963d90','#422671','#17164b'][layer]
    const side = ['#ae458d','#563086','#222063'][layer]
    const light = ['#ffae84','#f47ac3','#4ecbff','#8972ff'][rand(4)]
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
    if (layer===2 && rand(2)) {
      const sx = x+w-45
      rect(sx,y+16,36,90,light)
      rect(sx+2,y+18,32,86,'#24194d')
      for (let k=0;k<3;k++) {
        const sy = y+27+24*k
        rect(sx+7,sy,22,3,light)
        rect(sx+11,sy,3,16,light)
        rect(sx+9,sy+8,16,2,light)
        rect(sx+20,sy+rand(8),3,16,light)
      }
    }
    x += w+rand(15)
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
  sky.addColorStop(1,'#ffcd73')
  c.fillStyle=sky
  c.fillRect(0,0,w,450)
  for (let i=1;i<86;i++) {
    const x = (i*137.16)%w
    const y = (i*i*39)%199
    c.fillStyle = '#ffe2ec'
    c.fillRect(x,y,1.5,1.5)
    if (i%12===0) sparkle(c,x,y,4+2*Math.sin(i+time*.05))
  }
  const x = w*.68
  const glow = c.createRadialGradient(x,218,78,x,218,209)
  glow.addColorStop(0,'#ff734d90')
  glow.addColorStop(1,'#ff8f4400')
  c.fillStyle=glow
  c.fillRect(x-210,0,420,440)
  c.save()
  c.beginPath()
  c.arc(x,218,108,0,Math.PI*2)
  c.clip()
  const sun = c.createLinearGradient(0,110,0,300)
  sun.addColorStop(0,'#fffaa4')
  sun.addColorStop(.52,'#ffb255')
  sun.addColorStop(1,'#ff5081')
  c.fillStyle=sun
  c.fillRect(x-110,109,220,83)
  for (let i=0;i<10;i++) c.fillRect(x-110,194+i*14,220,12-i)
  c.restore()
  for (let i=0;i<20;i++) {
    c.fillStyle='#ffbbda44'
    c.fillRect(w-((i*151+distance*.012)%(w+180)),119+(i*37)%130,38+(i*23)%130,1+i%4)
  }
  for (let i=0;i<3;i++) {
    const img = skyline(i)
    for (let left = -(distance * [.04,.12,.32][i] / s % period);left < w;left+=period)
      c.drawImage(img,left,0,period,450)
    if (i===1) {
      for (let k=0;k<4;k++) {
        const tx = w - (time*(1.3+k*.2)+k*321)%(w+100)
        const ty = 142+k*47
        c.fillStyle = '#ff9dc7aa'
        c.fillRect(tx,ty,62,1)
        c.fillStyle = '#262156'
        c.fillRect(tx,ty-2,26,5)
        c.fillRect(tx+9,ty-5,12,4)
        c.fillStyle = '#afffff'
        c.fillRect(tx,ty-1,6,2)
      }
    }
  }
  c.restore()
  c.fillStyle='#0b133666'
  c.fillRect(0,floor-75,width,75)
  c.fillStyle='#11143a'
  c.fillRect(0,floor-34,width,5)
  for(let i= -(distance*.7%125); i<width; i+=125) {
    c.fillRect(i,floor-40,10,40)
    c.fillStyle='#ff648d'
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
  c.fillStyle='#54ecff'
  c.fillRect(0,floor-4,width,5)
  c.fillStyle='#fff'
  c.fillRect(0,floor-3,width,2)
  c.fillStyle='#0d1031'
  c.fillRect(0,floor+23,width,7)
}
