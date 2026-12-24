import { hazards, isPower, type Item, type Power } from './game.ts'

export type Pen = CanvasRenderingContext2D
const ink = '#090e32'
export const colors = { Flight: '#42edff', Shield: '#8d9bff', Magnet: '#ff69ac', Shock: '#ff864e', Double: '#baff56' }

function box(c: Pen, x: number, y: number, w: number, h: number, r: number, fill: string, border = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
  if (border) { c.strokeStyle = ink; c.lineWidth = border; c.stroke() }
}
function line(c: Pen, color: string, size: number, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.strokeStyle = color
  c.lineWidth = size
  c.stroke()
}
function disc(c: Pen, x: number, y: number, radius: number, fill: string) {
  c.beginPath()
  c.arc(x,y,radius,0,Math.PI*2)
  c.fillStyle = fill
  c.fill()
}

export function sparkle(c: Pen, x: number, y: number, size: number) {
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  c.fillStyle = '#fffedf'
  c.fill(new Path2D('M0 -1Q.05 -.05 .8 0Q.05 .05 0 1Q-.05 .05 -.8 0Q-.05 -.05 0 -1'))
  c.restore()
}

// Each limb has two moving joints. Anchor at the shoes for both the runner and the cover pose.
export function android(c: Pen, time: number, air = 0, flight = false, ghost = false, duck = false, thrust = false) {
  const phase = time * .28
  const wave = Math.sin(phase)
  const blue = ghost ? '#df63ff' : '#069580'
  const ice = ghost ? '#ffc7fe' : '#adcefa'
  const light = ghost ? '#ff96f1' : '#45ffff'
  c.save()
  c.lineJoin = c.lineCap = 'round'
  if (duck) {
    // Feet-first slide, with the scarf trailing along the pavement.
    line(c,ink,8,-14,-18,-36,-22+wave*2,-57,-16)
    line(c,'#ff315f',5,-14,-18,-36,-22+wave*2,-57,-16)
    line(c,ink,13,-5,-13,15,-7,32,-6)
    line(c,blue,7,-5,-13,15,-7,32,-6)
    box(c,26,-16,13,16,4,ice,2)
    box(c,35,-16,5,16,2,blue,2)
    box(c,-8,-19,28,15,6,ice,2)
    box(c,10,-15,11,12,4,'white',2)
    for (let i=0;i<4;i++) {
      const x = -25-(time*5+i*17)%62
      line(c,i%2?'#ffca48':light,2,x,-i*2,x+10,-i*2-1)
    }
    c.translate(-9,-17)
    c.scale(.85,.85)
    c.rotate(-.14)
  } else {
    if (air && !flight) {
      c.translate(0,-32)
      const trick = Math.floor((time - air) / 110) % 3
      const progress = Math.min(1,Math.max(0,(air-8)/32))
      if (trick === 2) c.scale(Math.cos(progress*Math.PI*2),1)
      else c.rotate((trick ? -1 : 1)*Math.PI*2*progress)
      c.translate(0,32)
    }
    c.translate(0, air ? 0 : -Math.abs(wave) * 3)
    if (flight) {
      for (const x of [-24, -12]) {
        const length = thrust ? 50+wave*6 : 13+wave*3
        line(c,'#1d92ff',9,x,-16,x-length*.33,-16+length*.8)
        line(c,'#7fffff',6,x,-16,x-length*.4,-16+length)
        line(c,'white',3,x,-16,x-length*.25,-16+length*.65)
        box(c,x-6,-42,12,24,5,ice,2)
        box(c,x-5,-33,10,7,2,blue)
        box(c,x-4,-22,8,5,1,light,1.5)
      }
    }
    function limb(side: number) {
      const stride = air ? (flight ? .35 : .8) * side : wave * side
      const raised = air ? 6 : Math.max(0,Math.cos(phase)*side)*10
      const foot = stride * 19 - raised * .65
      const heel = -5 - Math.abs(stride) * 3 - raised
      const knee = stride * 8 + 4
      const suit = side > 0 ? 'white' : '#7599de'
      line(c,ink,10,0,-22,knee,-15-raised,foot,heel)
      line(c,blue,5,0,-22,knee,-15-raised,foot,heel)
      c.save()
      c.translate(foot,heel)
      c.rotate(.38 - stride * .6)
      box(c,-6,-6,17,11,4,suit,2.4)
      box(c,-6,1,18,4,2,blue,1.5)
      c.restore()
      const hand = -stride * 21 - 1
      line(c,ink,10,0,-35,hand*.75-5,-26,hand,-31+stride*4)
      line(c,blue,5,0,-35,hand*.75-5,-26,hand,-31+stride*4)
      box(c,hand-6,-37+stride*4,12,12,5,suit,2.4)
      box(c,hand-5,-30+stride*4,10,4,2,ice)
    }
    limb(-1)
    c.save()
    c.rotate(.27)
    box(c,-19,-37,14,21,5,blue,3)
    box(c,-18,-32,5,8,2,light)
    box(c,-16,-40,22,21,7,ice,3)
    box(c,-13,-39,18,14,5,'white')
    box(c,-3,-34,7,7,2,blue)
    c.restore()
    const tail = Math.sin(time*.24)*3
    line(c,ink,9,4,-40,-18,-41,-30,-47+tail,-48,-45-tail)
    line(c,'#ff315f',6,4,-40,-18,-41,-30,-47+tail,-48,-45-tail)
    line(c,'#ff9a72',1.6,-14,-43,-30,-49+tail,-45,-47-tail)
    line(c,'#ff315f',4,-12,-41,-26,-38,-38,-40+tail)
    limb(1)
    c.translate(6,-54)
    c.rotate(air ? -.13 : .09+wave*.04)
  }
  box(c,-22,-17,44,33,14,ice,3)
  box(c,-21,-16,42,25,13,'#fff')
  box(c,-14,-10,38,22,10,blue,2)
  box(c,-12,-9,35,19,9,ink)
  line(c,'#283963',2,-6,-6,15,-6)
  for (const x of [-2,13]) {
    c.shadowColor = light
    c.shadowBlur = 7
    box(c,x,-4,4.8,10,2.4,light)
    c.shadowBlur = 0
  }
  disc(c,-17,2,8,ink)
  disc(c,-17,2,6.2,blue)
  disc(c,-17,2,3,light)
  // The hat shares the helmet transform during slides, flips and flight.
  c.save()
  c.translate(-1,-13)
  c.rotate(-.08)
  if (duck) c.scale(1,.55)
  const hat = new Path2D('M-20 -1 Q-25 -6 -34 -2 Q-20 -37 3 -26 Q14 -22 21 1Z')
  c.fillStyle=ghost?'#9533a8':'#ed244a'
  c.fill(hat)
  c.strokeStyle=ink
  c.lineWidth=2.4
  c.stroke(hat)
  c.fillStyle=ghost?'#702487':'#b4143d'
  c.fill(new Path2D('M-31 -5Q-25 -16 -12 -19L-17 -8Q-6 -2 17 -7L20 -2L-19 0Q-24 -8 -31 -5'))
  line(c,'#ff8c89',2.5,-4,-23,2,-22,6,-19)
  box(c,-23,-7,47,10,5,'#ccedff',2.3)
  box(c,-22,-6,45,6,3,'white')
  disc(c,-33,-1+wave*1.4,7.6,ink)
  disc(c,-33,-1+wave*1.4,6.4,'#ccecff')
  disc(c,-34,-2+wave*1.4,5,'white')
  c.restore()
  c.restore()
}

