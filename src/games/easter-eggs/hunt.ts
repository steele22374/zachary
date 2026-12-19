export const colors = {
  Pink: '#ff72a5', Orange: '#ff9843', Yellow: '#ffcf35',
  Mint: '#31d6b7', Blue: '#54b9ff', Purple: '#ad82ef',
}
export const patterns = ['Spots', 'Stripes', 'Hearts', 'Zigzags', 'Flowers'] as const
export type Design = { color: keyof typeof colors, pattern: typeof patterns[number] }
export const initial: Design[] = [
  { color: 'Pink', pattern: 'Spots' }, { color: 'Mint', pattern: 'Stripes' },
  { color: 'Purple', pattern: 'Hearts' }, { color: 'Yellow', pattern: 'Zigzags' },
  { color: 'Blue', pattern: 'Flowers' },
]

// Short and long sides of each garden, swapped when the screen rotates.
export const gardens = [[3,4], [3,5], [4,5], [4,6], [5,6]] as const

export function patchesFor(level: number) {
  const [short, long] = gardens[level - 1]
  return Array.from({ length: short * long }, (_, i) => i)
}

export function hideEggs(level: number) {
  const available = patchesFor(level)
  return initial.map(() => available.splice(Math.floor(Math.random() * available.length), 1)[0])
}
