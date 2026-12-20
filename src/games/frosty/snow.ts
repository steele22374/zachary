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

export const limit = 65
export const fresh = { x: 110, r: 19, angle: 0 }

// Each pixel of travel adds snow, but pushing a larger ball takes more effort.
// Integrating the drag cost keeps growth independent of pointer event frequency.
export function roll(ball: typeof fresh, dx: number) {
  if (!dx || ball.r >= limit) return ball
  const size = ball.r - fresh.r
  const nextSize = Math.sqrt((size + 15) ** 2 + 3 * Math.abs(dx)) - 15
  const direction = Math.sign(dx)
  const space = direction > 0 ? 400 - ball.x - ball.r : ball.x - ball.r
  const growth = Math.max(0, Math.min(nextSize - size, limit - ball.r, space / 11))
  const travel = direction * growth * 10
  return {
    x: ball.x + travel,
    r: ball.r + growth,
    angle: ball.angle + travel / (ball.r + growth / 2) * 180 / Math.PI,
  }
}

// The base supports the combined weight of the two upper snowballs.
// A slightly larger ball above a smaller one can still balance.
export function topHeavy([base, middle, head]: number[]) {
  return middle ** 3 + head ** 3 > 4 * base ** 3
}

export function layout(radii: number[]) {
  let top = 345
  return radii.map((r, i) => {
    const overlap = i ? .6 * Math.min(r, radii[i-1]) : 0
    const y = top - r + overlap
    top = y - r
    return { y, r, name: balls[i].name }
  })
}

export type Paint = Partial<Record<Category,string>>

// Original pictures used one tint for accessories and fixed colors for faces.
export function shades(outfit: Outfit, paint: Paint = {}, tint: string = colors.Mint) {
  const dark = '#302b59', gold = '#ffcd48', pink = '#ff547f'
  return {
    Hats: outfit.Hats === 3 ? gold : tint,
    Eyes: outfit.Eyes === 3 ? pink : dark,
    Nose: [dark,'#ff9928',pink,pink,dark,gold][outfit.Nose],
    Smile: outfit.Smile === 2 ? pink : dark,
    Scarf: tint,
    Buttons: outfit.Buttons === 1 ? dark : outfit.Buttons === 3 ? gold : tint,
    Arms: outfit.Arms === 1 ? '#734765' : tint,
    ...paint,
  }
}
