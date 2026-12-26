import {test} from 'node:test'
import assert from 'node:assert/strict'
import {aisle,entrance,pick,route,start,visit} from './store.ts'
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
