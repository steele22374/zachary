import { Activity, useEffect, useState, type ComponentType } from 'react'
import GameOne from './App'
import { FighterArt } from './Art'
import { Icon } from './Icons'
import { mute } from './sound'
import './hub.css'

export type GameControls = { muted: boolean, toggleSound: () => void }

function GameOneCover() {
  return <span className="battle-cover">
    <FighterArt name="tank"/>
    <FighterArt name="captain"/>
    <FighterArt name="shades"/>
    <FighterArt name="ghost"/>
    <strong>VS</strong>
  </span>
}

type GameEntry = {
  id: string
  title: string
  players: string
  Cover: ComponentType
  Game: ComponentType<GameControls>
}

const games: GameEntry[] = [
  { id: 'game-one', title: 'Game One', players: '2 players', Cover: GameOneCover, Game: GameOne },
]

function currentGame() {
  return games.find(game => game.id === location.hash.slice(1))
}

export default function Hub() {
  const [active, setActive] = useState(currentGame)
  const [opened, setOpened] = useState(() => new Set(active ? [active.id] : []))
  const [muted, setMuted] = useState(false)

  function toggleSound() {
    mute(!muted)
    setMuted(!muted)
  }

  useEffect(() => {
    function navigate() {
      const game = currentGame()
      setActive(game)
      if (game) setOpened(previous => new Set(previous).add(game.id))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    document.title = active ? active.title + ' · Zachary’s Game Hub' : 'Zachary’s Game Hub'
  }, [active])

  return <>
    {!active && <main className="hub">
      <button className="circle" aria-label={muted ? 'Turn sound on' : 'Mute sound'} onClick={toggleSound}>
        <Icon name={muted ? 'quiet' : 'sound'}/>
      </button>
      <h1 className="hub-title">
        <span>Zachary’s</span>{' '}
        <span><Icon name="star"/>Game Hub<Icon name="star"/></span>
      </h1>
      <nav className="games" aria-label="Choose a game">
        {games.map(({ id, title, players, Cover }) =>
          <a className="tile" key={id} href={'#' + id}>
            <span className="cover" aria-hidden="true"><Cover/></span>
            <span className="tile-info">
              <span className="tile-title">{title}</span>
              <span className="players"><Icon name="players"/>{players}</span>
              <span className="play"><Icon name="play"/>Play</span>
            </span>
          </a>
        )}
      </nav>
    </main>}
    {/* Keep opened matches in memory, with effects and keyboard listeners off in the hub. */}
    {games.map(({ id, Game }) => opened.has(id) &&
      <Activity key={id} mode={active?.id === id ? 'visible' : 'hidden'}>
        <Game muted={muted} toggleSound={toggleSound}/>
      </Activity>
    )}
  </>
}