export function chip(c: Pen, t: number) {
  c.save()
  c.rotate(.16*Math.sin(t))
  c.scale(.82+.18*Math.cos(t),1)
  // Gift-wrapped chips retain the gold silhouette of the usual pickup.
  const bow=new Path2D('M0 -9Q-11 -22 -11 -13Q-11 -8 0 -9Q11 -8 11 -13Q11 -22 0 -9Z')
  c.strokeStyle=ink
  c.lineWidth=5
  c.stroke(bow)
  c.strokeStyle='#ff4254'
  c.lineWidth=2.7
  c.stroke(bow)
  box(c,-13,-5,26,19,3,'#ffa622',2.3)
  box(c,-12,-4,21,15,2,'#ffdc46')
  box(c,-15,-10,30,7,2,'#fff28a',2)
  box(c,-3,-10,6,23,1,'#ec2044')
  line(c,'white',1.8,-10,6,-10,0,-7,0)
  c.restore()
}
// The pickup and the Fly control share the same twin-tank silhouette.
export const jetpack = [
  ['#5963b3','M8 8H24V19H8Z'],
  ['#fff','M3 19V8Q3 -2 12 4V19ZM20 19V4Q29 -2 29 8V19Z'],
  ['#3584fc','M3 10H12V15H3ZM20 10H29V15H20Z'],
  ['#ff781b','M3 21H12L7.5 32ZM20 21H29L24.5 32Z'],
  ['#fff588','M5 21H10L7.5 27ZM22 21H27L24.5 27Z'],
]
// Shared paths keep the collectible, stored button and active timer identical.
export const powerShapes: Record<Power, string[][]> = {
  Flight: jetpack,
  Shield: [
    [colors.Shield,'M16 1L29 6Q29 23 16 31Q3 23 3 6Z'],
    ['#5662d9','M16 5L25 9Q25 20 16 26Z'],
    ['#fff','M7 9L16 5V8L10 11L11 16L8 15Z'],
  ],
  Shock: [
    [colors.Shock,'M16 1H29L19 13H28L7 31L12 19H3Z'],
    ['#ffea71','M18 3H24L12 17H8Z'],
  ],
  Magnet: [
    [colors.Magnet,'M3 4H11V18A5 5 0 0 0 21 18V4H29V18A13 13 0 0 1 3 18Z'],
    ['#fff','M3 3H11V10H3ZM21 3H29V10H21Z'],
  ],
  Double: [
    [colors.Double,'M1 11Q1 5 9 5C17 5 18 13 13 17L7 22H16V27H1V22L10 14Q14 9 9 9Q6 9 6 12H1ZM18 13L21 10L25 14L29 10L32 13L28 17L32 21L29 24L25 20L21 24L18 21L22 17Z'],
  ],
}
function power(c: Pen, kind: Power, t: number) {
  const color = colors[kind]
  c.translate(0,Math.sin(t)*4)
  c.shadowBlur = 17
  c.shadowColor = color
  disc(c,0,0,25,color)
  c.shadowBlur = 0
  disc(c,0,0,21,ink)
  c.save()
  c.translate(-16,-16)
  for (const [fill,path] of powerShapes[kind]) {
    c.fillStyle = fill
    c.fill(new Path2D(path))
  }
  c.restore()
  sparkle(c,16,-16,7)
}

