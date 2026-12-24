import { useEffect, useRef, useState } from 'react'
import { Multiplayer } from '../../shared/Multiplayer'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
import './game.css'

type Match = {
  saved: number
  zapped: number
  lane: number
  shot: number
  height: number
  seed: number
}

const initial = (): Match => ({ saved: 0, zapped: 0, lane: -1, shot: -1, height: 0, seed: Math.floor(Math.random() * 10000) })
const lanes = [76, 148, 220, 292, 364]
const rows = [95, 195, 295]
const colors = ['#ff557e', '#ff557e', '#ff557e']

function valid(s: Match, turn: number) {
  if (!s || typeof s !== 'object' || (turn !== 0 && turn !== 1)) return false
  const within = (v: number, a: number, b: number) => Number.isInteger(v) && v >= a && v <= b
  return within(s.saved, 0, 5) && within(s.zapped, 0, 6) && s.saved + s.zapped <= 10 &&
    within(s.lane, -1, 4) && within(s.shot, -1, 2) && within(s.height, 0, 390) && within(s.seed, 0, 9999) &&
    (turn === 0 || (s.lane >= 0 && s.saved < 5 && s.zapped < 6 && s.saved + s.zapped < 10)) && !(s.saved === 5 && s.zapped === 6)
}

function shields(seed: number, round: number) {
  const n = (seed * 17 + round * 37) % 101
  return [n % 2 ? 328 : 256, Math.floor(n / 2) % 2 ? 112 : 184, [112, 184, 256][Math.floor(n / 4) % 3]]
}

function hits(lane: number, row: number, y: number, walls: number[]) {
  if (row < 0 || lane < 0) return false
  const clear = row === 1 ? lanes[lane] > walls[row] : lanes[lane] < walls[row]
  return clear && Math.abs(y - rows[row]) <= 26
}

