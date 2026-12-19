import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
import './zoo.css'

export const zooTitle = 'Feed the Animals at the Zoo'

export function ZooCover() {
  return (
    <span className="zoo-cover" aria-hidden="true">
      <span>🐼</span><span>🦁</span><span>🐵</span>
    </span>
  )
}

export function Zoo(controls: GameControls) {
  return (
    <main className="zoo">
      <header>
        <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
        <SoundButton {...controls}/>
      </header>
      <section>
        <ZooCover/>
        <h1>{zooTitle}</h1>
        <p>Opening soon!</p>
      </section>
    </main>
  )
}
