import { useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import { Multiplayer } from '../../shared/Multiplayer'
import './Game.css'

import { ammo, initial, lanes, laneX, clamp, valid, position, duration, hit, shields, beamEnd,
  type Shot, type Beam, type Match } from './physics'

type ArenaProps = {
  state: Match
  side: number | null
  turn: number
  busy: boolean
  play: (state: Match, turn: number) => Promise<boolean>
  muted: boolean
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

function Shield({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x="-71" y="-16" width="142" height="40" rx="20" fill="#0c1031"/>
    <rect x="-70" y="-19" width="140" height="38" rx="19" fill="#594798" stroke="#bcacff" strokeWidth="3"/>
    <rect x="-63" y="-13" width="126" height="25" rx="13" fill="#302b68"/>
    <g transform={`scale(${angle < 0 ? -1 : 1} 1)`}>
      {[-30, -10, 10, 30].map(n => <path key={n} d={`M${n - 4} -7l8 7-8 7`} fill="none" stroke="#b09bff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>)}
    </g>
    {[-51, 51].map(n => <circle key={n} cx={n} r="3" fill="#e2dfff"/>)}
    <path d="M-50 -16H50" stroke="#e0d8ff" strokeWidth="2" strokeLinecap="round"/>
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

// The shooter owns the animation. Send one completed shot, so even a
// connection slower than a whole drop can replay it on the other screen.
function Arena({ state: shared, side, turn, busy, play, muted }: ArenaProps) {
  const [dropping, setDropping] = useState(false)
  const [seen, setSeen] = useState(shared.shots.length)
  const [retry, setRetry] = useState<Shot | null>(null)
  const replay = side === 0 && shared.shots.length > seen ? shared.shots.at(-1) : undefined
  const state = replay
    ? { lane: replay.lane, falling: true, shots: shared.shots.slice(0, -1) }
    : { ...shared, falling: shared.falling || (dropping && shared.lane >= 0 && turn === 1) }
  const [progress, setProgress] = useState(0)
  const [aim, setAim] = useState(205)
  const pointer = useRef<number | null>(null)
  const aimRef = useRef(205)
  function moveTo(y:number) {
    aimRef.current = Math.round(clamp(y,88,450))
    setAim(aimRef.current)
  }
  function aimAt(e:React.PointerEvent<HTMLDivElement>) {
    const r=e.currentTarget.getBoundingClientRect()
    moveTo((e.clientY-r.top)*500/r.height)
  }
  useEffect(()=>{
    const root=document.documentElement
    const old=root.style.overflow
    root.style.overflow='hidden'
    return ()=>{root.style.overflow=old}
  },[])
  useEffect(()=>{moveTo(205);pointer.current=null},[state.shots.length, state.lane])

  const misses = useRef<Beam[]>([])
  const [used, setUsed] = useState(0)
  const [help, setHelp] = useState(false)
  const sent = useRef(false)
  useEffect(() => {
    if (shared.shots.length < seen) setSeen(shared.shots.length)
    if (shared.lane === -1) { setDropping(false); setRetry(null) }
  }, [shared, seen])
  const audio = useRef<AudioContext | null>(null)
  const latest = useRef({ play, busy, state })
  latest.current = { play, busy, state }
  const round = state.shots.length
  const zaps = state.shots.filter(hit).length
  const passed = round - zaps
  const won = passed >= 5 || zaps >= 6
  const myTurn = !replay && (side === null || side === turn)
  const picking = state.lane === -1
  const canPick = picking && myTurn && !busy && !won && !help
  const canAim = !picking && myTurn && !busy && !won && !help && !retry && used < ammo
  const canFire = canAim && state.falling
  const last = state.shots[round - 1]
  const showLast = picking && !!last
  const lastHit = showLast && hit(last, round - 1)
  const displayRound = showLast ? round - 1 : round
  const attempts = replay ? (replay.misses ?? []).filter(m => m.t <= progress) : misses.current
  const recent = attempts.at(-1)
  const flash = state.falling && recent && (progress - recent.t) * duration(state.lane, round) < 145
  const shotY = showLast ? last.y : flash && recent ? recent.y : 0
  const laserY = canAim ? aim : shotY || (replay ? recent?.y ?? 205 : aim)
  const end = beamEnd(shotY || laserY, displayRound)
  const result = lastHit ? 'Zap! Laser scores' : last?.misses?.length ? 'Safe landing! Ball scores' : !shotY ? 'Time’s up! Ball scores' : 'Miss! Ball scores'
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

  async function submit(shot: Shot) {
    sent.current = true
    setRetry(null)
    const current = latest.current
    const ok = await current.play({ shots: [...current.state.shots, shot], lane: -1, falling: false }, 0)
    if (!ok) setRetry(shot)
  }

  useEffect(() => {
    sent.current = false
    misses.current = []
    setUsed(0)
    setProgress(0)
    if (!state.falling || won) return
    setHelp(false)
    let elapsed = 0
    let prev = performance.now()
    let frame = 0
    const tick = (now: number) => {
      if (sent.current) return
      if (!latest.current.busy && !document.hidden) elapsed += clamp(now - prev, 0, 70)
      prev = now
      const t = Math.min(elapsed / duration(state.lane, round), 1)
      if (replay && t >= replay.t) {
        setSeen(round + 1)
        return
      }
      setProgress(t)
      if (t === 1 && myTurn && !latest.current.busy) {
        void submit({ lane: state.lane, t: 1, y: 0, misses: misses.current })
      } else if (t < 1 || myTurn) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state.falling, state.lane, round, myTurn, won, replay])

  function pick(lane: number) {
    if (!canPick) return
    sound('pick')
    void play({ ...state, lane }, 1)
  }

  function drop() {
    if (picking || !myTurn || busy || state.falling) return
    sound('go')
    setDropping(true)
  }

  function fire(y: number) {
    if (!canFire || sent.current || misses.current.length >= ammo) return
    const beam = { t: progress, y: Math.round(clamp(y, 88, 472)) }
    const shot = { ...beam, lane: state.lane, misses: misses.current }
    sound('fire')
    setAim(beam.y)
    if (hit(shot, round)) {
      void submit(shot)
      return
    }
    misses.current = [...misses.current, beam]
    setUsed(misses.current.length)
  }

  const onTarget = canFire && hit({lane: state.lane,t:progress,y:aim,misses:misses.current},round)
  const blocked = flash && recent && position(state.lane,recent.t,round).x + 17 < end
  const message = busy && sent.current && state.falling ? 'Sending shot…' : busy && picking && !won ? 'Sending lane…' : replay ? 'P2’s shot · Replay' : retry ? 'Send your shot again' : won ? (passed >= 5 ? 'Player 1 wins!' : 'Player 2 wins!') : picking ?
    (myTurn ? 'P1 · Tap a ball below' : 'P1 is choosing a lane…') : state.falling ?
    (myTurn ? used === ammo ? 'Out of shots!' : blocked ? 'Blocked by a ramp!' : onTarget ? 'On target · Fire!' : 'Drag to aim · Press Fire' : 'Watch the drop!') :
    (myTurn ? 'P2 · Drag to aim, then start' : 'Waiting for P2 to start…')

  return <div className="bdl-match">
    <div className="bdl-hud">
      <Score laser={false} score={passed}/>
      <div className="bdl-left"><b>{10 - round}</b><span>LEFT</span></div>
      <Score laser score={zaps}/>
    </div>
    <div className="bdl-prompt" aria-live="polite"><span className={picking ? 'bdl-mint' : 'bdl-pink'}>{message}</span>
      <button aria-label="How to play" disabled={state.falling} onClick={() => setHelp(true)}>?</button>
    </div>
    <div className="bdl-board" data-aiming={canAim} data-locked={onTarget}>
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
        {!picking && myTurn && used < ammo && !flash && <path d={`M${end} ${aim}H490`} stroke={onTarget?'#ffed63':'#ff87bc'} strokeWidth={onTarget?6:3} strokeDasharray="7 8" />}
        {shotY > 0 && <g><path d={`M${end} ${shotY}H495`} stroke="#ff2588" strokeWidth="18" opacity=".36"/><path d={`M${end} ${shotY}H495`} stroke="#ff4d98" strokeWidth="9"/><path d={`M${end} ${shotY}H495`} stroke="#fff4f8" strokeWidth="3.5"/>
          {end > 10 && <g transform={`translate(${end} ${shotY})`} stroke="#ffe99e" strokeWidth="4" strokeLinecap="round"><path d="M0 -7l8 -12M5 4l13 8M3 -2l17 -4"/></g>}
        </g>}
        {canAim && <g transform={`translate(516 ${laserY})`} fill="none" stroke={onTarget?'#ffec74':'#ffb4de'} strokeWidth="4" strokeLinecap="round">
          <path d="M-9 -31L0 -40L9 -31M-9 31L0 40L9 31"/>
        </g>}
        <Cannon y={laserY}/>
        {ball && (lastHit ? <Burst {...ball}/> : <g>
          {state.falling && <g fill="#ffd845" opacity=".5">{[.1, .17].map((delay, i) => {
            const p = position(state.lane, Math.max(0, progress - delay * 1000 / duration(state.lane, round)), round)
            return <circle key={i} cx={p.x} cy={p.y} r={i ? 4 : 7}/>
          })}</g>}
          <Ball {...ball} blink={state.falling && progress > .8}/>
        </g>)}
        {showLast && !won && <g transform="translate(252 97)"><rect x="-83" y="-15" width="166" height="30" rx="15" fill={lastHit ? '#ff5e9e' : '#65f4d4'}/><text textAnchor="middle" y="6" fill="#22183c" fontSize="17" fontWeight="900">{lastHit ? 'ZAP! +1 LASER' : 'SAFE! +1 BALL'}</text></g>}
      </svg>
      {picking && !won && <div className="bdl-lanes">{lanes.map(i => <button key={i} aria-label={`Drop in lane ${i + 1}`} disabled={!canPick} onClick={() => pick(i)}/>)}</div>}
      {canAim && <div className="bdl-target" role="slider" tabIndex={0} aria-label="Laser aim"
        aria-orientation="vertical" aria-valuemin={0} aria-valuemax={362} aria-valuenow={450-aim}
        onPointerDown={e=>{
          if(e.button!==0 || pointer.current!==null)return
          e.preventDefault()
          pointer.current=e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          aimAt(e)
        }}
        onPointerMove={e=>{if(pointer.current===e.pointerId)aimAt(e)}}
        onLostPointerCapture={e=>{if(pointer.current===e.pointerId)pointer.current=null}}
        onPointerCancel={()=>{pointer.current=null}}
        onKeyDown={e=>{
          if(e.key==='ArrowUp'||e.key==='ArrowDown'){
            e.preventDefault()
            moveTo(aimRef.current+(e.key==='ArrowUp'?-14:14))
          }else if(e.key===' '||e.key==='Enter'){
            e.preventDefault()
            if(!e.repeat){if(state.falling)fire(aimRef.current);else drop()}
          }
        }}/>}
      {won && <div className="bdl-overlay"><div className="bdl-card">
        <svg width="110" height="86" viewBox="0 0 110 86" aria-hidden="true">{passed >= 5 ? <Ball x={55} y={43} size={1.75}/> : <Burst x={55} y={43}/>}</svg>
        <h2 className={passed >= 5 ? 'bdl-mint' : 'bdl-pink'}>{passed >= 5 ? 'Balls win!' : 'Laser wins!'}</h2>
        <p>{passed >= 5 ? 'Five balls made it home!' : 'Six amazing zaps!'}</p>
        <button className="bdl-action" disabled={!myTurn || busy} onClick={() => { sound('pick'); void play(initial(), 0) }}>{myTurn ? 'Play again' : 'Waiting for P1…'}</button>
      </div></div>}
      {help && <div className="bdl-overlay"><div className="bdl-card bdl-rules" role="dialog" aria-label="How to play">
        <h2>How to play</h2>
        <p><b className="bdl-mint">P1 · Balls</b><br/>Pick a lane. Get 5 of your 10 balls to the checkered floor!</p>
        <p><b className="bdl-pink">P2 · Laser</b><br/>Drag anywhere on the board to move the laser. Start the drop, then press Fire when the line turns yellow. Three shots per ball. Zap 6 to win!</p>
        <p>Balls bounce off purple ramps and roll downhill. The ramps also block lasers from the right!</p>
        <button className="bdl-action" onClick={() => setHelp(false)}>Got it!</button>
      </div></div>}
    </div>
    <div className="bdl-foot">
      {retry ? <button className="bdl-action" disabled={busy} onClick={()=>void submit(retry)}>Retry shot</button> :
        !won && !picking && myTurn ? <div className="bdl-controls">
          <div className="bdl-ammo" aria-label={`${ammo-used} shots left`}>
            {Array.from({length:ammo},(_,i)=><i key={i} className={i<ammo-used?'charged':''}/>)}
            <span>{ammo-used} left</span>
          </div>
          {state.falling ?
            <button key="fire" className={'bdl-action bdl-start'+(onTarget?' bdl-lock':'')}
              disabled={!canFire} onPointerDown={e=>{
                // A second finger can fire while the first keeps steering.
                if(e.button===0){e.preventDefault();fire(aimRef.current)}
              }} onClick={e=>{if(e.detail===0)fire(aimRef.current)}}>
              {busy && sent.current ? 'Sending…' : used===ammo ? 'Empty' : '⚡ Fire'}
            </button> :
            <button key="drop" className="bdl-action bdl-start" disabled={busy} onClick={drop}>Start drop ▶</button>}
        </div> :
        <div className="bdl-tip" role="status">{won ? 'Great game!' : replay ? 'Watch the drop' :
          showLast ? result : picking ? 'Save 5 balls  ·  Zap 6 to win' : 'Waiting for Player 2 to shoot…'}</div>}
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
    <Multiplayer initial={initial}>{({ state, side, turn, busy, play }) => valid(state) ? <Arena state={state} side={side} turn={turn} busy={busy} play={play} muted={props.muted}/> : <p>Waiting for a new game…</p>}</Multiplayer>
  </main>
}

export function Cover() {
  return <svg className="bdl-cover" width="320" height="240" viewBox="0 0 320 240" aria-label="A smiling ball dodges a pink laser">
    <rect width="320" height="240" rx="23" fill="#1b194b"/>
    {Array.from({ length: 32 }, (_, i) => <circle key={i} cx={12 + i * 83 % 295} cy={12 + i * 47 % 215} r={i % 3 ? 1.5 : 2.5} fill="#8d84de" opacity=".65"/>)}
    <path d="M45 10L94 114M75 0L110 91M109 13L126 65" stroke="#ffe36b" strokeWidth="9" strokeLinecap="round" opacity=".45"/>
    <g transform="rotate(-14 111 89)"><Ball x={111} y={89} size={2.25}/></g>
    <g transform="translate(82 173) scale(.8)"><Shield x={0} y={0} angle={-16}/></g>
    <path d="M134 161H293" stroke="#ff2785" strokeWidth="25" opacity=".4"/>
    <path d="M134 161H293" stroke="#ff4e95" strokeWidth="13"/>
    <path d="M134 161H293" stroke="#fff4e0" strokeWidth="5"/>
    <g transform="translate(-469 -80) scale(1.5)"><Cannon y={161}/></g>
    <g stroke="#fff29a" strokeWidth="5" strokeLinecap="round"><path d="M139 144l13 -18M151 148l22 -6M146 175l21 13M135 180l5 18"/></g>
    <path d="M185 33v24M173 45h24M250 86v16M242 94h16" stroke="#65f6d4" strokeWidth="5" strokeLinecap="round"/>
  </svg>
}
