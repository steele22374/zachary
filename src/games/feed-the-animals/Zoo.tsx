import type { Waste } from './game'
import { ZooAnimal } from './AnimalFace'
import { useEffect, useState } from 'react'
import { chime, note } from '../../shared/audio'
import { animalCount, families, levels, finishReaction, newRound, offer } from './game'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import type { GameControls } from '../../shared/types'
import './zoo.css'

export const zooTitle = 'Feed the Animals at the Zoo'

export function ZooCover() {
  return (
    <span className="zoo-cover" aria-hidden="true">
      {levels[0].slice(0, 3).map((animal, i) =>
        <span key={animal.name}><ZooAnimal name={animal.name} phase={i}/></span>)}
    </span>
  )
}

function JunkPile({ waste }: { waste: Waste }) {
  return (
    <aside className="junk" aria-label="Junk pile">
      <div className="scraps" aria-hidden="true">
        {waste.recent.map((snack, i) => (
          <span key={waste.count - waste.recent.length + i}>{snack}</span>
        ))}
      </div>
      <div className="bin" aria-live="polite" aria-atomic="true">
        Junk pile
        <strong><span className="zoo-state">Food wasted </span>{waste.count}</strong>
      </div>
    </aside>
  )
}

function Pen() {
  return (
    <div className="pen" aria-hidden="true">
      <svg viewBox="0 0 120 140" preserveAspectRatio="none" stroke="#683b28" strokeWidth="2" strokeLinejoin="round">
        <ellipse cx="60" cy="118" rx="56" ry="9" fill="#33552f" opacity=".25" stroke="none"/>
        <path d="M15 45H105L115 115H5Z" fill="var(--ground)"/>
        <path d="M15 31H105V39H15Z M15 46H105V54H15Z" fill="#ecaa5d"/>
        {[15, 45, 75, 105].map(x =>
          <rect key={x} x={x - 4} y="24" width="8" height="34" rx="3" fill="#ffcd7d"/>)}
        <path d="M15 36 4 99M105 36l11 63M15 51 4 114M105 51l11 63" strokeWidth="7"/>
        <path d="M15 36 4 99M105 36l11 63M15 51 4 114M105 51l11 63" stroke="#edac61" strokeWidth="3"/>
        <g fill="#315535" opacity=".28" stroke="none">
          <ellipse cx="29" cy="69" rx="15" ry="4"/>
          <ellipse cx="91" cy="69" rx="15" ry="4"/>
          <ellipse cx="60" cy="102" rx="33" ry="7"/>
        </g>
      </svg>
    </div>
  )
}

function FrontFence() {
  return (
    <svg className="front-fence" aria-hidden="true" viewBox="0 0 120 140" preserveAspectRatio="none"
      stroke="#683b28" strokeWidth="2" fill="#ffcb76">
      <rect x="4" y="98" width="112" height="21" rx="3" fill="#dc8c46"/>
      {[6, 19, 32, 45, 58, 71, 84, 97, 110].map(x =>
        <rect key={x} x={x - 4} y="92" width="10" height="30" rx="3"/>)}
      <rect x="2" y="102" width="116" height="8" rx="2" fill="#f0a95c"/>
    </svg>
  )
}

export function Zoo(controls: GameControls) {
  const [round, setRound] = useState(() => newRound())
  const { level, waiting, reaction, tray } = round
  const pens = families[level]
  const total = pens.flat().length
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
    if (reaction === 'shake') return 'No thanks! Try another food.'
    if (reaction === 'eat' && waiting.length === 1 && level + 1 < levels.length) {
      return 'Next level!'
    }
    if (reaction === 'eat') return 'Yum! Thank you!'
    return 'Feed the ' + (hungry.position === 'front' ? '' : 'little ') + hungry.name.toLowerCase() + '!'
  }

  return (
    <main className="zoo" data-level={level + 1}>
      <header>
        <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
        <h1>{zooTitle}</h1>
        <SoundButton {...controls}/>
      </header>
      {!hungry ? (
        <section className="tray victory" aria-label="Zoo complete">
          <div className="trophy" aria-hidden="true">🏆</div>
          <h2 role="status">You win!</h2>
          <p>You fed all {animalCount} animals across {levels.length} levels!</p>
          <p>Food wasted · {round.waste.count}</p>
          <div className="parade" aria-hidden="true">
            {levels.map(([animal], i) => <ZooAnimal key={animal.name} name={animal.name} phase={i}/>)}
          </div>
          <button className="again" onClick={() => setRound(newRound())}>Play again</button>
        </section>
      ) : <>
        <section className="habitat" aria-label="Zoo animals">
          {pens.map((family, pen) => (
            <div className="animal" key={family[0].name} data-hungry={family.includes(hungry) || undefined}>
              <Pen/>
              {family.map((animal, index) => {
                const active = hungry === animal
                const full = !waiting.includes(animal)
                return (
                  <span className={`member ${animal.position}`} key={animal.position}
                    data-reaction={active ? reaction : undefined}>
                    <span className="signal" aria-hidden="true">
                      {full ? '❤️' : active && (reaction === 'eat' ? animal.snack : '🍔')}
                    </span>
                    <span className="figure" aria-hidden="true">
                      <ZooAnimal name={animal.name} phase={pen * family.length + index}/>
                    </span>
                    <span className="zoo-state">
                      {animal.position} {animal.name} {full ? 'is full' : active ? 'is hungry' : 'is waiting'}
                    </span>
                  </span>
                )
              })}
              <FrontFence/>
              <span className="sign">{family[0].name}</span>
            </div>
          ))}
          <JunkPile waste={round.waste}/>
        </section>
        <section className="tray">
          <h2 role="status">
            <span className="level">Level {level + 1} · {total - waiting.length}/{total}</span>{' '}{message()}
          </h2>
          <div className="foods">
            {tray.map(({ food, snack }) =>
              <button key={food} disabled={reaction !== 'idle'} onClick={() => feed(food)}>
                <span aria-hidden="true">{snack}</span>{food}
              </button>)}
          </div>
        </section>
      </>}
    </main>
  )
}
