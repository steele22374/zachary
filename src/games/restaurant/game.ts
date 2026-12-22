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

export type Customer = { number: number, menu: number, stack: number[], seconds: number }
export type State = { cash: number, level: number, sold: number, left: number, customers: Customer[], active: number }
export const start: State = { cash: 200, level: 0, sold: 0, left: 0, customers: [], active: 0 }
export type Action = 'dishes' | 'upgrade' | 'serve' | 'undo' | number | { select: number }

export const angryAt = 15

export function patience(menu: number) {
  return 60 + (menu - 1) * 12
}

function customer(number: number, menu: number, stack: number[] = []): Customer {
  return { number, menu, stack, seconds: patience(menu) }
}

// An order keeps the menu from when its customer arrived, even after an upgrade.
export function order({ menu, number }: Pick<Customer, 'menu' | 'number'>) {
  const available = menu + 1
  const index = number - 1
  const size = 1 + index % Math.min(available, 5)
  const first = Math.floor(index / available) + index
  return Array.from({ length: size }, (_, i) => (first + i) % available)
}

export function cost(items: number[]) {
  return items.reduce((total, id) => total + toppings[id].cost, 0)
}

export function price(level: number, items: number[]) {
  return cost(items) + 10 * level + 5 * items.length
}

export function remainingCost(ticket: Customer) {
  return cost(order(ticket).filter(id => !ticket.stack.includes(id)))
}

export function upgradeReserve({ level, customers, sold, left }: State) {
  if (!shops[level]) return 0
  const newcomer = customer(sold + left + level + 1, level + 1)
  return Math.max(remainingCost(newcomer), ...customers.map(remainingCost))
}

export function play(state: State, action: Action): State {
  const { cash, level, customers, active, sold } = state
  const arrival = sold + state.left + level + 1
  if (action === 'upgrade') {
    const next = shops[level]
    if (!next || cash < next.cost + upgradeReserve(state)) return state
    return { ...state, level: level + 1, cash: cash - next.cost,
      customers: [...customers, customer(arrival, level + 1)] }
  }
  if (!level) return state
  if (typeof action === 'object') {
    return customers[action.select] && action.select !== active ? { ...state, active: action.select } : state
  }
  if (action === 'dishes') {
    // Only offer work when even undoing all later orders cannot fund the first.
    const available = cash + customers.slice(1).reduce((n, c) => n + cost(c.stack), 0)
    return available < remainingCost(customers[0]) ? { ...state, cash: cash + 5 } : state
  }
  const ticket = customers[active]
  const { stack } = ticket
  const updated = customers.slice()
  function reject(balance: number) {
    // Earlier ingredients were already paid for. No sale or refund on this ticket.
    updated.splice(active, 1)
    updated.push(customer(arrival, level))
    return { ...state, left: state.left + 1, customers: updated, active: 0, cash: balance }
  }
  if (action === 'serve') {
    if (active !== 0 || remainingCost(ticket)) return state
    // Older saved burgers could include extras.
    if (stack.some(id => !order(ticket).includes(id))) return reject(cash)
    updated.shift()
    updated.push(customer(arrival, level))
    return { ...state, sold: sold + 1, customers: updated, active: 0,
      cash: cash + price(level, stack) }
  }
  if (action === 'undo') {
    if (!stack.length) return state
    updated[active] = { ...ticket, stack: stack.slice(0, -1) }
    return { ...state, customers: updated, cash: cash + toppings[stack[stack.length - 1]].cost }
  }
  if (!Number.isInteger(action) || action < 0 || action > level || stack.includes(action)) return state
  const remaining = cash - toppings[action].cost
  if (remaining < 0 || (active !== 0 && remaining < remainingCost(updated[0]))) return state
  if (!order(ticket).includes(action)) return reject(remaining)
  updated[active] = { ...ticket, stack: [...stack, action] }
  if (remaining < remainingCost(updated[active])) return state
  return { ...state, cash: remaining, customers: updated }
}

export function tick(state: State): State {
  if (!state.level) return state
  let { cash, left } = state
  const customers: Customer[] = []
  let active = 0
  for (const [index, guest] of state.customers.entries()) {
    if (guest.seconds > 1) {
      if (index === state.active) active = customers.length
      customers.push({ ...guest, seconds: guest.seconds - 1 })
    } else {
      cash += cost(guest.stack)
      left++
    }
  }
  // Keep everyone still waiting ahead of the replacements.
  while (customers.length < state.level) {
    customers.push(customer(state.sold + left + customers.length + 1, state.level))
  }
  return { ...state, cash, left, customers, active }
}

function validStack(stack: unknown, level: number) {
  return Array.isArray(stack) && new Set(stack).size === stack.length &&
    stack.every(id => Number.isInteger(id) && id >= 0 && id <= level)
}

export function restore(data: unknown): State {
  if (!data || typeof data !== 'object') return start
  const { cash, sold, level, active, customers, stack, left = 0 } = data as State & { stack?: number[] }
  if (!Number.isSafeInteger(left) || left < 0 || !Number.isInteger(level) || !shops[level - 1] || !Number.isSafeInteger(cash) || cash < 0 ||
      !Number.isSafeInteger(sold) || sold < 0) return start
  // Original saves have one burger. Keep it at the first seat and fill the others.
  if (!customers && validStack(stack, level)) {
    return { cash, sold, level, left: 0, active: 0, customers: Array.from({ length: level },
      (_, i) => ({ ...customer(sold + i + 1, level, i === 0 ? stack : []), seconds: patience(i + 1) })) }
  }
  if (!Array.isArray(customers) || customers.length !== level || !Number.isInteger(active) ||
      !customers[active] || new Set(customers.map(c => c?.number)).size !== level ||
      !customers.every(c => c && Number.isSafeInteger(c.number) && c.number > 0 && c.number <= sold + level + left &&
        Number.isInteger(c.menu) && c.menu > 0 && c.menu <= level && validStack(c.stack, level))) return start
  // Older saves used fixed seats, so restore arrival order by ticket number.
  const queue = customers.map((guest, i) => ({
    ...guest,
    seconds: Number.isInteger(guest.seconds) && guest.seconds > 0 && guest.seconds <= patience(guest.menu)
      ? guest.seconds : patience(Math.min(i + 1, guest.menu)),
  })).sort((a, b) => a.number - b.number)
  const selected = queue.findIndex(guest => guest.number === customers[active].number)
  return { cash, sold, level, active: selected, left, customers: queue }
}
