import {test} from 'node:test'
import assert from 'node:assert/strict'
import {changePieces,cash,money,price,receipt,shelves,aisle,entrance,pick,route,start,visit} from './store.ts'
test('each trip can be completed with one grocery from every shelf, in any order',()=>{
  for(let i=0;i<40;i++){
    const {list,stock}=visit()
    assert.equal(new Set(stock.flat()).size,54)
    let basket:string[]=[]
    for(const shelf of stock.reverse()){
      const wanted=shelf.filter(item=>list.includes(item))
      assert.equal(wanted.length,1)
      assert.equal(pick(list,basket,shelf.find(item=>!list.includes(item))!),basket)
      basket=pick(list,basket,wanted[0])
      assert.equal(pick(list,basket,wanted[0]),basket)
    }
    assert.deepEqual(basket.sort(),list.sort())
  }
})
test('walk between shelves and arbitrary floor taps without crossing shelves',()=>{
  const stops=[start,...Array.from({length:6},(_,i)=>entrance(i)),aisle({x:10,y:129}),aisle({x:392,y:114})]
  for(const from of stops)for(const to of stops){
    let p=from
    for(const q of route(from,to)){
      assert.ok((p.x===q.x&&[26,210,394].includes(q.x))||(p.y===q.y&&[28,184,340,496].includes(q.y)))
      p=q
    }
    assert.deepEqual(p,to)
  }
})
test('all products have prices and even the priciest list leaves change',()=>{
  const all=shelves.map(s=>s.slice(2))
  assert.equal(new Set(all.flat()).size,90)
  assert.ok(all.flat().every(item=>Number.isInteger(price(item))&&price(item)>0))
  const biggest=all.reduce((sum,row)=>sum+Math.max(...row.map(price)),0)
  assert.ok(biggest<cash)
  assert.deepEqual(receipt(['🍌 Banana','🍎 Apple']),{total:225,change:1775})
  assert.equal(money(1775),'$17.75')
  assert.deepEqual(changePieces(1775),[1000,500,100,100,25,25,25])
  assert.equal(money(cash),'$20.00')
})
test('four products rotate on each shelf and the whole list is stocked',()=>{
  let trip=visit()
  for(let n=0;n<50;n++){
    const next=visit(trip.stock)
    next.stock.forEach((row,i)=>{
      assert.equal(new Set(row).size,9)
      assert.equal(row.filter(x=>!trip.stock[i].includes(x)).length,4)
      assert.equal(row.filter(x=>next.list.includes(x)).length,1)
    })
    const {total,change}=receipt(next.list)
    assert.equal(total+change,cash)
    trip=next
  }
})
