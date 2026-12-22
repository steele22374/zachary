import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import { chime, note } from '../../shared/audio'
import { cost, angryAt, patience, tick, order, play, price, remainingCost, restore, shops, start, toppings, upgradeReserve } from './game'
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
const friends = ['🐼', '🦊', '🐨', '🐯', '🐰', '🐸', '🐵', '🐻', '🐶', '🐱', '🐷', '🐹', '🐮', '🦁', '🐧', '🐥', '🐺', '🦄', '🐲']

function load(): State {
  try {
    return restore(JSON.parse(localStorage.getItem(key) ?? 'null'))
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
  const [rejection, setRejection] = useState<{number: number, topping: number, loss: number} | null>(null)
  const [receipt, setReceipt] = useState('')
  const { cash, level, sold, customers, active } = state
  const ticket = customers[active]
  const stack = ticket?.stack ?? []
  const departures = useRef(state.left)
  const angry = ticket?.seconds <= angryAt
  const next = shops[level]
  const request = ticket ? order(ticket) : []
  const needed = ticket ? remainingCost(ticket) : 0
  const complete = needed === 0
  const total = price(level, request)
  const extra = stack.find(id => !request.includes(id))
  const dishes = level > 0 && play(state, 'dishes') !== state
  const reserve = upgradeReserve(state)

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)) } catch { /* Play in memory. */ }
  }, [state])

  // React Activity cleans up this interval while the hub or another game is open.
  useEffect(() => {
    if (!level || rejection) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setState(tick)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [level, rejection])

  useEffect(() => {
    const count = state.left - departures.current
    departures.current = state.left
    if (count > 0) {
      setReceipt(count === 1 ? 'A customer left!' : count + ' customers left!')
      note(320, 120, .3)
    }
  }, [state.left])

  function act(action: Action) {
    const result = play(state, action)
    if (result === state) return
    if (result.left > state.left) {
      departures.current = result.left
      setRejection({ number: ticket.number, topping: typeof action === 'number' ? action : extra!, loss: cost(stack) + cash - result.cash })
      setReceipt('')
      setState(result)
      note(280, 80, .45)
      return
    }
    if (action === 'serve' || action === 'upgrade') chime(action === 'serve' ? 1 : 2)
    else note(300, action === 'undo' ? 160 : 520 + stack.length * 90, .12)
    setReceipt(action === 'upgrade' && level ? 'New customer seated!' : action === 'serve' ? '+$' + total + ' earned!' : '')
    setState(result)
  }

  function hint() {
    if (extra !== undefined) return 'Undo the extra toppings before serving!'
    if (active !== 0) return `Serve #${customers[0].number} first.`
    if (needed > cash) return dishes ? 'Wash dishes to buy toppings.' : 'Undo toppings on later orders.'
    if (receipt) return receipt
    return complete ? 'Perfect! Serve it now.' : 'Add only the toppings shown!'
  }

  return (
    <main className="restaurant" data-level={level}>
      <header inert={!!rejection}>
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
        <p>Match the order exactly! Extra toppings make customers leave without paying.</p>
        <button className="go" onClick={() => act('upgrade')}>Buy stand · ${next.cost}</button>
        <small>${cash - next.cost} left for toppings</small>
      </section> : <section inert={!!rejection} className="diner" style={level > 4 ? { '--trim': `hsl(${level * 47} 68% 44%)` } as CSSProperties : undefined}>
        <div className="awning" aria-hidden="true"/>
        {level > 1 && <nav className="seats" aria-label="Customers">
          <b>{level} customers · Serve #{customers[0].number} first</b>
          <div>
            {customers.map((guest, i) => {
              const status = remainingCost(guest) === 0 ? 'Ready' : guest.stack.length ? 'Started' : 'New'
              const impatient = guest.seconds <= angryAt
              return <button key={guest.number} data-angry={impatient} aria-pressed={active === i}
                aria-label={`Order ${guest.number}, ${i === 0 ? 'first in line, ' : ''}${status}, ${guest.seconds} seconds left`} onClick={() => act({ select: i })}>
                <span>{impatient ? '😡' : friends[(guest.number - 1) % friends.length]}</span>
                {status === 'Ready' ? '✓' : status === 'Started' ? '•' : '#'}{guest.number}
                <progress aria-label="Patience" max={patience(guest.menu)} value={guest.seconds}/>
              </button>
            })}
          </div>
        </nav>}
        <div className="customer" data-angry={angry} key={ticket.number}>
          <span aria-hidden="true">{angry ? '😡' : friends[(ticket.number - 1) % friends.length]}</span>
          <div className="ticket">
            <b>Order #{ticket.number} · ${total}</b>
            <div>{request.map(id =>
              <span key={id} aria-label={toppings[id].name} className={stack.includes(id) ? 'added' : ''}>
                {toppings[id].icon}
              </span>)}</div>
            <div className="patience">
              <progress aria-label="Patience" max={patience(ticket.menu)} value={ticket.seconds}/>
              {angry ? 'Leaving in ' : ''}{ticket.seconds}s
            </div>
          </div>
        </div>
        <div className="counter">
          <div className="plate"><Burger stack={stack}/></div>
          <div className="actions">
            <h2>Ordering table</h2>
            <div role="status">{hint()}</div>
            <div className="buttons">
              <button disabled={!stack.length} onClick={() => act('undo')}>Undo</button>
              {dishes ? <button className="go" onClick={() => act('dishes')}>Wash dishes +$5</button> :
              <button className="go" disabled={active !== 0 || !complete} onClick={() => act('serve')}>Serve · ${extra === undefined ? total : 0}</button>}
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
            <div><b>{next.name}</b><br/>+1 customer · {toppings[level + 1].icon}
              <small>Keep ${reserve} for toppings</small>
            </div>
            <button className="go" disabled={play(state, 'upgrade') === state}
              onClick={() => act('upgrade')}>Upgrade · ${next.cost}</button>
          </> : <b>All toppings unlocked!</b>}
        </footer>
      </section>}
      {rejection && <div className="order-loss">
        <section role="alertdialog" aria-modal="true" aria-labelledby="order-complaint" aria-describedby="order-waste">
          <div aria-hidden="true">😡</div>
          <h2 id="order-complaint">I didn’t ask for {toppings[rejection.topping].name.toLowerCase()}!</h2>
          <p id="order-waste">Customer #{rejection.number} left without paying.</p>
          <b>−${rejection.loss} spent on toppings</b>
          <button autoFocus className="go" onClick={() => setRejection(null)}>Next customer</button>
        </section>
      </div>}
    </main>
  )
}
