import type { GameEntry } from '../../shared/types'
import { Zoo, ZooCover, zooTitle } from './Zoo'

export const zoo: GameEntry = {
  id: 'feed-the-animals',
  title: zooTitle,
  creator: 'Becca',
  players: '1 player',
  Cover: ZooCover,
  Game: Zoo,
}
