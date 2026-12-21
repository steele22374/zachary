import { test } from 'node:test'
import assert from 'node:assert/strict'
import { peel, place, roles, gardens, hideEggs, initial, patchesFor } from './hunt.ts'

test('five gardens grow in size and always fit every decorated egg', () => {
  assert.equal(gardens.length, 5)
  let previous = 0
  for (let level = 1; level <= gardens.length; level++) {
    const patches = patchesFor(level)
    assert.ok(patches.length > previous)
    previous = patches.length
    const spots = hideEggs(level)
    assert.equal(spots.length, initial.length)
    assert.equal(new Set(spots).size, spots.length)
    assert.ok(spots.every(spot => patches.includes(spot)))
  }
})

test('a sticker protects the old shell color until peeled',()=>{
  const egg = {...initial[0], stickers:[{shape:'Star' as const,under:initial[0].color,x:35,y:30,peeled:false}]}
  assert.deepEqual(peel(egg).stickers,[])
  const dyed=peel({...egg,color:'Blue'})
  assert.equal(dyed.stickers?.[0].under,'Pink')
  assert.equal(dyed.stickers?.[0].peeled,true)
  assert.deepEqual(peel(dyed),dyed)
  assert.equal(egg.stickers[0].peeled,false)
})

test('moving an egg leaves all other hiding places intact',()=>{
  const full=[4,2,9,1,10]
  assert.deepEqual(place(full,3),full)
  assert.deepEqual(place(place(full,2),7),[4,7,9,1,10])
})

test('both players get one hunt per garden before advancing',()=>{
  for(let level=1;level<=gardens.length;level++){
    assert.deepEqual(roles(2*level-2,true),{level,hider:0,finder:1})
    assert.deepEqual(roles(2*level-1,true),{level,hider:1,finder:0})
    assert.equal(roles(level-1,false).level,level)
  }
})
