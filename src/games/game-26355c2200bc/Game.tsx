import { useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import { Multiplayer } from '../../shared/Multiplayer'
import './Game.css'

type Shot = { lane: number; t: number; y: number }
type Match = { shots: Shot[]; lane: number; falling: boolean }
type ArenaProps = {
  state: Match
  side: number | null
  turn: number
  busy: boolean
  play: (state: Match, turn: number) => unknown
  muted: boolean
}

const initial = (): Match => ({ shots: [], lane: -1, falling: false })
const lanes = [0, 1, 2, 3, 4]
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
const laneX = (lane: number) => 58 + lane * 95
const duration = (lane: number) => 1150 + lane * 135

function valid(s: Match) {
  return !!s && Array.isArray(s.shots) && s.shots.length <= 10 &&
    Number.isInteger(s.lane) && s.lane >= -1 && s.lane <= 4 &&
    typeof s.falling === 'boolean' && (!s.falling || s.lane >= 0) &&
    s.shots.every(v => !!v && Number.isInteger(v.lane) && v.lane >= 0 && v.lane <= 4 &&
      Number.isFinite(v.t) && v.t >= 0 && v.t <= 1 && Number.isFinite(v.y) && v.y >= 0 && v.y <= 472)
}

function position(lane: number, t: number, round: number) {
  const sway = Math.sin(t * Math.PI * 3) * (round % 2 ? -1 : 1) * 30
  return { x: laneX(lane) + sway, y: 53 + 408 * (.72 * t + .28 * t * t) }
}

function shields(round: number) {
  const patterns = [[323, 126, 365], [180, 370, 244], [380, 240, 110], [255, 120, 375], [155, 350, 275]]
  return patterns[round % patterns.length].map((x, i) => ({ x, y: 146 + i * 109, w: 108 }))
}

function beamEnd(y: number, round: number) {
  return shields(round).reduce((end, b) => Math.abs(b.y - y) <= 23 ? Math.max(end, b.x + b.w) : end, 10)
}

function hit(shot: Shot, round: number) {
  const p = position(shot.lane, shot.t, round)
  return shot.y >= 88 && shot.t < 1 && Math.abs(p.y - shot.y) <= 25 && p.x + 17 >= beamEnd(shot.y, round)
}

function Ball({ x, y, size = 1, blink = false }: { x: number; y: number; size?: number; blink?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <circle cy="3" r="22" fill="#130f37" opacity=".55"/>
    <circle r="21" fill="#ff9d2e" stroke="#fff5ae" strokeWidth="2.5"/>
    <circle cy="-3" r="18" fill="#ffdb42"/>
    <ellipse cx="-7" cy="-12" rx="6" ry="3" fill="#fff8b4" transform="rotate(-22 -7 -12)"/>
    {blink ? <path d="M-12 -3l6 3-6 3M12 -3L6 0l6 3" stroke="#492745" strokeWidth="3" strokeLinecap="round" fill="none"/> : <g fill="#402548"><ellipse cx="-7" cy="-2" rx="2.6" ry="4"/><ellipse cx="7" cy="-2" rx="2.6" ry="4"/></g>}
    <path d="M-6 5Q0 12 6 5" fill="none" stroke="#492745" strokeWidth="2.7" strokeLinecap="round"/>
    <g fill="#ff8971"><ellipse cx="-13" cy="4" rx="3" ry="2"/><ellipse cx="13" cy="4" rx="3" ry="2"/></g>
  </g>
}

function Shield({ x, y, w = 108 }: { x: number; y: number; w?: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-2" y="-20" width={w + 4} height="45" rx="12" fill="#0c1031"/>
    <rect y="-22" width={w} height="42" rx="10" fill="#594798" stroke="#bcacff" strokeWidth="3"/>
    <rect x="5" y="-17" width={w - 10} height="29" rx="6" fill="#302b68"/>
    {[0, 1, 2, 3].map(i => <path key={i} d={`M${19 + i * 19} 8l12 -21h10L${29 + i * 19} 8Z`} fill="#9683e4"/>)}
    {[10, w - 10].map(n => <circle key={n} cx={n} cy="-2" r="3" fill="#e2dfff"/>)}
    <path d={`M9 15H${w - 9}`} stroke="#7965c6" strokeWidth="3" strokeLinecap="round"/>
  </g>
}

function Cannon({ y }: { y: number }) {
  return <g transform={`translate(508 ${y})`}>
    <rect x="-20" y="-10" width="32" height="20" rx="5" fill="#e53578" stroke="#ff9fca" strokeWidth="3"/>
    <rect x="-22" y="-12" width="9" height="24" rx="4" fill="#fff0fb"/>
    <rect x="-5" y="-20" width="32" height="40" rx="10" fill="#ef3c83" stroke="#ffb0d2" strokeWidth="3"/>
    <path d="M14 -13L3 2h8L7 13 21 -3h-8Z" fill="#fff3aa"/>
  </g>
}

function Burst({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 -42L9 -19 31 -31 20 -8 43 0 19 9 30 30 8 19 0 43 -9 19 -32 30 -19 8 -41 0 -20 -9 -30 -31 -8 -19Z" fill="#ff4d9b" stroke="#fff4bf" strokeWidth="3"/>
    <path d="M3 -22L-13 3H-2L-6 22 14 -5H3Z" fill="#fff8ca"/>
  </g>
}

function Score({ laser, score }: { laser: boolean; score: number }) {
  const goal = laser ? 6 : 5
  return <div className={`bdl-score ${laser ? 'bdl-pink' : 'bdl-mint'}`}>
    <div className="bdl-scoreline"><span>P{laser ? 2 : 1} · {laser ? 'LASER' : 'BALLS'}</span><strong>{score}<small>/{goal}</small></strong></div>
    <div className="bdl-pips">{Array.from({ length: goal }, (_, i) => <i key={i} className={i < score ? 'bdl-lit' : ''}/>)}</div>
  </div>
}

function Arena({ state, side, turn, busy, play, muted }: ArenaProps) {
  const [progress, setProgress] = useState(0)
  const [aim, setAim] = useState(275)
  const [help, setHelp] = useState(false)
  const start = useRef(0)
  const sent = useRef(false)
  const audio = useRef<AudioContext | null>(null)
  const latest = useRef({ play, busy, state })
  latest.current = { play, busy, state }
  const round = state.shots.length
  const zaps = state.shots.filter(hit).length
  const passed = round - zaps
  const won = passed >= 5 || zaps >= 6
  const myTurn = side === null || side === turn
  const picking = state.lane === -1
  const canPick = picking && myTurn && !busy && !won && !help
  const canFire = state.falling && myTurn && !busy && !won
  const last = state.shots[round - 1]
  const showLast = picking && !!last
  const lastHit = showLast && hit(last, round - 1)
  const displayRound = showLast ? round - 1 : round
  const shotY = showLast ? last.y : 0
  const laserY = shotY || aim
  const end = beamEnd(laserY, displayRound)
  const ball = !picking ? position(state.lane, state.falling ? progress : 0, round) : last ? position(last.lane, lastHit ? last.t : 1, round - 1) : null

  function sound(kind: 'pick' | 'fire' | 'go') {
    if (muted || typeof AudioContext === 'undefined') return
    try {
      const ctx = audio.current ?? new AudioContext()
      audio.current = ctx
      void ctx.resume()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = kind === 'fire' ? 'sawtooth' : 'sine'
      osc.frequency.setValueAtTime(kind === 'fire' ? 1000 : 380, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(kind === 'fire' ? 95 : kind === 'go' ? 220 : 760, ctx.currentTime + .19)
      gain.gain.setValueAtTime(.065, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .22)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + .23)
    } catch { /* Sound is optional. */ }
  }

  useEffect(() => () => { void audio.current?.close(); audio.current = null }, [])

  useEffect(() => {
    sent.current = false
    setProgress(0)
    setAim(275)
    if (!state.falling || won) return
    setHelp(false)
    start.current = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = clamp((now - start.current) / duration(state.lane), 0, 1)
      setProgress(t)
      if (t === 1 && myTurn && !latest.current.busy && !sent.current) {
        sent.current = true
        const current = latest.current.state
        void latest.current.play({ shots: [...current.shots, { lane: current.lane, t: 1, y: 0 }], lane: -1, falling: false }, 0)
      } else if (t < 1 || (myTurn && !sent.current)) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state.falling, state.lane, round, myTurn, won])

  function pick(lane: number) {
    if (!canPick) return
    sound('pick')
    void play({ ...state, lane }, 1)
  }

  function drop() {
    if (picking || !myTurn || busy || state.falling) return
    sound('go')
    void play({ ...state, falling: true }, 1)
  }

  function fire(y: number) {
    if (!canFire || sent.current || !start.current) return
    sent.current = true
    const t = clamp((performance.now() - start.current) / duration(state.lane), 0, 1)
    sound('fire')
    void play({ shots: [...state.shots, { lane: state.lane, t, y: Math.round(clamp(y, 88, 472)) }], lane: -1, falling: false }, 0)
  }

  const message = won ? (passed >= 5 ? 'Player 1 wins!' : 'Player 2 wins!') : picking ?
    (myTurn ? 'P1 · Pick a drop lane' : 'P1 is choosing a lane…') : state.falling ?
    (myTurn ? 'P2 · Tap at ball height!' : 'Watch the drop!') :
    (myTurn ? 'P2 · Ready your laser!' : 'Waiting for P2 to start…')

  return <div className="bdl-match">
    <div className="bdl-hud">
      <Score laser={false} score={passed}/>
      <div className="bdl-left"><b>{10 - round}</b><span>LEFT</span></div>
      <Score laser score={zaps}/>
    </div>
    <div className="bdl-prompt" aria-live="polite"><span className={picking ? 'bdl-mint' : 'bdl-pink'}>{message}</span>
      <button aria-label="How to play" disabled={state.falling} onClick={() => setHelp(true)}>?</button>
    </div>
    <div className="bdl-board">
      <svg className="bdl-field" viewBox="0 0 540 500" width="540" height="500" aria-label="Ball drop arena with three purple laser shields">
        <rect width="540" height="500" rx="22" fill="#14143e"/>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 47 + 10} 83V465`} stroke="#242354" strokeWidth="1.5"/>)}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M10 ${88 + i * 47}H494`} stroke="#242354" strokeWidth="1.5"/>)}
        {Array.from({ length: 35 }, (_, i) => <circle key={i} cx={23 + i * 137 % 457} cy={95 + i * 83 % 351} r={i % 4 === 0 ? 2 : 1.2} fill="#716aa6" opacity=".65"/>)}
        <rect x="8" y="8" width="482" height="73" rx="16" fill="#292653"/>
        {lanes.map(i => <g key={i} transform={`translate(${laneX(i)} 44)`}>
          <rect x="-37" y="-29" width="74" height="58" rx="15" fill={state.lane === i ? '#286e80' : '#17173c'} stroke={canPick || state.lane === i ? '#60f6d2' : '#484570'} strokeWidth="2.5"/>
          {picking && !won ? <><Ball x={-8} y={-2} size={.82}/><path d="M14 -5l7 8 7 -8" stroke="#65f4d4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"/></> : <text y="8" textAnchor="middle" fill="#8885b9" fontSize="22" fontWeight="800">{i + 1}</text>}
        </g>)}
        <rect x="503" y="11" width="27" height="472" rx="13" fill="#36244f" stroke="#794472" strokeWidth="2"/>
        <path d="M516 30V462" stroke="#ff5eab" strokeWidth="4" strokeDasharray="7 10" opacity=".65"/>
        <rect x="10" y="466" width="480" height="25" rx="8" fill="#216c73"/>
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={10 + i * 16} y={466 + (i % 2) * 12} width="16" height="12" fill="#67f6d2" opacity=".8"/>)}
        <path d="M12 465H488" stroke="#b3ffdf" strokeWidth="4" strokeLinecap="round"/>
        {shields(displayRound).map(b => <Shield key={b.y} {...b}/>)}
        {state.falling && myTurn && <path d={`M${end} ${aim}H490`} stroke="#ff87bc" strokeWidth="2" strokeDasharray="7 8" opacity=".6"/>}
        {shotY > 0 && <g><path d={`M${end} ${shotY}H495`} stroke="#ff2588" strokeWidth="18" opacity=".36"/><path d={`M${end} ${shotY}H495`} stroke="#ff4d98" strokeWidth="9"/><path d={`M${end} ${shotY}H495`} stroke="#fff4f8" strokeWidth="3.5"/>
          {end > 10 && <g transform={`translate(${end} ${shotY})`} stroke="#ffe99e" strokeWidth="4" strokeLinecap="round"><path d="M0 -7l8 -12M5 4l13 8M3 -2l17 -4"/></g>}
        </g>}
        <Cannon y={laserY}/>
        {ball && (lastHit ? <Burst {...ball}/> : <g>
          {state.falling && <g fill="#ffd845" opacity=".5"><circle cx={ball.x} cy={ball.y - 29} r="7"/><circle cx={ball.x} cy={ball.y - 44} r="4"/></g>}
          <Ball {...ball} blink={state.falling && progress > .8}/>
        </g>)}
        {showLast && !won && <g transform="translate(252 97)"><rect x="-83" y="-15" width="166" height="30" rx="15" fill={lastHit ? '#ff5e9e' : '#65f4d4'}/><text textAnchor="middle" y="6" fill="#22183c" fontSize="17" fontWeight="900">{lastHit ? 'ZAP! +1 LASER' : 'SAFE! +1 BALL'}</text></g>}
      </svg>
      {picking && !won && <div className="bdl-lanes">{lanes.map(i => <button key={i} aria-label={`Drop in lane ${i + 1}`} disabled={!canPick} onClick={() => pick(i)}/>)}</div>}
      {canFire && <button className="bdl-target" aria-label="Tap at the ball's height to fire. Use up and down arrows to aim and Enter to fire."
        onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); setAim(clamp((e.clientY - r.top) / r.height * 500, 88, 472)) }}
        onPointerDown={e => { const r = e.currentTarget.getBoundingClientRect(); fire((e.clientY - r.top) / r.height * 500) }}
        onKeyDown={e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setAim(v => clamp(v + (e.key === 'ArrowUp' ? -18 : 18), 88, 472)) } }}
        onClick={e => { if (e.detail === 0) fire(aim) }}/>}
      {won && <div className="bdl-overlay"><div className="bdl-card">
        <svg width="110" height="86" viewBox="0 0 110 86" aria-hidden="true">{passed >= 5 ? <Ball x={55} y={43} size={1.75}/> : <Burst x={55} y={43}/>}</svg>
        <h2 className={passed >= 5 ? 'bdl-mint' : 'bdl-pink'}>{passed >= 5 ? 'Balls win!' : 'Laser wins!'}</h2>
        <p>{passed >= 5 ? 'Five balls made it home!' : 'Six amazing zaps!'}</p>
        <button className="bdl-action" disabled={!myTurn || busy} onClick={() => { sound('pick'); void play(initial(), 0) }}>{myTurn ? 'Play again' : 'Waiting for P1…'}</button>
      </div></div>}
      {help && <div className="bdl-overlay"><div className="bdl-card bdl-rules" role="dialog" aria-label="How to play">
        <h2>How to play</h2>
        <p><b className="bdl-mint">P1 · Balls</b><br/>Pick a lane. Get 5 of your 10 balls to the checkered floor!</p>
        <p><b className="bdl-pink">P2 · Laser</b><br/>Start the drop, then tap anywhere at the ball’s height. You get one shot per ball. Zap 6 to win!</p>
        <p>The beam travels from right to left. Purple shields stop it, but balls float right past.</p>
        <button className="bdl-action" onClick={() => setHelp(false)}>Got it!</button>
      </div></div>}
    </div>
    <div className="bdl-foot">
      {!won && !picking && !state.falling && myTurn ? <button className="bdl-action bdl-start" disabled={busy} onClick={drop}>⚡ Start the drop</button> :
        <div className="bdl-tip">{won ? 'Great game!' : state.falling ? (myTurn ? 'One shot! Tap the arena to fire.' : 'Will it reach the floor?') : picking ? 'Save 5 balls  ·  Zap 6 to win' : 'Purple shields stop the beam!'}</div>}
    </div>
  </div>
}

