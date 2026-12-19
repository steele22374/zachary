export const toppings = [
  { name: 'Cheese', icon: '🧀', cost: 5 },
  { name: 'Tomato', icon: '🍅', cost: 4 },
  { name: 'Lettuce', icon: '🥬', cost: 3 },
  { name: 'Bacon', icon: '🥓', cost: 8 },
  { name: 'Egg', icon: '🍳', cost: 6 },
]

export const shops = [
  { name: 'Burger Stand', cost: 120 },
  { name: 'Corner Café', cost: 160 },
  { name: 'Big Diner', cost: 300 },
  { name: 'Burger Palace', cost: 550 },
]

export type State = { cash: number, level: number, sold: number, stack: number[] }
export const start: State = { cash: 200, level: 0, sold: 0, stack: [] }
export type Action = 'upgrade' | 'serve' | 'undo' | number

export function order({ level, sold }: State) {
  if (!level) return []
  const available = level + 1
  const size = 1 + sold % available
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
