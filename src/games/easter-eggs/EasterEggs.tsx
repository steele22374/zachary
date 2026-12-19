import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
import './easter.css'

export function EasterCover({ showCredit = false } = {}) {
  return (
    <span className="easter-cover">
      <span className="easter-nest" aria-hidden="true">
        <i/><i/><i/>
      </span>
      {showCredit && <span className="creator-badge">by Becca</span>}
    </span>
  )
}

export function EasterEggs(controls: GameControls) {
  return (
    <main className="easter">
      <header>
        <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
        <SoundButton {...controls}/>
      </header>
      <section>
        <EasterCover showCredit/>
        <h1>Easter Eggs</h1>
        <p>Coming soon!</p>
      </section>
    </main>
  )
}
