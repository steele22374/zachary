import type { GameEntry } from '../../shared/types'
import GameOne from './GameOne'
import GameOneCover from './Cover'

export const gameOne: GameEntry = {
  id: 'game-one',
  title: 'Purple vs Red',
  creator: 'Zachary',
  players: '2 · Local or online',
  Cover: GameOneCover,
  Game: GameOne,
}
