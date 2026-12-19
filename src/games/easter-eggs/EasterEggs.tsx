import { useEffect, useId, useState, type CSSProperties } from 'react'
import { chime, note } from '../../shared/audio'
import { Bunny, Flowers, Garden } from './Garden'
import { colors, hideEggs, initial, gardens, patchesFor, patterns, type Design } from './hunt'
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

const silhouettes = {
  egg: 'M40 3C16 3 3 45 3 64C3 111 77 111 77 64C77 45 64 3 40 3Z',
  mushroom: 'M3 53C3 35 20 9 40 9S77 35 77 53C77 68 3 68 3 53Z',
  tulip: 'M40 75Q0 74 6 10L26 28L40 5L54 28L74 10Q80 74 40 75Z',
  butterfly: 'M40 41C-18 -24 6 61 17 55C-2 88 30 95 40 69C50 95 82 88 63 55C74 61 98 -24 40 41Z',
}
const decoys = ['mushroom', 'tulip', 'butterfly'] as const

function Egg({ color, pattern, kind = 'egg' }: Design & { kind?: keyof typeof silhouettes }) {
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

type Phase = 'paint' | 'hide' | 'hunt' | 'won'

export function EasterEggs(controls: GameControls) {
  const [phase, setPhase] = useState<Phase>('paint')
  const [eggs, setEggs] = useState(initial)
  const [selected, select] = useState(0)
  const [spots, setSpots] = useState<number[]>([])
  const [found, setFound] = useState<number[]>([])
  const [level, setLevel] = useState(1)
  const [misses, setMisses] = useState(0)
  const [short, long] = gardens[level - 1]
  const score = ((level - 1) * eggs.length + found.length) * 10
  const current = eggs[selected]
  const complete = found.length === eggs.length

  useEffect(() => {
    if (phase === 'hide') {
      const timer = setTimeout(() => setPhase('hunt'), 4000)
      return () => clearTimeout(timer)
    }
    if (phase === 'hunt' && complete) {
      const timer = setTimeout(() => {
        if (level === gardens.length) setPhase('won')
        else {
          setFound([])
          setLevel(level + 1)
          select(0)
          setPhase('paint')
        }
      }, 900)
      return () => clearTimeout(timer)
    }
  }, [phase, complete, level])

  function decorate(change: Partial<Design>) {
    setEggs(eggs.map((egg,i) => i === selected ? { ...egg, ...change } : egg))
    note(550, 880, .12)
  }

  function hide(next: number) {
    setLevel(next)
    if (next === 1) setMisses(0)
    setFound([])
    setSpots(hideEggs(next))
    setPhase('hide')
    for (let i = 0; i < 5; i++) note(340, 680, .17, (i + 1) * .48)
  }

  function collect(i: number) {
    if (found.includes(i)) return
    setFound([...found, i])
    chime(found.length + 1 === eggs.length ? 2 : 1)
  }

  return <main className="easter">
    <Garden/>
    <header>
      <output aria-label="Points">⭐ {score}</output>
      {(phase !== 'paint' || level > 1) && <strong className="egg-stats">Level {level}/{gardens.length} · Misses {misses}</strong>}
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
      <button className="egg-action" onClick={() => hide(level)}>{level === 1 ? 'Hide my eggs!' : `Start level ${level}!`}</button>
    </section>}
    {phase === 'hide' && <div className="egg-night" role="status">
      <div className="egg-stars" aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => <i key={i} style={{
          left: (i * 37 % 99) + '%', top: (i * 23 % 59) + '%', animationDelay: -i * .3 + 's',
        }}>✦</i>)}
      </div>
      <span>Shhh…<small>The bunny is hiding your eggs!</small></span>
      <div className="egg-run"><Bunny/><i>♥</i></div>
      {eggs.map((egg,i) => <div className="egg-stash" key={i} aria-hidden="true"
        style={{ left: (12 + 19*i) + '%', bottom: (i%2 ? 7 : 19) + '%', animationDelay: (i+1)*.48 + 's' }}>
        <Egg {...egg}/><Flowers variant={i}/>
      </div>)}
    </div>}
    {phase === 'hunt' && <>
      <h1>Find the eggs! · {found.length}/{eggs.length}</h1>
      <div className="egg-field" style={{ '--short': short, '--long': long } as CSSProperties} inert={complete}>
        {patchesFor(level).map(p => {
          const i = spots.indexOf(p)
          return <div className="egg-patch" key={p} style={{ animationDelay: (p * 7 % 12) * .09 + 's' }}>
            {i < 0 && <Decoy onMiss={() => setMisses(count => count + 1)} design={eggs[(p + spots[0]) % eggs.length]} variant={p + spots[p % eggs.length]}/>}
            {i >= 0 && (found.includes(i) ? <b>+10</b> :
              <button aria-label={`Find egg ${i+1}`}
                onClick={() => collect(i)}><Egg {...eggs[i]}/></button>)}
            <Flowers variant={p}/>
          </div>
        })}
      </div>

    </>}
    {phase === 'won' && <section className="egg-studio">
      <Bunny/>
      <h1>You win!</h1>
      <div className="egg-line">{eggs.map((egg,i) => <Egg key={i} {...egg}/>)}</div>
      <h2>⭐ {score} points · {misses} {misses === 1 ? "miss" : "misses"}</h2>
      <button className="egg-action" onClick={() => hide(1)}>Play again!</button>
      <button className="egg-back" onClick={() => { setFound([]); setMisses(0); setLevel(1); setPhase('paint') }}>Decorate again</button>
    </section>}
  </main>
}
