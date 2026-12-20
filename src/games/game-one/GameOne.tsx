import { useEffect, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import { FighterArt } from './Art'
import { Icon } from '../../shared/Icons'
import { ItemIcon } from './ItemIcon'
import { aim, BattleEffects, type Effect, type Strike } from './BattleEffects'
import { buy, damage, freezyReduction, abilities, powers, initial, names, opponent, play, special, store, turnsUntilPower, waitingFor, winner } from './game'
import type { Fighter, Item, Move, Side, Special } from './game'
import { impact, itemSound, launch } from './sound'
import './style.css'
import { OnlineBar, useOnline } from './Online'

type Dialog = 'powers' | 'help' | 'restart'
const items = Object.keys(store) as Item[]
const storeKeys: Record<Item, string> = { freezy: '7', bomb: '8', dynamite: '9', nuke: '0' }
const itemKeys: Record<Item, string> = { freezy: 'F', bomb: 'B', dynamite: 'D', nuke: 'N' }
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function badge(power: NonNullable<Special>) {
  return power === 'miss' ? 'Cuddles!' : powers[power].label + '!'
}

function timing(unit: Fighter, turn: number) {
  if (!unit.hp) return 'Out'
  if (unit.distracted) return 'Next attack misses'
  const left = turnsUntilPower(unit, turn)
  return left ? left === 1 ? '1 turn' : `${left} turns` : 'Ready'
}

function Unit({ unit, turn, shielded, shortcut, power, hit }: {
  unit: Fighter, turn: number, shielded: boolean, shortcut?: string, power: Special, hit: number
}) {
  return <>
    <span className="stats">
      {shortcut && <kbd>{shortcut}</kbd>}
      <span><Icon name="heart"/>{unit.hp}</span>
      <span><Icon name="sword"/>{hit}</span>
    </span>
    <span className="picture" data-name={unit.name}>
      <FighterArt name={unit.name}/>
      {!unit.hp && <b className="out">×</b>}
    </span>
    {power ? <span className="tag power">
      <Icon name={power === 'miss' || power === 'distract' ? 'heart' : 'bolt'}/>{badge(power)}
    </span> : !!unit.hp && !(shielded && !turnsUntilPower(unit, turn)) && <span className="tag timer"><Icon name="bolt"/>{timing(unit, turn)}</span>}
    {unit.freezies > 0 && <span className="ice">
      <ItemIcon name="freezy"/>
      {unit.freezies === 2 && <b>×2</b>}
    </span>}
  </>
}

export default function GameOne(controls: GameControls) {
  const net=useOnline()
  const [local,setLocal]=useState(initial)
  return <Battle key={net.seat?.token??'local'} {...controls} net={net} local={local} setLocal={setLocal}/>
}

function Battle({ muted, toggleSound, net, local, setLocal }:GameControls & {
  net:ReturnType<typeof useOnline>, local:typeof initial, setLocal:(g:typeof initial)=>void
}) {
  const {seat,room}=net
  const [online,setOnline]=useState(room?.game??initial)
  const game=seat?online:local
  const setGame=seat?setOnline:setLocal
  const applied=useRef(room?.rev??-1)
  const [move, setMove] = useState<Move | null>(null)
  const [effect, setEffect] = useState<Effect | null>(null)
  const busy = effect !== null || net.pending
  const [hint, setHint] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  const shortcuts = useRef<Record<string, HTMLButtonElement | null>>({})
  const [dialog, setDialog] = useState<Dialog>('help')
  const result = winner(game)
  const locked = busy || !!result || (!!seat && (!room?.ready || net.closed || !!net.message ||
    game.active!==room.side || room.rev!==applied.current))
  const side = game.active
  const other = opponent(side)
  const numberedRow = move ? other : side
  const selected = move && 'fighter' in move ? move.fighter : null
  const equipped = move && 'item' in move ? move.item : null
  const canDouble = equipped === 'freezy' && game[side].inventory.freezy >= 2
  const double = move && 'double' in move

  function toggleFreezies() {
    setMove(double ? { item: 'freezy' } : { item: 'freezy', double: true })
    setHint('')
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || document.querySelector('dialog[open]')) return
      if (event.altKey || event.ctrlKey || event.metaKey || locked) return
      if (event.key === 'Escape') {
        setMove(null)
        setHint('')
        return
      }
      if (event.key.length !== 1) return
      const key = event.key.toUpperCase()
      const item = items.find(item => itemKeys[item] === key)
      if (item) {
        if (item === 'freezy' && canDouble) {
          toggleFreezies()
          return
        }
        if (game[side].inventory[item] === 0) {
          setMove(null)
          setHint(`No ${store[item].name} left. Buy one with ${storeKeys[item]}!`)
          return
        }
        setMove({ item })
        setHint('')
        return
      }
      // Use the same buttons so turn, shield and animation locks apply to keys too.
      shortcuts.current[key]?.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [game, side, locked, canDouble, double])

  function choose(choice: Move) {
    setHint('')
    const same = 'item' in choice ? equipped === choice.item : selected === choice.fighter
    setMove(same ? null : choice)
  }

  async function purchase(item: Item) {
    if (locked) return
    const after = buy(game, item)
    if (after === game) {
      const need = store[item].cost - game[side].diamonds
      setHint(`${names[side]} needs ${need} more diamond${need === 1 ? '' : 's'}!`)
      setMove(null)
      return
    }
    if(seat) {
      if(!await net.send({action:'buy',item}))return
    } else setLocal(after)
    itemSound(item)
    setMove({ item })
    setHint('')
  }

  async function animateHit(strike: Strike, after: typeof game) {
    const flight = aim(strike)
    launch(strike.source, strike.special)
    setEffect({ ...flight, phase: 'out' })
    await wait(flight.travelTime ?? 440)
    impact(strike.source, strike.amount, strike.reward, strike.special)
    setEffect({ ...flight, phase: 'hit' })
    if (flight.cuddle) {
      // Finish the hug before a knocked-out fighter fades away.
      await wait(900)
      setEffect({ ...flight, phase: 'back' })
    }
    setGame(after)
    await wait(flight.travelTime ?? 650)
  }

  async function attack(target: number) {
    if (!move || locked) return
    const after = play(game, move, target, seat?()=>0:Math.random)
    if (after === game) {
      setHint(game[other].units[target].freezies === 1
        ? 'Only 1 more Freezy fits!'
        : 'Already has 2 Freezies! Pick another fighter.')
      return
    }
    setHint('')
    setMove(null)
    if(seat){
      await net.send({action:'attack',move,target})
      return
    }
    const enemy = game[other].units[target]
    const source = 'fighter' in move ? game[side].units[move.fighter] : move.item
    await animateHit({
      source, target: enemy, side,
      special: typeof source === 'string' ? null : special(source, game[side].turn),
      amount: after.lastHit,
      reward: after[side].diamonds - game[side].diamonds,
    }, after)
    setEffect(null)
  }

  // Play each authoritative strike once on both boards. On refresh, jump to
  // the latest state instead of replaying an attack from a previous turn.
  useEffect(()=>{
    if(!room || effect || applied.current===room.rev || net.closed)return
    const previous=applied.current
    applied.current=room.rev
    const hit=room.hit
    setHint('')
    if(previous>=0 && hit && game.active===hit.side && document.visibilityState==='visible'){
      setMove(null)
      const attacker=game[hit.side]
      const source='fighter' in hit.move?attacker.units[hit.move.fighter]:hit.move.item
      void animateHit({side:hit.side,source,target:game[opponent(hit.side)].units[hit.target],
        special:typeof source==='string'?null:special(source,attacker.turn),
        amount:room.game.lastHit,reward:hit.reward},room.game).then(()=>setEffect(null))
    } else {
      if(hit||room.again||winner(game)) setMove(null)
      setOnline(room.game)
    }
  },[room,effect,net.closed])

  function open(type: Dialog) {
    setDialog(type)
    modal.current?.showModal()
    modal.current?.firstElementChild?.scrollTo(0, 0)
  }

  function restart() {
    setGame(initial)
    setMove(null)
    setHint('')
    modal.current?.close()
  }

  function team(color: Side) {
    const current = color === side
    const active = !locked && (current || !!move)
    const team = game[color]
    const name = names[color]
    return (
      <section className={color} aria-label={name}>
        {room?.game.players?.[color] && <div className="player-name">{room.game.players[color]}{room.side===color?' (you)':''}</div>}
        <div className="team-bar">
          <h2 aria-current={current && !busy}>{name}</h2>
          <div className="balance" aria-label={`${name}, ${team.diamonds} diamonds`}>
            <Icon name="diamond"/>{team.diamonds}
          </div>
          <div className="inventory" role="group" aria-label={`${name} inventory`}>
            {items.map(item => {
              const count = team.inventory[item]
              return <button key={item} data-name={`${color}-${item}`}
                aria-label={`${name} ${store[item].name}, ${count} left`}
                aria-keyshortcuts={current ? itemKeys[item] : undefined}
                title={`Use ${store[item].name}`} aria-pressed={current && equipped === item}
                disabled={locked || !current || count === 0}
                onClick={() => choose({item})}>
                <kbd>{itemKeys[item]}</kbd>
                <ItemIcon name={item}/>{count}
              </button>
            })}
          </div>
        </div>
        <div className="lineup">
          {team.units.map((unit, i) => {
            const shortcut = color === numberedRow && !locked ? String(i + 1) : undefined
            const chosen = current && selected === i
            const waiting = waitingFor(unit, team.units)
            const reason = waiting ? `Shielded until the defeat of ${waiting} on this team` : ''
            const cuddle = unit.name === effect?.origin && effect.cuddle
            const throwing = unit.name === effect?.origin && effect.boomerangs
            const striking = unit.name === effect?.origin && effect.phase === 'out' && !cuddle
            const defending = unit.name === effect?.target.name && effect.phase === 'hit' && effect.special !== 'miss' && !effect.cuddle
            const hit = damage(unit, team.turn)
            const power = !waiting && (unit.distracted || (current && !locked)) ? special(unit, team.turn) : null
            const ability = powers[abilities[unit.name]]
            const status = `${ability.label} · ${waiting && !turnsUntilPower(unit, team.turn) ? 'Shielded' : timing(unit, team.turn)}. ${ability.text}`
            return (
              <button key={unit.name} className={`unit ${unit.rank} ${unit.hp ? '' : 'gone'}`}
                ref={button => { if (shortcut) shortcuts.current[shortcut] = button }}
                aria-keyshortcuts={shortcut}
                data-power={power}
                data-cuddle={cuddle ? effect.phase : undefined}
                data-throwing={throwing ? true : undefined}
                style={cuddle ? cuddle.style : undefined}
                data-motion={striking ? 'attack' : defending ? 'defend' : undefined}
                aria-pressed={current ? chosen : undefined}
                aria-label={`${unit.name}, ${unit.title}, ${unit.hp} life, ${hit} damage${unit.freezies ? ', frozen ×' + unit.freezies : ''}${waiting ? ', ' + reason : ''}${status ? ', ' + status : ''}`}
                title={reason ? reason + '. ' + status : status}
                disabled={!active || !unit.hp || !!waiting}
                onClick={() => current ? choose({fighter: i}) : attack(i)}>
                <Unit unit={unit} turn={team.turn} shielded={!!waiting} shortcut={shortcut} power={power} hit={hit}/>
                {waiting && <span className="shield"><Icon name="lock"/></span>}
              </button>
            )
          })}
        </div>
      </section>
    )
  }

  const hasMinions = game[side].units.some(unit => unit.rank === 'mini' && unit.hp)
  let prompt = `${names[side]}’s turn ${game[side].turn}! Pick a ${hasMinions ? 'minion' : 'fighter'}.`
  if (selected !== null) {
    const fighter = game[side].units[selected]
    const power = special(fighter, game[side].turn)
    const ability = powers[abilities[fighter.name]]
    if (power === 'miss') prompt = 'Cuddles! This fighter will miss. Attack to break free or pick another.'
    else prompt = `${ability.label} · ${timing(fighter, game[side].turn)}! ${ability.text} Pick a target.`
  }
  if (equipped) prompt = `Use ${store[equipped].name} on ${names[other]} or tap the item in your bag to save it!`
  if (canDouble) prompt = `Aim ${double ? '2 Freezies' : '1 Freezy'} at ${names[other]}!`
  if (room?.ready && !effect && room.side!==side) prompt = `Waiting for ${room.game.players?.[side]||names[side]} to play…`
  else if (room?.ready && !effect && !move) prompt = `Your turn, ${names[side]}! Pick a fighter.`
  if (effect) {
    if (effect.phase !== 'out' && effect.reward) prompt = `+${effect.reward} diamond${effect.reward === 1 ? '' : 's'} for ${names[effect.side]}!`
    else if (effect.special === 'distract') prompt = 'Woof! Cuddles!'
    else if (effect.special === 'charge') prompt = 'Boomerang horns!'
    else if (effect.special === 'miss') prompt = 'Too busy cuddling to aim!'
    else if (effect.special) prompt = `${badge(effect.special)} ${powers[effect.special].text}`
    else if (typeof effect.source === 'string') prompt = store[effect.source].name + '!'
    else prompt = `${names[effect.side]} attacks!`
  }

  return (
    <div className="battle"><main>
      <header>
        <a href="#hub" className="circle" aria-label="Back to Game Hub"><Icon name="home"/></a>
        <h1><em>Purple</em> vs <span>Red</span></h1>
        <SoundButton muted={muted} toggleSound={toggleSound}/>
        <button className="circle" aria-label="How to play" disabled={busy} onClick={() => open('help')}>?</button>
        {!seat && <button className="circle" aria-label="Restart" disabled={busy} onClick={() => open('restart')}><Icon name="restart"/></button>}
      </header>
      <OnlineBar net={net} busy={busy}/>
      <div className="arena">
        {team('red')}
        <div className="divide">
          <button className="powers-link" disabled={busy} onClick={() => open('powers')}><Icon name="bolt"/>Powers</button>
          <strong role="status">{(seat&&net.message) || hint || prompt}</strong>
          {canDouble && <button className="quantity" onClick={toggleFreezies}>
            Use {double ? 1 : 2} (F)
          </button>}
        </div>
        {team('purple')}
      </div>
      <footer>
        <h2><Icon name="bag"/>Store</h2>
        {items.map(key => {
          const item = store[key]
          const shortcut = storeKeys[key]
          return <button key={key} className="item" aria-label={`Buy ${item.name} for ${item.cost} diamonds`}
            ref={button => { shortcuts.current[shortcut] = button }}
            aria-keyshortcuts={shortcut}
            disabled={locked} onClick={() => purchase(key)}>
            <kbd>{shortcut}</kbd>
            <ItemIcon name={key}/>
            <span><b>{item.name}</b><small>{item.effect}</small></span>
            <span className="price"><Icon name="diamond"/>{item.cost}</span>
          </button>
        })}
      </footer>
      {effect && <BattleEffects key={effect.origin} effect={effect}/>}
      <dialog ref={modal}>
        <div className="guide-body">
        {dialog !== 'restart' ? <>
          {dialog === 'help' && <>
          <h2>How to play</h2>
          <p><Icon name="heart"/> Life left <Icon name="sword"/> Attack power</p>
          <ol>
            <li>Purple goes first. Tap or press <b>1–5</b> to pick your fighter. The numbers move to the other team. Press <b>1–5</b> again to attack. Press <b>Esc</b> to cancel.</li>
            <li>Minions start with 6 life and deal 2 damage. Mini bosses deal 3 and bosses deal 10.</li>
            <li>Gold badges mean a power is ready. Attack with that fighter to use it. Count your team’s turns, including items. Minions power up every <b>2</b> turns, mini bosses every <b>3</b>, and bosses every <b>4</b>.</li>
            <li><Icon name="lock"/> Shielded fighters can't attack or be hit, even with items. Beat all the minions to reach the mini boss. Beat the mini boss to reach the boss.</li>
            <li>Each attack randomly earns 1, 2 or 3 diamonds. Get 5 extra for beating a minion or mini boss and 15 extra for a boss.</li>
            <li>Buy an item with <b>7 8 9 0</b> or tap it in the store. Pick an opponent to use it now or tap the selected item in your bag to save it. You can also press <b>Esc</b>.</li>
            <li>Tap a saved item or press <b>F</b> for Freezy, <b>B</b> for Bomb, <b>D</b> for Dynamite or <b>N</b> for Nuke. Then pick a target with <b>1–5</b>.</li>
            <li>Choose one move per turn. Attack with a fighter or use an item. You can still buy and save items before you make your move.</li>
            <li>One Freezy takes {freezyReduction} off the next hit. With two in your bag, select Freezy and tap <b>Use 2</b> or press <b>F</b> again to take off {2 * freezyReduction} in one move!</li>
          </ol>
          </>}
          <h2>Special powers</h2>
          <p>Count only your team’s turns. Attack when ready to use a power. Shields block powers until they break.</p>
          {([side,other] as const).map(color=><div className="battle-guide" key={color}>
            <h3>{names[color]} · Turn {game[color].turn}</h3>
            {game[color].units.map(unit=>{
              const waiting = waitingFor(unit, game[color].units)
              const when = timing(unit, game[color].turn)
              const ability = powers[abilities[unit.name]]
              return <div key={unit.name}><FighterArt name={unit.name}/>
                <span><b>{ability.label}</b> <strong data-ready={!waiting && when === 'Ready'}>
                  {waiting && <Icon name="lock"/>}{when === 'Ready' && waiting ? 'Shielded' : when}
                </strong><br/>{ability.text}
                <small>Every {unit.interval} turns.{waiting && <> Defeat {waiting} on this team to unlock.</>}</small></span>
              </div>
            })}
          </div>)}
          <p>Beat all five opponents to win!</p>
        </> : <>
          <h2>Start over?</h2>
          <p>This resets both teams, diamonds and items.</p>
          <button onClick={restart}>Start over</button>
        </>}
        </div>
        <button className="primary guide-close" onClick={() => modal.current?.close()}>{dialog === 'restart' ? 'Keep playing' : 'Got it!'}</button>
      </dialog>
      {result && !effect && !net.closed && <div className="overlay">
        <article>
          <Icon name="star"/>
          <h2>{room?.game.players?.[result]||names[result]} wins!</h2>
          <p><Icon name="diamond"/> {game[result].diamonds} diamonds left</p>
          {seat ? <>
            {net.message&&<p role="alert">{net.message}</p>}
            {room?.again&&<p>{names[room.again]} wants a rematch!</p>}
            <button disabled={net.pending} onClick={net.leave}>Leave match</button>
            <button disabled={net.pending || !!room?.again && room.again===room.side} className="primary"
              onClick={()=>net.send({action:'again'})}>{room?.again===room?.side?'Waiting…':'Rematch'}</button>
          </> : <>
            <a href="#hub">Game Hub</a>
            <button autoFocus className="primary" onClick={restart}>Play again</button>
          </>}
        </article>
      </div>}
    </main></div>
  )
}
