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

export function Restaurant(controls: GameControls) {
  return (
    <main className="restaurant">
      <header>
        <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
        <SoundButton {...controls}/>
      </header>
      <section>
        <RestaurantCover/>
        <h1>Restaurant</h1>
        <p>Opening soon!</p>
      </section>
    </main>
  )
}
