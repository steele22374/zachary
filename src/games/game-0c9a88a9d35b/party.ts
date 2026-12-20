export const pads = [
  {name:'Bounce', color:'#ff88b5'},
  {name:'Rocket', color:'#6ef2d0'},
  {name:'Drum', color:'#ffbd55'}
]
export const tricks = ['Flip','Twirl','Star jump','Backflip']
const partyLength=120
export const spinTime=.4
export const refill=3
export const windowFor=(streak:number)=>Math.max(.55,2*Math.pow(.9,streak))
export const reward=(streak:number)=>100+50*streak

export function fresh(){
  return {
    puppies:-5, pausedAt:-1, started:-1, elapsed:0, mode:'table' as 'table'|'run'|'jump'|'over',
    from:0, to:0, glide:0, launch:0, phase:0, slices:0, score:0, combo:0, best:0, hits:0,
    move:0, spin:0, target:0, deadline:0, misses:0, pop:0, message:'', bites:[] as number[],
  }
}
export type Round=ReturnType<typeof fresh>

export function clock(seconds:number){
  const mins=Math.min(partyLength,Math.floor(seconds))
  return (2+Math.floor(mins/60))+':'+String(mins%60).padStart(2,'0')
}

function pop(g:Round,text:string){
  g.message=text
  g.pop=.55
}

function run(g:Round,destination:number){
  g.mode='run'
  g.to=destination
  g.target=0
  g.launch=g.phase=g.glide=g.spin=0
}

function miss(g:Round,reason:string){
  g.misses++
  g.combo=g.slices=0
  run(g,0)
  pop(g,reason)
}

// Pick one of the two other pads, so the next tap always moves the cat.
function aim(g:Round,now:number){
  g.target=1+(g.from+(Math.random()<.5?0:1))%3
  g.deadline=now+windowFor(g.combo)
}

export function togglePause(g:Round,now:number){
  if(g.mode!=='table')return
  if(g.pausedAt>=0){
    if(g.started>=0)g.started+=now-g.pausedAt
    g.pausedAt=-1
  }else{
    advance(g,now)
    if(g.mode==='table')g.pausedAt=now
  }
}

export function tap(g:Round,pad:number,now:number){
  if(g.pausedAt>=0)return
  advance(g,now)
  if(g.mode==='table'&&pad===0){
    if(g.started<0)g.started=now
    if(g.elapsed-g.puppies>1.68)g.puppies=g.elapsed
    g.bites=[...g.bites,g.elapsed]
    g.slices++
    pop(g,g.slices===refill?'Go!':'Chomp!')
    if(g.slices===refill)run(g,1)
    return
  }
  // Ignore extra pizza taps and taps while a trick is landing.
  if(g.mode!=='jump'||!g.target||!pad)return
  if(pad!==g.target){miss(g,'Wrong pad!');return}
  const points=reward(g.combo)
  g.score+=points
  g.hits++
  g.combo++
  g.best=Math.max(g.best,g.combo)
  g.move=(g.hits-1)%tricks.length
  g.spin=spinTime
  g.launch=4*g.phase*(1-g.phase)
  g.phase=g.glide=0
  g.to=pad
  g.target=0
  pop(g,'+'+points)
}

export function advance(g:Round,now:number){
  if(g.pausedAt>=0||g.started<0||g.mode==='over')return
  const elapsed=Math.max(g.elapsed,(now-g.started)/1000)
  if(elapsed>=partyLength){
    g.elapsed=partyLength
    g.mode='over'
    g.target=g.spin=0
    return
  }
  // Resolve transitions at their actual deadlines, including across slow frames.
  while(g.elapsed<elapsed){
    const running=g.mode==='run'
    const flight=g.mode==='jump'&&!g.target
    const duration=running ? .58:spinTime
    const remaining=running||flight?(1-g.phase)*duration:
      g.target?Math.max(0,g.deadline-g.elapsed):Infinity
    const delta=elapsed-g.elapsed
    const dt=Math.min(delta,remaining)
    g.elapsed=dt===delta?elapsed:g.elapsed+dt
    g.pop=Math.max(0,g.pop-dt)
    if(running||flight){
      g.phase+=dt/duration
      if(flight){
        g.glide=g.phase
        g.spin=Math.max(0,spinTime*(1-g.phase))
      }
      if(dt===remaining){
        g.from=g.to
        g.launch=g.phase=g.glide=g.spin=0
        g.mode=g.from?'jump':'table'
        if(g.from)aim(g,g.elapsed)
      }
    }else if(g.target){
      g.phase=(g.phase+dt/.79)%1
      if(dt===remaining)miss(g,'Time’s up!')
    }
  }
  g.bites=g.bites.filter(t=>elapsed-t<2.6)
}
