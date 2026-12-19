import type { Species } from './AnimalFace'

type Animal = { name: Species, food: string, snack: string }

const firstLevel: Animal[] = [
  { name: 'Panda', food: 'Bamboo', snack: '🎋' },
  { name: 'Lion', food: 'Meat', snack: '🥩' },
  { name: 'Monkey', food: 'Banana', snack: '🍌' },
  { name: 'Giraffe', food: 'Leaves', snack: '🌿' },
  { name: 'Penguin', food: 'Fish', snack: '🐟' },
]
const secondLevel: Animal[] = [
  { name: 'Rabbit', food: 'Carrot', snack: '🥕' },
  { name: 'Bear', food: 'Honey', snack: '🍯' },
  { name: 'Elephant', food: 'Apple', snack: '🍎' },
  { name: 'Squirrel', food: 'Nut', snack: '🌰' },
  { name: 'Frog', food: 'Fly', snack: '🪰' },
]

const farm: Animal[] = [
  { name: 'Cow', food: 'Hay', snack: '🌾' },
  { name: 'Pig', food: 'Corn', snack: '🌽' },
  { name: 'Chicken', food: 'Worm', snack: '🪱' },
  { name: 'Horse', food: 'Apple', snack: '🍎' },
  { name: 'Sheep', food: 'Grass', snack: '🌱' },
]

const forest: Animal[] = [
  { name: 'Deer', food: 'Pear', snack: '🍐' },
  { name: 'Fox', food: 'Berries', snack: '🫐' },
  { name: 'Owl', food: 'Mouse', snack: '🐭' },
  { name: 'Beaver', food: 'Bark', snack: '🪵' },
  { name: 'Hedgehog', food: 'Beetle', snack: '🪲' },
]

const ocean: Animal[] = [
  { name: 'Dolphin', food: 'Fish', snack: '🐟' },
  { name: 'Seal', food: 'Squid', snack: '🦑' },
  { name: 'Otter', food: 'Crab', snack: '🦀' },
  { name: 'Whale', food: 'Krill', snack: '🦐' },
  { name: 'Octopus', food: 'Clam', snack: '🐚' },
]

const jungle: Animal[] = [
  { name: 'Parrot', food: 'Mango', snack: '🥭' },
  { name: 'Tiger', food: 'Meat', snack: '🥩' },
  { name: 'Sloth', food: 'Leaves', snack: '🌿' },
  { name: 'Flamingo', food: 'Shrimp', snack: '🦐' },
  { name: 'Lizard', food: 'Cricket', snack: '🦗' },
]

const safari: Animal[] = [
  { name: 'Zebra', food: 'Grass', snack: '🌱' },
  { name: 'Rhino', food: 'Hay', snack: '🌾' },
  { name: 'Gorilla', food: 'Grapes', snack: '🍇' },
  { name: 'Hippo', food: 'Melon', snack: '🍉' },
  { name: 'Camel', food: 'Cactus', snack: '🌵' },
]

export const levels = [firstLevel, secondLevel, farm, forest, ocean, jungle, safari]

export const positions = ['left', 'right', 'front'] as const
export const families = levels.map(level => level.map(species =>
  positions.map(position => ({ ...species, position }))))

export const animalCount = levels.flat().length * positions.length

function shuffled<T>(animals: T[]) {
  const list = [...animals]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = list[i]
    list[i] = list[j]
    list[j] = swap
  }
  return list
}

export const pileCapacity = 9
export type Waste = { count: number, recent: string[] }

export function newRound(level = 0, waste: Waste = { count: 0, recent: [] }) {
  const animals = levels[level]
  return {
    level,
    waste,
    waiting: shuffled(families[level].flat()),
    tray: shuffled(animals),
    reaction: 'idle' as 'idle' | 'shake' | 'eat',
  }
}

type Round = ReturnType<typeof newRound>

export function offer(round: Round, food: string): Round {
  if (!round.waiting.length || round.reaction !== 'idle') return round
  if (round.waiting[0].food === food) return { ...round, reaction: 'eat' }
  const item = round.tray.find(choice => choice.food === food)
  if (!item) return round
  const recent = [...round.waste.recent, item.snack].slice(-pileCapacity)
  return { ...round, reaction: 'shake', waste: { count: round.waste.count + 1, recent } }
}

export function finishReaction(round: Round): Round {
  const waiting = round.reaction === 'eat' ? round.waiting.slice(1) : round.waiting
  if (!waiting.length && round.level + 1 < levels.length) return newRound(round.level + 1, round.waste)
  return { ...round, waiting, reaction: 'idle' }
}
