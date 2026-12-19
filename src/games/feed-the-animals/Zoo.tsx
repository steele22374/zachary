import { useEffect, useState } from 'react'
import { chime, note } from '../../shared/audio'
import { levels, finishReaction, newRound, offer } from './game'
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
  const [round, setRound] = useState(() => newRound())
  const { level, waiting, reaction, tray } = round
  const animals = levels[level]
  const hungry = waiting[0]

  useEffect(() => {
    if (reaction === 'idle') return
    const timer = window.setTimeout(() => setRound(finishReaction(round)), reaction === 'eat' ? 850 : 650)
    return () => window.clearTimeout(timer)
  }, [reaction, round])

  function feed(food: string) {
    const next = offer(round, food)
    if (next === round) return
    if (next.reaction === 'eat') chime(waiting.length === 1 ? 2 : 1)
    else note(320, 170, .18)
    setRound(next)
  }

  function message() {
    if (!hungry) return 'You fed all 10 animals!'
    if (reaction === 'shake') return 'No thanks! Try another food.'
    if (reaction === 'eat' && waiting.length === 1 && level + 1 < levels.length) {
      return 'Five new friends coming!'
    }
    if (reaction === 'eat') return 'Yum! Thank you!'
    return 'What does the ' + hungry.name.toLowerCase() + ' eat?'
  }

  return (
    <main className="zoo" data-level={level + 1}>
      <header>
        <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
        <h1>{zooTitle}</h1>
        <SoundButton {...controls}/>
      </header>
      <section className="habitat" aria-label="Zoo animals">
        {animals.map(animal => {
          const active = hungry === animal
          const full = !waiting.includes(animal)
          return (
            <div className="animal" key={animal.name} data-reaction={active ? reaction : undefined}>
              <span className="signal" aria-hidden="true">
                {full ? '❤️' : active && (reaction === 'eat' ? animal.snack : '🍔')}
              </span>
              <span className="face" aria-hidden="true">{animal.face}</span>
              <span className="sign">
                {animal.name}
                <span className="zoo-state">{full ? ' is full' : active ? ' is hungry' : ' is waiting'}</span>
              </span>
            </div>
          )
        })}
      </section>
      <section className="tray">
        <h2 role="status">
          <span className="level">Level {level + 1}</span>{' '}{message()}
        </h2>
        {hungry ? <div className="foods">
          {tray.map(({ food, snack }) =>
            <button key={food} disabled={reaction !== 'idle'} onClick={() => feed(food)}>
              <span aria-hidden="true">{snack}</span>{food}
            </button>)}
        </div> : <button className="again" onClick={() => setRound(newRound())}>Play again</button>}
      </section>
    </main>
  )
}
