export const colors = {
  Pink: '#ff72a5', Orange: '#ff9843', Yellow: '#ffcf35',
  Mint: '#31d6b7', Blue: '#54b9ff', Purple: '#ad82ef',
}
export const patterns = ['Spots', 'Stripes', 'Hearts', 'Zigzags', 'Flowers', 'Plain'] as const
export type Design = { color: keyof typeof colors, pattern: typeof patterns[number], stickers?: Sticker[] }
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

export const shapes = ['Star','Heart','Bunny','Flower','Moon','Butterfly'] as const
export type Sticker = {
  shape: typeof shapes[number], x: number, y: number,
  under: Design['color'], peeled: boolean
}

export function peel(egg: Design): Design {
  return {...egg, stickers: egg.stickers?.flatMap(s =>
    s.peeled ? [s] : s.under === egg.color ? [] : [{...s, peeled:true}])}
}

// Each index belongs to a specific egg, even after moving another egg.
export function place(spots:number[], patch:number) {
  const next=spots.slice()
  const occupied=next.indexOf(patch)
  if(occupied>=0)next[occupied]=-1
  else if(next.includes(-1))next[next.indexOf(-1)]=patch
  return next
}

export function roles(turn:number, pair:boolean){
  const hider=pair?turn%2:0
  return {level:1+Math.floor(turn/(pair?2:1)),hider,finder:pair?1-hider:0}
}
