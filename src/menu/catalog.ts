import type { GameEntry } from '../shared/types'

const familyCreators = ['Zachary', 'Becca', 'Ayden', 'Evie'] as const
export const creators = ['All', ...familyCreators, 'Friends', 'Dad'] as const
export const ideaAuthors = [...familyCreators, 'Rose'] as const
export type CreatorTab = typeof creators[number]
export const orders = ['Newest first', 'Oldest first', 'Favorites first'] as const
export type Order = typeof orders[number]

function tabFor(creator: string): CreatorTab {
  return creators.find(tab => tab !== 'All' && tab.toLowerCase() === creator.trim().toLowerCase()) ?? 'Friends'
}

// Game Studio appends new releases to the registry. Never reorder that shared array.
export function catalog<T extends Pick<GameEntry, 'id' | 'creator'>>(
  games: readonly T[], tab: CreatorTab, order: Order, favorites: ReadonlySet<string>,
) {
  const visible = games.filter(game => tab === 'All' || game.creator.split(' & ').some(name => tabFor(name) === tab))
  if (order === 'Oldest first') return visible
  visible.reverse()
  if (order === 'Favorites first') {
    visible.sort((a, b) => Number(favorites.has(b.id)) - Number(favorites.has(a.id)))
  }
  return visible
}
