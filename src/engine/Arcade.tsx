import { useEffect, useState } from 'react'
import { Multiplayer, type Match } from '../shared/Multiplayer'
import { SoundButton } from '../shared/SoundButton'
import type { GameControls } from '../shared/types'
import { activate, coordinate, scene, start, validBoard, type Board, type Scene } from './runtime'
import { frames, point, useDrag } from './input'
import './arcade.css'

type Play = Pick<Match<Board>, 'state'|'side'|'turn'|'busy'|'play'>
function Stage({g, advance, state, turn, busy, side, play}: Play & {g: Scene, advance?: () => void}) {
  const [elapsed,setElapsed] = useState(0)
  const [started,setStarted] = useState(!g.seconds)
  const [selected,select] = useState<number>()
  const [drag,setDrag] = useState<{x:number,y:number}>()
  const won = state.winner !== -1
  const solo = g.goals.length === 1
  const over = won || (!!g.seconds && elapsed >= g.seconds)
  const mine = !busy && (side === null || side === turn)
  const enabled = mine && started && !over
  const moving = g.sprites.some(s => s.vx || s.vy)
  useEffect(() => {
    if (!started || over || busy || (!moving && !g.seconds)) return
    return frames(dt => { if(dt) setElapsed(t => t+dt/1000); return true })
  }, [started,over,busy,moving,g])
  const points = state.order.map((slot,i) => {
    const piece=g.sprites[i], origin=g.sprites[slot]
    return {x:coordinate(origin.x,piece.vx ?? 0,elapsed),y:coordinate(origin.y,piece.vy ?? 0,elapsed)}
  })
  function choose(i: number) {
    if (!enabled || i === selected) return
    if (selected === undefined && g.sprites[i].target !== undefined) { select(i); return }
    const next=activate(g,state,turn,selected ?? i,i)
    select(undefined)
    void play(next,solo ? 0 : 1-turn)
  }
  const gestures=useDrag(enabled,e => setDrag(point(e,100,100)))
  const style={ background: 'linear-gradient(145deg,'+g.colors.join(',')+')' }
  return <>
    <div className="arc-hud">
      {state.scores.map((score,i)=><strong key={i} data-active={turn===i}>{solo?'★':'P'+(i+1)} {score}/{g.goals[i]}</strong>)}
      {g.seconds>0 && <span>⏱ {Math.max(0,Math.ceil(g.seconds-elapsed))}s</span>}
    </div>
    <p>{g.instructions}</p>
    <div className="arc-board" style={style} {...gestures}
      onPointerDown={e=>{
        const i=(e.target as HTMLElement).closest('button')?.dataset.id
        if (enabled && i && g.sprites[+i].target!==undefined && selected===undefined) {
          select(+i)
          gestures.onPointerDown(e)
        }
      }}
      onPointerCancel={e=>{gestures.onPointerCancel(e);setDrag(undefined);select(undefined)}}
      onPointerUp={e=>{
        gestures.onPointerUp(e)
        if (drag && selected!==undefined) {
          const dest=point(e,100,100)
          const idx=points.findIndex((p,i)=>i!==selected && !state.hidden.includes(i) && Math.hypot(p.x-dest.x,p.y-dest.y)<10)
          if(idx>=0) choose(idx)
          setDrag(undefined)
        }
      }}>
      {g.sprites.map((s,i)=>{
        if(state.hidden.includes(i)) return null
        const pos=selected===i && drag ? drag : points[i]
        return <button key={i} data-id={i} aria-label={s.label} aria-pressed={i===selected}
          disabled={!enabled} style={{left:pos.x+'%',top:pos.y+'%'}} onClick={e=>{if(e.detail===0)choose(i)}}
          onPointerDown={e=>{
            // Selection starts on the board. Only a second tap or a drop spends the turn.
            if (e.button!==0 || (s.target!==undefined && selected===undefined)) return
            e.stopPropagation()
            e.preventDefault()
            choose(i)
          }}>{s.icon}</button>
      })}
      {(!started || over) && <div className="arc-panel">
        <h2>{won ? advance ? 'Level clear!' : solo ? 'You win!' : 'Player '+(state.winner+1)+' wins!' : over ? 'Time’s up!' : 'Ready?'}</h2>
        <button disabled={!mine} onClick={()=>{
          if(won && advance) return advance()
          if(over) void play(start(g),0)
          setElapsed(0); select(undefined); setStarted(true)
        }}>{!mine?'Waiting…':won && advance?'Next level':over?'Play again':'Start'}</button>
      </div>}
    </div>
    <strong role="status">{selected!==undefined?'Choose where to put it':!solo?'Player '+(turn+1)+' · '+state.message:state.message}</strong>
  </>
}

export function arcade(title: string, data: unknown) {
  const g=scene(data)
  const levels=[g,...(g.levels ?? [])]
  const initial=()=>start(g)
  function Game(props:GameControls) {
    const [state,setState]=useState(initial)
    const [level,setLevel]=useState(0)
    function go(index:number) {
      setState(start(levels[index]))
      setLevel(index)
    }
    return <main className="arc-game">
      <header><a href="#hub" aria-label="Home">⌂</a><h1>{title}</h1><SoundButton {...props}/></header>
      {g.goals.length===1 ?
        <>
          {levels.length>1 && <span>Level {level+1} of {levels.length}</span>}
          <Stage key={level} g={levels[level]} state={state} side={null} turn={0} busy={false}
            advance={level+1<levels.length ? ()=>go(level+1) : undefined}
            play={async next=>{
              if(state.winner!==-1) go(0)
              else setState(next)
              return true
            }}/>
        </> :
        <Multiplayer initial={initial}>{m=>validBoard(g,m.state) ? <Stage g={g} {...m}/> : <p>Start a new room to play this version.</p>}</Multiplayer>}
    </main>
  }
  function Cover(){
    return <svg viewBox="0 0 320 240" width="320" height="240" style={{width:'100%',height:'100%'}}>
      <rect width="320" height="240" fill={g.colors[0]}/>
      <circle cx="160" cy="120" r="104" fill={g.colors[1]}/>
      {g.sprites.slice(0,3).map((s,i)=><text key={i} x={[160,50,265][i]} y={[168,86,207][i]} textAnchor="middle" fontSize={i?54:120}>{s.icon}</text>)}
    </svg>
  }
  return {Game,Cover,players:g.goals.length===1?'1 player':'2 · Local or online'}
}