export function Game(props: GameControls) {
  return <main className="bdl-game">
    <header className="bdl-header">
      <a href="#hub" className="bdl-home" aria-label="Home"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11L12 2 22 11V21H15V14H9V21H2Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg></a>
      <h1>Ball Drop <em>Laser Blast</em></h1>
      <SoundButton {...props}/>
    </header>
    <Multiplayer initial={initial}>{({ state, side, turn, busy, play }) => valid(state) ? <Arena state={state} side={side} turn={turn} busy={busy} play={(next, player) => play(next, player === 0 ? 0 : 1)} muted={props.muted}/> : <p>Waiting for a new game…</p>}</Multiplayer>
  </main>
}

export function Cover() {
  return <svg className="bdl-cover" width="320" height="240" viewBox="0 0 320 240" aria-label="A smiling ball dodges a pink laser">
    <rect width="320" height="240" rx="23" fill="#1b194b"/>
    {Array.from({ length: 32 }, (_, i) => <circle key={i} cx={12 + i * 83 % 295} cy={12 + i * 47 % 215} r={i % 3 ? 1.5 : 2.5} fill="#8d84de" opacity=".65"/>)}
    <path d="M45 10L94 114M75 0L110 91M109 13L126 65" stroke="#ffe36b" strokeWidth="9" strokeLinecap="round" opacity=".45"/>
    <g transform="rotate(-14 111 89)"><Ball x={111} y={89} size={2.25}/></g>
    <g transform="translate(28 173) rotate(-6)"><Shield x={0} y={0}/></g>
    <path d="M134 161H293" stroke="#ff2785" strokeWidth="25" opacity=".4"/>
    <path d="M134 161H293" stroke="#ff4e95" strokeWidth="13"/>
    <path d="M134 161H293" stroke="#fff4e0" strokeWidth="5"/>
    <g transform="translate(-469 -80) scale(1.5)"><Cannon y={161}/></g>
    <g stroke="#fff29a" strokeWidth="5" strokeLinecap="round"><path d="M139 144l13 -18M151 148l22 -6M146 175l21 13M135 180l5 18"/></g>
    <path d="M185 33v24M173 45h24M250 86v16M242 94h16" stroke="#65f6d4" strokeWidth="5" strokeLinecap="round"/>
  </svg>
}
