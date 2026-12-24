import { android, chip, colors, drawItem, sparkle, type Pen } from './art.ts'
import { city } from './city.ts'
import { isPower, pullTicks, type Run } from './game.ts'
import { chime, note, rumble } from '../../shared/audio.ts'

export function title(c: Pen, w: number, h: number, t: number, cover = false) {
  const narrow = w/h < .94
  const size = cover ? h : narrow ? Math.min(h*.565, w*1.16) : Math.min(h*.93,w*.62)
  const floor = h * (narrow ? .63 : .81)
  const x = w * (cover ? .37 : narrow ? .48 : .70)
  city(c,w,floor,t*1.6,t,true)
  c.save()
  c.translate(x,floor)
  c.scale(size/510,size/510)
  if (!cover) {
    const fade = c.createLinearGradient(-w*.52*510/size,0,0,0)
    fade.addColorStop(0,'#0d0b36cb')
    fade.addColorStop(1,'#100c4000')
    c.fillStyle=fade
    c.fillRect(-w*510/size,-h*510/size,w*510/size,h*2*510/size)
  }
  c.fillStyle='#090b31aa'
  c.beginPath()
  c.ellipse(0,12,118,12,0,0,2*Math.PI)
  c.fill()
  for (let i=0;i<13;i++) {
    c.fillStyle=i%2 ? '#ff4f89' : '#61ffff'
    c.fillRect(-83-(t*7+i*41)%210,-24-(i*53)%162,20+i*5,2+i%4)
  }
  c.save()
  c.translate(0,-12+5*Math.sin(t*.08))
  c.scale(cover ? 3.8 : narrow ? 2.85 : 3.5,cover ? 3.8 : narrow ? 2.85 : 3.5)
  android(c,4.7+Math.sin(t*.11)*1.5)
  c.restore()
  for(let i=0;i<3;i++) {
    c.save()
    c.translate((cover?161:narrow?110:142)+i*(cover?100:narrow?34:32),-71-i*80+Math.sin(t*.07+i)*8)
    c.rotate(.4-i*.3)
    c.scale(cover?2.5:1.7,cover?2.5:1.7)
    chip(c,t*.07+i)
    sparkle(c,-14,-13,5+Math.sin(t*.1+i)*3)
    c.restore()
  }
  c.restore()
}

type Particle = { x: number, y: number, vx: number, vy: number, color: string, life: number }
export type Scene = { run: Run, ghost?: Run, sparks: Particle[], text: string, until: number, crash: number, district: number }

export function effects(scene: Scene) {
  const { run: r, sparks } = scene
  if (r.dead) scene.crash++
  for (const p of sparks) {
    p.life--
    p.y+=p.vy
    p.x+=p.vx
    p.vy-=.28
  }
  scene.sparks = sparks.filter(p=>p.life>0)
  if (scene.crash > 1) return
  if (Math.floor(r.x/5000) > scene.district) {
    scene.district++
    scene.text = Math.floor(r.x/5000)*250+' m!'
    scene.until = r.tick+80
    chime(2)
  }
  for(const {kind,x,y,power:stored,reward,shield} of r.events) {
    const power = isPower(kind)
    const smash = kind==='break' || kind==='crash'
    if (kind==='duck') note(360,80,.22,0,.08,'triangle')
    if (kind==='full') {
      scene.text = 'Slots full!'
      scene.until = r.tick+50
      continue
    }
    if (stored) {
      chime(1)
      scene.text = stored+' ready!'
      scene.until = r.tick+58
    }
    if (kind==='jump') note(285,910,.19,0,.07,'triangle')
    if (kind==='land') note(95,42,.11)
    if (kind==='chip') note(660+55*(r.chips%8),1390,.12,0,.048)
    if (smash) rumble(.34,1750)
    if (kind==='crash') note(340,45,.5,0,.11,'triangle')
    if (power || kind==='break') {
      chime(2)
      scene.text = power ? kind==='Flight' ? 'Hold Fly!' : kind+'!'
        : reward ? '+'+reward+' gifts!' : shield ? 'Shield spent!' : 'Bam!'
      scene.until = r.tick+65
    }
    for(let i=0;i<(smash?35:power?18:6);i++) {
      scene.sparks.push({x,y,vx:Math.random()*9-3,vy:Math.random()*9-2,life:12+Math.random()*16,
        color:power?colors[kind]:reward?'#ffdc38':shield?'#b4edff':smash?'#ff6481':kind==='chip'?'#ffef55':'#72ffff'})
    }
  }
}

