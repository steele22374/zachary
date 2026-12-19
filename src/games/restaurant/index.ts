import type { GameEntry } from '../../shared/types'
import { Restaurant, RestaurantCover } from './Restaurant'

export const restaurant: GameEntry = {
  id: 'restaurant',
  title: 'Restaurant',
  creator: 'Zachary',
  players: '1 player',
  Cover: RestaurantCover,
  Game: Restaurant,
}
