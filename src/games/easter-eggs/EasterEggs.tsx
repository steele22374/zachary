import { useEffect, useId, useState } from 'react'
import { chime, note } from '../../shared/audio'
import { Bunny, Flowers, Garden } from './Garden'
import { colors, hideEggs, initial, patches, patterns, type Design } from './hunt'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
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

function Egg({ color, pattern }: Design) {
  const id = useId()
  const shape = 'M40 3C16 3 3 45 3 64C3 111 77 111 77 64C77 45 64 3 40 3Z'
  return <svg viewBox="0 0 80 104" aria-hidden="true">
    <defs>
      <clipPath id={id}><path d={shape}/></clipPath>
    </defs>
    <g clipPath={`url(#${id})`} fill="#fff9dc">
      <path d={shape} fill={colors[color]}/>
      {pattern === 'Stripes' ? [20,44,68,92].map(y =>
        <path key={y} d={`M0 ${y}h80v10H0Z`}/>) :
        pattern === 'Zigzags' ? [23,48,73].map(y =>
          <path key={y} d={`M0 ${y}l14 11 13 -11 13 11 14 -11 13 11 13 -11`} fill="none" stroke="#fff9dc" strokeWidth="8"/>) :
        [16,39,62,85].map((y,i) => (i%2 ? [11,40,69] : [25,55]).map(x =>
          <g key={x} transform={`translate(${x} ${y})`}>
            {pattern === 'Hearts' ? <path d="M0 10C-23 -4 -6 -14 0 -6C6 -14 23 -4 0 10"/> :
              pattern === 'Flowers' ? <>
                {[0,72,144,216,288].map(a => <circle key={a} transform={`rotate(${a})`} cy="-6" r="4.5"/>)}
                <circle r="4" fill="#ff8d38"/>
              </> : <circle r="6"/>}
          </g>))}
      <path d="M2 59Q21 112 77 64V104H0" fill="#622567" opacity=".16"/>
      <ellipse cx="24" cy="30" rx="6" ry="14" transform="rotate(30 24 30)" fill="white" opacity=".55"/>
    </g>
    <path d={shape} stroke="#502955" fill="none" strokeWidth="4"/>
  </svg>
}

type Phase = 'paint' | 'hide' | 'hunt' | 'won'

export function EasterEggs(controls: GameControls) {
  const [phase, setPhase] = useState<Phase>('paint')
  const [eggs, setEggs] = useState(initial)
  const [selected, select] = useState(0)
  const [spots, setSpots] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  const current = eggs[selected]
  const complete = found.length === eggs.length

  useEffect(() => {
    if (phase === 'hide') {
      const timer = setTimeout(() => setPhase('hunt'), 2200)
      return () => clearTimeout(timer)
    }
    if (phase === 'hunt' && complete) {
      const timer = setTimeout(() => setPhase('won'), 800)
      return () => clearTimeout(timer)
    }
  }, [phase, complete])

  function decorate(change: Partial<Design>) {
    setEggs(eggs.map((egg,i) => i === selected ? { ...egg, ...change } : egg))
    note(550, 880, .12)
  }

  function hide() {
    setFound([])
    setSpots(hideEggs())
    setPhase('hide')
    for (let i = 0; i < 5; i++) note(340, 680, .17, i * .4)
  }

  function collect(i: number) {
    if (found.includes(i)) return
    setFound([...found, i])
    chime(found.length + 1 === eggs.length ? 2 : 1)
  }

  return <main className="easter">
    <Garden/>
    <header>
      <output aria-label="Points">⭐ {found.length * 10}</output>
      {phase === 'hunt' && <strong>{found.length} / {eggs.length} eggs</strong>}
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <SoundButton {...controls}/>
    </header>
    {phase === 'paint' && <section className="egg-studio">
      <h1>Decorate your eggs!</h1>
      <div className="egg-line">
        {eggs.map((egg,i) => <button key={i} aria-label={`Egg ${i+1}`} aria-pressed={i === selected}
          onClick={() => { select(i); note(430 + i*65, 700, .12) }}><Egg {...egg}/></button>)}
      </div>
      <h2>Color</h2>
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
      <button className="egg-action" onClick={hide}>Hide my eggs!</button>
    </section>}
    {phase === 'hide' && <div className="egg-night" role="status">
      <Bunny/>Shhh…<small>The bunny is hiding your eggs!</small>
    </div>}
    {phase === 'hunt' && <>
      <h1>Find the eggs!</h1>
      <div className="egg-field">
        {patches.map(p => {
          const i = spots.indexOf(p)
          return <div className="egg-patch" key={p}>
            {i >= 0 && (found.includes(i) ? <b>+10</b> :
              <button aria-label={`Find egg ${i+1}`} style={{ animationDelay: `${.3 + i*.25}s` }}
                onClick={() => collect(i)}><Egg {...eggs[i]}/></button>)}
            <Flowers variant={p}/>
          </div>
        })}
      </div>
      <div className="egg-exit"><Bunny/></div>
    </>}
    {phase === 'won' && <section className="egg-studio">
      <Bunny/>
      <h1>You found them all!</h1>
      <div className="egg-line">{eggs.map((egg,i) => <Egg key={i} {...egg}/>)}</div>
      <h2>⭐ {found.length * 10} points</h2>
      <button className="egg-action" onClick={hide}>Hide again!</button>
      <button className="egg-back" onClick={() => { setFound([]); setPhase('paint') }}>Decorate again</button>
    </section>}
  </main>
}