function Ball({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <circle r="22" fill="#101633"/>
    <circle r="19" fill="#ffad28"/>
    <circle cy="-3" r="16" fill="#ffdf50"/>
    <ellipse cx="-7" cy="-11" rx="6" ry="3.5" fill="#fff6ba" transform="rotate(-25 -7 -11)"/>
    <g fill="#39223c"><ellipse cx="-6" cy="-2" rx="2.4" ry="3.8"/><ellipse cx="6" cy="-2" rx="2.4" ry="3.8"/></g>
    <path d="M-6 5 Q0 12 6 5" fill="none" stroke="#39223c" strokeWidth="2.8" strokeLinecap="round"/>
    <g fill="#ff925a"><ellipse cx="-11" cy="4" rx="3" ry="2"/><ellipse cx="11" cy="4" rx="3" ry="2"/></g>
  </g>
}

function Shield({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-13" y="-34" width="26" height="71" rx="7" fill="#101732"/>
    <rect x="-11" y="-32" width="22" height="63" rx="5" fill="#7189be" stroke="#c5e4ff" strokeWidth="2"/>
    <rect x="-8" y="-22" width="16" height="44" rx="3" fill="#27375e"/>
    {[-15, -2, 11].map(v => <path key={v} d={`M-6 ${v + 5} L6 ${v - 2}`} stroke="#65e8e1" strokeWidth="5"/>)}
    <circle cy="-27" r="2" fill="#253559"/><circle cy="26" r="2" fill="#253559"/>
  </g>
}

function Cannon({ x, y, flip = false, active = false }: { x: number; y: number; flip?: boolean; active?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <rect x="-17" y="-13" width="47" height="26" rx="6" fill="#151631" stroke="#10112a" strokeWidth="4"/>
    <rect x="7" y="-10" width="24" height="20" rx="4" fill="#ff7998"/>
    <rect x="23" y="-13" width="9" height="26" rx="4" fill="#ffc1cf"/>
    <rect x="-18" y="-23" width="36" height="46" rx="11" fill="#b62c65" stroke="#191633" strokeWidth="3"/>
    <rect x="-16" y="-21" width="32" height="36" rx="9" fill={active ? '#ff668c' : '#db477a'}/>
    <path d="M3 -15 L-9 2 H-1 L-4 13 L10 -5 H2 Z" fill="#fff6d1"/>
  </g>
}

function Star({ x, y, r }: { x: number; y: number; r: number }) {
  return <path transform={`translate(${x} ${y}) scale(${r})`} d="M0 -1 L.22 -.22 L1 0 L.22 .22 L0 1 L-.22 .22 L-1 0 L-.22 -.22Z" fill="#a6dfff"/>
}

function Burst({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 10 }, (_, i) => <path key={i} transform={`rotate(${i * 36})`} d="M0 -19 V-32" stroke={i % 2 ? '#fff8a3' : '#ff7694'} strokeWidth="5" strokeLinecap="round"/>)}
    <path d="M0 -24 L7 -8 L22 -12 L13 1 L24 13 L7 11 L0 25 L-6 10 L-23 13 L-13 0 L-23 -12 L-7 -8Z" fill="#fff3a1" stroke="#ffb842" strokeWidth="3"/>
    <circle r="8" fill="#fff"/>
  </g>
}

function Score({ name, score, goal, laser, active }: { name: string; score: number; goal: number; laser?: boolean; active: boolean }) {
  return <div className={`bd-score ${laser ? 'bd-pink' : 'bd-gold'} ${active ? 'bd-active' : ''}`}>
    <div className="bd-scoreline"><span>{name}</span><strong>{score}<small> / {goal}</small></strong></div>
    <div className="bd-pips">{Array.from({ length: goal }, (_, i) => <i key={i} className={i < score ? 'bd-filled' : ''}/>)}</div>
  </div>
}

type ArenaProps = {
  match: Match
  turn: number
  side: number | null
  busy: boolean
  send: (s: Match, turn: number) => void
  muted: boolean
}

function Arena({ match: s, turn, side, busy, send, muted }: ArenaProps) {
  const [height, setHeight] = useState(12)
  const [ready, setReady] = useState(false)
  const [rules, setRules] = useState(false)
  const fired = useRef(false)
  const audio = useRef<AudioContext | null>(null)
  const total = s.saved + s.zapped
  const winner = s.saved >= 5 ? 0 : s.zapped >= 6 ? 1 : -1
  const mine = side === null || side === turn
  const dropping = turn === 1 && winner < 0
  const playing = dropping && mine && !busy
  const round = dropping ? total : Math.max(0, total - 1)
  const walls = shields(s.seed, round)
  const lastHit = !dropping && s.lane >= 0 && hits(s.lane, s.shot, s.height, walls)
  const nextWalls = shields(s.seed, total)
  const shownWalls = dropping || winner >= 0 ? walls : nextWalls
  const latest = useRef({ s, send, muted })
  latest.current = { s, send, muted }

  function tone(from: number, to: number, length: number) {
    if (latest.current.muted || typeof AudioContext === 'undefined') return
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext())
      if (ctx.state === 'suspended') void ctx.resume()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(from, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + length)
      gain.gain.setValueAtTime(0.09, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + length)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + length)
    } catch { /* Sound is optional. */ }
  }

  useEffect(() => () => { if (audio.current) void audio.current.close(); audio.current = null }, [])

  function finish(row: number, y: number) {
    if (fired.current) return
    fired.current = true
    const current = latest.current.s
    const hit = hits(current.lane, row, y, shields(current.seed, current.saved + current.zapped))
    tone(hit ? 1200 : 370, hit ? 110 : 880, 0.32)
    latest.current.send({ ...current, shot: row, height: y, saved: current.saved + (hit ? 0 : 1), zapped: current.zapped + (hit ? 1 : 0) }, 0)
  }

  useEffect(() => {
    setHeight(12)
    setReady(false)
    fired.current = false
    if (!playing) return
    let frame = 0
    let elapsed = -1100
    let last = performance.now()
    const tick = (now: number) => {
      if (fired.current) return
      elapsed += Math.min(50, now - last)
      last = now
      const y = Math.min(380, Math.round(12 + Math.max(0, elapsed) * 0.164))
      setReady(elapsed >= 0)
      setHeight(y)
      if (y >= 380) finish(-1, 380)
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, total, s.lane, s.seed])

  function drop(i: number) {
    if (busy || !mine || dropping || winner >= 0) return
    setRules(false)
    tone(720, 330, 0.18)
    send({ ...s, lane: i, shot: -1, height: 0 }, 1)
  }

  const message = winner >= 0 ? (winner === 0 ? 'Ball wins!' : 'Laser wins!') : !mine ? (dropping ? 'Laser is aiming…' : 'Ball is choosing a lane…') : dropping ? (ready ? 'Tap a laser row now!' : 'Laser, get ready!') : 'Ball, pick a lane!'
  const blocked = s.shot >= 0 && s.lane >= 0 && (s.shot === 1 ? lanes[s.lane] < walls[s.shot] : lanes[s.lane] > walls[s.shot])
  const result = total === 0 ? 'Get 5 balls through or zap 6!' : lastHit ? 'Zap! Laser scores.' : blocked ? 'Shield blocked it! Ball scores.' : s.shot < 0 ? 'Through the gate! Ball scores.' : 'Laser missed! Ball scores.'
  const ballY = dropping ? (mine ? height : 12) : lastHit ? s.height : 374
  const showShot = !dropping && s.shot >= 0 && s.lane >= 0
  const beamEnd = showShot ? (lastHit ? lanes[s.lane] : walls[s.shot]) : 0

  return <section className="bd-match">
    <div className="bd-scores">
      <Score name="Ball" score={s.saved} goal={5} active={turn === 0 && winner < 0}/>
      <div className="bd-stock"><strong>{10 - total}</strong><span>balls left</span></div>
      <Score name="Laser" score={s.zapped} goal={6} laser active={turn === 1 && winner < 0}/>
    </div>
    <div className="bd-status" aria-live="polite">
      <strong className={turn === 1 ? 'bd-lasertext' : ''}>{message}</strong>
      <span>{dropping ? (mine ? 'One shot! Tap a row as the ball crosses.' : 'Your ball is on its way!') : result}</span>
    </div>
    <div className="bd-field">
      <svg className="bd-board" viewBox="0 0 440 440" width="440" height="440" aria-hidden="true">
        <rect width="440" height="440" rx="22" fill="#111d43"/>
        <rect x="5" y="5" width="430" height="430" rx="18" fill="#172851" stroke="#405f97" strokeWidth="2"/>
        {Array.from({ length: 42 }, (_, i) => <circle key={i} cx={15 + (i * 137) % 409} cy={14 + (i * 73) % 408} r={i % 3 === 0 ? 1.6 : 1} fill="#6284b7" opacity=".55"/>)}
        <g transform="translate(0 40)">
          {lanes.map((x, i) => <g key={x}>
            <rect x={x - 29} y="-30" width="58" height="384" rx="20" fill={dropping && s.lane === i ? '#30477a' : '#20345f'} opacity=".8"/>
            <path d={`M${x} 15 V345`} stroke="#5272a2" strokeWidth="2" strokeDasharray="4 12" opacity=".65"/>
            <rect x={x - 28} y="343" width="56" height="40" rx="10" fill="#0c1b39" stroke="#49dfc3" strokeWidth="3"/>
            <path d={`M${x - 9} 356 l9 9 9 -9`} fill="none" stroke="#53e6c8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          </g>)}
          {rows.map((y, i) => <g key={y}>
            <path d={`M${i === 1 ? 396 : 44} ${y} H${shownWalls[i]}`} stroke={colors[i]} strokeWidth="3" opacity={dropping ? '.65' : '.32'} strokeDasharray="6 8"/>
            <Cannon x={i === 1 ? 411 : 29} y={y} flip={i === 1} active={playing}/>
            <Shield x={shownWalls[i]} y={y}/>
          </g>)}
          {showShot && <g key={`shot-${total}`} className="bd-beam">
            <path d={`M${s.shot === 1 ? 385 : 55} ${rows[s.shot]} H${beamEnd}`} stroke="#ff406f" strokeWidth="15" strokeLinecap="round"/>
            <path d={`M${s.shot === 1 ? 385 : 55} ${rows[s.shot]} H${beamEnd}`} stroke="#fff4db" strokeWidth="5" strokeLinecap="round"/>
            <Burst x={beamEnd} y={rows[s.shot]}/>
          </g>}
          {s.lane >= 0 && (lastHit ? <Burst x={lanes[s.lane]} y={ballY}/> : <g>
            {dropping && ready && <path d={`M${lanes[s.lane]} ${ballY - 40} v30`} stroke="#ffdb56" strokeWidth="13" opacity=".3" strokeLinecap="round"/>}
            <Ball x={lanes[s.lane]} y={ballY} size={dropping ? 1 : .78}/>
          </g>)}
        </g>
        {!dropping && lanes.map((x, i) => <g key={x}>
          <rect x={x - 29} y="10" width="58" height="49" rx="13" fill="#131a37"/>
          <rect x={x - 28} y="8" width="56" height="46" rx="12" fill={mine ? '#ffdd58' : '#7e8bad'} stroke="#fff1a5" strokeWidth={mine ? 2 : 0}/>
          <text x={x} y="38" textAnchor="middle" fill="#39264b" fontSize="23" fontWeight="800">{i + 1}</text>
          <path d={`M${x - 6} 43 l6 5 6 -5`} fill="none" stroke="#65422d" strokeWidth="2.5" strokeLinecap="round"/>
        </g>)}
      </svg>
      {!dropping && winner < 0 && lanes.map((x, i) => <button key={x} className="bd-lane" style={{ left: `${(x - 34) / 4.4}%` }} aria-label={`Drop ball in lane ${i + 1}`} disabled={!mine || busy} onClick={() => drop(i)}/>)}
      {dropping && rows.map((y, i) => <button key={y} className="bd-fire" style={{ top: `${(y - 6) / 4.4}%` }} disabled={!playing || !ready} aria-label={`Fire ${['top', 'middle', 'bottom'][i]} laser`} onClick={() => { if (playing && ready) finish(i, height) }}/>)}
      {winner >= 0 && <div className="bd-winner">
        <div className="bd-card">
          <svg width="120" height="82" viewBox="0 0 120 82" aria-hidden="true">
            <Star x={14} y={30} r={10}/><Star x={103} y={50} r={12}/>
            {winner === 0 ? <Ball x={60} y={41} size={1.65}/> : <g transform="translate(54 41) scale(1.5)"><Cannon x={0} y={0} active/></g>}
          </svg>
          <h2>{winner === 0 ? 'Ball wins!' : 'Laser wins!'}</h2>
          <p>{winner === 0 ? '5 balls made it through!' : '6 brilliant zaps!'}</p>
          {mine ? <button className="bd-replay" disabled={busy} onClick={() => send(initial(), 0)}>Play again</button> : <p>Waiting for Ball to replay…</p>}
        </div>
      </div>}
    </div>
    <div className="bd-footer">
      <span>{side === null ? '2 players · One device' : side === 0 ? 'You are Ball' : 'You are Laser'}</span>
      <button disabled={dropping} onClick={() => setRules(!rules)} aria-expanded={rules}>How to play {rules ? '−' : '+'}</button>
    </div>
    {rules && !dropping && <div className="bd-rules">
      <p><b>1 · Ball</b> picks one of the five yellow lanes. There are 10 balls in all.</p>
      <p><b>2 · Laser</b> gets one shot per ball. Tap the top, middle or bottom row just as the ball crosses it. The dotted lines show how far each laser goes.</p>
      <p><b>3 · Shields</b> stop lasers, but balls can fall past them. The shields move between drops!</p>
      <p><b>Win:</b> Ball needs 5 through the bottom. Laser needs 6 zaps. On one device, take turns tapping.</p>
    </div>}
  </section>
}

export function Game(props: GameControls) {
  return <main className="bd-game">
    <header className="bd-header">
      <a href="#hub" className="bd-home" aria-label="Home"><svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 21 11 V21 H15 V14 H9 V21 H3Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></svg></a>
      <h1>Ball Drop <em>Laser Blast</em></h1>
      <SoundButton {...props}/>
    </header>
    <Multiplayer initial={initial}>{({ state, side, turn, busy, play }) => valid(state, turn) ? <Arena match={state} turn={turn} side={side} busy={busy} send={(next, nextTurn) => { void play(next, nextTurn) }} muted={props.muted}/> : <p className="bd-error">This round could not load. Go Home and try again.</p>}</Multiplayer>
  </main>
}

export function Cover() {
  return <svg width="320" height="220" viewBox="0 0 320 220" style={{ width: '100%', height: '100%' }} aria-hidden="true">
    <rect width="320" height="220" rx="22" fill="#182b58"/>
    {Array.from({ length: 25 }, (_, i) => <Star key={i} x={12 + (i * 87) % 296} y={10 + (i * 53) % 198} r={i % 4 === 0 ? 5 : 2}/>)}
    <g opacity=".55" stroke="#7ba8d9" strokeWidth="3" strokeDasharray="5 9"><path d="M82 0V220"/><path d="M165 0V220"/><path d="M245 0V220"/></g>
    <path d="M55 124H216" stroke="#ff366e" strokeWidth="19" strokeLinecap="round"/>
    <path d="M55 124H216" stroke="#fff5c9" strokeWidth="6"/>
    <g transform="translate(39 124) scale(1.55)"><Cannon x={0} y={0} active/></g>
    <Shield x={224} y={124}/><Burst x={207} y={124}/>
    <path d="M128 4V25 M157 0V18 M182 8V30" stroke="#ffdf50" strokeWidth="7" strokeLinecap="round" opacity=".5"/>
    <Ball x={151} y={60} size={1.85}/><Ball x={266} y={172} size={1.28}/>
    <path d="M91 162l15 14 15-14 M91 184l15 14 15-14" fill="none" stroke="#58e6cf" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}
