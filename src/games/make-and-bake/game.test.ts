import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bakeTime, cook, decorate, goldenEnd, goldenStart, mixCount, newOrder, pantry, price, recipes,
  restore, sell, start, themes, unlocked, type Ingredient } from './game.ts'

const fresh = restore(null)
const first = start(newOrder(0))
function preheat(id = 0) {
  let batch = start({ ...first.order, id })
  for (const item of recipes[id].needs) batch = cook(batch, { type: 'add', item })
  for (let i = 0; i < mixCount; i++) batch = cook(batch, { type: 'mix' })
  return cook(batch, { type: 'bake' })
}

test('only two starters, all orders available and every new recipe gets featured', () => {
  assert.equal(unlocked(0), 2)
  let previous = -1
  for (let sales = 0; sales <= 100; sales++) {
    const { id } = newOrder(sales, previous)
    assert.notEqual(id, previous)
    assert.ok(recipes[id].at <= sales)
    const newlyUnlocked = recipes.findIndex(recipe => recipe.at === sales)
    if (newlyUnlocked >= 0) assert.equal(id, newlyUnlocked)
    previous = id
  }
})

test('every recipe has a full pantry and can be baked and sold without timing bonuses', () => {
  recipes.forEach((recipe,id) => {
    const choices = pantry(id, recipe.at)
    assert.equal(new Set(choices).size, 8)
    assert.ok(recipe.needs.every(item => choices.includes(item)))
    const baked = cook(preheat(id), { type:'finish', elapsed:bakeTime })
    assert.equal(price(baked), recipe.price)
    const shop = sell({ ...fresh, sales: recipe.at }, baked)
    assert.equal(shop.sales, recipe.at + 1)
    assert.equal(shop.coins, recipe.price)
  })
})

test('wrong or repeated ingredients are harmless and steps cannot be skipped', () => {
  const add = (item: Ingredient) => cook(first, { type:'add', item })
  assert.equal(add('Milk'), first)
  const partial = add('Flour')
  assert.equal(cook(partial, { type:'add', item:'Flour' }), partial)
  assert.equal(cook(partial, { type:'mix' }), partial)
  assert.equal(cook(partial, { type:'bake' }), partial)
  assert.equal(cook(partial, { type:'top', item:'Hearts' }), partial)
  assert.equal(sell(fresh, partial), fresh)
  const hot = preheat()
  assert.equal(cook(hot, { type:'finish', elapsed:goldenStart-1 }), hot)
  assert.equal(sell(fresh, hot), fresh)
})

test('golden timing and favorite toppings award separate tips only once', () => {
  for (const elapsed of [goldenStart, goldenEnd, goldenEnd+1]) {
    const baked = cook(preheat(), { type:'finish', elapsed })
    const topped = cook(baked, { type:'top', item:baked.order.favorite })
    const base = recipes[0].price + (elapsed <= goldenEnd ? 3 : 0)
    assert.equal(price(baked), base)
    assert.equal(price(topped), base+2)
    assert.equal(price(cook(topped, { type:'top', item:null })), base)
    assert.equal(sell(fresh, topped).coins, base+2)
  }
})

test('save data round trips, themes cost coins once, broken saves start fresh', () => {
  assert.equal(decorate(fresh,1), fresh)
  const bought = decorate({ ...fresh, coins: themes[1].cost, sales: 7 },1)
  assert.equal(bought.coins,0)
  assert.equal(bought.theme,1)
  assert.deepEqual(decorate(decorate(bought,0),1), bought)
  assert.deepEqual(restore(JSON.stringify(bought)), bought)
  assert.deepEqual(restore(JSON.stringify({ ...bought, theme: 99 })), fresh)
  assert.deepEqual(restore('{'), fresh)
})
