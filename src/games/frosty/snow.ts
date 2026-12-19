export const balls = [
  { y: 245, r: 72, name: 'base' },
  { y: 162, r: 57, name: 'middle' },
  { y: 88, r: 49, name: 'head' },
]

export const wardrobe = {
  Hats: ['Bare', 'Pom-pom', 'Kitty', 'Crown', 'Earmuffs', 'Bunny'],
  Eyes: ['Bright', 'Happy', 'Wink', 'Heart', 'Glasses', 'Shades'],
  Nose: ['None', 'Carrot', 'Berry', 'Heart', 'Button', 'Star'],
  Smile: ['None', 'Smile', 'Laugh', 'Cat', 'Surprised', 'Pebbles'],
  Scarf: ['None', 'Stripes', 'Bow tie', 'Spots', 'Cape', 'Ribbon'],
  Buttons: ['None', 'Coal', 'Hearts', 'Stars', 'Candy', 'Gems'],
  Arms: ['None', 'Twigs', 'Mittens', 'Wand', 'Balloon', 'Flag'],
}
export type Category = keyof typeof wardrobe
export const categories = Object.keys(wardrobe) as Category[]
export const colors = { Coral: '#ff5976', Mint: '#20ceb7', Grape: '#a982fa', Gold: '#ffc636', Blue: '#489bff', Pink: '#ff94d1' }
export const plain = { Hats: 0, Eyes: 0, Nose: 0, Smile: 1, Scarf: 0, Buttons: 0, Arms: 0 }
export type Outfit = typeof plain
export function surprise(): Outfit {
  const outfit = { ...plain }
  for (const key of categories) outfit[key] = 1 + Math.floor(Math.random() * (wardrobe[key].length - 1))
  return outfit
}

export function roll(progress: number, distance: number) {
  return Math.min(1, progress + Math.abs(distance) / 400)
}