export function drawItem(c: Pen, item: Item, x: number, floor: number, tick: number) {
  const { kind, y } = item
  c.save()
  c.translate(x, floor - y)
  c.lineJoin = c.lineCap = 'round'
  const t = tick * .075
  const red = '#ff3359'
  if (kind === 'chip') chip(c,t+item.x)
  else if (isPower(kind)) power(c,kind,t)
  else {
    const [w,h] = hazards[kind]
    c.translate(0,-h)
    if (kind === 'car') {
      box(c,-26,0,60,34,14,red,3)
      box(c,-22,4,50,20,9,ink)
      line(c,'#86ddff',3,-15,15,-8,7)
      box(c,-47,16,94,23,8,red,3)
      box(c,-44,18,87,4,2,'#ff9885')
      box(c,-46,21,14,8,3,'#fff4a2')
      box(c,28,11,20,5,2,ink)
      for (const dx of [-25,26]) {
        disc(c,dx,35,12,ink)
        disc(c,dx,35,7,'#8498dc')
        disc(c,dx,35,3,ink)
      }
    } else if (kind === 'drone') {
      c.translate(0,Math.sin(t)*4)
      for (const dx of [-23,23]) {
        box(c,dx-5,5,10,17,4,red,3)
        box(c,dx-17,2,34,3,1,'#bac9f1')
        disc(c,dx+Math.cos(t*6)*16,3,2,'white')
      }
      box(c,-22,11,44,27,11,red,3)
      box(c,-17,17,34,13,6,ink)
      line(c,red,3,-11,21,-6,24, -4,24)
      line(c,red,3,11,21,6,24,4,24)
    } else if (kind === 'piano') {
      box(c,-34,0,68,71,3,'#39264b',4)
      box(c,-28,6,56,24,4,'#673767',2)
      box(c,-36,33,72,19,2,'#fffcde',3)
      for (let i=-29;i<32;i+=8) {
        box(c,i,34,1,17,0,ink)
        if (i!==-13 && i!==19) box(c,i-2,34,5,10,0,ink)
      }
      line(c,'#ffc144',3,-7,66,-7,62,7,62,7,66)
      c.fillStyle='#ffbd57'
      c.font='bold 23px serif'
      c.fillText('♫',-10,25)
    } else if (kind === 'card') {
      c.rotate(Math.sin(t)*.12)
      box(c,-23,0,46,65,6,'white',3)
      c.fillStyle=red
      c.font='bold 16px serif'
      c.fillText('A',-18,17)
      c.font='34px serif'
      c.fillText('♥',-15,46)
    } else if (kind === 'bot') {
      box(c,-20,30,40,24,8,ink)
      box(c,-26,2,52,38,10,red,3)
      box(c,-21,8,42,19,6,ink)
      for(const dx of [-1,1]) line(c,'#ff5a4b',5,dx*6,19,dx*14,15)
      line(c,'white',3,-6,34,6,34)
    } else if (kind === 'cone') {
      line(c,ink,6,-16,45,0,3,16,45,-16,45)
      c.fillStyle='#ff6732'
      c.fill()
      box(c,-10,23,20,8,1,'white')
      box(c,-21,41,42,8,2,red,2)
    } else if (kind === 'bin') {
      box(c,-22,4,44,56,5,'#469e98',4)
      box(c,-27,0,54,10,3,'#8af2c9',3)
      for(const i of [-12,0,12]) line(c,ink,3,i,19,i,50)
    } else {
      for(const i of [-25,25]) box(c,i-5,10,10,46,2,'#6877ac',3)
      box(c,-39,5,78,29,2,'white',3)
      for(let i=-34;i<=24;i+=18) line(c,red,9,i,29,i+9,10)
    }
    // Warning lamps distinguish obstacles from pickups against any skyline.
    c.shadowColor=red
    c.shadowBlur=9
    box(c,-w/2+3,h-3,w-6,4,2,red)
  }
  c.restore()
}
