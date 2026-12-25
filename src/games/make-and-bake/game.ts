export const ingredients = ['Flour', 'Sugar', 'Egg', 'Butter', 'Milk', 'Chips', 'Berries', 'Cocoa',
  'Lemon', 'Apple', 'Honey', 'Carrot', 'Cream', 'Cherries'] as const
export type Ingredient = typeof ingredients[number]

export const recipes = [
  { name: 'Choco Chip Cookies', price: 8, needs: ['Flour', 'Butter', 'Sugar', 'Chips'] },
  { name: 'Berry Cupcake', price: 9, needs: ['Flour', 'Egg', 'Milk', 'Berries'] },
  { name: 'Fudge Brownie', price: 11, needs: ['Butter', 'Sugar', 'Egg', 'Flour', 'Cocoa'] },
  { name: 'Lemon Loaf', price: 12, needs: ['Flour', 'Lemon', 'Sugar', 'Butter', 'Egg'] },
  { name: 'Apple Pie', price: 14, needs: ['Apple', 'Sugar', 'Flour', 'Butter', 'Egg'] },
  { name: 'Honey Donut', price: 15, needs: ['Milk', 'Honey', 'Butter', 'Flour', 'Egg'] },
  { name: 'Carrot Cake', price: 17, needs: ['Carrot', 'Sugar', 'Flour', 'Egg', 'Cream'] },
  { name: 'Cherry Tart', price: 18, needs: ['Cherries', 'Flour', 'Cream', 'Butter', 'Sugar'] },
  { name: 'Cocoa Muffin', price: 20, needs: ['Cocoa', 'Egg', 'Flour', 'Chips', 'Milk'] },
  { name: 'Party Cake', price: 25, needs: ['Cream', 'Egg', 'Flour', 'Sugar', 'Berries', 'Cherries'] },
] satisfies { name: string, price: number, needs: Ingredient[] }[]

export const toppings = ['Sprinkles', 'Hearts', 'Stars', 'Berries', 'Chips', 'Cherries'] as const
export type Topping = typeof toppings[number]
export const guests = ['Pip', 'Clover', 'Mochi', 'Maple', 'Sunny', 'Bean', 'Miso', 'Peach']
export const themes = [
  { name: 'Strawberry', color: '#ff91a6', bowl: '#75dfce' },
  { name: 'Mint chip', color: '#70dcc3', bowl: '#ffb098' },
  { name: 'Blueberry', color: '#87bcff', bowl: '#ffcf61' },
  { name: 'Lavender', color: '#c49afb', bowl: '#9ae0ff' },
  { name: 'Honeybee', color: '#ffcb55', bowl: '#c69aff' },
  { name: 'Rose garden', color: '#fa739c', bowl: '#ffa4cd' },
]

export const categories = ['Icing', 'Sprinkles', 'Toppings'] as const
export const supplies = {
  Pink: { group: 'Icing', color: '#ff79ae' },
  Vanilla: { group: 'Icing', color: '#fff9ed' },
  Sky: { group: 'Icing', color: '#79d6ff' },
  Chocolate: { group: 'Icing', color: '#864527' },
  Mint: { group: 'Icing', color: '#67ecae' },
  Lemon: { group: 'Icing', color: '#ffe54e' },
  Lilac: { group: 'Icing', color: '#c18bff' },
  Raspberry: { group: 'Icing', color: '#ef3459' },
  Rainbow: { group: 'Sprinkles', colors: ['#ff366e','#ffda22','#25bfc6','#9e62ea'] },
  Snow: { group: 'Sprinkles', colors: ['#fff','#b6f8ff'] },
  Confetti: { group: 'Sprinkles', colors: ['#ff824d','#ff6fc5','#5fdd95','#62aefa'] },
  Sunset: { group: 'Sprinkles', colors: ['#ff455c','#ff8824','#ffe53c'] },
  Ocean: { group: 'Sprinkles', colors: ['#1f72eb','#48eada','#a2e3ff'] },
  Pearls: { group: 'Sprinkles', colors: ['#f9bcff','#fff','#addcff'] },
  Gold: { group: 'Sprinkles', colors: ['#ffcb19','#fff69a'] },
  Galaxy: { group: 'Sprinkles', colors: ['#665ae9','#d880ff','#fc5daa','#68edff'] },
  Hearts: { group: 'Toppings' },
  Stars: { group: 'Toppings' },
  Berries: { group: 'Toppings' },
  Chips: { group: 'Toppings' },
  Cherries: { group: 'Toppings' },
  Daisies: { group: 'Toppings' },
  Bows: { group: 'Toppings' },
  Bears: { group: 'Toppings' },
} as const
export type Supply = keyof typeof supplies
export const tools = Object.keys(supplies) as Supply[]
export type Point = { x: number, y: number }
export type Stroke = { tool: Supply, points: Point[] }
export type Bakery = { sales: number, coins: number, theme: number, owned: number[], purchases: Supply[] }

