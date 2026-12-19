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

export const patches = Array.from({ length: 12 }, (_, i) => i)
export function hideEggs() {
  const available = [...patches]
  return initial.map(() => available.splice(Math.floor(Math.random() * available.length), 1)[0])
}
