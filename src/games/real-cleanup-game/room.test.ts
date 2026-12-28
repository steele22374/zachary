import {test} from 'node:test'
import assert from 'node:assert/strict'
import {begin,finished,put,rooms,rub,start} from './room.ts'

test('every room can be cleaned in any order with direct drags and scrubbing',()=>{
  for(const room of rooms){
    let s=start()
    assert.equal(new Set(s.places).size,room.items.length)
    for(const i of [4,1,0,3,2,5]){
      assert.equal(put(s,i,{x:i%2?104:496,y:210}),s)
      assert.equal(put(s,i,{x:300,y:215}),s)
      const home={x:i%2?496:104,y:210}
      s=put(s,i,home)
      assert.equal(put(s,i,home),s)
    }
    assert.equal(finished(s),false)
    let stroke=begin({x:256,y:230})
    for(const x of [345,256,345,256]){
      const next=rub(stroke,{x,y:230},s.clean)
      stroke=next.stroke
      s={...s,clean:next.clean}
    }
    assert.ok(finished(s))
  }
})
test('taps, tiny shakes, travel outside the object and one-way motion do not complete a scrub',()=>{
  let result={stroke:begin({x:220,y:210}),clean:0}
  for(const x of [220,221,223,220,219])result=rub(result.stroke,{x,y:210},result.clean)
  assert.equal(result.clean,0)
  for(const x of [260,310,350,390,480,430,215])result=rub(result.stroke,{x,y:210},result.clean)
  assert.equal(result.clean,.25)
})
test('up and down works too, and progress is independent across rooms',()=>{
  const states=rooms.map(start)
  let stroke=begin({x:300,y:185})
  for(const y of [265,190,265,190]){
    const update=rub(stroke,{x:300,y},states[0].clean)
    states[0].clean=update.clean
    stroke=update.stroke
  }
  assert.equal(states[0].clean,1)
  assert.equal(states[1].clean,0)
})