export function restore(data: string | null): Bakery {
  const fresh = { sales: 0, coins: 0, theme: 0, owned: [0], purchases: [] }
  if (!data) return fresh
  try {
    const { sales, coins, theme, owned, purchases } = JSON.parse(data)
    if ([sales, coins].every(n => Number.isSafeInteger(n) && n >= 0)
      && Array.isArray(owned) && owned.includes(0) && owned.includes(theme)
      && owned.every(i => Number.isInteger(i) && themes[i])) {
      const saved = Array.isArray(purchases) ? tools.filter(item => purchases.includes(item)) : []
      return { sales, coins, theme, owned, purchases: saved }
    }
  } catch { /* Ignore broken saves. */ }
  return fresh
}

export function decorate(shop: Bakery, theme: number): Bakery {
  if (!themes[theme]) return shop
  if (shop.owned.includes(theme)) return { ...shop, theme }
  return { ...shop, theme, owned: [...shop.owned, theme] }
}

export function newOrder(sales: number, previous = -1) {
  let id = sales % recipes.length
  if (previous >= 0) {
    id = Math.floor(Math.random() * (recipes.length - 1))
    if (id >= previous) id++
  }
  return { id, guest: sales % guests.length, favorite: toppings[(sales * 5 + Math.floor(sales / 6)) % toppings.length] }
}

export function pantry(id: number, sales: number) {
  const needs: Ingredient[] = recipes[id].needs
  const extras = ingredients.filter(item => !needs.includes(item))
  const choices = [...needs]
  while (choices.length < 8) choices.push(extras.splice(sales % extras.length, 1)[0])
  return ingredients.filter(item => choices.includes(item))
}

export type Order = ReturnType<typeof newOrder>
export function start(order: Order) {
  return { order, added: [] as Ingredient[], stirs: 0, baking: false, done: false, golden: false,
    art: [] as Stroke[] }
}
export type Batch = ReturnType<typeof start>
export type Action = { type: 'add', item: Ingredient } | { type: 'mix' | 'bake' }
  | { type: 'finish', elapsed: number }

export const bakeTime = 5000
export const goldenStart = 3000
export const goldenEnd = 4400
export const mixCount = 3

export function cook(batch: Batch, action: Action): Batch {
  const needs: Ingredient[] = recipes[batch.order.id].needs
  switch (action.type) {
    case 'add':
      if (!needs.includes(action.item) || batch.added.includes(action.item)) return batch
      return { ...batch, added: [...batch.added, action.item] }
    case 'mix':
      if (batch.added.length !== needs.length || batch.stirs >= mixCount) return batch
      return { ...batch, stirs: batch.stirs + 1 }
    case 'bake':
      if (batch.stirs !== mixCount || batch.baking || batch.done) return batch
      return { ...batch, baking: true }
    case 'finish':
      if (!batch.baking || action.elapsed < goldenStart) return batch
      return { ...batch, baking: false, done: true, golden: action.elapsed <= goldenEnd }
  }
}

export function paint(batch: Batch, stroke: Stroke): Batch {
  if (!batch.done || !stroke.points.length || !tools.includes(stroke.tool)) return batch
  return { ...batch, art: [...batch.art, stroke] }
}

export function matches(tool: Supply, favorite: Topping) {
  return tool === favorite || (favorite === 'Sprinkles' && supplies[tool].group === 'Sprinkles')
}

export function hasFavorite(batch: Batch) {
  return batch.art.some(stroke => matches(stroke.tool, batch.order.favorite))
}

export function price(batch: Batch) {
  return recipes[batch.order.id].price + (batch.golden ? 3 : 0) + (hasFavorite(batch) ? 2 : 0)
}

export function sell(shop: Bakery, batch: Batch): Bakery {
  return batch.done ? { ...shop, sales: shop.sales + 1, coins: shop.coins + price(batch) } : shop
}
