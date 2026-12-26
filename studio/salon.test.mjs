import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clean } from './family.mjs'

test('only valid salon picture fields go into the family album',()=>{
  const game='clean-the-animals'
  const photo={taken:123456,id:15,care:[0,1,2,3,4,4],look:Array.from({length:4},()=>({item:4,color:5}))}
  assert.deepEqual(clean(game,{...photo,cash:500,author:'test'}),photo)
  for(const invalid of [{id:16},{care:[1,2]},{look:[]},{look:photo.look.map(()=>({item:9,color:5}))}]){
    assert.throws(()=>clean(game,{...photo,...invalid}))
  }
})
