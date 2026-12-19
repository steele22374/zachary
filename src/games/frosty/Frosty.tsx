import { useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import { chime, note } from '../../shared/audio'
import type { GameControls } from '../../shared/types'
import { Ball, Snowman } from './Snowman'
import { Village } from './Village'
import { balls, categories, colors, plain, roll, surprise, wardrobe, type Category } from './snow'
import './frost.css'

export function Cover() {
  return <span className="frost-cover">
    <Village/>
    <svg viewBox="30 0 340 214" aria-hidden="true">
      <Snowman count={3} color={colors.Mint} outfit={{ ...plain, Hats: 1, Nose: 2, Scarf: 1, Arms: 2, Buttons: 2, Eyes: 2 }}/>
    </svg>
  </span>
}

const crops = {
  Hats: '130 0 140 110', Eyes: '156 52 88 66', Nose: '176 72 48 36',
  Smile: '174 85 52 39', Scarf: '138 104 124 93', Buttons: '167 146 66 50', Arms: '220 0 155 177',
}
type Motion = { id: number, x: number, y: number, moved: boolean, stacking: boolean }

export function Frosty(controls: GameControls) {
  const [count, setCount] = useState(0)
  const [progress, setProgress] = useState(0)
  const [x, setX] = useState(110)
  const [lift, setLift] = useState<number>()
  const [category, choose] = useState<Category>('Hats')
  const [outfit, dress] = useState(plain)
  const [color, paint] = useState<string>(colors.Mint)
  const [done, finish] = useState(false)
  const drag = useRef<Motion | null>(null)
  const building = count < balls.length
  const target = balls[count]
  const ready = progress === 1
  const r = building ? 19 + (target.r - 19)*progress : 0
  const title = done ? 'Snow much fun!' : !building ? 'Dress up Frosty!' :
    ready ? 'Stack the snowball!' : 'Roll a snowball!'

  function stack() {
    chime(count === 2 ? 2 : 1)
    setCount(count + 1)
    setProgress(0)
    setX(count % 2 ? 110 : 290)
    setLift(undefined)
    drag.current = null
  }

  function tap() {
    if (ready) return stack()
    setX(x < 200 ? 290 : 110)
    setProgress(roll(progress,100))
    note(330 + progress*550, 740, .18)
  }

  function point(e: PointerEvent<SVGSVGElement>) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse())
  }

  function start(e: PointerEvent<SVGSVGElement>) {
    if (!building || !e.isPrimary || e.button !== 0) return
    const p = point(e)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: p.x, y: p.y, moved: false, stacking: ready }
  }

  function move(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const p = point(e)
    const dx = p.x - d.x
    if (!d.moved && Math.hypot(dx,p.y-d.y) < 5) return
    d.moved = true
    d.x = p.x
    setX(Math.max(target.r, Math.min(400-target.r, p.x)))
    if (d.stacking) setLift(Math.min(420-r, Math.max(r,p.y)))
    else setProgress(v => roll(v,dx))
  }

  function release(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    drag.current = null
    setLift(undefined)
    if (e.type !== 'pointerup') return
    if (!d.moved) tap()
    else if (d.stacking) {
      const p = point(e)
      if (Math.hypot(p.x-200,p.y-target.y) < target.r+45) stack()
    }
  }

  function reset() {
    finish(false)
    dress(plain)
    choose('Hats')
    setCount(0)
    setX(110)
  }

  return <main className="frost" data-mode={building ? 'build' : done ? 'done' : 'dress'}>
    <Village/>
    <header>
      <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
      <h1>{title}</h1>
      <SoundButton {...controls}/>
    </header>
    <div className="frost-stage">
      <svg viewBox={building ? '0 0 400 430' : '30 0 340 330'} aria-label={building ? 'Snowball rolling field' : 'Your snowman'}
        onPointerDown={start} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        <ellipse cx="200" cy="308" rx="95" ry="15" fill="#6997d8" opacity=".32"/>
        <Snowman count={count} outfit={outfit} color={color}/>
        {done && [54,97,290,340,90,300].map((x,i) =>
          <text key={x} className="frost-spark" style={{animationDelay: i*.17+'s'}} x={x} y={[120,72,34,188,242,284][i]}
            fontSize="29" textAnchor="middle" fill={i%2 ? '#ff5482' : '#ffe04b'} stroke="#503463">{i%2 ? '♥' : '✦'}</text>)}

        {building && <>
          {balls.slice(count+1).reverse().map(b =>
            <circle key={b.name} cx="200" cy={b.y} r={b.r} fill="#ffffff45" stroke="white" strokeWidth="3" strokeDasharray="7 7"/>)}
          <circle cx="200" cy={target.y} r={target.r} fill="#ffffff85" stroke={ready ? '#008472' : '#56549a'} strokeWidth="4" strokeDasharray="8 6"/>
          <text x="200" y={target.y+11} textAnchor="middle" fill="#494477" fontSize="34">{ready ? '＋' : count+1}</text>
          <ellipse className="frost-shadow" cx={x} cy="417" rx={r*1.1} ry="9" fill="#95b9ec" opacity=".55"/>
          <g key={count} className="frost-rolling" style={{transform: `translate(${x}px, ${lift ?? 420-r}px) rotate(${x*1.65}deg)`}} strokeLinecap="round">
            <Ball r={r}/>
            <text textAnchor="middle" y={r*.32} fontSize={r} fill="#77b7ea">❄</text>
          </g>
        </>}
      </svg>
    </div>
    {building ? <section className="frost-tools frost-build">
      <strong aria-live="polite">Ball {count+1} of 3 · {ready ? 'Drag to the + or tap Stack' : 'Slide side to side or tap Roll'}</strong>
      <progress value={progress} max="1" aria-label="Snowball size"/>
      <button className="frost-go" onClick={tap}>{ready ? 'Stack' : 'Roll'} {target.name}</button>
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
            <Snowman count={3} outfit={{...plain,[category]:i}} color={color}/>
          </svg>
        </button>)}</div>
      <div className="frost-colors">{Object.entries(colors).map(([name,c]) =>
        <button key={name} aria-label={name} aria-pressed={color === c} style={{background:c}} onClick={() => paint(c)}>{color === c && '✓'}</button>)}</div>
      <div className="frost-actions">
        <button onClick={() => { dress(surprise()); chime(1) }}>Surprise me!</button>
        <button className="frost-go" onClick={() => { finish(true); chime(2) }}>Done!</button>
      </div>
    </section>}
  </main>
}
