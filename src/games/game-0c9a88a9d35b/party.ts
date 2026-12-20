export const moves = [
  { name: 'Flip', icon: '↻', color: '#7ee7ff', points: 80 },
  { name: 'Twirl', icon: '◎', color: '#ff9acb', points: 100 },
  { name: 'Star jump', icon: '★', color: '#ffe165', points: 120 },
  { name: 'Backflip', icon: '↺', color: '#acfaab', points: 90 }
]
export const pads = [
  {name:'Bounce', color:'#ff88b5', time:1.36},
  {name:'Rocket', color:'#6ef2d0', time:1.68},
  {name:'Drum', color:'#ffbd55', time:1.12}
]
export const length = 120
export const spinTime = .23
export function fresh(){
  return {
    puppies:-5, started: -1, elapsed: 0, mode: 'table' as 'table'|'run'|'jump'|'float'|'over',
    returning:false, from:0, to:0, glide:0, phase:0, slices:0, score:0, combo:0, best:0, tricks:0,
    move:-1, spin:0, target:2, stars:0, pop:0, message:'', bites:[] as number[]
  }
}
export type Round=ReturnType<typeof fresh>

export function clock(seconds:number){
  const mins=Math.min(length,Math.floor(seconds))
  return (2+Math.floor(mins/60))+':'+String(mins%60).padStart(2,'0')
}

function pop(g:Round, text:string){
  g.message=text
  g.pop=.55
}
function run(g:Round, destination:number){
  g.returning=false
  g.mode='run'
  g.to=destination
  g.phase=0
  g.combo=0
  g.move=-1
  g.spin=0
  g.pop=0
}
export function eat(g:Round, now:number){
  if(g.mode==='jump'){g.returning=true;return}
  if(g.mode!=='table')return
  if(g.started<0)g.started=now
  if(g.elapsed-g.puppies>1.68)g.puppies=g.elapsed
  g.bites=[...g.bites,g.elapsed]
  if(g.slices===5){
    g.mode='float'
    g.phase=0
    pop(g,'Too full!')
  }else{
    g.slices++
    pop(g,g.slices===5?'FULL!':'Chomp!')
  }
}

export function go(g:Round, pad:number){
  if(g.mode==='table'&&g.slices>0)run(g,pad)
  else if(g.mode==='jump'&&g.phase<.9&&g.glide===0){g.to=pad;g.returning=false}
}

export function trick(g:Round,i:number){
  if(g.mode!=='jump'||g.spin>0||g.phase>.94)return
  g.combo=i===g.move?1:g.combo+1
  g.best=Math.max(g.best,g.combo)
  g.move=i
  g.spin=spinTime
  g.tricks++
  const points=moves[i].points*Math.min(g.combo,10)
  g.score+=points
  pop(g,'+'+points)
}

function land(g:Round){
  g.glide=0
  if(g.mode==='jump'&&g.from===g.to){g.move=-1;g.combo=0}
  g.from=g.to
  g.phase=0
  if(g.from===g.target){
    g.score+=500
    g.stars++
    g.target=[0,3,1,2][g.target]
    pop(g,'★ +500')
  }
  if(!g.slices||g.returning){run(g,0);return}
  g.slices--
  g.mode='jump'
}

// Use the same monotonic wall clock for the dial, physics and final whistle.
export function advance(g:Round, now:number){
  if(g.started<0||g.mode==='over')return
  const elapsed=Math.max(g.elapsed,(now-g.started)/1000)
  if(elapsed>=length){g.elapsed=length;g.mode='over';return}
  let dt=elapsed-g.elapsed
  g.elapsed=elapsed
  g.bites=g.bites.filter(t=>elapsed-t<2.6)
  while(dt>0){
    const duration=g.mode==='jump'?pads[g.from-1].time:g.mode==='float'?2.3:g.mode==='run' ? .32+.13*Math.abs(g.to-g.from):Infinity
    const step=Math.min(dt,(1-g.phase)*duration)
    g.pop=Math.max(0,g.pop-step)
    g.spin=Math.max(0,g.spin-step)
    if(g.mode==='jump'&&g.to&&g.from!==g.to){
      g.glide=Math.min(1,g.glide+(1-g.glide)*step/((1-g.phase)*duration))
    }
    g.phase+=step/duration
    dt-=step
    if(g.phase<.999999)break
    if(g.mode==='float'||(g.mode==='run'&&!g.to)){
      g.slices=g.mode==='float'?0:g.slices
      g.phase=0
      g.from=g.to=0
      g.mode='table'
    }else land(g)
  }
}
