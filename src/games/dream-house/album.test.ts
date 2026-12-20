import { test } from 'node:test'
import assert from 'node:assert/strict'
import { photosFrom, savePicture } from './album.ts'
import { starter } from './house.ts'

test('room photos preserve the full house and starting over archives it once', () => {
  let raw: string | null=null
  const store={getItem:()=>raw,setItem:(_:string,data:string)=>{raw=data}}
  const house=structuredClone(starter)
  savePicture(store,{house,taken:1,room:[1,0]})
  house.outside=true
  savePicture(store,{house,taken:2})
  savePicture(store,{house,taken:3},true)
  const photos=photosFrom(store)
  assert.equal(photos.length,2)
  assert.equal(photos[0].house.outside,true)
  assert.deepEqual(photos[1].room,[1,0])
  assert.deepEqual(photos[1].house,starter)
})
test('a broken album cannot be replaced by an automatic save', () => {
  let written=false
  const store={getItem:()=>'[{}]',setItem:()=>{written=true}}
  assert.throws(()=>savePicture(store,{house:starter,taken:1},true))
  assert.equal(written,false)
})
