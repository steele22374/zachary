export const toppings: { name: string, icon: string, cost: number, color?: string }[] = [
  { name: 'Cheese', icon: '🧀', cost: 5 },
  { name: 'Tomato', icon: '🍅', cost: 4 },
  { name: 'Lettuce', icon: '🥬', cost: 3 },
  { name: 'Bacon', icon: '🥓', cost: 8 },
  { name: 'Egg', icon: '🍳', cost: 6 },
  { name: 'Onion', icon: '🧅', cost: 4, color: '#ca84dc' },
  { name: 'Pickle', icon: '🥒', cost: 3, color: '#65ad31' },
  { name: 'Chili', icon: '🌶️', cost: 5, color: '#f12726' },
  { name: 'Corn', icon: '🌽', cost: 4, color: '#ffda32' },
  { name: 'Carrot', icon: '🥕', cost: 3, color: '#ff8923' },
  { name: 'Pepper', icon: '🫑', cost: 5, color: '#24934c' },
  { name: 'Avocado', icon: '🥑', cost: 7, color: '#b2dc48' },
  { name: 'Potato', icon: '🥔', cost: 4, color: '#ddae63' },
  { name: 'Olives', icon: '🫒', cost: 5, color: '#70833c' },
  { name: 'Garlic', icon: '🧄', cost: 4, color: '#ffe8c4' },
  { name: 'Steak', icon: '🥩', cost: 9, color: '#ac4030' },
  { name: 'Shrimp', icon: '🍤', cost: 8, color: '#ff987d' },
  { name: 'Chicken', icon: '🍗', cost: 7, color: '#cb7536' },
  { name: 'Fish', icon: '🐟', cost: 8, color: '#ffa881' },
  { name: 'Lobster', icon: '🦞', cost: 10, color: '#e52d33' },
]

export const shops = [
  { name: 'Burger Stand', cost: 120 },
  { name: 'Corner Café', cost: 160 },
  { name: 'Big Diner', cost: 300 },
  { name: 'Burger Palace', cost: 550 },
  { name: 'Onion Hut', cost: 650 },
  { name: 'Pickle Park', cost: 750 },
  { name: 'Chili Shack', cost: 850 },
  { name: 'Corn Corner', cost: 950 },
  { name: 'Garden Grill', cost: 1050 },
  { name: 'Pepper Pier', cost: 1150 },
  { name: 'Avocado Bay', cost: 1250 },
  { name: 'Spud Station', cost: 1350 },
  { name: 'Olive Oasis', cost: 1450 },
  { name: 'Garlic Grove', cost: 1550 },
  { name: 'Steak Castle', cost: 1650 },
  { name: 'Shrimp Island', cost: 1750 },
  { name: 'Chicken City', cost: 1850 },
  { name: 'Ocean Tower', cost: 1950 },
  { name: 'Lobster Land', cost: 2050 },
]

export type State = { cash: number, level: number, sold: number, stack: number[] }
export const start: State = { cash: 200, level: 0, sold: 0, stack: [] }
export type Action = 'upgrade' | 'serve' | 'undo' | number

export function order({ level, sold }: State) {
  if (!level) return []
  const available = level + 1
  // Keep the ticket small enough to read. Every unlocked topping can still be an extra.
  const size = 1 + sold % Math.min(available, 5)
  const first = Math.floor(sold / available) + sold
  return Array.from({ length: size }, (_, i) => (first + i) % available)
}

export function cost(items: number[]) {
  return items.reduce((total, id) => total + toppings[id].cost, 0)
}

export function price(level: number, items: number[]) {
  return cost(items) + 10 * level + 5 * items.length
}

export function ready(state: State) {
  return state.level > 0 && order(state).every(id => state.stack.includes(id))
}

export function play(state: State, action: Action): State {
  const { cash, level, stack, sold } = state
  if (action === 'upgrade') {
    const next = shops[level]
    if (!next || stack.length || cash < next.cost + cost(order({ ...state, level: level + 1 }))) return state
    return { ...state, level: level + 1, cash: cash - next.cost }
  }
  if (!level) return state
  if (action === 'undo') {
    if (!stack.length) return state
    return { ...state, stack: stack.slice(0, -1), cash: cash + toppings[stack[stack.length - 1]].cost }
  }
  if (action === 'serve') {
    if (!ready(state)) return state
    return { level, sold: sold + 1, stack: [], cash: cash + price(level, stack) }
  }
  if (!Number.isInteger(action) || action < 0 || action > level || stack.includes(action)) return state
  const remaining = cash - toppings[action].cost
  // The stand supplies buns and patties. Keep enough for the requested toppings.
  const missing = order(state).filter(id => id !== action && !stack.includes(id))
  if (remaining < cost(missing)) return state
  return { ...state, cash: remaining, stack: [...stack, action] }
}
