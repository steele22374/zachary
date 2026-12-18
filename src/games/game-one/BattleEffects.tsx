import type { CSSProperties } from 'react'
import { horns } from './Art'
import { Icon } from '../../shared/Icons'
import { ItemIcon } from './ItemIcon'
import type { Fighter, Item, Side, Special } from './game'
import './effects.css'

export type Strike = {
  source: Fighter | Item
  target: Fighter
  side: Side
  special: Special
  amount: number
  reward: number
}

export function aim(strike: Strike) {
  const { source, target } = strike
  const origin = typeof source === 'string' ? `${strike.side}-${source}` : source.name
  function center(name: string) {
    const element = document.querySelector(`.battle [data-name="${name}"] svg`)!
    const rect = element.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width }
  }
  const from = center(origin)
  const to = center(target.name)
  const style = {
    left: to.x, top: to.y, '--dx': `${from.x - to.x}px`, '--dy': `${from.y - to.y}px`,
  } as CSSProperties
  // Approach the leftmost fighter from the right so the dog stays on the board.
  const facing = to.x - from.x > from.width / 2 ? -1 : 1
  const runTime = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0
    : Math.min(850, 540 + Math.abs(to.x - from.x) * .32)
  const cuddle = strike.special === 'distract' ? {
    runTime,
    style: {
      '--run-time': `${runTime}ms`,
      '--hug-x': `${to.x - from.x + facing * (to.width * .24 + from.width * .31)}px`,
      '--hug-y': `${to.y - from.y + from.width * .16}px`,
      '--hug-facing': facing,
    } as CSSProperties,
  } : null
  const boomerangs = strike.special === 'charge' ? {
    x: from.x - to.x, y: from.y - to.y, scale: from.width / 120,
    room: Math.min(to.x, window.innerWidth - from.x),
  } : null
  const travelTime = cuddle?.runTime ?? (boomerangs ? 650 : null)
  return { ...strike, origin, style, cuddle, boomerangs, travelTime }
}

export type Effect = ReturnType<typeof aim> & { phase: 'out' | 'hit' | 'back' }

function Boomerangs({ flight, duration }: { flight: NonNullable<Effect['boomerangs']>, duration: number }) {
  const { x, y, scale, room } = flight
  // Opposite bends give each horn a loop whose halfway point is the hit.
  const distance = Math.hypot(x, y)
  const bend = Math.min(.38, room / distance)
  return horns.map((horn, i) => {
    const sign = i ? 1 : -1
    const startX = x + (horn.x - 60) * scale
    const startY = y + (horn.y - 60) * scale
    const curveX = -y * bend * sign
    const curveY = x * bend * sign
    const path = `M${startX} ${startY} Q${startX / 2 + curveX} ${startY / 2 + curveY} 0 0 ` +
      `Q${startX / 2 - curveX} ${startY / 2 - curveY} ${startX} ${startY}`
    const style = {
      offsetPath: `path("${path}")`, width: 48 * scale, height: 48 * scale,
      '--duration': `${duration}ms`, '--spin': `${sign * 5}turn`,
    } as CSSProperties
    return <div key={horn.x} className="boomerang" style={style}>
      <svg viewBox="-24 -24 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path stroke="white" strokeWidth="2.5" d="M-19-3Q-16-20 3-19M19 4Q16 20-3 19"/>
        <path transform={`translate(${-horn.x} ${-horn.y})`} d={horn.path} fill="#ffce58" stroke="currentColor" strokeWidth="3.8"/>
      </svg>
    </div>
  })
}

export function BattleEffects({ effect }: { effect: Effect }) {
  const { source, style, phase, side, amount, reward, special, cuddle, boomerangs, travelTime } = effect
  if (cuddle && phase !== 'hit') return null
  const missed = special === 'miss'
  const projectile = typeof source === 'string' ? <ItemIcon name={source}/> :
    source.name === 'tank' ? <ItemIcon name="bomb"/> : <Icon name={side === 'red' ? 'bolt' : 'star'}/>
  const frozen = source === 'freezy'
  const blocked = !frozen && amount === 0
  return <div className="fx" data-power={special} style={style} aria-hidden="true">
    {boomerangs && travelTime && <Boomerangs flight={boomerangs} duration={travelTime * 2}/>}
    {phase === 'out' && !boomerangs && <div className="shot">{projectile}</div>}
    {phase === 'hit' && <>
      <div className={`splash ${frozen || blocked ? 'cold' : ''}`}>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ transform: `rotate(${i * 40}deg)` }}>
            <Icon name={reward && i % 2 ? 'diamond' : special === 'distract' ? 'heart' : 'star'}/>
          </i>
        ))}
      </div>
      {!frozen && !missed && !cuddle && <div className="guard"><Icon name="shield"/></div>}
      <b className="hit-number">{missed ? 'Miss!' : frozen ? 'Ice!' : blocked ? 'Block!' : `−${amount}`}</b>
      {!!reward && <b className="reward">+{reward}<Icon name="diamond"/></b>}
    </>}
  </div>
}
