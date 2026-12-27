import { useEffect, useId, useState, type CSSProperties } from 'react'
import { chime, note } from '../../shared/audio'
import { Bunny, Flowers, Garden, RainbowMeadow } from './Garden'
import { colors, hideEggs, initial, gardens, patchesFor, patterns, peel, place, roles, shapes, type Sticker, type Design } from './hunt'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
import { Shape } from './Stickers'
import './easter.css'

export function EasterCover({ showCredit = false } = {}) {
  return (
    <span className="easter-cover">
      <span className="easter-nest" aria-hidden="true">
        <i/><i/><i/>
      </span>
      {showCredit && <span className="creator-badge">by Becca</span>}
    </span>
  )
}

const silhouettes = {
  egg: 'M40 3C16 3 3 45 3 64C3 111 77 111 77 64C77 45 64 3 40 3Z',
  mushroom: 'M3 53C3 35 20 9 40 9S77 35 77 53C77 68 3 68 3 53Z',
  tulip: 'M40 75Q0 74 6 10L26 28L40 5L54 28L74 10Q80 74 40 75Z',
  butterfly: 'M40 41C-18 -24 6 61 17 55C-2 88 30 95 40 69C50 95 82 88 63 55C74 61 98 -24 40 41Z',
}
const decoys = ['mushroom', 'tulip', 'butterfly'] as const

function Egg({ color, pattern, stickers, kind = 'egg' }: Design & { kind?: keyof typeof silhouettes }) {
  const id = useId()
  const shape = silhouettes[kind]
  return <svg viewBox="0 0 80 104" aria-hidden="true">
    {kind === 'mushroom' && <path d="M31 48L23 88Q40 101 57 88L49 48Z" fill="#fff3ce" stroke="#502955" strokeWidth="4"/>}
    {kind === 'tulip' && <path d="M37 101Q15 88 12 71Q32 74 37 89V59H44V89Q52 73 71 72Q59 97 37 101" fill="#257747"/>}
    {kind === 'butterfly' && <path d="M29 8Q40 11 40 43Q40 11 51 8" stroke="#502955" strokeWidth="4" fill="none"/>}
    <defs>
      <clipPath id={id}><path d={shape}/></clipPath>
    </defs>
    <g clipPath={`url(#${id})`} fill="#fff9dc">
      <path d={shape} fill={colors[color]}/>
      {pattern === 'Stripes' ? [20,44,68,92].map(y =>
        <path key={y} d={`M0 ${y}h80v10H0Z`}/>) :
        pattern === 'Zigzags' ? [23,48,73].map(y =>
          <path key={y} d={`M0 ${y}l14 11 13 -11 13 11 14 -11 13 11 13 -11`} fill="none" stroke="#fff9dc" strokeWidth="8"/>) :
        pattern !== 'Plain' && [16,39,62,85].map((y,i) => (i%2 ? [11,40,69] : [25,55]).map(x =>
          <g key={x} transform={`translate(${x} ${y})`}>
            {pattern === 'Hearts' ? <path d="M0 10C-23 -4 -6 -14 0 -6C6 -14 23 -4 0 10"/> :
              pattern === 'Flowers' ? <>
                {[0,72,144,216,288].map(a => <circle key={a} transform={`rotate(${a})`} cy="-6" r="4.5"/>)}
                <circle r="4" fill="#ff8d38"/>
              </> : <circle r="6"/>}
          </g>))}
      {stickers?.map((s,i)=><g key={i} transform={`translate(${s.x} ${s.y})`}>
        <Shape shape={s.shape} fill={s.peeled?colors[s.under]:undefined}/>
      </g>)}
      <path d="M2 59Q21 112 77 64V104H0" fill="#622567" opacity=".16"/>
      <ellipse cx="24" cy="30" rx="6" ry="14" transform="rotate(30 24 30)" fill="white" opacity=".55"/>
    </g>
    <path d={shape} stroke="#502955" fill="none" strokeWidth="4"/>
    {kind === 'butterfly' && <ellipse cx="40" cy="51" rx="5" ry="23" fill="#502955"/>}
  </svg>
}

