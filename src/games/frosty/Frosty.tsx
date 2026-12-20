import { PictureBook } from './PictureBook'
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import { chime, note } from '../../shared/audio'
import type { GameControls } from '../../shared/types'
import { Ball, Snowman } from './Snowman'
import { Village } from './Village'
import { balls, categories, colors, fresh, layout, limit, plain, roll, surprise, topHeavy, wardrobe, shades, type Paint, type Category } from './snow'
import './frost.css'

export function Cover() {
  return <span className="frost-cover">
    <Village/>
    <svg viewBox="30 0 340 214" aria-hidden="true">
      <Snowman count={3} outfit={{ ...plain, Hats: 1, Nose: 2, Scarf: 1, Arms: 2, Buttons: 2, Eyes: 2 }}/>
    </svg>
  </span>
}

const crops = {
  Hats: '130 0 140 110', Eyes: '156 52 88 66', Nose: '176 72 48 36',
  Smile: '174 85 52 39', Scarf: '138 104 124 93', Buttons: '167 146 66 50', Arms: '220 0 155 177',
}
type Motion = { id: number, x: number, y: number, mode?: 'push' | 'lift' }

export function Frosty(controls: GameControls) {
  const [radii, setRadii] = useState<number[]>([])
  const [ball, setBall] = useState(fresh)
  const [lift, setLift] = useState<{ x: number, y: number }>()
  const [category, choose] = useState<Category>('Hats')
  const [outfit, dress] = useState(plain)
  const [tints, paint] = useState<Paint>({})
  const color = shades(outfit, tints)[category]
  const [done, finish] = useState(false)
  const restart = useRef<HTMLDialogElement>(null)
  const drag = useRef<Motion | null>(null)
  const count = radii.length
  const building = count < balls.length
  const fallen = !building && topHeavy(radii)
  const { x, r, angle } = ball
  const stuck = r >= limit
  const ready = r > fresh.r + .5 && !stuck
  const pile = layout(radii)
  const target = building ? layout([...radii, r])[count] : undefined
  const title = fallen ? 'Oh no! Timber!' : done ? 'Snow much fun!' : !building ? 'Dress up Frosty!' :
    stuck ? 'Too heavy!' : 'Roll a snowball!'
  const top = building || fallen ? 0 : Math.min(pile[2].y - pile[2].r*1.9, pile[1].y - pile[1].r*2.8) - 6
  const width = building || fallen ? 400 : Math.max(250, pile[1].r*5.9, 355-top)

  function stack() {
    if (!ready || !building) return
    const next = [...radii, r]
    if (next.length === 3 && topHeavy(next)) {
      note(520, 90, .7)
      note(140, 48, .3, .72)
    } else chime(count === 2 ? 2 : 1)
    setRadii(next)
    setBall({ ...fresh, x: count % 2 ? 110 : 290 })
    setLift(undefined)
    drag.current = null
  }

  function point(e: PointerEvent<SVGSVGElement>) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse())
  }

  function start(e: PointerEvent<SVGSVGElement>) {
    if (!building || stuck || !e.isPrimary || e.button !== 0) return
    const p = point(e)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: p.x, y: p.y }
  }

  function move(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const p = point(e)
    const dx = p.x - d.x
    if (!d.mode) {
      if (Math.hypot(dx, p.y-d.y) < 6) return
      d.mode = ready && d.y-p.y > Math.abs(dx) ? 'lift' : 'push'
    }
    d.x = p.x
    if (d.mode === 'lift') {
      setLift({ x: Math.max(r, Math.min(400-r, p.x)), y: Math.min(485-r, Math.max(r,p.y)) })
    } else setBall(previous => roll(previous, dx))
  }

  function release(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    drag.current = null
    setLift(undefined)
    if (e.type !== 'pointerup' || d.mode !== 'lift' || !target) return
    const p = point(e)
    if (Math.hypot(p.x-200,p.y-target.y) < r+45) stack()
  }

  function reset() {
    drag.current = null
    setLift(undefined)
    finish(false)
    dress(plain)
    paint({})
    choose('Hats')
    setRadii([])
    setBall(fresh)
  }

  return <main className="frost" data-mode={building || fallen ? 'build' : done ? 'done' : 'dress'}>
    <Village/>
    <header>
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>{title}</h1>
      <PictureBook snowman={building || fallen ? undefined : { radii, outfit, tints }}/>
      <SoundButton {...controls}/>
    </header>
    <div className="frost-stage">
      <svg preserveAspectRatio="xMidYMax meet" viewBox={building || fallen ? '0 0 400 495' : `${200-width/2} ${top} ${width} ${358-top}`} aria-label={building ? 'Snowball rolling field' : 'Your snowman'}
        onPointerDown={start} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        {!fallen && <ellipse cx="200" cy="341" rx={1.2*(radii[0] ?? r)} ry="15" fill="#6997d8" opacity=".32"/>}
        {fallen ? pile.map(({y,r},i) => <g key={i} transform={`translate(200 ${y})`}>
          <g className="frost-fall" style={{ '--dx': [0,-125,125][i]+'px', '--dy': (475-r-y)+'px',
            animationDelay: i*.09+'s' } as CSSProperties}><Ball r={r}/></g>
        </g>) : <Snowman count={count} stack={pile} outfit={outfit} tints={tints}/>}
        {done && [54,97,290,340,90,300].map((x,i) =>
          <text key={x} className="frost-spark" style={{animationDelay: i*.17+'s'}} x={x} y={[120,72,34,188,242,284][i]}
            fontSize="29" textAnchor="middle" fill={i%2 ? '#ff5482' : '#ffe04b'} stroke="#503463">{i%2 ? '♥' : '✦'}</text>)}

        {target && <>
          <circle cx="200" cy={target.y} r={r} fill="#ffffff85" stroke={ready ? '#008472' : '#56549a'} strokeWidth="3" strokeDasharray="8 6"/>
          <text x="200" y={target.y+8} textAnchor="middle" fill="#494477" fontSize="24">{ready ? '＋' : count+1}</text>
          <path d="M52 470H348M65 460L52 470L65 480M335 460L348 470L335 480" stroke="#8badda" strokeWidth="4" fill="none" strokeLinecap="round"/>
          <ellipse cx={x} cy="482" rx={r*1.1} ry="9" fill="#95b9ec" opacity=".55"/>
          <g transform={`translate(${lift?.x ?? x} ${lift?.y ?? 485-r}) rotate(${angle})`} strokeLinecap="round">
            <Ball r={r}/>
            <text textAnchor="middle" y={r*.32} fontSize={r} fill="#77b7ea">❄</text>
          </g>
        </>}
      </svg>
      <button className="frost-shovel" aria-label="Restart snowman" title="Restart snowman"
        onClick={() => {
          if (count || r > fresh.r) restart.current?.showModal()
          else reset()
        }}>
        <svg viewBox="0 0 40 40" aria-hidden="true" stroke="#302b59" strokeWidth="2.5" strokeLinejoin="round">
          <g transform="rotate(38 20 20)">
            <path d="M17.5 9h5v19h-5z" fill="#ffc46b"/>
            <path d="M13 2h14v3a7 7 0 0 1-14 0z" fill="#ff7567"/>
            <path d="M17 5h6a3 3 0 0 1-6 0" fill="#fff"/>
            <path d="M9 23Q20 19 31 23L33 36Q20 40 7 36Z" fill="#54d5ff"/>
            <path d="M14 26l-1 7m7-8v9m6-8 1 7" stroke="#d5faff" strokeLinecap="round"/>
          </g>
        </svg>
        Start over
      </button>
      <dialog className="frost-restart" ref={restart} aria-label="Start over?">
        <h2>Start a new snowman?</h2>
        <p>This clears your snowman. Your saved pictures stay in the book.</p>
        <form method="dialog">
          <button>Keep playing</button>
          <button className="frost-go" onClick={reset}>Start over</button>
        </form>
      </dialog>
    </div>
    {fallen ? <section className="frost-tools frost-build">
      <strong role="status">The base was too small! Try a bigger one.</strong>
      <button className="frost-go" onClick={reset}>Start over</button>
    </section> : target ? <section className="frost-tools frost-build">
      <strong aria-live="polite">Ball {count+1} of 3 · {stuck ? 'This one won’t budge!' :
        !ready ? 'Swipe side to side to roll' : r > 58 ? 'Almost too heavy!' : 'Keep rolling or stack it'}</strong>
      <progress className={r > 58 ? "frost-heavy" : ""} value={r-fresh.r} max={limit-fresh.r} aria-label="Snowball weight"/>
      {stuck ? <button className="frost-go" onClick={() => setBall(fresh)}>New snowball</button> :
        <button className="frost-go" disabled={!ready} onClick={stack}>Stack {target.name}</button>}
    </section> : done ? <section className="frost-tools frost-finish">
      <button onClick={() => finish(false)}>Keep decorating</button>
      <button className="frost-go" onClick={reset}>Build again</button>
    </section> : <section className="frost-tools frost-closet">
      <div className="frost-tabs">{categories.map(key => <button key={key} aria-pressed={category === key}
        onClick={() => choose(key)}>{key}</button>)}</div>
      <div className="frost-choices">{wardrobe[category].map((label,i) =>
        <button key={label} aria-label={label} aria-pressed={outfit[category] === i}
          onClick={() => { dress({...outfit,[category]: i}); note(520+i*70,920,.15) }}>
          <svg viewBox={crops[category]} aria-hidden="true">
            <Snowman count={3} outfit={{...plain,[category]:i}} tints={tints}/>
          </svg>
        </button>)}</div>
      <div className="frost-colors">{Object.entries(colors).map(([name,c]) =>
        <button key={name} aria-label={name} aria-pressed={color === c} style={{background:c}} onClick={() => paint({...tints,[category]:c})}>{color === c && '✓'}</button>)}</div>
      <div className="frost-actions">
        <button onClick={() => { dress(surprise()); chime(1) }}>Surprise me!</button>
        <button className="frost-go" onClick={() => { finish(true); chime(2) }}>Done!</button>
      </div>
    </section>}
  </main>
}
