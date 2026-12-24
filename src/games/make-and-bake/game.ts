export const ingredients = ['Flour', 'Sugar', 'Egg', 'Butter', 'Milk', 'Chips', 'Berries', 'Cocoa',
  'Lemon', 'Apple', 'Honey', 'Carrot', 'Cream', 'Cherries'] as const
export type Ingredient = typeof ingredients[number]

export const recipes = [
  { name: 'Choco Chip Cookies', at: 0, price: 8, needs: ['Flour', 'Butter', 'Sugar', 'Chips'] },
  { name: 'Berry Cupcake', at: 0, price: 9, needs: ['Flour', 'Egg', 'Milk', 'Berries'] },
  { name: 'Fudge Brownie', at: 2, price: 11, needs: ['Butter', 'Sugar', 'Egg', 'Flour', 'Cocoa'] },
  { name: 'Lemon Loaf', at: 4, price: 12, needs: ['Flour', 'Lemon', 'Sugar', 'Butter', 'Egg'] },
  { name: 'Apple Pie', at: 6, price: 14, needs: ['Apple', 'Sugar', 'Flour', 'Butter', 'Egg'] },
  { name: 'Honey Donut', at: 9, price: 15, needs: ['Milk', 'Honey', 'Butter', 'Flour', 'Egg'] },
  { name: 'Carrot Cake', at: 12, price: 17, needs: ['Carrot', 'Sugar', 'Flour', 'Egg', 'Cream'] },
  { name: 'Cherry Tart', at: 15, price: 18, needs: ['Cherries', 'Flour', 'Cream', 'Butter', 'Sugar'] },
  { name: 'Cocoa Muffin', at: 19, price: 20, needs: ['Cocoa', 'Egg', 'Flour', 'Chips', 'Milk'] },
  { name: 'Party Cake', at: 24, price: 25, needs: ['Cream', 'Egg', 'Flour', 'Sugar', 'Berries', 'Cherries'] },
] satisfies { name: string, at: number, price: number, needs: Ingredient[] }[]

export const toppings = ['Sprinkles', 'Hearts', 'Stars', 'Berries', 'Chips', 'Cherries'] as const
export type Topping = typeof toppings[number]
export const guests = ['Pip', 'Clover', 'Mochi', 'Maple', 'Sunny', 'Bean', 'Miso', 'Peach']
export const themes = [
  { name: 'Strawberry', cost: 0, color: '#ff91a6', bowl: '#75dfce' },
  { name: 'Mint chip', cost: 20, color: '#70dcc3', bowl: '#ffb098' },
  { name: 'Blueberry', cost: 45, color: '#87bcff', bowl: '#ffcf61' },
  { name: 'Lavender', cost: 75, color: '#c49afb', bowl: '#9ae0ff' },
  { name: 'Honeybee', cost: 100, color: '#ffcb55', bowl: '#c69aff' },
  { name: 'Rose garden', cost: 150, color: '#fa739c', bowl: '#ffa4cd' },
]

export type Bakery = { sales: number, coins: number, theme: number, owned: number[] }
export function restore(data: string | null): Bakery {
  const fresh = { sales: 0, coins: 0, theme: 0, owned: [0] }
  if (!data) return fresh
  try {
    const { sales, coins, theme, owned } = JSON.parse(data)
    if ([sales, coins].every(n => Number.isSafeInteger(n) && n >= 0)
      && Array.isArray(owned) && owned.includes(0) && owned.includes(theme)
      && owned.every(i => Number.isInteger(i) && themes[i])) return { sales, coins, theme, owned }
  } catch { /* Ignore broken saves. */ }
  return fresh
}

export function decorate(shop: Bakery, theme: number): Bakery {
  if (!themes[theme]) return shop
  if (shop.owned.includes(theme)) return { ...shop, theme }
  const coins = shop.coins - themes[theme].cost
  return coins < 0 ? shop : { ...shop, theme, coins, owned: [...shop.owned, theme] }
}

export function unlocked(sales: number) {
  return recipes.filter(r => sales >= r.at).length
}

export function newOrder(sales: number, previous = -1) {
  const count = unlocked(sales)
  // Introduce each new recipe right away and avoid back-to-back repeats.
  let id = sales === 0 ? 0 : count - 1
  if (sales > 0 && recipes[id].at !== sales && previous >= 0) {
    id = Math.floor(Math.random() * (count - 1))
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
    topping: null as Topping | null }
}
export type Batch = ReturnType<typeof start>
export type Action = { type: 'add', item: Ingredient } | { type: 'mix' | 'bake' }
  | { type: 'finish', elapsed: number } | { type: 'top', item: Topping | null }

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
    case 'top':
      return batch.done ? { ...batch, topping: action.item } : batch
  }
}

export function price(batch: Batch) {
  return recipes[batch.order.id].price + (batch.golden ? 3 : 0) + (batch.topping === batch.order.favorite ? 2 : 0)
}

export function sell(shop: Bakery, batch: Batch): Bakery {
  return batch.done ? { ...shop, sales: shop.sales + 1, coins: shop.coins + price(batch) } : shop
}