function Decoy({ design, variant, onMiss }: { design: Design, variant: number, onMiss: () => void }) {
  const [checked, setChecked] = useState(false)
  const kind = decoys[variant % decoys.length]
  return <button aria-label={kind} disabled={checked} onClick={() => {
    setChecked(true)
    onMiss()
    note(370, 220, .15)
  }}>
    <Egg {...design} kind={kind}/>
  </button>
}

type Phase = 'menu' | 'paint' | 'place' | 'pass' | 'hide' | 'hunt' | 'won'

export function EasterEggs(controls: GameControls) {
  const [phase, setPhase] = useState<Phase>('menu')
  const [pair,setPair]=useState(true)
  const [turn,setTurn]=useState(0)
  const [baskets,setBaskets]=useState([initial,initial])
  const [selected, select] = useState(0)
  const [shape,setShape]=useState<Sticker['shape']>('Star')
  const [spots, setSpots] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  const [revealed, setRevealed] = useState(0)
  const [misses, setMisses] = useState([0,0])
  const {level,hider,finder}=roles(turn,pair)
  const eggs=baskets[hider]
  const [short, long] = gardens[level - 1]
  const active=phase==='paint'||phase==='place'?hider:finder
  const caught=active===finder?found.length:(turn%2)*eggs.length
  const score = ((level - 1) * eggs.length + caught) * 10
  const current = eggs[selected]
  const stickers=current.stickers??[]
  const covered=stickers.some(s=>!s.peeled)
  const complete = found.length === eggs.length
  const placed=spots.filter(p=>p>=0).length
  const ready=placed===eggs.length
  const last = turn+1===gardens.length*(pair?2:1)

  useEffect(() => {
    if (phase === 'hide') {
      const timer = setTimeout(() => setPhase('hunt'), 4000)
      return () => clearTimeout(timer)
    }
    if (phase === 'hunt' && complete) {
      const timer = setTimeout(() => {
        if (last) setPhase('won')
        else {
          setFound([])
          setTurn(turn+1)
          select(0)
          setPhase('paint')
        }
      }, 900)
      return () => clearTimeout(timer)
    }
  }, [phase, complete, turn, last])

  useEffect(() => {
    if (phase !== 'hunt' || revealed >= eggs.length) return
    const timer = setTimeout(() => setRevealed(n => n + 1), revealed === 0 ? 450 : 1600)
    return () => clearTimeout(timer)
  }, [phase, revealed, eggs.length])

  function start(two:boolean){
    setPair(two)
    setTurn(0)
    setMisses([0,0])
    setFound([])
    select(0)
    setPhase('paint')
  }

  function save(designs:Design[]){
    setBaskets(baskets.map((basket,i)=>i===hider?designs:basket))
  }

  function decorate(change: Partial<Design>) {
    save(eggs.map((egg,i) => i === selected ? { ...egg, ...change } : egg))
    note(550, 880, .12)
  }

  function night() {
    setRevealed(0)
    setPhase('hide')
    for (let i = 0; i < 5; i++) note(340, 680, .17, (i + 1) * .48)
  }

  function collect(i: number) {
    if (found.includes(i)) return
    setFound([...found, i])
    chime(found.length + 1 === eggs.length ? 2 : 1)
  }

  return <main className="easter">
    {phase === 'hunt' ? <RainbowMeadow level={level}/> : <Garden/>}
    <header>
      {phase!=='menu'&&phase!=='won'&&<output aria-label="Points">{pair?`P${active+1} `:''}⭐ {score}</output>}
      {phase!=='menu'&&phase!=='won'&&<strong className="egg-stats">Level {level}/{gardens.length} · Misses {misses[active]}</strong>}
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <SoundButton {...controls}/>
    </header>
    {phase==='menu'&&<section className="egg-card">
      <Bunny/>
      <h1>Easter Eggs</h1>
      <p>Decorate five eggs. Hide them in the flowers, then watch them pop up one by one in the rainbow meadow!</p>
      <button className="egg-action" onClick={()=>start(true)}>Two players</button>
      <button className="egg-back" onClick={()=>start(false)}>Solo bunny hunt</button>
    </section>}
    {phase==='paint'&&<section className="egg-card egg-paint">
      <h1>{pair?`Player ${hider+1} • Decorate & hide`:'Decorate your eggs!'}</h1>
      {pair&&<div className="egg-tip">{turn>0?'Switch! ':''}Player {finder+1}, look away until the bunny is ready.</div>}
      <div className="egg-line">
        {eggs.map((egg,i)=><button key={i} aria-label={`Egg ${i+1}`} aria-pressed={i===selected}
          onClick={()=>{select(i);note(430+i*65,700,.12)}}><Egg {...egg}/></button>)}
      </div>
      <div className="egg-tools">
        <div className="egg-preview">
          <button aria-label={`Place ${shape} sticker`} onClick={e=>{
            const box=e.currentTarget.getBoundingClientRect()
            const y=e.detail?Math.min(86,Math.max(18,(e.clientY-box.top)*104/box.height)):52
            const edge=y<30?28:y<44||y>78?21:16
            const x=e.detail?Math.min(80-edge,Math.max(edge,(e.clientX-box.left)*80/box.width)):40
            decorate({stickers:[...stickers,{shape,x,y,under:current.color,peeled:false}]})
          }}><Egg {...current}/></button>
          <div>{!covered?'Tap the egg to stick!':stickers.some(s=>!s.peeled&&s.under!==current.color)?'Peel to reveal!':'Pick a new dye color!'}</div>
        </div>
        <div className="egg-palette">
          <h2>1. Stickers</h2>
          <div className="egg-options">
            {shapes.map(item=><button key={item} aria-label={item+' sticker'} aria-pressed={shape===item} onClick={()=>setShape(item)}>
              <svg viewBox="-15 -15 30 30"><Shape shape={item}/></svg>
            </button>)}
          </div>
          <h2>2. Dye • Pick a color</h2>
          <div className="egg-options">
            {(Object.keys(colors) as Design['color'][]).map(color =>
              <button key={color} aria-label={color} aria-pressed={current.color === color}
                style={{ background: colors[color] }} onClick={() => decorate({ color })}>
                {current.color === color && '✓'}
              </button>)}
          </div>
          <h2>Pattern</h2>
          <div className="egg-options patterns">
            {patterns.map(pattern => <button key={pattern} aria-label={pattern} aria-pressed={current.pattern === pattern}
              onClick={() => decorate({ pattern })}><Egg color={current.color} pattern={pattern}/></button>)}
          </div>
        </div>
      </div>
      <div className="egg-peel">
        <button disabled={!stickers.length} onClick={()=>decorate({stickers:stickers.slice(0,-1)})}>↶ Undo sticker</button>
        <button disabled={!covered} onClick={()=>decorate(peel(current))}>3. Peel off</button>
        <button disabled={!stickers.length} onClick={()=>decorate({stickers:[]})}>Clear stickers</button>
      </div>
      <button className="egg-action" onClick={()=>{
        save(eggs.map(peel))
        if(pair){setSpots(eggs.map(()=>-1));setPhase('place')}
        else {setSpots(hideEggs(level));night()}
      }}>{pair?'Choose hiding spots':'Bunny, hide my eggs!'}</button>
    </section>}
    {phase==='place'&&<>
      <h1>Player {hider+1} • Hide {placed}/{eggs.length}</h1>
      <div className="egg-place-actions">
        <button onClick={()=>setPhase('paint')}>← Decorate</button>
        {ready?<button onClick={()=>setPhase('pass')}>Cover garden ✓</button>:<span>Tap + to hide. Tap an egg to move it.</span>}
      </div>
      <div className="egg-field egg-placing" style={{'--short':short,'--long':long} as CSSProperties}>
        {patchesFor(level).map(p=>{
          const i=spots.indexOf(p)
          return <div className="egg-patch" key={p}>
            <button aria-label={`Patch ${p+1}`} aria-pressed={i>=0} disabled={ready&&i<0}
              onClick={()=>{setSpots(place(spots,p));note(450,720,.14)}}>
              {i>=0?<Egg {...eggs[i]}/>:<span>+</span>}
            </button>
            <Flowers variant={p}/>
          </div>
        })}
      </div>
    </>}
    {phase==='pass'&&<section className="egg-card">
      <Bunny/><h1>Pass to Player {finder+1}</h1>
      <p>Five eggs will pop up one by one! Watch out for flowers, mushrooms and butterflies.</p>
      <button className="egg-action" onClick={night}>I’m ready to find!</button>
    </section>}
    {phase === 'hide' && <div className="egg-night" role="status">
      <div className="egg-stars" aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => <i key={i} style={{
          left: (i * 37 % 99) + '%', top: (i * 23 % 59) + '%', animationDelay: -i * .3 + 's',
        }}>✦</i>)}
      </div>
      <span>Shhh…<small>{pair?'The bunny is guarding the garden!':'The bunny is hiding your eggs!'}</small></span>
      <div className="egg-run"><Bunny/><i>♥</i></div>
      {eggs.map((egg,i) => <div className="egg-stash" key={i} aria-hidden="true"
        style={{ left: (12 + 19*i) + '%', bottom: (i%2 ? 7 : 19) + '%', animationDelay: (i+1)*.48 + 's' }}>
        <Egg {...egg}/><Flowers variant={i}/>
      </div>)}
    </div>}
    {phase === 'hunt' && <>
      <h1>{pair?`Player ${finder+1} • Find eggs`:'Find the eggs!'} · {found.length}/{eggs.length}</h1>
      <div className="egg-wave-hint" role="status">
        {complete ? 'All eggs found!' : revealed < eggs.length ? 'Watch for popping eggs!' : 'All five eggs have popped up!'}
      </div>
      <div className="egg-field egg-hunting" style={{ '--short': short, '--long': long } as CSSProperties} inert={complete}>
        {patchesFor(level).map(p => {
          const i = spots.indexOf(p)
          const visible = (i >= 0 ? i : (p * 7 + level) % eggs.length) < revealed
          return <div className="egg-patch" key={p}>
            {visible && i < 0 && <Decoy onMiss={() => setMisses(counts=>counts.map((n,i)=>i===finder?n+1:n))} design={eggs[(p + spots[0]) % eggs.length]} variant={p + spots[p % eggs.length]}/>}
            {visible && i >= 0 && (found.includes(i) ? <b>+10</b> :
              <button aria-label={`Find egg ${i+1}`}
                onClick={() => collect(i)}><Egg {...eggs[i]}/></button>)}
            <Flowers variant={p}/>
          </div>
        })}
      </div>

    </>}
    {phase==='won'&&<section className="egg-card">
      <Bunny/>
      <h1>{!pair?'You win!':misses[0]===misses[1]?'You both win!':`Player ${misses[0]<misses[1]?1:2} wins!`}</h1>
      {pair&&<p>Both baskets are full! Fewest misses wins.</p>}
      {baskets.slice(0,pair?2:1).map((basket,i)=><div key={i}>
        <div className="egg-line">{basket.map((egg,j)=><Egg key={j} {...egg}/>)}</div>
        <h2>{pair?`Player ${i+1} · `:''}⭐ {score} · {misses[i]} {misses[i]===1?'miss':'misses'}</h2>
      </div>)}
      <button className="egg-action" onClick={()=>start(pair)}>Play again!</button>
      <button className="egg-back" onClick={()=>setPhase('menu')}>Choose players</button>
    </section>}
  </main>
}
