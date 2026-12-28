import {test} from 'node:test'
import assert from 'node:assert/strict'
import {customer,empty,price,review,scoop,toggle,type Treat} from './shop.ts'
import {model} from './model.ts'
import {renderer} from './render.ts'

test('orders fit the counter and another customer always takes a turn',()=>{
  let guest=customer()
  for(let i=0;i<200;i++){
    const next=customer(guest)
    assert.notEqual(next.guest,guest.guest)
    const t=next.order
    assert.ok(t.scoops.length>=1&&t.scoops.length<=3)
    assert.ok(t.toppings.length>=1&&t.toppings.length<=2)
    const built=t.toppings.reduce(toggle,t.scoops.reduce(scoop,{...empty(),base:t.base}))
    assert.deepEqual(built,t)
    assert.equal(review(t,built).tip,3)
    guest=next
  }
})
test('customers pay the requested price, and tips account for mistakes and duplicates',()=>{
  const t:Treat={base:'Cup',scoops:[1,3],toppings:[2]}
  assert.equal(price(t),6)
  assert.equal(review(t,{...t,scoops:[3,1]}).total,9)
  assert.equal(review(t,{...t,base:'Cone'}).tip,1)
  assert.equal(review(t,{...t,scoops:[1,1]}).tip,1)
  assert.equal(review(t,{...t,toppings:[2,4]}).tip,1)
  assert.equal(review(t,{...t,scoops:[2,4]}).total,6)
  assert.equal(review(t,{...t,base:'Cone',toppings:[]}).tip,0)
  assert.equal(review({...t,scoops:[3]},{...t,scoops:[2]}).tip,0)
})
test('a player can correct toppings and cannot exceed the shop limits',()=>{
  const base=empty()
  assert.equal(toggle(base,1),base)
  const stack=[1,1,1].reduce(scoop,base)
  assert.equal(scoop(stack,2),stack)
  const topped=toggle(toggle(stack,2),3)
  assert.equal(toggle(topped,0),topped)
  assert.deepEqual(toggle(topped,2).toppings,[3])
})
test('both vessels turn through a full circle with visible toppings',()=>{
  for(const base of ['Cup','Cone'] as const){
    for(const toppings of [[1,0],[2,3],[4,5]]){
      const paint=renderer(model({base,scoops:[1,3,4],toppings}),80,110)
      const front=paint(0).slice()
      assert.ok(front.some(x=>x>0))
      assert.ok(!front.every(x=>x===0||x===255))
      const side=paint(Math.PI/2).slice()
      assert.ok(side.some((x,i)=>x!==front[i]))
      const full=paint(2*Math.PI)
      assert.ok(full.filter((x,i)=>x!==front[i]).length<10)
    }
  }
})
