const firstLevel = [
  { name: 'Panda', face: '🐼', food: 'Bamboo', snack: '🎋' },
  { name: 'Lion', face: '🦁', food: 'Meat', snack: '🥩' },
  { name: 'Monkey', face: '🐵', food: 'Banana', snack: '🍌' },
  { name: 'Giraffe', face: '🦒', food: 'Leaves', snack: '🌿' },
  { name: 'Penguin', face: '🐧', food: 'Fish', snack: '🐟' },
]
const secondLevel = [
  { name: 'Rabbit', face: '🐰', food: 'Carrot', snack: '🥕' },
  { name: 'Bear', face: '🐻', food: 'Honey', snack: '🍯' },
  { name: 'Elephant', face: '🐘', food: 'Apple', snack: '🍎' },
  { name: 'Squirrel', face: '🐿️', food: 'Nut', snack: '🌰' },
  { name: 'Frog', face: '🐸', food: 'Fly', snack: '🪰' },
]

export const levels = [firstLevel, secondLevel]

export const positions = ['left', 'right', 'front'] as const
export const families = levels.map(level => level.map(species =>
  positions.map(position => ({ ...species, position }))))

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

export function newRound(level = 0) {
  const animals = levels[level]
  return {
    level,
    waiting: shuffled(families[level].flat()),
    tray: shuffled(animals),
    reaction: 'idle' as 'idle' | 'shake' | 'eat',
  }
}

type Round = ReturnType<typeof newRound>

export function offer(round: Round, food: string): Round {
  if (!round.waiting.length || round.reaction !== 'idle') return round
  return { ...round, reaction: round.waiting[0].food === food ? 'eat' : 'shake' }
}

export function finishReaction(round: Round): Round {
  const waiting = round.reaction === 'eat' ? round.waiting.slice(1) : round.waiting
  if (!waiting.length && round.level + 1 < levels.length) return newRound(round.level + 1)
  return { ...round, waiting, reaction: 'idle' }
}
