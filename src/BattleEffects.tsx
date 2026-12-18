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
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }
  const from = center(origin)
  const to = center(target.name)
  const style = {
    left: to.x, top: to.y, '--dx': `${from.x - to.x}px`, '--dy': `${from.y - to.y}px`,
  } as CSSProperties
  return { ...strike, origin, style, landed: false }
}

export type Effect = ReturnType<typeof aim>

export function BattleEffects({ effect }: { effect: Effect }) {
  const { source, style, landed, side, amount, reward, special } = effect
  const missed = special === 'miss'
  const projectile = typeof source === 'string' ? source :
    special === 'distract' ? 'heart' :
    source.name === 'tank' ? 'bomb' : side === 'red' ? 'bolt' : 'star'
  const frozen = projectile === 'freezy'
  const blocked = !frozen && amount === 0
  return <div className="fx" data-power={special} style={style} aria-hidden="true">
    {!landed ? <div className="shot"><Icon name={projectile}/></div> : <>
      <div className={`splash ${frozen || blocked ? 'cold' : ''}`}>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ transform: `rotate(${i * 40}deg)` }}>
            <Icon name={reward && i % 2 ? 'diamond' : special === 'distract' ? 'heart' : 'star'}/>
          </i>
        ))}
      </div>
      {!frozen && !missed && <div className="guard"><Icon name="shield"/></div>}
      <b className="hit-number">{missed ? 'Miss!' : frozen ? 'Ice!' : blocked ? 'Block!' : `−${amount}`}</b>
      {!!reward && <b className="reward">+{reward}<Icon name="diamond"/></b>}
    </>}
  </div>
}