function runner(c: Pen, r: Run, x: number, floor: number, ghost: boolean, crash = 0) {
  c.save()
  c.translate(x,floor)
  c.fillStyle='#080b36a8'
  c.beginPath()
  c.ellipse(0,3,30,6,0,0,2*Math.PI)
  c.fill()
  c.translate(0,-r.y/2)
  if (crash) {
    c.translate(-crash*2, -Math.sin(crash*Math.PI/30)*84)
    c.rotate(-crash*.17)
  }
  if (ghost) c.globalAlpha=.62
  const aura = r.timers.Shield?'#939cff':r.timers.Shock?'#ff9430':r.timers.Magnet?'#ff68d6':''
  if (aura) {
    c.strokeStyle=aura
    c.fillStyle=aura+'44'
    c.lineWidth=3
    c.beginPath()
    c.arc(0,-33,46+Math.sin(r.tick*.2)*3,0,2*Math.PI)
    c.fill()
    c.stroke()
  }
  for(let i=0;i<4;i++) {
    c.fillStyle=ghost?'#ff83f6':aura||'#54eaff'
    c.fillRect(-40-(r.tick*3+i*13)%60,-6-i*9,14+i*4,2)
  }
  android(c,r.tick,r.air,!!r.timers.Flight,ghost,!!r.duck,r.thrust)
  c.restore()
}
function magneticChips(c: Pen, r: Run, x: number, floor: number) {
  c.save()
  c.lineCap = 'round'
  for (const pull of r.pulls) {
    const t = (r.tick - pull.tick) / pullTicks
    const target = r.y/2 + (r.duck ? 16 : 32)
    const dx = pull.x - r.x
    const dy = target - pull.y
    const arc = Math.min(64, Math.abs(dx)*.25 + 24)
    // Bend toward the current player position, even during a jump or dive.
    const px = (u: number) => x + dx * (1-u*u)
    const py = (u: number) => floor - pull.y - dy*u*u - arc*4*u*(1-u)
    for (let i=5; i>0; i--) {
      const u = Math.max(0,t-i*.045)
      c.beginPath()
      c.moveTo(px(u),py(u))
      c.lineTo(px(u+.045),py(u+.045))
      c.strokeStyle = i>2 ? '#ff73d7a0' : '#ffe497'
      c.lineWidth = (6-i)*1.5
      c.stroke()
    }
    c.save()
    c.translate(px(t),py(t))
    c.rotate(t*Math.PI)
    c.scale(1-.45*t,1-.45*t)
    chip(c,r.tick*.15)
    sparkle(c,12,-12,7)
    c.restore()
  }
  c.restore()
}

export function paint(c: Pen, w: number, scene: Scene, left: number, gutter: number, floor: number) {
  const { run:r, ghost, sparks }=scene
  const x = Math.round(left + (w-gutter)*.203)
  city(c,w,floor,r.x,r.tick)
  for(const item of r.items) {
    const px=x+item.x-r.x
    if(px>=-60 && px<=w+60) drawItem(c,item,px,floor,r.tick)
  }
  for (const p of sparks) {
    c.fillStyle=p.color
    c.fillRect(p.x+x-r.x,floor-p.y,Math.min(7,p.life),4)
  }
  if(r.pulls.length) magneticChips(c,r,x,floor)
  if(ghost && !ghost.dead) runner(c,ghost,x-32,floor-6,true)
  runner(c,r,x,floor,false,scene.crash)
  if (scene.until>r.tick && !r.dead) {
    c.font = 'bold 30px "Fredoka Variable", sans-serif'
    c.textAlign='center'
    c.lineWidth=6
    c.strokeStyle='#0b103c'
    c.fillStyle='#fff'
    const y = floor-r.y/2-121+(scene.until-r.tick)*.4
    c.strokeText(scene.text,x,y)
    c.fillText(scene.text,x,y)
  }
}
