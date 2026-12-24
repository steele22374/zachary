import { test } from 'node:test'
import assert from 'node:assert/strict'
import { copySaves, readSaves } from './saveTransfer.ts'

test('transfer copies only missing game data and leaves sessions and newer saves alone',()=>{
  const values=new Map([['zachary.restaurant.v1','old'],['family-books-v1','credential'],['make-and-bake-v1-amy','bakery'],['unrelated','other']])
  const storage={get length(){return values.size},key:(i:number)=>[...values.keys()][i],
    getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)} as unknown as Storage
  const files=readSaves(storage)
  assert.deepEqual(files,[['zachary.restaurant.v1','old'],['make-and-bake-v1-amy','bakery']])
  values.clear()
  values.set('zachary.restaurant.v1','new')
  assert.equal(copySaves(storage,[...files,['family-books-v1','bad']]),1)
  assert.equal(copySaves(storage,files),0)
  assert.deepEqual([...values],[['zachary.restaurant.v1','new'],['make-and-bake-v1-amy','bakery']])
})
