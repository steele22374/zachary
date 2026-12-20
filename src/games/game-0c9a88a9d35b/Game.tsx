import { useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import './Pizza.css'

const ink = '#382449'
const moves = [
  { name: 'Flip', icon: '↻', color: '#75e5ff', points: 80 },
  { name: 'Twirl', icon: '✧', color: '#ff9acb', points: 100 },
  { name: 'Star jump', icon: '★', color: '#ffe165', points: 120 }
]
const goal = 1200

type Round = {
  slices: number
  score: number
  phase: number
  move: number
  spin: number
  combo: number
  last: number
  message: string
  pop: number
  end: 'play' | 'won' | 'float'
  escape: number
}

function fresh(): Round {
  return { slices: 0, score: 0, phase: 0, move: -1, spin: 0, combo: 0, last: -1, message: '', pop: 0, end: 'play', escape: 0 }
}

function Slice({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={ink} strokeWidth="4" strokeLinejoin="round">
    <path d="M-31 -24 Q0 -39 31 -24 L5 34 Q0 41 -5 34Z" fill="#ffda4d"/>
    <path d="M-28 -16 Q-35 -13 -38 -22 Q-40 -29 -32 -33 Q0 -48 32 -33 Q42 -28 37 -20 Q34 -14 27 -16 Q0 -28 -28 -16Z" fill="#ed8b37"/>
    <path d="M-28 -28 Q-5 -38 16 -32" fill="none" stroke="#ffcd75" strokeLinecap="round"/>
    <g fill="#f04b42" stroke="#ad373d" strokeWidth="2.5"><circle cx="-12" cy="-7" r="7"/><circle cx="12" cy="-10" r="6"/><circle cx="1" cy="13" r="6"/></g>
  </g>
}

function Kitty({ puff = 0, star = false, happy = false }: { puff?: number; star?: boolean; happy?: boolean }) {
  const r = 48 + puff * 6
  return <g stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${r - 12} 23 q45 24 50 -9 q3 -18 -12 -13 q-8 3 -5 11 q0 10 -26 0`} fill="#ff9748"/>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d={`M${r * .48} ${r * .56} q${star ? 39 : 16} ${star ? 13 : 30} 5 28 q-24 -2 -24 -24`} fill="#fff1d1"/>
      <path d={`M${r * .55} ${-r * .39} L${r * .79} ${-r - 15} Q${r * .85} ${-r - 24} ${r * .94} ${-r} L${r} ${-r * .12}`} fill="#ff9e42"/>
      <path d={`M${r * .66} ${-r * .57} L${r * .82} ${-r - 3} L${r * .9} ${-r * .43}`} stroke="none" fill="#ff8a9c"/>
    </g>)}
    <ellipse rx={r} ry={r * .93} fill="#ffab48"/>
    <ellipse cy={r * .46} rx={r * .64} ry={r * .42} fill="#fff1cd" stroke="none"/>
    <path d={`M-13 ${-r * .85} l4 12 M0 ${-r * .9} v15 M13 ${-r * .85} l-4 12`} stroke="#dc682c" strokeWidth="6"/>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d={`M${r * .79} 8 q${star ? 36 : 26} ${star ? -34 : -12} ${star ? 39 : 21} ${star ? -14 : 4} q-3 14 -24 13`} fill="#ffad50"/>
      <ellipse cx="28" cy="2" rx="9" ry="5" fill="#ff7c76" stroke="none"/>
      {happy ? <path d="M12 -10 q6 -10 12 0" fill="none"/> : <><ellipse cx="18" cy="-12" rx="5.5" ry="8" fill={ink} stroke="none"/><circle cx="20" cy="-15" r="2" fill="white" stroke="none"/></>}
      <path d={`M${r * .7} -5 l13 -5 M${r * .72} 2 l12 3`} strokeWidth="3"/>
    </g>)}
    <path d="M-10 5 Q0 28 10 5Z" fill="#f56a83" strokeWidth="3.5"/>
    <path d="M-4 -2 H4 L0 2Z" fill={ink} strokeWidth="3"/>
    <path d="M-12 4 q6 6 12 -2 q6 8 12 2" fill="none" strokeWidth="3.5"/>
  </g>
}

function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-65 15 Q-86 -13 -49 -22 Q-39 -64 -3 -50 Q24 -76 45 -38 Q82 -37 77 -9 Q105 13 68 19 H-53Z" fill="#dcf7ff"/><path d="M-65 7 Q-86 -18 -49 -26 Q-39 -67 -3 -54 Q24 -80 45 -42 Q82 -41 77 -13 Q105 8 68 10 H-53Z" fill="white"/></g>
}

function Park() {
  return <g>
    <Cloud x={-260} y={110} s={1.1}/><Cloud x={227} y={148} s={.9}/><Cloud x={-410} y={203} s={1.4}/><Cloud x={430} y={70} s={1.3}/>
    <g fill="none" strokeWidth="13" opacity=".85">{['#ff7491', '#ffb84b', '#fff282', '#74e4bb', '#a996ff'].map((c,i) => <path key={c} d={`M165 305 a${151-i*13} ${151-i*13} 0 0 1 ${302-i*26} 0`} stroke={c}/>)}</g>
    <path d="M-1200 330 Q-500 170 -262 267 Q-70 340 120 268 Q350 182 610 290 L1200 330 V600 H-1200Z" fill="#84dcae"/>
    <path d="M-1200 329 Q-300 248 0 319 Q340 245 1200 335 V600 H-1200Z" fill="#55c4a5"/>
    {[-480,-368,-235,233,355,490].map((x,i) => <g key={x} transform={`translate(${x} ${345 + i%2*12})`}>
      <rect x="-9" y="-79" width="18" height="92" rx="6" fill="#a06c69"/>
      <path d="M0 -34 C-72 -30 -60 -85 -40 -93 Q-36 -146 0 -143 Q38 -147 41 -94 Q75 -32 0 -34" fill={i%2 ? '#229e8f' : '#31b291'}/>
      <path d="M-32 -94 Q-28 -128 0 -129" stroke="#6fd89e" strokeWidth="10" strokeLinecap="round" fill="none"/>
    </g>)}
    <path d="M-1200 348 Q0 320 1200 348 V800 H-1200Z" fill="#b7ec74"/>
    <path d="M-1200 404 Q0 360 1200 404 V800 H-1200Z" fill="#94dc69"/>
    {Array.from({length: 24}, (_,i) => <path key={i} d={`M${i*49-575} ${365+(i*31)%100} l5 5 5 -9`} stroke="#68be64" strokeWidth="4" strokeLinecap="round" fill="none"/>)}
    {[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d="M115 -22 Q255 122 540 -15" stroke={ink} strokeWidth="3.5" fill="none"/>
      {Array.from({length: 9}, (_,i) => {
        const t = (i+.55)/9
        const x = 115+280*t+145*t*t
        const y = -22+288*t-281*t*t
        return <path key={i} transform={`translate(${x} ${y}) rotate(${40-76*t})`} d="M-15 0 H15 L0 30Z" fill={['#ff6689','#ffe15e','#a48aff','#5ce7be'][i%4]} stroke={ink} strokeWidth="3" strokeLinejoin="round"/>
      })}
    </g>)}
  </g>
}

function Trampoline({ squash }: { squash: number }) {
  return <g stroke={ink} strokeWidth="6" strokeLinejoin="round">
    <ellipse cy="445" rx="204" ry="22" fill="#64bc68" stroke="none"/>
    {[-143,143].map(x => <path key={x} d={`M${x-14} 385 v46 q0 17 16 17 h17 v-14 h-14 v-49Z`} fill="#8d85bc"/>)}
    <g transform={`translate(0 ${squash})`}>
      <path d="M-191 374 V396 C-188 440 188 440 191 396 V374Z" fill="#7d4abc"/>
      <ellipse cy="374" rx="191" ry="40" fill="#ff75a5"/>
      <ellipse cy="374" rx="160" ry="28" fill="#54427d" strokeWidth="4"/>
      <ellipse cy="374" rx="112" ry="18" fill="none" stroke="#9884d1" strokeDasharray="10 7" strokeWidth="3"/>
      <path d="M-166 392 q32 12 72 13 M92 405 q42 -3 72 -13" stroke="#ffbdd5" strokeWidth="6" strokeLinecap="round" fill="none"/>
      {[-60,0,60].map(x => <path key={x} d={`M${x-8} 414 l8 8 8 -8`} stroke="#ffe473" strokeWidth="4" fill="none" strokeLinecap="round"/>)}
    </g>
  </g>
}

function Scene({ game }: { game: Round }) {
  const h = Math.sin(game.phase * Math.PI)
  const puff = game.slices + (game.end === 'float' ? 1 : 0)
  const bounce = (181 + puff*6)*h
  const progress = game.spin > 0 ? 1-game.spin/.54 : 0
  const wave = Math.sin(progress*Math.PI)
  const y = 310 - puff*5 - bounce - game.escape*520
  const angle = game.move === 0 ? progress*360 : game.move === 2 ? wave*16 : 0
  const sx = game.move === 1 && game.spin > 0 ? Math.cos(progress*Math.PI*4) : 1
  const squash = game.slices > 0 && h < .13 ? (1-h/.13)*9 : 0
  return <svg className="pp-scene" width="100%" height="100%" viewBox="-250 0 500 470" aria-hidden="true">
    <Park/>
    <Trampoline squash={squash}/>
    <ellipse cy={375+squash} rx={67-h*28} ry="10" fill="#302040" opacity=".48"/>
    {game.spin > 0 && <g transform={`translate(0 ${y})`}>
      {Array.from({length: 12},(_,i) => <g key={i} transform={`rotate(${i*30+progress*60}) translate(0 ${-65-progress*79})`} opacity={1-progress*.85}>
        <path d="M0 -12 L3 -3 11 0 3 3 0 12 -3 3 -11 0 -3 -3Z" fill={['#ffef62','#fff','#ff719e'][i%3]} stroke={ink} strokeWidth="1.5"/>
      </g>)}
    </g>}
    <g transform={`translate(0 ${y+squash}) rotate(${angle}) scale(${sx*(1+wave*.1)} ${1+wave*.1-squash*.012})`}>
      <Kitty puff={puff} star={game.move === 2 && game.spin > 0} happy={game.spin > 0 || game.end === 'won'}/>
    </g>
    {game.pop > 0 && <g transform={`translate(0 ${Math.max(47,y-103-puff*5)-(1-game.pop)*12})`} opacity={Math.min(1,game.pop*4)}>
      <text textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff573" stroke={ink} strokeWidth="7" paintOrder="stroke" strokeLinejoin="round">{game.message}</text>
    </g>}
  </svg>
}

export function Cover() {
  return <svg width="100%" height="100%" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="240" fill="#78dcfa"/>
    <Cloud x={45} y={83} s={.76}/><Cloud x={280} y={137} s={.9}/>
    <path d="M0 185 Q95 131 186 180 Q266 154 320 180 V240 H0Z" fill="#a9e96f"/>
    <g transform="translate(160 -42) scale(.64)"><Trampoline squash={0}/></g>
    <g transform="translate(158 104) rotate(-16) scale(1.02)"><Kitty puff={2} star happy/></g>
    <g transform="translate(57 129) rotate(28)"><Slice scale={.82}/></g>
    <g transform="translate(259 62) rotate(-30)"><Slice scale={.95}/></g>
    <g fill="#ffed69" stroke={ink} strokeWidth="3" strokeLinejoin="round"><path d="M57 27 l5 13 13 5 -13 5 -5 13 -5 -13 -13 -5 13 -5Z"/><path d="M258 124 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5Z"/></g>
  </svg>
}

export function Game(props: GameControls) {
  const state = useRef<Round>(fresh())
  const [game, setGame] = useState<Round>(fresh)
  const audio = useRef<AudioContext | null>(null)
  const muted = useRef(props.muted)
  muted.current = props.muted

  function tone(freq: number, duration = .12, delay = 0) {
    if (muted.current || typeof AudioContext === 'undefined') return
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext())
      if (ctx.state === 'suspended') void ctx.resume()
      const osc = ctx.createOscillator()
      const volume = ctx.createGain()
      const start = ctx.currentTime + delay
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)
      osc.frequency.exponentialRampToValueAtTime(freq*1.25, start+duration)
      volume.gain.setValueAtTime(.001, start)
      volume.gain.exponentialRampToValueAtTime(.1, start+.012)
      volume.gain.exponentialRampToValueAtTime(.001, start+duration)
      osc.connect(volume).connect(ctx.destination)
      osc.start(start)
      osc.stop(start+duration+.01)
    } catch { /* Silent play is available without audio. */ }
  }

  useEffect(() => {
    let frame = 0
    let previous = performance.now()
    function tick(now: number) {
      const dt = Math.min(.04, (now-previous)/1000)
      previous = now
      const g = state.current
      if (g.phase > 0 || g.spin > 0 || g.pop > 0 || (g.end === 'float' && g.escape < 1)) {
        g.spin = Math.max(0, g.spin-dt)
        g.pop = Math.max(0, g.pop-dt*1.45)
        if (g.end === 'float') g.escape = Math.min(1, g.escape+dt*.74)
        else if (g.phase > 0) {
          g.phase += dt/2.65
          if (g.phase >= 1) {
            g.phase = g.slices > 0 && g.end === 'play' ? .001 : 0
            g.combo = 0
            g.last = -1
          }
        }
        setGame({...g})
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      if (audio.current) void audio.current.close()
      audio.current = null
    }
  }, [])

  function eat() {
    const g = state.current
    if (g.end !== 'play') return
    if (g.slices >= 5) {
      g.end = 'float'
      g.spin = 0
      g.pop = 0
      ;[300,400,520,660,820].forEach((n,i) => tone(n,.23,i*.11))
    } else {
      g.slices++
      if (!g.phase) g.phase = .001
      g.message = g.slices === 5 ? 'FULL!' : 'Yum!'
      g.pop = 1
      tone(310+g.slices*45)
      tone(510+g.slices*48,.12,.08)
    }
    setGame({...g})
  }

  function trick(i: number) {
    const g = state.current
    if (g.end !== 'play' || g.slices < 1 || g.spin > 0 || g.phase < .07 || g.phase > .79) return
    g.combo = g.last === i ? 1 : g.combo+1
    g.last = i
    g.move = i
    g.spin = .54
    g.slices--
    const points = moves[i].points*g.combo
    g.score += points
    g.message = `${g.combo > 1 ? `×${g.combo} ` : ''}+${points}`
    g.pop = 1
    tone(430+i*90)
    tone(670+g.combo*75,.16,.1)
    if (g.score >= goal) {
      g.end = 'won'
      ;[523,659,784,1047].forEach((n,j) => tone(n,.25,.2+j*.12))
    }
    setGame({...g})
  }

  function restart() {
    state.current = fresh()
    setGame({...state.current})
    tone(440)
  }

  const ready = game.slices > 0 && game.phase >= .07 && game.phase <= .79 && game.spin <= 0 && game.end === 'play'
  const finished = (game.end === 'float' && game.escape > .85) || (game.end === 'won' && game.spin === 0)
  const hint = game.end === 'float' ? 'Up, up and away!' : game.end === 'won' ? 'Party champion!' : game.slices === 5 ? 'Full! Do a trick before eating more!' : !game.slices ? 'Eat a slice to start bouncing!' : ready ? 'Trick time! Switch moves for a combo!' : game.spin > 0 ? 'Woohoo!' : 'Get ready to bounce!'

  return <main className="pp-game">
    <header className="pp-header">
      <a href="#hub" className="circle pp-home" aria-label="Home"><svg width="26" height="26" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 14 15 3 27 14 V26 H19 V18 H11 V26 H3Z" fill="#ff9d49" stroke={ink} strokeWidth="3" strokeLinejoin="round"/></svg></a>
      <h1>Pizza <span>Party!</span></h1>
      <SoundButton {...props}/>
    </header>
    <section className="pp-play" aria-label="Trampoline park">
      <div className="pp-hud">
        <div className="pp-card pp-score"><span>★ SCORE</span><strong>{game.score} <small>/ {goal}</small></strong><div className="pp-track"><div style={{width: `${Math.min(100,game.score/goal*100)}%`}}/></div></div>
        <div className={`pp-card pp-fuel ${game.slices >= 5 ? 'pp-full' : ''}`}><span>PUFF POWER</span><div className="pp-slices" aria-label={`${game.slices} of 5 slices`}>{[0,1,2,3,4].map(i => <svg key={i} width="29" height="31" viewBox="-43 -44 86 88" style={{opacity: i < game.slices ? 1 : .2}}><Slice/></svg>)}</div><small>6th slice = float away!</small></div>
      </div>
      <div className="pp-stage"><Scene game={game}/></div>
      <div className={`pp-hint ${game.slices === 5 ? 'pp-danger' : ''}`}>{hint}</div>
    </section>
    <section className="pp-panel" aria-label="Game controls">
      <div className="pp-buttons">
        <button type="button" className="pp-action pp-eat" onClick={eat} disabled={game.end !== 'play'}>
          <svg width="46" height="46" viewBox="-45 -45 90 90" aria-hidden="true"><g transform="rotate(17)"><Slice/></g></svg>
          <span>Eat pizza</span><small>{game.slices >= 5 ? 'Too full!' : '+1 puff'}</small>
        </button>
        {moves.map((m,i) => <button type="button" key={m.name} className="pp-action pp-move" style={{backgroundColor:m.color}} disabled={!ready} onClick={() => trick(i)}>
          <b aria-hidden="true">{m.icon}</b><span>{m.name}</span><small>+{m.points} pts</small>
        </button>)}
      </div>
      <p>Eat to bounce. Each trick uses 1 puff. Reach <strong>{goal} points</strong> to win!</p>
    </section>
    {finished && <div className="pp-shade"><section className="pp-result" role="dialog" aria-modal="true" aria-label="Round complete">
      <svg width="160" height="128" viewBox="-100 -85 200 165" aria-hidden="true"><g transform="rotate(-10)"><Kitty puff={game.end === 'won' ? 0 : 3} happy={game.end === 'won'} star/></g></svg>
      <h2>{game.end === 'won' ? 'Party champion!' : 'You floated away!'}</h2>
      <strong>★ {game.score} points</strong>
      <p>{game.end === 'won' ? 'What a fantastic trampoline show!' : 'Do tricks to use your puffs before eating a sixth slice.'}</p>
      <button type="button" className="pp-again" onClick={restart} autoFocus>Play again</button>
    </section></div>}
  </main>
}
