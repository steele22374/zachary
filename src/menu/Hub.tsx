import { Device, noteVisit } from '../shared/Device'
import { studio } from './studio'
import { Creator } from './Creator'
import { UpdateNotice } from './UpdateNotice'
import { Activity, useEffect, useState } from 'react'
import { Icon } from '../shared/Icons'
import { SoundButton } from '../shared/SoundButton'
import { mute } from '../shared/audio'
import { games } from './games'
import './hub.css'

function currentGame() {
  return games.find(game => game.id === location.hash.slice(1))
}

export default function Hub() {
  const [active, setActive] = useState(currentGame)
  const [opened, setOpened] = useState(() => new Set(active ? [active.id] : []))
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => noteVisit(active?.id), 0)
    return () => window.clearTimeout(timer)
  }, [active])

  function toggleSound() {
    mute(!muted)
    setMuted(!muted)
  }

  useEffect(() => {
    function navigate() {
      const game = currentGame()
      // Hidden games stay mounted. An open dialog would block the next screen.
      document.querySelectorAll<HTMLDialogElement>("dialog[open]:not(.device-card)").forEach(dialog => dialog.close())
      setActive(game)
      if (game) setOpened(previous => new Set(previous).add(game.id))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    document.title = active ? active.title + ' · Zachary and Becca’s Game Hub' : 'Zachary and Becca’s Game Hub'
  }, [active])

  return <>
    {!active && <main className="hub">
      <SoundButton home muted={muted} toggleSound={toggleSound}/>
      <h1 className="hub-title">
        <span>Zachary and Becca’s</span>{' '}
        <span><Icon name="star"/>Game Hub<Icon name="star"/></span>
      </h1>
      <Device/>
      <nav className="games" aria-label="Choose a game">
        {games.map(({ id, title, players, creator, Cover }) =>
          <a className="tile" key={id} href={'#' + id} aria-label={`${title} by ${creator}, ${players}, Play`}>
            <span className="cover" aria-hidden="true"><Cover/><span className="creator-badge">by {creator}</span></span>
            <span className="tile-info">
              <span className="tile-title">{title}</span>
              <span className="players"><Icon name="players"/>{players}</span>
              <span className="play"><Icon name="play"/>Play</span>
            </span>
          </a>
        )}
        <Creator home/>
      </nav>
      {studio && <a className="parent-link" href={studio+'/parent'} target="_blank" rel="noreferrer"><Icon name="lock"/> Parent hub</a>}
      {import.meta.env.PROD && <UpdateNotice/>}
    </main>}
    {/* Keep opened matches in memory, with effects and keyboard listeners off in the hub. */}
    {games.map(({ id, Game }) => opened.has(id) &&
      <Activity key={id} mode={active?.id === id ? 'visible' : 'hidden'}>
        <Game muted={muted} toggleSound={toggleSound}/>
      </Activity>
    )}
  </>
}
