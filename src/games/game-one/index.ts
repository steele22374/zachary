import type { GameEntry } from '../../shared/types'
import GameOne from './GameOne'
import GameOneCover from './Cover'

export const gameOne: GameEntry = {
  id: 'game-one',
  title: 'Game One',
  creator: 'Zachary',
  players: '2 players',
  Cover: GameOneCover,
  Game: GameOne,
}
