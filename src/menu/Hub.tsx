import { Device, noteVisit } from '../shared/Device'
import { studio } from './studio'
import { Creator } from './Creator'
import { UpdateNotice } from './UpdateNotice'
import { Activity, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../shared/Icons'
import { SoundButton } from '../shared/SoundButton'
import { mute } from '../shared/audio'
import { catalog, creators, orders, type CreatorTab, type Order } from './catalog'
import { useFavorites } from './useFavorites'
import { games } from './games'
import qr from 'qrcode-generator'
import { hubURL } from './studio'
import { Transfer } from './Transfer'
import { protectGameSwipes } from './gameSwipes'
import './hub.css'

function currentGame() {
  return games.find(game => game.id === location.hash.slice(1).split('?')[0])
}

export default function Hub() {
  const [active, setActive] = useState(currentGame)
  const [opened, setOpened] = useState(() => new Set(active ? [active.id] : []))
  const [muted, setMuted] = useState(false)
  const [tab, setTab] = useState<CreatorTab>('All')
  const [order, setOrder] = useState<Order>('Newest first')
  const favorites = useFavorites(!active)
  const visibleGames = catalog(games, tab, order, favorites.ids)

  useLayoutEffect(() => {
    if (active) return protectGameSwipes(document)
  }, [active])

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
      <ShareHub/>
      <SoundButton home muted={muted} toggleSound={toggleSound}/>
      <h1 className="hub-title">
        <span>Zachary and Becca’s</span>{' '}
        <span><Icon name="star"/>Game Hub<Icon name="star"/></span>
      </h1>
      <Device account={favorites.name} onChange={favorites.refresh}/>
      <Transfer/>
      <div className="hub-library">
        <MysteryGame/>
        <div className="hub-tools">
          <div className="creator-tabs" role="group" aria-label="Filter by creator">
            {creators.map(creator =>
              <button key={creator} aria-pressed={tab === creator} onClick={() => setTab(creator)}>
                {creator}
              </button>
            )}
          </div>
          <label className="hub-sort">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 20V4L2 8M6 4l4 4m8-4v16l4-4m-4 4-4-4"/>
            </svg>
            <select aria-label="Sort games" value={order} onChange={e => setOrder(e.target.value as Order)}>
              {orders.map(option => <option key={option}>{option}</option>)}
            </select>
          </label>
        </div>
        {favorites.error && <div className="favorites-error" role="alert">
          {favorites.error} <button onClick={favorites.refresh}>Try again</button>
        </div>}
        {!visibleGames.length && <p className="hub-empty" role="status">No games by {tab} yet.</p>}
        <nav className="games" aria-label="Choose a game">
          {visibleGames.map(({ id, title, players, creator, Cover }) =>
            <div className={id==="little-town"?"tile town-feature":"tile"} key={id}>
              <a className="tile-link" href={'#' + id} aria-label={`${title} by ${creator}, ${players}, Play`}>
                <span className="cover" aria-hidden="true"><Cover/><span className="creator-badge">by {creator}</span></span>
                <span className="tile-info">
                  <span className="tile-title">{title}</span>
                  <span className="players"><Icon name="players"/>{players}</span>
                  <span className="play"><Icon name="play"/>Play</span>
                </span>
              </a>
              <button className="favorite" aria-label={`Favorite ${title}`} aria-pressed={favorites.ids.has(id)}
                aria-disabled={favorites.disabled(id)} onClick={() => favorites.toggle(id)}>
                <Icon name="star"/>
              </button>
            </div>
          )}
          <Creator home/>
        </nav>
      </div>
      {studio && <a className="parent-link" href={studio+'/parent'} target="_blank" rel="noreferrer"><Icon name="lock"/> Parent hub</a>}
      {import.meta.env.PROD && <UpdateNotice/>}
    </main>}
    {/* Keep opened matches in memory, with effects and keyboard listeners off in the hub. */}
    {games.map(({ id, Game }) => opened.has(id) && (id!=="little-town"||active?.id===id) &&
      <Activity key={id} mode={active?.id === id ? 'visible' : 'hidden'}>
        <Game muted={muted} toggleSound={toggleSound}/>
      </Activity>
    )}
  </>
}

const share = qr(0,'M')
share.addData(hubURL)
share.make()
const hubCode = share.createDataURL(8,32)

function ShareHub() {
  const dialog = useRef<HTMLDialogElement>(null)
  return <>
    <button className="circle hub-share" aria-label="Share game hub QR code" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path fillRule="evenodd" d="M1 1h9v9H1zM3 3v5h5V3zM14 1h9v9h-9zM16 3v5h5V3zM1 14h9v9H1zM3 16v5h5v-5z"/>
        <path d="M4.5 4.5h2v2h-2zM17.5 4.5h2v2h-2zM4.5 17.5h2v2h-2zM13 13h4v4h-4zM20 13h3v6h-3zM13 20h3v3h-3zM17 17h3v3h-3zM20 20h3v3h-3z"/>
      </svg>
    </button>
    <dialog className="hub-code" ref={dialog} aria-labelledby="hub-code-title">
      <h2 id="hub-code-title">Share the Game Hub</h2>
      <p>Scan with a camera to play!</p>
      <img src={hubCode} alt="QR code for Zachary and Becca’s Game Hub"/>
      <form method="dialog"><button>Done</button></form>
    </dialog>
  </>
}

let lastMystery = ''
function MysteryGame() {
  function surprise() {
    const choices = games.length > 1 ? games.filter(game => game.id !== lastMystery) : games
    lastMystery = choices[Math.floor(Math.random() * choices.length)].id
    location.hash = lastMystery
  }
  return <button type="button" className="hub-mystery" onClick={surprise} aria-label="Mystery Game, play a random game">
    <svg viewBox="0 0 86 72" aria-hidden="true">
      <g fill="#fff7a5"><path d="M11 16l3 9 8 3-8 3-3 9-3-9-8-3 8-3zM73 3l3 9 8 3-8 3-3 9-3-9-8-3 8-3z"/></g>
      <g transform="rotate(-10 44 38)" stroke="#251657" strokeWidth="4" strokeLinejoin="round">
        <rect x="20" y="14" width="50" height="52" rx="12" fill="#ef7a2a"/>
        <rect x="20" y="8" width="50" height="51" rx="12" fill="#ffda43"/>
        <path d="M27 25q0-10 9-10h15" fill="none" stroke="white" strokeLinecap="round"/>
        <path d="M35 29c0-13 22-13 21-1 0 7-11 6-11 13" fill="none" strokeWidth="7" strokeLinecap="round"/>
        <circle cx="45" cy="49" r="4" fill="#251657" stroke="none"/>
      </g>
    </svg>
    Mystery Game
    <Icon name="play"/>
  </button>
}
