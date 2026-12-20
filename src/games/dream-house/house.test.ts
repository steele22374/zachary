import { test } from 'node:test'
import assert from 'node:assert/strict'
import { key, maxFloors, piece, place, readHouse, rooms, starter } from './house.ts'

test('house and furniture survive a save with all three columns filled', () => {
  const home={...starter,outside:true,roofStyle:2,columns:starter.columns.map((_,i)=>rooms.slice(i*maxFloors,(i+1)*maxFloors))}
  const saved=new Map([[key, JSON.stringify(home)]])
  assert.deepEqual(readHouse(saved.get(key)!),home)
})
test('all presets can load, and a new player has a starter house', () => {
  assert.equal(readHouse(null),starter)
  for (const room of rooms) {
    const h={...starter,columns:[[room],[],[]]}
    assert.deepEqual(readHouse(JSON.stringify(h)),h)
  }
})
test('an invalid save is detected before editing', () => {
  assert.throws(()=>readHouse('{'))
  assert.throws(()=>readHouse(JSON.stringify({...starter,columns:[[],[],[]]})))
  assert.throws(()=>readHouse(JSON.stringify({...starter,roof:200})))
})
test('dragging and resizing keep furniture inside the room', () => {
  const item=piece('Dragon',100,100,100)
  assert.deepEqual(place(item,-10,245),{...item,x:50,y:150})
  assert.deepEqual(place(item,325,-1),{...item,x:250,y:50})
})
