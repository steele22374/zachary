import type { Character } from './Art'

const ranks = {
  mini: { title: 'Minion', interval: 2, life: 6, damage: 2, reward: 5 },
  middle: { title: 'Mini boss', interval: 3, life: 10, damage: 3, reward: 5 },
  boss: { title: 'Boss', interval: 4, life: 100, damage: 10, reward: 15 },
}

export const freezyReduction = 2

export const store = {
  freezy: { name: 'Freezy', cost: 2, damage: 0, effect: `−${freezyReduction} next hit` },
  bomb: { name: 'Bomb', cost: 5, damage: 5, effect: '5 damage' },
  dynamite: { name: 'Dynamite', cost: 10, damage: 10, effect: '10 damage' },
  nuke: { name: 'Nuke', cost: 15, damage: 15, effect: '15 damage' },
}
export type Item = keyof typeof store

function fighter(name: Character, rank: keyof typeof ranks) {
  return { name, rank, ...ranks[rank], hp: ranks[rank].life, freezies: 0, distracted: false }
}

export type Side = 'purple' | 'red'
export const names = { purple: 'Purple', red: 'Red' }
export const opponent = (side: Side) => side === 'purple' ? 'red' : 'purple'

function team(units: ReturnType<typeof fighter>[]) {
  return { units, turn: 1, diamonds: 0, inventory: { freezy: 0, bomb: 0, dynamite: 0, nuke: 0 } }
}

export type Fighter = ReturnType<typeof fighter>
export type Game = { active: Side, lastHit: number } & Record<Side, ReturnType<typeof team>>
export type Move = { fighter: number } | { item: Item } | { item: 'freezy', double: true }

export const initial: Game = {
  active: 'purple',
  lastHit: 0,
  purple: team([
    fighter('dog', 'mini'), fighter('ghost', 'middle'), fighter('captain', 'boss'),
    fighter('eye', 'mini'), fighter('trio', 'mini'),
  ]),
  red: team([
    fighter('shades', 'mini'), fighter('ninja', 'mini'), fighter('tank', 'boss'),
    fighter('boxer', 'middle'), fighter('horns', 'mini'),
  ]),
}

export const powers = {
  distract: { label:'Cuddles', text:'The target misses its next attack.', bonus:0 },
  chill: { label:'Frost', text:'+2 damage and add a Freezy.', bonus:2 },
  jackpot: { label:'Jackpot', text:'Earn 3 extra diamonds.', bonus:0 },
  drain: { label:'Drain', text:'Heal up to 2 life when attacking.', bonus:0 },
  rally: { label:'Rally', text:'+5 damage and heal up to 3 life.', bonus:5 },
  flash: { label:'Flash', text:'+1 damage and 1 extra diamond.', bonus:1 },
  steal: { label:'Sneak', text:'Steal up to 2 diamonds.', bonus:0 },
  charge: { label:'Charge', text:'Throw both horns for +2 damage.', bonus:2 },
  punch: { label:'Combo', text:'Land a combo for +3 damage.', bonus:3 },
  blast: { label:'Blast', text:'Fire a cannon for +8 damage.', bonus:8 },
}
export const abilities = {
  dog:'distract', eye:'chill', trio:'jackpot', ghost:'drain', captain:'rally',
  shades:'flash', ninja:'steal', horns:'charge', boxer:'punch', tank:'blast',
} as const satisfies Record<Character,keyof typeof powers>

export type Special = keyof typeof powers | 'miss' | null

export function turnsUntilPower(unit: Fighter, turn: number) {
  return (unit.interval - turn % unit.interval) % unit.interval
}

export function special(unit: Fighter, turn: number): Special {
  if (!unit.hp) return null
  if (unit.distracted) return 'miss'
  return turnsUntilPower(unit, turn) === 0 ? abilities[unit.name] : null
}

export function damage(unit: Fighter, turn: number) {
  const power = special(unit,turn)
  if (power === 'miss') return 0
  return Math.max(0, unit.damage + (power ? powers[power].bonus : 0) - freezyReduction * unit.freezies)
}

export function waitingFor(unit: Fighter, team: Fighter[]) {
  if (!unit.hp || unit.rank === 'mini') return null
  if (unit.rank === 'middle') {
    return team.some(ally => ally.rank === 'mini' && ally.hp > 0) ? 'all minions' : null
  }
  return team.some(ally => ally.rank === 'middle' && ally.hp > 0) ? 'the mini boss' : null
}

export function winner(game: Game): Side | null {
  if (!game.red.units.some(unit => unit.hp)) return 'purple'
  if (!game.purple.units.some(unit => unit.hp)) return 'red'
  return null
}

export function buy(game: Game, item: Item): Game {
  const player = game[game.active]
  const cost = store[item].cost
  if (player.diamonds < cost || winner(game)) return game
  return {
    ...game,
    [game.active]: {
      ...player,
      diamonds: player.diamonds - cost,
      inventory: { ...player.inventory, [item]: player.inventory[item] + 1 },
    },
  }
}

export function play(game: Game, move: Move, target: number, random = Math.random): Game {
  const side = game.active
  const other = opponent(side)
  const player = game[side]
  const enemy = game[other].units[target]
  if (!enemy?.hp || waitingFor(enemy, game[other].units) || winner(game)) return game

  const updated = { ...player, turn: player.turn + 1 }
  const freeze = 'item' in move && move.item === 'freezy'
  const quantity = freeze && 'double' in move && move.double ? 2 : 1
  let stolen = 0
  let extraIce = 0
  let hit: number
  let distracted = enemy.distracted
  if ('item' in move) {
    const count = player.inventory[move.item]
    if (count < quantity || (freeze && enemy.freezies + quantity > 2)) return game
    updated.inventory = { ...player.inventory, [move.item]: count - quantity }
    hit = store[move.item].damage
  } else {
    const unit = player.units[move.fighter]
    if (!unit?.hp || waitingFor(unit, player.units)) return game
    hit = damage(unit, player.turn)
    const power = special(unit, player.turn)
    if (power === 'distract') distracted = true
    if (power === 'chill') extraIce = 1
    if (power === 'steal') stolen = Math.min(2,game[other].diamonds)
    if (power === 'flash') updated.diamonds++
    if (power === 'jackpot') updated.diamonds += 3
    updated.diamonds += stolen
    const heal = power === 'drain' ? 2 : power === 'rally' ? 3 : 0
    updated.units = player.units.slice()
    updated.units[move.fighter] = { ...unit, hp:Math.min(unit.life,unit.hp+heal), freezies: 0, distracted: false }
  }

  const hp = Math.max(0, enemy.hp - hit)
  const units = game[other].units.slice()
  const freezies = Math.min(2,enemy.freezies + (freeze ? quantity : extraIce))
  units[target] = { ...enemy, hp, freezies: hp > 0 ? freezies : 0, distracted: hp > 0 && distracted }
  // Freezy is a setup move. Even a fully blocked fighter attack earns diamonds.
  const attackReward = freeze ? 0 : 1 + Math.floor(random() * 3)
  updated.diamonds += attackReward + (hp === 0 ? enemy.reward : 0)
  return {
    ...game, [side]: updated, [other]: { ...game[other], units, diamonds:game[other].diamonds-stolen },
    active: other, lastHit: hit,
  }
}
