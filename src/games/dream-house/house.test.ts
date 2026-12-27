import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dropInRoom, types, newHouse, key, maxFloors, piece, place, readHouse, rooms, starter } from './house.ts'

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
  assert.throws(()=>readHouse(JSON.stringify({...starter,outside:true,columns:[[],[],[]]})))
  assert.throws(()=>readHouse(JSON.stringify({...starter,roof:200})))
})
test('dragging and resizing keep furniture inside the room', () => {
  const item=piece('Dragon',100,100,100)
  assert.deepEqual(place(item,-10,245),{...item,x:50,y:150})
  assert.deepEqual(place(item,325,-1),{...item,x:250,y:50})
})

test('drops use room coordinates on phones and desktops and stay inside the walls', () => {
  const item = piece('Chair', 150, 100, 80)
  for (const scale of [0.8, 1, 3]) {
    assert.deepEqual(dropInRoom(item, 180*scale, 110*scale, 300*scale, 200*scale),
      {...item, x:180, y:110})
  }
  assert.deepEqual(dropInRoom(item, 1, 200, 300, 200), {...item, x:40, y:160})
  assert.equal(dropInRoom(item, 150, 201, 300, 200), undefined)
  assert.equal(dropInRoom(item, -1, 100, 300, 200), undefined)
})

test('deleting the final room leaves a loadable lot',()=>{
  const empty={...starter,columns:[[],[],[]]}
  assert.deepEqual(readHouse(JSON.stringify(empty)),empty)
})

test('all home types load as editable rooms and survive custom exterior changes',()=>{
  for(const theme of types){
    const home=newHouse(theme)
    assert.equal(home.theme??'Classic',theme)
    assert.equal(home.columns[1][0].items.length>0,theme!=='Classic')
    const customized={...home,roofStyle:2,yard:1,door:7,outside:true}
    assert.deepEqual(readHouse(JSON.stringify(customized)),JSON.parse(JSON.stringify(customized)))
  }
  assert.throws(()=>readHouse(JSON.stringify({...starter,theme:'unknown'})))
})

test('each world has three distinct connected starter plans with editable, saved rooms',()=>{
  for(const theme of types.slice(1)){
    const layouts=new Set<string>()
    for(const plan of [0,1,2]){
      const home=newHouse(theme,plan)
      assert.ok(home.columns.every(c=>c.length>0&&c.length<maxFloors))
      layouts.add(home.columns.map(c=>c.length).join(','))
      const expanded={...home,columns:home.columns.map(c=>[...c,rooms[0]])}
      assert.deepEqual(readHouse(JSON.stringify(expanded)),expanded)
      assert.deepEqual(readHouse(JSON.stringify({...home,outside:true})),{...home,outside:true})
    }
    assert.equal(layouts.size,3)
  }
})

import {catalog,collections,special} from './house.ts'
test('all world collections remain available in photos after changing house type',()=>{
  const all=Object.values(catalog).flat()
  assert.equal(new Set(all).size,all.length)
  for(const theme of types.slice(1)){
    const items=collections[theme].flatMap(group=>special[group].map((kind,i)=>piece(kind,150,100,80,i)))
    assert.equal(items.length,16)
    const house={...newHouse(theme),theme:'Classic',columns:[[{...rooms[0],items}],[],[]]}
    assert.deepEqual(readHouse(JSON.stringify(house)),house)
  }
})
