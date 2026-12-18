import type { CSSProperties } from 'react'
import { Icon } from './Icons'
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
    const element = document.querySelector(`[data-name="${name}"] svg`)!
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
  return { ...strike, origin, style, cuddle }
}

export type Effect = ReturnType<typeof aim> & { phase: 'out' | 'hit' | 'back' }

export function BattleEffects({ effect }: { effect: Effect }) {
  const { source, style, phase, side, amount, reward, special, cuddle } = effect
  if (cuddle && phase !== 'hit') return null
  const missed = special === 'miss'
  const projectile = typeof source === 'string' ? source :
    source.name === 'tank' ? 'bomb' : side === 'red' ? 'bolt' : 'star'
  const frozen = projectile === 'freezy'
  const blocked = !frozen && amount === 0
  return <div className="fx" data-power={special} style={style} aria-hidden="true">
    {phase === 'out' ? <div className="shot"><Icon name={projectile}/></div> : <>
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
