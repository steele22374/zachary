import type { CSSProperties } from 'react'
import { useEffect, useState } from 'react'
import { chime, note } from '../../shared/audio'
import { cost, order, play, price, ready, shops, start, toppings } from './game'
import type { Action, State } from './game'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
import './restaurant.css'

export function RestaurantCover() {
  return (
    <div className="restaurant-cover" aria-hidden="true">
      <span>🍔</span>
    </div>
  )
}

const key = 'zachary.restaurant.v1'
const friends = ['🐼', '🦊', '🐨', '🐯', '🐰', '🐸', '🐵', '🐻']

function load(): State {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (data && Number.isInteger(data.level) && shops[data.level - 1] &&
        Number.isSafeInteger(data.cash) && data.cash >= 0 &&
        Number.isSafeInteger(data.sold) && data.sold >= 0 && Array.isArray(data.stack) &&
        data.stack.every((id: number) => Number.isInteger(id) && id >= 0 && id <= data.level)) return data
  } catch { /* Storage may be unavailable in private browsing. */ }
  return start
}

function Burger({ stack }: { stack: number[] }) {
  return <div className="burger" style={{ '--layers': Math.max(6, stack.length) } as CSSProperties} aria-hidden="true">
    <i className="bottom"/>
    <i className="patty"/>
    {stack.map(id => <i key={id} className={toppings[id].name} style={{ backgroundColor: toppings[id].color }}/>)}
    <i className="bun"/>
  </div>
}

export function Restaurant(controls: GameControls) {
  const [state, setState] = useState(load)
  const [receipt, setReceipt] = useState('')
  const { cash, level, sold, stack } = state
  const next = shops[level]
  const request = order(state)
  const complete = ready(state)
  const total = price(level, [...new Set([...request, ...stack])])
  const reserve = next ? cost(order({ ...state, level: level + 1 })) : 0

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)) } catch { /* Play in memory. */ }
  }, [state])

  function act(action: Action) {
    const result = play(state, action)
    if (result === state) return
    if (action === 'serve' || action === 'upgrade') chime(action === 'serve' ? 1 : 2)
    else note(300, action === 'undo' ? 160 : 520 + stack.length * 90, .12)
    setReceipt(action === 'serve' ? '+$' + total + ' earned!' : '')
    setState(result)
  }

  return (
    <main className="restaurant" data-level={level}>
      <header>
        <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
        <h1>{level ? shops[level - 1].name : 'Restaurant'}</h1>
        <strong aria-live="polite">${cash}</strong>
        <SoundButton {...controls}/>
      </header>
      {!level ? <section className="sale">
        <div className="store" aria-hidden="true">
          <div className="awning"/>
          <div className="window">🍔</div><div className="door">★</div>
        </div>
        <h2>Your first burger stand</h2>
        <p>Buy toppings, stack burgers and serve customers to grow your restaurant!</p>
        <button className="go" onClick={() => act('upgrade')}>Buy stand · ${next.cost}</button>
        <small>${cash - next.cost} left for toppings</small>
      </section> : <section className="diner" style={level > 4 ? { '--trim': `hsl(${level * 47} 68% 44%)` } as CSSProperties : undefined}>
        <div className="awning" aria-hidden="true"/>
        <div className="customer" key={sold}>
          <span aria-hidden="true">{friends[sold % friends.length]}</span>
          <div className="ticket">
            <b>Order #{sold + 1} · ${total}</b>
            <div>{request.map(id =>
              <span key={id} aria-label={toppings[id].name} className={stack.includes(id) ? 'added' : ''}>
                {toppings[id].icon}
              </span>)}</div>
          </div>
        </div>
        <div className="counter">
          <div className="plate"><Burger stack={stack}/></div>
          <div className="actions">
            <h2>Ordering table</h2>
            <div role="status">{receipt || (stack.length === level + 1 ? 'Mega burger!' : complete ? 'Extras earn $5 each!' : 'Tap a topping to add it.')}</div>
            <div className="buttons">
              <button disabled={!stack.length} onClick={() => act('undo')}>Undo</button>
              <button className="go" disabled={!complete} onClick={() => act('serve')}>Serve · ${total}</button>
            </div>
          </div>
        </div>
        <div className="pantry" style={{ gridTemplateColumns: `repeat(${Math.min(level + 1, 5)}, minmax(0, 1fr))` }}>
          {toppings.slice(0, level + 1).map(({ name, icon, cost }, id) =>
            <button key={id} className={request.includes(id) ? 'requested' : undefined}
              disabled={play(state, id) === state} onClick={() => act(id)}>
              <span>{icon}</span>{name}<b>{stack.includes(id) ? '✓ Added' : 'Buy $' + cost}</b>
            </button>)}
        </div>
        <footer>
          <div><b>{sold}&nbsp;served</b><br/>★ Level {level}</div>
          {next ? <>
            <div><b>{next.name}</b><br/>Unlock {toppings[level + 1].icon}
              <small>{stack.length ? 'Finish your burger first' : 'Keep $' + reserve + ' for toppings'}</small>
            </div>
            <button className="go" disabled={play(state, 'upgrade') === state}
              onClick={() => act('upgrade')}>Upgrade · ${next.cost}</button>
          </> : <b>All toppings unlocked!</b>}
        </footer>
      </section>}
    </main>
  )
}
