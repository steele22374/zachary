export const animals = [
  { name: 'Panda', face: '🐼', food: 'Bamboo', snack: '🎋' },
  { name: 'Lion', face: '🦁', food: 'Meat', snack: '🥩' },
  { name: 'Monkey', face: '🐵', food: 'Banana', snack: '🍌' },
  { name: 'Giraffe', face: '🦒', food: 'Leaves', snack: '🌿' },
  { name: 'Penguin', face: '🐧', food: 'Fish', snack: '🐟' },
]


export function shuffled() {
  const list = [...animals]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = list[i]
    list[i] = list[j]
    list[j] = swap
  }
  return list
}

export function newRound() {
  return { waiting: shuffled(), tray: shuffled(), reaction: 'idle' as 'idle' | 'shake' | 'eat' }
}

type Round = ReturnType<typeof newRound>

export function offer(round: Round, food: string): Round {
  if (!round.waiting.length || round.reaction !== 'idle') return round
  return { ...round, reaction: round.waiting[0].food === food ? 'eat' : 'shake' }
}

export function finishReaction(round: Round): Round {
  const waiting = round.reaction === 'eat' ? round.waiting.slice(1) : round.waiting
  return { ...round, waiting, reaction: 'idle' }
}
