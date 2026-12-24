import type { GameEntry } from '../../shared/types'
import { MakeAndBake, BakeryCover } from './MakeAndBake'

export const makeAndBake: GameEntry = {
  id: 'make-and-bake',
  title: 'Make and Bake',
  creator: 'Becca',
  players: '1 player',
  Cover: BakeryCover,
  Game: MakeAndBake,
}
